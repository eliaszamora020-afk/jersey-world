"use client";

import Image from "next/image";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import type { View } from "./Gallery";

type Props = {
  views: View[];
  index: number;
  open: boolean;
  onIndex: (index: number) => void;
  onClose: () => void;
};

const ZOOM = 2.4;

/** Foto a pantalla completa. Tocar = acercar en ese punto; mover = recorrer la tela. */
export function Lightbox({ views, index, open, onIndex, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const view = views[index];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const originFrom = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  };

  const close = () => {
    setZoomed(false);
    onClose();
  };
  const step = (dir: number) => {
    setZoomed(false);
    onIndex((index + dir + views.length) % views.length);
  };

  return (
    <dialog
      ref={ref}
      onClose={close}
      aria-label="Foto ampliada"
      className="m-0 h-dvh max-h-none w-screen max-w-none animate-fade bg-ink text-chalk backdrop:bg-ink"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={zoomed ? "Alejar" : "Acercar"}
        onClick={(e) => {
          setOrigin(originFrom(e));
          setZoomed((z) => !z);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setZoomed((z) => !z);
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onPointerMove={(e) => zoomed && setOrigin(originFrom(e))}
        className={`absolute inset-0 overflow-hidden ${zoomed ? "cursor-zoom-out touch-none" : "cursor-zoom-in"}`}
      >
        <div
          className="relative size-full transition-transform duration-300 ease-athletic"
          style={{ transform: `scale(${zoomed ? ZOOM : 1})`, transformOrigin: origin }}
        >
          <Image src={view.src} alt={view.alt} fill sizes="100vw" quality={90} className="object-contain p-4 md:p-12" />
        </div>
      </div>

      <p className="pointer-events-none absolute left-5 top-5 font-display text-sm font-extrabold uppercase tracking-[0.2em] text-muted">
        {view.label}
      </p>
      <button
        type="button"
        onClick={close}
        aria-label="Cerrar"
        className="absolute right-4 top-4 grid size-12 place-items-center rounded-full border border-chalk/30 bg-ink/60 text-2xl backdrop-blur"
      >
        ×
      </button>
      {views.length > 1 && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3">
          <button type="button" onClick={() => step(-1)} className="h-11 rounded-full border border-chalk/30 bg-ink/60 px-5 text-sm backdrop-blur">
            ← Anterior
          </button>
          <button type="button" onClick={() => step(1)} className="h-11 rounded-full border border-chalk/30 bg-ink/60 px-5 text-sm backdrop-blur">
            Siguiente →
          </button>
        </div>
      )}
    </dialog>
  );
}
