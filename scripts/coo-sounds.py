"""Cut Coo's little noises out of a Gemini video's sound track (branding/coo-clips/<name>.mp4) into short sounds
for when he's tapped: public/sounds/coo-N.m4a, listed in public/sounds/sounds.json.
Bursts of sound with quiet either side are kept if they're 0.3–1.6 s long; each gets a soft start and end and the
same loudness. Run: python3 -I scripts/coo-sounds.py idle-ext30
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
src = ROOT / 'branding/coo-clips' / f'{sys.argv[1]}.mp4'
out = ROOT / 'public/sounds'; out.mkdir(parents=True, exist_ok=True)
SR, STEP = 16000, 800                       # 50 ms steps
a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(src), '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                                 capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
db = np.array([20 * np.log10(np.sqrt((a[i:i + STEP] ** 2).mean()) + 1e-6) for i in range(0, len(a) - STEP, STEP)])
loud = db > -28
# group loud steps that are less than 0.2 s apart
bursts, i = [], 0
while i < len(loud):
    if not loud[i]: i += 1; continue
    j, gap = i, 0
    while j < len(loud) and gap < 4:
        gap = 0 if loud[j] else gap + 1; j += 1
    bursts.append((i, j - gap)); i = j
keep = [(s * .05, e * .05) for s, e in bursts if .3 <= (e - s) * .05 <= 1.6]
for f in out.glob('coo-*.m4a'): f.unlink()
names = []
for k, (s, e) in enumerate(keep):
    s, e = max(0, s - .06), e + .1
    name = f'coo-{k + 1}.m4a'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{s:.2f}', '-to', f'{e:.2f}', '-i', str(src), '-vn', '-ac', '1',
                    '-af', f'afade=t=in:d=0.04,afade=t=out:st={e - s - .12:.2f}:d=0.12,loudnorm=I=-20:TP=-3', '-c:a', 'aac', '-b:a', '96k',
                    str(out / name)], check=True)
    names.append(name)
    print(f'{name}: {s:.2f}–{e:.2f} s')
(out / 'sounds.json').write_text(json.dumps({'coo': names}, indent=1))
