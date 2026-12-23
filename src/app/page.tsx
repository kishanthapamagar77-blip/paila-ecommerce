import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, PackageCheck, Search, ShieldCheck, Truck, X } from "lucide-react";
import { connection } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";

interface HomeSearchParams {
  category?: string;
  q?: string;
  sort?: string;
}

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <span className="font-serif text-2xl font-semibold tracking-tight text-foreground">
          paila<span className="text-terracotta">.</span>
        </span>
        <div className="h-9 w-36 rounded-full bg-surface-muted animate-pulse" />
      </div>
    </header>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="aspect-square rounded-2xl bg-surface-muted animate-pulse" />
          <div className="h-3 w-16 rounded bg-surface-muted animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-surface-muted animate-pulse" />
        </div>
      ))}
    </div>
  );
}

async function CatalogSection({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<HomeSearchParams>;
}) {
  await connection();
  const params = await searchParamsPromise;
  const activeCategory = (params.category || "").trim();
  const query = (params.q || "").trim();
  const sort = (params.sort || "featured").trim();

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
  });

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price-asc"
      ? [{ price: "asc" }]
      : sort === "price-desc"
        ? [{ price: "desc" }]
        : sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ isFeatured: "desc" }, { createdAt: "asc" }];

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      ...(activeCategory
        ? {
            category: { slug: activeCategory },
          }
        : {}),
      ...(query
        ? {
            OR: [
              { name: { contains: query } },
              { description: { contains: query } },
              { sku: { contains: query } },
              { category: { name: { contains: query } } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy,
  });

  const buildUrl = (updates: Partial<HomeSearchParams>) => {
    const next = new URLSearchParams();
    const cat = updates.category !== undefined ? updates.category : activeCategory;
    const q = updates.q !== undefined ? updates.q : query;
    const s = updates.sort !== undefined ? updates.sort : sort;
    if (cat) next.set("category", cat);
    if (q) next.set("q", q);
    if (s && s !== "featured") next.set("sort", s);
    const qs = next.toString();
    return qs ? `/?${qs}#catalog` : "/#catalog";
  };

  return (
    <section id="catalog" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20 scroll-mt-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
            The Collection
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            Everyday objects, built to last
          </h2>
        </div>

        <form action="/" method="GET" className="flex flex-wrap items-center gap-2.5">
          {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search products..."
              className="h-10 w-52 sm:w-60 rounded-full border border-border bg-surface pl-10 pr-4 text-sm text-foreground placeholder:text-ink-muted/80 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
          </div>
          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort products"
            className="h-10 rounded-full border border-border bg-surface px-4 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="newest">Newest arrivals</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-full bg-foreground px-4 text-sm font-medium text-white hover:bg-accent transition-colors"
          >
            Apply
          </button>
        </form>
      </div>

      <div className="mt-6 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildUrl({ category: "" })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors border ${
              !activeCategory
                ? "bg-accent text-white border-accent"
                : "bg-surface text-ink-muted border-border hover:text-foreground hover:border-foreground/30"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.slug })}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors border ${
                activeCategory === cat.slug
                  ? "bg-accent text-white border-accent"
                  : "bg-surface text-ink-muted border-border hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {cat.name}
              <span className="ml-1.5 text-xs opacity-70">{cat._count.products}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm text-ink-muted">
          <span>
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
          {(activeCategory || query) && (
            <Link
              href="/#catalog"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground hover:border-foreground/30 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear filters
            </Link>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface py-16 text-center px-6">
          <p className="font-serif text-xl text-foreground">No matching goods found</p>
          <p className="mt-2 text-sm text-ink-muted">
            Try clearing your search or choosing a different category.
          </p>
          <Link
            href="/#catalog"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover transition-colors"
          >
            Show all products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                stock: product.stock,
                imageUrl: product.imageUrl,
                isFeatured: product.isFeatured,
                categoryName: product.category.name,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<HomeSearchParams>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="relative overflow-hidden border-b border-border bg-[#ece7df]">
          <div className="relative mx-auto max-w-6xl min-h-[460px] sm:min-h-[540px] flex items-center">
            <img
              src="/images/hero-banner.jpg"
              alt="Handmade stoneware mug, folded oatmeal cashmere shawl, and waxed canvas pack on a sunlit limestone table"
              className="absolute inset-0 h-full w-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#faf8f5]/95 via-[#faf8f5]/78 to-transparent sm:via-[#faf8f5]/55" />

            <div className="relative z-10 max-w-xl px-5 sm:px-8 py-16 sm:py-20">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                Kathmandu Studio &middot; Small Batch
              </p>
              <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.08] tracking-tight text-foreground">
                Objects crafted for slower mornings.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-foreground/75">
                Waxed canvas carry, single-origin Ilam coffee, wheel-thrown stoneware, and
                lokta lighting made to earn a permanent place at home.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="#catalog"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent-hover transition-colors shadow-sm"
                >
                  Shop collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products/rara-waxed-canvas-daypack"
                  className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-surface/80 backdrop-blur-sm px-6 py-3 text-sm font-medium text-foreground hover:bg-surface transition-colors"
                >
                  View flagship pack
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Trust Strip */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-3 sm:px-8">
            <div className="flex items-center gap-3 text-sm">
              <Truck className="h-4 w-4 text-accent shrink-0" strokeWidth={1.75} />
              <span className="text-ink-muted">
                Free delivery across Nepal over{" "}
                <strong className="font-semibold text-foreground">Rs. 5,000</strong>
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <ShieldCheck className="h-4 w-4 text-esewa-dark shrink-0" strokeWidth={1.75} />
              <span className="text-ink-muted">
                Instant, verified checkout via{" "}
                <strong className="font-semibold text-foreground">eSewa ePay v2</strong>
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <PackageCheck className="h-4 w-4 text-accent shrink-0" strokeWidth={1.75} />
              <span className="text-ink-muted">
                Hand-checked and dispatched from{" "}
                <strong className="font-semibold text-foreground">Lalitpur studio</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Database-Backed Product Catalog */}
        <Suspense
          fallback={
            <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16">
              <CatalogSkeleton />
            </section>
          }
        >
          <CatalogSection searchParamsPromise={searchParams} />
        </Suspense>

        {/* Craft Note Band */}
        <section className="border-t border-border bg-surface-muted/70">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
                  Made with intent
                </p>
                <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-foreground">
                  Fewer things, made honestly in small runs.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                  Every piece in the Paila catalog is produced alongside independent workshops
                  across the Kathmandu Valley, Bhaktapur, and Ilam. We price directly in NPR
                  and verify every online payment server-to-server through eSewa before
                  dispatch.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 lg:col-span-7">
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-serif text-3xl font-medium text-foreground">4</p>
                  <p className="mt-1 text-xs text-ink-muted">Local workshops across Nepal</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-serif text-3xl font-medium text-foreground">24h</p>
                  <p className="mt-1 text-xs text-ink-muted">Valley dispatch turnaround</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-5">
                  <p className="font-serif text-3xl font-medium text-foreground">eSewa</p>
                  <p className="mt-1 text-xs text-ink-muted">HMAC-SHA256 verified ePay</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
