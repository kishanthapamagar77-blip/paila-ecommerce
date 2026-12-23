import Link from "next/link";
import { Suspense } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { PAYMENT_STATUS_STYLES, formatDateTime, formatNpr } from "@/lib/format";

async function PaymentsLedger() {
  await connection();

  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
        },
      },
    },
  });

  const esewaEnv = process.env.ESEWA_ENV === "production" ? "production" : "sandbox";
  const productCode = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-esewa-dark">
            Payment Gateway
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight">
            eSewa transactions
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-esewa/30 bg-esewa/10 px-3.5 py-1.5 text-xs font-semibold text-esewa-dark">
          <span className="h-2 w-2 rounded-full bg-esewa" />
          Mode: {esewaEnv.toUpperCase()} &middot; Product code: {productCode}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/50 text-left text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
                <th className="px-6 py-3">Transaction UUID</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Ref ID</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Signature</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3">Verified / payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-ink-muted">
                    No eSewa payment records yet.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="align-top hover:bg-background/50">
                    <td className="px-6 py-4 font-mono text-xs text-foreground">
                      {payment.transactionUuid}
                      <p className="mt-0.5 font-sans text-[11px] text-ink-muted">
                        {formatDateTime(payment.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/orders/${payment.order.id}`}
                        className="font-mono text-xs font-semibold text-accent hover:underline"
                      >
                        {payment.order.orderNumber}
                      </Link>
                      <p className="text-xs text-ink-muted">{payment.order.customerName}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-foreground">
                      {payment.refId || "—"}
                    </td>
                    <td className="px-4 py-4 font-semibold tabular-nums">
                      {formatNpr(payment.amount)}
                    </td>
                    <td className="px-4 py-4">
                      {payment.signatureValid === true ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Valid
                        </span>
                      ) : payment.signatureValid === false ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Invalid
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          PAYMENT_STATUS_STYLES[payment.status] ||
                          "bg-stone-100 text-stone-700 border-stone-200"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-ink-muted">
                      {payment.verifiedAt ? formatDateTime(payment.verifiedAt) : "Not verified"}
                      {payment.rawPayload && (
                        <details className="mt-1.5">
                          <summary className="cursor-pointer font-medium text-foreground hover:text-accent">
                            View payload
                          </summary>
                          <pre className="mt-2 max-w-xs overflow-x-auto rounded-lg bg-surface-muted p-2.5 font-mono text-[10px] leading-relaxed text-foreground">
                            {payment.rawPayload}
                          </pre>
                        </details>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}>
      <PaymentsLedger />
    </Suspense>
  );
}
