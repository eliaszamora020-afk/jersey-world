"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Scroll suave en desktop (mouse o trackpad), sincronizado con ScrollTrigger.
 * En pantallas táctiles y con "reducir movimiento" se deja el scroll nativo.
 */
export function SmoothScroll() {
  useEffect(() => {
    const native = matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches;
    if (native) return;

    const lenis = new Lenis({
      lerp: 0.11,
      anchors: { offset: -80 },
      // Dentro de modales (carrito, filtros, guía) o con uno abierto, scroll nativo
      prevent: (node) => Boolean(node.closest("dialog")) || Boolean(document.querySelector("dialog[open]")),
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
