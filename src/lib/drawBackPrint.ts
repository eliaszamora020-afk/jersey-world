import type { Customization } from "./customization";

type Print = { fill: string; outline: string };

/**
 * Dibuja nombre y número de dorsal sobre un canvas del tamaño de la espalda.
 * Sirve para la vista previa 2D y, más adelante, como CanvasTexture del modelo 3D.
 */
export function drawBackPrint(ctx: CanvasRenderingContext2D, w: number, h: number, custom: Customization, print: Print, fontFamily: string) {
  const name = custom.name.trim();
  const centerX = w / 2;

  const text = (value: string, size: number, y: number, maxWidth: number, tracking: number) => {
    ctx.font = `900 ${size}px ${fontFamily}`;
    ctx.letterSpacing = `${tracking}px`;
    const width = ctx.measureText(value).width;
    const squeeze = Math.min(1, maxWidth / width); // nombres largos se condensan, no se salen
    ctx.save();
    ctx.translate(centerX, y);
    ctx.scale(squeeze, 1);
    ctx.lineJoin = "round";
    ctx.lineWidth = size * 0.09;
    ctx.strokeStyle = print.outline;
    ctx.fillStyle = print.fill;
    ctx.strokeText(value, 0, 0);
    ctx.fillText(value, 0, 0);
    ctx.restore();
  };

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if (name) text(name, h * 0.065, h * 0.335, w * 0.56, h * 0.006);
  if (custom.number) text(custom.number, h * 0.27, h * 0.64, w * 0.5, h * 0.004);
}
