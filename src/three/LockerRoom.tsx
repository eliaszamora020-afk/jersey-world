"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { RAIL_Y } from "./layout";

const ROOM_W = 60;

/**
 * Fondo y luz del vestidor 3D. Tiene que verse igual que el riel en HTML (fondo negro, camisas
 * con el color de la foto) para que al cambiar de uno a otro no salte el color: nada de pared
 * de madera ni luz cálida. La luz neutra solo agrega un poco de volumen a la tela.
 */
export function LockerRoom() {
  return (
    <>
      <color attach="background" args={["#0b0a09"]} />
      <fog attach="fog" args={["#0b0a09", 9, 16]} />

      {/* Reflejos de estudio procedurales (sin HDR externo), para el riel cromado */}
      <Environment resolution={64} environmentIntensity={0.45}>
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[0, 4, 3]} scale={[8, 1.5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[-5, 1, 4]} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[5, 1, 4]} scale={[3, 4, 1]} />
      </Environment>

      <directionalLight position={[0, 3, 5]} intensity={0.9} color="#ffffff" />

      {/* Riel cromado */}
      <mesh position={[0, RAIL_Y - 0.035, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.022, 0.022, ROOM_W, 16]} />
        <meshStandardMaterial color="#d9d4cc" metalness={1} roughness={0.22} />
      </mesh>
    </>
  );
}
