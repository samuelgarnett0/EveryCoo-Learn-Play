// Gadget workshop: build a machine from wheels and sticks in the dashed box, press Go, and get the ball
// to the green flag. Wheels that spin, wheels that roll free, sticks that join at their ends.
// Parts of one machine pass through each other; they push the ball and roll on the ground.
// The world (levels, physics, walls) is in gadgetPhysics.js, tested in tests/gadgets.test.mjs.
import { oneFinger } from '../../ui/touchGuard.js';
import { useState, useRef, useEffect } from 'preact/hooks';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { artImage } from '../../lib/art.jsx';
import { logAnswer } from '../../lib/playlog.js';
import { LEVELS, W, H, R, SNAP, BALL, inBox, starterCar, makeWorld } from './gadgetPhysics.js';

export { LEVELS };
const PARTS = [
  { id: 'cw', icon: '↻', label: 'Wheel that spins forward', colour: '#e0956a' },
  { id: 'ccw', icon: '↺', label: 'Wheel that spins back', colour: '#a58cc4' },
  { id: 'free', icon: '○', label: 'Wheel that rolls free', colour: '#9aa8b0' },
  { id: 'stick', icon: '／', label: 'Stick', colour: '#a1724e' },
  { id: 'bin', icon: '🗑️', label: 'Take a part away' },
];

