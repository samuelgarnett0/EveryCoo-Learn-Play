// Coo as a puppet: one drawing in pieces (public/mascot/rig, Brief H), every joint moved in code, so he breathes,
// blinks, looks at your finger, waves, hops with squash and stretch, walks and talks smoothly, and what he wears
// rides on the right piece (hats on his head, shoes on his feet) with dangly bits (a tassel, a medal) swinging on
// springs. rig.json says where each piece sits on the reference drawing and where its joint is.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, currentChild } from '../lib/store.js';
import { part } from './cooLook.js';
import { Art } from '../lib/art.jsx';

const R = './mascot/rig/';
let cfg = null; const size = {};
/** Resolves to the rig (or null when this build has none: the 3D build shows rendered frames instead). */
export const rigReady = fetch(`${R}rig.json`).then((r) => (r.ok ? r.json() : null)).then(async (c) => {
  if (!c || c.disabled || !c.parts) return null;
  const names = new Set(c.parts.map((p) => p.img));
  Object.values(c.raised).forEach((p) => names.add(p.img));
  ['happy', 'sleepy'].forEach((k) => names.add(c.face[k].img)); names.add('eye-line');
  const o = c.face.open; [o.top, o.bottom, o.mouth].forEach((n) => names.add(n));
  Object.values(c.wear).forEach((slot) => Object.values(slot).forEach((it) => { names.add(it.img); if (it.dangle) names.add(it.dangle.img); }));
  await Promise.all([...names].map((n) => load(n)));
  cfg = c; return c;
}).catch(() => null);
function load(n) {
  if (size[n]) return Promise.resolve();
  return new Promise((res) => { const i = new Image(); i.onload = () => { size[n] = [i.naturalWidth, i.naturalHeight]; res(); }; i.onerror = res; i.src = `${R}${n}.webp`; });
}

// the box Coo stands in, in drawing units (same shape as the old picture frames, so screens lay out the same)
const BOX_H = 1872, BOX_W = Math.round(BOX_H * 490 / 343), FOOT_X = BOX_W * 0.41, GROUND = BOX_H * 0.937;

/** Where a piece's picture goes: from its centre (x, y) or from where its joint should be (at). */
function box(p) {
  const [nw, nh] = size[p.img] || [100, 100]; const w = p.w, h = p.h || w * nh / nw;
  let x0, y0;
  if (p.at) { x0 = p.at[0] - p.pivot[0] * w; y0 = p.at[1] - p.pivot[1] * h; } else { x0 = p.x - w / 2; y0 = p.y - h / 2; }
  return { x0, y0, w, h, px: x0 + p.pivot[0] * w, py: y0 + p.pivot[1] * h, cx: x0 + w / 2, cy: y0 + h / 2 };
}
const Img = ({ p, cls = 'cp', style }) => {
  const b = box(p);
  return <image href={`${R}${p.img}.webp`} x={b.x0} y={b.y0} width={b.w} height={b.h} class={cls} style={style}
    transform={`${p.flip ? `translate(${2 * b.cx} 0) scale(-1 1) ` : ''}${p.r ? `rotate(${p.r} ${b.cx} ${b.cy})` : ''}`} />;
};

