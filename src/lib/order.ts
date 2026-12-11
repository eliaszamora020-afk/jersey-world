import { WEB_ORDER_TAG } from "./whatsapp";
import { getProduct, type Size, sizeLabel, sizeNote, type Version, VERSIONS } from "@/data/products";
import { type Address, addressLabel, type Delivery, deliveryLabel } from "@/config/shipping";
import { store } from "@/config/store";
import type { ResolvedLine } from "./cart";
import { type Customization, customLabel } from "./customization";
import { formatPrice } from "./format";
import type { PaymentMethodId } from "./payments";
import { giftEligible, isGiftOption } from "./giftCap";
import { type Totals, totalsOf } from "./pricing";

export type OrderLine = {
  slug: string;
  name: string;
  size: Size;
  qty: number;
  /** Precio unitario: ya incluye la versión y la personalización. */
  unitPrice: number;
  version?: Version;
  custom?: Customization;
};

export type Order = {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  delivery: Delivery;
  /** Solo en envío a domicilio. */
  address?: Address;
  totals: Totals;
  payment: PaymentMethodId;
  /** Gorra de regalo (promo Gorra gratis), si el pedido llegó al mínimo. */
  gift?: { slug: string; name: string };
};

/** JW-4F7K: corto para dictarlo por teléfono, sin letras que se confunden (0/O, 1/I). */
function orderId() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `JW-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/** Las líneas del carrito como quedan en el pedido. */
export const toOrderLines = (resolved: ResolvedLine[]): OrderLine[] =>
  resolved.map((l) => ({
    slug: l.product.slug,
    name: l.product.name,
    size: l.size,
    qty: l.qty,
    unitPrice: l.unitPrice,
    ...(l.version ? { version: l.version } : {}),
    ...(l.custom ? { custom: l.custom } : {}),
  }));

/** La gorra de regalo solo entra si el pedido llega al mínimo y esa gorra sigue disponible. */
export function giftFor(lines: Pick<OrderLine, "slug" | "qty" | "unitPrice" | "version">[], giftSlug: string | null | undefined) {
  if (!giftSlug || !giftEligible(totalsOf(lines, { mode: "envio" }))) return undefined;
  const inCart = (slug: string) => lines.filter((l) => l.slug === slug).reduce((n, l) => n + l.qty, 0);
  const cap = isGiftOption(giftSlug, inCart) ? getProduct(giftSlug) : undefined;
  return cap ? { slug: cap.slug, name: cap.name } : undefined;
}

export function buildOrder(
  resolved: ResolvedLine[],
  delivery: Delivery,
  address: Address,
  payment: PaymentMethodId,
  giftSlug?: string | null,
): Order {
  const lines = toOrderLines(resolved);
  const gift = giftFor(lines, giftSlug);
  return {
    id: orderId(),
    createdAt: new Date().toISOString(),
    lines,
    delivery,
    ...(delivery.mode === "envio" ? { address } : {}),
    totals: totalsOf(lines, delivery),
    payment,
    ...(gift ? { gift } : {}),
  };
}

/** Dónde se entrega, en una línea: la dirección o el punto de pickup. */
export const deliveryPlace = (order: Pick<Order, "delivery" | "address">) =>
  order.delivery.mode === "envio" && order.address ? addressLabel(order.address) : deliveryLabel(order.delivery);

/** "Fanático · Talla M · Personalizada: PÉREZ 10": detalle de una línea para el carrito y el mensaje. */
export function lineDetail(l: Pick<OrderLine, "slug" | "size" | "version" | "custom">) {
  const note = sizeNote(getProduct(l.slug), l.size);
  return [l.version && VERSIONS[l.version].label, sizeLabel(l.size), note, l.custom && `Personalizada: ${customLabel(l.custom)}`]
    .filter(Boolean)
    .join(" · ");
}

/** Texto del pedido para WhatsApp (los *asteriscos* salen en negrita). */
export function orderMessage(order: Order, paymentLine: string) {
  const { totals, delivery } = order;
  return [
    WEB_ORDER_TAG,
    `Pedido *${order.id}*`,
    "",
    `¡Hola ${store.name}! Quiero confirmar este pedido:`,
    "",
    ...order.lines.map((l) => `• ${l.name} — ${lineDetail(l)} × ${l.qty} — ${formatPrice(l.unitPrice * l.qty)}`),
    ...(order.gift ? [`🎁 *Gorra gratis:* ${order.gift.name} — Talla única — Gratis`] : []),
    "",
    `Subtotal: ${formatPrice(totals.subtotal)}`,
    ...totals.discounts.map((d) => `${d.label}: −${formatPrice(d.amount)}`),
    `${deliveryLabel(delivery)}: ${totals.shipping ? formatPrice(totals.shipping) : "Gratis"}`,
    `*Total: ${formatPrice(totals.total)}*`,
    "",
    `📍 *Entregar en:* ${deliveryPlace(order)}`,
    `Pago: ${paymentLine}`,
    ...(delivery.mode === "pickup" ? ["Coordinemos el día y la hora del pickup."] : []),
  ].join("\n");
}
