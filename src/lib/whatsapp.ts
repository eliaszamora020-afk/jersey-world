import { store } from "@/config/store";

/** Enlace wa.me con el mensaje ya escrito. */
export function whatsappLink(message: string) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function productInquiry(productName: string, size?: string, kind = "la camisa") {
  const talla = size && size !== "Única" ? ` en talla ${size}` : "";
  return whatsappLink(`¡Hola ${store.name}! Me interesa ${kind} ${productName}${talla}. ¿Está disponible?`);
}
