#!/usr/bin/env python3
"""Cut a recorded batch of voice lines into one clip per line, for public/voice/ (branding/learn-voice-script.md).

  python3 scripts/cut-voice.py RECORDING.wav LINES.txt [--fix "Line=12.3-13.1" ...] [--out public/voice]

Needs:  pip install pocketsphinx numpy   (offline speech recognition: its English model comes with it)

LINES.txt holds the lines in the order they were read. The recording is split into pieces of speech at its
pauses; then each line is given one to three neighbouring pieces, choosing the cutting where (a) each piece's
length fits its line's syllables and (b) the recogniser, asked "which of the nearby lines is this?", hears the
right line. Lines it couldn't confirm are listed with their times for a listen; --fix sets a line's time by
hand. Each clip is trimmed with a little room either side, faded and saved as <key>.mp3, key = the app's
clipKey(line); voice.json maps key -> file. The first recording of a key is kept, except that a line ending in
"!" wins (counting's "One!" over the race's "One").
"""
import sys, re, os, json, subprocess, tempfile
from pathlib import Path
import numpy as np
import pocketsphinx
from pocketsphinx import Decoder

args = sys.argv[1:]
fixes = {}
while '--fix' in args:
    i = args.index('--fix'); l, t = args[i + 1].rsplit('=', 1); fixes[l] = tuple(map(float, t.split('-'))); del args[i:i + 2]
out = Path(args[args.index('--out') + 1]) if '--out' in args else Path(__file__).resolve().parent.parent / 'public/voice'
wav, lines_file = args[0], args[1]
lines = [l.strip() for l in open(lines_file, encoding='utf8') if l.strip()]
SR = 16000
A = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                                 capture_output=True, check=True).stdout, np.int16)

# ---- words and a pronouncing dictionary (the model's, plus the app's own words) ----
MODEL = os.path.join(pocketsphinx.get_model_path(), 'en-us')
EXTRA = """aeroplane EH R OW P L EY N\nladybirds L EY D IY B ER D Z\nnappy N AE P IY\npyjamas P AH JH AA M AH Z
oink OY NG K\ngrr G ER\nneeeow N IY AW\nbrrrm B ER M\npeekaboo P IY K AH B UW\ncoo K UW\ncoo's K UW Z\ncluck K L AH K
ribbit R IH B IH T\nnaw N AO\nyo Y OW\n"""
tmp = tempfile.mkdtemp()
DICT = os.path.join(tmp, 'd.dict')
known = set()
with open(DICT, 'w') as f:
    for l in open(os.path.join(MODEL, 'cmudict-en-us.dict')): f.write(l); known.add(l.split()[0].split('(')[0])
    for l in EXTRA.splitlines():
        if l.strip() and l.split()[0] not in known: f.write(l + '\n'); known.add(l.split()[0])
def words(l):
    if len(l) == 1 and l.isalpha(): return [l.lower() + '.']                     # a letter's name
    return [w for w in re.sub(r"[^a-z' ]", ' ', l.lower().replace('-', ' ').replace('’', "'")).split() if w.strip("'")]
unknown = sorted({w for l in lines for w in words(l) if w not in known})
if unknown: sys.exit(f'add these to EXTRA (word PHONES): {unknown}')

