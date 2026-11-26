"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

/**
 * Al entrar en pantalla: los [data-reveal="title"] se revelan desde abajo tras una
 * máscara y los [data-reveal="item"] entran en cascada, como saliendo a la cancha.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } });
      tl.from(el.querySelectorAll('[data-reveal="title"]'), {
        yPercent: 60,
        clipPath: "inset(0 0 100% 0)",
        duration: 0.7,
        ease: "power4.out",
      }).from(
        el.querySelectorAll('[data-reveal="item"]'),
        { y: 60, rotate: 2.5, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" },
        "-=0.45",
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
