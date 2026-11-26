"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SHIPPING, shippingCost } from "@/config/shipping";
import { resolveLines, subtotalOf } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useCartReady } from "@/store/hydration";
import { CartLines } from "./CartLines";
import { FreeShippingBar } from "./FreeShippingBar";

export function CartPage() {
  const ready = useCartReady();
  const rawLines = useCart((s) => s.lines);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);

  if (!ready) return <div className="min-h-[50dvh]" aria-busy />;

  if (!lines.length) {
    return (
      <div className="flex min-h-[50dvh] flex-col items-start justify-center gap-6 md:items-center md:text-center">
        <p className="text-lg text-muted">Todavía no agregaste camisas.</p>
        <Link
          href="/catalogo"
          className="flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink hover:bg-chalk"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  const subtotal = subtotalOf(lines);
  const metro = shippingCost(subtotal, SHIPPING.metro[0]);
  const national = shippingCost(subtotal);

  return (
    <div className="grid gap-10 md:grid-cols-[1fr_380px] md:gap-14">
      <section aria-label="Camisas en tu carrito">
        <CartLines lines={lines} />
      </section>

      <aside className="h-fit border border-line bg-ink-2 p-6 md:sticky md:top-28">
        <h2 className="font-display text-2xl font-black uppercase">Resumen</h2>
        <div className="mt-4">
          <FreeShippingBar subtotal={subtotal} />
        </div>
        <dl className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Envío estimado</dt>
            <dd className="text-right tabular-nums">
              {national === 0 ? "Gratis" : metro === national ? formatPrice(national) : `${formatPrice(metro)} – ${formatPrice(national)}`}
            </dd>
          </div>
        </dl>
        {national > 0 && (
          <p className="mt-2 text-xs text-muted">
            {formatPrice(SHIPPING.metroCost)} en Tegucigalpa y San Pedro Sula, {formatPrice(SHIPPING.nationalCost)} en el resto del país.
          </p>
        )}
        <Link
          href="/checkout"
          className="mt-6 flex h-14 items-center justify-center bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
        >
          Ir a pagar
        </Link>
        <Link href="/catalogo" className="mt-3 block text-center text-sm text-chalk/80 underline-offset-4 hover:underline">
          Seguir viendo camisas
        </Link>
      </aside>
    </div>
  );
}
