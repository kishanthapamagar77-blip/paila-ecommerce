import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  formatDateTime,
  formatNpr,
} from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ClearCartOnPaid } from "@/components/ClearCartOnPaid";
import { RetryEsewaButton } from "@/components/RetryEsewaButton";
import { PrintReceiptButton } from "@/components/PrintReceiptButton";

async function OrderContent({
  paramsPromise,
  searchParamsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
  searchParamsPromise: Promise<{ payment?: string }>;
}) {
  await connection();
  const { id } = await paramsPromise;
  const { payment: paymentQuery } = await searchParamsPromise;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!order) {
    notFound();
  }

  const latestPayment = order.payments[0];
  const isPaid = order.paymentStatus === "COMPLETE";

  return (
    <main className="flex-1 mx-auto w-full max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
      {isPaid && paymentQuery === "success" && <ClearCartOnPaid />}

      <div className="rounded-3xl border border-border bg-surface p-7 sm:p-10 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-border pb-7">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-medium">
              {isPaid ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                  Payment verified via eSewa
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <Clock className="h-5 w-5" />
                  Awaiting payment confirmation
                </span>
              )}
            </div>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight">
              Order {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                ORDER_STATUS_STYLES[order.status] || "bg-stone-100 text-stone-700 border-stone-200"
              }`}
            >
              Order: {ORDER_STATUS_LABELS[order.status] || order.status}
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                PAYMENT_STATUS_STYLES[order.paymentStatus] ||
                "bg-stone-100 text-stone-700 border-stone-200"
              }`}
            >
              eSewa: {order.paymentStatus}
            </span>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 text-sm border-b border-border pb-7">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Shipping to
            </h2>
            <p className="mt-2 font-medium text-foreground">{order.customerName}</p>
            <p className="text-ink-muted">{order.shippingAddress}</p>
            <p className="text-ink-muted">{order.shippingCity}, Nepal</p>
            <p className="mt-1.5 text-ink-muted">{order.customerPhone}</p>
            <p className="text-ink-muted">{order.customerEmail}</p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              eSewa payment reference
            </h2>
            <div className="mt-2 space-y-1.5">
              <p className="text-ink-muted">
                Transaction UUID:{" "}
                <span className="font-mono text-xs text-foreground">
                  {latestPayment?.transactionUuid || "—"}
                </span>
              </p>
              <p className="text-ink-muted">
                eSewa Ref ID:{" "}
                <span className="font-mono text-xs font-semibold text-foreground">
                  {latestPayment?.refId || "Pending"}
                </span>
              </p>
              {latestPayment?.signatureValid !== null &&
                latestPayment?.signatureValid !== undefined && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-esewa-dark font-medium mt-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    HMAC-SHA256 signature:{" "}
                    {latestPayment.signatureValid ? "Valid" : "Mismatch"}
                  </p>
                )}
            </div>
          </div>
        </div>

        <div className="mt-7">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted mb-4">
            Items ordered
          </h2>
          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3.5">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="h-14 w-14 rounded-xl object-cover bg-surface-muted border border-border/60"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.productName}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {formatNpr(item.unitPrice)} &times; {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatNpr(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span className="tabular-nums text-foreground">{formatNpr(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Delivery</span>
              <span className="tabular-nums text-foreground">
                {order.deliveryCharge === 0 ? "Free" : formatNpr(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatNpr(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap items-center gap-3">
            <PrintReceiptButton />
            <Link
              href="/#catalog"
              className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
            >
              Continue shopping
            </Link>
          </div>
          {!isPaid && <RetryEsewaButton orderId={order.id} label="Complete eSewa payment" />}
        </div>
      </div>
    </main>
  );
}

export default function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-background" />}>
        <SiteHeader />
      </Suspense>
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-3xl px-5 py-16">
            <div className="h-96 rounded-3xl bg-surface-muted animate-pulse" />
          </main>
        }
      >
        <OrderContent paramsPromise={params} searchParamsPromise={searchParams} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
