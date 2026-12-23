import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  formatDate,
  formatNpr,
} from "@/lib/format";

async function DashboardData() {
  await connection();

  const [
    productsCount,
    lowStockProducts,
    allOrders,
    recentOrders,
    completedPaymentsAgg,
    pendingOrdersCount,
  ] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({
      where: { stock: { lte: 6 } },
      orderBy: { stock: "asc" },
      include: { category: true },
      take: 6,
    }),
    prisma.order.count(),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "COMPLETE" },
      _sum: { totalAmount: true },
      _count: { id: true },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);

  const totalRevenue = completedPaymentsAgg._sum.totalAmount ?? 0;
  const paidOrdersCount = completedPaymentsAgg._count.id;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            Dashboard
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight">
            Store overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:border-foreground/30 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            Manage orders
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium uppercase tracking-[0.1em]">
              Verified revenue
            </span>
            <TrendingUp className="h-4 w-4 text-esewa-dark" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
            {formatNpr(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            From {paidOrdersCount} paid eSewa {paidOrdersCount === 1 ? "order" : "orders"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium uppercase tracking-[0.1em]">
              Total orders
            </span>
            <ShoppingCart className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
            {allOrders}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {pendingOrdersCount} awaiting payment
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium uppercase tracking-[0.1em]">
              Active products
            </span>
            <Package className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
            {productsCount}
          </p>
          <p className="mt-1 text-xs text-ink-muted">Live on storefront</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-medium uppercase tracking-[0.1em]">
              Low stock alerts
            </span>
            <AlertTriangle className="h-4 w-4 text-terracotta" />
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-xs text-ink-muted">6 units or fewer remaining</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <section className="xl:col-span-8 rounded-2xl border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="text-base font-semibold">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-left text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
                  <th className="px-6 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">eSewa</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-ink-muted">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-background/60 transition-colors">
                      <td className="px-6 py-3.5">
                        <Link
                          href={`/orders/${order.id}`}
                          className="font-mono text-xs font-semibold text-foreground hover:text-accent"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-[11px] text-ink-muted">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{order.customerName}</p>
                        <p className="text-xs text-ink-muted">{order.shippingCity}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums">
                        {formatNpr(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            PAYMENT_STATUS_STYLES[order.paymentStatus] ||
                            "bg-stone-100 text-stone-700 border-stone-200"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            ORDER_STATUS_STYLES[order.status] ||
                            "bg-stone-100 text-stone-700 border-stone-200"
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock */}
        <section className="xl:col-span-4 rounded-2xl border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="text-base font-semibold">Low stock</h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-accent hover:underline"
            >
              Inventory
            </Link>
          </div>
          <div className="divide-y divide-border">
            {lowStockProducts.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-ink-muted">
                All products are well stocked.
              </p>
            ) : (
              lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-6 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-10 w-10 rounded-lg object-cover bg-surface-muted border border-border/60 shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="block truncate text-sm font-medium text-foreground hover:text-accent"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-ink-muted">{product.category.name}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                      product.stock === 0
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-border bg-surface-muted/40 px-6 py-3.5">
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-foreground"
            >
              <CreditCard className="h-3.5 w-3.5 text-esewa-dark" />
              Inspect eSewa transaction ledger &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-surface-muted animate-pulse" />
          ))}
        </div>
      }
    >
      <DashboardData />
    </Suspense>
  );
}
