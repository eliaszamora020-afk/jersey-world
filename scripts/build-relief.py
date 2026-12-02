"""
Genera los mapas que le dan volumen a cada camisa en el visor 3D.

Por cada foto recortada en public/images/jerseys/<nombre>.webp crea en
public/textures/jerseys/:
  <nombre>-relief.webp  R = altura (más gruesa al centro, delgada en bordes), G = silueta
  <nombre>-normal.webp  relieve para que la luz modele la tela
  <nombre>-back.webp    (si existe <nombre>-espalda.webp) la espalda ajustada a la silueta del frente
  <nombre>-back-ref.webp  espalda de REFERENCIA para personalizar: colores y franjas del frente,
                          sin escudos ni patrocinadores (filtro de mediana vertical)

Uso (requiere numpy, scipy y Pillow):
  python3 scripts/build-relief.py
"""

import runpy
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter, median_filter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/jerseys"
OUT = ROOT / "public/textures/jerseys"
SIZE_H = 512  # alto de los mapas
# Camisas con espalda oficial (scripts/build-backs.py): su back-ref no se reemplaza por la inventada
OFFICIAL_BACKS = runpy.run_path(str(ROOT / "scripts/build-backs.py"))["OFFICIAL"]
RADIUS = 0.24  # qué tan rápido "infla" desde el borde (fracción del ancho)
DEPTH_UNITS = 0.24  # debe coincidir con RELIEF_DEPTH del visor (en unidades de escena)
SHIRT_UNITS = 2.0  # alto de la camisa en el visor


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def relief(alpha: np.ndarray) -> np.ndarray:
    """Altura 0..1: sube suave desde la silueta (sin paredes verticales); el gancho casi plano."""
    mask = alpha > 128
    h, w = mask.shape
    t = np.clip(distance_transform_edt(mask) / (RADIUS * w), 0, 1)
    height = t * (2 - t)
    y = np.linspace(0, 1, h)[:, None]
    height *= 0.3 + 0.7 * smoothstep(0.1, 0.24, y)  # zona del gancho de madera
    return gaussian_filter(height, 2.0) * mask


def normal_map(height: np.ndarray) -> np.ndarray:
    px = SHIRT_UNITS / height.shape[0]  # unidades de escena por píxel
    gy, gx = np.gradient(height * DEPTH_UNITS / px)
    n = np.dstack([-gx, gy, np.ones_like(gx)])  # +Y arriba (convención OpenGL)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return ((n * 0.5 + 0.5) * 255).astype(np.uint8)


def fill_transparent(rgba: Image.Image) -> Image.Image:
    """Rellena lo transparente con el color más cercano para que no aparezcan bordes vacíos."""
    arr = np.array(rgba)
    _, (iy, ix) = distance_transform_edt(arr[..., 3] < 128, return_indices=True)
    return Image.fromarray(arr[iy, ix, :3])


def back_reference(front: Image.Image) -> Image.Image:
    """
    Espalda lisa a partir del frente: una mediana alta y angosta borra logos y
    textos pero conserva franjas verticales y degradados. El gancho queda igual.
    """
    small = front.resize((round(front.width * SIZE_H / front.height), SIZE_H), Image.LANCZOS)
    alpha = np.array(small)[..., 3]
    rgb = np.array(fill_transparent(small)).astype(np.uint8)
    # La marca de agua del ruedo no debe pasar a la espalda: se repite la tela de más arriba
    hem = int(SIZE_H * 0.8)
    work = rgb.copy()
    work[hem:] = work[hem - 1]
    smooth = np.stack([median_filter(work[..., c], size=(161, 5)) for c in range(3)], axis=-1)
    smooth = gaussian_filter(smooth.astype(float), sigma=(5, 2.5, 0))  # sin rayas finas
    y = np.linspace(0, 1, SIZE_H)[:, None, None]
    keep = 1 - smoothstep(0.12, 0.16, y)  # arriba: gancho original; abajo: tela lisa
    out = (rgb * keep + smooth * (1 - keep)).astype(np.uint8)
    return Image.fromarray(np.dstack([out, alpha]))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for src in sorted(SRC.glob("*.webp")):
        if src.stem.endswith("-espalda"):
            continue
        front = Image.open(src).convert("RGBA")
        w = round(front.width * SIZE_H / front.height)
        alpha = np.array(front.resize((w, SIZE_H), Image.LANCZOS))[..., 3]
        height = relief(alpha)

        rg = np.dstack([(height * 255).astype(np.uint8), alpha, np.zeros_like(alpha)])
        Image.fromarray(rg).save(OUT / f"{src.stem}-relief.webp", lossless=True)
        Image.fromarray(normal_map(height)).save(OUT / f"{src.stem}-normal.webp", quality=92)

        if src.stem not in OFFICIAL_BACKS:
            back_reference(front).save(OUT / f"{src.stem}-back-ref.webp", quality=86)

        back_src = SRC / f"{src.stem}-espalda.webp"
        if back_src.exists():
            back = Image.open(back_src).convert("RGBA").resize(front.size, Image.LANCZOS)
            fill_transparent(back).filter(ImageFilter.SMOOTH).save(OUT / f"{src.stem}-back.webp", quality=88)
            print(f"{src.stem}: relieve + espalda")
        else:
            print(f"{src.stem}: relieve")


if __name__ == "__main__":
    main()
