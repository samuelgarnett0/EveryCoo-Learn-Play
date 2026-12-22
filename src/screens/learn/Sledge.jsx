// Sledge ride: draw lines with a finger, press Go, and the sledge slides down them (real physics).
// Pencils: ✏️ a normal line, 🚀 a boost line (speeds the sledge up in the direction it was drawn), 🧽 rub out.
// Four stars to collect. The world is two screens wide: ➡️ moves the view to draw further along, and the
// view follows the sledge when it runs.
import { oneFinger } from '../../ui/touchGuard.js';
import { useState, useRef, useEffect } from 'preact/hooks';
import { Art, artImage } from '../../lib/art.jsx';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { logAnswer } from '../../lib/playlog.js';

const W = 2400, H = 900, VIEW = 1200, RIDER = 22, START = [120, 120];
const STARS = [[520, 420], [1050, 640], [1600, 520], [2150, 760]];
const PENS = [
  { id: 'line', icon: '✏️', label: 'Draw a line', colour: '#3c4a5c' },
  { id: 'boost', icon: '🚀', label: 'Draw a speedy line', colour: '#d9705a' },
  { id: 'rub', icon: '🧽', label: 'Rub out a line' },
];

export function Sledge() {
  const [strokes, setStrokes] = useState([]);       // { kind, pts: [[x,y]...] }
  const [pen, setPen] = useState('line');
  const [running, setRunning] = useState(false);
  const [got, setGot] = useState(0);
  const cv = useRef(null), drawing = useRef(null), view = useRef({ k: 1, ox: 0, oy: 0, cam: 0 });
  const live = useRef(null), started = useRef(0);

  const toWorld = (ev) => { const b = cv.current.getBoundingClientRect(), v = view.current; return [(ev.clientX - b.left - v.ox) / v.k + v.cam, (ev.clientY - b.top - v.oy) / v.k]; };
  const [cam, setCam] = useState(0);                // which half of the world we're drawing on
  const fg = useRef(oneFinger()).current;
  const down = (ev) => {
    if (running || !fg.down(ev)) return;
    const p = toWorld(ev);
    if (pen === 'rub') {
      const i = strokes.findIndex((s) => s.pts.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 30));
      if (i >= 0) { haptic('light'); setStrokes(strokes.filter((_, k) => k !== i)); }
      return;
    }
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    drawing.current = { kind: pen, pts: [p], id: ev.pointerId };
  };
  const move = (ev) => {
    if (!fg.move(ev)) return;
    const d = drawing.current; if (!d || d.id !== ev.pointerId) return;
    const p = toWorld(ev), l = d.pts[d.pts.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 14) { d.pts.push(p); draw(); }
  };
  const up = (ev) => {
    if (!fg.up(ev)) return;
    const d = drawing.current; if (!d || d.id !== ev.pointerId) return;
    drawing.current = null;
    if (d.pts.length > 1) { haptic('light'); setStrokes([...strokes, { kind: d.kind, pts: d.pts }]); }
  };

  useEffect(() => {
    if (!running) { live.current = null; draw(); return undefined; }
    let alive = true, raf, idle = 0;
    import('matter-js').then((mod) => {
      if (!alive) return;
      const M = mod.default || mod, { Engine, Bodies, Composite, Body, Query } = M;
      const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 });
      const segs = [];
      for (const s of strokes) for (let i = 1; i < s.pts.length; i++) {
        const [ax, ay] = s.pts[i - 1], [bx, by] = s.pts[i], len = Math.hypot(bx - ax, by - ay);
        const b = Bodies.rectangle((ax + bx) / 2, (ay + by) / 2, len + 6, 10, { isStatic: true, angle: Math.atan2(by - ay, bx - ax), friction: 0.02, chamfer: { radius: 4 } });
        b.boost = s.kind === 'boost' ? [(bx - ax) / len, (by - ay) / len] : null;
        segs.push(b);
      }
      const rider = Bodies.circle(START[0], START[1], RIDER, { friction: 0.01, frictionAir: 0.002, restitution: 0.1, density: 0.002 });
      Composite.add(engine.world, [...segs, rider]);
      const boosts = segs.filter((b) => b.boost);
      const stars = STARS.map(() => false);
      live.current = { rider, stars, trail: [] };
      let last = performance.now();
      const step = (now) => {
        if (!alive) return;
        const dt = Math.min(33, now - last); last = now;
        Engine.update(engine, dt);
        for (const c of Query.collides(rider, boosts)) { const [ux, uy] = c.bodyA === rider ? c.bodyB.boost : c.bodyA.boost; Body.applyForce(rider, rider.position, { x: ux * 0.0035, y: uy * 0.0035 }); }
        const p = rider.position;
        STARS.forEach(([sx, sy], i) => { if (!stars[i] && Math.hypot(sx - p.x, sy - p.y) < 50) { stars[i] = true; haptic('light'); setGot((g) => g + 1); say(['One star!', 'Two stars!', 'Three stars!', 'All four stars!'][stars.filter(Boolean).length - 1]); } });
        live.current.trail.push([p.x, p.y]); if (live.current.trail.length > 40) live.current.trail.shift();
        idle = rider.speed < 0.15 ? idle + dt : 0;
        if (p.y > H + 200 || p.x < -200 || p.x > W + 200 || idle > 2500) {
          const n = stars.filter(Boolean).length;
          logAnswer('sledge ride', n > 0, Date.now() - started.current);
          say(p.y > H + 200 ? (n ? `Whee! ${n} ${n === 1 ? 'star' : 'stars'}!` : 'Whoops! Off the edge. Draw some more!') : (n ? `${n} ${n === 1 ? 'star' : 'stars'}! Well done!` : 'The sledge stopped. Draw a steeper hill!'));
          setRunning(false); return;
        }
        draw();
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [running]);

  const draw = () => {
    const c = cv.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1, bw = c.clientWidth, bh = c.clientHeight;
    if (c.width !== Math.round(bw * dpr) || c.height !== Math.round(bh * dpr)) { c.width = Math.round(bw * dpr); c.height = Math.round(bh * dpr); }
    const k = Math.min(bw / VIEW, bh / H), ox = (bw - VIEW * k) / 2, oy = (bh - H * k) / 2;
    const L = live.current, x = c.getContext('2d'), night = document.documentElement.dataset.theme === 'dark';
    const camX = L ? Math.max(0, Math.min(W - VIEW, L.rider.position.x - VIEW * 0.4)) : cam;
    view.current = { k, ox, oy, cam: camX };
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = night ? '#262f3e' : '#dde7ea'; x.fillRect(0, 0, bw, bh);
    x.setTransform(dpr * k, 0, 0, dpr * k, dpr * (ox - camX * k), dpr * oy);
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, night ? '#222b3a' : '#cfe0ea'); sky.addColorStop(1, night ? '#2c3442' : '#f2ede0');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = night ? 'rgba(255,255,255,.04)' : 'rgba(60,74,92,.05)'; for (let gx = 0; gx < W; gx += 100) x.fillRect(gx, 0, 2, H);
    x.fillStyle = '#000'; x.font = '48px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    // drawn pictures when they're there (public/art), else emoji
    const pic = (name, emoji, px, py, size, font) => { const im = artImage(name, () => draw()); if (im) { const k2 = size / Math.max(im.width, im.height); x.drawImage(im, px - im.width * k2 / 2, py - im.height * k2 / 2, im.width * k2, im.height * k2); } else { if (font) x.font = font; x.fillText(emoji, px, py); } };
    STARS.forEach(([sx, sy], i) => { x.globalAlpha = L?.stars[i] ? 0.2 : 1; pic('sledge-star', '⭐', sx, sy, 58); }); x.globalAlpha = 1;
    pic('sledge-flag', '🚩', START[0] - 90, START[1] - 30, 80);
    const line = (s) => { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = s.kind === 'boost' ? '#d9705a' : (night ? '#c9d2dc' : '#3c4a5c'); x.lineWidth = 10; x.beginPath(); s.pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); };
    strokes.forEach(line); if (drawing.current) line(drawing.current);
    if (L) { x.strokeStyle = 'rgba(217,112,90,.3)'; x.lineWidth = 6; x.beginPath(); L.trail.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); }
    const rp = L ? L.rider.position : { x: START[0], y: START[1] }, rv = L ? L.rider.velocity : { x: 1, y: 0 };
    x.save(); x.translate(rp.x, rp.y); x.rotate(Math.atan2(rv.y, Math.abs(rv.x) || 0.01) * Math.sign(rv.x || 1)); if (rv.x < 0) x.scale(-1, 1);
    const speed = Math.hypot(rv.x, rv.y);
    // snow sprays up behind the sledge when it's going fast
    if (L && speed > 5) { x.globalAlpha = Math.min(0.9, (speed - 5) / 8); pic('snow spray', '', -70 - Math.random() * 6, -2, 60 + speed * 2); x.globalAlpha = 1; }
    // the sledge first, then Coo sitting in it (so he's in front, not behind it), bouncing along
    const bump = L ? Math.sin(performance.now() / 70) * Math.min(4, speed / 3) : Math.sin(performance.now() / 500) * 1.5;
    pic('sledge-sledge', '🛷', 0, 4, 118, '54px sans-serif');
    pic('sledge-coo-' + (speed > 9 ? 'wheee' : 'sit'), '🐦', -6, -40 + bump, 96, '36px sans-serif'); x.restore();
  };
  useEffect(() => { draw(); });
  useEffect(() => { const ro = new ResizeObserver(() => draw()); ro.observe(cv.current); return () => ro.disconnect(); }, []);
  useEffect(() => { const t = setTimeout(() => say('Draw a hill from the flag, then press Go!'), 400); return () => clearTimeout(t); }, []);

  const go = () => { if (!strokes.length) { say('Draw a line first'); return; } haptic('medium'); setGot(0); started.current = Date.now(); setRunning(true); };
  return (
    <div class="gw-wrap">
      <div class="gw-parts">
        {PENS.map((p) => (
          <button type="button" key={p.id} class={`gw-part ${pen === p.id ? 'on' : ''}`} disabled={running} style={p.colour ? { '--c': p.colour } : null} {...kidTap(() => { haptic('light'); setPen(p.id); })} aria-label={p.label}><Art name={`tool-${p.id}`} emoji={p.icon} class="ico-fill" /></button>
        ))}
        <button type="button" class="gw-part" disabled={running} {...kidTap(() => { haptic('light'); setCam(cam ? 0 : W - VIEW); })} aria-label={cam ? 'Go back to the start' : 'Draw further along'}><span>{cam ? '⬅️' : '➡️'}</span></button>
      </div>
      <canvas ref={cv} class={`gw-canvas ${running ? 'run' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div class="gw-actions">
        {running ? <button type="button" class="rt-btn" {...kidTap(() => { haptic('light'); setRunning(false); })}>⏹ Stop</button> : <button type="button" class="rt-btn go" {...kidTap(go)}>▶ Go</button>}
        {!running && <button type="button" class="rt-btn" {...kidTap(() => { haptic('medium'); setStrokes([]); })} aria-label="Clear">🗑️</button>}
        {got > 0 && <div class="gw-won">{'⭐'.repeat(got)}</div>}
      </div>
    </div>
  );
}
