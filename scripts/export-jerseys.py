"""
Exporta las camisas recortadas (PNG con transparencia) a public/images/jerseys como WebP:
recorta al borde de la camisa y las deja de 1024 px de alto.

Uso: python3 scripts/export-jerseys.py <carpeta_recortes>
Después correr build-relief.py y build-og-assets.py.
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/jerseys"

# Foto recortada → nombre en el sitio. Agregar aquí cada camisa nueva.
NAMES = {
    "1.png": "azulgrana-alterna-negra",
    "2.png": "albiceleste-especial-espalda",
    "3.png": "azulgrana-local",
    "4.png": "albiceleste-especial",
    "5.png": "merengue-alterna-rosa",
    "6.png": "merengue-alterna-verde",
    "7.png": "azulgrana-visita-aqua",
    "8.png": "merengue-local",
}

src_dir = Path(sys.argv[1])
for file, name in NAMES.items():
    im = Image.open(src_dir / file).convert("RGBA")
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * 1024 / im.height), 1024), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", "WEBP", quality=86, method=6)
    print(name, im.size)
