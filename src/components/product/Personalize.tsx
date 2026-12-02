"use client";

import type { RefObject } from "react";
import type { Product } from "@/data/products";
import { cleanName, cleanNumber, CUSTOM_PRICE, type Customization, NAME_MAX } from "@/lib/customization";
import { formatPrice } from "@/lib/format";
import { BackPreview } from "./BackPreview";

type Props = {
  product: Product;
  enabled: boolean;
  custom: Customization;
  missing: boolean;
  nameRef: RefObject<HTMLInputElement | null>;
  onToggle: (enabled: boolean) => void;
  onChange: (custom: Customization) => void;
};

const input =
  "h-12 w-full border border-line bg-ink px-3 font-display text-xl font-extrabold uppercase tracking-wider text-chalk placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-muted/60 focus:border-gold focus:outline-none";

/** Nombre y número en la espalda con vista previa en vivo. */
export function Personalize({ product, enabled, custom, missing, nameRef, onToggle, onChange }: Props) {
  return (
    <div className={`mt-6 border transition-colors ${enabled ? "border-gold/50 bg-gold/[0.04]" : "border-line"}`}>
      <label className="flex cursor-pointer items-center gap-3 px-4 py-3.5">
        <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} className="size-[18px] shrink-0 accent-gold" />
        <span className="flex-1">
          <span className="block font-semibold">Personalizar con nombre y número</span>
          <span className="block text-sm text-muted">Estampado en la espalda</span>
        </span>
        <span className="font-display text-lg font-extrabold text-gold">+{formatPrice(CUSTOM_PRICE)}</span>
      </label>

      {enabled && (
        <div className="grid gap-5 border-t border-line px-4 pb-4 pt-4 sm:grid-cols-[1fr_180px]">
          <div>
            <div className="grid grid-cols-[1fr_88px] gap-2">
              <div>
                <label htmlFor="dorsal-nombre" className="mb-1.5 block text-sm font-semibold">
                  Nombre
                </label>
                <input
                  ref={nameRef}
                  id="dorsal-nombre"
                  value={custom.name}
                  onChange={(e) => onChange({ ...custom, name: cleanName(e.target.value) })}
                  maxLength={NAME_MAX}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Tu apellido"
                  aria-describedby="dorsal-ayuda"
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="dorsal-numero" className="mb-1.5 block text-sm font-semibold">
                  Número
                </label>
                <input
                  id="dorsal-numero"
                  value={custom.number}
                  onChange={(e) => onChange({ ...custom, number: cleanNumber(e.target.value) })}
                  inputMode="numeric"
                  maxLength={2}
                  autoComplete="off"
                  placeholder="0–99"
                  className={`${input} text-center`}
                />
              </div>
            </div>
            <p id="dorsal-ayuda" className={`mt-2 text-xs ${missing ? "text-gold" : "text-muted"}`} aria-live="polite">
              {missing ? "Escribe un nombre o un número para personalizar." : `Hasta ${NAME_MAX} letras. Puedes poner solo nombre o solo número.`}
            </p>
            <p className="mt-3 text-xs text-muted">Revisa la guía de tallas antes de pedir: la camisa se estampa con tu nombre y número.</p>
          </div>
          <BackPreview product={product} custom={custom} />
        </div>
      )}
    </div>
  );
}
