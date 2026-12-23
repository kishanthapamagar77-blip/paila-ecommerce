"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { buildEsewaFormPayload, type EsewaFormPayload } from "@/lib/esewa";
import { checkoutSchema } from "@/lib/validators";

const FREE_DELIVERY_THRESHOLD = 5000;
const STANDARD_DELIVERY_FEE = 150;

export interface InitiateEsewaResult {
  ok: boolean;
  error?: string;
  orderId?: string;
  orderNumber?: string;
  formUrl?: string;
  fields?: EsewaFormPayload;
  env?: "sandbox" | "production";
}

function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomInt(1000, 9999);
  const suffix = crypto.randomBytes(1).toString("hex").toUpperCase();
  return `PL-${year}-${rand}${suffix}`;
}

function generateTransactionUuid(orderNumber: string): string {
  const nonce = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${orderNumber}-${nonce}`;
}

export async function createOrderAndInitiateEsewaAction(
  rawInput: unknown
): Promise<InitiateEsewaResult> {
  const parsed = checkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstError =
      Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ||
      "Please check your shipping details and cart items.";
    return { ok: false, error: firstError };
  }

  const data = parsed.data;
  const user = await getCurrentUser();

  // Merge duplicate productIds
  const quantityMap = new Map<string, number>();
  for (const item of data.items) {
    quantityMap.set(item.productId, (quantityMap.get(item.productId) ?? 0) + item.quantity);
  }
  const productIds = Array.from(quantityMap.keys());

  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      isActive: true,
    },
  });

  if (products.length !== productIds.length) {
    return {
      ok: false,
      error: "One or more items in your cart are no longer available.",
    };
  }

  let subtotal = 0;
  const orderItemsData: Array<{
    productId: string;
    productName: string;
    productImage: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const product of products) {
    const qty = quantityMap.get(product.id) ?? 0;
    if (qty < 1) continue;
    if (product.stock < qty) {
      return {
        ok: false,
        error: `Only ${product.stock} left in stock for ${product.name}.`,
      };
    }
    const lineTotal = product.price * qty;
    subtotal += lineTotal;
    orderItemsData.push({
      productId: product.id,
      productName: product.name,
      productImage: product.imageUrl,
      unitPrice: product.price,
      quantity: qty,
      lineTotal,
    });
  }

  if (orderItemsData.length === 0 || subtotal <= 0) {
    return { ok: false, error: "Your cart is empty." };
  }

  const deliveryCharge = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const taxAmount = 0;
  const totalAmount = subtotal + deliveryCharge + taxAmount;
  const orderNumber = generateOrderNumber();
  const transactionUuid = generateTransactionUuid(orderNumber);

  const baseUrl = getAppBaseUrl();
  const successUrl = `${baseUrl}/api/esewa/success`;
  const failureUrl = `${baseUrl}/api/esewa/failure?txn=${encodeURIComponent(transactionUuid)}`;

  let esewaPayload: ReturnType<typeof buildEsewaFormPayload>;
  try {
    esewaPayload = buildEsewaFormPayload({
      amount: subtotal,
      taxAmount,
      serviceCharge: 0,
      deliveryCharge,
      totalAmount,
      transactionUuid,
      successUrl,
      failureUrl,
    });
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Payment gateway is temporarily unavailable.",
    };
  }

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId: user?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        shippingCity: data.shippingCity,
        notes: data.notes || null,
        subtotal,
        deliveryCharge,
        taxAmount,
        totalAmount,
        status: "PENDING",
        paymentMethod: "ESEWA",
        paymentStatus: "PENDING",
        items: {
          create: orderItemsData,
        },
      },
    });

    await tx.payment.create({
      data: {
        orderId: createdOrder.id,
        gateway: "ESEWA",
        transactionUuid,
        productCode: esewaPayload.productCode,
        amount: totalAmount,
        status: "PENDING",
      },
    });

    return createdOrder;
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/payments");

  return {
    ok: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    formUrl: esewaPayload.formUrl,
    fields: esewaPayload.fields,
    env: esewaPayload.env,
  };
}

export async function retryEsewaPaymentAction(
  orderId: string
): Promise<InitiateEsewaResult> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    return { ok: false, error: "Order not found." };
  }

  if (order.paymentStatus === "COMPLETE") {
    return { ok: false, error: "This order has already been paid." };
  }

  const transactionUuid = generateTransactionUuid(order.orderNumber);
  const baseUrl = getAppBaseUrl();
  const successUrl = `${baseUrl}/api/esewa/success`;
  const failureUrl = `${baseUrl}/api/esewa/failure?txn=${encodeURIComponent(transactionUuid)}`;

  const esewaPayload = buildEsewaFormPayload({
    amount: order.subtotal,
    taxAmount: order.taxAmount,
    serviceCharge: 0,
    deliveryCharge: order.deliveryCharge,
    totalAmount: order.totalAmount,
    transactionUuid,
    successUrl,
    failureUrl,
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      gateway: "ESEWA",
      transactionUuid,
      productCode: esewaPayload.productCode,
      amount: order.totalAmount,
      status: "PENDING",
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      status: "PENDING",
      paymentStatus: "PENDING",
    },
  });

  revalidatePath(`/orders/${order.id}`);
  revalidatePath("/admin/payments");

  return {
    ok: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    formUrl: esewaPayload.formUrl,
    fields: esewaPayload.fields,
    env: esewaPayload.env,
  };
}
