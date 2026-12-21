"""Cut the mascot sheets (branding/mascot-sheets/*.jpg) into frames with see-through backgrounds.

Every figure is found on its own (labels are dropped), the white page around it is removed (flood fill from
the edges, so Coo's own cream body stays), and each frame is placed on one shared canvas with the ground
shadow at the same spot – so frames swap without jumping about. Writes public/mascot/frames/*.webp and
public/mascot/frames.json. Run: python3 -I scripts/cut-mascot.py
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SHEETS = [  # file, columns, frame names in reading order
  ('sheet1-poses.jpg', 4, 'idle hello waving welcome step walk halt point tracing counting reading thinking well-done clapping hooray yay'),
  ('sheet2-wave-point-jump-think.jpg', 6, 'idle prep lift high wave-out wave-in turn reach point hold relax return crouch launch ascend apex drop land prep2 clap bounce wonder think idea'),
  ('sheet3-walk-peek-draw-sleepy.jpg', 6, 'walk1 walk2 walk3 walk4 walk5 walk6 hide-eyes peeking peekaboo giggle lean-in wink take-crayon start-line drawing trace-done flourish proud scratch-head listening your-turn flutter yawn cozy-wave'),
  ('sheet4-walk-jump-wave.jpg', 6, 'walk1 walk2 walk3 walk4 walk5 walk6 walk7 walk8 walk9 walk10 walk11 walk12 crouch takeoff ascend apex descend land raise high left right left2 settle'),
  ('sheet5-run-fly-spin.jpg', 6, 'run1 run2 run3 run4 run5 run6 run7 run8 run9 run10 run11 run12 fly1 fly2 fly3 fly4 fly5 fly6 spin-prep spin-turn spin-finish leap ta-da bow'),
]
OUT = ROOT / 'public/mascot/frames'
HEIGHT = 300
LABEL_ROWS = (.2524, .488, .7236, .96)   # where the label lines sit, as a share of the sheet's height   # a standing Coo is about this tall in the output

def page_mask(a):
    """True where the pixel is the near-white page (not Coo's cream, which is warmer and sits inside the outline)."""
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (np.minimum(np.minimum(r, g), b) > 236) & ((np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)) < 12)

