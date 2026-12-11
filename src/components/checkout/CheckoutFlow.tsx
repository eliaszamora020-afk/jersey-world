"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DeliveryPicker } from "@/components/cart/DeliveryPicker";
import { GiftCapPicker, useGiftActive } from "@/components/cart/GiftCapPicker";
import { getProduct } from "@/data/products";
import { resolveLines } from "@/lib/cart";
import { toOrderLines } from "@/lib/order";
import { totalsOf } from "@/lib/pricing";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";
import { useCartReady, useCheckoutReady } from "@/store/hydration";
import { OrderSummary } from "./OrderSummary";
import { SEND_ORDER_NOTE, SendOrderButton } from "./SendOrderButton";

/**
 * Finalizar pedido: resumen y un solo botón que manda el pedido al WhatsApp de la tienda.
 * Los datos de entrega y el pago se coordinan en el chat.
 */
export function CheckoutFlow() {
  const cartReady = useCartReady();
  const checkoutReady = useCheckoutReady();
  const rawLines = useCart((s) => s.lines);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);
  const delivery = useCheckout((s) => s.delivery);
  const giftSlug = useCart((s) => s.gift);
  const totals = totalsOf(lines, delivery);
  const giftActive = useGiftActive(totals);
  const giftCap = giftActive && giftSlug ? getProduct(giftSlug) : undefined;

  if (!cartReady || !checkoutReady) return <div className="min-h-[50dvh]" aria-busy />;

  if (!lines.length) {
    return (
      <div className="flex min-h-[50dvh] flex-col items-start justify-center gap-6">
        <p className="text-lg text-muted">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink">
          Ver catálogo
        </Link>
      </div>
    );
  }

  const orderLines = toOrderLines(lines);

  return (
    <div className="max-w-xl">
      <DeliveryPicker />
      <div className="mt-6">
        <GiftCapPicker totals={totals} />
      </div>
      <section aria-label="Resumen del pedido" className="mt-6 border border-line bg-ink-2 p-5 md:p-6">
        <OrderSummary
          lines={orderLines}
          totals={totals}
          delivery={delivery}
          gift={giftCap ? { slug: giftCap.slug, name: giftCap.name } : undefined}
        />
      </section>
      <SendOrderButton className="mt-6" />
      <p className="mt-3 text-sm text-muted">{SEND_ORDER_NOTE}</p>
    </div>
  );
}