export function Gadgets({ levelId }) {
  const level = LEVELS.find((l) => l.id === Number(levelId)) || LEVELS[0];
  const [wheels, setWheels] = useState([]);
  const [sticks, setSticks] = useState([]);
  const [tool, setTool] = useState('cw');
  const [drag, setDrag] = useState(null);
  const [running, setRunning] = useState(false);
  const [won, setWonState] = useState(false);
  const wonRef = useRef(false);
  const setWon = (v) => { wonRef.current = v; setWonState(v); };
  const cv = useRef(null);
  const world = useRef(null);
  const view = useRef({ k: 1, ox: 0, oy: 0 });
  const started = useRef(0);

  const joints = () => [...wheels.map((w) => [w.x, w.y]), ...sticks.flatMap((s) => [[s.ax, s.ay], [s.bx, s.by]])];
  const snap = (x, y) => { let best = null, bd = SNAP; for (const [px, py] of joints()) { const dd = Math.hypot(px - x, py - y); if (dd < bd) { bd = dd; best = [px, py]; } } return best || [x, y]; };
  const toWorld = (ev) => { const b = cv.current.getBoundingClientRect(), v = view.current; return [(ev.clientX - b.left - v.ox) / v.k, (ev.clientY - b.top - v.oy) / v.k]; };

  const fg = useRef(oneFinger()).current;
  const down = (ev) => {
    if (running || !fg.down(ev)) return;
    const [x, y] = toWorld(ev);
    if (tool === 'bin') {
      const wi = wheels.findIndex((w) => Math.hypot(w.x - x, w.y - y) < R + 6);
      if (wi >= 0) { haptic('light'); setWheels(wheels.filter((_, i) => i !== wi)); return; }
      const si = sticks.findIndex((s) => distToSeg(x, y, s) < 18);
      if (si >= 0) { haptic('light'); setSticks(sticks.filter((_, i) => i !== si)); }
      return;
    }
    if (!inBox(level.build, x, y)) { say('Build inside the dashed box'); return; }
    if (tool === 'stick') { ev.currentTarget.setPointerCapture?.(ev.pointerId); const [sx, sy] = snap(x, y); setDrag({ ax: sx, ay: sy, bx: sx, by: sy, id: ev.pointerId }); return; }
    const [sx, sy] = snap(x, y);
    haptic('light');
    setWheels([...wheels, { type: tool, x: sx, y: sy }]);
  };
  const move = (ev) => { if (!fg.move(ev) || !drag || drag.id !== ev.pointerId) return; const [x, y] = toWorld(ev); const b = level.build; setDrag({ ...drag, bx: Math.max(b.x, Math.min(b.x + b.w, x)), by: Math.max(b.y, Math.min(b.y + b.h, y)) }); };
  const up = (ev) => {
    if (!fg.up(ev) || !drag || drag.id !== ev.pointerId) return;
    const [bx, by] = snap(drag.bx, drag.by);
    if (Math.hypot(bx - drag.ax, by - drag.ay) > 30) { haptic('light'); setSticks([...sticks, { ax: drag.ax, ay: drag.ay, bx, by }]); }
    setDrag(null);
  };
  const starter = () => { const car = starterCar(level); haptic('light'); setWheels(car.wheels); setSticks(car.sticks); say('Here is a car with a bumper. Press Go!'); };

  // Physics, loaded only when Go is pressed
  useEffect(() => {
    if (!running) { world.current = null; return; }
    let alive = true, raf, inGoal = 0, home = false;
    import('matter-js').then((mod) => {
      if (!alive) return;
      const M = mod.default || mod;
      const w = makeWorld(M, level, wheels, sticks);
      world.current = w;
      let last = performance.now();
      const step = (now) => {
        if (!alive) return;
        const dt = Math.min(33, now - last); last = now;
        M.Engine.update(w.engine, dt);
        const b = w.ball.position;
        if (level.goal && !home && inBox(level.goal, b.x, b.y)) {
          inGoal += dt;
          if (inGoal > 600) { home = true; setWon(true); haptic('success'); logAnswer(`gadget level ${level.id}`, true, Date.now() - started.current); say('You did it! The ball is home!'); }
        } else inGoal = 0;
        draw();
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [running]);

  // Drawing
  const draw = () => {
    const c = cv.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1, bw = c.clientWidth, bh = c.clientHeight;
    if (c.width !== Math.round(bw * dpr) || c.height !== Math.round(bh * dpr)) { c.width = Math.round(bw * dpr); c.height = Math.round(bh * dpr); }
    const k = Math.min(bw / W, bh / H), ox = (bw - W * k) / 2, oy = (bh - H * k) / 2;
    view.current = { k, ox, oy };
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, bw, bh);
    x.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
    const night = document.documentElement.dataset.theme === 'dark';
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, night ? '#26303c' : '#bcd3dc'); sky.addColorStop(1, night ? '#2e3542' : '#e9e0c8');
    x.fillStyle = sky; roundRect(x, 0, 0, W, H, 24); x.fill(); x.save(); x.clip();
    const live = world.current;
    if (!running) { x.setLineDash([14, 10]); x.lineWidth = 4; x.strokeStyle = night ? '#8fb5d9' : '#5f8fbf'; x.fillStyle = 'rgba(95,143,191,.12)'; roundRect(x, level.build.x, level.build.y, level.build.w, level.build.h, 16); x.fill(); x.stroke(); x.setLineDash([]); }
    if (level.goal) {
      const q = level.goal; x.fillStyle = wonRef.current ? 'rgba(127,174,110,.5)' : 'rgba(127,174,110,.25)'; x.strokeStyle = '#7fae6e'; x.lineWidth = 4; roundRect(x, q.x, q.y, q.w, q.h, 16); x.fill(); x.stroke();
      x.fillStyle = '#fffaf0'; x.fillRect(q.x + q.w - 30, q.y - 50, 5, 60); x.fillStyle = '#7fae6e'; x.beginPath(); x.moveTo(q.x + q.w - 25, q.y - 50); x.lineTo(q.x + q.w + 10, q.y - 38); x.lineTo(q.x + q.w - 25, q.y - 26); x.fill();
    }
    for (const q of level.ground) { x.save(); x.translate(q.x, q.y); x.rotate(q.angle); x.fillStyle = night ? '#4d5f45' : '#86a06a'; roundRect(x, -q.w / 2, -q.h / 2, q.w, q.h, 10); x.fill(); x.fillStyle = night ? '#5f7552' : '#a3bd84'; roundRect(x, -q.w / 2, -q.h / 2, q.w, 12, 6); x.fill(); x.restore(); }
    const stickAt = (ax, ay, bx, by) => { x.lineCap = 'round'; x.strokeStyle = '#5d3d22'; x.lineWidth = 16; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.strokeStyle = '#c08a5a'; x.lineWidth = 10; x.stroke(); };
    const wheelAt = (px, py, ang, type) => {
      const col = PARTS.find((p) => p.id === type).colour;
      x.save(); x.translate(px, py); x.rotate(ang);
      const img = artImage('gadget-wheel', () => draw());
      if (img) {
        // the drawn wooden wheel; motor wheels keep a coloured rim so they're easy to tell apart
        x.drawImage(img, -R * 1.12, -R * 1.12, R * 2.24, R * 2.24);
        if (type !== 'free') { x.strokeStyle = col; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, R + 2, 0, Math.PI * 2); x.stroke(); }
      } else {
        x.fillStyle = col; x.strokeStyle = '#2f2a28'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,250,240,.85)'; x.lineWidth = 5; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(i * 2.09) * (R - 8), Math.sin(i * 2.09) * (R - 8)); x.stroke(); }
      }
      if (type !== 'free') { x.fillStyle = img ? col : '#fffaf0'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.rotate(-ang); x.fillText(type === 'cw' ? '↻' : '↺', 0, 1); }
      x.restore();
    };
    if (live) {
      live.sb.forEach((b) => { const v = b.vertices; stickAt((v[0].x + v[3].x) / 2, (v[0].y + v[3].y) / 2, (v[1].x + v[2].x) / 2, (v[1].y + v[2].y) / 2); });
      live.wb.forEach((b) => wheelAt(b.position.x, b.position.y, b.angle, b.kind));
    } else {
      sticks.forEach((s) => stickAt(s.ax, s.ay, s.bx, s.by));
      if (drag) { x.globalAlpha = 0.7; stickAt(drag.ax, drag.ay, drag.bx, drag.by); x.globalAlpha = 1; }
      wheels.forEach((w) => wheelAt(w.x, w.y, 0, w.type));
      x.fillStyle = '#fffaf0'; joints().forEach(([px, py]) => { x.beginPath(); x.arc(px, py, 5, 0, Math.PI * 2); x.fill(); });
    }
    const bp = live ? live.ball.position : { x: level.ball[0], y: level.ball[1] }, ba = live ? live.ball.angle : 0;
    x.save(); x.translate(bp.x, bp.y); x.rotate(ba);
    const ballImg = artImage('gadget-ball', () => draw());
    if (ballImg) x.drawImage(ballImg, -BALL * 1.12, -BALL * 1.12, BALL * 2.24, BALL * 2.24);
    else {
      x.fillStyle = '#d9705a'; x.strokeStyle = '#2f2a28'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, BALL, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = '#efc95e'; x.beginPath(); x.arc(0, 0, BALL * 0.45, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(-9, -10, 6, 0, Math.PI * 2); x.fill();
    }
    x.restore();
    x.restore();
  };
  useEffect(() => { if (!running) draw(); });
  useEffect(() => { const ro = new ResizeObserver(() => draw()); ro.observe(cv.current); return () => ro.disconnect(); }, []);
  useEffect(() => { const t = setTimeout(() => say(level.goal ? 'Build a machine to take the ball to the green flag' : 'Build anything you like!'), 400); return () => clearTimeout(t); }, []);

  const go = () => { if (!wheels.length) { say('Add a wheel first'); return; } haptic('medium'); setWon(false); started.current = Date.now(); setRunning(true); };
  const stop = () => { haptic('light'); setRunning(false); setWon(false); };
  return (
    <div class="gw-wrap">
      <div class="gw-parts">
        {PARTS.map((p) => (
          <button type="button" key={p.id} class={`gw-part ${tool === p.id ? 'on' : ''}`} disabled={running} style={p.colour ? { '--c': p.colour } : null} {...kidTap(() => { haptic('light'); setTool(p.id); })} aria-label={p.label}>
            <span>{p.icon}</span>
          </button>
        ))}
      </div>
      <canvas ref={cv} class={`gw-canvas ${running ? 'run' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div class="gw-actions">
        {running ? <button type="button" class="rt-btn" {...kidTap(stop)}>⏹ Stop</button> : <button type="button" class="rt-btn go" {...kidTap(go)}>▶ Go</button>}
        {!running && <button type="button" class="rt-btn" {...kidTap(starter)} aria-label="Ready-made car">🚗</button>}
        {!running && <button type="button" class="rt-btn" {...kidTap(() => { haptic('medium'); setWheels([]); setSticks([]); })} aria-label="Clear">🧽</button>}
        {won && <div class="gw-won">🎉</div>}
      </div>
    </div>
  );
}

function distToSeg(x, y, s) {
  const dx = s.bx - s.ax, dy = s.by - s.ay, l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / l));
  return Math.hypot(x - (s.ax + t * dx), y - (s.ay + t * dy));
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }
