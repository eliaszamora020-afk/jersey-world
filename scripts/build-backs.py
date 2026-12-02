"""
Espaldas oficiales para la vista previa de la personalización.

Toma las espaldas recortadas de las tiendas oficiales (jersey-world-assets/web/espaldas-recortes,
recortadas con Vision) y por cada camisa nueva:
  1. borra el estampado de ejemplo ("YOUR NAME 00" de la tienda del Barça),
  2. la escala al mismo ancho que la foto del frente y la alinea por el ruedo,
  3. le pone el gancho de Jersey World tomado de la foto del frente,
y la guarda como public/textures/jerseys/<camisa>-back-ref.webp (la que usa BackPreview).
build-relief.py no la reemplaza si la camisa está en OFFICIAL.

Uso (Python con numpy, scipy y Pillow):
  python3 scripts/build-backs.py
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_fill_holes, gaussian_filter

ROOT = Path(__file__).resolve().parent.parent
FRONTS = ROOT / "public/images/jerseys"
OUT = ROOT / "public/textures/jerseys"
SRC = ROOT.parent / "jersey-world-assets/web/espaldas-recortes"
HEIGHT = 900  # alto de la espalda final (la vista previa mide hasta ~520 px en pantallas 2x)

# foto del frente -> (espalda oficial recortada, cómo detectar el estampado de ejemplo o None)
OFFICIAL = {
    "merengue-local": ("rm-local-26-27", None),
    "merengue-alterna-verde": ("rm-verde-26-27", None),
    "merengue-alterna-rosa": ("rm-rosa-26-27", None),
    "azulgrana-alterna-negra": ("barca-mamba-26-27", "gold"),
    "azulgrana-visita-aqua": ("barca-tercera-26-27", "navy"),
}


def crop_alpha(img: Image.Image) -> Image.Image:
    """Recorta al borde de la camisa y tapa los huecos que a veces deja el recorte dentro de la tela."""
    arr = np.asarray(img).copy()
    solid = binary_fill_holes(arr[..., 3] > 128)
    arr[..., 3] = np.where(solid, np.maximum(arr[..., 3], 255 * solid), arr[..., 3])
    img = Image.fromarray(arr)
    return img.crop(img.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())


def remove_print(img: Image.Image, ink: str) -> Image.Image:
    """Borra nombre y número de ejemplo: detecta la tinta por color y rellena con la tela de alrededor."""
    arr = np.asarray(img).astype(float)
    rgb, alpha = arr[..., :3], arr[..., 3]
    h, w = alpha.shape
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if ink == "gold":
        mask = (r > 90) & (r > b + 35) & (g > 55)
    else:  # azul marino sobre aguamarina: todo lo que se aleje del color de la tela de esa fila
        torso_cols = slice(int(w * 0.26), int(w * 0.74))
        base = np.percentile(rgb[:, torso_cols], 85, axis=1)[:, None, :]  # la tela es lo más claro
        mask = np.abs(rgb - base).sum(-1) > 50
    zone = np.zeros_like(mask)
    zone[int(h * 0.12) : int(h * 0.62), int(w * 0.22) : int(w * 0.78)] = True
    mask = binary_dilation(mask & zone & (alpha > 200), iterations=max(4, w // 90))

    # Relleno por fila: la tela de estas espaldas cambia de arriba abajo (degradado) y casi nada de
    # lado a lado. Cada fila toma el color del torso de esa misma fila fuera del texto (sin mangas ni
    # costuras) y un grano suave con la misma variación que tiene la tela
    torso = np.zeros(w, bool)
    torso[int(w * 0.26) : int(w * 0.74)] = True
    row = np.zeros((h, 3))
    grain = np.zeros((h, 3))
    last = None
    for y in range(h):
        vals = rgb[y, torso & ~mask[y] & (alpha[y] > 200)]
        if len(vals) >= 8:
            med = np.median(vals, 0)
            last = (med, np.median(np.abs(vals - med), 0))
        if last is not None:  # fila sin tela a la vista: se repite la de arriba
            row[y], grain[y] = last
    row = gaussian_filter(row, (4, 0))
    noise = np.random.default_rng(7).standard_normal((h, w, 1))
    filled = row[:, None, :] + noise * gaussian_filter(grain, (4, 0))[:, None, :] * 0.8
    soft = gaussian_filter(mask.astype(float), 2.5)[..., None]
    rgb = rgb * (1 - soft) + np.clip(filled, 0, 255) * soft
    return Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8))


def width_profile(img: Image.Image) -> np.ndarray:
    return (np.asarray(img.getchannel("A")) > 128).sum(1)


def build(front_stem: str, back_name: str, ink: str | None) -> None:
    front = Image.open(FRONTS / f"{front_stem}.webp").convert("RGBA")
    scale = HEIGHT / front.height
    front = front.resize((round(front.width * scale), HEIGHT), Image.LANCZOS)
    back = crop_alpha(Image.open(SRC / f"{back_name}.png").convert("RGBA"))
    if ink:
        back = remove_print(back, ink)

    # Mismo ancho de mangas que el frente, sin pasar del cuello del frente; ruedo a la misma altura
    fw = width_profile(front)
    rows = np.nonzero(fw > fw.max() * 0.3)[0]  # filas de la camisa (el gancho es más angosto)
    hem = rows[-1]
    collar = rows[0] - round(HEIGHT * 0.02)
    k = min(fw.max() / back.width, (hem - collar) / back.height)
    back = back.resize((round(back.width * k), round(back.height * k)), Image.LANCZOS)
    top = hem - back.height + 1
    cols = np.nonzero(np.asarray(front.getchannel("A"))[rows[len(rows) // 2]] > 128)[0]
    left = round((cols[0] + cols[-1]) / 2 - back.width / 2)

    canvas = Image.new("RGBA", front.size, (0, 0, 0, 0))
    # Gancho: la franja central del frente por encima del cuello de la espalda (queda detrás de la tela)
    hook = front.crop((round(front.width * 0.36), 0, round(front.width * 0.64), max(0, top + round(HEIGHT * 0.05))))
    canvas.alpha_composite(hook, (round(front.width * 0.36), 0))
    canvas.alpha_composite(back, (left, top))
    canvas.save(OUT / f"{front_stem}-back-ref.webp", quality=88)
    print(f"{front_stem}: espalda oficial ({back_name})")


def main() -> None:
    for front_stem, (back_name, ink) in OFFICIAL.items():
        build(front_stem, back_name, ink)


if __name__ == "__main__":
    main()
