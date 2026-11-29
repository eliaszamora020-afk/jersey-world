"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { useWebGL } from "@/hooks/useWebGL";
import { Gallery, type View } from "./Gallery";
import { Viewer3D } from "./Viewer3D";

const preload3D = () => void import("@/three/viewer/JerseyViewer");

/** Fotos por defecto; "Ver en 3D" cambia al visor (solo si el equipo tiene WebGL). */
export function ProductMedia({ product, views, versions }: { product: Product; views: View[]; versions: Product[] }) {
  const [mode, setMode] = useState<"photos" | "3d">("photos");
  const webgl = useWebGL();

  if (mode === "3d") return <Viewer3D product={product} versions={versions} onClose={() => setMode("photos")} />;

  return (
    <div className="relative">
      <Gallery views={views} color={product.color} transitionName={`camisa-${product.slug}`} />
      {webgl && product.category === "camisa" && (
        <button
          type="button"
          onClick={() => setMode("3d")}
          onPointerEnter={preload3D}
          onFocus={preload3D}
          className="absolute left-3 top-3 flex h-10 items-center gap-2 rounded-full bg-gold px-4 font-display text-sm font-black uppercase tracking-wider text-ink shadow-lg transition-transform hover:scale-105"
        >
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
            <path d="M4 7.5 12 12l8-4.5M12 12v9" />
          </svg>
          Ver en 3D
        </button>
      )}
    </div>
  );
}
