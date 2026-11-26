"use client";

import { useSyncExternalStore } from "react";

const EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
let interacted = false;

function subscribe(onChange: () => void) {
  if (interacted) return () => {};
  const done = () => {
    interacted = true;
    EVENTS.forEach((e) => window.removeEventListener(e, done));
    onChange();
  };
  EVENTS.forEach((e) => window.addEventListener(e, done, { passive: true, once: true }));
  return () => EVENTS.forEach((e) => window.removeEventListener(e, done));
}

/**
 * true en cuanto la persona mueve el mouse, toca, hace scroll o usa el teclado.
 * Sirve para cargar lo pesado (el 3D) sin frenar la primera pintura de la página.
 */
export function useFirstInteraction() {
  return useSyncExternalStore(
    subscribe,
    () => interacted,
    () => false,
  );
}
