"use client";

import Link from "next/link";
import { SEND_ORDER_NOTE, SendOrderButton } from "@/components/checkout/SendOrderButton";
import { useMemo } from "react";
import { resolveLines } from "@/lib/cart";
import { totalsOf } from "@/lib/pricing";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";
import { useCartReady } from "@/store/hydration";
import { CartLines } from "./CartLines";
import { DeliveryPicker } from "./DeliveryPicker";
import { GiftCapPicker, useGiftActive } from "./GiftCapPicker";
import { TotalsList } from "./TotalsList";
import { getProduct } from "@/data/products";

export function CartPage() {
  const ready = useCartReady();
  const rawLines = useCart((s) => s.lines);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);
  const delivery = useCheckout((s) => s.delivery);
  const giftSlug = useCart((s) => s.gift);
  const totals = totalsOf(lines, delivery);
  const giftActive = useGiftActive(totals);
  const gift = giftActive && giftSlug ? getProduct(giftSlug)?.name : undefined;

  if (!ready) return <div className="min-h-[50dvh]" aria-busy />;

  if (!lines.length) {
    return (
      <div className="flex min-h-[50dvh] flex-col items-start justify-center gap-6 md:items-center md:text-center">
        <p className="text-lg text-muted">Todavía no agregaste nada.</p>
        <Link
          href="/catalogo"
          className="flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink hover:bg-chalk"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_380px] md:gap-14">
      <section aria-label="Productos en tu carrito" className="min-w-0">
        <CartLines lines={lines} />
        <div className="mt-6">
          <GiftCapPicker totals={totals} />
        </div>
      </section>

      <aside className="h-fit border border-line bg-ink-2 p-6 md:sticky md:top-28">
        <h2 className="font-display text-2xl font-black uppercase">Resumen</h2>
        <div className="mt-4">
          <DeliveryPicker />
        </div>
        <div className="mt-6">
          <TotalsList totals={totals} delivery={delivery} gift={gift} />
        </div>
        <SendOrderButton className="mt-6" />
        <p className="mt-2 text-xs text-muted">{SEND_ORDER_NOTE}</p>
        <Link href="/catalogo" className="mt-3 block text-center text-sm text-chalk/80 underline-offset-4 hover:underline">
          Seguir comprando
        </Link>
      </aside>
    </div>
  );
}
