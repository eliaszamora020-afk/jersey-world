import { getProduct, type Product, type Size } from "@/data/products";
import type { CartLine } from "@/store/cart";
import { CUSTOM_PRICE, type Customization } from "./customization";

export type ResolvedLine = { product: Product; size: Size; qty: number; custom?: Customization; unitPrice: number; total: number };

export const unitPriceOf = (product: Product, custom?: Customization) => product.price + (custom ? CUSTOM_PRICE : 0);

/** Une cada línea del carrito con su producto (precio, nombre, foto). */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const product = getProduct(l.slug);
    if (!product) return [];
    const unitPrice = unitPriceOf(product, l.custom);
    return [{ product, size: l.size, qty: l.qty, custom: l.custom, unitPrice, total: unitPrice * l.qty }];
  });
}

export const subtotalOf = (lines: ResolvedLine[]) => lines.reduce((sum, l) => sum + l.total, 0);
export const countOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const lineKey = (l: { product?: Product; slug?: string; size: Size; custom?: Customization }) =>
  [l.product?.slug ?? l.slug, l.size, l.custom?.name ?? "", l.custom?.number ?? ""].join("|");
