"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

/** Cinta que corre sin fin y acelera con la velocidad del scroll. */
export function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const loop = gsap.to(track.current, { xPercent: -50, duration: 26, ease: "none", repeat: -1 });
      const speed = gsap.quickTo(loop, "timeScale", { duration: 0.6, ease: "power3.out" });
      const settle = gsap.delayedCall(0.25, () => speed(1)).pause();
      ScrollTrigger.create({
        onUpdate: (self) => {
          speed(1 + Math.min(5, Math.abs(self.getVelocity()) / 350));
          settle.restart(true);
        },
      });
    });
    return () => mm.revert();
  }, []);

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center whitespace-nowrap px-6 font-display text-3xl font-black uppercase tracking-wide md:px-10 md:text-5xl">
          {item}
          <span aria-hidden className="ml-12 text-ink/45 md:ml-20">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="overflow-hidden border-y border-line bg-gold py-4 text-ink md:py-5">
      <div ref={track} className="flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
