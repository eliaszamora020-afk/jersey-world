"use client";

import { useRef } from "react";
import { SIZE_GUIDE } from "@/data/sizeGuide";

/** Botón "Guía de tallas" + modal con medidas y cómo medirse. */
export function SizeGuide() {
  const ref = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="-my-3 flex items-center gap-1.5 py-3 text-sm text-chalk/80 underline decoration-chalk/30 underline-offset-4 hover:text-gold hover:decoration-gold"
      >
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4" />
        </svg>
        Guía de tallas
      </button>

      <dialog
        ref={ref}
        aria-labelledby="guia-titulo"
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="m-0 mt-auto max-h-[90dvh] w-full max-w-none animate-sheet overflow-y-auto rounded-t-2xl bg-ink-2 p-0 text-chalk backdrop:bg-black/70 md:m-auto md:max-w-xl md:animate-fade md:rounded-none"
      >
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id="guia-titulo" className="font-display text-4xl font-black uppercase leading-none">
              Guía de tallas
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Cerrar guía de tallas"
              className="grid size-10 shrink-0 place-items-center text-2xl"
            >
              ×
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">Medidas de la camisa en centímetros, tomadas con la prenda extendida.</p>

          <table className="mt-6 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line font-display text-xs uppercase tracking-[0.15em] text-muted">
                <th scope="col" className="py-2 pr-3 font-extrabold">Talla</th>
                <th scope="col" className="py-2 pr-3 font-extrabold">Ancho (A)</th>
                <th scope="col" className="py-2 pr-3 font-extrabold">Largo (B)</th>
                <th scope="col" className="py-2 font-extrabold">Te queda si mides</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_GUIDE.map((row) => (
                <tr key={row.size} className="border-b border-line/60">
                  <th scope="row" className="py-3 pr-3 font-display text-lg font-black">{row.size}</th>
                  <td className="py-3 pr-3 tabular-nums">{row.chest} cm</td>
                  <td className="py-3 pr-3 tabular-nums">{row.length} cm</td>
                  <td className="py-3 text-muted">{row.fits.replace("Pecho ", "")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-8 grid items-center gap-6 sm:grid-cols-[140px_1fr]">
            <svg viewBox="0 0 140 150" aria-hidden className="mx-auto w-32 text-chalk/70">
              <path
                d="M45 10 L25 18 L5 45 L22 58 L32 46 L32 140 L108 140 L108 46 L118 58 L135 45 L115 18 L95 10 Q70 26 45 10 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M32 60 H108" stroke="#f3c13a" strokeWidth="2" />
              <path d="M70 18 V140" stroke="#f3c13a" strokeWidth="2" strokeDasharray="4 3" />
              <text x="70" y="55" textAnchor="middle" fill="#f3c13a" fontSize="12" fontWeight="700">A</text>
              <text x="78" y="105" fill="#f3c13a" fontSize="12" fontWeight="700">B</text>
            </svg>
            <ul className="space-y-2 text-sm leading-relaxed text-chalk/85">
              <li><strong className="text-chalk">A · Ancho:</strong> de axila a axila, con la camisa extendida.</li>
              <li><strong className="text-chalk">B · Largo:</strong> del punto más alto del hombro al ruedo.</li>
              <li><strong className="text-chalk">Tip:</strong> mide una camisa que ya te quede bien y compárala. Si estás entre dos tallas, elige la mayor.</li>
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
