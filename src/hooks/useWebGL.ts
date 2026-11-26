"use client";

import { useSyncExternalStore } from "react";

let cached: boolean | undefined;

function detect() {
  if (cached === undefined) {
    try {
      const canvas = document.createElement("canvas");
      cached = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      cached = false;
    }
  }
  return cached;
}

/** null en el servidor; true/false en el navegador. */
export function useWebGL() {
  return useSyncExternalStore<boolean | null>(
    () => () => {},
    detect,
    () => null,
  );
}
