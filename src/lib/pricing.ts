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
 * liquidación no entra (no tiene versión). No se combina con otros descuentos.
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

export function totalsOf(lines: PricedLine[], delivery: Delivery): Totals {
  const subtotal = subtotalOf(lines);
  const discounts = pairDiscounts(lines);
  const shipping = lines.length ? shippingOf(delivery) : 0;
  const total = subtotal - discounts.reduce((sum, d) => sum + d.amount, 0) + shipping;
  return { subtotal, discounts, shipping, total };
}
