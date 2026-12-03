import { type Version, VERSIONS } from "@/data/products";
import { type Delivery, shippingOf } from "@/config/shipping";
import { subtotalOf } from "./cart";

/** Lo mínimo de una línea para calcular el pedido (sirve para el carrito y para un pedido guardado). */
type PricedLine = { qty: number; unitPrice: number; version?: Version };

export type Discount = { label: string; amount: number };
export type Totals = { subtotal: number; discounts: Discount[]; shipping: number; total: number };

/**
 * Promoción de dos: cada par de camisas de la misma versión cuesta el precio de la promo
 * (2 Fanático L1,700, 2 Pro Player L2,100). La personalización se cobra aparte y la
 * liquidación no entra (no tiene versión).
 */
export function pairDiscounts(lines: PricedLine[]): Discount[] {
  return (Object.keys(VERSIONS) as Version[]).flatMap((v) => {
    const units = lines.filter((l) => l.version === v).reduce((n, l) => n + l.qty, 0);
    const pairs = Math.floor(units / 2);
    const { label, price, pairPrice } = VERSIONS[v];
    const amount = pairs * (2 * price - pairPrice);
    return amount > 0 ? [{ label: `Promo 2 ${label}${pairs > 1 ? ` (×${pairs})` : ""}`, amount }] : [];
  });
}

/** Cada cuántas camisas nuevas sale una gratis ("3 más 1 gratis"). */
export const FREE_EVERY = 4;

/**
 * 3 más 1 gratis: de cada 4 camisas nuevas (Fanático y Pro se pueden mezclar) la más barata
 * sale gratis. Se regala la camisa: su personalización se cobra igual. La liquidación no entra.
 */
export function freeShirtDiscounts(lines: PricedLine[]): Discount[] {
  const prices = lines
    .flatMap((l) => (l.version ? Array<number>(l.qty).fill(VERSIONS[l.version].price) : []))
    .sort((a, b) => b - a);
  const free = prices.filter((_, i) => i % FREE_EVERY === FREE_EVERY - 1);
  const amount = free.reduce((sum, p) => sum + p, 0);
  return amount > 0 ? [{ label: `3 más 1 gratis${free.length > 1 ? ` (×${free.length})` : ""}`, amount }] : [];
}

const saved = (discounts: Discount[]) => discounts.reduce((sum, d) => sum + d.amount, 0);

/** Las promos no se suman: se aplica sola la que más le ahorra al cliente. */
export function promoDiscounts(lines: PricedLine[]): Discount[] {
  const pairs = pairDiscounts(lines);
  const free = freeShirtDiscounts(lines);
  return saved(free) > saved(pairs) ? free : pairs;
}

export function totalsOf(lines: PricedLine[], delivery: Delivery): Totals {
  const subtotal = subtotalOf(lines);
  const discounts = promoDiscounts(lines);
  const shipping = lines.length ? shippingOf(delivery) : 0;
  const total = subtotal - saved(discounts) + shipping;
  return { subtotal, discounts, shipping, total };
}
