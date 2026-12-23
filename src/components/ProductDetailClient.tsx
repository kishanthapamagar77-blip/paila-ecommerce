"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { useCart } from "@/components/CartProvider";

export function ProductDetailClient({
  product,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    imageUrl: string;
    stock: number;
  };
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock < 1;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity,
      true
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity,
      false
    );
    router.push("/checkout");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="inline-flex items-center rounded-full border border-border bg-surface h-12 px-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={outOfStock || quantity <= 1}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:text-foreground disabled:opacity-35 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[36px] text-center text-sm font-semibold tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={outOfStock || quantity >= product.stock}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:text-foreground disabled:opacity-35 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {outOfStock ? (
            "Currently sold out"
          ) : added ? (
            <>
              <Check className="h-4 w-4" />
              Added to bag
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Add to bag
            </>
          )}
        </button>
      </div>

      {!outOfStock && (
        <button
          type="button"
          onClick={handleBuyNow}
          className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-esewa px-6 text-sm font-semibold text-white hover:bg-esewa-dark transition-colors shadow-sm"
        >
          <Zap className="h-4 w-4" />
          Buy now with eSewa
        </button>
      )}
    </div>
  );
}
