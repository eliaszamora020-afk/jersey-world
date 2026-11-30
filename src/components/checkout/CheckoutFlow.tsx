"use client";

import Link from "next/link";
import { useMemo } from "react";
import { resolveLines, subtotalOf } from "@/lib/cart";
import { useCart } from "@/store/cart";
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

  return (
    <div className="max-w-xl">
      <section aria-label="Resumen del pedido" className="border border-line bg-ink-2 p-5 md:p-6">
        <OrderSummary
          items={lines.map((l) => ({ slug: l.product.slug, name: l.product.name, size: l.size, qty: l.qty, price: l.unitPrice, custom: l.custom }))}
          subtotal={subtotalOf(lines)}
          shipping={null}
        />
      </section>
      <SendOrderButton className="mt-6" />
      <p className="mt-3 text-sm text-muted">{SEND_ORDER_NOTE}</p>
    </div>
  );
}
