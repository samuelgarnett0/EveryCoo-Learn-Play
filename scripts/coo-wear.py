#!/usr/bin/env python3
"""Make Coo's wardrobe pieces look worn, not stuck on.

  python3 -I scripts/coo-wear.py CUTDIR      (CUTDIR holds coo-*.webp from scripts/cut-stickers.py)

- Takes off the white sticker border, so a hat sits on his head rather than floating as a sticker.
- Shoes: Gemini draws the inside of each shoe. The opening is filled with Coo's own leg orange, so it
  reads as his leg going down into it. Seeds are points inside each opening (in the cut picture).
Writes public/art/coo/.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
LEG = np.array([239, 174, 112], float)        # Coo's leg orange, from branding/coo-standing-hires.png
SEEDS = {'trainers': [(58, 47)], 'wellies': [(67, 32)], 'boots': [(81, 32)], 'ballet': [(61, 35), (61, 151), (50, 130)], 'skates': [(81, 23)]}

def fill_opening(a, seeds):
    mask = np.zeros(a.shape[:2], bool)
    for x, y in seeds:
        near = (np.abs(a[..., :3] - a[y, x, :3]).max(2) < 38) & (a[..., 3] > 200)
        lab, _ = ndi.label(near); mask |= lab == lab[y, x]
    mask = ndi.binary_closing(mask, iterations=2) & (a[..., 3] > 200)
    lum = a[..., :3].mean(2); k = np.clip(lum / np.median(lum[mask]), .75, 1.15)[..., None]
    a[..., :3] = np.where(mask[..., None], np.clip(LEG * k, 0, 255), a[..., :3])

def cut_helmet(a):
    """The helmet is drawn with its inside showing under the front rim. Cut it away below the rim line, so
    only the shell is left and his head shows through where his face is (the side flaps stay)."""
    h, w = a.shape[:2]
    lum = a[..., :3].mean(2); dark = (lum < 80) & (a[..., 3] > 200)
    band = (a[..., 0] > 140) & (a[..., 0] < 190) & (a[..., 1] < 100)          # the darker red inside
    y0 = int(h * .45)
    for x in range(w):
        col = np.nonzero(dark[y0:, x])[0]
        if not len(col): continue
        y = y0 + col[0]
        run = y
        while run < h and dark[run, x]: run += 1                          # keep the whole rim line
        if band[run:min(h, run + int(h * .2)), x].mean() > .3:              # inside showing below it: cut
            a[run:, x, 3] = 0
    keep = ndi.binary_opening(a[y0:, :, 3] > 40, np.ones((1, 4), bool))   # no hair-thin slivers left at the cut
    a[y0:, :, 3] = np.where(keep, a[y0:, :, 3], 0)

def strip_border(a):
    white = (a[..., :3].min(2) > 200) | (a[..., 3] < 128)
    lab, _ = ndi.label(white)
    outside = np.isin(lab, np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    outside &= white
    alpha = np.where(outside, 0, a[..., 3])
    soft = ndi.gaussian_filter(alpha.astype(float), .7)                # smooth the new edge a little
    a[..., 3] = np.where(alpha > 0, soft, 0)
    a[a[..., 3] < 40, 3] = 0                                            # no faint specks left from the border
    ys, xs = np.nonzero(a[..., 3] > 8)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

out = ROOT / 'public/art/coo'; out.mkdir(exist_ok=True)
for f in sorted(Path(sys.argv[1]).glob('coo-*.webp')):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float)
    item = f.stem.split('-', 2)[2]
    if f.stem.startswith('coo-feet-') and item in SEEDS: fill_opening(a, SEEDS[item])
    a = strip_border(a)
    if f.stem == 'coo-hat-helmet':
        cut_helmet(a); ys, xs = np.nonzero(a[..., 3] > 8); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(a.astype(np.uint8)).save(out / f.name, quality=90); print(f.name, a.shape[1], 'x', a.shape[0])
