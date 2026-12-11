"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { addressComplete } from "@/config/shipping";
import { resolveLines } from "@/lib/cart";
import { beacon } from "@/lib/beacon";
import { buildOrder } from "@/lib/order";
import { toPayload } from "@/lib/orderRecord";
import { giftOptions } from "@/lib/giftCap";
import { getPaymentMethod } from "@/lib/payments";
import { totalsOf } from "@/lib/pricing";
import { useGiftLeft } from "@/components/cart/GiftCapPicker";
import { giftEligible } from "@/lib/giftCap";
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
  const gift = useCart((s) => s.gift);
  const giftLeft = useGiftLeft();
  const setGiftError = useCheckout((s) => s.setGiftError);
  const delivery = useCheckout((s) => s.delivery);
  const address = useCheckout((s) => s.address);
  const setAddressError = useCheckout((s) => s.setAddressError);
  const setLastOrder = useCheckout((s) => s.setLastOrder);

  return (e: MouseEvent<HTMLElement>) => {
    const lines = resolveLines(rawLines);
    if (!lines.length) return;
    // Envío sin dirección: se marcan los campos (del mismo carrito donde se tocó el botón)
    if (delivery.mode === "envio" && !addressComplete(address)) {
      setAddressError(true);
      const root = e.currentTarget.closest("dialog") ?? document;
      const first = root.querySelector<HTMLElement>("[data-address-first]");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return;
    }
    // Llegó a la gorra gratis pero no la eligió: se le muestra el selector antes de mandar
    const inCart = (slug: string) => lines.filter((l) => l.product.slug === slug).reduce((n, l) => n + l.qty, 0);
    if (giftLeft !== 0 && !gift && giftEligible(totalsOf(lines, delivery)) && giftOptions(inCart).length) {
      setGiftError(true);
      const root = e.currentTarget.closest("dialog") ?? document;
      const picker = root.querySelector<HTMLElement>("#gorra-gratis");
      picker?.scrollIntoView({ behavior: "smooth", block: "center" });
      picker?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
      return;
    }
    const order = buildOrder(lines, delivery, address, "whatsapp", giftLeft === 0 ? null : gift);
    const { redirectUrl } = getPaymentMethod("whatsapp").complete(order);
    setLastOrder(order);
    // Queda registrado para el panel de ventas (/admin); WhatsApp se abre igual aunque falle
    beacon("/api/pedidos", toPayload(order));
    window.open(redirectUrl, "_blank", "noopener");
    clearCart();
    onSent?.();
    router.push("/checkout/confirmado");
  };
}
