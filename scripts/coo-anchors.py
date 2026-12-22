#!/usr/bin/env python3
"""Find where Coo's eyes, head top, neck and feet are in every pose and every clip frame, so his outfit can be
pinned to him as he moves (src/ui/Mascot.jsx, CooWear). Writes public/mascot/anchors.json.

  python3 -I scripts/coo-anchors.py [--check DIR]   (--check draws the points on each pose, for a look)

Found from colour, nothing hand-placed:
  beak   the orange patch in the top part of him
  head   the cream part of him above the scarf (wings left out): its middle gives the tilt, its area the size
  eyes   just above the beak, along the head's tilt
  neck   the top edge of the red scarf, under the beak
  feet   the orange patches along the bottom, left and right
A part that can't be seen (eyes behind wings, feet off the ground) is left out, and the app hides what goes there.

Each entry: e = [x, y] between the eyes, a = head tilt (degrees), s = head size, t = head top, hide = eyes covered,
n = neck, l / r = left / right foot, all in that picture's pixels.
"""
import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
M = ROOT / 'public/mascot'

def hsv(rgb):
    f = rgb.astype(np.float32) / 255
    mx, mn = f.max(-1), f.min(-1)
    d = mx - mn + 1e-6
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-6), mx

def blobs(mask, min_area):
    lab, n = ndi.label(mask)
    out = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        m = lab[sl] == i
        area = int(m.sum())
        if area < min_area: continue
        ys, xs = np.nonzero(m)
        hgt, wid = m.shape
        out.append({'area': area, 'cx': xs.mean() + sl[1].start, 'cy': ys.mean() + sl[0].start, 'fill': area / (hgt * wid),
                    'w': wid, 'h': hgt, 'x0': sl[1].start, 'y0': sl[0].start, 'x1': sl[1].stop, 'y1': sl[0].stop})
    return out

def find(rgba):
    a = rgba[..., 3] > 128
    if a.sum() < 500: return None
    rgb = rgba[..., :3]
    h, s, v = hsv(rgb)
    ys, xs = np.nonzero(a)
    top, bot = ys.min(), ys.max()
    tall = bot - top
    out = {}
    orange = a & (h > 18) & (h < 45) & (s > 0.4) & (v > 0.6)
    red = a & ((h < 18) | (h > 345)) & (s > 0.35) & (v > 0.45)
    blue = a & (h > 180) & (h < 260) & (s > 0.12)            # wings
    # beak: the biggest orange patch in the top 60%
    bm = orange.copy(); bm[int(top + tall * 0.6):] = False
    bk = sorted(blobs(bm, 20), key=lambda b: -b['area'])
    beak = bk[0] if bk else None
    # neck: the top middle of the scarf
    rm = red.copy()
    if beak is not None: rm[: int(beak['cy'])] = False
    sc = sorted(blobs(rm, int(tall * 0.5)), key=lambda b: -b['area'])
    if sc:
        b = sc[0]
        col = np.nonzero(rm[:, int(b['cx'])])[0]
        col = col[(col >= b['y0']) & (col < b['y1'])]
        out['n'] = [round(b['cx'], 1), int(col.min()) if len(col) else b['y0']]
    # head: him above the scarf, without wings; its middle, its tilt (neck to middle) and its size
    if 'n' in out and beak is not None:
        nx, ny = out['n']
        head = a & ~blue
        head[int(ny):] = False
        lab, _ = ndi.label(head)
        k = lab[int(min(beak['cy'], ny - 1)), int(beak['cx'])] or (np.bincount(lab[lab > 0]).argmax() if (lab > 0).any() else 0)
        hm = lab == k if k else head
        hy, hx = np.nonzero(hm)
        if len(hy) > 50:
            cx, cy = hx.mean(), hy.mean()
            ang = float(np.degrees(np.arctan2(cx - nx, ny - cy)))       # 0 = upright, + = leaning right
            ang = max(-22, min(22, ang * 0.55))   # a turned head moves the middle too: count only part of it as tilt
            ux, uy = np.sin(np.radians(ang)), -np.cos(np.radians(ang))
            proj = (hx - nx) * ux + (hy - ny) * uy
            far = proj.max() * 0.97                                       # top of the head (just under the tuft)
            tx, ty = nx + ux * far, ny + uy * far
            size = float(np.sqrt(len(hy)))
            # eyes sit just above the beak, along the head's up line
            bx = beak['cx'] * 0.65 + cx * 0.35   # in a three-quarter view the eyes sit between the beak and the middle
            ex, ey = bx + ux * size * 0.16, beak['cy'] + uy * size * 0.16
            out.update(e=[round(ex, 1), round(ey, 1)], a=round(ang, 1), s=round(size, 1), t=[round(tx, 1), round(ty, 1)])
    # eyes covered (a wing over the face): no glasses then
    if 'e' in out:
        ex, ey = out['e']; r = max(3, int(out['s'] * 0.09)); off = out['s'] * 0.2
        cover = []
        for dx in (-off, off):   # each eye
            win = blue[max(0, int(ey - r)): int(ey + r), max(0, int(ex + dx - r)): int(ex + dx + r)]
            cover.append(win.mean() if win.size else 0)
        if max(cover) > 0.3: out['hide'] = 1
    # feet: orange near the bottom
    fm = orange.copy(); fm[: int(top + tall * 0.8)] = False
    ft = sorted(blobs(fm, 15), key=lambda b: -b['area'])[:2]
    ft = [b for b in ft if b['area'] > (ft[0]['area'] * 0.3 if ft else 0)]
    if len(ft) == 2:
        l, r = sorted(ft, key=lambda b: b['cx'])
        out['l'] = [round(l['cx'], 1), l['y1']]; out['r'] = [round(r['cx'], 1), r['y1']]
    elif len(ft) == 1:
        out['l'] = [round(ft[0]['cx'], 1), ft[0]['y1']]
    return out

