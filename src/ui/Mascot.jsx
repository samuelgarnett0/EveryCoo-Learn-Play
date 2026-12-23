// Coo, the mascot. Frames are cut from branding/mascot-sheets by scripts/cut-mascot.py into public/mascot/frames.
//
// The drawn frames differ slightly from each other, so flicking through them looks jerky. Instead Coo holds one
// clean pose at a time and all the movement is real, smooth animation: breathing, squash and stretch, hops on an
// arc, sways, tilts and turns. A new pose cross-fades in with a little squash, which hides the difference
// between drawings. His shadow is drawn by the app, so it stays on the ground and shrinks when he jumps.
//
// On the home screen he potters about on his hill and does things at random (sleepier at night). Tap him and he
// giggles. Games tell him how it's going (cooReact). Coo never talks: he's a squeaky bird. Words come from the
// narrator voice (speak.js), never from speech bubbles on him.
import { useState, useEffect, useRef } from 'preact/hooks';
import { getState, useStore, currentChild } from '../lib/store.js';
import { Art } from '../lib/art.jsx';
import { part } from './cooLook.js';
import { CooRig, rigReady } from './CooRig.jsx';

const P = {
  idle: 's1-idle', idle2: 's2-idle', hello: 's1-hello', wave: 's1-waving', waveHigh: 's2-high', welcome: 's1-welcome',
  point: 's1-point', think: 's1-thinking', wonder: 's2-wonder', idea: 's2-idea', read: 's1-reading', count: 's1-counting',
  cheer: 's1-hooray', yay: 's1-yay', wellDone: 's1-well-done', clap: 's1-clapping', giggle: 's3-giggle', hide: 's3-hide-eyes',
  peek: 's3-peekaboo', wink: 's3-wink', yawn: 's3-yawn', cozy: 's3-cozy-wave', step: 's1-step', walk: 's1-walk',
  crouch: 's4-crouch', jump: 's4-apex', tada: 's5-ta-da', bow: 's5-bow', scratch: 's3-scratch-head', listen: 's3-listening',
  yourTurn: 's3-your-turn', proud: 's3-proud', bounce: 's2-bounce',
};
// Video clips (branding/coo-animation-prompts.md) take over from the stand-in pictures as they arrive.
// Clip names follow the prompt list; these say which clip plays for which action or reaction.
const CLIP_FOR = { bigHop: 'jump-cheer', look: 'look-around', scratch: 'oops', yawn: 'yawn', walk: 'walk', draw: 'draw' };
const REACTION_CLIP = { right: ['jump-cheer', 'well-done', 'clap'], wrong: ['oops', 'try-again'], tap: ['giggle'], done: ['spin', 'dance'], start: ['talk'] };
const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];

let meta = null;
const ready = fetch('./mascot/frames.json').then((r) => (r.ok ? r.json() : null)).then((m) => {
  meta = m;
  if (m) Object.values(P).forEach((f) => { const i = new Image(); i.src = `./mascot/frames/${f}.webp`; });
}).catch(() => {});

// Smooth video clips of Coo (scripts/video-to-clip.py), used instead of a pose whenever there is one
let clips = null;
const clipsReady = fetch('./mascot/clips.json').then((r) => (r.ok ? r.json() : null)).then((c) => { clips = c; }).catch(() => {});

// Where his head, eyes, neck and feet are in every pose and every clip frame (scripts/coo-anchors.py),
// so his outfit stays on him as he moves
let anchors = null;
fetch('./mascot/anchors.json').then((r) => (r.ok ? r.json() : null)).then((a) => { anchors = a; }).catch(() => {});
// how big each kind of thing is, as a share of his head's size, and which point of it sits on him
const WEAR_FIT = { hat: [0.8, -50, -52], face: [0.9, -50, -50], neck: [0.5, -50, -25], foot: [0.42, -50, -74] };
// pieces that sit differently from the rest of their slot: [size, x %, y %]
const ITEM_FIT = { 'hat:crown': [0.8, -50, -66], 'hat:tophat': [0.8, -50, -66], 'hat:helmet': [1.25, -50, -30],
  'neck:medal': [0.6, -50, -26], 'neck:beads': [1.0, -50, -24], 'neck:lei': [1.05, -50, -24], 'neck:tie': [0.42, -50, -45] };
