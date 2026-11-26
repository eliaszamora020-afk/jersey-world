"use client";

import { Suspense, useLayoutEffect } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import type { Product } from "@/data/products";
import { LockerRoom } from "./LockerRoom";
import { Rail } from "./Rail";
import { RAIL_Y, SHIRT_H } from "./layout";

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

const FOV = 30;
// En vertical, píxeles que ocupan el título (arriba) y la ficha (abajo) sobre el canvas.
const PORTRAIT_TOP_PX = 235;
const PORTRAIT_BOTTOM_PX = 230;

/**
 * Encuadre: en desktop se ven ~5 camisas; en celular, una completa al centro
 * (entre el título y la ficha) con las vecinas asomando.
 */
function CameraRig() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    let visibleH = Math.max(4.4, 2.5 / aspect);
    let y = 0.4;
    if (aspect < 0.8) {
      const free = Math.max(160, size.height - PORTRAIT_TOP_PX - PORTRAIT_BOTTOM_PX);
      visibleH = Math.max(4.4, 2.2 / aspect, (SHIRT_H / (free / size.height)) * 1.05);
      // Centra la camisa (que va de RAIL_Y - SHIRT_H a RAIL_Y) en el hueco libre
      const freeCenterPx = PORTRAIT_TOP_PX + free / 2;
      y = RAIL_Y - SHIRT_H / 2 + (freeCenterPx - size.height / 2) * (visibleH / size.height);
    }
    const z = visibleH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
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
