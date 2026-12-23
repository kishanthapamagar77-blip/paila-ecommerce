"use client";

import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatNpr } from "@/lib/format";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
  categoryName: string;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (product.stock < 1) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      1,
      true
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const hasDiscount =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-2xl bg-surface-muted border border-border/60"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          {product.stock === 0 ? (
            <span className="rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              Sold out
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-terracotta border border-terracotta/25 backdrop-blur-sm">
              Only {product.stock} left
            </span>
          ) : hasDiscount ? (
            <span className="rounded-full bg-terracotta px-2.5 py-1 text-[11px] font-medium text-white">
              Save {formatNpr(product.compareAtPrice! - product.price)}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={product.stock === 0}
          className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm border border-border/80 backdrop-blur-sm transition-all duration-200 hover:bg-accent hover:text-white hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0"
          aria-label={`Add ${product.name} to bag`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Added
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Quick add
            </>
          )}
        </button>
      </Link>

      <div className="mt-3.5 flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">
            {product.categoryName}
          </p>
          <Link
            href={`/products/${product.slug}`}
            className="mt-1 block text-[15px] font-medium text-foreground hover:text-accent transition-colors truncate"
          >
            {product.name}
          </Link>
        </div>

        <div className="shrink-0 text-right tabular-nums">
          <p className="text-[15px] font-semibold text-foreground">
            {formatNpr(product.price)}
          </p>
          {hasDiscount && (
            <p className="text-xs text-ink-muted line-through">
              {formatNpr(product.compareAtPrice!)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
