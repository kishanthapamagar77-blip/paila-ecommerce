"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";

export function CartButton() {
  const { totalItems, openCart, hydrated } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      className="relative inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground hover:border-foreground/30 transition-colors"
      aria-label="Open shopping bag"
    >
      <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
      <span className="hidden sm:inline">Bag</span>
      {hydrated && totalItems > 0 && (
        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white tabular-nums">
          {totalItems}
        </span>
      )}
    </button>
  );
}
