"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Promo } from "@/data/promos";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { PromoArt } from "./PromoArt";
import "./promos.css";

/** Cuánto dura cada promo en pantalla. */
const INTERVAL_MS = 6000;
/** Lo mínimo que hay que deslizar el dedo para cambiar de promo. */
const SWIPE_PX = 50;

/**
 * Banners de promos que pasan solos, al estilo de las historias: barras arriba que se llenan.
 * Se pausa al tocarlo, al pasar el mouse, al enfocarlo con el teclado o si no está en pantalla;
 * con "reducir movimiento" arranca en pausa. Se desliza con el dedo.
 */
export function PromoCarousel({ promos }: { promos: Promo[] }) {
  const [index, setIndex] = useState(0);
  // null = el cliente no ha decidido: manda la preferencia de movimiento del teléfono
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);
  const [behindIntro, setBehindIntro] = useState(true);
  const reducedMotion = usePrefersReducedMotion();
  const section = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const stopped = userPaused ?? reducedMotion;
  const running = !stopped && !held && visible && !behindIntro;
  const go = (i: number) => setIndex((i + promos.length) % promos.length);

  // Mientras la intro del logo tapa la página, la primera promo no gasta su tiempo
  useEffect(() => {
    const intro = document.getElementById("intro");
    const covering = () => {
      if (!intro?.isConnected || intro.hasAttribute("data-off")) return false;
      const style = getComputedStyle(intro);
      return style.display !== "none" && style.visibility !== "hidden";
    };
    // Se revisa cada 150 ms (sin intro, arranca en la primera revisión)
    const wait = setInterval(() => {
      if (covering()) return;
      clearInterval(wait);
      setBehindIntro(false);
    }, 150);
    return () => clearInterval(wait);
  }, []);

  // Fuera de pantalla no corre: nadie se pierde una promo mientras ve otra sección
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerDown = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
    setHeld(true);
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    setHeld(false);
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - start.y)) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      ref={section}
      aria-roledescription="carrusel"
      aria-label="Promociones"
      className="promo-carousel relative overflow-hidden bg-ink pt-16 md:pt-20"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      {/* Barras de progreso: cada una lleva a su promo */}
      <div className="relative z-10 mx-auto flex max-w-[1400px] gap-2 px-5 md:px-10">
        {promos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Ver promo ${i + 1}: ${p.kicker}`}
            aria-current={i === index ? "true" : undefined}
            className="group flex h-11 flex-1 items-center"
          >
            <span className="relative h-[3px] w-full overflow-hidden bg-chalk/20">
              <span
                // La clave reinicia la barra cada vez que entra su promo
                key={i === index ? `on-${index}` : "off"}
                className={`absolute inset-0 origin-left bg-gold ${i < index ? "" : i === index ? "promo-fill" : "scale-x-0"}`}
                style={i === index ? { animationDuration: `${INTERVAL_MS}ms`, animationPlayState: running ? "running" : "paused" } : undefined}
                onAnimationEnd={() => go(index + 1)}
              />
            </span>
          </button>
        ))}
      </div>

      <div
        className="relative h-[clamp(540px,calc(88svh-7rem),720px)] touch-pan-y select-none md:h-[clamp(480px,calc(80svh-8rem),620px)]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipe.current = null;
          setHeld(false);
        }}
      >
        {promos.map((p, i) => (
          <div
            key={p.id}
            role="group"
            aria-roledescription="promoción"
            aria-label={`${i + 1} de ${promos.length}: ${p.kicker}`}
            inert={i !== index}
            data-active={i === index}
            className="promo-slide absolute inset-0 mx-auto grid max-w-[1400px] grid-rows-[auto_1fr] px-5 md:grid-cols-[1.05fr_1fr] md:grid-rows-1 md:items-center md:px-10"
          >
            <div className="promo-copy pt-4 md:pt-0">
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.22em] text-gold">{p.kicker}</p>
              <h2 className="mt-3 font-display text-[clamp(3.25rem,14vw,7.5rem)] font-black uppercase leading-[0.82]">
                {p.title[0]}
                <span className="block text-gold">{p.title[1]}</span>
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-chalk/80 md:text-lg">{p.text}</p>
              <Link
                href={p.cta.href}
                className="mt-6 inline-flex h-12 items-center bg-gold px-7 font-display text-base font-black uppercase tracking-wider text-ink transition-transform hover:-translate-y-0.5 md:h-14 md:px-9 md:text-lg"
              >
                {p.cta.label} →
              </Link>
            </div>
            <div className="relative min-h-0 pb-14 pt-2 md:h-[86%] md:pb-0">
              <PromoArt promo={p} first={i === 0} />
            </div>
          </div>
        ))}
      </div>

      {/* Anterior, pausa y siguiente */}
      <div className="absolute bottom-3 right-5 z-10 flex gap-2 md:bottom-6 md:right-10">
        <ControlButton label="Promo anterior" onClick={() => go(index - 1)}>
          ←
        </ControlButton>
        <ControlButton label={stopped ? "Reanudar promos" : "Pausar promos"} onClick={() => setUserPaused(!stopped)}>
          {stopped ? "▶" : "❚❚"}
        </ControlButton>
        <ControlButton label="Promo siguiente" onClick={() => go(index + 1)}>
          →
        </ControlButton>
      </div>
    </section>
  );
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-chalk/25 bg-ink/60 text-sm text-chalk backdrop-blur transition-colors hover:border-gold hover:text-gold"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
