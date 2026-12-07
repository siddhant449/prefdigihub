"""House grade for stock photos, baked in at export so no runtime filters are needed.

Usage: python3 -I scripts/grade-photo.py <in> <out.webp> [--long 1600] [--quality 80]
Resize to the long side, saturation x0.85, a slight cool shift, contrast x1.05, WebP.
"""
import argparse
from PIL import Image, ImageEnhance

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--long", type=int, default=1600)
ap.add_argument("--quality", type=int, default=80)
a = ap.parse_args()

im = Image.open(a.src).convert("RGB")
s = a.long / max(im.size)
if s < 1:
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im = ImageEnhance.Color(im).enhance(0.85)
r, g, b = im.split()
r = r.point(lambda v: max(0, v - 3))
b = b.point(lambda v: min(255, v + 4))
im = Image.merge("RGB", (r, g, b))
im = ImageEnhance.Contrast(im).enhance(1.05)
im.save(a.out, "WEBP", quality=a.quality, method=6)
print(a.out, im.size)
