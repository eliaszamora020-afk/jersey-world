"""
Copias PNG de las camisas para las imágenes de vista previa (Open Graph).
El generador de Next (next/og) no lee WebP. Uso: python3 scripts/build-og-assets.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/jerseys"
OUT = ROOT / "assets/og"
HEIGHT = 540

OUT.mkdir(parents=True, exist_ok=True)
for src in sorted(SRC.glob("*.webp")):
    if src.stem.endswith("-espalda"):
        continue
    im = Image.open(src).convert("RGBA")
    im = im.resize((round(im.width * HEIGHT / im.height), HEIGHT), Image.LANCZOS)
    im.save(OUT / f"{src.stem}.png", optimize=True)
    print(src.stem)
