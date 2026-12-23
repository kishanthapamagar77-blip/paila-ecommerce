import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatNpr, parseProductDetails } from "@/lib/format";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

async function ProductContent({ paramsPromise }: { paramsPromise: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await paramsPromise;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product || !product.isActive) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
    },
    include: { category: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  const detailsList = parseProductDetails(product.details);
  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;

  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
      <div className="mb-8 flex items-center gap-2 text-sm text-ink-muted">
        <Link href="/" className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </Link>
        <span>/</span>
        <Link
          href={`/?category=${product.category.slug}#catalog`}
          className="hover:text-foreground transition-colors"
        >
          {product.category.name}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <div className="aspect-square overflow-hidden rounded-3xl bg-surface-muted border border-border/70">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            {product.category.name}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3 tabular-nums">
            <span className="text-2xl font-semibold text-foreground">
              {formatNpr(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-ink-muted line-through">
                  {formatNpr(product.compareAtPrice!)}
                </span>
                <span className="rounded-full bg-terracotta/15 px-2.5 py-0.5 text-xs font-semibold text-terracotta">
                  Save {formatNpr(product.compareAtPrice! - product.price)}
                </span>
              </>
            )}
          </div>

          <div className="mt-4 flex items-center gap-3 text-xs">
            <span className="font-mono text-ink-muted">SKU: {product.sku}</span>
            <span className="text-border">&bull;</span>
            {product.stock > 5 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                In stock ({product.stock} available)
              </span>
            ) : product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-terracotta">
                <span className="h-2 w-2 rounded-full bg-terracotta" />
                Low stock — only {product.stock} left
              </span>
            ) : (
              <span className="font-medium text-rose-700">Out of stock</span>
            )}
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-foreground/80">
            {product.description}
          </p>

          <div className="mt-8">
            <ProductDetailClient
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                stock: product.stock,
              }}
            />
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 border-t border-border pt-6 text-xs text-ink-muted sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-accent shrink-0" />
              <span>Free delivery over Rs. 5,000</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-esewa-dark shrink-0" />
              <span>eSewa ePay v2 verified</span>
            </div>
          </div>

          {detailsList.length > 0 && (
            <div className="mt-7 border-t border-border pt-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Specifications &amp; craft
              </h2>
              <ul className="mt-4 space-y-2.5">
                {detailsList.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-border pt-14">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight">
              You may also like
            </h2>
            <Link
              href="/#catalog"
              className="text-sm font-medium text-accent hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={{
                  id: item.id,
                  name: item.name,
                  slug: item.slug,
                  price: item.price,
                  compareAtPrice: item.compareAtPrice,
                  stock: item.stock,
                  imageUrl: item.imageUrl,
                  isFeatured: item.isFeatured,
                  categoryName: item.category.name,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border bg-background" />}>
        <SiteHeader />
      </Suspense>
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-6xl px-5 sm:px-8 py-14">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7 aspect-square rounded-3xl bg-surface-muted animate-pulse" />
              <div className="lg:col-span-5 space-y-4 py-8">
                <div className="h-4 w-24 rounded bg-surface-muted animate-pulse" />
                <div className="h-10 w-3/4 rounded bg-surface-muted animate-pulse" />
                <div className="h-8 w-32 rounded bg-surface-muted animate-pulse" />
                <div className="h-28 w-full rounded bg-surface-muted animate-pulse" />
              </div>
            </div>
          </main>
        }
      >
        <ProductContent paramsPromise={params} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
