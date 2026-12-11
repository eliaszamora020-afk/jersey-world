"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Promo } from "@/data/promos";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import "./promos.css";

/** Cuánto dura cada banner en pantalla. */
const INTERVAL_MS = 6000;
/** Lo que tarda un banner en pasar al siguiente. */
const SLIDE_MS = 900;
/** Lo mínimo que hay que deslizar el dedo para cambiar de banner. */
const SWIPE_PX = 50;
const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/**
 * Banners de promos que pasan solos de derecha a izquierda, con barras de progreso abajo.
 * Cada banner es una imagen con el texto ya diseñado: en celular se ve la parte del texto.
 * Se pausa al tocarlo, al pasar el mouse, al enfocarlo con el teclado o si no está en pantalla;
 * con "reducir movimiento" arranca en pausa y cambia sin deslizar. Se desliza con el dedo.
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
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const from = useRef<{ index: number; dir: 1 | -1 } | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // Deslizar para cambiar de banner no cuenta como tocar el banner
  const swiped = useRef(false);

  const stopped = userPaused ?? reducedMotion;
  const running = !stopped && !held && visible && !behindIntro;

  /** Lleva al banner `i`; `dir` dice de qué lado entra (1: desde la derecha). */
  const go = (i: number, dir: 1 | -1 = i >= index ? 1 : -1) => {
    const next = (i + promos.length) % promos.length;
    if (next === index) return;
    from.current = { index, dir };
    setIndex(next);
  };

  // El banner que entra llega de un lado y empuja al que sale, que se oscurece al irse
  useEffect(() => {
    const prev = from.current;
    from.current = null;
    if (!prev || reducedMotion) return;
    const timing = { duration: SLIDE_MS, easing: EASE };
    slides.current[index]?.animate({ transform: [`translateX(${prev.dir * 100}%)`, "translateX(0)"] }, timing);
    slides.current[prev.index]?.animate(
      { transform: ["translateX(0)", `translateX(${prev.dir * -30}%)`], filter: ["brightness(1)", "brightness(0.35)"] },
      timing,
    );
  }, [index, reducedMotion]);

  // Mientras la intro del logo tapa la página, el primer banner no gasta su tiempo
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
    swiped.current = Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - start.y);
    if (swiped.current) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  };

  return (
    <section
      ref={section}
      aria-roledescription="carrusel"
      aria-label="Promociones"
      className="promo-carousel relative bg-ink pt-16 md:pt-20"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      <div
        // Celular: el recorte del texto (880×720 de 1920×720). Desde tablet: el banner completo.
        className="relative aspect-[11/9] touch-pan-y select-none overflow-hidden sm:aspect-[8/3]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onClickCapture={(e) => {
          if (!swiped.current) return;
          swiped.current = false;
          e.preventDefault();
        }}
        onPointerCancel={() => {
          swipe.current = null;
          setHeld(false);
        }}
      >
        {promos.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => {
              slides.current[i] = el;
            }}
            role="group"
            aria-roledescription="promoción"
            aria-label={`${i + 1} de ${promos.length}: ${p.kicker}`}
            inert={i !== index}
            data-active={i === index}
            className="promo-slide absolute inset-0"
          >
            <Link href={p.cta.href} aria-label={`${p.cta.label}: ${p.kicker}. ${p.title}. ${p.text}`} className="block h-full" draggable={false}>
              <Image
                src={p.banner}
                alt=""
                fill
                sizes="100vw"
                quality={85}
                preload={i === 0}
                draggable={false}
                // Mientras está en pantalla, la foto se acerca despacio
                className="promo-photo origin-left object-cover object-left sm:origin-center sm:object-center"
                style={{ animationDuration: `${INTERVAL_MS + SLIDE_MS}ms`, animationPlayState: running ? "running" : "paused" }}
              />
            </Link>
          </div>
        ))}
      </div>

      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-2 md:px-10 md:py-3">
        {/* Barras de progreso: cada una lleva a su promo */}
        <div className="flex flex-1 gap-2">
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
                  onAnimationEnd={() => go(index + 1, 1)}
                />
              </span>
            </button>
          ))}
        </div>

        {/* Anterior, pausa y siguiente */}
        <div className="flex gap-2">
          <ControlButton label="Promo anterior" onClick={() => go(index - 1, -1)}>
            ←
          </ControlButton>
          <ControlButton label={stopped ? "Reanudar promos" : "Pausar promos"} onClick={() => setUserPaused(!stopped)}>
            {stopped ? "▶" : "❚❚"}
          </ControlButton>
          <ControlButton label="Promo siguiente" onClick={() => go(index + 1, 1)}>
            →
          </ControlButton>
        </div>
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
