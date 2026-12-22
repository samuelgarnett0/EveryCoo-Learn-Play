// Sticker book: peel a sticker off the sheet at the bottom (its corner really curls up), carry it, and press
// it onto the page, where it lands with a puff. The stickers are puffy foam ones: domed, with a thick edge,
// and they squash under a finger and spring back. The light comes from the room: tilt the phone and the
// shine slides across them, and the sparkly (holographic) ones shift colour, like the real thing.
// Tap a sticker to hear its name; drag it back to the sheet to peel it off. Each child's pages are kept.
import { useState, useRef, useEffect } from 'preact/hooks';
import { useStore, setState, currentChild } from '../../lib/store.js';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { useArt } from '../../lib/art.jsx';
import { oneFinger } from '../../ui/touchGuard.js';

// pages: a scene, and the stickers on its sheet [word, emoji]
export const PAGES = [
  { id: 'farm', icon: '🐮', label: 'On the farm', stickers: [['dog', '🐶'], ['cat', '🐱'], ['cow', '🐮'], ['pig', '🐷'], ['sheep', '🐑'], ['duck', '🦆'], ['horse', '🐴'], ['chicken', '🐔'], ['frog', '🐸'], ['tractor', '🚜'], ['tree', '🌳'], ['sun', '☀️']] },
  { id: 'wild', icon: '🦁', label: 'Wild animals', stickers: [['lion', '🦁'], ['elephant', '🐘'], ['monkey', '🐵'], ['bear', '🐻'], ['bee', '🐝'], ['bird', '🐦'], ['fish', '🐟'], ['mouse', '🐭'], ['rabbit', '🐇'], ['tree', '🌳'], ['sunflower', '🌻']] },
  { id: 'picnic', icon: '🍓', label: 'Picnic', stickers: [['banana', '🍌'], ['apple', '🍎'], ['bread', '🍞'], ['cheese', '🧀'], ['milk', '🥛'], ['biscuit', '🍪'], ['carrot', '🥕'], ['strawberry', '🍓'], ['egg', '🥚'], ['pasta', '🍝'], ['grapes', '🍇'], ['ice cream', '🍦'], ['juice', '🧃'], ['cereal', '🥣'], ['teddy', '🧸'], ['ball', '⚽']] },
  { id: 'room', icon: '🧸', label: 'My room', stickers: [['bed', '🛏️'], ['chair', '🪑'], ['teddy', '🧸'], ['book', '📚'], ['ball', '⚽'], ['shoes', '👟'], ['socks', '🧦'], ['hat', '🧢'], ['coat', '🧥'], ['t-shirt', '👕'], ['pyjamas', '👕'], ['crown', '👑'], ['cup', '🥤'], ['door', '🚪'], ['bath', '🛁'], ['potty', '🚽']] },
  { id: 'road', icon: '🚌', label: 'On the road', stickers: [['car', '🚗'], ['bus', '🚌'], ['train', '🚂'], ['aeroplane', '✈️'], ['bike', '🚲'], ['tractor', '🚜'], ['fire engine', '🚒'], ['boat', '⛵'], ['van', '🚐'], ['tree', '🌳'], ['dog', '🐶']] },
  { id: 'garden', icon: '🌻', label: 'In the garden', stickers: [['flower', '🌸'], ['sunflower', '🌻'], ['tree', '🌳'], ['sun', '☀️'], ['rainbow', '🌈'], ['kite', '🪁'], ['umbrella', '☂️'], ['bee', '🐝'], ['bird', '🐦'], ['rabbit', '🐇'], ['frog', '🐸'], ['moon', '🌙'], ['star', '⭐']] },
];
const MAX = 40;          // stickers per page; the oldest comes off when it's full
const SPARKLY = 0.22;    // chance a sticker comes off the sheet sparkly
const PEEL_HOLD = 0.16;  // how curled a sticker stays while it's carried

/** One sticker: puffy, glossy, maybe sparkly; `peel` (0 to 1) curls its bottom-right corner up. */
function Sticker({ src, emoji, shiny, peel = 0, size, delay = 0 }) {
  const p = Math.max(0, Math.min(1, peel)) * 0.5;      // fold depth, as a share of the sticker's box
  const c = 2 - p;
  const main = p > 0.001 ? `polygon(0 0, 100% 0, 100% ${(1 - p) * 100}%, ${(1 - p) * 100}% 100%, 0 100%)` : 'none';
  const mask = src ? { WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` } : null;
  const rim = src ? { WebkitMaskImage: `url("${src}"), url("${src}")`, maskImage: `url("${src}"), url("${src}")` } : null;
  return (
    <span class={`stk ${shiny ? 'shiny' : ''} ${src ? '' : 'emoji'}`} style={{ '--sz': `${size}px`, '--dl': `${delay}s` }}>
      <span class="stk-face" style={{ clipPath: main }}>
        {src ? <img src={src} alt="" draggable={false} /> : <span class="stk-emo">{emoji}</span>}
        {src && (
          // foam: a soft shadow on the side away from the light and a soft shine on the side towards it
          <span class="stk-shade" style={mask}><span class="stk-blur">
            <span class="stk-rim dark" style={rim} /><span class="stk-rim light" style={rim} />
          </span></span>
        )}
        {src && <span class="stk-shine" style={mask} />}
        {src && shiny && <span class="stk-holo" style={mask} />}
      </span>
      {/* the folded-back corner: the white back of the sticker, mirrored over the fold line */}
      {p > 0.001 && (src
        ? <img class="stk-flap" src={src} alt="" draggable={false} style={{ clipPath: `polygon(100% ${(1 - p) * 100}%, 100% 100%, ${(1 - p) * 100}% 100%)`, transform: `matrix(0,-1,-1,0,${c * size},${c * size})` }} />
        : null)}
    </span>
  );
}

export function StickerBook({ pageId = 'farm' }) {
  const page = PAGES.find((p) => p.id === pageId) || PAGES[0];
  const art = useArt();
  const kid = useStore(currentChild);
  const placed = kid?.stickerBook?.[page.id] || [];
  const [held, setHeld] = useState(null);     // the sticker being carried
  const [puffs, setPuffs] = useState([]);     // little clouds where a sticker landed
  const [landed, setLanded] = useState(null); // the sticker that just landed (for its squash)
  const pageEl = useRef(null), sheetEl = useRef(null), drag = useRef(null), raf = useRef(0), wrapEl = useRef(null);
  const fg = useRef(oneFinger(500)).current;   // the finger carrying a sticker keeps it, whatever the other hand does
  const [press, setPress] = useState(null);   // the sticker a finger is pressing (it squashes)
  useTilt(wrapEl);

  useEffect(() => { setTimeout(() => say(`${page.label}! Peel off a sticker and stick it on.`), 400); }, [page.id]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const save = (list) => kid && setState((s) => ({ children: s.children.map((c) => (c.id === kid.id ? { ...c, stickerBook: { ...(c.stickerBook || {}), [page.id]: list.slice(-MAX) } } : c)) }));
  const pageSize = () => { const r = pageEl.current?.getBoundingClientRect(); return r ? Math.min(r.width, r.height) * 0.3 : 120; };

  // peel animation: the corner curls from flat to `to` over `ms`
  const animatePeel = (from, to, ms, then) => {
    const t0 = performance.now();
    cancelAnimationFrame(raf.current);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3;
      setHeld((h) => (h ? { ...h, peel: from + (to - from) * e, lift: to > from ? e : 1 - e } : h));
      if (k < 1) raf.current = requestAnimationFrame(step); else then?.();
    };
    raf.current = requestAnimationFrame(step);
  };

  // pointer down on a sticker on the sheet, or on the page
  const down = (ev, s, fromIdx) => {
    ev.preventDefault();
    if (drag.current?.moved || !fg.down(ev)) return;
    const el = ev.currentTarget.getBoundingClientRect();
    setPress(fromIdx == null ? `t-${s.k}` : `p-${fromIdx}`);
    haptic('light');   // the foam gives under the finger
    drag.current = { s, fromIdx, x0: ev.clientX, y0: ev.clientY, cx: el.left + el.width / 2, cy: el.top + el.height / 2, moved: false, id: ev.pointerId };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  };
  const move = (ev) => {
    const d = drag.current;
    if (!d || d.id !== ev.pointerId) return;
    fg.move(ev);
    if (!d.moved) {
      if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 8) return;
      // start the peel: the sticker comes off where it was, then follows the finger
      d.moved = true;
      setPress(null);
      haptic('light');
      const size = pageSize() * (d.s.sc || 1);
      const shiny = d.fromIdx == null ? Math.random() < SPARKLY : d.s.shiny;
      d.dx = d.cx - d.x0; d.dy = d.cy - d.y0;
      if (d.fromIdx != null) save(placed.filter((_, i) => i !== d.fromIdx));
      setHeld({ k: d.s.k, e: d.s.e, shiny, size, x: d.cx, y: d.cy, peel: 0, lift: 0, tilt: 0, r: d.s.r || 0, sc: d.s.sc || 1 });
      animatePeel(0, 1, 260, () => animatePeel(1, PEEL_HOLD, 220));
      if (shiny) say('Ooh, a sparkly one!');
    }
    const x = ev.clientX + d.dx * 0.4, y = ev.clientY + d.dy * 0.4;   // drifts under the finger as it lifts
    setHeld((h) => (h ? { ...h, tilt: Math.max(-14, Math.min(14, (x - h.x) * 0.9)), x, y } : h));
  };
  const up = (ev) => {
    const d = drag.current;
    if (!d || d.id !== ev.pointerId) return;
    fg.up(ev);
    drag.current = null;
    if (!d.moved) { // a squeeze: it springs back up, and says its name
      say(d.s.k);
      setPress(null);
      setTimeout(() => haptic('light'), 60);     // ...and springs back up: a second soft bump
      setTimeout(() => haptic('light'), 190);
      setLanded(d.fromIdx != null ? `${d.fromIdx}-tap-${Date.now()}` : `t-${d.s.k}-${Date.now()}`);
      return;
    }
    const h = held; cancelAnimationFrame(raf.current);
    const r = pageEl.current.getBoundingClientRect(), sheet = sheetEl.current.getBoundingClientRect();
    const onPage = h && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom && ev.clientY < sheet.top;
    setHeld(null);
    if (!h) return;
    if (onPage) {
      const s = { k: h.k, e: h.e, x: ((h.x - r.left) / r.width) * 100, y: ((h.y - r.top) / r.height) * 100, r: Math.round(h.tilt * 0.6 + (Math.random() * 10 - 5)), sc: h.sc, shiny: h.shiny };
      const list = [...placed, s].slice(-MAX);
      save(list);
      setLanded(`${list.length - 1}-${Date.now()}`);
      const id = Date.now();
      setPuffs((p) => [...p, { id, x: h.x - r.left, y: h.y - r.top, size: h.size }]);
      setTimeout(() => setPuffs((p) => p.filter((q) => q.id !== id)), 700);
      haptic('medium');
      if (d.fromIdx == null) say(h.k);
    } else haptic('light'); // dropped back on the sheet: it's gone back
  };

  const landedIdx = landed && !landed.startsWith('t-') ? Number(landed.split('-')[0]) : -1, tapped = landed?.includes('tap');
  return (
    <div class="sb-wrap" ref={wrapEl} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div class={`sb-page sb-${page.id}`} ref={pageEl} style={art(`bg-sticker-${page.id}`) ? { backgroundImage: `url("${art(`bg-sticker-${page.id}`)}")` } : null}>
        {placed.map((s, i) => (
          <button type="button" key={`${i}-${s.k}-${s.x}`} class={`sb-on ${press === `p-${i}` ? 'press' : i === landedIdx ? (tapped ? 'tap' : 'land') : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }}
            onPointerDown={(ev) => down(ev, s, i)} aria-label={s.k}>
            <Sticker src={art(s.k)} emoji={s.e} shiny={s.shiny} size={pageSize() * (s.sc || 1)} delay={(i * 1.37) % 5} />
          </button>
        ))}
        {puffs.map((p) => (
          <span key={p.id} class="sb-puff" style={{ left: `${p.x}px`, top: `${p.y}px`, '--ps': `${p.size}px` }} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--a': `${i * 40}deg` }} />)}
          </span>
        ))}
        {!placed.length && !held && <p class="sb-hint" aria-hidden="true">👇 ✨</p>}
      </div>
      <div class="sb-sheet" ref={sheetEl}>
        {page.stickers.map(([k, e], i) => (
          <button type="button" key={k + i} class={`sb-slot ${press === `t-${k}` ? 'press' : landed?.startsWith(`t-${k}-`) ? 'tap' : ''}`} onPointerDown={(ev) => down(ev, { k, e }, null)} aria-label={k}>
            <Sticker src={art(k)} emoji={e} size={68} delay={(i * 0.9) % 5} />
          </button>
        ))}
      </div>
      {held && (
        <div class="sb-held" style={{ left: `${held.x}px`, top: `${held.y}px`, rotate: `${held.r + held.tilt}deg`, scale: `${1 + 0.14 * held.lift}`, '--lift': held.lift }}>
          <Sticker src={art(held.k)} emoji={held.e} shiny={held.shiny} peel={held.peel} size={held.size} />
        </div>
      )}
    </div>
  );
}

