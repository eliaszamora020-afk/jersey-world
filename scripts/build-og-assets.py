"""
Copias PNG de las camisas y gorras para las imágenes de vista previa (Open Graph).
El generador de Next (next/og) no lee WebP. Uso: python3 scripts/build-og-assets.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/og"
HEIGHT = 540  # camisas: alto fijo
WIDTH = 560  # gorras (son apaisadas): ancho fijo

OUT.mkdir(parents=True, exist_ok=True)
for folder, fit in (("jerseys", "height"), ("gorras", "width")):
    for src in sorted((ROOT / "public/images" / folder).glob("*.webp")):
        if src.stem.endswith("-espalda"):
            continue
        im = Image.open(src).convert("RGBA")
        if fit == "height":
            im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
        else:
            im = im.crop(im.getbbox())  # las gorras traen lienzo con aire alrededor
            im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        im.save(OUT / f"{src.stem}.png", optimize=True)
        print(src.stem)
