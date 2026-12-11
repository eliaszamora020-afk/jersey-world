import { store } from "@/config/store";

/**
 * Encabezados para que la tienda distinga en WhatsApp lo que llega desde la página
 * de lo que escriben los clientes por su cuenta.
 */
export const WEB_TAG = "🌐 *Mensaje desde la página web*";
export const WEB_ORDER_TAG = "🛒 *PEDIDO DESDE LA PÁGINA WEB*";

/**
 * Enlace a WhatsApp con el mensaje ya escrito. `tagged`: antepone la marca de la página (los pedidos traen la suya).
 * Va directo a api.whatsapp.com y no a wa.me: la redirección de wa.me cambia los emojis (🛒 🎁 📍) por "�".
 */
export function whatsappLink(message: string, tagged = true) {
  const text = tagged ? `${WEB_TAG}\n\n${message}` : message;
  return `https://api.whatsapp.com/send?phone=${store.whatsapp}&text=${encodeURIComponent(text)}`;
}

export function productInquiry(productName: string, size?: string, kind = "la camisa") {
  const talla = size && size !== "Única" ? ` en talla ${size}` : "";
  return whatsappLink(`¡Hola ${store.name}! Me interesa ${kind} ${productName}${talla}. ¿Está disponible?`);
}
