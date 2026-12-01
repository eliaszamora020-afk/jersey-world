"use client";

import { Suspense, useLayoutEffect } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import type { Product } from "@/data/products";
import { LockerRoom } from "./LockerRoom";
import { Rail } from "./Rail";
import { cameraFrame, FOV } from "./layout";

export type VestidorProps = {
  products: Product[];
  active: number;
  open: boolean;
  reducedMotion: boolean;
  lite: boolean;
  onSelect: (index: number) => void;
  onActiveChange: (index: number) => void;
  onReady: () => void;
};

/** Encuadre: el mismo que usa la versión en HTML del riel (layout.ts). */
function CameraRig() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const { y, z } = cameraFrame(size.width, size.height);
    camera.position.set(0, y, z);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export default function Vestidor({ lite, ...props }: VestidorProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={lite ? [1, 1.5] : [1, 2]}
      shadows={lite ? false : "percentage"}
      camera={{ fov: FOV, near: 0.1, far: 40 }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <CameraRig />
      <LockerRoom shadows={!lite} />
      <Suspense fallback={null}>
        <Rail lite={lite} {...props} />
      </Suspense>
    </Canvas>
  );
}
