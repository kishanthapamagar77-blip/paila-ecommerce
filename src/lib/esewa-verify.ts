import { prisma } from "@/lib/prisma";
import {
  checkEsewaTransactionStatus,
  normalizeEsewaAmount,
} from "@/lib/esewa";

export interface ReconcileResult {
  paymentStatus: string;
  orderStatus: string;
  orderId: string;
  refId: string | null;
  message: string;
  alreadyPaid: boolean;
}

export async function verifyAndReconcilePayment(params: {
  transactionUuid: string;
  callbackData?: Record<string, unknown> | null;
  signatureValid?: boolean | null;
}): Promise<ReconcileResult> {
  const payment = await prisma.payment.findUnique({
    where: { transactionUuid: params.transactionUuid },
    include: {
      order: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!payment) {
    return {
      paymentStatus: "NOT_FOUND",
      orderStatus: "UNKNOWN",
      orderId: "",
      refId: null,
      message: "Transaction record was not found.",
      alreadyPaid: false,
    };
  }

  // Idempotency: if already marked COMPLETE, don't double-decrement stock
  if (payment.status === "COMPLETE" && payment.order.paymentStatus === "COMPLETE") {
    return {
      paymentStatus: "COMPLETE",
      orderStatus: payment.order.status,
      orderId: payment.order.id,
      refId: payment.refId,
      message: "Payment already verified and completed.",
      alreadyPaid: true,
    };
  }

  // Always perform server-to-server status verification against eSewa Status Check API
  const statusCheck = await checkEsewaTransactionStatus({
    productCode: payment.productCode,
    totalAmount: payment.amount,
    transactionUuid: payment.transactionUuid,
  });

  const combinedPayload = {
    callback: params.callbackData ?? null,
    statusCheck: statusCheck.raw,
    checkedAt: new Date().toISOString(),
  };

  const callbackRefId =
    params.callbackData && typeof params.callbackData.transaction_code === "string"
      ? params.callbackData.transaction_code
      : null;

  const refId = statusCheck.refId || callbackRefId || payment.refId;
  const returnedAmount = normalizeEsewaAmount(statusCheck.totalAmount);
  const amountMatches =
    !Number.isNaN(returnedAmount) && Math.round(returnedAmount) === payment.amount;

  const callbackStatus =
    params.callbackData && typeof params.callbackData.status === "string"
      ? params.callbackData.status.toUpperCase()
      : null;

  // Determine authoritative payment status
  if (
    statusCheck.ok &&
    statusCheck.status === "COMPLETE" &&
    amountMatches &&
    params.signatureValid !== false
  ) {
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "COMPLETE",
          refId,
          signatureValid:
            params.signatureValid !== undefined ? params.signatureValid : payment.signatureValid,
          rawPayload: JSON.stringify(combinedPayload),
          verifiedAt: new Date(),
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: payment.order.id },
        data: {
          paymentStatus: "COMPLETE",
          status:
            payment.order.status === "PENDING" || payment.order.status === "FAILED"
              ? "PAID"
              : payment.order.status,
        },
      });

      // Decrement stock once when order transitions to paid
      if (updatedOrder.status === "PAID" && payment.order.paymentStatus !== "COMPLETE") {
        for (const item of payment.order.items) {
          if (item.productId) {
            await tx.product.updateMany({
              where: {
                id: item.productId,
                stock: { gte: item.quantity },
              },
              data: {
                stock: { decrement: item.quantity },
              },
            });
          }
        }
      }
    });

    return {
      paymentStatus: "COMPLETE",
      orderStatus: "PAID",
      orderId: payment.order.id,
      refId,
      message: "eSewa payment verified and order confirmed.",
      alreadyPaid: false,
    };
  }

  // Handle explicit mismatch or tamper signal
  if (statusCheck.ok && statusCheck.status === "COMPLETE" && !amountMatches) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "AMBIGUOUS",
        refId,
        signatureValid: false,
        rawPayload: JSON.stringify({
          ...combinedPayload,
          mismatch: { expected: payment.amount, received: statusCheck.totalAmount },
        }),
        verifiedAt: new Date(),
      },
    });
    return {
      paymentStatus: "AMBIGUOUS",
      orderStatus: payment.order.status,
      orderId: payment.order.id,
      refId,
      message: "Payment amount mismatch detected. Order held for admin review.",
      alreadyPaid: false,
    };
  }

  const resolvedStatus =
    statusCheck.ok && statusCheck.status !== "UNKNOWN"
      ? statusCheck.status
      : callbackStatus === "COMPLETE"
        ? "PENDING"
        : "FAILED";

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: resolvedStatus,
      refId,
      signatureValid:
        params.signatureValid !== undefined ? params.signatureValid : payment.signatureValid,
      rawPayload: JSON.stringify(combinedPayload),
      verifiedAt: new Date(),
    },
  });

  if (resolvedStatus === "CANCELED" || resolvedStatus === "FAILED") {
    await prisma.order.update({
      where: { id: payment.order.id },
      data: {
        paymentStatus: resolvedStatus,
        status: payment.order.status === "PENDING" ? "FAILED" : payment.order.status,
      },
    });
  } else {
    await prisma.order.update({
      where: { id: payment.order.id },
      data: {
        paymentStatus: resolvedStatus,
      },
    });
  }

  return {
    paymentStatus: resolvedStatus,
    orderStatus:
      resolvedStatus === "CANCELED" || resolvedStatus === "FAILED"
        ? "FAILED"
        : payment.order.status,
    orderId: payment.order.id,
    refId,
    message:
      statusCheck.error ||
      `eSewa reported transaction status: ${resolvedStatus}.`,
    alreadyPaid: false,
  };
}
