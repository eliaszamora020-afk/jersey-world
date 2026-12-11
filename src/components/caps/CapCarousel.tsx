"use client";

import Image from "next/image";
import Link from "next/link";
import { type MouseEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { type Product, TYPE_LABEL, totalStock } from "@/data/products";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { formatPrice } from "@/lib/format";
import { gsap } from "@/lib/gsap";

/** Segundos que tarda el anillo en dar una vuelta completa solo. */
const TURN_SECONDS = 38;
/** Segundos que se queda quieta la gorra elegida antes de que el anillo vuelva a girar. */
const HOLD_SECONDS = 2.5;
const DRAG_THRESHOLD = 6;
/** Reflejo tenue de cada gorra en el piso (la foto deja ~6 % libre abajo). Inline: el CSS del build descarta la propiedad. */
const REFLECTION = "below calc(var(--cap-h) * -0.07) linear-gradient(to bottom, transparent 62%, rgb(0 0 0 / 0.22))";

type Layout = { radius: number; capW: number; capH: number };

/** El radio crece con la cantidad de gorras para que no se amontonen en el anillo. */
function layoutFor(width: number, count: number): Layout {
  const spaced = (capW: number, gap: number) => (capW * gap * count) / (Math.PI * 2);
  if (width < 768) {
    // Celular: una gorra al frente y las vecinas asomándose por los lados
    const capW = Math.min(220, width * 0.52);
    return { capW, capH: capW * 0.78, radius: Math.max(capW * 2.2, spaced(capW, 1.25)) };
  }
  const capW = Math.min(290, width * 0.2);
  return { capW, capH: capW * 0.78, radius: Math.max(Math.min(820, width * 0.56), spaced(capW, 1.4)) };
}

/** Física del anillo, fuera de React: se escribe directo en el DOM en cada cuadro. */
type Motion = {
  pos: number; // índice (con decimales) de la gorra que está al frente
  vel: number; // gorras por segundo
  target: number | null;
  hold: number;
  dragging: boolean;
  moved: number;
  lastX: number;
  lastT: number;
  hover: boolean;
  paused: boolean;
  visible: boolean;
  tiltX: number;
  tiltY: number;
};

/**
 * Anillo 3D de gorras que nunca se queda quieto: gira solo, cada gorra flota a su ritmo,
 * se arrastra con inercia y se inclina siguiendo el mouse. La del frente se agranda y
 * muestra su ficha abajo. Con "reducir movimiento" no gira solo ni flota.
 */
export function CapCarousel({ caps }: { caps: Product[] }) {
  const n = caps.length;
  const step = (Math.PI * 2) / n;
  const reduced = usePrefersReducedMotion();
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const layout = useRef<Layout>(layoutFor(1200, caps.length));
  const frontRef = useRef(0);
  const m = useRef<Motion>({
    pos: 0,
    vel: 0,
    target: null,
    hold: 0,
    dragging: false,
    moved: 0,
    lastX: 0,
    lastT: 0,
    hover: false,
    paused: false,
    visible: false,
    tiltX: 0,
    tiltY: 0,
  });

  /** Lleva la gorra `i` al frente por el camino más corto. */
  const goTo = useCallback(
    (i: number) => {
      const s = m.current;
      const d = i - s.pos;
      s.target = s.pos + d - n * Math.round(d / n);
      s.hold = HOLD_SECONDS;
      if (reduced) {
        s.pos = s.target;
        s.vel = 0;
      }
    },
    [n, reduced],
  );

  useEffect(() => {
    const el = stage.current!;
    const s = m.current;

    const resize = () => {
      layout.current = layoutFor(el.clientWidth, n);
      const { capW, capH, radius } = layout.current;
      el.style.setProperty("--cap-w", `${capW}px`);
      el.style.setProperty("--cap-h", `${capH}px`);
      el.style.setProperty("--ring", `${radius * 2}px`);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const io = new IntersectionObserver(([entry]) => (s.visible = entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);

    const auto = n / TURN_SECONDS;
    let time = 0;

    const tick = (_: number, deltaMs: number) => {
      if (!s.visible) return;
      const dt = Math.min(deltaMs / 1000, 0.05);
      time += dt;
      const { radius, capH } = layout.current;

      if (s.dragging) {
        // la posición la mueve el dedo / mouse
      } else if (s.target !== null) {
        // Resorte críticamente amortiguado hacia la gorra elegida
        const diff = s.target - s.pos;
        s.vel += (90 * diff - 19 * s.vel) * dt;
        s.pos += s.vel * dt;
        if (Math.abs(diff) < 0.002 && Math.abs(s.vel) < 0.02) {
          s.pos = s.target;
          s.target = null;
          s.vel = 0;
        }
      } else {
        s.hold = Math.max(0, s.hold - dt);
        const goal = s.paused || reduced || s.hold > 0 ? 0 : s.hover ? auto * 0.3 : auto;
        // La inercia del arrastre se disuelve en el giro normal
        s.vel += (goal - s.vel) * (1 - Math.exp(-dt * 1.6));
        s.pos += s.vel * dt;
      }

      const still = reduced || s.paused;
      const base = s.pos * step;
      for (let i = 0; i < n; i++) {
        const li = items.current[i];
        if (!li) continue;
        const th = i * step - base;
        const cos = Math.cos(th);
        const sin = Math.sin(th);
        const depth = (cos + 1) / 2;
        const spot = Math.max(0, cos) ** 10; // 1 solo para la del frente
        const bob = still ? 0 : Math.sin(time * 1.5 + i * 1.7) * capH * 0.05;
        const roll = still ? 0 : Math.sin(time * 0.9 + i * 2.3) * 3.5;
        li.style.transform =
          `translate3d(${(sin * radius).toFixed(1)}px, ${(bob - spot * capH * 0.08).toFixed(1)}px, ${(cos * radius).toFixed(1)}px) ` +
          `rotateY(${(sin * 38).toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg) scale(${(0.86 + spot * 0.4).toFixed(3)})`;
        // Las de atrás casi desaparecen para que no ensucien; las de los lados acompañan a la del frente
        li.style.opacity = (0.04 + 0.96 * depth ** 3.2).toFixed(3);
      }

      // El anillo completo se inclina hacia el puntero; el piso gira con las gorras
      // Inclinación base según el radio: la gorra del frente baja siempre ~90 px, sin importar cuántas haya
      const tilt = -Math.atan2(90, radius) * (180 / Math.PI);
      ring.current!.style.transform = `translateZ(${-radius}px) rotateX(${(tilt + s.tiltX).toFixed(2)}deg) rotateY(${s.tiltY.toFixed(2)}deg)`;
      floor.current!.style.transform = `translate(-50%, -50%) translateY(${(capH * 0.62).toFixed(1)}px) rotateX(90deg) rotateZ(${(base * 57.3).toFixed(2)}deg)`;

      const idx = ((Math.round(s.pos) % n) + n) % n;
      if (idx !== frontRef.current) {
        frontRef.current = idx;
        setFront(idx);
        el.style.setProperty("--cap-glow", caps[idx].color);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
    };
  }, [caps, n, step, reduced]);

  // Inclinación con el mouse (suavizada); en pantallas táctiles no aplica
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (s.dragging) {
      const dx = e.clientX - s.lastX;
      const dtMove = Math.max(1, e.timeStamp - s.lastT) / 1000;
      const perItem = layout.current.radius * step;
      s.pos -= dx / perItem;
      s.vel = Math.max(-8, Math.min(8, s.vel * 0.5 + (-dx / perItem / dtMove) * 0.5));
      s.moved += Math.abs(dx);
      s.lastX = e.clientX;
      s.lastT = e.timeStamp;
    }
    if (e.pointerType === "mouse" && !reduced) {
      const r = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(s, { tiltX: ny * -10, tiltY: nx * 10, duration: 0.8, ease: "power3.out", overwrite: true });
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = m.current;
    s.dragging = true;
    s.target = null;
    s.moved = 0;
    s.vel = 0;
    s.lastX = e.clientX;
    s.lastT = e.timeStamp;
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onPointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    s.hover = false;
    endDrag(e);
    gsap.to(s, { tiltX: 0, tiltY: 0, duration: 1.2, ease: "power3.out", overwrite: true });
  };

  // Capturar el puntero solo cuando de verdad arrastra, para no robarle el clic a los links
  const onPointerMoveCapture = (e: PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (s.dragging && s.moved > DRAG_THRESHOLD && !e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onCapClick = (i: number) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (m.current.moved > DRAG_THRESHOLD) return e.preventDefault();
    // Una gorra de los lados primero viene al frente; la del frente abre su ficha
    if (i !== frontRef.current) {
      e.preventDefault();
      goTo(i);
    }
  };

  const togglePause = () => {
    m.current.paused = !paused;
    setPaused(!paused);
  };

  const cap = caps[front];
  const soldOut = totalStock(cap) === 0;

  return (
    <div>
      <div
        ref={stage}
        aria-roledescription="carrusel"
        aria-label="Gorras"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerMoveCapture={onPointerMoveCapture}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === "mouse" && (m.current.hover = true)}
        onPointerLeave={onPointerLeave}
        className="relative h-[390px] cursor-grab touch-pan-y select-none overflow-hidden [perspective:760px] [perspective-origin:50%_38%] active:cursor-grabbing md:h-[580px] md:[perspective:1700px]"
        style={{ ["--cap-glow" as string]: caps[0].color }}
      >
        {/* Luz del color de la gorra del frente */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[48%] h-[85%] w-[min(95vw,1000px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 transition-[--cap-glow] duration-1000 [background:radial-gradient(closest-side,var(--cap-glow),transparent)]"
        />

        <div ref={ring} className="absolute inset-0 [transform-style:preserve-3d]">
          {/* Piso giratorio: un aro con marcas que gira junto con las gorras */}
          <div
            ref={floor}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 size-[var(--ring)] rounded-full [background:radial-gradient(closest-side,rgba(0,0,0,0.55)_55%,transparent_100%)]"
          >
            <div className="absolute inset-[-6%] rounded-full [background:repeating-conic-gradient(rgba(243,193,58,0.55)_0_0.7deg,transparent_0.7deg_10deg)] [mask:radial-gradient(closest-side,transparent_91%,#000_92%_96%,transparent_97%)]" />
          </div>

          <ul className="absolute inset-0 [transform-style:preserve-3d]">
            {caps.map((p, i) => (
              <li
                key={p.slug}
                ref={(el) => void (items.current[i] = el)}
                className="absolute left-1/2 top-1/2 -ml-[calc(var(--cap-w)/2)] -mt-[calc(var(--cap-h)/2)] h-[var(--cap-h)] w-[var(--cap-w)] opacity-0 will-change-transform"
              >
                <Link
                  href={`/producto/${p.slug}`}
                  draggable={false}
                  onClick={onCapClick(i)}
                  onFocus={() => !m.current.dragging && goTo(i)}
                  aria-label={`${p.name}, ${formatPrice(p.price)}`}
                  className="relative block size-full rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold"
                  style={{ WebkitBoxReflect: REFLECTION }}
                >
                  <Image
                    src={p.images.front}
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 768px) 320px, 240px"
                    className="object-contain [filter:drop-shadow(0_18px_16px_rgba(0,0,0,0.55))]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={togglePause}
          aria-pressed={paused}
          className="absolute right-4 top-4 flex h-10 items-center gap-2 rounded-full border border-chalk/25 bg-ink/60 px-4 font-display text-xs font-extrabold uppercase tracking-[0.16em] backdrop-blur transition-colors hover:border-gold hover:text-gold md:right-6"
        >
          {paused ? (
            <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <path d="M2 1l9 5-9 5z" />
            </svg>
          ) : (
            <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <path d="M2 1h3v10H2zM7 1h3v10H7z" />
            </svg>
          )}
          {paused ? "Girar" : "Pausar"}
        </button>
      </div>

      {/* Ficha de la gorra del frente */}
      <div className="mx-auto mt-2 flex max-w-2xl items-center justify-between gap-3 px-5">
        <ArrowButton label="Gorra anterior" flip onClick={() => goTo(Math.round(m.current.target ?? m.current.pos) - 1)} />
        <div key={cap.slug} className="min-w-0 flex-1 animate-rise text-center">
          <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em] text-gold">
            {TYPE_LABEL[cap.type]} · {cap.team}
          </p>
          <p className="mt-1 text-balance font-display text-[clamp(1.6rem,6vw,2.4rem)] font-black uppercase leading-none">{cap.name}</p>
          <p className="mt-2 font-display text-xl font-extrabold">
            {formatPrice(cap.price)}
            {soldOut && <span className="ml-2 text-sm text-muted">· Agotada</span>}
          </p>
          <Link
            href={`/producto/${cap.slug}`}
            tabIndex={-1}
            className="mt-3 inline-flex h-11 items-center bg-gold px-6 font-display text-sm font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
          >
            Ver gorra
          </Link>
        </div>
        <ArrowButton label="Gorra siguiente" onClick={() => goTo(Math.round(m.current.target ?? m.current.pos) + 1)} />
      </div>
    </div>
  );
}

function ArrowButton({ label, flip, onClick }: { label: string; flip?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 shrink-0 place-items-center rounded-full border border-chalk/25 transition-colors hover:border-gold hover:text-gold"
    >
      <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className={flip ? "rotate-180" : ""}>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}
