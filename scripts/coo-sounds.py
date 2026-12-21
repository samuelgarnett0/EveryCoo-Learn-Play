"""Coo's chirps and the background tune, from a Gemini video's sound track (branding/coo-clips/<name>.mp4).

The track is a gentle tune (notes below ~2.5 kHz) with Coo's chirps on top (quick sweeps at 3–8 kHz).
- Chirps: found by their high-pitched energy; each is cut with the tune filtered out (high-pass), a soft start
  and end and even loudness → public/sounds/coo-N.m4a (played when Coo is tapped).
- Tune: whole repeats of it from a part with no chirps, made into a seamless loop → public/sounds/music.ogg.
Lists both in public/sounds/sounds.json.
Run: python3 -I scripts/coo-sounds.py idle-ext30 --chirps 1.5 6.2 --music 10.68 26.70
(look at a spectrogram first: chirps are short gliding lines above 3 kHz; the tune's notes are flat lines)
"""
import argparse, json, subprocess
from pathlib import Path
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('name'); ap.add_argument('--music', nargs=2, type=float)
ap.add_argument('--chirps', nargs=2, type=float, help='where in the video Coo chirps (seconds); the tune has high notes too, so look there only')
a = ap.parse_args()
ROOT = Path(__file__).resolve().parent.parent
src = ROOT / 'branding/coo-clips' / f'{a.name}.mp4'
out = ROOT / 'public/sounds'; out.mkdir(parents=True, exist_ok=True)
SR, STEP = 32000, 320                                  # 10 ms steps

# the high band only (the tune hardly reaches it): where is there chirping?
hi = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(src), '-vn', '-ac', '1', '-ar', str(SR),
                                   '-af', 'highpass=f=3000:poles=2,highpass=f=3000:poles=2', '-f', 's16le', '-'],
                                  capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
db = np.array([20 * np.log10(np.sqrt((hi[i:i + STEP] ** 2).mean()) + 1e-7) for i in range(0, len(hi) - STEP, STEP)])
floor = np.percentile(db, 50)
loud = db > floor + 14                                 # well above the high band's usual hiss
bursts, i = [], 0
while i < len(loud):
    if not loud[i]: i += 1; continue
    j, gap = i, 0
    while j < len(loud) and gap < 15:                  # chirps less than 0.15 s apart belong together
        gap = 0 if loud[j] else gap + 1; j += 1
    bursts.append((i * .01, (j - gap) * .01)); i = j
# a chirp's pitch sweeps quickly; the tune's high notes hold steady. Track the strongest high pitch every 10 ms.
def sweep(s, e):
    seg = hi[int(s * SR): int(e * SR)]
    pk = []
    for i in range(0, len(seg) - 1024, 160):
        spec = np.abs(np.fft.rfft(seg[i:i + 1024] * np.hanning(1024)))
        f = np.fft.rfftfreq(1024, 1 / SR); band = (f > 2800) & (f < 9000)
        pk.append(f[band][np.argmax(spec[band])])
    if len(pk) < 6: return 0, 0
    k = max(2, len(pk) // 3)
    return float(abs(np.median(pk[:k]) - np.median(pk[-k:]))), float(np.percentile(pk, 90))   # travel, top pitch (Hz)
cand = [(s, e) for s, e in bursts if .06 <= e - s <= 1.5 and (not a.chirps or a.chirps[0] <= s and e <= a.chirps[1])]
keep = []
for s, e in cand:
    # chirps glide and reach above 4 kHz; the tune's highest notes stay below about 3.9 kHz
    v, top = sweep(s, e); chirp = v > 300 and (top > 4100 or bool(a.chirps))
    print(f'  {s:.2f}–{e:.2f} s: pitch travels {v:.0f} Hz, reaches {top:.0f} Hz', '→ chirp' if chirp else '→ the tune')
    if chirp: keep.append((s, e))
for f in out.glob('coo-*.m4a'): f.unlink()
names = []
for k, (s, e) in enumerate(keep):
    s, e = max(0, s - .03), e + .08
    name = f'coo-{k + 1}.m4a'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{s:.2f}', '-to', f'{e:.2f}', '-i', str(src), '-vn', '-ac', '1',
                    '-af', f'highpass=f=2600:poles=2,highpass=f=2600:poles=2,afade=t=in:d=0.02,afade=t=out:st={max(0, e - s - .06):.2f}:d=0.06,loudnorm=I=-20:TP=-3',
                    '-c:a', 'aac', '-b:a', '96k', str(out / name)], check=True)
    names.append(name); print(f'chirp {name}: {s:.2f}–{e:.2f} s')
music = None
if a.music:
    m0, m1 = a.music
    # the tune on its own (no high band, where the chirps are). To loop without a gap or click, the bit just after
    # the loop's end is cross-faded into its start; the app loops it sample-exactly with Web Audio.
    XF = .25
    t = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{m0}', '-to', f'{m1 + XF + .05}', '-i', str(src), '-vn', '-ac', '2', '-ar', '48000',
                                      '-af', 'lowpass=f=2800', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32).reshape(-1, 2)
    L, X = int((m1 - m0) * 48000), int(XF * 48000)
    y = t[:L].copy(); ramp = np.linspace(0, 1, X)[:, None]
    y[:X] = t[:X] * ramp + t[L:L + X] * (1 - ramp)
    raw = y.clip(-32768, 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-24:TP=-6',
                    '-c:a', 'libopus', '-b:a', '96k', str(out / 'music.ogg')], input=raw, check=True)
    (out / 'music.m4a').unlink(missing_ok=True)
    music = 'music.ogg'; print(f'music: {m0}–{m1} s ({m1 - m0:.2f} s seamless loop)')
(out / 'sounds.json').write_text(json.dumps({'coo': names, 'music': music}, indent=1))
