// Coo, the mascot. Frames are cut from branding/mascot-sheets by scripts/cut-mascot.py into
// public/mascot/frames (all on one canvas, ground shadow in the same place, so swapping frames never jumps).
// On the home screen Coo potters about by himself: idles, then picks something to do at random – wave, walk
// somewhere, hop, spin, play peekaboo, draw, think… At night he's sleepier. Tap him and he reacts.
// In the games he cheers right answers and has a little think after a wrong one (cooReact from playlog.js).
import { useState, useEffect, useRef } from 'preact/hooks';

const F = (sheet, ...names) => names.map((n) => `s${sheet}-${n}`);
const rep = (a, n) => Array.from({ length: n }, () => a).flat();
// [frames, frames per second, how often to pick it (day, night), moves?]
export const CLIPS = {
  wave:     { f: F(4, 'raise', 'high', 'left', 'right', 'left2', 'right', 'left2', 'right', 'settle'), fps: 7, w: [5, 2] },
  hello:    { f: F(2, 'prep', 'lift', 'high', 'wave-out', 'wave-in', 'wave-out', 'wave-in', 'relax', 'idle'), fps: 7, w: [3, 1] },
  walk:     { f: F(4, 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7', 'walk8', 'walk9', 'walk10', 'walk11', 'walk12'), fps: 11, loop: true, move: 'walk', w: [6, 2] },
  walk2:    { f: F(3, 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6'), fps: 8, loop: true, move: 'walk', w: [2, 1] },
  run:      { f: F(5, 'run1', 'run2', 'run3', 'run4', 'run5', 'run6', 'run7', 'run8', 'run9', 'run10', 'run11', 'run12'), fps: 14, loop: true, move: 'run', w: [2, 0] },
  hop:      { f: F(4, 'crouch', 'takeoff', 'ascend', 'apex', 'descend', 'land', 'land'), fps: 10, w: [4, 1] },
  bigHop:   { f: F(2, 'crouch', 'launch', 'ascend', 'apex', 'drop', 'land'), fps: 9, w: [2, 0] },
  flap:     { f: rep(F(5, 'fly1', 'fly2', 'fly3', 'fly4', 'fly5', 'fly6'), 2), fps: 12, w: [2, 0] },
  flutter:  { f: F(3, 'flutter', 'idle', 'flutter', 'idle', 'flutter'), fps: 6, w: [1, 0] },
  spin:     { f: F(5, 'spin-prep', 'spin-turn', 'spin-finish', 'leap', 'ta-da', 'ta-da', 'bow', 'bow'), fps: 7, w: [2, 0] },
  peekaboo: { f: [...F(3, 'hide-eyes', 'hide-eyes', 'hide-eyes', 'peeking', 'peeking', 'hide-eyes', 'hide-eyes', 'peekaboo', 'peekaboo', 'giggle', 'giggle')], fps: 5, w: [3, 1] },
  point:    { f: F(2, 'turn', 'reach', 'point', 'hold', 'hold', 'hold', 'relax', 'return'), fps: 6, w: [2, 1] },
  think:    { f: F(2, 'wonder', 'wonder', 'think', 'think', 'think', 'idea', 'idea', 'idea'), fps: 4, w: [2, 1] },
  draw:     { f: F(3, 'take-crayon', 'start-line', 'drawing', 'drawing', 'trace-done', 'flourish', 'proud', 'proud'), fps: 4, w: [2, 1] },
  clap:     { f: [...F(2, 'clap'), ...F(1, 'clapping'), ...F(2, 'clap'), ...F(1, 'clapping'), ...F(2, 'clap')], fps: 6, w: [1, 0] },
  scratch:  { f: F(3, 'scratch-head', 'scratch-head', 'listening', 'listening', 'wink'), fps: 3, w: [2, 1] },
  read:     { f: F(1, 'reading'), fps: 1, hold: 4000, w: [1, 3] },
  count:    { f: F(1, 'counting'), fps: 1, hold: 2200, w: [1, 0] },
  lean:     { f: F(3, 'lean-in', 'lean-in', 'wink'), fps: 3, w: [1, 1] },
  yawn:     { f: F(3, 'yawn', 'yawn', 'yawn', 'cozy-wave', 'cozy-wave'), fps: 2, w: [0, 5] },
  // reactions (not picked at random)
  cheer:    { f: [...F(1, 'hooray', 'yay'), ...F(2, 'bounce'), ...F(1, 'well-done')], fps: 4, w: [0, 0] },
  giggle:   { f: F(3, 'giggle', 'wink', 'giggle'), fps: 4, w: [0, 0] },
  oops:     { f: F(3, 'scratch-head', 'listening'), fps: 2, w: [0, 0] },
  yourTurn: { f: F(3, 'your-turn', 'your-turn', 'your-turn'), fps: 2, w: [0, 0] },
};
const IDLE = 's1-idle';
const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let meta = null;
const ready = fetch('./mascot/frames.json').then((r) => (r.ok ? r.json() : null)).then((m) => {
  meta = m;
  if (m) m.frames.forEach((f) => { const i = new Image(); i.src = `./mascot/frames/${f}.webp`; });   // warm the cache
}).catch(() => {});

// games tell Coo how it's going
const listeners = new Set();
export function cooReact(what) { listeners.forEach((f) => f(what)); }

function pickClip(roam) {
  const n = isNight() ? 1 : 0;
  const list = Object.entries(CLIPS).filter(([, c]) => c.w[n] > 0 && (roam || !c.move));
  let r = Math.random() * list.reduce((t, [, c]) => t + c.w[n], 0);
  for (const [k, c] of list) { r -= c.w[n]; if (r <= 0) return k; }
  return 'wave';
}

/** roam: wander the width of the parent. size: CSS height. In a game, set roam={false}. */
export function Coo({ roam = true, size = '160px', onTap, class: cls = '' }) {
  const [, setReady] = useState(0);
  const [frame, setFrame] = useState(IDLE);
  const [x, setX] = useState(50);              // percent of the stage width
  const [flip, setFlip] = useState(false);
  const [glide, setGlide] = useState(0);       // ms for the current walk
  const run = useRef(0);                        // bumps to cancel what's playing
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  const play = (name, then) => {
    const c = CLIPS[name]; const me = ++run.current; clear();
    if (reduced()) { setFrame(c.f[Math.floor(c.f.length / 2)]); later(() => me === run.current && then?.(), 2500); return; }
    let ms = 0;
    if (c.move) {
      const to = 12 + Math.random() * 76, dist = Math.abs(to - x);
      if (dist < 12) { play('wave', then); return; }
      ms = dist * (c.move === 'run' ? 22 : 55);
      setFlip(to < x); setGlide(ms); setX(to);
    }
    const step = 1000 / c.fps;
    const total = c.move ? Math.max(ms, step * c.f.length) : c.hold || step * c.f.length;
    let i = 0;
    const tick = () => {
      if (me !== run.current) return;
      setFrame(c.f[i % c.f.length]); i++;
      if (i * step < total && (c.loop || i < c.f.length || c.hold)) later(tick, c.hold && c.f.length === 1 ? total : step);
      else later(() => { if (me !== run.current) return; setFrame(IDLE); setGlide(0); then?.(); }, step);
    };
    tick();
  };

  // the idle → something → idle loop
  const live = () => {
    const me = ++run.current; clear(); setFrame(IDLE);
    const rest = (isNight() ? 4000 : 1500) + Math.random() * (isNight() ? 7000 : 4000);
    later(() => { if (me === run.current) play(pickClip(roam), live); }, rest);
  };

  useEffect(() => {
    ready.then(() => { setReady(1); if (meta) { play('hello', live); } });
    const react = (what) => play({ right: 'cheer', wrong: 'oops', done: 'spin', start: 'yourTurn' }[what] || 'giggle', live);
    listeners.add(react);
    return () => { run.current++; clear(); listeners.delete(react); };
  }, []);

  if (!meta) return null;
  return (
    <div class={`coo-stage ${cls}`} style={{ '--coo-h': size }}>
      <button type="button" class="coo" aria-label="Coo" tabIndex={-1}
        style={{ left: `${x}%`, transition: glide ? `left ${glide}ms linear` : 'none' }}
        onClick={() => { play(Math.random() < .5 ? 'giggle' : 'peekaboo', live); onTap?.(); }}>
        <img src={`./mascot/frames/${frame}.webp`} alt="" draggable={false} style={{ transform: flip ? 'scaleX(-1)' : 'none', aspectRatio: `${meta.width} / ${meta.height}` }} />
      </button>
    </div>
  );
}