const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function CooRig({ roam = true, size: cssSize = '200px', range = 0.5, entrance = false, class: cls = '', hooks }) {
  const wear = useStore((s) => currentChild(s).cooLook) || {};
  const g = useRef({});            // the moving groups
  const reg = (k) => (e) => { g.current[k] = e; };
  const [mode, setMode] = useState({ eyes: 'open', mouth: false });
  const live = useRef(null);
  if (!live.current) {
    // every animated value: where it is (v) and where it's going (t), and how fast it gets there (k)
    const P = {}; const def = (n, v, k = 10) => { P[n] = { v, t: v, k }; };
    def('x', 0, 4); def('y', 0, 14); def('sq', 1, 18); def('flip', 1, 12); def('lean', 0, 6);
    def('tilt', 0, 7); def('nod', 0, 8); def('turn', 0, 6); def('lookX', 0, 6); def('lookY', 0, 6);
    def('wingL', 0, 9); def('wingR', 0, 9); def('offL', 0, 8); def('offR', 0, 8); def('blink', 0, 40); def('beak', 0, 22); def('brow', 0, 8);
    def('legL', 0, 16); def('legR', 0, 16); def('scale', 1, 10); def('fade', 1, 8);
    live.current = { P, springs: { tassel: [0, 0], dangle: [0, 0], knot: [0, 0], tuft: [0, 0], swing: [0, 0] }, run: 0, glanceAt: 0, blinkAt: 0, pointerUntil: 0 };
  }
  const L = live.current, P = L.P;
  const set = (o) => { for (const k in o) if (P[k]) P[k].t = o[k]; };
  const now = (o) => { for (const k in o) if (P[k]) { P[k].t = o[k]; P[k].v = o[k]; } };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const face = (m) => setMode((s) => (s.eyes === m.eyes && s.mouth === m.mouth ? s : { ...s, ...m }));
  // lifting a wing: its folded drawing turns up and blends into the raised drawing (no snap from one to the other)
  const raise = (side, on) => set({ [side === 'wingL' ? 'offL' : 'offR']: on ? 100 : 0 });
  // a timed move with easing, run frame by frame (stops if something else starts)
  const EASE = { out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t * t, inOut: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    outQuad: (t) => 1 - (1 - t) ** 2, inQuad: (t) => t * t, back: (t) => { const c = 1.5; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; } };
  const tween = (ms, fn) => new Promise((res) => {
    const me = L.run, st = performance.now();
    const tick = () => { if (me !== L.run) return res(); const t = Math.min(1, (performance.now() - st) / ms); fn(t); if (t < 1) requestAnimationFrame(tick); else res(); };
    requestAnimationFrame(tick);
  });
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- the frame loop ----------
  useEffect(() => {
    let raf = 0, last = performance.now(), prev = { x: 0, y: 0, tilt: 0, lean: 0 }, vel = { x: 0, y: 0 };
    const step = (tm) => {
      raf = requestAnimationFrame(step);
      if (document.hidden) { last = tm; return; }
      const dt = Math.min(0.05, (tm - last) / 1000); last = tm; const t = tm / 1000;
      for (const k in P) { const p = P[k]; p.v += (p.t - p.v) * (1 - Math.exp(-dt * p.k)); }
      if (!cfg) return;
      // life when nothing else is going on: breathing, blinks, glances
      const breathe = reduced() ? 0 : Math.sin(t * Math.PI * 2 / 3.4);
      if (tm > L.blinkAt) {     // a blink: quick close, a moment shut, a slower ease open; now and then two
        const bk = cfg.blink || { close: 75, shut: 55, open: 170, double: .15 }, len = bk.close + bk.shut + bk.open;
        L.blinks = Math.random() < bk.double ? [tm, tm + len + 90] : [tm]; L.blinkAt = tm + len * L.blinks.length + 2400 + Math.random() * 3400;
      }
      if (L.pointerUntil && tm > L.pointerUntil) { L.pointerUntil = 0; if (!L.busy) set({ lookX: 0, lookY: 0, turn: 0, brow: 0 }); }
      if (tm > L.glanceAt && tm > L.pointerUntil) {
        L.glanceAt = tm + 1800 + Math.random() * 2600;
        if (!L.busy) { const r = Math.random(); if (r < .5) set({ lookX: 0, lookY: 0, turn: 0 }); else { L.dartNext = true; const a = Math.random() * Math.PI * 2; set({ lookX: Math.cos(a), lookY: Math.sin(a) * .8 }); } }
      }
      // how fast he's moving: drives the dangly bits
      const ax = (P.x.v - prev.x) / dt - vel.x, ay = (P.y.v - prev.y) / dt - vel.y;
      vel = { x: (P.x.v - prev.x) / dt, y: (P.y.v - prev.y) / dt };
      const headSpin = (P.tilt.v - prev.tilt) / dt + (P.lean.v - prev.lean) / dt;
      prev = { x: P.x.v, y: P.y.v, tilt: P.tilt.v, lean: P.lean.v };
      for (const [k, s] of Object.entries(L.springs)) {
        const stiff = { tassel: 60, dangle: 45, knot: 70, tuft: 90, swing: 55 }[k], damp = { tassel: 3, dangle: 3.5, knot: 5, tuft: 6, swing: 4 }[k];
        const push = (-ax * 0.004 - headSpin * 0.25 * (k === 'tuft' || k === 'tassel' ? 1 : .5)) * (k === 'tuft' ? .6 : 1) + (k === 'knot' ? Math.sin(t * 1.7) * 2 : 0);
        s[1] += (-stiff * s[0] - damp * s[1] + push * 8) * dt; s[0] += s[1] * dt; s[0] = Math.max(-35, Math.min(35, s[0]));
      }
      const J = cfg.joints, G = g.current;
      const T = (el, v) => el && el.setAttribute('transform', v);
      const [fx, gy] = J.root, sq = P.sq.v, sx = 1 + (1 - sq) * .8;
      T(G.all, `translate(${FOOT_X - fx} ${GROUND - gy})`);
      T(G.root, `translate(${P.x.v} ${-P.y.v}) translate(${fx} ${gy}) scale(${P.flip.v * sx * P.scale.v} ${sq * P.scale.v}) translate(${-fx} ${-gy})`);
      if (G.root) G.root.style.opacity = P.fade.v;
      const bj = J.body; T(G.body, `rotate(${P.lean.v} ${bj[0]} ${bj[1]}) translate(${bj[0]} ${bj[1]}) scale(${1 - breathe * .006} ${1 + breathe * .012}) translate(${-bj[0]} ${-bj[1]})`);
      const hj = J.head; T(G.head, `translate(${P.turn.v * 10} ${breathe * -4 + P.nod.v * 12}) rotate(${P.tilt.v} ${hj[0]} ${hj[1]})`);
      T(G.feat, `translate(${P.turn.v * 38} ${P.nod.v * 22})`);
      for (const [side, ang, off, sgn] of [['wingL', P.wingL.v, P.offL.v, 1], ['wingR', P.wingR.v, P.offR.v, -1]]) {
        const e = ang + off, up = Math.max(0, Math.min(1, (e - 30) / 45)), j = J[side];
        T(G[side], `rotate(${sgn * e} ${j[0]} ${j[1]})`); if (G[side]) G[side].style.opacity = 1 - up;
        const u = G[`${side}Up`]; T(u, `rotate(${sgn * (e - 100)} ${j[0]} ${j[1]})`); if (u) u.style.opacity = up;
      }
      T(G.legL, `translate(0 ${-P.legL.v})`); T(G.legR, `translate(0 ${-P.legR.v})`);
      T(G.tail, `rotate(${Math.sin(t * 2.1) * 3 + L.springs.swing[0] * .3} ${J.tail[0]} ${J.tail[1]})`);
      T(G.knot, `rotate(${L.springs.knot[0]} ${J.knot[0]} ${J.knot[1]})`);
      T(G.tuft, `rotate(${L.springs.tuft[0] + Math.sin(t * 2.3) * 2} ${J.tuft[0]} ${J.tuft[1]})`);
      // pupils ride round the rim of the eye: at rest where the picture has them; looking, both go to the same
      // point on the rim. A tap or a glance darts there (like real eyes); a drag or a slow look slides round.
      const lk = cfg.look || { x: 28, y: 27, restL: [0, 0], restR: [0, 0] };
      const E = L.eyes || (L.eyes = { L: null, R: null, key: '', dart: null });
      const polar = (v) => ({ a: Math.atan2(v[1] / lk.y, v[0] / lk.x), r: Math.hypot(v[0] / lk.x, v[1] / lk.y) });
      const cart = (q) => [Math.cos(q.a) * q.r * lk.x, Math.sin(q.a) * q.r * lk.y];
      const rest = { L: polar(lk.restL), R: polar(lk.restR) };
      if (!E.L) { E.L = { ...rest.L }; E.R = { ...rest.R }; }
      const tx = P.lookX.t, ty = P.lookY.t, amt = Math.min(1, Math.hypot(tx, ty)), key = `${tx.toFixed(3)},${ty.toFixed(3)}`;
      const goal = (side) => (amt > .15 ? { a: Math.atan2(ty, tx), r: 1 } : rest[side]);
      if (key !== E.key) {
        E.key = key;
        if (L.dartNext) { E.dart = { st: tm, from: { L: cart(E.L), R: cart(E.R) }, to: { L: cart(goal('L')), R: cart(goal('R')) } }; L.dartNext = false; }
      }
      const pos = {};
      for (const side of ['L', 'R']) {
        const gq = goal(side);
        if (E.dart) {
          const e = (tm - E.dart.st) / 105, f = E.dart.from[side], t2 = E.dart.to[side];
          if (e >= 1) { E[side] = polar(t2); }
          const u = Math.min(1, e), ease = 1 - (1 - u) ** 3, settle = e > 1 ? Math.exp(-(e - 1) * 4) * Math.sin((e - 1) * 9) * .05 : 0;
          pos[side] = [f[0] + (t2[0] - f[0]) * (ease + settle), f[1] + (t2[1] - f[1]) * (ease + settle)];
        } else {
          const q = E[side], k = 1 - Math.exp(-dt * 7);
          let d = gq.a - q.a; d = Math.atan2(Math.sin(d), Math.cos(d));
          q.a += d * k; q.r += (gq.r - q.r) * k; pos[side] = cart(q);
        }
      }
      if (E.dart && tm - E.dart.st > 400) E.dart = null;
      T(G.pupilL, `translate(${pos.L[0].toFixed(2)} ${pos.L[1].toFixed(2)})`); T(G.pupilR, `translate(${pos.R[0].toFixed(2)} ${pos.R[1].toFixed(2)})`);
      // blink: how shut the eyes are now (0 open, 1 shut)
      let shut = 0;
      if (L.blinks) {
        const bk = cfg.blink || { close: 75, shut: 55, open: 170 };
        for (const st of L.blinks) {
          const e = tm - st;
          if (e < 0) continue;
          const c = e < bk.close ? (e / bk.close) ** 2 : e < bk.close + bk.shut ? 1 : e < bk.close + bk.shut + bk.open ? 1 - (1 - (1 - (e - bk.close - bk.shut) / bk.open) ** 2) : 0;
          shut = Math.max(shut, c);
        }
      }
      for (const side of ['L', 'R']) {
        const ep = cfg.parts.find((p) => p.id === `eye${side}`), eb = box(ep), py = eb.cy + eb.h * ((cfg.blink?.pivot) || .12);
        T(G[`eye${side}`], `translate(0 ${py}) scale(1 ${1 - shut * .94}) translate(0 ${-py})`);
        if (G[`lid${side}`]) G[`lid${side}`].style.opacity = shut > .7 ? (shut - .7) / .3 : 0;
      }
      T(G.brows, `translate(0 ${-P.brow.v * 24})`);
      const o = cfg.face.open; T(G.jaw, `translate(0 ${P.beak.v * 46})`); if (G.mouth) G.mouth.setAttribute('transform', `translate(${o.mouthAt[0]} ${o.mouthAt[1]}) scale(1 ${.25 + P.beak.v * .9}) translate(${-o.mouthAt[0]} ${-o.mouthAt[1]})`);
      for (const k of ['dangleHat', 'dangleNeck']) { const el = G[k]; if (el) { const a = el.dataset; T(el, `rotate(${(k === 'dangleHat' ? L.springs.tassel[0] : L.springs.dangle[0])} ${a.px} ${a.py})`); } }
      if (G.swing) T(G.swing, `rotate(${L.springs.swing[0] * .35} ${G.swing.dataset.px} ${G.swing.dataset.py})`);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---------- he looks at your finger ----------
  useEffect(() => {
    // a tap: his eyes dart to it with a small turn of the head; a finger dragging about: his eyes slide round to
    // follow it and his face turns with it
    let down = false;
    const look = (e, dart) => {
      const r = g.current.svg?.getBoundingClientRect(); if (!r || !r.width) return;
      const cx = r.left + r.width * .41, cy = r.top + r.height * .35;
      let dx = (e.clientX - cx) / Math.max(innerWidth * .5, 1), dy = (e.clientY - cy) / Math.max(innerHeight * .6, 1);
      dx *= P.flip.v; const n = Math.hypot(dx, dy) || 1, near = n < .12;
      if (dart) L.dartNext = true;
      set(near ? { lookX: 0, lookY: 0 } : { lookX: dx / n, lookY: dy / n, turn: Math.max(-1, Math.min(1, dx * 1.2)) * (dart ? .25 : .5), brow: dy / n < -.6 ? .6 : 0 });
      L.pointerUntil = performance.now() + 1700;
    };
    const onDown = (e) => { down = true; look(e, true); };
    const onMove = (e) => { if (down || (e.pointerType === 'mouse' && e.buttons)) look(e, false); };
    const onUp = () => { down = false; };
    addEventListener('pointerdown', onDown, { passive: true }); addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerup', onUp, { passive: true }); addEventListener('pointercancel', onUp, { passive: true });
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); };
  }, []);

  // ---------- things he does ----------
  // talking: syllables of different sizes, each opening and closing the beak on a soft curve, with a gentle bob
  const talk = async (ms) => {
    face({ mouth: true });
    const sy = []; let tt = 0; while (tt < ms) { const len = 150 + Math.random() * 110; sy.push([tt, len, .45 + Math.random() * .55]); tt += len + (Math.random() < .18 ? 120 : 20); }
    const nod0 = P.nod.v, tilt0 = P.tilt.v;
    await tween(tt, (t) => {
      const now_ = t * tt; let b = 0;
      for (const [st, len, amp] of sy) { const e = (now_ - st) / len; if (e >= 0 && e <= 1) b = Math.max(b, amp * Math.sin(e * Math.PI) ** 1.4); }
      now({ beak: b, nod: nod0 + Math.sin(now_ / 1000 * Math.PI * 3.2) * .12 * Math.min(1, t * 8, (1 - t) * 8), tilt: tilt0 + Math.sin(now_ / 1000 * Math.PI * 1.3) * 2 });
    });
    now({ beak: 0 }); set({ nod: nod0, tilt: tilt0 }); await wait(90); face({ mouth: false });
  };
  // a hop: crouch to get ready, stretch as he springs up, hang for a moment, fall, squash on landing, bounce back
  const hop = async (h = 220, happy = true) => {
    if (reduced()) { if (happy) face({ eyes: 'happy' }); await wait(500); return; }
    const w0 = P.wingL.v, w1 = P.wingR.v;
    await tween(150, (t) => { const e = EASE.out(t); now({ sq: mix(1, .85, e), wingL: mix(w0, 12, e), wingR: mix(w1, 12, e), y: 0 }); });
    if (happy) face({ eyes: 'happy' });
    await tween(250, (t) => { const e = EASE.outQuad(t); now({ y: h * e, sq: t < .45 ? mix(.85, 1.13, EASE.out(t / .45)) : mix(1.13, 1, EASE.inOut((t - .45) / .55)), wingL: mix(12, 72, e), wingR: mix(12, 72, e) }); });
    await tween(80, (t) => { now({ y: h * (1 + .02 * Math.sin(t * Math.PI)) }); });
    await tween(230, (t) => { const e = EASE.inQuad(t); now({ y: h * (1 - e), sq: mix(1, 1.07, e), wingL: mix(72, 22, t), wingR: mix(72, 22, t) }); });
    await tween(90, (t) => { const e = EASE.out(t); now({ y: 0, sq: mix(1.07, .86, e), wingL: mix(22, 8, e), wingR: mix(22, 8, e) }); });
    await tween(280, (t) => { const e = EASE.back(t); now({ sq: mix(.86, 1, e), wingL: mix(8, 0, EASE.out(t)), wingR: mix(8, 0, EASE.out(t)) }); });
  };
  // a wave: the wing sweeps up with a little overshoot, waves in an easy rhythm while he sways the other way and
  // tilts his head to it, then comes down softly
  const wave = async (side = 'wingR', times = 4) => {
    const off = side === 'wingL' ? 'offL' : 'offR', dir = side === 'wingR' ? 1 : -1, tilt0 = P.tilt.v, lean0 = P.lean.v;
    await tween(360, (t) => { const e = EASE.back(t); now({ [off]: 100 * e, [side]: 10 * EASE.out(t), tilt: mix(tilt0, -5 * dir, EASE.out(t)) }); });
    const ms = times * 330;
    await tween(ms, (t) => { const s = Math.sin(t * Math.PI * times); const fade = Math.min(1, t * 6, (1 - t) * 6); now({ [side]: 10 + 16 * s * fade, lean: lean0 - 2.5 * dir * s * fade, tilt: -5 * dir + 2 * s * fade }); });
    await tween(420, (t) => { const e = EASE.inOut(t); now({ [off]: 100 * (1 - e), [side]: 10 * (1 - e), tilt: mix(-5 * dir, 0, e), lean: mix(lean0, 0, e) }); });
  };
  const ACTIONS = {
    wave: async () => { face({ eyes: 'happy' }); set({ tilt: -4 }); await Promise.all([wave('wingR', 6), talk(700)]); set({ tilt: 0 }); face({ eyes: 'open' }); },
    hello: async () => { set({ brow: 1 }); await Promise.all([wave('wingR', 5), talk(900)]); set({ brow: 0 }); await hop(120); face({ eyes: 'open' }); },
    hop: async () => { await hop(); await wait(200); face({ eyes: 'open' }); },
    bigHop: async () => { await hop(300); await hop(180); face({ eyes: 'open' }); },
    spin: async () => {
      set({ sq: .86 }); await wait(160); face({ eyes: 'happy' }); set({ sq: 1.1, y: 300, wingL: 80, wingR: 80 });
      for (const f of [-1, 1]) { set({ flip: f }); await wait(200); }
      set({ y: 0, sq: 1 }); await wait(260); set({ sq: .88 }); await wait(120);
      set({ sq: 1, wingL: 60, wingR: 60 }); await talk(500); set({ lean: 12, nod: 1, wingL: 10, wingR: 10 }); await wait(700); set({ lean: 0, nod: 0, wingL: 0, wingR: 0 }); face({ eyes: 'open' });
    },
    dance: async () => {
      face({ eyes: 'happy' }); hooks?.burst?.(['🎵'], 2);
      await tween(2400, (t) => { const s = Math.sin(t * Math.PI * 6), b = Math.abs(Math.sin(t * Math.PI * 6)); now({ lean: s * 8, y: b * 45, sq: 1 - (1 - b) * .05, wingL: 10 + Math.max(0, s) * 45, wingR: 10 + Math.max(0, -s) * 45, tilt: -s * 4 }); });
      now({ y: 0 }); set({ lean: 0, sq: 1, wingL: 0, wingR: 0, tilt: 0 }); face({ eyes: 'open' });
    },
    peekaboo: async () => {
      raise('wingL', true); raise('wingR', true); set({ wingL: 80, wingR: 80, nod: .4 }); face({ eyes: 'sleepy' }); await wait(1300);
      set({ wingL: 30, wingR: 30, nod: -.3, brow: 1, scale: 1.06 }); face({ eyes: 'open', mouth: true }); set({ beak: 1 }); hooks?.noise?.(); await wait(500);
      set({ scale: 1, beak: 0, brow: 0 }); face({ eyes: 'happy', mouth: false }); await wait(500); raise('wingL', false); raise('wingR', false); set({ wingL: 0, wingR: 0, nod: 0 }); await talk(500); face({ eyes: 'open' });
    },
    think: async () => {
      L.busy = true; set({ tilt: -9, lookX: .5, lookY: -.8, brow: 1, wingR: 28 }); await wait(1600);
      set({ lookX: -.4 }); await wait(700); set({ tilt: 0, brow: 1.4, lookY: 0, lookX: 0 }); hooks?.burst?.(['💡', '✨'], 3); L.busy = false; await hop(110);
      set({ wingR: 0, brow: 0 }); face({ eyes: 'open' });
    },
    read: async () => { L.busy = true; set({ nod: 1, lookY: .9, lookX: 0 }); for (let i = 0; i < 4; i++) { set({ lookX: i % 2 ? .5 : -.5 }); await wait(700); } set({ nod: 0, lookY: 0, lookX: 0 }); L.busy = false; },
    clap: async () => { face({ eyes: 'happy' }); for (let i = 0; i < 6; i++) { set({ wingL: i % 2 ? 6 : 40, wingR: i % 2 ? 6 : 40, sq: i % 2 ? 1 : .97 }); await wait(170); } set({ wingL: 0, wingR: 0, sq: 1 }); face({ eyes: 'open' }); },
    look: async () => { L.busy = true; const s = Math.random() < .5 ? -1 : 1; set({ turn: s, lookX: s }); await wait(1300 + Math.random() * 900); set({ turn: -s * .6, lookX: -s }); await wait(900); set({ turn: 0, lookX: 0 }); L.busy = false; },
    wink: async () => { face({ eyes: 'wink' }); set({ tilt: 6 }); await talk(350); await wait(500); set({ tilt: 0 }); face({ eyes: 'open' }); },
    scratch: async () => { L.busy = true; raise('wingR', true); set({ wingR: 40, tilt: 8, lookX: -.5, lookY: -.6, brow: 1 }); for (let i = 0; i < 5; i++) { set({ wingR: i % 2 ? 34 : 46 }); await wait(160); } set({ wingR: 0, tilt: 0, lookX: 0, lookY: 0, brow: 0 }); await wait(150); raise('wingR', false); L.busy = false; },
    count: async () => { raise('wingR', true); set({ wingR: 10, lookX: .6, lookY: -.4 }); for (let i = 0; i < 3; i++) { set({ nod: .5 }); await wait(260); set({ nod: 0 }); await wait(260); } set({ wingR: 0, lookX: 0, lookY: 0 }); await wait(120); raise('wingR', false); },
    walk: async () => {
      if (!roam) return ACTIONS.look();
      const to = (Math.random() * 2 - 1) * range * 900; const from = P.x.t;
      if (Math.abs(to - from) < 150) return ACTIONS.hop();
      const dir = to > from ? 1 : -1; set({ flip: dir, lookX: 1, lookY: .1 }); await wait(240);
      // a waddle: legs lift in turn, the body bobs on each step and rocks side to side, wings swing a little
      const dist = Math.abs(to - from), steps = Math.max(4, Math.round(dist / 95)) | 1, ms = steps * 300;
      await tween(ms, (t) => {
        const e = t < .15 ? (t / .15) ** 2 * .15 : t > .85 ? 1 - ((1 - t) / .15) ** 2 * .15 : t;   // ease in and out of the walk
        const ph = t * steps * Math.PI, s = Math.sin(ph), ramp = Math.min(1, t * 7, (1 - t) * 7);
        now({ x: from + (to - from) * Math.max(0, Math.min(1, e)), legL: Math.max(0, s) * 46 * ramp, legR: Math.max(0, -s) * 46 * ramp,
          y: Math.abs(s) * 24 * ramp, lean: (dir * 3 + s * 4) * ramp, tilt: -s * 2.5 * ramp, wingL: (6 + s * 7) * ramp, wingR: (6 - s * 7) * ramp });
      });
      now({ legL: 0, legR: 0, y: 0 }); set({ lean: 0, tilt: 0, wingL: 0, wingR: 0, lookX: 0, lookY: 0 }); await wait(160);
      set({ flip: 1 });
    },
    flutter: async () => {   // flaps his wings fast and lifts off the ground a little
      face({ eyes: 'happy' }); set({ lookY: -.6, lookX: 0 }); raise('wingL', true); raise('wingR', true); await wait(150);
      await tween(1300, (t) => { const f = Math.sin(t * Math.PI * 14), lift = Math.sin(t * Math.PI); now({ wingL: 20 + f * 22, wingR: 20 + f * 22, y: lift * 90, sq: 1 + lift * .04 }); });
      raise('wingL', false); raise('wingR', false); now({ y: 0 }); set({ wingL: 0, wingR: 0, sq: 1, lookY: 0 }); await wait(200); face({ eyes: 'open' });
    },
    sneeze: async () => {    // ah... ah... choo!
      L.busy = true; set({ lookX: 0, lookY: -.8, brow: 1 }); face({ mouth: true });
      await tween(900, (t) => { const e = EASE.inOut(t); now({ nod: -.7 * e, beak: .5 * e, sq: 1 + .05 * e }); });
      face({ eyes: 'happy' }); hooks?.burst?.(['💨', '✨'], 4); hooks?.noise?.();
      await tween(160, (t) => { const e = EASE.out(t); now({ nod: mix(-.7, 1, e), lean: 10 * e, beak: mix(.5, 1, e), sq: mix(1.05, .9, e) }); });
      await tween(500, (t) => { const e = EASE.back(t); now({ nod: mix(1, 0, e), lean: mix(10, 0, e), beak: mix(1, 0, EASE.out(t)), sq: mix(.9, 1, e) }); });
      face({ mouth: false }); set({ lookY: 0, brow: 0 }); await wait(300); face({ eyes: 'open' }); L.busy = false;
    },
    hiccup: async () => {    // three little hiccups, each one a jolt
      for (let i = 0; i < 3; i++) {
        face({ eyes: 'open', mouth: true }); set({ brow: 1.2 });
        await tween(120, (t) => { const e = Math.sin(t * Math.PI); now({ y: e * 50, sq: 1 + e * .06, beak: e * .7 }); });
        await wait(500 + Math.random() * 250);
      }
      face({ mouth: false }); set({ brow: 0 }); await talk(300);
    },
    stretch: async () => {   // a big stretch, wings right up
      face({ eyes: 'sleepy' }); raise('wingL', true); raise('wingR', true);
      await tween(900, (t) => { const e = EASE.inOut(t); now({ wingL: 30 * e, wingR: 30 * e, sq: 1 + .08 * e, nod: -.5 * e }); });
      await wait(500);
      await tween(700, (t) => { const e = EASE.inOut(t); now({ wingL: 30 * (1 - e), wingR: 30 * (1 - e), sq: 1 + .08 * (1 - e), nod: -.5 * (1 - e) }); });
      raise('wingL', false); raise('wingR', false); await wait(250); face({ eyes: 'open' });
    },
    nodOff: async () => {    // drifts off to sleep, nods... and jolts awake
      L.busy = true; face({ eyes: 'sleepy' }); set({ lookX: 0, lookY: 0 });
      await tween(2200, (t) => { const e = EASE.inOut(t); now({ nod: e * 1.1, tilt: e * 7, sq: 1 - e * .03 }); });
      await wait(700); face({ eyes: 'wide' }); set({ brow: 1.3 });
      await tween(260, (t) => { const e = EASE.out(t); now({ nod: mix(1.1, -.2, e), tilt: mix(7, 0, e), sq: mix(.97, 1.05, e), y: Math.sin(t * Math.PI) * 40 }); });
      set({ nod: 0, sq: 1, brow: 0 }); await wait(400); face({ eyes: 'open' }); L.busy = false;
    },
    ruffle: async () => {    // shakes his feathers out
      await tween(900, (t) => { const d = Math.exp(-t * 3.5), s = Math.sin(t * Math.PI * 14) * d; now({ lean: s * 7, tilt: -s * 5, sq: 1 + Math.abs(s) * .04, wingL: Math.abs(s) * 18, wingR: Math.abs(s) * 18 }); });
      set({ lean: 0, tilt: 0, sq: 1, wingL: 0, wingR: 0 }); face({ eyes: 'happy' }); await wait(500); face({ eyes: 'open' });
    },
    sing: async () => {      // sings a little song, swaying
      face({ eyes: 'happy' }); hooks?.burst?.(['🎵', '🎶'], 3);
      await Promise.all([talk(2200), tween(2200, (t) => { const s = Math.sin(t * Math.PI * 4); now({ lean: s * 5, wingL: 8 + Math.max(0, s) * 18, wingR: 8 + Math.max(0, -s) * 18 }); })]);
      hooks?.burst?.(['🎵'], 2); set({ lean: 0, wingL: 0, wingR: 0 }); face({ eyes: 'open' });
    },
    surprise: async () => {  // oh! a little jump with big eyes
      face({ eyes: 'wide', mouth: true }); set({ brow: 1.5, beak: .8 });
      await tween(200, (t) => { const e = Math.sin(t * Math.PI); now({ y: e * 120, sq: 1 + e * .08, wingL: e * 50, wingR: e * 50 }); });
      await tween(300, (t) => { const e = EASE.back(t); now({ sq: mix(.9, 1, e), wingL: 0, wingR: 0 }); });
      await wait(400); set({ brow: 0, beak: 0 }); face({ eyes: 'open', mouth: false });
    },
    shy: async () => {       // goes a bit shy: hides behind a wing and peeks out
      L.busy = true; face({ eyes: 'happy' }); raise('wingL', true); set({ wingL: 72, tilt: 9, lookX: -.6, lookY: .4 });
      await wait(1100); face({ eyes: 'open' }); set({ wingL: 50 }); await wait(700); face({ eyes: 'happy' }); await wait(400);
      raise('wingL', false); set({ wingL: 0, tilt: 0, lookX: 0, lookY: 0 }); L.busy = false; await wait(200); face({ eyes: 'open' });
    },
    peck: async () => {      // pecks at the ground for crumbs
      L.busy = true; set({ lookX: 0, lookY: 1 });
      for (let i = 0; i < 3; i++) await tween(360, (t) => { const e = Math.sin(t * Math.PI); now({ lean: e * 22, nod: e * 1.1, y: 0 }); });
      set({ lean: 0, nod: 0, lookY: 0 }); L.busy = false; face({ eyes: 'happy' }); await wait(400); face({ eyes: 'open' });
    },
    proud: async () => {     // puffs his chest out
      face({ eyes: 'happy' });
      await tween(600, (t) => { const e = EASE.out(t); now({ sq: 1 + .05 * e, nod: -.5 * e, wingL: 14 * e, wingR: 14 * e }); });
      await wait(900);
      await tween(500, (t) => { const e = EASE.inOut(t); now({ sq: 1 + .05 * (1 - e), nod: -.5 * (1 - e), wingL: 14 * (1 - e), wingR: 14 * (1 - e) }); });
      face({ eyes: 'open' });
    },
    chat: () => talk(2000),
    yawn: async () => { face({ eyes: 'sleepy', mouth: true }); set({ beak: 1.2, wingL: 50, wingR: 50, sq: 1.04, nod: -.5 }); await wait(1500); set({ beak: 0, wingL: 0, wingR: 0, sq: 1, nod: .3 }); await wait(400); face({ mouth: false }); await wait(1500); set({ nod: 0 }); face({ eyes: 'open' }); },
  };
  const WEIGHTS = { wave: [5, 2], hello: [2, 1], hop: [5, 1], bigHop: [2, 0], spin: [2, 0], dance: [2, 0], peekaboo: [3, 1], think: [2, 1], read: [1, 3], clap: [2, 0], look: [6, 3], wink: [2, 1], scratch: [1, 1], count: [1, 0], walk: [6, 2], yawn: [0, 5],
    flutter: [3, 0], sneeze: [2, 1], hiccup: [2, 0], stretch: [2, 3], nodOff: [0, 4], ruffle: [3, 1], sing: [3, 1], surprise: [2, 0], shy: [2, 1], peck: [3, 1], proud: [2, 1] };
  const choose = () => {
    const n = isNight() ? 1 : 0, list = Object.entries(WEIGHTS).filter(([, w]) => w[n] > 0);
    let r = Math.random() * list.reduce((t, [, w]) => t + w[n], 0);
    for (const [k, w] of list) { r -= w[n]; if (r <= 0) return k; }
    return 'wave';
  };
  const start = async (fn) => {
    const me = ++L.run;
    try { await fn(); } catch { /* interrupted */ }
    if (me !== L.run) return;
    await wait(isNight() ? 14e3 + Math.random() * 16e3 : 6e3 + Math.random() * 9e3);
    if (me === L.run) start(ACTIONS[choose()]);
  };
  const arrive = async () => {
    now({ scale: .2, fade: 0, y: 0 }); await wait(60);
    set({ scale: 1, fade: 1 }); hooks?.noise?.(); await ACTIONS.hello(); await hop(240); await hop(160); face({ eyes: 'open' });
  };

  useEffect(() => {
    const react = (w) => {
      if (w && typeof w === 'object') {
        if (w.point) start(async () => { const s = w.point === 'left' ? -1 : 1; set({ flip: s }); raise('wingR', true); set({ wingR: 25, lookX: 1 }); await wait(1200); set({ wingR: 0, lookX: 0 }); await wait(150); raise('wingR', false); set({ flip: 1 }); });
        if (w.say) start(() => talk(Math.min(4000, 400 + String(w.say).length * 55)));
        return;
      }
      const f = {
        right: async () => { hooks?.burst?.(['⭐', '✨', '💛'], 5); await hop(240); await Promise.all([talk(500), wave('wingL', 2)]); face({ eyes: 'open' }); },
        wrong: async () => { L.busy = true; set({ tilt: 10, brow: 1, lookX: -.4, lookY: -.5 }); for (let i = 0; i < 4; i++) { set({ turn: i % 2 ? -.4 : .4 }); await wait(180); } set({ turn: 0, tilt: 0, brow: 0, lookX: 0, lookY: 0 }); L.busy = false; },
        done: ACTIONS.spin,
        start: async () => { raise('wingR', true); set({ wingR: 20, tilt: -5 }); await talk(700); set({ wingR: 0, tilt: 0 }); await wait(120); raise('wingR', false); },
        tap: async () => { hooks?.noise?.(); hooks?.burst?.(['💛', '⭐', '✨'], 6); set({ sq: .9 }); await wait(90); face({ eyes: 'happy' }); set({ sq: 1.05 }); await Promise.all([talk(700), (async () => { for (let i = 0; i < 4; i++) { set({ lean: i % 2 ? -4 : 4 }); await wait(160); } set({ lean: 0, sq: 1 }); })()]); face({ eyes: 'open' }); },
      }[w];
      if (f) start(f);
    };
    hooks?.listeners?.add(react);
    // for checking his moves: open the app with ?coo in the address, then cooDo('sneeze') etc. in the console
    if (typeof location !== 'undefined' && /[?&]coo\b/.test(location.search)) window.cooDo = (n) => ACTIONS[n] && start(ACTIONS[n]);
    requestAnimationFrame(() => start(entrance ? arrive : ACTIONS.hello));
    return () => { L.run++; hooks?.listeners?.delete(react); };
  }, []);

  if (!cfg) return null;
  const byId = Object.fromEntries(cfg.parts.map((p) => [p.id, p]));
  const at = (k) => wear[k] && wear[k] !== 'none' && cfg.wear[k]?.[wear[k]];
  const hat = at('hat'), fw = at('face'), neck = at('neck'), feet = at('feet');
  const eyes = mode.eyes, w = cfg.face;
  const eyeArt = (side) => {
    const e = byId[side === 'L' ? 'eyeL' : 'eyeR'];
    const m = eyes === 'wink' ? (side === 'R' ? 'happy' : 'open') : eyes;
    if (m === 'happy' || m === 'sleepy') { const f = w[m]; return <Img p={{ img: f.img, w: f.w, x: e.x, y: e.y + f.dy, pivot: [.5, .5] }} />; }
    const sl = w.sleepy; return <><g ref={reg(`eye${side}`)}><Img p={e} /><g mask={`url(#cooEye${side})`}><g ref={reg(`pupil${side}`)}><Img p={byId[`pupil${side}`]} /></g></g><Img p={{ ...e, img: 'eye-line' }} /></g><g ref={reg(`lid${side}`)} style={{ opacity: 0 }}><Img p={{ img: sl.img, w: sl.w, x: e.x, y: box(e).cy + box(e).h * ((cfg.blink?.pivot) || .12), pivot: [.5, .5] }} /></g></>;
  };
  const dangle = (d, key) => { if (!d) return null; const b = box(d); return <g ref={reg(key)} data-px={b.px} data-py={b.py}><Img p={d} cls="cw" /></g>; };
  const shoe = (side) => {
    if (!feet) return null; const leg = byId[side === 'L' ? 'legL' : 'legR'];
    return <Img p={{ img: feet.img, w: feet.w, at: [leg.x, cfg.ground + 8], pivot: [.5, 1], flip: side === 'R' }} cls="cw" />;
  };
  const o = w.open;
  const tint = wear.colour === 'rainbow' ? 'none' : part('colour', wear.colour)[2] || 'none';
  const eyeClip = (side) => { const ep = byId[side === 'L' ? 'eyeL' : 'eyeR'], e = box(ep); return <mask id={`cooEye${side}`} maskUnits="userSpaceOnUse" x={e.x0 - 4} y={e.y0 - 4} width={e.w + 8} height={e.h + 8}><image href={`${R}eye-mask.webp`} x={e.x0} y={e.y0} width={e.w} height={e.h} transform={ep.flip ? `translate(${2 * e.cx} 0) scale(-1 1)` : undefined} /></mask>; };

  return (
    <div class={`coo-stage coo-rigged ${cls} ${wear.colour === 'rainbow' ? 'coo-rainbow' : ''}`} style={{ '--coo-tint': tint, '--coo-h': cssSize }}>
      <div class="coo-root">
        <div class="coo-shadow" style={{ top: `${(GROUND / BOX_H) * 100}%`, left: `${(FOOT_X / BOX_W) * 100}%` }} />
        <svg ref={reg('svg')} class="coo-rig" viewBox={`0 0 ${BOX_W} ${BOX_H}`} aria-label="Coo" role="img" onClick={() => hooks?.tap?.()}>
          <defs>{eyeClip('L')}{eyeClip('R')}
            <radialGradient id="cooCheek"><stop offset="0" stop-color={cfg.cheeks?.color || '#f2c2aa'} stop-opacity=".95" /><stop offset=".7" stop-color={cfg.cheeks?.color || '#f2c2aa'} stop-opacity=".85" /><stop offset="1" stop-color={cfg.cheeks?.color || '#f2c2aa'} stop-opacity="0" /></radialGradient></defs>
          <g ref={reg('all')}><g ref={reg('root')}>
            <g ref={reg('legL')}>{feet ? shoe('L') : <Img p={byId.legL} />}</g>
            <g ref={reg('legR')}>{feet ? shoe('R') : <Img p={byId.legR} />}</g>
            <g ref={reg('body')}>
              <g ref={reg('tail')}><Img p={byId.tail} /></g>
              <g ref={reg('wingL')}><Img p={byId.wingL} /></g>
              <g ref={reg('wingR')}><Img p={byId.wingR} /></g>
              <Img p={byId.body} />
              {!neck && <><g ref={reg('knot')}><Img p={byId.knot} /></g><Img p={byId.scarfV} /><Img p={byId.scarfBand} /></>}
              {neck && (neck.swing
                ? <g ref={reg('swing')} data-px={box(neck).px} data-py={box(neck).py}><Img p={neck} cls="cw" /></g>
                : <><Img p={neck} cls="cw" />{dangle(neck.dangle, 'dangleNeck')}</>)}
              <g ref={reg('head')}>
                <Img p={byId.head} />
                <g ref={reg('tuft')}><Img p={byId.tuft} /></g>
                {cfg.cheeks && cfg.cheeks.at.map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={cfg.cheeks.rx} ry={cfg.cheeks.ry} fill="url(#cooCheek)" class="cp" />)}
                <g ref={reg('feat')}>
                  {eyeArt('L')}{eyeArt('R')}
                  <g ref={reg('brows')}><Img p={byId.browL} /><Img p={byId.browR} /></g>
                  {mode.mouth
                    ? <><g ref={reg('mouth')}><Img p={{ img: o.mouth, w: o.mouthW, at: o.mouthAt, pivot: [.5, .5] }} /></g>
                        <g ref={reg('jaw')}><Img p={{ img: o.bottom, w: o.bottomW, at: o.bottomAt, pivot: [.5, .5] }} /></g>
                        <Img p={{ img: o.top, w: o.w, at: o.topAt, pivot: [.5, .5] }} /></>
                    : <Img p={byId.beak} />}
                  {cfg.nostrils && cfg.nostrils.at.map(([x, y], i) => <ellipse key={`n${i}`} cx={x} cy={y} rx={cfg.nostrils.rx} ry={cfg.nostrils.ry} fill={cfg.nostrils.color} transform={`rotate(${cfg.nostrils.r[i]} ${x} ${y})`} class="cp" />)}
                  {fw && <Img p={fw} cls="cw" />}
                </g>
                {hat && <><Img p={hat} cls="cw" />{dangle(hat.dangle, 'dangleHat')}</>}
              </g>
              <g ref={reg('wingLUp')} style={{ opacity: 0 }}><Img p={{ ...cfg.raised.wingL, at: cfg.joints.wingL }} /></g>
              <g ref={reg('wingRUp')} style={{ opacity: 0 }}><Img p={{ ...cfg.raised.wingR, at: cfg.joints.wingR }} /></g>
            </g>
          </g></g>
        </svg>
        {wear.friend && wear.friend !== 'none' && <span class="coo-friend"><Art name={`coo-friend-${wear.friend}`} emoji={part('friend', wear.friend)[2]} /></span>}
        <div class="coo-fxhost" ref={(e) => { if (hooks) hooks.fx = e; }} />
      </div>
    </div>
  );
}
