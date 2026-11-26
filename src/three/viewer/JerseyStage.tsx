"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import type { Product } from "@/data/products";
import { InflatedJersey, jerseyAssets } from "./InflatedJersey";

export type View = "front" | "back";

type Props = {
  selected: Product;
  versions: Product[];
  view: View;
  lite: boolean;
  reducedMotion: boolean;
};

const FLIP_SECONDS = 0.55;
const easeIn = (t: number) => t ** 3;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/**
 * Plataforma giratoria: la camisa entra girando y va a frente/espalda con resorte.
 * Al cambiar de versión gira hasta quedar de canto, ahí cambia y la nueva entra
 * desde el otro canto: nunca pasa por la espalda (que puede no tener foto).
 */
export function JerseyStage({ selected, versions, view, lite, reducedMotion }: Props) {
  const invalidate = useThree((s) => s.invalidate);
  const group = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(selected);
  const motion = useRef({ angle: reducedMotion ? 0 : -0.9, velocity: 0, spin: -1 }); // spin < 0 = sin girar

  // Precarga las demás versiones para que el cambio sea instantáneo
  useEffect(() => {
    versions.forEach((p) => {
      const a = jerseyAssets(p);
      useTexture.preload([a.front, a.relief, a.normal, ...(a.back ? [a.back] : [])]);
    });
  }, [versions]);

  // Pide el cambio de versión; el cuadro siguiente lo ejecuta (con vuelta, o directo si se reduce el movimiento)
  useEffect(() => {
    if (selected.slug === shown.slug) return;
    motion.current.spin = 0;
    invalidate();
  }, [selected, shown.slug, invalidate]);

  useEffect(() => invalidate(), [view, invalidate]);

  useFrame((_, rawDt) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(rawDt, 1 / 30);
    const m = motion.current;
    let moving = false;

    // Resorte hacia frente (0) o espalda (π)
    const target = view === "back" ? Math.PI : 0;
    const k = reducedMotion ? 600 : 90;
    m.velocity += (k * (target - m.angle) - 2 * Math.sqrt(k) * m.velocity) * dt;
    m.angle += m.velocity * dt;
    if (Math.abs(target - m.angle) > 1e-4 || Math.abs(m.velocity) > 1e-4) moving = true;
    else m.angle = target;

    // Cambio de versión: 0 → canto (+90°), cambio, canto opuesto (−90°) → 0
    let flipAngle = 0;
    if (m.spin >= 0 && reducedMotion) {
      setShown(selected);
      m.spin = -1;
    } else if (m.spin >= 0) {
      const before = m.spin;
      m.spin = Math.min(1, m.spin + dt / FLIP_SECONDS);
      if (before < 0.5 && m.spin >= 0.5) setShown(selected);
      flipAngle =
        m.spin < 0.5 ? easeIn(m.spin * 2) * (Math.PI / 2) : -Math.PI / 2 + easeOut((m.spin - 0.5) * 2) * (Math.PI / 2);
      if (m.spin >= 1) m.spin = -1;
      moving = true;
    }

    g.rotation.y = m.angle + flipAngle;
    if (moving) invalidate();
  });

  return (
    <group ref={group}>
      <Suspense fallback={null}>
        <InflatedJersey product={shown} lite={lite} />
      </Suspense>
    </group>
  );
}
