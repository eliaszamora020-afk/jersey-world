"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { heroScroll } from "@/three/heroScroll";
import type { Product } from "@/data/products";
import { useIsMobile, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useFirstInteraction } from "@/hooks/useFirstInteraction";
import { useWebGL } from "@/hooks/useWebGL";
import { PhotoRail } from "./PhotoRail";
import { ShirtCaption } from "./ShirtCaption";

const Vestidor = dynamic(() => import("@/three/Vestidor"), { ssr: false });

export function VestidorHero({ products }: { products: Product[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const webgl = useWebGL();
  // El 3D (three.js) se descarga con la primera interacción: la página carga liviana y la
  // entrada de las camisas la hace el riel en HTML, que el 3D reemplaza en el mismo lugar
  const interacted = useFirstInteraction();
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
  const section = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);

  // Al bajar: el título sube y se desvanece; la escena 3D recibe progreso y velocidad del scroll
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.to(header.current, {
        yPercent: -45,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "55% top",
          scrub: true,
          onUpdate: (self) => {
            heroScroll.velocity = self.getVelocity();
          },
        },
      });
      gsap.to(heroScroll, {
        progress: 1,
        ease: "none",
        onUpdate: () => heroScroll.invalidate?.(),
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => {
      mm.revert();
      heroScroll.progress = 0;
      heroScroll.velocity = 0;
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(active + 1);
    else if (e.key === "ArrowLeft") go(active - 1);
    else if (e.key === "Escape") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <section
      ref={section}
      aria-roledescription="carrusel"
      aria-label="El vestidor: camisas disponibles"
      onKeyDown={onKeyDown}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink"
    >
      {/* Fotos mientras carga el 3D, o si el dispositivo no tiene WebGL */}
      <PhotoRail
        products={products}
        active={active}
        hidden={ready}
        reducedMotion={reducedMotion}
        onSelect={select}
        onActiveChange={go}
      />

      {webgl && interacted && (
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

      <header ref={header} className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-[1400px] px-5 pt-24 md:px-10 md:pt-28">
        <p className="animate-rise font-display text-xs font-extrabold uppercase tracking-[0.32em] text-gold md:text-sm">
          Nuevos ingresos · Temporada 26/27
        </p>
        <h1 aria-label="El vestidor" className="mt-2 font-display text-[clamp(3.6rem,13vw,10rem)] font-black uppercase leading-[0.78]">
          {/* Letra por letra, como jugadores saliendo del túnel */}
          {[..."El vestidor"].map((ch, i) => (
            <span key={i} aria-hidden className="inline-block animate-char" style={{ animationDelay: `${100 + i * 38}ms` }}>
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </h1>
        <p className="animate-rise mt-4 max-w-sm text-base text-chalk/75 [animation-delay:520ms]">
          Arrastra el riel o toca una camisa para ponerla de frente.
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
