import type { Customization } from "./customization";

type Print = { fill: string; outline: string };

/**
 * Dibuja nombre y número de dorsal sobre la espalda, como el estampado oficial de LaLiga:
 * nombre liso (sin borde) y número grande con una línea fina por dentro del borde.
 * Si se pasa `fabric` (la foto de la espalda), el estampado toma sus sombras y arrugas
 * para que se vea impreso en la tela y no pegado encima.
 */
export function drawBackPrint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  custom: Customization,
  print: Print,
  fontFamily: string,
  fabric?: CanvasImageSource,
) {
  const name = custom.name.trim();
  if (!name && !custom.number) return;

  // El estampado se arma en una capa aparte y después se compone sobre la camisa
  const layer = document.createElement("canvas");
  layer.width = ctx.canvas.width;
  layer.height = ctx.canvas.height;
  const lc = layer.getContext("2d")!;
  lc.setTransform(ctx.getTransform());
  lc.textAlign = "center";
  lc.textBaseline = "alphabetic";

  /** Escribe centrado; los textos largos se condensan para no salirse. */
  const write = (value: string, size: number, y: number, maxWidth: number, tracking: number, paint: () => void) => {
    lc.font = `400 ${size}px ${fontFamily}`;
    lc.letterSpacing = `${tracking}px`;
    const squeeze = Math.min(1, maxWidth / lc.measureText(value).width);
    lc.save();
    lc.translate(w / 2, y);
    lc.scale(squeeze, 1);
    paint();
    lc.restore();
  };

  if (name) {
    write(name, h * 0.078, h * 0.305, w * 0.6, h * 0.004, () => {
      lc.fillStyle = print.fill;
      lc.fillText(name, 0, 0);
    });
  }

  if (custom.number) {
    const n = custom.number;
    const size = h * 0.4;
    write(n, size, h * 0.69, w * 0.58, h * 0.01, () => {
      lc.fillStyle = print.fill;
      lc.fillText(n, 0, 0);
      // Línea interna: se pinta solo dentro del número (source-atop), a una distancia fija del borde
      lc.globalCompositeOperation = "source-atop";
      lc.lineJoin = "round";
      lc.strokeStyle = mix(print.fill, print.outline, 0.45); // tono entre la tinta y la camisa, como el oficial
      lc.lineWidth = size * 0.05;
      lc.strokeText(n, 0, 0);
      lc.strokeStyle = print.fill;
      lc.lineWidth = size * 0.036;
      lc.strokeText(n, 0, 0);
      lc.globalCompositeOperation = "source-over";
    });
  }

  // Sombras de la tela sobre el estampado: la espalda en grises, multiplicada solo donde hay tinta
  if (fabric) {
    const shade = document.createElement("canvas");
    shade.width = layer.width;
    shade.height = layer.height;
    const sc = shade.getContext("2d")!;
    // Brillo según la camisa: la tela promedio bajo el estampado queda en blanco (no oscurece) y
    // solo los pliegues más oscuros que el promedio sombrean la tinta
    sc.filter = `grayscale(1) brightness(${(1 / fabricLuma(fabric)).toFixed(3)}) contrast(1.6)`;
    sc.drawImage(fabric, 0, 0, shade.width, shade.height);
    sc.filter = "none";
    sc.globalCompositeOperation = "destination-in"; // solo donde hay tinta
    sc.drawImage(layer, 0, 0);
    lc.save();
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = "multiply";
    lc.globalAlpha = 0.45;
    lc.drawImage(shade, 0, 0);
    lc.restore();
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.97; // la tinta deja ver un poco la trama
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

/** Luminosidad promedio (0–1) de la espalda en la zona del estampado. */
function fabricLuma(fabric: CanvasImageSource) {
  const c = document.createElement("canvas");
  c.width = 20;
  c.height = 25;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(fabric, 0, 0, c.width, c.height);
  const { data } = g.getImageData(6, 7, 8, 11); // centro de la espalda, de los hombros a la cintura
  let sum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    n++;
  }
  return Math.max(0.08, n ? sum / n : 1);
}

/** Mezcla dos colores #rrggbb: t = 0 es `a`, t = 1 es `b`. */
function mix(a: string, b: string, t: number) {
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t)).join(",")})`;
}
