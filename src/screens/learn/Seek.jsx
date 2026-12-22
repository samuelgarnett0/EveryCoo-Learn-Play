// Find Coo: Coo is hiding in a busy picture; each level is busier, Coo smaller, and later there are other
// birds to fool you. Spot them all: eight things to find in one picture, ticked off along the bottom.
// Pictures are made from a fixed seed per level, so a level is always the same picture.
import { useState, useMemo, useEffect, useRef } from 'preact/hooks';
import { Art } from '../../lib/art.jsx';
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
const DECOYS = ['🐦', '🐤', '🐧', '🦜', '🕊️', '🐥', 'bird-blue-tit', 'bird-sparrow', 'bird-pigeon', 'bird-wren', 'bird-blue-bird'];   // the drawn ones by name
const FAKE_HUES = ['hue-rotate(170deg)', 'hue-rotate(250deg)', 'grayscale(1) brightness(1.05)', 'hue-rotate(90deg)', 'hue-rotate(300deg) saturate(1.4)'];
export const LEVELS = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, theme: THEMES[i % THEMES.length] }));

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Lay out a picture: a jittered grid of things, a few overlapping. */
function scene(level, mode) {
  const r = rng(level * 7919 + (mode === 'spot' ? 17 : 0)), th = LEVELS[(level - 1) % LEVELS.length].theme;
  // Find Coo gets properly hard: up to ~250 things, overlapping, Coo down to a few % of the picture
  const n = mode === 'coo' ? Math.round(30 + level * level * 2.2 + level * 4) : 30 + level * 6;
  const cols = Math.ceil(Math.sqrt(n * 16 / 9)), rows = Math.ceil(n / cols);
  const items = [];
  const size = mode === 'coo' ? Math.max(3.2, 8.5 - level * 0.55) : Math.max(5, 8 - level * 0.3);   // % of the picture's width
  for (let k = 0; k < cols * rows && items.length < n; k++) {
    const c = k % cols, rw = Math.floor(k / cols);
    items.push({ e: th.fill[Math.floor(r() * th.fill.length)], x: ((c + 0.15 + r() * 0.7) / cols) * 100, y: ((rw + 0.15 + r() * 0.7) / rows) * 100, s: size * (0.8 + r() * 0.5), rot: (r() - 0.5) * 30, flip: r() < 0.5 });
  }
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  if (mode === 'coo') {
    if (level >= 3) for (let d = 0; d < Math.min(14, level + 1); d++) items[d + 1].e = DECOYS[d % DECOYS.length];
    const coo = items[0], cs = size * (level < 3 ? 1.25 : level < 6 ? 1 : 0.85);
    // fake Coos: the same bird with a different-coloured scarf (and body tint), from level 2
    const fakes = level < 2 ? [] : items.slice(20, 20 + Math.min(24, level * 2 + (level > 5 ? level : 0))).map((it, i) => {
      it.fake = true; return { x: it.x, y: it.y, s: cs * (0.9 + r() * 0.2), hue: FAKE_HUES[i % FAKE_HUES.length], flip: r() < 0.5 };
    });
    // from level 4, a thing or two sits over part of Coo
    const cover = [];
    if (level >= 4) for (let k = 0; k < (level >= 7 ? 2 : 1); k++) {
      const a = r() * Math.PI * 2, d = cs * (0.38 - level * 0.012);
      cover.push({ e: th.fill[Math.floor(r() * th.fill.length)], x: coo.x + Math.cos(a) * d, y: coo.y + Math.sin(a) * d * 1.6, s: cs * 1.05, rot: (r() - 0.5) * 30, flip: r() < 0.5 });
    }
    return { th, items: [...items.slice(1).filter((it) => !it.fake), ...cover], fakes, coo: { x: coo.x, y: coo.y, s: cs } };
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
  const [zoom, setZoom] = useState(false);
  const [hint, setHint] = useState(0);
  const misses = useRef(0);
  const started = useRef(Date.now());
  const done = mode === 'coo' ? found.length > 0 : found.length === sc.targets.length;
  useEffect(() => { const t = setTimeout(() => say(mode === 'coo' ? `${sc.th.name}. Where's Coo?` : `${sc.th.name}. Can you find all ${sc.targets.length} things?`), 400); return () => clearTimeout(t); }, []);
  useEffect(() => { if (done) { haptic('success'); logAnswer(`${mode === 'coo' ? 'find coo' : 'spot all'} ${level}`, true, Date.now() - started.current); } }, [done]);

  const tapThing = (it, ev) => {
    if (done) return;
    if (mode === 'spot' && it.target && !found.includes(it.e)) { haptic('light'); const f = [...found, it.e]; setFound(f); say(f.length === sc.targets.length ? 'You found them all! Brilliant!' : 'Found it!'); return; }
    const b = ev.currentTarget.closest('.sk-in').getBoundingClientRect();
    setMiss({ x: ((ev.clientX - b.left) / b.width) * 100, y: ((ev.clientY - b.top) / b.height) * 100, k: Date.now() });
    misses.current++;
    if (mode === 'coo' && (it.fake || DECOYS.includes(it.e))) say(it.fake ? 'That\'s not Coo! Coo\'s scarf is orange' : 'That bird isn\'t Coo! Look for his orange scarf');
  };
  const tapCoo = () => { if (done) return; haptic('light'); setFound(['coo']); say('You found Coo! Peekaboo!'); };
  return (
    <div class="sk-wrap">
      <div class={`sk-pic ${zoom ? 'zoom' : ''}`} style={{ '--a': sc.th.bg[0], '--b': sc.th.bg[1] }}>
       <div class="sk-in">
        {mode === 'coo' && <img class={`sk-coo ${done ? 'found' : ''}`} src="mascot/frames/s1-idle.webp" alt="" style={{ left: `${sc.coo.x}%`, top: `${sc.coo.y}%`, width: `${sc.coo.s}%` }} onClick={tapCoo} />}
        {mode === 'coo' && sc.fakes.map((f, i) => (
          <img key={`f${i}`} class="sk-coo fake" src="mascot/frames/s1-idle.webp" alt="" style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}%`, filter: f.hue, scale: f.flip ? '-1 1' : '1' }} onClick={(ev) => { ev.stopPropagation(); tapThing({ fake: true }, ev); }} />
        ))}
        {sc.items.map((it, i) => (
          <span key={i} data-tap style={{ '--d': `${(i * 0.37) % 4}s` }} class={`${i % 3 === 0 ? 'sk-live ' : ''}sk-it ${it.target && found.includes(it.e) ? 'got' : ''}`} style={{ left: `${it.x}%`, top: `${it.y}%`, fontSize: `${it.s}cqw`, '--r': `${it.rot}deg`, '--f': it.flip ? -1 : 1 }} onClick={(ev) => { ev.stopPropagation(); tapThing(it, ev); }}><Art emoji={it.e} class="sk-art" /></span>
        ))}
        {miss && <span key={miss.k} class="sk-miss" style={{ left: `${miss.x}%`, top: `${miss.y}%` }}>?</span>}
        {hint > 0 && mode === 'coo' && <span key={hint} class="sk-hint" style={{ left: `${sc.coo.x + ((hint * 37) % 13) - 6}%`, top: `${sc.coo.y + ((hint * 53) % 15) - 7}%` }} />}
       </div>
      </div>
        {!done && <div class="sk-tools">
          <button type="button" class={`rt-btn ${zoom ? 'on' : ''}`} {...kidTap(() => { haptic('light'); setZoom(!zoom); })} aria-label={zoom ? 'Zoom out' : 'Zoom in'}>{zoom ? '➖' : '🔍'}</button>
          {mode === 'coo' && <button type="button" class="rt-btn" {...kidTap(() => { haptic('light'); setHint((h) => h + 1); say('Coo is somewhere in the circle'); })} aria-label="A clue"><Art name="ui-hint" emoji="💡" class="ico" /></button>}
        </div>}
        {done && <div class="sk-done"><span>🎉</span>{onNext && <button type="button" class="rt-btn go" {...kidTap(onNext)}>Next ➡</button>}</div>}
      {mode === 'spot' && (
        <div class="sk-list">{sc.targets.map((e) => <span key={e} class={`sk-want ${found.includes(e) ? 'got' : ''}`}>{e}</span>)}</div>
      )}
    </div>
  );
}
