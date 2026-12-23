import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatNpr } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RetryEsewaButton } from "@/components/RetryEsewaButton";

async function FailureContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ orderId?: string; reason?: string }>;
}) {
  await connection();
  const { orderId, reason } = await searchParamsPromise;

  const order = orderId
    ? await prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          paymentStatus: true,
        },
      })
    : null;

  const reasonLabel =
    reason === "cancelled"
      ? "You cancelled the payment on eSewa before completing it."
      : reason === "invalid_payload" || reason === "missing_payload"
        ? "We did not receive a valid payment response from eSewa."
        : reason === "order_not_found"
          ? "We could not match that transaction to an existing order."
          : "eSewa could not confirm this transaction.";

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-border bg-surface p-8 sm:p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 mb-5">
        <AlertCircle className="h-7 w-7" strokeWidth={1.75} />
      </div>
      <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
        Payment not completed
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{reasonLabel}</p>

      {order && (
        <div className="mt-6 rounded-2xl border border-border bg-background p-4 text-sm text-left space-y-1.5">
          <div className="flex justify-between">
            <span className="text-ink-muted">Order number</span>
            <span className="font-mono font-medium">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Amount due</span>
            <span className="font-semibold tabular-nums">{formatNpr(order.totalAmount)}</span>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        {order && order.paymentStatus !== "COMPLETE" && (
          <RetryEsewaButton orderId={order.id} />
        )}
        <Link
          href="/#catalog"
          className="inline-flex items-center justify-center rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:border-foreground/30 transition-colors"
        >
          Back to store
        </Link>
      </div>
    </div>
  );
}

export default function EsewaFailurePage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; reason?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-background" />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <Suspense fallback={<div className="h-72 w-full max-w-lg rounded-3xl bg-surface-muted animate-pulse" />}>
          <FailureContent searchParamsPromise={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
