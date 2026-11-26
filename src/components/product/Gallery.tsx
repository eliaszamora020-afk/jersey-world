"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { Lightbox } from "./Lightbox";

export type View = { src: string; alt: string; label: string };

/** Fotos de la camisa: se deslizan con el dedo, miniaturas en desktop y zoom a pantalla completa. */
export function Gallery({ views, color, transitionName }: { views: View[]; color: string; transitionName: string }) {
  const [index, setIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const track = useRef<HTMLUListElement>(null);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div>
      <div className="relative">
        <ul
          ref={track}
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
          aria-label="Fotos de la camisa"
        >
          {views.map((v, i) => (
            <li key={v.src} className="w-full shrink-0 snap-center">
              <button
                type="button"
                onClick={() => {
                  setIndex(i);
                  setZoomOpen(true);
                }}
                aria-label={`Ampliar foto: ${v.label}`}
                className="group relative block aspect-[4/5] w-full cursor-zoom-in bg-ink-2"
                style={{ backgroundImage: `radial-gradient(60% 50% at 50% 45%, ${color}40, transparent 70%)` }}
              >
                <ViewTransition name={i === 0 ? transitionName : undefined}>
                  <Image
                    src={v.src}
                    alt={v.alt}
                    fill
                    preload={i === 0}
                    data-fly-source={i === 0 ? "" : undefined}
                    sizes="(min-width: 768px) 55vw, 100vw"
                    className="object-contain p-6 transition-transform duration-500 ease-athletic group-hover:scale-[1.03] md:p-10"
                  />
                </ViewTransition>
              </button>
            </li>
          ))}
        </ul>

        <span aria-hidden className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-chalk/80 backdrop-blur">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
          </svg>
          Toca para ampliar
        </span>

        {views.length > 1 && (
          <div aria-hidden className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden">
            {views.map((v, i) => (
              <span key={v.src} className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-gold" : "w-1.5 bg-chalk/40"}`} />
            ))}
          </div>
        )}
      </div>

      {views.length > 1 && (
        <div className="mt-3 hidden gap-3 md:flex">
          {views.map((v, i) => (
            <button
              key={v.src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver ${v.label.toLowerCase()}`}
              aria-current={i === index}
              className={`relative aspect-[4/5] w-24 border bg-ink-2 transition-colors ${i === index ? "border-gold" : "border-line hover:border-chalk/50"}`}
            >
              <Image src={v.src} alt="" fill sizes="96px" className="object-contain p-2" />
              <span className="absolute inset-x-0 -bottom-6 text-center text-xs text-muted">{v.label}</span>
            </button>
          ))}
        </div>
      )}

      <Lightbox views={views} index={index} open={zoomOpen} onIndex={(i) => { setIndex(i); goTo(i); }} onClose={() => setZoomOpen(false)} />
    </div>
  );
}
