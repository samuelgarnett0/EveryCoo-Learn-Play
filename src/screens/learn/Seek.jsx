// Find Coo: Coo is hiding in a busy picture; each level is busier, Coo smaller, and later there are other
// birds to fool you. Spot them all: eight things to find in one picture, ticked off along the bottom.
// Pictures are made from a fixed seed per level, so a level is always the same picture.
import { useState, useMemo, useEffect, useRef } from 'preact/hooks';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { logAnswer } from '../../lib/playlog.js';

export const THEMES = [
  { id: 'park', name: 'In the park', bg: ['#cfe3c0', '#a9c98f'], fill: '🌳🌲🌷🌼🐕🧺⚽🛝🚲🧒👧👦🧑👵👴🐿️🦆🍦🪁🎈🌸🍂🪨🐞🦋🧸🎾'.match(/\p{Extended_Pictographic}\uFE0F?/gu) },
  { id: 'beach', name: 'At the beach', bg: ['#cde6ef', '#efe0b8'], fill: '🏖️⛱️🐚🦀🌊🏄🧒👧👦🧑🐠🐬🪣🍦⛵🦭🐙🌴🩱🩳🕶️🐢🎏🪸🥥'.match(/\p{Extended_Pictographic}\uFE0F?/gu) },
  { id: 'farm', name: 'On the farm', bg: ['#e3e6c0', '#c9b98f'], fill: '🐄🐖🐑🐐🐓🐤🐴🦆🚜🌾🌽🥕🍎🏡🧑‍🌾🐕🐈🪣🌻🥚🐇🐝🌳🪵'.match(/\p{Extended_Pictographic}(\u200D\p{Extended_Pictographic})?\uFE0F?/gu) },
  { id: 'town', name: 'In the town', bg: ['#dcd8e6', '#c7c2b4'], fill: '🏠🏪🏫🚗🚌🚕🚲🛴🚦🧑👩👨🧒👧👵👴🐕🛒🎈🍞🧁☕📮🌳🚒🚓'.match(/\p{Extended_Pictographic}\uFE0F?/gu) },
  { id: 'sea', name: 'Under the sea', bg: ['#a8cfe0', '#5f8fae'], fill: '🐠🐟🐡🦈🐙🦑🦀🦞🐢🐬🐳🪼🐚🪸🌿⚓💎🦐🫧🐋'.match(/\p{Extended_Pictographic}\uFE0F?/gu) },
  { id: 'space', name: 'In space', bg: ['#2b3150', '#4a4f78'], fill: '🚀🛸🪐🌙⭐🌟☄️👽🛰️🌍👩‍🚀🔭🌌✨'.match(/\p{Extended_Pictographic}(\u200D\p{Extended_Pictographic})?\uFE0F?/gu) },
];
const DECOYS = ['🐦', '🐤', '🐧', '🦜', '🕊️', '🐥'];
export const LEVELS = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, theme: THEMES[i % THEMES.length] }));

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Lay out a picture: a jittered grid of things, a few overlapping. */
function scene(level, mode) {
  const r = rng(level * 7919 + (mode === 'spot' ? 17 : 0)), th = LEVELS[(level - 1) % LEVELS.length].theme;
  const n = mode === 'coo' ? 14 + level * 9 : 30 + level * 6;
  const cols = Math.ceil(Math.sqrt(n * 16 / 9)), rows = Math.ceil(n / cols);
  const items = [];
  const size = mode === 'coo' ? Math.max(4.2, 9 - level * 0.5) : Math.max(5, 8 - level * 0.3);   // % of the picture's width
  for (let k = 0; k < cols * rows && items.length < n; k++) {
    const c = k % cols, rw = Math.floor(k / cols);
    items.push({ e: th.fill[Math.floor(r() * th.fill.length)], x: ((c + 0.15 + r() * 0.7) / cols) * 100, y: ((rw + 0.15 + r() * 0.7) / rows) * 100, s: size * (0.8 + r() * 0.5), rot: (r() - 0.5) * 30, flip: r() < 0.5 });
  }
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  if (mode === 'coo') {
    if (level >= 3) for (let d = 0; d < Math.min(8, level - 1); d++) items[d + 1].e = DECOYS[d % DECOYS.length];
    const coo = items[0];   // first in the list = drawn first, so later things can overlap him a little
    return { th, items: items.slice(1), coo: { x: coo.x, y: coo.y, s: size * (level < 4 ? 1.3 : 1.05) } };
  }
  // spot: eight different things that appear once; the rest never use them
  const counts = {}; items.forEach((it) => { counts[it.e] = (counts[it.e] || 0) + 1; });
  const pool = [...new Set(th.fill)];
  const targets = pool.sort(() => r() - 0.5).slice(0, Math.min(8, pool.length - 3));
  const others = pool.filter((e) => !targets.includes(e));
  items.forEach((it) => { if (targets.includes(it.e)) it.e = others[Math.floor(r() * others.length)]; });
  targets.forEach((e, i) => Object.assign(items[i * 3], { e, target: true }));
  return { th, items, targets };
}

