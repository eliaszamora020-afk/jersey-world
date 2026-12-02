"use client";

import { useRouter } from "next/navigation";
import { resolveLines } from "@/lib/cart";
import { buildOrder } from "@/lib/order";
import { getPaymentMethod } from "@/lib/payments";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";

/**
 * Manda el carrito directo a WhatsApp: arma el pedido (con número y marca de la página),
 * abre el chat con la tienda y deja la confirmación en pantalla. Datos de entrega y pago se
 * coordinan en el chat. Hay que llamarlo dentro del clic para que el navegador no bloquee la ventana.
 */
export function useSendOrder(onSent?: () => void) {
  const router = useRouter();
  const rawLines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clear);
  const delivery = useCheckout((s) => s.delivery);
  const setLastOrder = useCheckout((s) => s.setLastOrder);

  return () => {
    const lines = resolveLines(rawLines);
    if (!lines.length) return;
    const order = buildOrder(lines, delivery, "whatsapp");
    const { redirectUrl } = getPaymentMethod("whatsapp").complete(order);
    setLastOrder(order);
    window.open(redirectUrl, "_blank", "noopener");
    clearCart();
    onSent?.();
    router.push("/checkout/confirmado");
  };
}