def cut(path, cols, names, sheet_no):
    names = names.split()
    im = np.asarray(Image.open(path).convert('RGB'))
    H, W = im.shape[:2]
    ink = ~page_mask(im)
    # blank the name labels: one line of text under each row of figures
    for f in LABEL_ROWS:
        y = int(f * H); ink[y - int(.018 * H): y + int(.02 * H)] = False
    blobs, n = ndimage.label(ndimage.binary_dilation(ink, iterations=14))
    figs = []
    for i, sl in enumerate(ndimage.find_objects(blobs), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h < H * 0.12: continue          # a label (short and wide) or a speck
        figs.append(sl)
    rows = len(names) // cols
    if len(figs) != len(names):
        sys.exit(f'{path.name}: found {len(figs)} figures, expected {len(names)}')
    figs.sort(key=lambda s: (round((s[0].start + s[0].stop) / 2 / (H / rows) - .5), (s[1].start + s[1].stop) / 2))
    out = []
    for name, sl in zip(names, figs):
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        crop = im[y0:y1, x0:x1]
        bg = page_mask(crop)
        # the page is whatever white touches the crop's edges
        lab, _ = ndimage.label(bg)
        edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        outside = np.isin(lab, list(edge))
        # page white trapped between the legs or under a wing: pure white (Coo's body is cream), bigger than
        # an eye's highlight
        pure = page_mask(crop) & (crop.min(axis=2) > 242) & ((crop[..., 0].astype(int) - crop[..., 2]) < 9)
        plab, pn = ndimage.label(pure & ~outside)
        if pn:
            area = ndimage.sum(np.ones_like(plab), plab, range(1, pn + 1))
            # only low down (between the legs and feet): his eyes are pure white too and must stay
            cy = ndimage.center_of_mass(np.ones_like(plab), plab, range(1, pn + 1))
            body = np.nonzero(~outside)[0]; top, bot = body.min(), body.max()
            # …or ringed by the red neckerchief (gaps between the tie's ends)
            red = (crop[..., 0] > 170) & (crop[..., 1].astype(int) < 150) & (crop[..., 2].astype(int) < 130)
            big = []
            for i, z in enumerate(area):
                if z > 160 and cy[i][0] > top + .68 * (bot - top): big.append(i + 1); continue
                if z < 25: continue
                pocket = plab == i + 1
                ring = ndimage.binary_dilation(pocket, iterations=4) & ~pocket
                if red[ring].mean() > .12: big.append(i + 1)
            outside |= ndimage.binary_dilation(np.isin(plab, big), iterations=1)
        inside = ~outside
        for f in LABEL_ROWS:
            y = int(f * H) - y0
            inside[max(0, y - int(.018 * H)): max(0, y + int(.02 * H))] = False
        # keep only Coo (and things touching him): drop anything not joined to the biggest piece
        lab2, n2 = ndimage.label(ndimage.binary_dilation(inside, iterations=6))
        if n2 > 1:
            sizes = ndimage.sum(inside, lab2, range(1, n2 + 1))
            keep = [i + 1 for i, z in enumerate(sizes) if z > sizes.max() * .02]
            inside &= np.isin(lab2, keep)
        # Smooth edges: near the cut, each pixel is part outline, part white page. Work out how much is
        # outline (alpha) and take the white back out of its colour, so there's no white halo or jaggies.
        band = ndimage.binary_dilation(inside, iterations=2) & ~ndimage.binary_erosion(inside, iterations=2)
        c = crop.astype(np.float32)
        a_band = np.clip((255 - c.min(axis=2)) / (255 - 70), 0, 1)
        alpha = inside.astype(np.float32)
        alpha[band] = a_band[band]
        safe = np.maximum(alpha, 1e-3)[..., None]
        rgb = np.where(band[..., None], np.clip((c - (1 - alpha[..., None]) * 255) / safe, 0, 255), c)
        crop = rgb.astype(np.uint8)
        # the ground shadow: a pale grey-blue ellipse under the feet. Make it a soft, darker, see-through
        # shadow, so whatever Coo stands on shows through it.
        ys_, xs_ = np.nonzero(alpha > .5); top2, bot2 = ys_.min(), ys_.max()
        yy = np.arange(alpha.shape[0])[:, None]
        cf = crop.astype(int)
        shade = (alpha > 0) & (yy > bot2 - .09 * (bot2 - top2)) & (cf[..., 2] >= cf[..., 0] - 4) & (cf.min(axis=2) > 175)
        shade = ndimage.binary_opening(shade, iterations=1)
        if shade.any():
            soft = ndimage.gaussian_filter(shade.astype(np.float32), 2.5)
            crop = np.where(shade[..., None], np.array([46, 42, 58], np.uint8), crop)
            alpha = np.where(shade | ((alpha < .99) & (soft > .05) & (yy > bot2 - .09 * (bot2 - top2))), np.minimum(soft * 1.3, 1) * .5, alpha)
        rgba = np.dstack([crop, (alpha * 255).round().astype(np.uint8)])
        ys, xs = np.nonzero(alpha > .5)
        bottom = ys.max()
        base = xs[ys >= bottom - 14]
        out.append({'name': f's{sheet_no}-{name}', 'img': rgba, 'ax': float(base.mean()), 'ay': float(bottom)})
    return out

def main():
    frames = []
    for i, (f, cols, names) in enumerate(SHEETS, 1):
        frames += cut(ROOT / 'branding/mascot-sheets' / f, cols, names, i)
    # one canvas for all: room left/right/up of the anchor for the widest frame
    left = max(f['ax'] for f in frames); right = max(f['img'].shape[1] - f['ax'] for f in frames)
    up = max(f['ay'] for f in frames); down = max(f['img'].shape[0] - f['ay'] for f in frames)
    stand = np.median([f['ay'] for f in frames])
    k = HEIGHT / stand
    cw, ch = int((left + right) * k) + 4, int((up + down) * k) + 4
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.webp'): old.unlink()
    for f in frames:
        im = Image.fromarray(f['img'], 'RGBA')
        im = im.convert('RGBa').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert('RGBA')
        canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
        canvas.paste(im, (round((left - f['ax']) * k) + 2, round((up - f['ay']) * k) + 2), im)
        canvas.save(OUT / f"{f['name']}.webp", 'WEBP', quality=86, method=6)
    meta = {'width': cw, 'height': ch, 'groundY': round(up * k) + 2, 'frames': [f['name'] for f in frames]}
    (OUT.parent / 'frames.json').write_text(json.dumps(meta, indent=1))
    print(f'{len(frames)} frames, canvas {cw}x{ch}')

main()