export function Seek({ mode, levelId, onNext }) {
  const level = Number(levelId) || 1;
  const sc = useMemo(() => scene(level, mode), [level, mode]);
  const [found, setFound] = useState([]);
  const [miss, setMiss] = useState(null);
  const started = useRef(Date.now());
  const done = mode === 'coo' ? found.length > 0 : found.length === sc.targets.length;
  useEffect(() => { const t = setTimeout(() => say(mode === 'coo' ? `${sc.th.name}. Where's Coo?` : `${sc.th.name}. Can you find all ${sc.targets.length} things?`), 400); return () => clearTimeout(t); }, []);
  useEffect(() => { if (done) { haptic('success'); logAnswer(`${mode === 'coo' ? 'find coo' : 'spot all'} ${level}`, true, Date.now() - started.current); } }, [done]);

  const tapThing = (it, ev) => {
    if (done) return;
    if (mode === 'spot' && it.target && !found.includes(it.e)) { haptic('light'); const f = [...found, it.e]; setFound(f); say(f.length === sc.targets.length ? 'You found them all! Brilliant!' : 'Found it!'); return; }
    const b = ev.currentTarget.closest('.sk-pic').getBoundingClientRect();
    setMiss({ x: ((ev.clientX - b.left) / b.width) * 100, y: ((ev.clientY - b.top) / b.height) * 100, k: Date.now() });
    if (mode === 'coo' && DECOYS.includes(it.e)) say('That bird isn\'t Coo! Look for his scarf');
  };
  const tapCoo = () => { if (done) return; haptic('light'); setFound(['coo']); say('You found Coo! Peekaboo!'); };
  return (
    <div class="sk-wrap">
      <div class="sk-pic" style={{ '--a': sc.th.bg[0], '--b': sc.th.bg[1] }}>
        {mode === 'coo' && <img class={`sk-coo ${done ? 'found' : ''}`} src="mascot/frames/s1-idle.webp" alt="" style={{ left: `${sc.coo.x}%`, top: `${sc.coo.y}%`, width: `${sc.coo.s}%` }} onClick={tapCoo} />}
        {sc.items.map((it, i) => (
          <span key={i} class={`sk-it ${it.target && found.includes(it.e) ? 'got' : ''}`} style={{ left: `${it.x}%`, top: `${it.y}%`, fontSize: `${it.s}cqw`, '--r': `${it.rot}deg`, '--f': it.flip ? -1 : 1 }} onClick={(ev) => { ev.stopPropagation(); tapThing(it, ev); }}>{it.e}</span>
        ))}
        {miss && <span key={miss.k} class="sk-miss" style={{ left: `${miss.x}%`, top: `${miss.y}%` }}>?</span>}
        {done && <div class="sk-done"><span>🎉</span>{onNext && <button type="button" class="rt-btn go" {...kidTap(onNext)}>Next ➡</button>}</div>}
      </div>
      {mode === 'spot' && (
        <div class="sk-list">{sc.targets.map((e) => <span key={e} class={`sk-want ${found.includes(e) ? 'got' : ''}`}>{e}</span>)}</div>
      )}
    </div>
  );
}
