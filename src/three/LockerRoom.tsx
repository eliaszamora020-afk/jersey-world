"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Environment, Lightformer } from "@react-three/drei";
import { RAIL_Y } from "./layout";

const ROOM_W = 60;
const SHELF_Y = RAIL_Y + 1.8;

/** Pseudoaleatorio con semilla: la madera siempre sale igual. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Listones de madera oscura dibujados en un canvas: sin descargar texturas. */
function useSlatTexture() {
  return useMemo(() => {
    const random = seeded(7);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    const slat = 32;
    for (let x = 0; x < c.width; x += slat) {
      const tone = 22 + Math.round(random() * 6);
      const grad = g.createLinearGradient(x, 0, x + slat, 0);
      grad.addColorStop(0, `rgb(${tone + 6},${tone - 2},${tone - 8})`);
      grad.addColorStop(0.5, `rgb(${tone + 10},${tone + 2},${tone - 5})`);
      grad.addColorStop(1, `rgb(${tone + 2},${tone - 5},${tone - 10})`);
      g.fillStyle = grad;
      g.fillRect(x, 0, slat, c.height);
      g.fillStyle = "rgba(0,0,0,0.55)";
      g.fillRect(x + slat - 2, 0, 2, c.height);
    }
    // Veta sutil
    g.globalAlpha = 0.06;
    for (let i = 0; i < 220; i++) {
      g.fillStyle = random() > 0.5 ? "#000" : "#5a4636";
      g.fillRect(random() * c.width, random() * c.height, 1, 10 + random() * 60);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(ROOM_W / 4, 3);
    return tex;
  }, []);
}

export function LockerRoom({ shadows }: { shadows: boolean }) {
  const slats = useSlatTexture();

  return (
    <>
      <color attach="background" args={["#0b0a09"]} />
      <fog attach="fog" args={["#0b0a09", 9, 16]} />

      {/* Reflejos de estudio procedurales (sin HDR externo) */}
      <Environment resolution={64} environmentIntensity={0.45}>
        <Lightformer form="rect" intensity={2.2} color="#ffe2b8" position={[0, 4, 3]} scale={[8, 1.5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[-5, 1, 4]} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[5, 1, 4]} scale={[3, 4, 1]} />
      </Environment>

      <hemisphereLight args={["#ffe9cc", "#1a120c", 0.35]} />
      <spotLight
        position={[0, 4.6, 3.6]}
        angle={0.55}
        penumbra={0.85}
        intensity={70}
        color="#fff1dc"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      <spotLight position={[-4.2, 4, 3]} angle={0.5} penumbra={1} intensity={28} color="#ffd9a8" />
      <spotLight position={[4.2, 4, 3]} angle={0.5} penumbra={1} intensity={28} color="#ffd9a8" />

      {/* Pared de listones */}
      <mesh position={[0, 1, -0.95]} receiveShadow={shadows}>
        <planeGeometry args={[ROOM_W, 9]} />
        <meshStandardMaterial map={slats} roughness={0.85} />
      </mesh>

      {/* Piso */}
      <mesh position={[0, -2.4, 1]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[ROOM_W, 8]} />
        <meshStandardMaterial color="#120f0d" roughness={0.6} metalness={0.1} />
      </mesh>

      {/* Repisa con tira de luz cálida (arriba, fuera del área del título) */}
      <mesh position={[0, SHELF_Y + 0.04, -0.5]}>
        <boxGeometry args={[ROOM_W, 0.07, 0.95]} />
        <meshStandardMaterial color="#0d0a08" roughness={0.95} />
      </mesh>
      <mesh position={[0, SHELF_Y, -0.04]}>
        <boxGeometry args={[ROOM_W, 0.015, 0.03]} />
        <meshStandardMaterial color="#000" emissive="#ffc98a" emissiveIntensity={3} toneMapped={false} />
      </mesh>

      {/* Riel cromado y soportes */}
      <mesh position={[0, RAIL_Y - 0.035, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.022, 0.022, ROOM_W, 16]} />
        <meshStandardMaterial color="#d9d4cc" metalness={1} roughness={0.22} />
      </mesh>
      {Array.from({ length: 13 }, (_, i) => (i - 6) * 4.8).map((x) => (
        <mesh key={x} position={[x + 2.4, (RAIL_Y + SHELF_Y) / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, SHELF_Y - RAIL_Y, 8]} />
          <meshStandardMaterial color="#6f6a63" metalness={1} roughness={0.45} />
        </mesh>
      ))}
    </>
  );
}