// neck pieces that go round the back: the part under his chin is hidden, as if it goes behind his head
const ROUND_NECK = new Set(['medal', 'beads', 'lei']);
const fitFor = (slot, id) => ITEM_FIT[`${slot}:${id}`] || WEAR_FIT[slot];
/** With shoes on, Coo is drawn without his legs (scripts/coo-legless.py) and the shoes go under his body. */
const framesDir = (shod) => (shod ? 'frames-shod' : 'frames');
const clipFile = (c, shod) => (shod ? c.file.replace(/\.webm$/, '-shod.webm') : c.file);

// Coo's own little noises (cut from his videos by scripts/coo-sounds.py), played when he's tapped
let noises = [], lastNoise = -1;
fetch('./sounds/sounds.json').then((r) => (r.ok ? r.json() : null)).then((j) => { noises = (j?.coo || []).map((f) => `./sounds/${f}`); }).catch(() => {});
function cooNoise() {
  if (!noises.length || !getState().settings.voice) return;
  let k = Math.floor(Math.random() * noises.length);
  if (noises.length > 1 && k === lastNoise) k = (k + 1) % noises.length;
  lastNoise = k;
  try { const a = new Audio(noises[k]); a.volume = isNight() ? .45 : .8; a.play().catch(() => {}); } catch { /* no sound */ }
}

const listeners = new Set();
/** Coo: the puppet rig when this build has one (smooth, made of pieces), else the rendered pose pictures. */
let rigMode = null;
const rigKnown = rigReady.then((c) => { rigMode = c ? 'rig' : 'frames'; return rigMode; });
const rigHooks = {
  listeners, noise: () => cooNoise(), tap: () => cooReact('tap'), fx: null,
  burst(chars, n = 6) {
    const host = rigHooks.fx; if (!host) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.className = 'coo-fx'; s.textContent = chars[Math.floor(Math.random() * chars.length)];
      s.style.setProperty('--dx', `${(Math.random() - .5) * 160}%`); s.style.setProperty('--dy', `${-60 - Math.random() * 80}%`);
      s.style.setProperty('--r', `${(Math.random() - .5) * 60}deg`); s.style.animationDelay = `${i * 40}ms`;
      host.appendChild(s); setTimeout(() => s.remove(), 1600);
    }
  },
};
export function Coo(props) {
  const [mode, setMode] = useState(rigMode);
  useEffect(() => { if (!mode) rigKnown.then(setMode); }, []);
  if (!mode) return null;
  return mode === 'rig' ? <CooRig {...props} hooks={rigHooks} /> : <CooFrames {...props} />;
}

/** Tell Coo what happened: 'right', 'wrong', 'done', 'start', 'tap', or { say: 'text' }, { point: 'right' | 'left' }. */
export function cooReact(what) { listeners.forEach((f) => f(what)); }

/**
 * roam: wander a little on the spot he stands on (home). size: CSS height of Coo.
 * range: how far he may wander either way, as a share of his own height.
 */
