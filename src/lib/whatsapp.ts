import { store } from "@/config/store";

/** Enlace wa.me con el mensaje ya escrito. */
export function whatsappLink(message: string) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function productInquiry(productName: string, size?: string) {
  const talla = size ? ` en talla ${size}` : "";
  return whatsappLink(`¡Hola ${store.name}! Me interesa la camisa ${productName}${talla}. ¿Está disponible?`);
}
