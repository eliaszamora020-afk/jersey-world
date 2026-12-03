// Solo lo que confirmó Jersey World en su brief (dic 2026). Cambios, devoluciones y formas de
// pago no se publican hasta que la tienda los apruebe.
import { PICKUP_POINTS, SHIPPING_COST } from "@/config/shipping";
import { VERSIONS } from "./products";
import { formatPrice } from "@/lib/format";

export const POLICIES = [
  {
    id: "envios",
    title: "Envíos a todo Honduras",
    short: `${formatPrice(SHIPPING_COST)} por pedido, a cualquier parte del país.`,
    detail: `Enviamos a todo Honduras por ${formatPrice(SHIPPING_COST)} por pedido. Cuando sale tu pedido te mandamos la guía por WhatsApp.`,
  },
  {
    id: "pickup",
    title: "Pickup gratis en SPS",
    short: `Retira en ${PICKUP_POINTS.join(" o ")}, San Pedro Sula.`,
    detail: `Si estás en San Pedro Sula, retira tu pedido sin costo en ${PICKUP_POINTS.join(" o ")}. El día y la hora se confirman por WhatsApp.`,
  },
  {
    id: "promo",
    title: "Promo de 2 camisas",
    short: `2 ${VERSIONS.fanatico.label} por ${formatPrice(VERSIONS.fanatico.pairPrice)} o 2 ${VERSIONS.pro.label} por ${formatPrice(VERSIONS.pro.pairPrice)}.`,
    detail: `Lleva dos camisas de la misma versión y pagas ${formatPrice(VERSIONS.fanatico.pairPrice)} (${VERSIONS.fanatico.label}) o ${formatPrice(VERSIONS.pro.pairPrice)} (${VERSIONS.pro.label}). El descuento se aplica solo en el carrito. No aplica a la liquidación.`,
  },
  {
    id: "3-mas-1",
    title: "3 más 1 gratis",
    short: "Lleva 4 camisas nuevas y la más barata te sale gratis.",
    detail:
      "De cada 4 camisas nuevas (puedes mezclar Fanático y Pro Player) la más barata sale gratis; si le agregas nombre y número, la personalización se cobra aparte. No se suma con la promo de 2 camisas: el carrito aplica sola la que más te ahorra. No aplica a la liquidación.",
  },
  {
    id: "atencion",
    title: "Atención por WhatsApp",
    short: "Lunes a sábado, de 8:00 a. m. a 8:00 p. m.",
    detail: "Escríbenos de lunes a sábado, de 8:00 a. m. a 8:00 p. m., y te ayudamos con la talla y tu pedido.",
  },
];