function CooFrames({ roam = true, size = '200px', range = 0.5, entrance = false, class: cls = '' }) {
  const [, setReady] = useState(0);
  const wear = useStore((s) => currentChild(s).cooLook) || {};
  const el = useRef({});
  const run = useRef(0);
  const state = useRef({ x: 0, face: 1, pose: P.idle, front: 0 });
  const shod = !!wear.feet && wear.feet !== 'none';
  state.current.wear = wear;
  useEffect(() => {   // shoes on or off: swap to the poses with or without his legs
    const st = state.current; st.shod = shod;
    const dir = framesDir(shod);
    if (meta) Object.values(P).forEach((f) => { const i = new Image(); i.src = `./mascot/${dir}/${f}.webp`; });
    [el.current.a, el.current.b].forEach((im) => { if (im) im.src = `./mascot/${dir}/${st.pose}.webp`; });
    if (el.current.v) el.current.v.dataset.name = '';
    requestAnimationFrame(() => placeWear());
  }, [shod]);

  // ---- tiny animation helpers (Web Animations; each returns when done) ----
  const A = (name, frames, opts) => {
    const e = el.current[name]; if (!e?.animate) return Promise.resolve();
    const a = e.animate(frames, { fill: 'forwards', ...opts });
    return a.finished.catch(() => {});
  };
  // ---- video clips ----
  /** Each clip is cropped to its own box on the shared clip canvas: put it where Coo's feet are. */
  const placeClip = (v, clip) => {
    const c = clips.canvas, fx = meta.footX ?? meta.width / 2, k = (meta.body || 288) / c.body, box = clip.box || [0, 0, c.width, c.height];
    Object.assign(v.style, { left: `${((fx - (c.footX - box[0]) * k) / meta.width) * 100}%`, top: `${((meta.groundY - (c.groundY - box[1]) * k) / meta.height) * 100}%`,
      width: `${((box[2] * k) / meta.width) * 100}%`, height: `${((box[3] * k) / meta.height) * 100}%` });
  };
  const fadeTo = (showVideo) => {
    const s = state.current, v = el.current.v, img = [el.current.a, el.current.b][s.front];
    if (!v || !img) return;
    v.animate([{ opacity: showVideo ? 0 : 1 }, { opacity: showVideo ? 1 : 0 }], { duration: 160, fill: 'forwards' });
    img.animate([{ opacity: showVideo ? 1 : 0 }, { opacity: showVideo ? 0 : 1 }], { duration: 160, fill: 'forwards' });
  };
  /** Play a clip if there is one (returns false if not). A looping clip keeps going until a pose takes over. */
  const playClip = async (name, loop = false) => {
    const c = clips?.clips?.[name], v = el.current.v, s = state.current;
    if (!c || !v) return false;
    const key = `${name}${s.shod ? ':shod' : ''}`;
    if (v.dataset.name !== key) { v.src = `./mascot/clips/${clipFile(c, s.shod)}`; v.dataset.name = key; placeClip(v, c); }
    v.loop = loop;
    // Gemini's clips are calm; a little faster looks lively (clips.json can set a speed per clip; calmer at night)
    v.playbackRate = (c.speed || 1.4) * (isNight() ? 0.8 : 1);
    try { v.currentTime = 0; await v.play(); } catch { return false; }
    if (!s.clip) { s.clip = true; fadeTo(true); el.current.root?.classList.add('clip-on'); followClip(); }
    if (!loop) await new Promise((r) => { v.onended = r; });
    return true;
  };
  const stopClip = () => {
    const s = state.current, v = el.current.v;
    if (!s.clip || !v) return;
    s.clip = false; fadeTo(false); el.current.root?.classList.remove('clip-on'); placeWear(); setTimeout(() => { if (!state.current.clip) v.pause(); }, 200);
  };

  // ---- outfit: pinned to his head, eyes, neck and feet in whatever pose or clip frame is showing ----
  const placeWear = () => {
    const s = state.current, v = el.current.v;
    if (!anchors || !meta) return;
    let an, k = 1, ox = 0, oy = 0;
    if (s.clip && v && clips) {
      const name = v.dataset.name?.split(':')[0], c = clips.clips?.[name], seq = anchors.clips?.[name];
      if (!c || !seq?.length) return;
      an = seq[Math.floor(v.currentTime * (c.fps || 24)) % seq.length];
      const cv = clips.canvas, box = c.box || [0, 0, cv.width, cv.height], fx = meta.footX ?? meta.width / 2;
      k = (meta.body || 288) / cv.body; ox = fx - (cv.footX - box[0]) * k; oy = meta.groundY - (cv.groundY - box[1]) * k;
    } else an = anchors.frames?.[s.pose];
    const bw = el.current.body?.clientWidth || 0;
    const put = (name, pt, fit, rot = 0) => {
      const e = el.current[`w_${name}`];
      if (!e) return;
      if (!an || !pt || !an.s) { e.style.opacity = '0'; return; }
      const w = an.s * k * fit[0];
      Object.assign(e.style, { opacity: '1', left: `${((ox + pt[0] * k) / meta.width) * 100}%`, top: `${((oy + pt[1] * k) / meta.height) * 100}%`,
        width: `${(w / meta.width) * 100}%`, fontSize: `${(w / meta.width) * bw * 0.92}px`, translate: `${fit[1]}% ${fit[2]}%`, rotate: `${rot}deg` });
    };
    const w = s.wear || {};
    put('hat', an?.t, fitFor('hat', w.hat), an?.a);
    put('face', an?.hide ? null : an?.e, fitFor('face', w.face), an?.a);
    put('neck', an?.n, fitFor('neck', w.neck), (an?.a || 0) * 0.4);
    const ne = el.current.w_neck;
    if (ne && an?.s) {   // his chin as an ellipse in the piece's own box: anything inside it is hidden
      const nw = an.s * k * fitFor('neck', w.neck)[0], f = (ne.offsetWidth || 1) / nw, top = -fitFor('neck', w.neck)[2] / 100 * nw;
      ne.style.maskImage = ne.style.webkitMaskImage = ROUND_NECK.has(w.neck)
        ? `radial-gradient(ellipse ${an.s * k * 0.56 * f}px ${an.s * k * 0.5 * f}px at 50% ${(top - an.s * k * 0.47) * f}px, transparent 97%, #000 100%)` : '';
    }
    put('fl', an?.l, fitFor('foot', w.feet));
    put('fr', an?.r, fitFor('foot', w.feet));
  };
  const followClip = () => {
    const v = el.current.v;
    if (!state.current.clip || !v) return;
    placeWear();
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(followClip); else requestAnimationFrame(followClip);
  };

  const setPose = async (key, pop = true) => {
    const f = P[key] || key; const s = state.current;
    if (s.clip) stopClip();
    if (s.pose === f) return;
    s.pose = f;
    const imgs = [el.current.a, el.current.b]; const next = imgs[1 - s.front], cur = imgs[s.front];
    if (!next || !cur) return;
    next.src = `./mascot/${framesDir(s.shod)}/${f}.webp`;
    try { await next.decode(); } catch { /* shows anyway */ }
    s.front = 1 - s.front;
    placeWear();
    next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, fill: 'forwards' });
    cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' });
    if (pop && !reduced()) A('body', [{ transform: 'scale(1,1)' }, { transform: 'scale(1.05,.95)' }, { transform: 'scale(.98,1.02)' }, { transform: 'scale(1,1)' }], { duration: 260, easing: 'ease-out' });
  };
  const face = (dir) => { const s = state.current; if (s.face === dir) return Promise.resolve(); const from = s.face; s.face = dir;
    return A('flip', [{ transform: `scaleX(${from})` }, { transform: 'scaleX(0.05)' }, { transform: `scaleX(${dir})` }], { duration: 220, easing: 'ease-in-out' }); };
  const air = (h, ms) => Promise.all([
    A('jump', [{ transform: 'translateY(0)' }, { transform: `translateY(${-h}%)`, offset: .5, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: 'translateY(0)' }], { duration: ms, easing: 'cubic-bezier(.3,.8,.6,1)' }),
    A('shadow', [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.55)', opacity: .45, offset: .5 }, { transform: 'scale(1)', opacity: 1 }], { duration: ms }),
  ]);
  const squash = (x, y, ms = 140) => A('body', [{ transform: 'scale(1,1)' }, { transform: `scale(${x},${y})` }], { duration: ms, easing: 'ease-out' });
  const unsquash = (ms = 220) => A('body', [{ transform: 'scale(1.06,.92)' }, { transform: 'scale(.97,1.04)', offset: .6 }, { transform: 'scale(1,1)' }], { duration: ms, easing: 'ease-out' });
  const sway = (deg, times, ms) => A('body', [{ transform: 'rotate(0)' }, ...Array.from({ length: times }, (_, i) => ({ transform: `rotate(${i % 2 ? -deg : deg}deg)` })), { transform: 'rotate(0)' }], { duration: ms, easing: 'ease-in-out' });
  const burst = (chars, n = 6) => {
    const host = el.current.fx; if (!host) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.className = 'coo-fx'; s.textContent = pick(chars);
      s.style.setProperty('--dx', `${(Math.random() - .5) * 160}%`); s.style.setProperty('--dy', `${-60 - Math.random() * 80}%`);
      s.style.setProperty('--r', `${(Math.random() - .5) * 60}deg`); s.style.animationDelay = `${i * 40}ms`;
      host.appendChild(s); setTimeout(() => s.remove(), 1600);
    }
  };

  // ---- things Coo does ----
  const hop = async (h = 22, pose = 'jump') => {
    if (reduced()) { await setPose(pose); await wait(500); return; }
    await setPose('crouch', false); await squash(1.08, .88);
    setPose(pose, false); await air(h, 560);
    setPose('crouch', false); await unsquash();
  };
  const ACTIONS = {
    wave: async () => { await setPose(pick(['wave', 'waveHigh', 'hello'])); await sway(5, 6, 1700); },
    hello: async () => { await setPose('hello'); await sway(4, 4, 1100); await setPose('welcome'); await squash(1.04, .96, 200); await unsquash(); await wait(600); },
    hop: async () => { await hop(); },
    bigHop: async () => { await hop(30, 'cheer'); await wait(150); await hop(18, 'yay'); },
    spin: async () => {
      if (reduced()) return setPose('tada').then(() => wait(900));
      await setPose('crouch', false); await squash(1.08, .88); setPose('jump', false);
      await Promise.all([air(26, 700), (async () => { await face(-state.current.face); await face(-state.current.face); })()]);
      await setPose('tada'); await unsquash(); await wait(700); await setPose('bow'); await wait(700);
    },
    dance: async () => { for (let i = 0; i < 3; i++) { await setPose(i % 2 ? 'yay' : 'cheer', false); await Promise.all([sway(8, 2, 420), air(8, 420)]); } },
    peekaboo: async () => {
      await setPose('hide'); await A('body', [{ transform: 'rotate(0)' }, { transform: 'rotate(1.5deg)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'rotate(0)' }], { duration: 1300, iterations: 1 });
      await setPose('peek'); await A('body', [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      cooNoise(); await wait(500); await setPose('giggle'); await sway(3, 4, 900);
    },
    think: async () => { await setPose('wonder'); await A('body', [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }], { duration: 700, easing: 'ease-in-out' }); await setPose('think', false); await wait(1100); await A('body', [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }], { duration: 300 }); await setPose('idea'); burst(['💡', '✨'], 3); await hop(10, 'idea'); },
    read: async () => { await setPose('read'); await sway(2, 4, 3200); },
    clap: async () => { await setPose('clap'); for (let i = 0; i < 4; i++) await A('body', [{ transform: 'scale(1)' }, { transform: 'scale(1.04,.97)' }, { transform: 'scale(1)' }], { duration: 260 }); },
    look: async () => { const f = state.current.face; await face(-f); await wait(1200 + Math.random() * 800); await face(f); },
    wink: async () => { await setPose('wink'); await wait(900); },
    scratch: async () => { await setPose('scratch'); await A('body', [{ transform: 'rotate(0)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 1400, easing: 'ease-in-out' }); },
    count: async () => { await setPose('count'); await sway(3, 3, 1500); },
    walk: async () => {
      if (!roam) return ACTIONS.look();
      const s = state.current, to = (Math.random() * 2 - 1) * range * 100;   // % of his own height, either side
      if (Math.abs(to - s.x) < 12) return ACTIONS.hop();
      await face(to > s.x ? 1 : -1);
      const steps = Math.max(2, Math.round(Math.abs(to - s.x) / 9)), each = 300;
      const move = A('root', [{ transform: `translateX(${s.x * 0.45}%)` }, { transform: `translateX(${to * 0.45}%)` }], { duration: steps * each, easing: 'linear' });
      for (let i = 0; i < steps; i++) {
        setPose(i % 2 ? 'walk' : 'step', false);
        await A('jump', [{ transform: 'translateY(0)' }, { transform: 'translateY(-3%)' }, { transform: 'translateY(0)' }], { duration: each, easing: 'ease-in-out' });
      }
      await move; s.x = to; await setPose('idle');
    },
    yawn: async () => { await setPose('yawn'); await A('body', [{ transform: 'scale(1,1)' }, { transform: 'scale(.98,1.05)' }, { transform: 'scale(1,1)' }], { duration: 1800, easing: 'ease-in-out' }); await setPose('cozy'); burst(['💤'], 2); await wait(1800); },
  };
  const WEIGHTS = { wave: [5, 2], hello: [2, 1], hop: [5, 1], bigHop: [2, 0], spin: [2, 0], dance: [2, 0], peekaboo: [3, 1], think: [2, 1], read: [1, 3], clap: [2, 0], look: [4, 3], wink: [2, 1], scratch: [1, 1], count: [1, 0], walk: [6, 2], yawn: [0, 5] };
  const choose = () => {
    const n = isNight() ? 1 : 0, list = Object.entries(WEIGHTS).filter(([, w]) => w[n] > 0);
    let r = Math.random() * list.reduce((t, [, w]) => t + w[n], 0);
    for (const [k, w] of list) { r -= w[n]; if (r <= 0) return k; }
    return 'wave';
  };

  // The greeting: Coo pops up in the middle of the screen, chirps, waves and hops about excitedly, then walks over
  // to his spot on the hill.
  const arrive = async () => {
    const root = el.current.root, stage = root?.parentElement;
    if (!root || !stage) return ACTIONS.hello();
    const r = stage.getBoundingClientRect();
    const dx = Math.round(innerWidth / 2 - (r.left + r.width / 2));
    const at = (x) => A('root', [{ transform: `translateX(${x}px)` }, { transform: `translateX(${x}px)` }], { duration: 1 });
    await at(dx);
    if (reduced()) { await setPose('hello'); await wait(1200); await at(0); return; }
    await A('root', [{ transform: `translateX(${dx}px) scale(.2)`, opacity: 0 }, { transform: `translateX(${dx}px) scale(1.08)`, opacity: 1, offset: .7 }, { transform: `translateX(${dx}px) scale(1)` }], { duration: 520, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    cooNoise();
    await setPose('hello'); await sway(6, 6, 1400);
    await hop(24, 'cheer'); cooNoise(); await hop(18, 'yay'); await hop(12, 'cheer');
    await setPose('waveHigh'); await sway(6, 4, 1000);
    // walk to his spot
    await face(dx > 0 ? -1 : 1);
    const dist = Math.abs(dx), steps = Math.max(4, Math.round(dist / 34)), each = 260;
    const move = A('root', [{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0px)' }], { duration: steps * each, easing: 'linear' });
    for (let k = 0; k < steps; k++) {
      setPose(k % 2 ? 'walk' : 'step', false);
      await A('jump', [{ transform: 'translateY(0)' }, { transform: 'translateY(-3%)' }, { transform: 'translateY(0)' }], { duration: each, easing: 'ease-in-out' });
    }
    await move;
    state.current.x = 0;
    await face(1);
    await setPose('wave'); await sway(4, 2, 700);
  };

  // a clip for an action, when there is one, plays instead of the pose version
  const doAction = (name) => async () => { if (!(await playClip(CLIP_FOR[name] || name))) await ACTIONS[name](); };

  // one thing at a time: start(fn) cancels the loop, does fn, then carries on pottering about
  const start = async (fn) => {
    const me = ++run.current;
    try { await fn(); } catch { /* interrupted */ }
    if (me !== run.current) return;
    // rest: mostly just the idle clip, looping, for a long while; only now and then does he do something else
    const rest = isNight() ? 120e3 + Math.random() * 120e3 : 45e3 + Math.random() * 45e3;
    if (!(await playClip('idle', true))) await setPose('idle', false);
    await wait(rest);
    if (me === run.current) start(doAction(choose()));
  };

  useEffect(() => {
    let alive = true;
    Promise.all([ready, clipsReady]).then(() => { if (!alive) return; setReady(1); requestAnimationFrame(() => requestAnimationFrame(() => start(entrance ? arrive : ACTIONS.hello))); });
    const react = (w) => {
      if (w && typeof w === 'object') {
        if (w.point) start(async () => { await face(w.point === 'left' ? -1 : 1); await setPose('point'); await sway(3, 2, 900); });
        return;
      }
      const clipFirst = (clip, fallback) => async () => { if (!(await playClip(clip))) await fallback(); };
      const f0 = {
        right: async () => { burst(['⭐', '✨', '💛'], 5); await hop(20, pick(['cheer', 'yay'])); await setPose('wellDone'); await wait(700); },
        wrong: async () => { await setPose(pick(['scratch', 'listen'])); await sway(3, 2, 900); },
        done: ACTIONS.spin, start: async () => { await setPose('yourTurn'); await wait(1200); },
        tap: async () => { cooNoise(); burst(['💛', '⭐', '✨'], 6); await hop(16, 'giggle'); await setPose('giggle'); await sway(3, 4, 800); },
      }[w];
      const f = f0 && REACTION_CLIP[w] ? clipFirst(pick(REACTION_CLIP[w]), f0) : f0;
      if (f) start(f);
    };
    listeners.add(react);
    const vis = () => { const v = el.current.v; if (!v) return; if (document.hidden) v.pause(); else if (state.current.clip) v.play().catch(() => {}); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; run.current++; listeners.delete(react); document.removeEventListener('visibilitychange', vis); };
  }, []);

  if (!meta) return null;
  const origin = `50% ${(meta.groundY / meta.height) * 100}%`;
  return (
    <div class={`coo-stage ${cls} ${wear.colour === 'rainbow' ? 'coo-rainbow' : ''}`} style={{ '--coo-tint': wear.colour === 'rainbow' ? 'none' : part('colour', wear.colour)[2] || 'none', '--coo-h': size, aspectRatio: `${meta.width} / ${meta.height}` }}>
      <div class="coo-root" ref={(e) => (el.current.root = e)}>
        <div class="coo-shadow" ref={(e) => (el.current.shadow = e)} style={{ top: `${(meta.groundY / meta.height) * 100}%` }} />
        <div class="coo-jump" ref={(e) => (el.current.jump = e)}>
          <div class="coo-flip" ref={(e) => (el.current.flip = e)} style={{ transformOrigin: origin }}>
            <div class="coo-body" ref={(e) => (el.current.body = e)} style={{ transformOrigin: origin }}>
              <CooShoes wear={wear} reg={(n, e) => { el.current[`w_${n}`] = e; if (e) requestAnimationFrame(placeWear); }} />
              {clips?.canvas && (() => { const c = clips.canvas, fx = meta.footX ?? meta.width / 2, k = (meta.body || 288) / c.body;
                const box = clips.clips?.idle?.box || [0, 0, c.width, c.height];   // every clip shares the idle clip's box for now
                return <video ref={(e) => (el.current.v = e)} class="coo-clip" muted playsInline preload="auto" disablePictureInPicture aria-hidden="true"
                  style={{ left: `${((fx - (c.footX - box[0]) * k) / meta.width) * 100}%`, top: `${((meta.groundY - (c.groundY - box[1]) * k) / meta.height) * 100}%`, width: `${((box[2] * k) / meta.width) * 100}%`, height: `${((box[3] * k) / meta.height) * 100}%` }} />; })()}
              <CooWear wear={wear} reg={(n, e) => { el.current[`w_${n}`] = e; if (e) requestAnimationFrame(placeWear); }} />
              <button type="button" class="coo-breathe" style={{ transformOrigin: origin, aspectRatio: `${meta.width} / ${meta.height}` }} aria-label="Coo" tabIndex={-1}
                onClick={() => cooReact('tap')}>
                <img ref={(e) => (el.current.a = e)} src={`./mascot/${framesDir(shod)}/${P.idle}.webp`} alt="" draggable={false} />
                <img ref={(e) => (el.current.b = e)} src={`./mascot/${framesDir(shod)}/${P.idle}.webp`} alt="" draggable={false} style={{ opacity: 0 }} />
              </button>
            </div>
          </div>
        </div>
        {wear.friend && wear.friend !== 'none' && <span class="coo-friend"><Art name={`coo-friend-${wear.friend}`} emoji={part('friend', wear.friend)[2]} /></span>}
        <div class="coo-fxhost" ref={(e) => (el.current.fx = e)} />
      </div>
    </div>
  );
}

/** Coo's outfit, drawn over him inside his moving body so it squashes, hops and turns with him. Each piece is
 *  pinned to his head, eyes, neck or feet for the pose or clip frame on screen (placeWear, anchors.json). */
/** Shoes go UNDER his body (he's drawn without legs while wearing them), so they look like his own feet. */
function CooShoes({ wear, reg }) {
  const feet = wear.feet && wear.feet !== 'none' && part('feet', wear.feet);
  if (!feet) return null;
  return (
    <div class="coo-wear coo-under" aria-hidden="true">
      <span class="cw-foot l" ref={(e) => reg('fl', e)}><Art name={`coo-feet-${feet[0]}`} emoji={feet[2]} /></span>
      <span class="cw-foot r" ref={(e) => reg('fr', e)}><Art name={`coo-feet-${feet[0]}`} emoji={feet[2]} /></span>
    </div>
  );
}

function CooWear({ wear, reg }) {
  const at = (slot) => wear[slot] && wear[slot] !== 'none' && part(slot, wear[slot]);
  const hat = at('hat'), face = at('face'), neck = at('neck');
  return (
    <div class="coo-wear" aria-hidden="true">
      {neck && <span class="cw-neck" ref={(e) => reg('neck', e)}><Art name={`coo-neck-${neck[0]}`} emoji={neck[2]} /></span>}
      {face && <span class="cw-face" ref={(e) => reg('face', e)}><Art name={`coo-face-${face[0]}`} emoji={face[2]} /></span>}
      {hat && <span class="cw-hat" ref={(e) => reg('hat', e)}><Art name={`coo-hat-${hat[0]}`} emoji={hat[2]} /></span>}
    </div>
  );
}
