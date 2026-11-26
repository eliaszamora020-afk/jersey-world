"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, type KeyboardEvent } from "react";
import type { Product } from "@/data/products";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useWebGL } from "@/hooks/useWebGL";
import { PhotoRail } from "./PhotoRail";
import { ShirtCaption } from "./ShirtCaption";

const Vestidor = dynamic(() => import("@/three/Vestidor"), { ssr: false });

export function VestidorHero({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const webgl = useWebGL();
  const lite = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();

  const go = useCallback(
    (index: number) => setActive(Math.min(products.length - 1, Math.max(0, index))),
    [products.length],
  );
  const select = useCallback((index: number) => {
    setActive(index);
    setOpen(true);
  }, []);
  const markReady = useCallback(() => setReady(true), []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else if (e.key === "Escape") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="El vestidor: camisas disponibles"
      onKeyDown={onKeyDown}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink"
    >
      {/* Fotos mientras carga el 3D, o si el dispositivo no tiene WebGL */}
      <PhotoRail products={products} active={active} hidden={ready} onSelect={select} />

      {webgl && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Vestidor
            products={products}
            active={active}
            open={open}
            lite={lite}
            reducedMotion={reducedMotion}
            onSelect={select}
            onActiveChange={go}
            onReady={markReady}
          />
        </div>
      )}

      {/* Viñeta para que el texto se lea sobre la escena */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,10,9,0.9)_0%,rgba(11,10,9,0.55)_22%,transparent_38%,transparent_62%,rgba(11,10,9,0.92)_100%)]" />

      <header className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-[1400px] px-5 pt-24 md:px-10 md:pt-28">
        <p className="animate-rise font-display text-xs font-extrabold uppercase tracking-[0.32em] text-gold md:text-sm">
          Nuevos ingresos · Temporada 24/25
        </p>
        <h1 className="animate-rise mt-2 font-display text-[clamp(3.6rem,13vw,10rem)] font-black uppercase leading-[0.78] [animation-delay:80ms]">
          El vestidor
        </h1>
        <p className="animate-rise mt-4 max-w-sm text-base text-chalk/75 [animation-delay:160ms]">
          Arrastra el riel y toca una camisa para verla de cerca.
        </p>
      </header>

      <ShirtCaption
        products={products}
        active={active}
        open={open}
        onPrev={() => go(active - 1)}
        onNext={() => go(active + 1)}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
