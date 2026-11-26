"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { type Product, TYPE_LABEL } from "@/data/products";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { formatPrice } from "@/lib/format";
import type { View } from "@/three/viewer/JerseyStage";

// El motor 3D (three.js) solo se descarga cuando el cliente toca "Ver en 3D"
const JerseyViewer = dynamic(() => import("@/three/viewer/JerseyViewer"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center text-sm text-muted" role="status">
      Cargando 3D…
    </div>
  ),
});

type Props = { product: Product; versions: Product[]; onClose: () => void };

/** Visor 3D de la ficha: girar, zoom, frente/espalda y cambiar entre versiones del mismo equipo. */
export function Viewer3D({ product, versions, onClose }: Props) {
  const [selected, setSelected] = useState(product);
  const [view, setView] = useState<View>("front");
  const [resetKey, setResetKey] = useState(0);
  const lite = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const hasBack = Boolean(selected.images.back);

  const choose = (p: Product) => {
    setSelected(p);
    if (!p.images.back) setView("front");
  };

  return (
    <div>
      <div
        className="relative aspect-[4/5] w-full bg-ink-2"
        style={{ backgroundImage: `radial-gradient(60% 50% at 50% 45%, ${selected.color}40, transparent 70%)` }}
      >
        <JerseyViewer selected={selected} versions={versions} view={view} lite={lite} reducedMotion={reducedMotion} resetKey={resetKey} />

        <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-chalk/80 backdrop-blur">
          {lite ? "Desliza para girar · pellizca para acercar" : "Arrastra para girar · rueda para acercar"}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full border border-chalk/25 bg-ink/70 px-3 py-1.5 text-xs backdrop-blur hover:border-chalk/60"
        >
          Volver a fotos
        </button>

        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
          {hasBack ? (
            <div role="group" aria-label="Lado de la camisa" className="flex rounded-full border border-chalk/25 bg-ink/70 p-1 backdrop-blur">
              {(["front", "back"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`h-9 rounded-full px-4 font-display text-sm font-extrabold uppercase tracking-wider transition-colors ${
                    view === v ? "bg-gold text-ink" : "text-chalk/80 hover:text-chalk"
                  }`}
                >
                  {v === "front" ? "Frente" : "Espalda"}
                </button>
              ))}
            </div>
          ) : (
            <span className="rounded-full bg-ink/70 px-3 py-2 text-xs text-muted backdrop-blur">Foto de espalda próximamente</span>
          )}
          <button
            type="button"
            onClick={() => {
              setView("front");
              setResetKey((k) => k + 1);
            }}
            aria-label="Volver a la vista inicial"
            className="grid size-11 place-items-center rounded-full border border-chalk/25 bg-ink/70 backdrop-blur hover:border-chalk/60"
          >
            <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {versions.length > 1 && (
        <div className="mt-4 px-5 md:px-0">
          <p className="mb-2 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-muted">Versiones de {product.team}</p>
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {versions.map((p) => (
              <li key={p.slug} className="shrink-0">
                <button
                  type="button"
                  onClick={() => choose(p)}
                  aria-pressed={selected.slug === p.slug}
                  className={`flex items-center gap-2 border py-1.5 pl-1.5 pr-3 transition-colors ${
                    selected.slug === p.slug ? "border-gold bg-gold/10" : "border-line hover:border-chalk/50"
                  }`}
                >
                  <span className="relative block aspect-[4/5] w-9">
                    <Image src={p.images.front} alt="" fill sizes="36px" className="object-contain" />
                  </span>
                  <span className="text-left text-sm leading-tight">
                    {TYPE_LABEL[p.type]}
                    <span className="block text-xs text-muted">{p.name.replace(`${p.team} `, "")}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {selected.slug !== product.slug && (
            <p className="mt-3 text-sm" aria-live="polite">
              Viendo <strong>{selected.name}</strong> · {formatPrice(selected.price)} ·{" "}
              <Link href={`/producto/${selected.slug}`} className="text-gold underline-offset-4 hover:underline">
                Ir a esta camisa →
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
