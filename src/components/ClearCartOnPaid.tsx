"use client";

import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

export function ClearCartOnPaid() {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return null;
}
