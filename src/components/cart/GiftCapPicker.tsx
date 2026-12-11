"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { GIFT_CAP, giftEligible, giftMissing, giftOptions } from "@/lib/giftCap";
import type { Totals } from "@/lib/pricing";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";

let leftCache: Promise<number> | null = null;

/** Cuántas gorras gratis quedan (se pregunta una vez por visita). null mientras carga. */
export function useGiftLeft() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    leftCache ??= fetch("/api/gorra-gratis")
      .then((r) => (r.ok ? r.json() : { left: GIFT_CAP.limit }))
      .then((d: { left: number }) => d.left)
      // Sin conexión con el servidor: se muestra igual, el servidor decide al guardar el pedido
      .catch(() => GIFT_CAP.limit);
    let alive = true;
    void leftCache.then((n) => alive && setLeft(n));
    return () => void (alive = false);
  }, []);
  return left;
}

/** La gorra gratis cuenta en este carrito: llegó al mínimo, quedan gorras y hay alguna disponible. */
export function useGiftActive(totals: Totals) {
  const left = useGiftLeft();
  return left !== 0 && giftEligible(totals);
}

/**
 * Promo Gorra gratis dentro del carrito: si no llega al mínimo, cuánto le falta (con barra);
 * si ya llegó, las gorras disponibles para que elija la suya.
 */
export function GiftCapPicker({ totals }: { totals: Totals }) {
  const left = useGiftLeft();
  const lines = useCart((s) => s.lines);
  const gift = useCart((s) => s.gift);
  const setGift = useCart((s) => s.setGift);
  const missingGift = useCheckout((s) => s.giftError);
  const setGiftError = useCheckout((s) => s.setGiftError);

  if (left === null || left === 0) return null;

  const missing = giftMissing(totals);
  if (missing > 0) {
    const progress = Math.min(1, 1 - missing / GIFT_CAP.minimum);
    return (
      <div className="border border-gold/40 bg-gold/5 p-4">
        <p className="text-sm">
          <GiftIcon />
          Te faltan <strong className="text-gold tabular-nums">{formatPrice(missing)}</strong> para llevarte una{" "}
          <strong className="font-display font-black uppercase tracking-wide text-gold">gorra gratis</strong>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-chalk/10" aria-hidden>
          <div className="h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
        </div>
        <p className="mt-2 text-xs text-muted">
          En compras de {formatPrice(GIFT_CAP.minimum)} en adelante. Solo para los primeros {GIFT_CAP.limit} compradores.
        </p>
      </div>
    );
  }

  const inCart = (slug: string) => lines.filter((l) => l.slug === slug).reduce((n, l) => n + l.qty, 0);
  const options = giftOptions(inCart);
  if (!options.length) return null;
  const chosen = options.find((c) => c.slug === gift);

  return (
    <section
      id="gorra-gratis"
      aria-labelledby="gorra-gratis-titulo"
      className={`border bg-gold/5 p-4 transition-colors ${missingGift && !chosen ? "border-red-400" : "border-gold"}`}
    >
      <h3 id="gorra-gratis-titulo" className="font-display text-lg font-black uppercase leading-tight">
        <GiftIcon />
        ¡Ganaste una <span className="text-gold">gorra gratis!</span>
      </h3>
      <p className={`mt-1 text-sm ${missingGift && !chosen ? "text-red-300" : "text-muted"}`} aria-live="polite">
        {chosen ? (
          <>
            Elegiste <strong className="text-chalk">{chosen.name}</strong>. Va gratis en tu pedido.
          </>
        ) : (
          "Elige la tuya para que vaya en tu pedido."
        )}
      </p>
      <ul className="-mx-4 mt-1 flex snap-x gap-2 overflow-x-auto px-4 pb-1 pt-2.5 [scrollbar-width:thin]">
        {options.map((c) => {
          const selected = c.slug === gift;
          return (
            <li key={c.slug} className="snap-start">
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`${c.name}${selected ? ", elegida" : ""}`}
                onClick={() => {
                  setGift(selected ? null : c.slug);
                  setGiftError(false);
                }}
                className={`relative grid size-20 place-items-center rounded-md border-2 bg-ink transition-colors ${
                  selected ? "border-gold" : "border-line hover:border-chalk/40"
                }`}
              >
                <Image src={c.images.front} alt="" width={72} height={65} className="object-contain" />
                {selected && (
                  <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-gold text-ink" aria-hidden>
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M2 6.5l2.5 2.5L10 3.5" />
                    </svg>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function GiftIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-1.5 inline-block -translate-y-px text-gold">
      <path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}
