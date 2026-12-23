#!/usr/bin/env python3
"""Pack the Blender renders into the 3D build (android/app/src/toy/assets/public), at the same paths the app's
drawn pictures use, so they replace them in that build only.

  python3 branding/blender/assemble.py RENDERS   (RENDERS holds poses/, poses-shod/, icons/, bg-day.png, bg-night.png)
"""
import sys, json, re
from pathlib import Path
from PIL import Image
import numpy as np

def clean_shadow(a):
    """The floor that catches a toy's shadow also leaves a faint grey square: keep only the real shadow under it."""
    a = a.astype(float).copy(); h, w = a.shape[:2]
    shadow = a[..., :3].max(2) < 40                                   # shadow-only pixels are black with some alpha
    yy, xx = np.mgrid[:h, :w]; edge = np.clip(np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / (w * .12), 0, 1)
    a[..., 3] = np.where(shadow, np.clip((a[..., 3] - 40) * 1.6, 0, 255) * edge, a[..., 3])
    return a.clip(0, 255).astype(np.uint8)

src = Path(sys.argv[1]); root = Path(__file__).resolve().parents[2]
out = root / 'android/app/src/toy/assets/public'
frames = json.loads((root / 'public/mascot/frames.json').read_text())['frames']
done = {p.stem for p in (src / 'poses').glob('*.png')}
# poses that weren't rendered borrow the nearest one that was
SUB = [(r'^s[345]-(walk|run)\d+$', ['s1-step', 's1-walk']), (r'^s2-(prep|lift)$', 's1-hello'), (r'^s2-wave-(out|in)$', 's1-waving'),
       (r'^s2-(turn|reach|point|hold)$', 's1-point'), (r'^s2-(relax|return|prep2)$', 's1-idle'), (r'^s2-think$', 's1-thinking'),
       (r'^s2-(crouch|launch|drop|land)$', 's4-crouch'), (r'^s2-(ascend|apex)$', 's4-apex'), (r'^s2-clap$', 's1-clapping'),
       (r'^s3-peeking$', 's3-peekaboo'), (r'^s3-lean-in$', 's3-listening'), (r'^s3-flutter$', 's1-yay'),
       (r'^s4-(takeoff|ascend|descend)$', 's4-apex'), (r'^s4-(land|settle)$', 's4-crouch'), (r'^s4-(raise|high)$', 's2-high'),
       (r'^s4-(left|right|left2)$', 's1-waving'), (r'^s5-fly\d+$', 's1-hooray'), (r'^s5-spin', 's5-ta-da'), (r'^s5-leap$', 's4-apex'),
       (r'^s1-halt$', 's3-your-turn'), (r'^s1-tracing$', 's1-point'), (r'^s3-(take-crayon|start-line|drawing)$', 's1-point'),
       (r'^s3-(trace-done|flourish)$', 's3-proud')]
def source(name):
    if name in done: return name
    for pat, to in SUB:
        if re.match(pat, name):
            if isinstance(to, list): return to[int(re.findall(r'\d+$', name)[0]) % 2]
            return to
    return 's1-idle'
anchors_src = json.loads((src / 'poses/anchors.json').read_text())
anchors = {'frames': {}, 'clips': {}}
for sub in ('frames', 'frames-shod'):
    (out / 'mascot' / sub).mkdir(parents=True, exist_ok=True)
    d = src / ('poses' if sub == 'frames' else 'poses-shod')
    for n in frames:
        s = source(n)
        Image.open(d / f'{s}.png').save(out / 'mascot' / sub / f'{n}.webp', quality=86, method=6)
        if sub == 'frames': anchors['frames'][n] = anchors_src[s]
(out / 'mascot/anchors.json').write_text(json.dumps(anchors, separators=(',', ':')))
(out / 'mascot/frames.json').write_text(json.dumps({'width': 860, 'height': 670, 'groundY': 628, 'footX': 354, 'body': 576, 'frames': frames}, indent=1))
(out / 'mascot/clips.json').write_text('{"clips": {}}')
(out / 'art/bg').mkdir(parents=True, exist_ok=True)
for n in ('day', 'night'): Image.open(src / f'bg-{n}.png').convert('RGB').save(out / f'art/bg/{n}.webp', quality=86)
for f in (src / 'icons').glob('*/*.png'):
    t = out / 'art' / f.parent.name / (f.stem + '.webp'); t.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(clean_shadow(np.asarray(Image.open(f).convert('RGBA')))).save(t, quality=88, method=6)
print('frames', len(frames), 'from', len(done), 'poses; icons', len(list((src / 'icons').glob('*/*.png'))))
