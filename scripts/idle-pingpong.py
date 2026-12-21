"""A pixel-perfect idle loop with few blinks, from one clean stretch of a Gemini idle video.

Plays the stretch forwards and backwards (the turn-arounds are the very same frame, so there's no join to see),
bouncing a few times over the part with no blink, so a blink comes only now and then. Each turn-around is moved
to the stillest nearby frame, so the change of direction doesn't show.
Writes branding/coo-clips/<out>.mp4 (still on green), ready for scripts/video-to-clip.py.

Run: python3 -I scripts/idle-pingpong.py idle-ext30 idle-loop 11.55 15.0 [bounces]
"""
import subprocess, sys
import numpy as np

src, out, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
bounces = int(sys.argv[5]) if len(sys.argv) > 5 else 3
W, H, FPS = 1280, 720, 24
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(t0), '-to', str(t1), '-i', f'branding/coo-clips/{src}.mp4',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
n = len(F); mid = F[:, ::2, ::2].astype(np.int16)

def eyes(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    coo = (g - np.maximum(r, b)) < 30
    ys, xs = np.nonzero(coo); top, bot = ys.min(), ys.max(); h = bot - top
    band = np.zeros_like(coo); band[int(top + .15 * h): int(top + .34 * h), max(0, int(xs.mean() - .25 * h)): int(xs.mean() + .25 * h)] = True
    return int((band & coo & (np.maximum(np.maximum(r, g), b) < 110)).sum())
eye = np.array([eyes(f) for f in mid]); shut = eye < np.median(eye) * .55
motion = np.array([0] + [float(np.abs(mid[i] - mid[i - 1]).mean()) for i in range(1, n)])
# the open-eyed parts either side of one blink
parts, i = [], 0
while i < n:
    if shut[i]: i += 1; continue
    j = i
    while j < n and not shut[j]: j += 1
    parts.append((i + 2, j - 2)); i = j
if len(parts) < 2: sys.exit('need a stretch with one blink in the middle')
(a1, b1), (a2, b2) = sorted(parts, key=lambda p: p[1] - p[0])[-2:] if False else parts[0], parts[1]
still = lambda lo, hi: int(lo + np.argmin(motion[lo:max(hi, lo + 1)]))   # stillest frame in a range
s1 = still(a1, min(a1 + 8, b1 - 8))       # loop start, and a turn-around, early in part 1
e1 = still(max(b1 - 8, s1 + 8), b1)       # turn-around late in part 1 (before the blink)
s2 = still(a2, min(a2 + 8, b2 - 8))       # turn-around early in part 2 (after the blink)
e2 = still(max(b2 - 8, s2 + 8), b2)       # turn-around late in part 2
fwd = lambda x, y: list(range(x, y + 1)); back = lambda x, y: list(range(x, y - 1, -1))
order = fwd(s1, e1)
for _ in range(bounces - 1): order += back(e1 - 1, s1) + fwd(s1 + 1, e1)
order += fwd(e1 + 1, e2)                                  # forwards through the blink
for _ in range(bounces - 1): order += back(e2 - 1, s2) + fwd(s2 + 1, e2)
order += back(e2 - 1, s1 + 1)                             # back through the blink, to just before the start
print(f'part 1 {a1 / FPS + t0:.2f}–{b1 / FPS + t0:.2f}s, part 2 {a2 / FPS + t0:.2f}–{b2 / FPS + t0:.2f}s')
blinks = sum(1 for k in range(1, len(order)) if shut[order[k]] and not shut[order[k - 1]])
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', f'branding/coo-clips/{out}.mp4'], stdin=subprocess.PIPE)
for k in order: enc.stdin.write(F[k].tobytes())
enc.stdin.close(); enc.wait()
print(f'{out}: {len(order)} frames, {len(order) / FPS:.1f} s, {blinks} blinks (one every {len(order) / FPS / max(blinks, 1):.1f} s), eyes shut {np.mean([shut[k] for k in order]) * 100:.0f}% of the time')