# ---- pieces of speech between pauses (10 ms frames; quiet = 30 dB under loud speech) ----
fr = SR // 100
x = A.astype(float); e = 20 * np.log10(np.sqrt(np.mean(x[:len(x) // fr * fr].reshape(-1, fr) ** 2, 1)) + 1)
loud = e >= np.percentile(e, 95) - 30
P, i = [], 0
while i < len(loud):
    if loud[i]:
        j = i
        while j < len(loud) and loud[j]: j += 1
        if P and i - P[-1][1] < 12: P[-1][1] = j
        else: P.append([i, j])
        i = j
    else: i += 1
P = [(s / 100, t / 100) for s, t in P if t - s >= 4]
n, m = len(P), len(lines)
if n < m: sys.exit(f'only {n} pieces of speech for {m} lines: was a line skipped?')

# ---- "which nearby line is this?" ----
cache = {}
def heard(i, j):
    k0 = int(round(i * m / n)); lo, hi = max(0, k0 - 12), min(m, k0 + 13)
    if (i, j) in cache: return cache[(i, j)]
    seg = A[max(0, int((P[i][0] - .04) * SR)):int((P[j][1] + .06) * SR)]
    uniq = {}
    for k in range(lo, hi): uniq.setdefault(' '.join(words(lines[k])), []).append(k)
    g = os.path.join(tmp, 'g.jsgf')
    open(g, 'w').write('#JSGF V1.0;\ngrammar h;\npublic <s> = ' + ' | '.join(f'( {t} )' for t in uniq) + ' ;\n')
    d = Decoder(hmm=os.path.join(MODEL, 'en-us'), dict=DICT, jsgf=g, samprate=SR, loglevel='FATAL')
    d.start_utt(); d.process_raw(seg.tobytes(), full_utt=True); d.end_utt()
    h = d.hyp(); r = uniq.get(h.hypstr, []) if h else []
    cache[(i, j)] = r; return r

def syll(l):
    return max(1, sum(3 if w == 'w.' else max(1, len(re.findall(r'[aeiouy]+', w.rstrip('e.')))) for w in words(l)))
S = np.array([syll(l) for l in lines], float)
pa, pb, INF = 0.23, 0.25, 1e18
cost = np.full((m, n), INF); back = np.full((m, n), -1)
for k in range(m):
    est = k * n / m
    for j in range(max(0, int(est) - 20), min(n, int(est) + 21)):
        for L in (1, 2, 3):
            i = j - L + 1
            if i < 0: break
            prev = 0 if (k == 0 and i == 0) else (cost[k - 1][i - 1] if k > 0 and i > 0 else INF)
            if prev >= INF: continue
            c = np.log((P[j][1] - P[i][0] + .2) / (pa + pb * S[k] + .2)) ** 2 + 0.3 * (L - 1) + (0 if k in heard(i, j) else 2.0)
            if prev + c < cost[k][j]: cost[k][j] = prev + c; back[k][j] = i
if cost[m - 1][n - 1] >= INF: sys.exit('could not fit the lines to the recording')
segs, j = [], n - 1
for k in range(m - 1, -1, -1):
    i = back[k][j]; segs.append([P[i][0], P[j][1], k in heard(i, j)]); j = i - 1
segs = segs[::-1]
for k, l in enumerate(lines):
    if l in fixes: segs[k] = [*fixes[l], True]

# ---- clips ----
key = lambda t: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', re.sub(r"['’]", '', t.lower())))
chosen = {}
for k, l in enumerate(lines):
    kk = key(l)
    if kk in chosen and not (l.endswith('!') and not lines[chosen[kk]].endswith('!')): continue
    chosen[kk] = k
out.mkdir(parents=True, exist_ok=True)
vj = out / 'voice.json'
vmap = json.loads(vj.read_text()) if vj.exists() else {}
for kk, k in chosen.items():
    s, t, _ = segs[k]
    prev_end = segs[k - 1][1] if k else 0; next_start = segs[k + 1][0] if k + 1 < m else len(A) / SR
    s0 = max(prev_end + .05, s - .08); t1 = min(next_start - .05, t + .15)     # room for soft starts and "ss"/"ff" ends
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s0:.3f}', '-to', f'{t1:.3f}', '-i', wav,
                    '-af', 'afade=t=in:d=0.03,areverse,afade=t=in:d=0.06,areverse', '-ac', '1', '-ar', '24000',
                    '-c:a', 'libmp3lame', '-b:a', '64k', str(out / f'{kk}.mp3')], check=True)
    vmap[kk] = f'{kk}.mp3'
vj.write_text(json.dumps(vmap, indent=0, sort_keys=True))
unsure = [(lines[k], round(s, 2), round(t, 2)) for k, (s, t, ok) in enumerate(segs) if not ok]
print(f'{len(chosen)} clips from {m} lines; {m - len(unsure)} confirmed by ear.')
if unsure: print('Not confirmed by the recogniser (animal noises and letters often aren\'t) — give these a listen:'); [print(f'  {s:7.2f}-{t:.2f}s  {l}') for l, s, t in unsure]
