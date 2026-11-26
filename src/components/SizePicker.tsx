"use client";

import { useState } from "react";
import { type Product, type Size, SIZES } from "@/data/products";
import { productInquiry } from "@/lib/whatsapp";

export function SizePicker({ product }: { product: Product }) {
  const [size, setSize] = useState<Size | null>(null);
  const left = size ? product.stock[size] : null;

  return (
    <div className="mt-8">
      <fieldset>
        <legend className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk/80">Talla</legend>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {SIZES.map((s) => {
            const soldOut = product.stock[s] === 0;
            return (
              <label key={s} className={soldOut ? "cursor-not-allowed" : "cursor-pointer"}>
                <input
                  type="radio"
                  name="talla"
                  value={s}
                  disabled={soldOut}
                  checked={size === s}
                  onChange={() => setSize(s)}
                  className="peer sr-only"
                />
                <span className="grid h-12 place-items-center border border-line font-display text-lg font-extrabold transition-colors peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold peer-disabled:text-muted/50 peer-disabled:line-through hover:border-chalk/60">
                  {s}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <p className="mt-3 h-5 text-sm text-muted" aria-live="polite">
        {left !== null && left <= 2 && `¡Quedan solo ${left}!`}
        {left !== null && left > 2 && "Disponible"}
      </p>

      <a
        href={productInquiry(product.name, size ?? undefined)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex h-14 items-center justify-center gap-3 bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
      >
        {size ? `Pedir talla ${size} por WhatsApp` : "Pedir por WhatsApp"}
      </a>
      <p className="mt-3 text-sm text-muted">Envío a todo Honduras · Cambio de talla en 7 días</p>
    </div>
  );
}
