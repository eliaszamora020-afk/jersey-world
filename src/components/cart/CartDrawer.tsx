"use client";

import Link from "next/link";
import { SEND_ORDER_NOTE, SendOrderButton } from "@/components/checkout/SendOrderButton";
import { useEffect, useMemo, useRef } from "react";
import { countOf, resolveLines } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { totalsOf } from "@/lib/pricing";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";
import { CartLines } from "./CartLines";
import { DeliveryPicker } from "./DeliveryPicker";
import { GiftCapPicker, useGiftActive } from "./GiftCapPicker";
import { TotalsList } from "./TotalsList";
import { getProduct } from "@/data/products";

/** Cajón del carrito: lateral en desktop, desde abajo en celular. */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const open = useCart((s) => s.drawerOpen);
  const close = useCart((s) => s.closeDrawer);
  const rawLines = useCart((s) => s.lines);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);
  const delivery = useCheckout((s) => s.delivery);
  const totals = totalsOf(lines, delivery);
  const giftSlug = useCart((s) => s.gift);
  const giftActive = useGiftActive(totals);
  const gift = giftActive && giftSlug ? getProduct(giftSlug)?.name : undefined;
  const count = countOf(rawLines);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-labelledby="carrito-titulo"
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none animate-sheet overflow-hidden rounded-t-2xl bg-ink text-chalk backdrop:bg-black/70 md:ml-auto md:mt-0 md:h-dvh md:max-h-none md:w-[440px] md:animate-drawer md:rounded-none md:border-l md:border-line"
    >
      <div className="flex max-h-[90dvh] flex-col md:h-dvh md:max-h-none">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="carrito-titulo" className="font-display text-2xl font-black uppercase">
            Tu carrito {count > 0 && <span className="text-gold">({count})</span>}
          </h2>
          <button type="button" onClick={close} aria-label="Cerrar carrito" className="grid size-10 place-items-center text-2xl">
            ×
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-16 text-center">
            <p className="text-muted">Todavía no agregaste nada.</p>
            <Link
              href="/catalogo"
              onClick={close}
              className="flex h-12 items-center bg-gold px-6 font-display text-base font-black uppercase tracking-wider text-ink"
            >
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              <CartLines lines={lines} onNavigate={close} />
              <div className="pb-5">
                <GiftCapPicker totals={totals} />
              </div>
              {/* Entrega y desglose se desplazan con las camisas: abajo queda fijo solo el total */}
              <div className="border-t border-line py-5">
                <DeliveryPicker />
                <div className="mt-5">
                  <TotalsList totals={totals} delivery={delivery} showTotal={false} gift={gift} />
                </div>
              </div>
            </div>
            <footer className="border-t border-line px-5 pb-5 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-lg font-extrabold uppercase">Total</span>
                <span className="font-display text-2xl font-extrabold tabular-nums">{formatPrice(totals.total)}</span>
              </div>
              {totals.discounts.length > 0 && (
                <p className="text-right text-sm text-gold">
                  Ahorras {formatPrice(totals.discounts.reduce((sum, d) => sum + d.amount, 0))} con la promo
                </p>
              )}
              <SendOrderButton onSent={close} className="mt-4" />
              <p className="mt-2 text-xs text-muted">{SEND_ORDER_NOTE}</p>
              <div className="mt-3 flex justify-between text-sm">
                <button type="button" onClick={close} className="text-chalk/80 underline-offset-4 hover:underline">
                  Seguir viendo
                </button>
                <Link href="/carrito" onClick={close} className="text-chalk/80 underline-offset-4 hover:underline">
                  Ver carrito completo
                </Link>
              </div>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
