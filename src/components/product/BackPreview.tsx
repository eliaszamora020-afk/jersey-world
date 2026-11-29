"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";

const DEFAULT_PRINT = { fill: "#f4efe6", outline: "#0b0a09" };
import type { Customization } from "@/lib/customization";
import { drawBackPrint } from "@/lib/drawBackPrint";

const backReference = (p: Product) => p.images.front.replace("/images/", "/textures/").replace(/\.webp$/, "-back-ref.webp");

/** Espalda de referencia con el nombre y número dibujados en vivo. */
export function BackPreview({ product, custom }: { product: Product; custom: Customization }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [fontFamily, setFontFamily] = useState<string | null>(null);

  // Carga la espalda y la tipografía de dorsal una sola vez
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImage(img);
    img.src = backReference(product);
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-big-shoulders").trim() || "sans-serif";
    document.fonts.load(`900 64px ${family}`).finally(() => setFontFamily(family));
  }, [product]);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !image || !fontFamily) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = el.clientWidth;
    const h = (w * image.height) / image.width;
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
    const ctx = el.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.drawImage(image, 0, 0, w, h);
    drawBackPrint(ctx, w, h, custom, product.print ?? DEFAULT_PRINT, fontFamily);
  }, [image, fontFamily, custom, product.print]);

  const label = [custom.name.trim(), custom.number].filter(Boolean).join(" ");

  return (
    <figure className="relative">
      <div
        className="flex aspect-[4/5] items-center justify-center bg-ink px-4 py-3"
        style={{ backgroundImage: `radial-gradient(60% 50% at 50% 45%, ${product.color}33, transparent 70%)` }}
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label={label ? `Vista previa de la espalda con ${label}` : "Vista previa de la espalda sin personalizar"}
          className="h-auto w-full max-w-[260px]"
        />
      </div>
      <figcaption className="mt-1.5 text-xs text-muted">
        Vista de referencia: los colores de la camisa y la tipografía del estampado final pueden variar.
      </figcaption>
    </figure>
  );
}
