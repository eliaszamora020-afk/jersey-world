import { getProduct, priceOf, type Product, type Size, type Version } from "@/data/products";
import type { CartLine } from "@/store/cart";
import { CUSTOM_PRICE, type Customization } from "./customization";

export type ResolvedLine = {
  product: Product;
  size: Size;
  qty: number;
  version?: Version;
  custom?: Customization;
  unitPrice: number;
  total: number;
};

export const unitPriceOf = (product: Product, version?: Version, custom?: Customization) =>
  priceOf(product, version) + (custom ? CUSTOM_PRICE : 0);

/** Une cada línea del carrito con su producto (precio, nombre, foto). */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const product = getProduct(l.slug);
    if (!product) return [];
    const unitPrice = unitPriceOf(product, l.version, l.custom);
    return [{ product, size: l.size, qty: l.qty, version: l.version, custom: l.custom, unitPrice, total: unitPrice * l.qty }];
  });
}

export const subtotalOf = (lines: { qty: number; unitPrice: number }[]) => lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
export const countOf = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const lineKey = (l: { product?: Product; slug?: string; size: Size; version?: Version; custom?: Customization }) =>
  [l.product?.slug ?? l.slug, l.size, l.version ?? "", l.custom?.name ?? "", l.custom?.number ?? ""].join("|");
