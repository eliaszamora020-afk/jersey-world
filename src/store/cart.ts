"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, type Size } from "@/data/products";

export type CartLine = { slug: string; size: Size; qty: number };

type CartState = {
  lines: CartLine[];
  drawerOpen: boolean;
  add: (slug: string, size: Size, qty?: number) => void;
  setQty: (slug: string, size: Size, qty: number) => void;
  remove: (slug: string, size: Size) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const MAX_PER_LINE = 10;

/** Nunca más de lo que hay en stock (ni más de 10 por línea). */
export function maxQty(slug: string, size: Size) {
  return Math.min(MAX_PER_LINE, getProduct(slug)?.stock[size] ?? 0);
}

const same = (l: CartLine, slug: string, size: Size) => l.slug === slug && l.size === size;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      add: (slug, size, qty = 1) =>
        set(({ lines }) => {
          const current = lines.find((l) => same(l, slug, size))?.qty ?? 0;
          const next = Math.min(maxQty(slug, size), current + qty);
          if (next <= 0) return {};
          return {
            lines: current
              ? lines.map((l) => (same(l, slug, size) ? { ...l, qty: next } : l))
              : [...lines, { slug, size, qty: next }],
          };
        }),
      setQty: (slug, size, qty) =>
        set(({ lines }) => ({
          lines: lines
            .map((l) => (same(l, slug, size) ? { ...l, qty: Math.min(maxQty(slug, size), qty) } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (slug, size) => set(({ lines }) => ({ lines: lines.filter((l) => !same(l, slug, size)) })),
      clear: () => set({ lines: [] }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    {
      name: "jw-carrito",
      version: 1,
      // Se lee del teléfono después de montar (StoreHydrator), para no chocar con el HTML del servidor
      skipHydration: true,
      partialize: ({ lines }) => ({ lines }),
      // Al cargar, descarta camisas que ya no existen y ajusta al stock actual
      merge: (persisted, current) => {
        const saved = (persisted as { lines?: CartLine[] } | undefined)?.lines ?? [];
        const lines = saved
          .map((l) => ({ ...l, qty: Math.min(l.qty, maxQty(l.slug, l.size)) }))
          .filter((l) => l.qty > 0);
        return { ...current, lines };
      },
    },
  ),
);