/** The phone's tilt, as --tx and --ty (-1 to 1) on `el`, smoothed. Whatever way it's held when the page
 *  opens counts as level. With no tilt sensor (or before it answers), the light drifts very slowly. */
export function useTilt(ref) {
  useEffect(() => {
    let tx = 0, ty = 0, gx = 0, gy = 0, base = null, last = 0, raf = 0;
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const on = (e) => {
      if (e.beta == null || e.gamma == null) return;
      const a = (screen.orientation?.angle ?? window.orientation ?? 0) % 360;
      // tilt in the screen's own left-right and up-down, whichever way round the phone is held
      let x = e.gamma, y = e.beta;
      if (a === 90) { x = e.beta; y = -e.gamma; } else if (a === 270 || a === -90) { x = -e.beta; y = e.gamma; } else if (a === 180) { x = -e.gamma; y = -e.beta; }
      if (!base) base = [x, y];
      gx = clamp((x - base[0]) / 25); gy = clamp((y - base[1]) / 25);
      last = performance.now();
    };
    const tick = (t) => {
      if (t - last > 1500) { gx = Math.sin(t / 3100) * 0.35; gy = Math.cos(t / 4300) * 0.25; }
      tx += (gx - tx) * 0.12; ty += (gy - ty) * 0.12;
      ref.current?.style.setProperty('--tx', tx.toFixed(3));
      ref.current?.style.setProperty('--ty', ty.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('deviceorientation', on);
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener('deviceorientation', on); cancelAnimationFrame(raf); };
  }, []);
}
