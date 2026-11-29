"use client";

import { countOf } from "@/lib/cart";
import { useCart } from "@/store/cart";
import { useCartReady } from "@/store/hydration";

/** Botón del carrito en la barra de navegación, con contador. */
export function CartButton() {
  const ready = useCartReady();
  const count = useCart((s) => countOf(s.lines));
  const open = useCart((s) => s.openDrawer);
  const shown = ready ? count : 0;

  return (
    <button
      type="button"
      onClick={open}
      data-cart-button
      aria-label={shown ? `Carrito, ${shown} ${shown === 1 ? "producto" : "productos"}` : "Carrito vacío"}
      className="flex h-10 items-center gap-2 rounded-full border border-chalk/20 bg-ink/40 px-4 font-display text-sm font-extrabold uppercase tracking-[0.12em] backdrop-blur transition-colors hover:border-gold hover:text-gold"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      Carrito
      {shown > 0 && (
        <span key={shown} className="grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-gold px-1 text-xs text-ink">
          {shown}
        </span>
      )}
    </button>
  );
}
