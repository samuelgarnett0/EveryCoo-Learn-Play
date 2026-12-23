#!/usr/bin/env python3
"""Cut pieces drawn on a flat green screen (#00FF00) into transparent WebPs, one per piece, in reading order.

  python3 -I scripts/cut-green.py SHEET.jpg OUTDIR name1,name2,...

Green is keyed out by how much greener a pixel is than its red and blue (so glass lenses drawn over green turn
see-through, as they should), the green fringe on edges is removed, and each piece is trimmed to its own box.
Pieces are found as separate blobs; small bits near a bigger one (a tassel's knob) join it.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

sheet, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
a = np.asarray(Image.open(sheet).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
greenness = g - np.maximum(r, b)                       # ~255 on the screen, <= 0 on the drawing
alpha = np.clip(1 - (greenness - 25) / 120, 0, 1)      # soft edge between 25 and 145
# despill: wherever green leads, pull it back to the larger of red/blue
g2 = np.where(g > np.maximum(r, b), np.maximum(r, b), g)
rgb = np.stack([r, g2, b], -1)
solid = alpha > .5
lab, n = ndi.label(ndi.binary_dilation(solid, iterations=int(a.shape[1] * .012)))
sizes = ndi.sum(solid, lab, range(1, n + 1))
keep = [i + 1 for i in np.argsort(sizes)[::-1][:len(names)]]
boxes = []
for k in keep:
    ys, xs = np.nonzero(lab == k); boxes.append((ys.min(), xs.min(), ys.max(), xs.max(), k))
H = a.shape[0]; row = H / 3
boxes.sort(key=lambda bx: (int(((bx[0] + bx[2]) / 2) // row), (bx[1] + bx[3]) / 2))
os.makedirs(out, exist_ok=True)
for (y0, x0, y1, x1, k), nm in zip(boxes, names):
    m = (lab[y0:y1 + 1, x0:x1 + 1] == k)
    al = alpha[y0:y1 + 1, x0:x1 + 1] * m
    px = np.dstack([rgb[y0:y1 + 1, x0:x1 + 1], al * 255]).clip(0, 255).astype(np.uint8)
    ys, xs = np.nonzero(px[..., 3] > 8); px = px[ys.min():ys.max() + 1, xs.min():xs.max() + 1]   # no empty border
    Image.fromarray(px, 'RGBA').save(os.path.join(out, nm + '.webp'), quality=92)
    print(nm, x1 - x0 + 1, 'x', y1 - y0 + 1)
