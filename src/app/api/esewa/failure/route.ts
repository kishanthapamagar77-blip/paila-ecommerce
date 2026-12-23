import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decodeAndVerifyEsewaCallback } from "@/lib/esewa";

export async function GET(request: NextRequest) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).replace(/\/$/, "");
  let txn = request.nextUrl.searchParams.get("txn");
  const encodedData = request.nextUrl.searchParams.get("data");

  if (!txn && encodedData) {
    const { parsed } = decodeAndVerifyEsewaCallback(encodedData);
    if (parsed && typeof parsed.transaction_uuid === "string") {
      txn = parsed.transaction_uuid;
    }
  }

  let orderId = "";
  if (txn) {
    const payment = await prisma.payment.findUnique({
      where: { transactionUuid: txn },
      include: { order: true },
    });

    if (payment) {
      orderId = payment.orderId;
      if (payment.status === "PENDING") {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: "CANCELED",
            rawPayload: JSON.stringify({
              canceledAt: new Date().toISOString(),
              source: "esewa_failure_redirect",
              hasData: Boolean(encodedData),
            }),
          },
        });
      }

      if (payment.order.paymentStatus === "PENDING") {
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: "FAILED",
            status: payment.order.status === "PENDING" ? "FAILED" : payment.order.status,
          },
        });
      }
    }
  }

  const dest = new URL(`${baseUrl}/checkout/esewa/failure`);
  if (orderId) dest.searchParams.set("orderId", orderId);
  dest.searchParams.set("reason", "cancelled");

  return NextResponse.redirect(dest.toString());
}
