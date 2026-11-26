"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import type { Product } from "@/data/products";

// Placeholder del modelo 3D: la foto de frente (y la de espalda si existe) sobre
// una silueta con volumen. Los mapas salen de scripts/build-relief.py.
// Cuando exista el modelo base .glb, este componente es el único que se reemplaza.

export const JERSEY_H = 2;
/** Grosor máximo de la camisa; igual que DEPTH_UNITS en build-relief.py. */
const RELIEF_DEPTH = 0.24;

export function jerseyAssets(product: Product) {
  const base = product.images.front.replace("/images/", "/textures/").replace(/\.webp$/, "");
  return {
    front: product.images.front,
    relief: `${base}-relief.webp`,
    normal: `${base}-normal.webp`,
    back: product.images.back ? `${base}-back.webp` : null,
  };
}

/** Copia de la textura leída en espejo (para la cara de atrás). */
function mirrored(tex: THREE.Texture) {
  const m = tex.clone();
  m.repeat.x = -1;
  m.offset.x = 1;
  m.needsUpdate = true;
  return m;
}

export function InflatedJersey({ product, lite }: { product: Product; lite: boolean }) {
  const gl = useThree((s) => s.gl);
  const assets = jerseyAssets(product);
  const urls = [assets.front, assets.relief, assets.normal, ...(assets.back ? [assets.back] : [])];
  const [front, relief, normal, back] = useTexture(urls, (loaded) => {
    // Fotos en sRGB; los mapas de relieve/normales son datos lineales
    const [photo, , , backPhoto] = loaded;
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    if (backPhoto) backPhoto.colorSpace = THREE.SRGBColorSpace;
  });

  const { geometry, frontMat, backMat } = useMemo(() => {
    const img = front.image as { width: number; height: number };
    const width = JERSEY_H * (img.width / img.height);
    const geometry = new THREE.PlaneGeometry(width, JERSEY_H, lite ? 90 : 170, lite ? 116 : 220);

    const Fabric = lite ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial;
    const fabric = {
      roughness: 0.78,
      displacementMap: relief,
      displacementScale: RELIEF_DEPTH,
      normalMap: normal,
      side: THREE.FrontSide,
      ...(lite ? {} : { sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color("#ffffff") }),
    };

    const frontMat = new Fabric({ ...fabric, map: front, alphaTest: 0.5 });

    // Atrás: misma silueta en espejo. Sin foto de espalda, color liso (el giro se limita para no mostrarlo).
    const backMat = new Fabric({
      ...fabric,
      map: back ?? null,
      color: back ? "#ffffff" : new THREE.Color(product.color).multiplyScalar(0.55),
      alphaMap: mirrored(relief),
      alphaTest: 0.5,
      displacementMap: mirrored(relief),
      normalMap: mirrored(normal),
      normalScale: new THREE.Vector2(-1, 1),
    });

    return { geometry, frontMat, backMat };
  }, [front, relief, normal, back, lite, product.color]);

  useEffect(
    () => () => {
      geometry.dispose();
      frontMat.dispose();
      backMat.dispose();
      backMat.alphaMap?.dispose();
      backMat.displacementMap?.dispose();
      backMat.normalMap?.dispose();
    },
    [geometry, frontMat, backMat],
  );

  return (
    <group>
      <mesh geometry={geometry} material={frontMat} castShadow />
      <mesh geometry={geometry} material={backMat} rotation-y={Math.PI} castShadow />
    </group>
  );
}