def check(img, an, path):
    im = img.convert('RGBA'); bg = Image.new('RGBA', im.size, (60, 64, 80, 255)); bg.alpha_composite(im)
    d = ImageDraw.Draw(bg)
    def dot(p, c, r=4): d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=c)
    if an:
        if 'e' in an:
            dx = np.cos(np.radians(an['a'])) * an['s'] * 0.3; dy = np.sin(np.radians(an['a'])) * an['s'] * 0.3
            d.line([an['e'][0] - dx, an['e'][1] - dy, an['e'][0] + dx, an['e'][1] + dy], fill=(255, 0, 0) if an.get('hide') else (0, 255, 255), width=3)
            d.line([an['n'][0], an['n'][1], an['t'][0], an['t'][1]], fill=(255, 0, 255), width=1)
        for k, c in (('t', (255, 0, 255)), ('n', (255, 255, 0)), ('l', (0, 255, 0)), ('r', (0, 160, 255)), ('b', (255, 128, 0))):
            if k in an: dot(an[k], c)
    bg.save(path)

def main():
    chk = Path(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
    if chk: chk.mkdir(parents=True, exist_ok=True)
    frames = json.loads((M / 'frames.json').read_text())['frames']
    out = {'frames': {}, 'clips': {}}
    for f in frames:
        img = Image.open(M / 'frames' / f'{f}.webp').convert('RGBA')
        an = find(np.asarray(img))
        out['frames'][f] = an
        if chk: check(img, an, chk / f'{f}.png')
    clips = json.loads((M / 'clips.json').read_text())['clips']
    for name, c in clips.items():
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', str(M / 'clips' / c['file']), f'{tmp}/%05d.png'], check=True)
            pngs = sorted(Path(tmp).glob('*.png'))
            seq = []
            for i, p in enumerate(pngs):
                img = Image.open(p).convert('RGBA')
                an = find(np.asarray(img))
                seq.append(an)
                if chk and i % 40 == 0: check(img, an, chk / f'clip-{name}-{i:04d}.png')
            out['clips'][name] = seq
    (M / 'anchors.json').write_text(json.dumps(out, separators=(',', ':')))
    n = sum(1 for v in out['frames'].values() if v and 'e' in v)
    print(f'{n}/{len(frames)} poses with the head found; clips: ' + ', '.join(f'{k} {sum(1 for v in s if v and "e" in v)}/{len(s)}' for k, s in out['clips'].items()))

if __name__ == '__main__':
    main()
