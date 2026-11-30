import type { Department } from "@/data/honduras";
import { WEB_ORDER_TAG } from "./whatsapp";
import { getProduct, type Size, sizeLabel, sizeNote } from "@/data/products";
import { SHIPPING, shippingCost } from "@/config/shipping";
import { store } from "@/config/store";
import { type ResolvedLine, subtotalOf } from "./cart";
import { type Customization, customLabel } from "./customization";
import { formatPrice } from "./format";
import type { PaymentMethodId } from "./payments";

export type Customer = {
  name: string;
  phone: string;
  department: Department | "";
  city: string;
  address: string;
  notes: string;
};

export const EMPTY_CUSTOMER: Customer = { name: "", phone: "", department: "", city: "", address: "", notes: "" };

export type Order = {
  id: string;
  createdAt: string;
  /** price = precio unitario, ya incluye la personalización si la hay. */
  lines: { slug: string; name: string; size: Size; qty: number; price: number; custom?: Customization }[];
  customer: Customer;
  subtotal: number;
  shipping: number;
  total: number;
  payment: PaymentMethodId;
};

/** JW-4F7K: corto para dictarlo por teléfono, sin letras que se confunden (0/O, 1/I). */
function orderId() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `JW-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export function buildOrder(lines: ResolvedLine[], customer: Customer, payment: PaymentMethodId): Order {
  const subtotal = subtotalOf(lines);
  // Sin departamento (pedido directo por WhatsApp) el envío se coordina en el chat
  const shipping = customer.department ? shippingCost(subtotal, customer.department) : 0;
  return {
    id: orderId(),
    createdAt: new Date().toISOString(),
    lines: lines.map((l) => ({
      slug: l.product.slug,
      name: l.product.name,
      size: l.size,
      qty: l.qty,
      price: l.unitPrice,
      ...(l.custom ? { custom: l.custom } : {}),
    })),
    customer,
    subtotal,
    shipping,
    total: subtotal + shipping,
    payment,
  };
}

/** Texto del pedido para WhatsApp (los *asteriscos* salen en negrita). */
export function orderMessage(order: Order, paymentLine: string) {
  const c = order.customer;
  return [
    WEB_ORDER_TAG,
    `Pedido *${order.id}*`,
    "",
    `¡Hola ${store.name}! Quiero confirmar este pedido:`,
    "",
    ...order.lines.map(
      (l) =>
        `• ${l.name} — ${sizeLabel(l.size)}${sizeNote(getProduct(l.slug), l.size) ? ` (${sizeNote(getProduct(l.slug), l.size)})` : ""}${l.custom ? ` — Personalizada: *${customLabel(l.custom)}*` : ""} × ${l.qty} — ${formatPrice(l.price * l.qty)}`,
    ),
    "",
    ...(c.department
      ? [
          `Subtotal: ${formatPrice(order.subtotal)}`,
          `Envío (${c.department}): ${order.shipping ? formatPrice(order.shipping) : "Gratis"}`,
          `*Total: ${formatPrice(order.total)}*`,
          "",
          `Pago: ${paymentLine}`,
          `Nombre: ${c.name}`,
          `Teléfono: ${c.phone}`,
          `Dirección: ${c.address}, ${c.city}, ${c.department}`,
          ...(c.notes ? [`Notas: ${c.notes}`] : []),
        ]
      : [
          `*Total productos: ${formatPrice(order.subtotal)}*`,
          order.subtotal >= SHIPPING.freeFrom
            ? "Envío: gratis"
            : `Envío: ${formatPrice(SHIPPING.metroCost)} en Tegucigalpa y San Pedro Sula, ${formatPrice(SHIPPING.nationalCost)} en el resto del país`,
          "",
          "Les paso mis datos de entrega para coordinar el pago.",
        ]),
  ].join("\n");
}
