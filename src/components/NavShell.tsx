"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};

/** Barra transparente arriba del todo; con fondo en cuanto la página se desplaza. */
export function NavShell({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 12, () => false);
  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? "border-line bg-ink/85 backdrop-blur-md" : "border-transparent"
      }`}
    >
      {children}
    </header>
  );
}
