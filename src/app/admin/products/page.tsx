import Link from "next/link";
import { Suspense } from "react";
import { Edit2, Plus } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatNpr } from "@/lib/format";
import { ProductRowControls } from "@/components/AdminProductActions";
import { CategoryQuickAdd } from "@/components/CategoryQuickAdd";

async function ProductsList({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ saved?: string; q?: string }>;
}) {
  await connection();
  const { saved, q } = await searchParamsPromise;
  const query = (q || "").trim();

  const products = await prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { sku: { contains: query } },
            { category: { name: { contains: query } } },
          ],
        }
      : undefined,
    include: { category: true },
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            Catalog
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight">Products</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add product
        </Link>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Product {saved === "created" ? "created" : "updated"} and published to the store.
        </div>
      )}

      <CategoryQuickAdd />

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-b border-border">
          <p className="text-sm text-ink-muted">
            {products.length} {products.length === 1 ? "product" : "products"} in database
          </p>
          <form method="GET" action="/admin/products" className="flex items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search name or SKU..."
              className="h-9 w-56 rounded-full border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 rounded-full border border-border bg-surface px-4 text-xs font-semibold hover:border-foreground/30"
            >
              Filter
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/50 text-left text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
                <th className="px-6 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Visibility &amp; actions</th>
                <th className="px-6 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-ink-muted">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-background/60 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-12 w-12 rounded-xl object-cover bg-surface-muted border border-border/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/products/${product.slug}`}
                            className="font-medium text-foreground hover:text-accent truncate block"
                          >
                            {product.name}
                          </Link>
                          <p className="font-mono text-[11px] text-ink-muted">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-ink-muted">{product.category.name}</td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                      {formatNpr(product.price)}
                      {product.compareAtPrice && (
                        <span className="ml-1.5 text-xs font-normal text-ink-muted line-through">
                          {formatNpr(product.compareAtPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stock === 0
                            ? "bg-rose-50 text-rose-700"
                            : product.stock <= 5
                              ? "bg-amber-50 text-amber-800"
                              : "bg-surface-muted text-foreground"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <ProductRowControls
                        productId={product.id}
                        productName={product.name}
                        isActive={product.isActive}
                        isFeatured={product.isFeatured}
                      />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:border-foreground/30 transition-colors"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Link>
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

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-surface-muted animate-pulse" />}>
      <ProductsList searchParamsPromise={searchParams} />
    </Suspense>
  );
}
