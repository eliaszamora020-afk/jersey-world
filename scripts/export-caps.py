"""
Exporta las gorras recortadas (PNG con transparencia, de scripts de Vision) a
public/images/gorras como WebP, todas con el mismo encuadre para que se vean de una misma sesión:
- Lienzo igual para todas (1000×900) y la gorra apoyada en la misma línea del piso.
- Tamaño por área: las fotografiadas de frente (más altas) pesan igual que las de perfil.
- Sombra de contacto suave bajo la gorra, para que no se vea "pegada" sobre el fondo.
- Si la foto original se acababa en un lado (borde recto), ese lado se desvanece.

Uso: python3 scripts/export-caps.py <carpeta_recortes>
Después correr build-og-assets.py.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/gorras"
W, H = 1000, 900  # lienzo final
BOX_W, BOX_H = 900, 800  # lo máximo que ocupa la gorra
AREA = 900 * 560  # área objetivo de la gorra
BASE = 850  # línea del piso
FADE = 0.07  # largo del desvanecido de un corte recto (fracción del lado)

# Foto recortada → nombre en el sitio (igual al slug del producto). Agregar aquí cada gorra nueva.
NAMES = {
    "1.png": "papaya-81-desierto",
    "2.png": "toros-1-blanca",
    "3.png": "papaya-edicion-mexico",
    "4.png": "toros-1-trucker-marino",
    "5.png": "papaya-4-las-vegas",
    "6.png": "papaya-81-japon",
    "7.png": "papaya-edicion-miami",
    "8.png": "papaya-equipo",
    "9.png": "cavallino-16-rayas",
    "10.png": "toros-11-palmeras",
    "11.png": "flechas-edicion-mexico",
    "12.png": "papaya-edicion-australia",
    # Liquidación de fin de año. c14 y c18 son fotos oficiales. Las ia-* son las fotos del PDF
    # (tomadas de frente y desde arriba) rehechas de perfil con IA a partir de la foto real;
    # los originales generados están en jersey-world-assets/gorras-ia.
    "ia-dodgers.png": "los-angeles-dodgers-rosa",
    "ia-merc-trucker.png": "mercedes-amg-trucker-azul",
    "ia-merc-estampado.png": "mercedes-amg-estampado-azul",
    "ia-mcl-parches.png": "mclaren-papaya-parches",
    "c14-limpia.png": "ferrari-fan-rosso-corsa",
    "c18-limpia.png": "mclaren-repreve-2023",
    "ia-rb-crema.png": "red-bull-racing-crema-rosa",
    "ia-mcl-miami.png": "mclaren-miami-ilustrada",
    "ia-rb-tropical.png": "red-bull-max-verstappen-tropical",
    "ia-max-wc.png": "max-verstappen-world-champion",
}



def soften_cuts(im: Image.Image) -> Image.Image:
    """Desvanece los lados donde la foto original se acababa (más de la mitad del borde es gorra)."""
    a = np.asarray(im.getchannel("A")).astype(np.float32)
    h, w = a.shape
    for side, line in {"top": a[0], "bottom": a[-1], "left": a[:, 0], "right": a[:, -1]}.items():
        if (line > 100).mean() < 0.5:
            continue
        n = max(8, int((h if side in ("top", "bottom") else w) * FADE))
        ramp = np.linspace(0, 1, n, dtype=np.float32) ** 1.4
        if side == "top":
            a[:n] *= ramp[:, None]
        elif side == "bottom":
            a[-n:] *= ramp[::-1][:, None]
        elif side == "left":
            a[:, :n] *= ramp[None, :]
        else:
            a[:, -n:] *= ramp[::-1][None, :]
    im.putalpha(Image.fromarray(a.clip(0, 255).astype(np.uint8)))
    return im


def contact_shadow(cap: Image.Image, x: int, y: int) -> Image.Image:
    """Elipse difusa del ancho de la base de la gorra, con un núcleo más oscuro justo debajo."""
    a = np.asarray(cap.getchannel("A")) > 40
    bottom = np.where(a.any(axis=1))[0][-1]
    cols = np.where(a[max(0, bottom - int(cap.height * 0.25)) : bottom + 1].any(axis=0))[0]
    cx, bw, cy = x + (cols[0] + cols[-1]) / 2, (cols[-1] - cols[0]) * 0.92, y + bottom - 4
    wide = Image.new("L", (W, H), 0)
    ImageDraw.Draw(wide).ellipse((cx - bw / 2, cy - 16, cx + bw / 2, cy + 16), fill=150)
    core = Image.new("L", (W, H), 0)
    ImageDraw.Draw(core).ellipse((cx - bw * 0.36, cy - 7, cx + bw * 0.36, cy + 7), fill=170)
    alpha = np.maximum(np.asarray(wide.filter(ImageFilter.GaussianBlur(22))), np.asarray(core.filter(ImageFilter.GaussianBlur(8))))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    return layer


def frame(im: Image.Image) -> Image.Image:
    im = soften_cuts(im.crop(im.getbbox()))
    im = im.crop(im.getbbox())
    s = min(BOX_W / im.width, BOX_H / im.height, (AREA / (im.width * im.height)) ** 0.5)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (W - im.width) // 2, BASE - im.height
    out = contact_shadow(im, x, y)
    out.alpha_composite(im, (x, y))
    return out


OUT.mkdir(parents=True, exist_ok=True)
src_dir = Path(sys.argv[1])
for file, name in NAMES.items():
    frame(Image.open(src_dir / file).convert("RGBA")).save(OUT / f"{name}.webp", "WEBP", quality=86, method=6)
    print(name)
