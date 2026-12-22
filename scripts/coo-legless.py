#!/usr/bin/env python3
"""Coo without his legs, for when he wears shoes.

  python3 -I scripts/coo-legless.py [--only POSE]

His orange legs and feet are taken off every pose (public/mascot/frames -> frames-shod) and every frame of
his clips (clips/X.webm -> clips/X-shod.webm), and the bottom of his body is outlined again where they were,
so it's a closed, drawn edge. The app then puts the shoes BEHIND his body, so they look like part of him.
Legs are found as the orange shapes at his feet anchors (anchors.json), so his orange beak is left alone.
"""
import sys, json, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
M = ROOT / 'public/mascot'
anchors = json.loads((M / 'anchors.json').read_text())

def legless(img, an):
    full = np.asarray(img.convert('RGBA')).astype(float)
    feet = [an[k] for k in ('l', 'r') if an and an.get(k)]
    if not feet or not an.get('s'): return img
    # work only on a box round his feet (much faster); anchors move into the box's own coordinates
    s0 = an['s']; H, W = full.shape[:2]
    fx = [p[0] for p in feet]; fy = [p[1] for p in feet]
    y0 = max(0, int(min(fy) - s0 * 0.75)); x0 = max(0, int(min(fx) - s0 * 0.7)); x1 = min(W, int(max(fx) + s0 * 0.7))
    a = full[y0:, x0:x1].copy()
    an = {**an, 'feet': [[p[0] - x0, p[1] - y0] for p in feet]}
    res = _legless(a, an)
    if res is None: return img
    full = full.copy(); full[y0:, x0:x1] = res
    return Image.fromarray(full.clip(0, 255).astype(np.uint8))

def _legless(a, an):
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    s = an['s']
    orange = (r > 150) & (r - b > 60) & (g > 90) & (g < r - 25) & (al > 60)
    lab, n = ndi.label(orange)
    leg = np.zeros(orange.shape, bool)
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    for p in an['feet']:
        near = (np.hypot(xx - p[0], yy - p[1]) < s * 0.16)
        for k in np.unique(lab[near & orange]):
            if k: leg |= lab == k
    if not leg.any(): return None
    lum = (r + g + b) / 3
    t = max(2, round(s * 0.025))                                    # outline thickness at this size
    zone = ndi.binary_dilation(leg, iterations=t + 2)
    pale = (lum > 175) & (al > 200) & ~orange                       # his cream tummy (and blue wings)
    blue = (b > r + 10) & (al > 200)
    kill = (zone & ~pale & ~blue) | leg
    # nothing of the leg is left hanging below: drop opaque bits not joined to his body
    O = (al > 40) & ~kill
    lab2, n2 = ndi.label(O)
    if n2 > 1:
        sizes = ndi.sum(O, lab2, range(1, n2 + 1)); O &= lab2 == (np.argmax(sizes) + 1)
    # round off the new bottom: close the notches the legs leave, then fill new bits with tummy colour
    near = ndi.binary_dilation(kill, iterations=4 * t)
    disk = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
    Os = ndi.binary_opening(ndi.binary_closing(O, disk(4 * t)), disk(2 * t))
    Os = np.where(near, Os, O)
    lab3, n3 = ndi.label(Os)
    if n3 > 1:
        sizes = ndi.sum(Os, lab3, range(1, n3 + 1)); Os &= lab3 == (np.argmax(sizes) + 1)
    out = a.copy()
    src = pale & O
    if src.any():
        _, (iy, ix) = ndi.distance_transform_edt(~src, return_indices=True)
        new = Os & ~O | (Os & near & ~pale & ~blue)
        out[new, :3] = a[iy[new], ix[new], :3]; out[new, 3] = 255
    # redraw his outline along the new bottom edge, a little soft at the outside
    band = Os & ~ndi.binary_erosion(Os, disk(t)) & near
    dark = (lum < 90) & (al > 200)
    ink = np.median(a[dark][:, :3], axis=0) if dark.sum() > 20 else np.array([70, 52, 46.])
    out[band, :3] = ink
    soft = ndi.gaussian_filter(Os.astype(float), 0.6) * 255
    out[..., 3] = np.where(Os, np.where(near, np.minimum(255, soft * 1.6), al), 0)
    return out

only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
dst = M / 'frames-shod'; dst.mkdir(exist_ok=True)
for f in sorted((M / 'frames').glob('*.webp')):
    if only and f.stem != only: continue
    legless(Image.open(f), anchors['frames'].get(f.stem)).save(dst / f.name, lossless=False, quality=90, method=6)
print('poses done')
if only: sys.exit()

clips = json.loads((M / 'clips.json').read_text())
for name, c in clips['clips'].items():
    seq = anchors.get('clips', {}).get(name) or []
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', str(M / 'clips' / c['file']), f'{tmp}/f%04d.png'], check=True)
        fs = sorted(Path(tmp).glob('f*.png'))
        for i, f in enumerate(fs):
            legless(Image.open(f), seq[i % len(seq)] if seq else None).save(f)
        stem = Path(c['file']).stem
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(c.get('fps', 24)), '-i', f'{tmp}/f%04d.png', '-c:v', 'libvpx-vp9',
                        '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '34', '-row-mt', '1', str(M / 'clips' / f'{stem}-shod.webm')], check=True)
        if c.get('poster'): Image.open(fs[0]).save(M / 'clips' / f'{Path(c["poster"]).stem}-shod.webp', quality=88)
    print(name, len(fs), 'frames')
