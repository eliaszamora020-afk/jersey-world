"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import type { Product } from "@/data/products";
import { heroScroll } from "./heroScroll";
import { railLayout, RAIL_Y, SHIRT_H } from "./layout";

type Props = {
  products: Product[];
  active: number;
  open: boolean;
  reducedMotion: boolean;
  lite: boolean;
  onSelect: (index: number) => void;
  onActiveChange: (index: number) => void;
  onReady: () => void;
};

/** Estado físico de cada camisa (fuera de React para no re-renderizar en cada cuadro). */
type ShirtSim = {
  x: number; // posición en el riel
  vx: number;
  rot: number; // giro sobre el gancho: 0 = de frente, ±SIDE = de lado
  vrot: number;
  theta: number; // balanceo de péndulo de lado (rad)
  omega: number;
  tilt: number; // balanceo hacia adelante/atrás al hacer scroll (rad)
  tiltV: number;
  z: number; // cuánto sale hacia la cámara
  ripple: number; // amplitud de la onda de tela
  phase: number;
  dim: number;
};

/*
 * Riel tipo acordeón (como un perchero real): la camisa activa cuelga de frente y las
 * demás giran de lado sobre su gancho, apretadas a la izquierda y a la derecha.
 * La entrada al cargar la hace la versión en HTML (PhotoRail); esta escena toma su lugar
 * ya en reposo, con la misma geometría (layout.ts).
 */
