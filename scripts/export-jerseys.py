"""
Exporta las camisas recortadas (PNG con transparencia) a public/images/jerseys como WebP:
recorta al borde de la camisa y las deja de 1024 px de alto (más una copia de 512 px en sm/ para el riel en celular).

Uso: python3 scripts/export-jerseys.py <carpeta_recortes>
Después correr build-relief.py y build-og-assets.py.
"""

import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/jerseys"
SMALL_H = 512
(OUT / "sm").mkdir(parents=True, exist_ok=True)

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
    # Liquidación de fin de año: fotos colgadas del PDF (misma perspectiva que las originales). Las oficiales planas quedan en jersey-world-assets/web
    "real-madrid-local-99-00-retro.png": "real-madrid-local-99-00-retro",
    "real-madrid-visitante-99-00-retro.png": "real-madrid-visitante-99-00-retro",
    "olimpia-polo-retro-crema.png": "olimpia-polo-retro-crema",
    "fc-barcelona-local-25-26-lamine-yamal.png": "fc-barcelona-local-25-26-lamine-yamal",
    "santos-local-2012-neymar.png": "santos-local-2012-neymar",
    "arsenal-tercera-24-25.png": "arsenal-tercera-24-25",
    "olimpia-tercera-25-26-manga-larga.png": "olimpia-tercera-25-26-manga-larga",
    "real-madrid-tercera-25-26-mbappe.png": "real-madrid-tercera-25-26-mbappe",
    "olimpia-visitante-25-26-manga-larga.png": "olimpia-visitante-25-26-manga-larga",
    "real-madrid-local-25-26-trent.png": "real-madrid-local-25-26-trent",
    "fc-barcelona-local-08-09-final-roma.png": "fc-barcelona-local-08-09-final-roma",
    "portugal-visitante-2026-manga-larga.png": "portugal-visitante-2026-manga-larga",
    "manchester-city-tercera-23-24-doku.png": "manchester-city-tercera-23-24-doku",
    "polonia-local-2026-lewandowski.png": "polonia-local-2026-lewandowski",
    "real-madrid-visitante-25-26.png": "real-madrid-visitante-25-26",
    "olimpia-polo-retro-vino.png": "olimpia-polo-retro-vino",
    "fc-barcelona-local-25-26-lamine-yamal-espalda.png": "fc-barcelona-local-25-26-lamine-yamal-espalda",
    "santos-local-2012-neymar-espalda.png": "santos-local-2012-neymar-espalda",
    "olimpia-tercera-25-26-manga-larga-espalda.png": "olimpia-tercera-25-26-manga-larga-espalda",
    "real-madrid-tercera-25-26-mbappe-espalda.png": "real-madrid-tercera-25-26-mbappe-espalda",
    "real-madrid-local-25-26-trent-espalda.png": "real-madrid-local-25-26-trent-espalda",
    "real-madrid-local-25-26-vini-jr-espalda.png": "real-madrid-local-25-26-vini-jr-espalda",
    "manchester-city-tercera-23-24-doku-espalda.png": "manchester-city-tercera-23-24-doku-espalda",
    "polonia-local-2026-lewandowski-espalda.png": "polonia-local-2026-lewandowski-espalda",
}

src_dir = Path(sys.argv[1])
sizes = {}
for file, name in NAMES.items():
    im = Image.open(src_dir / file).convert("RGBA")
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * 1024 / im.height), 1024), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", "WEBP", quality=86, method=6)
    # Copia liviana para el riel 3D en celular
    if not name.endswith("-espalda"):
        small = im.resize((round(im.width * SMALL_H / im.height), SMALL_H), Image.LANCZOS)
        small.save(OUT / "sm" / f"{name}.webp", "WEBP", quality=82, method=6)
    sizes[f"/images/jerseys/{name}.webp"] = list(im.size)
    print(name, im.size)

# Medidas de cada foto: el riel del inicio las usa para ubicar las camisas sin esperar la descarga.
# Se combinan con las ya guardadas (otras corridas del script).
sizes_file = ROOT / "src/data/imageSizes.json"
saved = json.loads(sizes_file.read_text()) if sizes_file.exists() else {}
saved.update(sizes)
sizes_file.write_text(json.dumps(dict(sorted(saved.items())), indent=2) + "\n")
