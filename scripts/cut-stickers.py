#!/usr/bin/env python3
"""Cut a Gemini sticker sheet (stickers on flat grey) into one transparent WebP per sticker.

  python3 scripts/cut-stickers.py SHEET.jpg OUTDIR name1,name2,... [--size 512]

Stickers are found, not assumed to sit in a grid: the grey behind them is flood-filled in from the edges
(so grey inside a sticker, like an elephant, is kept: the white sticker border closes it off). Pieces of one
sticker that don't touch (a kite's tail bows) are grouped together. They are numbered top row first, left to
right, and named in that order. Prints name -> file for art.json.
"""
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

def cut(sheet, outdir, names, size=512):
    im = Image.open(sheet).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    near = np.abs(a - bg).max(axis=2) < 26                 # grey enough to be background
    lab, _ = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    back = np.isin(lab, list(border))
    fg = ~back
    fg = ndi.binary_opening(fg, iterations=2)              # drop JPEG specks
    groups, n = ndi.label(ndi.binary_dilation(fg, iterations=int(w * 0.012)))
    sizes = ndi.sum(fg, groups, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sizes)[::-1][:len(names)]]
    boxes = []
    for g in keep:
        ys, xs = np.where((groups == g) & fg)
        boxes.append((g, ys.min(), ys.max(), xs.min(), xs.max()))
    # rows: sort by centre y, split where the gap is big; then left to right
    boxes.sort(key=lambda b: (b[1] + b[2]) / 2)
    rows, row = [], [boxes[0]]
    for b in boxes[1:]:
        if (b[1] + b[2]) / 2 - (row[-1][1] + row[-1][2]) / 2 > h * 0.15: rows.append(row); row = [b]
        else: row.append(b)
    rows.append(row)
    ordered = [b for r in rows for b in sorted(r, key=lambda b: b[3])]
    if len(ordered) != len(names): sys.exit(f'{sheet}: found {len(ordered)} stickers, expected {len(names)}')
    os.makedirs(outdir, exist_ok=True)
    out = {}
    alpha_all = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    for name, (g, y0, y1, x0, x1) in zip(names, ordered):
        m = (groups == g) & fg
        al = np.minimum(np.asarray(alpha_all), m * 255 + ndi.binary_dilation(m, iterations=2) * 255).astype(np.uint8)
        p = 4
        y0, y1, x0, x1 = max(0, y0 - p), min(h, y1 + p + 1), max(0, x0 - p), min(w, x1 + p + 1)
        rgba = im.crop((x0, y0, x1, y1)).convert('RGBA')
        rgba.putalpha(Image.fromarray(al[y0:y1, x0:x1]))
        rgba.thumbnail((size, size), Image.LANCZOS)
        fn = f'{name.replace(" ", "-")}.webp'
        rgba.save(os.path.join(outdir, fn), 'WEBP', quality=88, method=6)
        out[name] = fn
    return out

if __name__ == '__main__':
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    size = int(sys.argv[sys.argv.index('--size') + 1]) if '--size' in sys.argv else 512
    if '--size' in sys.argv: args.remove(str(size))
    print(json.dumps(cut(args[0], args[1], args[2].split(','), size), indent=1))
