"""
Exporta las gorras recortadas (PNG con transparencia, de scripts de Vision) a
public/images/gorras como WebP: recorta al borde de la gorra y las deja de 900 px de ancho.

Uso: python3 scripts/export-caps.py <carpeta_recortes>
Después correr build-og-assets.py.
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/gorras"
WIDTH = 900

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
    # Liquidación de fin de año (fotos del PDF recortadas; c14 y c18 son fotos oficiales)
    "c-p01-limpia.png": "los-angeles-dodgers-rosa",
    "c-p04-limpia.png": "mercedes-amg-trucker-azul",
    "c-p05-limpia.png": "mercedes-amg-estampado-azul",
    "c-p08-limpia.png": "mclaren-papaya-parches",
    "c14-limpia.png": "ferrari-fan-rosso-corsa",
    "c18-limpia.png": "mclaren-repreve-2023",
    "c-p12-limpia.png": "red-bull-racing-crema-rosa",
    "c-p13-limpia.png": "mclaren-miami-ilustrada",
    "c-p21-limpia.png": "red-bull-max-verstappen-tropical",
    "c-p22-limpia.png": "max-verstappen-world-champion",
}

OUT.mkdir(parents=True, exist_ok=True)
src_dir = Path(sys.argv[1])
for file, name in NAMES.items():
    im = Image.open(src_dir / file).convert("RGBA")
    im = im.crop(im.getbbox())
    im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", "WEBP", quality=86, method=6)
    print(name, im.size)
