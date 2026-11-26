import { type ReactNode, ViewTransition } from "react";

/**
 * Barrido al cambiar de página: la nueva sube y se revela desde abajo.
 * Va en cada page.tsx (en el layout no se dispara porque el layout persiste).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
