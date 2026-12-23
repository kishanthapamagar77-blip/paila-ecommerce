import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { PAYMENT_STATUS_STYLES, formatDateTime, formatNpr } from "@/lib/format";
import { AdminOrderControls } from "@/components/AdminOrderControls";

const FILTER_TABS = ["ALL", "PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "FAILED"];

async function OrdersList({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ status?: string }>;
}) {
  await connection();
  const { status } = await searchParamsPromise;
  const activeStatus = status && FILTER_TABS.includes(status) ? status : "ALL";

  const orders = await prisma.order.findMany({
    where: activeStatus === "ALL" ? undefined : { status: activeStatus },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
          Fulfillment
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight">Orders</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "ALL" ? "/admin/orders" : `/admin/orders?status=${tab}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeStatus === tab
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-ink-muted hover:text-foreground"
            }`}
          >
            {tab}
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/50 text-left text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
                <th className="px-6 py-3">Order</th>
                <th className="px-4 py-3">Customer &amp; address</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">eSewa status</th>
                <th className="px-6 py-3">Fulfillment &amp; verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-ink-muted">
                    No orders match this filter.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const latestPayment = order.payments[0];
                  return (
                    <tr key={order.id} className="align-top hover:bg-background/50">
                      <td className="px-6 py-4">
                        <Link
                          href={`/orders/${order.id}`}
                          className="font-mono text-xs font-semibold text-foreground hover:text-accent"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">{order.customerName}</p>
                        <p className="text-xs text-ink-muted">{order.customerPhone}</p>
                        <p className="text-xs text-ink-muted">
                          {order.shippingAddress}, {order.shippingCity}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-ink-muted">
                        <ul className="space-y-0.5">
                          {order.items.map((item) => (
                            <li key={item.id}>
                              {item.quantity}&times; {item.productName}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-4 font-semibold tabular-nums">
                        {formatNpr(order.totalAmount)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            PAYMENT_STATUS_STYLES[order.paymentStatus] ||
                            "bg-stone-100 text-stone-700 border-stone-200"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                        {latestPayment?.refId && (
                          <p className="mt-1 font-mono text-[10px] text-ink-muted">
                            Ref: {latestPayment.refId}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <AdminOrderControls
                          orderId={order.id}
                          currentStatus={order.status}
                          hasPayment={Boolean(latestPayment)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}>
      <OrdersList searchParamsPromise={searchParams} />
    </Suspense>
  );
}
