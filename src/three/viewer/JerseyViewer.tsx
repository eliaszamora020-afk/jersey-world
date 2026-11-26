"use client";

import { type ComponentRef, useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { Product } from "@/data/products";
import { JERSEY_H } from "./InflatedJersey";
import { JerseyStage, type View } from "./JerseyStage";

export type JerseyViewerProps = {
  selected: Product;
  versions: Product[];
  view: View;
  lite: boolean;
  reducedMotion: boolean;
  /** Se incrementa para volver a la vista inicial. */
  resetKey: number;
};

/** Sin foto de espalda, el giro se limita a ±55° para no mostrar una espalda inventada. */
const LIMITED_AZIMUTH = THREE.MathUtils.degToRad(55);

export default function JerseyViewer({ selected, versions, view, lite, reducedMotion, resetKey }: JerseyViewerProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const hasBack = Boolean(selected.images.back);

  useEffect(() => {
    if (resetKey) controls.current?.reset();
  }, [resetKey]);

  return (
    <Canvas
      frameloop="demand"
      dpr={lite ? [1, 1.5] : [1, 2]}
      camera={{ fov: 30, position: [0, 0.05, 6.2], near: 0.1, far: 30 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "none" }}
      aria-label={`Vista 3D de ${selected.name}. Arrastra para girar y pellizca o usa la rueda para acercar.`}
      role="img"
    >
      <Environment resolution={64} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={2.4} color="#fff3e0" position={[0, 3, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 1, 2]} scale={[2, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[4, 1, -2]} scale={[2, 4, 1]} />
      </Environment>
      <directionalLight position={[2.5, 3, 4]} intensity={1.6} color="#fff6ea" />
      <directionalLight position={[-3, 1.5, -3]} intensity={0.9} color="#cfe3ff" />

      <JerseyStage selected={selected} versions={versions} view={view} lite={lite} reducedMotion={reducedMotion} />

      <ContactShadows
        position={[0, -JERSEY_H / 2 - 0.08, 0]}
        opacity={0.55}
        scale={5}
        blur={2.6}
        far={2}
        resolution={lite ? 256 : 512}
        color="#000000"
      />

      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        enableDamping={!reducedMotion}
        minDistance={3.4}
        maxDistance={8}
        minPolarAngle={Math.PI / 2 - 0.45}
        maxPolarAngle={Math.PI / 2 + 0.25}
        minAzimuthAngle={hasBack ? -Infinity : -LIMITED_AZIMUTH}
        maxAzimuthAngle={hasBack ? Infinity : LIMITED_AZIMUTH}
      />
    </Canvas>
  );
}
