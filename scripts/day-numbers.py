#!/usr/bin/env python3
"""Daytime copies of the counting book's painted numbers (public/stories/count-stars-play/n*.webp) for the
Counting game: the night-time glow and sparkles are taken off, leaving just the number. Writes public/art/numbers/."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'public/stories/count-stars-play', ROOT / 'public/art/numbers'
OUT.mkdir(parents=True, exist_ok=True)
for k in range(1, 11):
    for on in ('-on', ''):
        im = Image.open(SRC / f'n{k}{on}.webp').convert('RGBA')
        a = np.asarray(im).astype(np.float32)
        al = a[..., 3]
        solid = al > 200                                    # the number itself, not its soft glow
        lab, n = ndi.label(solid)
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.2])   # digits stay, sparkles go
        keep = ndi.binary_dilation(ndi.binary_fill_holes(keep), iterations=1)
        soft = np.asarray(Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)
        a[..., 3] = np.minimum(al, soft)
        out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
        out.crop(out.getbbox()).save(OUT / f'n{k}{on}.webp', 'WEBP', quality=90)
