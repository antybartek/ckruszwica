"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FREE_SHIPPING_THRESHOLD } from "./catalog";

export interface CartLine {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  sku: string;
  oem: string;
  qty: number;
  maxQty: number;
}

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  lastAdded: string | null;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export { FREE_SHIPPING_THRESHOLD };

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      lastAdded: null,
      add: (line, qty = 1) => {
        const existing = get().lines.find((l) => l.productId === line.productId);
        const maxQty = Math.max(1, line.maxQty);
        const nextQty = Math.min((existing?.qty ?? 0) + qty, maxQty);
        set({
          lines: existing
            ? get().lines.map((l) => (l.productId === line.productId ? { ...l, qty: nextQty } : l))
            : [...get().lines, { ...line, qty: Math.min(qty, maxQty) }],
          lastAdded: line.productId,
          isOpen: true,
        });
      },
      remove: (productId) => set({ lines: get().lines.filter((l) => l.productId !== productId) }),
      setQty: (productId, qty) =>
        set({
          lines: get()
            .lines.map((l) =>
              l.productId === productId ? { ...l, qty: Math.max(1, Math.min(qty, Math.max(1, l.maxQty))) } : l,
            )
            .filter((l) => l.qty > 0),
        }),
      clear: () => set({ lines: [], lastAdded: null }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),
    }),
    {
      name: "ck-cart-v1",
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
}
