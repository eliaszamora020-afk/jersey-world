"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Capa de la intro: la marca como vista en esta pestaña y la quita del DOM al terminar. */
export function IntroGate({ id, seenKey, className, children }: { id: string; seenKey: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Si el script de la página ya la apagó, no hay nada que marcar
    if (ref.current?.hasAttribute("data-off")) return;
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      // Navegación privada sin sessionStorage: se vuelve a ver al recargar
    }
  }, [seenKey]);

  if (done) return null;

  return (
    <div
      ref={ref}
      id={id}
      aria-hidden
      // El script de la página agrega data-off / data-skip por fuera de React
      suppressHydrationWarning
      className={className}
      onAnimationEnd={(e) => {
        // Solo cuenta la salida de la capa (las de adentro burbujean y el destello va en ::after)
        if (e.target === e.currentTarget && !e.pseudoElement) setDone(true);
      }}
    >
      {children}
    </div>
  );
}
