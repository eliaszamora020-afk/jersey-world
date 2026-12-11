"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, type Size, type Version } from "@/data/products";
import { type Customization, sameCustom } from "@/lib/customization";

/** Una línea = camisa + talla + versión (si tiene) + (opcional) nombre y número. */
export type CartLine = { slug: string; size: Size; qty: number; version?: Version; custom?: Customization };
export type LineId = Pick<CartLine, "slug" | "size" | "version" | "custom">;

type CartState = {
  lines: CartLine[];
  /** Gorra de regalo elegida (promo Gorra gratis); cuenta solo si el carrito llega al mínimo. */
  gift: string | null;
  setGift: (slug: string | null) => void;
  drawerOpen: boolean;
  add: (id: LineId, qty?: number) => void;
  setQty: (id: LineId, qty: number) => void;
  remove: (id: LineId) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const MAX_PER_SIZE = 10;

const same = (a: LineId, b: LineId) =>
  a.slug === b.slug && a.size === b.size && a.version === b.version && sameCustom(a.custom, b.custom);
const sameSize = (a: LineId, b: LineId) => a.slug === b.slug && a.size === b.size;

/** Stock de esa talla (máx. 10), compartido entre versiones y líneas con y sin personalizar. */
export function stockCap(slug: string, size: Size) {
  return Math.min(MAX_PER_SIZE, getProduct(slug)?.stock[size] ?? 0);
}

/** Cuántas puede tener esta línea sin pasarse del stock, contando las otras líneas de la misma talla. */
export function lineMax(lines: CartLine[], id: LineId) {
  const others = lines.filter((l) => sameSize(l, id) && !same(l, id)).reduce((n, l) => n + l.qty, 0);
  return Math.max(0, stockCap(id.slug, id.size) - others);
}

/** Unidades de esa camisa y talla ya en el carrito (con o sin nombre). */
export const qtyOfSize = (lines: CartLine[], slug: string, size: Size) =>
  lines.filter((l) => l.slug === slug && l.size === size).reduce((n, l) => n + l.qty, 0);

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      gift: null,
      drawerOpen: false,
      setGift: (gift) => set({ gift }),
      add: (id, qty = 1) =>
        set(({ lines }) => {
          const current = lines.find((l) => same(l, id))?.qty ?? 0;
          const next = Math.min(lineMax(lines, id), current + qty);
          if (next <= current) return {};
          return {
            lines: current ? lines.map((l) => (same(l, id) ? { ...l, qty: next } : l)) : [...lines, { ...id, qty: next }],
          };
        }),
      setQty: (id, qty) =>
        set(({ lines }) => ({
          lines: lines.map((l) => (same(l, id) ? { ...l, qty: Math.min(lineMax(lines, id), qty) } : l)).filter((l) => l.qty > 0),
        })),
      remove: (id) => set(({ lines }) => ({ lines: lines.filter((l) => !same(l, id)) })),
      clear: () => set({ lines: [], gift: null }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    {
      name: "jw-carrito",
      version: 1,
      // Se lee del teléfono después de montar (StoreHydrator), para no chocar con el HTML del servidor
      skipHydration: true,
      partialize: ({ lines, gift }) => ({ lines, gift }),
      // Al cargar, descarta camisas que ya no existen y ajusta al stock actual
      merge: (persisted, current) => {
        const { lines: saved = [], gift = null } = (persisted as { lines?: CartLine[]; gift?: string | null } | undefined) ?? {};
        const lines: CartLine[] = [];
        for (const entry of saved) {
          // Camisas que ahora tienen versiones: lo guardado antes pasa a la primera (Fanático)
          const versions = getProduct(entry.slug)?.versions;
          let l = versions && !(entry.version && versions.includes(entry.version)) ? { ...entry, version: versions[0] } : entry;
          // Ediciones exclusivas: lo personalizado antes se descarta
          if (l.custom && getProduct(l.slug)?.personalizable === false) l = { ...l, custom: undefined };
          const qty = Math.min(l.qty, lineMax(lines, l));
          if (qty > 0) lines.push({ ...l, qty });
        }
        // La gorra de regalo se conserva solo si sigue existiendo
        return { ...current, lines, gift: gift && getProduct(gift)?.category === "gorra" ? gift : null };
      },
    },
  ),
);
