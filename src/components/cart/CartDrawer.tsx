"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { countOf, resolveLines, subtotalOf } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { CartLines } from "./CartLines";
import { FreeShippingBar } from "./FreeShippingBar";

/** Cajón del carrito: lateral en desktop, desde abajo en celular. */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null);
  const open = useCart((s) => s.drawerOpen);
  const close = useCart((s) => s.closeDrawer);
  const rawLines = useCart((s) => s.lines);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);
  const subtotal = subtotalOf(lines);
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
            <p className="text-muted">Todavía no agregaste camisas.</p>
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
            <div className="border-b border-line px-5 py-4">
              <FreeShippingBar subtotal={subtotal} />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              <CartLines lines={lines} onNavigate={close} />
            </div>
            <footer className="border-t border-line px-5 pb-5 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-display text-2xl font-extrabold">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">El envío se calcula con tu departamento en el siguiente paso.</p>
              <Link
                href="/checkout"
                onClick={close}
                className="mt-4 flex h-14 items-center justify-center bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
              >
                Ir a pagar
              </Link>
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