const SPRING = 80; // rigidez de los cambios (asienta en ~0.6 s, como la referencia)
const DAMPING = 0.82; // < 1: un pequeño rebote al llegar, como la referencia
const STEP_PX = 70; // px de arrastre para pasar a la camisa siguiente
const CURVE = 0.09; // panza de la tela hacia adelante
const DRAG_THRESHOLD = 6; // px antes de considerar que es arrastre y no clic
const settled = (v: number) => Math.abs(v) < 1e-4;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function Rail({ products, active, open, reducedMotion, lite, onSelect, onActiveChange, onReady }: Props) {
  const { gl, invalidate, viewport, size } = useThree();
  // En celular el riel usa copias de 512 px (scripts/export-jerseys.py): con muchas camisas
  // las fotos completas ocupan demasiada memoria de video
  const textures = useTexture(products.map((p) => (lite ? p.images.front.replace("/images/jerseys/", "/images/jerseys/sm/") : p.images.front)));

  // Una geometría y materiales por camisa; la textura define el ancho real.
  const shirts = useMemo(() => {
    const segX = lite ? 10 : 16;
    const segY = lite ? 14 : 22;
    return textures.map((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      const img = tex.image as { width: number; height: number };
      const width = SHIRT_H * (img.width / img.height);
      const geo = new THREE.PlaneGeometry(width, SHIRT_H, segX, segY);
      geo.translate(0, -SHIRT_H / 2, 0); // pivote en la punta del gancho
      const material = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.04,
        roughness: 0.78,
        side: THREE.DoubleSide,
      });
      // Sombra con la silueta recortada, no con el rectángulo completo
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
      return { geo, material, depth, width, base: Float32Array.from(geo.attributes.position.array) };
    });
  }, [textures, gl, lite]);

  useEffect(
    () => () =>
      shirts.forEach((s) => {
        s.geo.dispose();
        s.material.dispose();
        s.depth.dispose();
      }),
    [shirts],
  );

  const groups = useRef<(THREE.Group | null)[]>([]);
  const layout = (current: number) =>
    railLayout(
      products.map((_, i) => shirts[i]?.width ?? 1.5),
      current,
      viewport.width,
    );
  const sims = useRef<ShirtSim[] | null>(null);
  if (sims.current == null) {
    const rest = layout(active);
    sims.current = products.map((_, i) => ({
      x: rest[i].x,
      vx: 0,
      rot: rest[i].rot,
      vrot: 0,
      theta: 0,
      omega: 0,
      tilt: 0,
      tiltV: 0,
      z: 0,
      ripple: 0,
      phase: i,
      dim: 1,
    }));
  }
  const drag = useRef({ on: false, moved: false, startX: 0, steps: 0 });
  const hovered = useRef<number | null>(null);
  const glow = useRef<THREE.PointLight>(null);
  const glowColor = useMemo(() => new THREE.Color(), []);
  const camBase = useRef<{ x: number; y: number; z: number } | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // El scroll de la página pide cuadros nuevos (la escena solo dibuja cuando hace falta)
  useEffect(() => {
    heroScroll.invalidate = invalidate;
    return () => {
      heroScroll.invalidate = null;
    };
  }, [invalidate]);

  useEffect(() => invalidate(), [open, invalidate]);

  // Arrastre del riel, rueda horizontal y parallax del mouse
  useEffect(() => {
    const el = gl.domElement;
    let wheelAcc = 0;
    let wheelLock = 0;
    const step = (dir: number) => onActiveChange(Math.min(products.length - 1, Math.max(0, activeRef.current + dir)));

    const down = (e: PointerEvent) => {
      drag.current = { on: true, moved: false, startX: e.clientX, steps: 0 };
      el.style.cursor = "grabbing";
    };
    // Arrastrar recorre el riel camisa por camisa (a la izquierda = siguiente)
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (d.on) {
        const dx = e.clientX - d.startX;
        if (Math.abs(dx) > DRAG_THRESHOLD) d.moved = true;
        const steps = Math.trunc(-dx / STEP_PX);
        if (steps !== d.steps) {
          step(steps - d.steps);
          d.steps = steps;
        }
      }
      invalidate();
    };
    const up = () => {
      const d = drag.current;
      if (!d.on) return;
      d.on = false;
      el.style.cursor = "";
      invalidate();
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // el scroll vertical sigue moviendo la página
      e.preventDefault();
      wheelAcc += e.deltaX;
      const now = performance.now();
      if (Math.abs(wheelAcc) > 50 && now > wheelLock) {
        step(Math.sign(wheelAcc));
        wheelAcc = 0;
        wheelLock = now + 280;
      }
    };

    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, products.length, invalidate, onActiveChange]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    let moving = false;
    const rest = layout(active);
    // Velocidad del scroll de la página: empuja las camisas hacia adelante/atrás y se amortigua
    const scrollPush = reducedMotion ? 0 : THREE.MathUtils.clamp(heroScroll.velocity, -4000, 4000);
    heroScroll.velocity *= Math.exp(-dt * 8);
    if (Math.abs(heroScroll.velocity) < 1) heroScroll.velocity = 0;
    else moving = true;

    // --- Camisas ---
    sims.current!.forEach((s, i) => {
      const group = groups.current[i];
      const shirt = shirts[i];
      if (!group || !shirt) return;
      const isActive = i === active;
      const isFocus = open && isActive;
      const isHover = hovered.current === i && !isActive;

      // Resorte (levemente sub-amortiguado) hacia su lugar y su giro
      const k = reducedMotion ? 600 : SPRING;
      const c = 2 * Math.sqrt(k) * (reducedMotion ? 1 : DAMPING);
      const targetRot = rest[i].rot * (isHover ? 0.78 : 1); // al pasar el mouse se asoma un poco
      const ax = k * (rest[i].x - s.x) - c * s.vx;
      s.vx += ax * dt;
      s.x += s.vx * dt;
      s.vrot += (k * (targetRot - s.rot) - c * s.vrot) * dt;
      s.rot += s.vrot * dt;
      if (Math.abs(rest[i].x - s.x) < 1e-4 && settled(s.vx) && Math.abs(targetRot - s.rot) < 1e-4 && settled(s.vrot)) {
        s.x = rest[i].x;
        s.vx = 0;
        s.rot = targetRot;
        s.vrot = 0;
      } else moving = true;

      // Péndulo: al acelerar o frenar sobre el riel la camisa se mece
      if (!reducedMotion) {
        s.omega += (-20 * s.theta - 2.6 * s.omega - THREE.MathUtils.clamp(ax, -40, 40) * 0.05) * dt;
        s.theta = THREE.MathUtils.clamp(s.theta + s.omega * dt, -0.35, 0.35);
      }
      if (!reducedMotion) {
        s.tiltV += (-24 * s.tilt - 3 * s.tiltV + scrollPush * 0.0011 * (1 + (i % 3) * 0.15)) * dt;
        s.tilt = THREE.MathUtils.clamp(s.tilt + s.tiltV * dt, -0.3, 0.3);
      }

      const ease = (rate: number) => 1 - Math.exp(-dt * rate);
      const tz = isFocus ? 0.75 : isActive ? 0.12 : 0;
      s.z += (tz - s.z) * ease(reducedMotion ? 60 : 9);
      const tDim = (open && !isFocus) || (!isActive && !isHover) ? 0.55 : 1;
      s.dim += (tDim - s.dim) * ease(8);
      const tRipple = reducedMotion ? 0 : Math.min(1, Math.abs(s.omega) * 1.6 + (isActive ? 0.25 : 0));
      s.ripple += (tRipple - s.ripple) * ease(4);
      s.phase += dt * 3.4;

      group.position.set(s.x, RAIL_Y, s.z);
      group.rotation.set(s.tilt, s.rot, s.theta, "YXZ");
      shirt.material.color.setScalar(s.dim);

      const onScreen = Math.abs(s.x) < viewport.width / 2 + shirt.width;
      group.visible = onScreen;
      if (onScreen) deform(shirt.geo, shirt.base, shirt.width, s.ripple, s.phase);

      if (!settled(s.tilt) || !settled(s.tiltV)) moving = true;
      if (!settled(s.theta) || !settled(s.omega) || Math.abs(tz - s.z) > 1e-3 || Math.abs(tDim - s.dim) > 1e-3) moving = true;
      if (s.ripple > 0.004 && onScreen) moving = true;
    });

    // --- Luz de color detrás de la camisa activa ---
    if (glow.current) {
      glowColor.set(products[active].color);
      glow.current.color.lerp(glowColor, ease01(dt, 5));
      const tI = open ? 9 : 5;
      glow.current.intensity += (tI - glow.current.intensity) * ease01(dt, 5);
      if (Math.abs(tI - glow.current.intensity) > 0.01) moving = true;
    }

    // --- Cámara: parallax con el mouse y se aleja al bajar por la página ---
    if (!reducedMotion) {
      const cam = state.camera;
      camBase.current ??= { x: cam.position.x, y: cam.position.y, z: cam.position.z };
      const p = heroScroll.progress;
      const tx = camBase.current.x + state.pointer.x * 0.18;
      const ty = camBase.current.y + state.pointer.y * 0.08 - p * 0.9;
      const tzCam = camBase.current.z + p * 3.2;
      cam.position.x += (tx - cam.position.x) * ease01(dt, 4);
      cam.position.y += (ty - cam.position.y) * ease01(dt, 6);
      cam.position.z += (tzCam - cam.position.z) * ease01(dt, 6);
      const off = Math.abs(tx - cam.position.x) + Math.abs(ty - cam.position.y) + Math.abs(tzCam - cam.position.z);
      if (off > 1e-3) moving = true;
    }

    if (moving) invalidate();
  });

  // Si cambia el encuadre (resize), la cámara toma la nueva base
  useEffect(() => {
    camBase.current = null;
  }, [size.width, size.height]);

  return (
    <>
      <pointLight ref={glow} position={[0, 0.1, -0.6]} distance={4.5} decay={1.6} intensity={0} />
      {shirts.map((shirt, i) => (
        <group key={products[i].slug} ref={(g) => void (groups.current[i] = g)}>
          <mesh
            geometry={shirt.geo}
            material={shirt.material}
            customDepthMaterial={shirt.depth}
            castShadow
            onPointerOver={(e) => {
              e.stopPropagation();
              hovered.current = i;
              if (!drag.current.on) gl.domElement.style.cursor = "pointer";
              invalidate();
            }}
            onPointerOut={() => {
              if (hovered.current === i) hovered.current = null;
              if (!drag.current.on) gl.domElement.style.cursor = "";
              invalidate();
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (drag.current.moved) return;
              // Una camisa de lado primero se pone de frente; la de frente abre su ficha
              if (i === activeRef.current) onSelect(i);
              else onActiveChange(i);
            }}
          />
        </group>
      ))}
    </>
  );
}

const ease01 = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);

/** Curva la tela hacia adelante y le agrega una onda que baja desde el gancho. */
function deform(geo: THREE.BufferGeometry, base: Float32Array, width: number, ripple: number, phase: number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j < pos.count; j++) {
    const bx = base[j * 3];
    const by = base[j * 3 + 1];
    const u = bx / width + 0.5;
    const v = -by / SHIRT_H; // 0 = gancho, 1 = ruedo
    const body = smoothstep(0.1, 0.3, v); // el gancho de madera no se dobla
    const belly = CURVE * (1 - (2 * u - 1) ** 2);
    const wave = ripple * 0.045 * Math.sin(u * 6.5 + v * 3.5 - phase) * v;
    pos.setZ(j, body * (belly + wave));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}
