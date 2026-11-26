"""
Borra la marca "JERSEY WORLD" del ruedo de las fotos recortadas.

La marca está en la misma posición en todas las fotos. Su forma exacta se toma de
la foto donde más contrasta (la camisa oscura) y solo esos trazos se rellenan, con
interpolación suave desde la tela real que los rodea (inpainting armónico). La tela
entre letra y letra queda intacta, así que franjas y estampados se conservan.

Uso: python3 scripts/remove-watermark.py <carpeta_entrada> <carpeta_salida> <foto_molde>
  foto_molde: nombre de la foto donde el logo contrasta más (p. ej. 1.png, la morada)
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import spsolve

# Recuadro donde está la marca en las fotos de 1080×1350 (con margen)
X0, X1 = 456, 624
Y0, Y1 = 1110, 1278


def logo_mask(template: np.ndarray) -> np.ndarray:
    """Trazos del logo (más su sombra y antialias). En la foto molde el logo es blanco sobre tela oscura."""
    lum = template[Y0:Y1, X0:X1, :3].mean(axis=2)
    fabric = np.median(np.concatenate([lum[:6].ravel(), lum[:, :6].ravel(), lum[:, -6:].ravel()]))
    mask = lum > fabric + 45
    return binary_dilation(mask, iterations=3)


# El relleno sigue más la vertical que la horizontal: las franjas de las camisas
# son verticales y así no se mezclan colores de franjas vecinas.
VERTICAL, HORIZONTAL = 1.0, 0.12


def inpaint(rgb: np.ndarray, mask: np.ndarray, solid: np.ndarray) -> np.ndarray:
    """
    Rellena los píxeles de `mask` resolviendo Laplace (anisótropo) con la tela de alrededor
    como borde. Lo que está fuera de la camisa (`solid` falso) no aporta color.
    """
    ys, xs = np.nonzero(mask)
    index = -np.ones(mask.shape, dtype=int)
    index[ys, xs] = np.arange(len(ys))
    A = lil_matrix((len(ys), len(ys)))
    b = np.zeros((len(ys), 3))
    h, w = mask.shape
    for i, (y, x) in enumerate(zip(ys, xs)):
        for ny, nx, weight in ((y - 1, x, VERTICAL), (y + 1, x, VERTICAL), (y, x - 1, HORIZONTAL), (y, x + 1, HORIZONTAL)):
            ny, nx = min(max(ny, 0), h - 1), min(max(nx, 0), w - 1)
            if mask[ny, nx]:
                A[i, i] += weight
                A[i, index[ny, nx]] -= weight
            elif solid[ny, nx]:
                A[i, i] += weight
                b[i] += weight * rgb[ny, nx]
    solved = spsolve(A.tocsr(), b)
    out = rgb.copy()
    out[ys, xs] = solved
    return out


def add_grain(rgb: np.ndarray, original: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """Devuelve a lo rellenado un grano de tela parecido al de alrededor, para que no se vea liso."""
    detail = original - gaussian_filter(original, sigma=(1.5, 1.5, 0))
    border = np.zeros(mask.shape, dtype=bool)
    border[:8], border[:, :8], border[:, -8:] = True, True, True  # tela limpia alrededor del logo
    # Desviación robusta (MAD): bordes de franjas no cuentan como "grano"
    strength = 1.4826 * np.median(np.abs(detail[border] - np.median(detail[border], axis=0)), axis=0)
    rng = np.random.default_rng(7)
    noise = gaussian_filter(rng.normal(size=rgb.shape[:2]), 0.7)[..., None]
    noise = noise / noise.std() * strength * 0.5
    out = rgb.copy()
    out[mask] += noise[mask]
    return out


def clean(path: Path, dest: Path, mask: np.ndarray):
    im = np.array(Image.open(path).convert("RGBA")).astype(float)
    region = im[Y0:Y1, X0:X1, :3]
    alpha = im[Y0:Y1, X0:X1, 3]
    inside = mask & (alpha > 128)  # fuera de la camisa no hay nada que rellenar
    filled = add_grain(inpaint(region, inside, alpha > 128), region, inside)
    im[Y0:Y1, X0:X1, :3] = np.clip(filled, 0, 255)

    # Si el logo sobresalía del ruedo, esos píxeles toman la transparencia de los lados
    t = np.linspace(0, 1, alpha.shape[1])[None, :]
    expected = alpha[:, :1] * (1 - t) + alpha[:, -1:] * t
    im[Y0:Y1, X0:X1, 3] = np.where(mask, np.minimum(alpha, expected), alpha)

    Image.fromarray(im.round().astype(np.uint8)).save(dest)
    print(path.name)


if __name__ == "__main__":
    src_dir, out_dir, template_name = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    out_dir.mkdir(parents=True, exist_ok=True)
    template = np.array(Image.open(src_dir / template_name).convert("RGBA")).astype(float)
    mask = logo_mask(template)
    print(f"logo: {mask.sum()} píxeles")
    for f in sorted(src_dir.glob("*.png")):
        clean(f, out_dir / f.name, mask)
