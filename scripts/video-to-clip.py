"""Turn a Gemini video of Coo on flat green (branding/coo-clips/<name>.mp4) into a see-through clip for the app.

Every frame: the green is keyed out with soft edges and no green fringe. Coo is scaled to the same size as his
cut-out poses and placed so his feet stand on the same spot, so clips and poses blend into each other.
Writes public/mascot/clips/<name>.webm (VP9 with transparency) and updates public/mascot/clips.json.

Run:  python3 -I scripts/video-to-clip.py idle [--loop] [--fps 24] [--start 0] [--end 10]
(24 a second keeps every in-between movement; phones play it without dropping frames.)
"""
import json, subprocess, sys, tempfile, argparse
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/mascot/clips'
BODY = 288                 # a standing Coo's height (head top to feet) in the pose frames, px
W, H, FOOT_X, GROUND = 520, 480, 260, 440   # clip canvas: room to jump and to spread his wings

def key(rgb):
    """Alpha from how green a pixel is; then take the green spill out of the edges."""
    f = rgb.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    dom = g - np.maximum(r, b)                       # page green ≈ 75, Coo's colours ≤ 0
    alpha = np.clip((55 - dom) / (55 - 18), 0, 1)
    g2 = np.where(dom > 0, np.maximum(r, b) + np.minimum(dom, 0), g)   # despill
    out = np.dstack([r, np.minimum(g, g2), b]).clip(0, 255).astype(np.uint8)
    return out, alpha

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('name'); ap.add_argument('--loop', action='store_true'); ap.add_argument('--fps', type=int, default=24)
    ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float, default=None)
    ap.add_argument('--src', default=None)
    ap.add_argument('--speed', type=float, default=1.4, help='how fast the app plays it: 1.4 for normal Gemini clips, 2 for ones made at half speed')
    a = ap.parse_args()
    src = Path(a.src) if a.src else ROOT / 'branding/coo-clips' / f'{a.name}.mp4'
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        cut = ['-ss', str(a.start)] + (['-to', str(a.end)] if a.end else [])
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *cut, '-i', str(src), '-vf', f'fps={a.fps}', '-an', str(tmp / 'in%04d.png')], check=True)
        files = sorted(tmp.glob('in*.png'))
        # where Coo stands, and how tall he is, from the first frame (clips start on the neutral pose)
        first = np.asarray(Image.open(files[0]).convert('RGB'))
        _, al = key(first)
        ys, xs = np.nonzero(al > .5)
        top, feet = ys.min(), ys.max()
        foot_x = xs[ys >= feet - 8].mean()
        k = BODY / (feet - top)
        frames = []
        for i, fp in enumerate(files):
            rgb, al = key(np.asarray(Image.open(fp).convert('RGB')))
            im = Image.fromarray(np.dstack([rgb, (al * 255).astype(np.uint8)]), 'RGBA')
            im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
            canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            canvas.paste(im, (round(FOOT_X - foot_x * k), round(GROUND - feet * k)), im)
            frames.append(canvas)
        # crop to the space Coo actually uses in this clip (less to decode on the phone), on even pixels
        box = None
        for c in frames:
            bb = c.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
            if bb: box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
        x0, y0 = max(0, box[0] - 4) // 2 * 2, max(0, box[1] - 4) // 2 * 2
        x1, y1 = min(W, box[2] + 5) // 2 * 2, min(H, box[3] + 5) // 2 * 2
        for i, c in enumerate(frames):
            c = c.crop((x0, y0, x1, y1)); c.save(tmp / f'out{i:04d}.png')
            if i == 0: c.save(OUT / f'{a.name}.webp', 'WEBP', quality=88)   # poster: the first frame
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', str(a.fps), '-i', str(tmp / 'out%04d.png'),
                        '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '34', '-row-mt', '1', '-auto-alt-ref', '0',
                        str(OUT / f'{a.name}.webm')], check=True)
    man = OUT.parent / 'clips.json'
    m = json.loads(man.read_text()) if man.exists() else {}
    m['canvas'] = {'width': W, 'height': H, 'footX': FOOT_X, 'groundY': GROUND, 'body': BODY}
    m.setdefault('clips', {})[a.name] = {'file': f'{a.name}.webm', 'poster': f'{a.name}.webp', 'frames': len(files), 'fps': a.fps, 'loop': a.loop, 'speed': a.speed, 'box': [x0, y0, x1 - x0, y1 - y0]}
    man.write_text(json.dumps(m, indent=1))
    size = (OUT / f'{a.name}.webm').stat().st_size
    print(f'{a.name}: {len(files)} frames, {size // 1024} KB, scale {k:.2f}')

main()
