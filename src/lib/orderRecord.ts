import { type Delivery, PICKUP_POINTS, type PickupPoint } from "@/config/shipping";
import { DEPARTMENTS } from "@/data/honduras";
import { getProduct, sizesOf, type Size, type Version } from "@/data/products";
import { cleanName, cleanNumber, type Customization } from "./customization";
import type { Order } from "./order";

// Lo que la página manda a /api/pedidos al enviar un pedido por WhatsApp.
// Solo productos, tallas y entrega: los precios los recalcula el servidor con el catálogo.
// De la dirección se guarda solo el departamento y la ciudad (para saber de dónde compran).

export type OrderPayload = {
  id: string;
  lines: { slug: string; size: Size; qty: number; version?: Version; custom?: Customization }[];
  delivery: Delivery;
  department?: string;
  city?: string;
  /** Gorra de regalo elegida (slug); el servidor revisa que el pedido llegue al mínimo. */
  gift?: string;
};

export const toPayload = (order: Order): OrderPayload => ({
  id: order.id,
  lines: order.lines.map(({ slug, size, qty, version, custom }) => ({ slug, size, qty, version, custom })),
  delivery: order.delivery,
  ...(order.gift ? { gift: order.gift.slug } : {}),
  ...(order.delivery.mode === "envio" && order.address
    ? { department: order.address.department, city: order.address.city.trim() }
    : {}),
});

const ID = /^JW-[2-9A-HJ-NP-Z]{4}$/;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Revisa lo que llegó del navegador; null si algo no cuadra con el catálogo. */
export function parsePayload(raw: unknown): OrderPayload | null {
  if (!isObject(raw) || typeof raw.id !== "string" || !ID.test(raw.id)) return null;
  if (!Array.isArray(raw.lines) || raw.lines.length < 1 || raw.lines.length > 30) return null;

  const lines: OrderPayload["lines"] = [];
  for (const l of raw.lines) {
    if (!isObject(l) || typeof l.slug !== "string") return null;
    const product = getProduct(l.slug);
    if (!product || !sizesOf(product).includes(l.size as Size)) return null;
    if (!Number.isInteger(l.qty) || (l.qty as number) < 1 || (l.qty as number) > 10) return null;
    if (l.version !== undefined && !product.versions?.includes(l.version as Version)) return null;
    let custom: Customization | undefined;
    if (l.custom !== undefined) {
      if (!isObject(l.custom) || product.personalizable === false) return null;
      custom = { name: cleanName(String(l.custom.name ?? "")).trim(), number: cleanNumber(String(l.custom.number ?? "")) };
      if (!custom.name && !custom.number) return null;
    }
    lines.push({ slug: product.slug, size: l.size as Size, qty: l.qty as number, version: l.version as Version | undefined, custom });
  }

  const d = raw.delivery;
  let delivery: Delivery;
  if (isObject(d) && d.mode === "envio") delivery = { mode: "envio" };
  else if (isObject(d) && d.mode === "pickup" && PICKUP_POINTS.includes(d.point as PickupPoint)) delivery = { mode: "pickup", point: d.point as PickupPoint };
  else return null;

  const department = DEPARTMENTS.includes(raw.department as never) ? (raw.department as string) : undefined;
  const city = typeof raw.city === "string" ? raw.city.trim().slice(0, 60) || undefined : undefined;
  const gift = typeof raw.gift === "string" && getProduct(raw.gift)?.category === "gorra" ? raw.gift : undefined;
  return { id: raw.id, lines, delivery, ...(gift ? { gift } : {}), ...(delivery.mode === "envio" ? { department, city } : {}) };
}
