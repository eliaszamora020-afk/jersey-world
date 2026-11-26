"use client";

import { type ReactNode, useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onClear: () => void;
  canClear: boolean;
  resultLabel: string;
  children: ReactNode;
};

/** Panel de filtros para celular: sube desde abajo y aplica los cambios al instante. */
export function FilterSheet({ open, onClose, onClear, canClear, resultLabel, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()} // toque fuera del panel
      aria-labelledby="filtros-titulo"
      className="m-0 mt-auto max-h-[88dvh] w-full max-w-none animate-sheet overflow-hidden rounded-t-2xl bg-ink text-chalk backdrop:bg-black/70 md:hidden"
    >
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="filtros-titulo" className="font-display text-2xl font-black uppercase">Filtrar</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar filtros" className="grid size-10 place-items-center text-2xl">
            ×
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        <footer className="flex gap-3 border-t border-line px-5 py-4">
          <button
            type="button"
            onClick={onClear}
            disabled={!canClear}
            className="h-12 px-4 font-display text-base font-extrabold uppercase tracking-wider text-chalk/80 disabled:opacity-40"
          >
            Limpiar
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 bg-gold font-display text-base font-black uppercase tracking-wider text-ink"
          >
            {resultLabel}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
