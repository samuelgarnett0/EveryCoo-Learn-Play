"""Make one long, seamless idle loop for Coo from a Gemini idle video (branding/coo-clips/<src>.mp4).

- Leaves out head turns (found from where his beak points: it moves sideways when he turns his head).
- Joins the remaining stretches where the frames match best, with a short cross-fade, and joins the end back
  to the start the same way, so the loop has no visible reset.
Writes branding/coo-clips/<out>.mp4 (still on green), ready for scripts/video-to-clip.py.

Run: python3 -I scripts/idle-loop.py idle-ext30 idle-loop
"""
import subprocess, sys
import numpy as np

src, out = sys.argv[1], sys.argv[2]
SRC = f'branding/coo-clips/{src}.mp4'
W, H, FPS = 1280, 720, 24
XF = 6                    # cross-fade length at each join, frames
MARGIN = 10               # frames left out either side of a head turn
MAX_BLINK = 6            # frames: a quick blink; anything longer is cut
SEARCH = 16               # how far either side of a join to look for the best-matching frames

raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
small = F[:, ::4, ::4].astype(np.int16)
mid = F[:, ::2, ::2]   # finer copy for judging joins (eyes and wing tips matter)
n = len(F)

def beak_offset(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    coo = (g - np.maximum(r, b)) < 30
    ys, xs = np.nonzero(coo); top, bot = ys.min(), ys.max()
    head = np.arange(f.shape[0])[:, None] < top + .45 * (bot - top)
    by, bx = np.nonzero(coo & head & (r > 190) & (g > 110) & (g < 200) & (b < 120))
    return (bx.mean() - xs.mean()) / (bot - top) if len(bx) > 5 else None

off = np.array([beak_offset(f) if beak_offset(f) is not None else np.nan for f in small])
usual = np.nanmedian(off)
turn = np.abs(off - usual) > .018                      # beak well off its usual place: head turned
bad = np.zeros(n, bool)
for i in np.nonzero(turn)[0]: bad[max(0, i - MARGIN): i + MARGIN + 1] = True
# long eyes-shut moments (smiling with his eyes closed) make him look sleepy: keep only quick blinks
def eyes(f):
    f = f.astype(np.int16)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    coo = (g - np.maximum(r, b)) < 30
    ys, xs = np.nonzero(coo); top, bot = ys.min(), ys.max(); h = bot - top
    band = np.zeros_like(coo); band[int(top + .15 * h): int(top + .34 * h), max(0, int(xs.mean() - .25 * h)): int(xs.mean() + .25 * h)] = True
    return int((band & coo & (np.maximum(np.maximum(r, g), b) < 110)).sum())
eye = np.array([eyes(f) for f in mid])
shut = eye < np.median(eye) * .55
i = 0
while i < n:
    if not shut[i]: i += 1; continue
    j = i
    while j < n and shut[j]: j += 1
    if j - i > MAX_BLINK: bad[max(0, i - 4): j + 4] = True      # longer than a blink: leave it out
    i = j
print(f'eyes shut {shut.mean() * 100:.0f}% of the source; leaving out shut spells longer than {MAX_BLINK / FPS:.2f} s')
# stretches without head turns or long shut eyes, at least 1.5 s long
runs, i = [], 0
while i < n:
    if bad[i]: i += 1; continue
    j = i
    while j < n and not bad[j]: j += 1
    if j - i >= FPS * 1.0: runs.append([i, j])
    i = j
print('kept stretches (s):', [(round(a / FPS, 2), round(b / FPS, 2)) for a, b in runs])

# how different two frames look where it matters: only where Coo is (not the background), at finer detail,
# and the worst part of him (a wing out, or eyes open vs shut, must count even though they're small)
def diff(a, b):
    A, B = mid[a].astype(np.int16), mid[b].astype(np.int16)
    coo = ((A[..., 1] - np.maximum(A[..., 0], A[..., 2])) < 30) | ((B[..., 1] - np.maximum(B[..., 0], B[..., 2])) < 30)
    d = np.abs(A - B).mean(axis=2) * coo
    h, w = d.shape; cells = d[: h // 20 * 20, : w // 20 * 20].reshape(h // 20, 20, w // 20, 20).mean(axis=(1, 3))
    return float(np.sort(cells.ravel())[-6:].mean())   # the six most different patches
SEARCH = 48
# a join scoring about the same as an ordinary step from one frame to the next (median ~8.5 on this measure)
GOOD = 10.0
def best_join(A, B):
    best = None
    # leave from the second half of a piece and arrive in the first half of the next, so every piece keeps its middle
    for ea in range(max(A[0] + (A[1] - A[0]) // 2 + XF, A[1] - SEARCH), A[1]):
        for sb in range(B[0], min(B[0] + (B[1] - B[0]) // 2 - XF, B[0] + SEARCH)):
            d = diff(ea, sb)
            if best is None or d < best[0]: best = (d, ea, sb)
    return best
# try every set of stretches (in time order) at least 8 s long; keep the one whose worst join matches best
from itertools import combinations
choice = None
for r in range(1, len(runs) + 1):
    for sub in combinations(runs, r):
        if sum(b - a for a, b in sub) < FPS * 8: continue
        js = [best_join(sub[k], sub[(k + 1) % len(sub)]) for k in range(len(sub))]
        if any(j is None for j in js): continue
        worst = max(j[0] for j in js); length = sum(b - a for a, b in sub)
        ok = worst <= GOOD
        # prefer: every join good enough, then the longest loop; if none is good enough, the best-matching one
        key = (ok, length if ok else -worst)
        if choice is None or key > choice[3]: choice = (worst, sub, js, key)
_, runs, joins, _ = choice
for k, j in enumerate(joins): print(f'join {k}: {j[1] / FPS:.2f}s → {j[2] / FPS:.2f}s, difference {j[0]:.2f}')
order = [(joins[k - 1][2], joins[k][1]) for k in range(len(runs))]
# write frames: each piece, cross-fading its last XF frames into the next piece's first XF frames
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', f'branding/coo-clips/{out}.mp4'], stdin=subprocess.PIPE)
total = 0
for k, (s, e) in enumerate(order):
    ns, ne = order[(k + 1) % len(order)]
    body_from = s + XF                                      # the first XF frames were blended into the previous join
    for i in range(body_from, e - XF + 1):
        enc.stdin.write(F[i].tobytes()); total += 1
    for t in range(XF):                                     # blend this piece's end into the next piece's start
        w = (t + 1) / (XF + 1)
        a, b = F[e - XF + 1 + t].astype(np.float32), F[ns + t].astype(np.float32)
        enc.stdin.write((a * (1 - w) + b * w).round().astype(np.uint8).tobytes()); total += 1
enc.stdin.close(); enc.wait()
print(f'{out}: {total} frames, {total / FPS:.1f} s, seamless loop')
