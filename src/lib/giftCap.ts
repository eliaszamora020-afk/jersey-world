import { caps, type Product, stockOf } from "@/data/products";
import type { Totals } from "./pricing";

// Promo "Gorra gratis": con L2,000 o más en compras (ya con las promos aplicadas, sin contar el
// envío) el cliente elige una gorra de regalo. Solo para los primeros 30 pedidos que la piden
// por la página; el conteo sale de la base de datos (/api/gorra-gratis).

export const GIFT_CAP = {
  /** Compra mínima en lempiras, después de descuentos y sin envío. */
  minimum: 2000,
  /** Cuántas gorras se regalan en total. */
  limit: 30,
} as const;

/** Lo que cuenta para llegar al mínimo: lo comprado menos las promos (el envío no cuenta). */
export const giftBase = (totals: Pick<Totals, "subtotal" | "discounts">) =>
  totals.subtotal - totals.discounts.reduce((sum, d) => sum + d.amount, 0);

export const giftEligible = (totals: Pick<Totals, "subtotal" | "discounts">) => giftBase(totals) >= GIFT_CAP.minimum;

/** Lo que le falta para ganarse la gorra (0 si ya llegó). */
export const giftMissing = (totals: Pick<Totals, "subtotal" | "discounts">) => Math.max(0, GIFT_CAP.minimum - giftBase(totals));

/**
 * Gorras que se pueden regalar: las que tienen stock, descontando las que ya lleva en el carrito.
 * `inCart` = unidades de cada gorra (slug) que el cliente está comprando.
 */
export function giftOptions(inCart: (slug: string) => number = () => 0): Product[] {
  return caps.filter((c) => stockOf(c, "Única") - inCart(c.slug) > 0);
}

export const isGiftOption = (slug: string, inCart?: (slug: string) => number) => giftOptions(inCart).some((c) => c.slug === slug);
