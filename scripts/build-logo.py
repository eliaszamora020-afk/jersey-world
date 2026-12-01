"""
Logo de Jersey World para la web: de la imagen original (negro sobre blanco) saca
versiones con transparencia en color claro (para fondo oscuro) y el ícono del sitio.

Uso: python3 scripts/build-logo.py <logo_original.png>
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CHALK = (244, 239, 230)  # --color-chalk
INK = (11, 10, 9)  # --color-ink

gray = np.asarray(Image.open(sys.argv[1]).convert("L")).astype(float)
gray = gray[:940, :900]  # fuera: línea del borde inferior y restos del borde derecho
alpha = np.clip((235 - gray) / (235 - 40), 0, 1)  # bordes suaves (antialias del original)
ys, xs = np.nonzero(alpha > 0.5)
alpha = alpha[ys.min() - 2 : ys.max() + 3, xs.min() - 2 : xs.max() + 3]


def logo(color, height):
    rgba = np.zeros((*alpha.shape, 4), dtype=np.uint8)
    rgba[..., :3] = color
    rgba[..., 3] = (alpha * 255).round()
    im = Image.fromarray(rgba)
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


out = ROOT / "public/brand"
out.mkdir(parents=True, exist_ok=True)
light = logo(CHALK, 480)
light.save(out / "logo-claro.png", optimize=True)
print("logo-claro", light.size)

# Ícono: logo claro sobre fondo tinta, cuadrado
icon = Image.new("RGBA", (512, 512), INK + (255,))
mark = logo(CHALK, 400)
icon.alpha_composite(mark, ((512 - mark.width) // 2, (512 - mark.height) // 2))
icon.save(ROOT / "src/app/icon.png", optimize=True)
icon.convert("RGB").resize((180, 180), Image.LANCZOS).save(ROOT / "src/app/apple-icon.png", optimize=True)
icon.save(ROOT / "src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("icono listo")
