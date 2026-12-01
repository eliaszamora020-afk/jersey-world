"use client";

import Image from "next/image";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import imageSizes from "@/data/imageSizes.json";
import type { Product } from "@/data/products";
import { gsap } from "@/lib/gsap";
import { cameraFrame, RAIL_Y, railLayout, SHIRT_H } from "@/three/layout";

type Props = {
  products: Product[];
  active: number;
  /** La escena 3D ya tomó su lugar: este riel se desvanece. */
  hidden: boolean;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
  onActiveChange: (index: number) => void;
};

const STAGGER = 0.15; // s entre una camisa y la siguiente al entrar (como la referencia)
const ENTRY = 0.7; // s de cada entrada
const CHANGE = 0.6; // s de cada cambio de camisa
const DEFAULT_ASPECT = 0.95; // si una foto no está en imageSizes.json
const SIZES: Record<string, number[]> = imageSizes;
const aspectOf = (src: string) => {
  const s = SIZES[src];
  return s ? s[0] / s[1] : DEFAULT_ASPECT;
};
const RAD = 180 / Math.PI;
// En 3D la tela tiene panza y se ve un poco más ancha de lado: en CSS se gira un poco menos
const SIDE_MATCH = 68 / 72;

/**
 * El riel acordeón en HTML (CSS 3D + GSAP), con la misma geometría que la escena 3D.
 * Hace la entrada al cargar la página sin descargar three.js: las camisas llegan una por una
 * desde la derecha, frenan y se mecen en el gancho. Cuando la persona interactúa, la escena 3D
 * lo reemplaza en el mismo lugar. Sin WebGL queda como el riel definitivo.
 */
export function PhotoRail({ products, active, hidden, reducedMotion, onSelect, onActiveChange }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const entered = useRef(false);

  useLayoutEffect(() => {
    const el = root.current!;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const frame = size && cameraFrame(size.w, size.h);
  const scale = frame && size ? size.h / frame.visibleH : 0; // px por unidad de escena
  // Medidas conocidas de antemano (scripts/export-jerseys.py): la entrada no espera las descargas
  const widths = products.map((p) => SHIRT_H * aspectOf(p.images.front));
  const rest = frame ? railLayout(widths, active, frame.visibleW) : null;

  // Entrada (una vez) y cambios de camisa. Antes de pintar: la camisa que vino del servidor
  // no debe desaparecer ni un cuadro al pasar a la versión medida
  useLayoutEffect(() => {
    if (!rest || !size) return;
    const els = items.current.filter(Boolean) as HTMLLIElement[];
    const target = (i: number) => ({ x: rest[i].x * scale, rotationY: rest[i].rot * RAD * SIDE_MATCH });

    if (reducedMotion) {
      els.forEach((el, i) => gsap.set(el, { ...target(i), rotation: 0, autoAlpha: 1 }));
      entered.current = true;
      return;
    }

    if (!entered.current) {
      entered.current = true;
      // En celular la camisa activa ya viene del servidor en su lugar (pinta rápido, buen LCP):
      // solo se mece; las demás entran desde la derecha
      const portrait = size.w / size.h < 0.8;
      els.forEach((el, i) => {
        const delay = 0.2 + i * STAGGER;
        if (portrait && i === active) {
          gsap.set(el, { ...target(i), autoAlpha: 1 });
          gsap.fromTo(
            el,
            { rotation: 0 },
            {
              keyframes: [
                { rotation: -4, duration: 0.3, ease: "sine.out" },
                { rotation: 2, duration: 0.35, ease: "sine.inOut" },
                { rotation: 0, duration: 0.35, ease: "sine.inOut" },
              ],
              delay,
            },
          );
          return;
        }
        gsap.fromTo(
          el,
          { x: size.w / 2 + widths[i] * scale, rotationY: -72 * SIDE_MATCH, autoAlpha: 1 },
          { ...target(i), duration: ENTRY, ease: "power3.out", delay },
        );
        // Al frenar, la camisa se mece en el gancho hasta quedar quieta
        gsap.fromTo(
          el,
          { rotation: 0 },
          {
            keyframes: [
              { rotation: -7, duration: 0.3, ease: "sine.out" },
              { rotation: 4, duration: 0.35, ease: "sine.inOut" },
              { rotation: -1.5, duration: 0.35, ease: "sine.inOut" },
              { rotation: 0, duration: 0.35, ease: "sine.inOut" },
            ],
            delay: delay + ENTRY * 0.45,
          },
        );
      });
      return;
    }

    els.forEach((el, i) => {
      gsap.to(el, { ...target(i), duration: CHANGE, ease: "power3.out", overwrite: "auto" });
      gsap.fromTo(
        el,
        { rotation: 0 },
        {
          keyframes: [
            { rotation: i < active ? 3 : -3, duration: 0.2, ease: "sine.out" },
            { rotation: 0, duration: 0.45, ease: "sine.inOut" },
          ],
        },
      );
    });
    // `rest` se recalcula en cada render; basta con reaccionar a lo que lo cambia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, size, reducedMotion]);

  return (
    <div
      ref={root}
      aria-hidden={hidden}
      className={`absolute inset-0 transition-opacity duration-700 ${hidden ? "pointer-events-none opacity-0" : ""}`}
      style={frame && scale ? { perspective: `${frame.z * scale}px` } : undefined}
    >
      {frame && size && (
        <div
          aria-hidden
          className="absolute inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-chalk/40 to-transparent"
          style={{ top: size.h / 2 - (RAIL_Y - frame.y) * scale - 2 }}
        />
      )}
      <ul>
        {products.map((p, i) => {
          const w = widths[i] * scale;
          // Antes de medir (HTML del servidor): solo la activa, ubicada con CSS (ver .rail-ssr-item)
          const ssr = !frame && i === active;
          return (
            <li
              key={p.slug}
              ref={(el) => void (items.current[i] = el)}
              className={`invisible absolute left-1/2 origin-top [transform-style:preserve-3d] ${ssr ? "rail-ssr-item" : ""}`}
              style={
                frame
                  ? { top: size!.h / 2 - (RAIL_Y - frame.y) * scale, width: w, height: SHIRT_H * scale, marginLeft: -w / 2 }
                  : ({ "--a": aspectOf(p.images.front) } as CSSProperties)
              }
            >
              <button
                type="button"
                tabIndex={hidden ? -1 : 0}
                aria-label={i === active ? `Ver ${p.name} de cerca` : `Poner de frente ${p.name}`}
                onClick={() => (i === active ? onSelect(i) : onActiveChange(i))}
                className={`relative block size-full transition-[filter] duration-500 ${i === active ? "" : "brightness-[0.55]"}`}
              >
                {/* Las demás fotos se piden ya en el navegador, para no competir con la principal */}
                {(frame || i === active) && (
                  <Image
                    src={p.images.front}
                    alt=""
                    fill
                    preload={i === active}
                    fetchPriority={i === active ? "high" : "low"}
                    loading="eager"
                    sizes="(min-width: 768px) 22vw, 60vw"
                    className="object-contain object-top"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
