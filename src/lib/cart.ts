import { getProduct, type Product, type Size } from "@/data/products";
import type { CartLine } from "@/store/cart";

export type ResolvedLine = { product: Product; size: Size; qty: number; total: number };

/** Une cada línea del carrito con su producto (precio, nombre, foto). */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const product = getProduct(l.slug);
    return product ? [{ product, size: l.size, qty: l.qty, total: product.price * l.qty }] : [];
  });
}

export const subtotalOf = (lines: ResolvedLine[]) => lines.reduce((sum, l) => sum + l.total, 0);
export const countOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
