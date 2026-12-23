"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string;
  stock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "paila_cart_v1";
const EMPTY_ITEMS: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: CartItem[] = EMPTY_ITEMS;

function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getCartSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function writeCart(nextItems: CartItem[]): void {
  try {
    const raw = JSON.stringify(nextItems);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = nextItems;
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

const subscribeHydrated = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    getClientHydrated,
    getServerHydrated
  );
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1, openDrawer = true) => {
      const prev = getCartSnapshot();
      const existing = prev.find((i) => i.productId === incoming.productId);
      const next = existing
        ? prev.map((i) =>
            i.productId === incoming.productId
              ? {
                  ...i,
                  ...incoming,
                  quantity: Math.max(1, Math.min(incoming.stock, i.quantity + quantity)),
                }
              : i
          )
        : [
            ...prev,
            {
              ...incoming,
              quantity: Math.max(1, Math.min(incoming.stock, quantity)),
            },
          ];
      writeCart(next);
      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const prev = getCartSnapshot();
    if (quantity <= 0) {
      writeCart(prev.filter((i) => i.productId !== productId));
      return;
    }
    writeCart(
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.stock, Math.max(1, quantity)) }
          : i
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = getCartSnapshot();
    writeCart(prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_ITEMS);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return {
      items,
      isOpen,
      hydrated,
      totalItems,
      subtotal,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [
    items,
    isOpen,
    hydrated,
    openCart,
    closeCart,
    toggleCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
