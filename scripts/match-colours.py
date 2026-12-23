#!/usr/bin/env python3
"""Shift the colours of Coo's rig pieces to match his original drawing exactly.

  python3 -I scripts/match-colours.py

For each colour family (line work, cream, blue, orange, red, pink) the typical colour in the pieces is moved to
the typical colour in branding/coo-standing-hires.png, and every pixel moves by a blend of those shifts,
weighted by how close it is to each family, so shading and edges keep their look. Wardrobe pieces are left alone.
"""
import glob
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
def classes(px):
    r, g, b = px[:, 0], px[:, 1], px[:, 2]
    return {'line': (r < 110) & (g < 95) & (b < 95) & (r > 40), 'cream': (r > 225) & (g > 212) & (b > 185) & (r - b < 55),
            'blue': (b > r + 15) & (b > 140), 'orange': (r > 215) & (g > 130) & (g < 200) & (b < 140),
            'red': (r > 180) & (g < 130) & (b < 110) & (r - g > 70), 'pink': (r > 225) & (g > 170) & (g < 205) & (b > 150) & (b < 195)}
a = np.asarray(Image.open(ROOT / 'branding/coo-standing-hires.png').convert('RGB')).astype(float)
mask = np.abs(a - a[5, 5]).sum(2) > 40
ref = {k: np.median(a[mask][v], 0) for k, v in classes(a[mask]).items()}
files = [f for f in glob.glob(str(ROOT / 'public/mascot/rig/*.webp')) if not Path(f).name.startswith(('hat-', 'face-', 'neck-', 'feet-'))]
px = np.concatenate([np.asarray(Image.open(f).convert('RGBA')).astype(float).reshape(-1, 4) for f in files])
px = px[px[:, 3] > 250][:, :3]
ours = {k: np.median(px[v], 0) for k, v in classes(px).items() if v.sum() > 100}
keys = list(ours); C = np.array([ours[k] for k in keys]); D = np.array([ref[k] - ours[k] for k in keys])
print({k: (ours[k].astype(int).tolist(), ref[k].astype(int).tolist()) for k in keys})
for f in files:
    im = np.asarray(Image.open(f).convert('RGBA')).astype(float); rgb = im[..., :3].reshape(-1, 3)
    d2 = ((rgb[:, None, :] - C[None]) ** 2).sum(2); w = np.exp(-d2 / (2 * 45 ** 2)); w /= w.sum(1, keepdims=True) + 1e-6
    rgb = rgb + w @ D
    im[..., :3] = rgb.reshape(im.shape[:2] + (3,))
    Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(f, quality=92)
print('matched', len(files), 'pieces')
