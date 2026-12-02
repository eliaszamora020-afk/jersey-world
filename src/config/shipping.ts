// Entrega según el brief de Jersey World (dic 2026): envío nacional por pedido o pickup gratis en SPS.

export const SHIPPING_COST = 85;

/** Puntos de pickup en San Pedro Sula. El horario se confirma por WhatsApp (referencia: 5 p. m.). */
export const PICKUP_POINTS = ["Galerías del Valle", "Plaza Carolina"] as const;
export type PickupPoint = (typeof PICKUP_POINTS)[number];

export type Delivery = { mode: "envio" } | { mode: "pickup"; point: PickupPoint };

export const DEFAULT_DELIVERY: Delivery = { mode: "envio" };

export const shippingOf = (delivery: Delivery) => (delivery.mode === "envio" ? SHIPPING_COST : 0);

/** "Envío a domicilio" o "Pickup en SPS · Plaza Carolina". */
export const deliveryLabel = (delivery: Delivery) =>
  delivery.mode === "envio" ? "Envío a domicilio" : `Pickup en SPS · ${delivery.point}`;
