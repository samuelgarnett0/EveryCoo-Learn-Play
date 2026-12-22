// Colouring: tap a shape to fill it, or switch to the crayon and scribble. Pictures are simple outlines
// made of separate shapes, so a toddler's tap always fills something whole.
import { oneFinger } from '../../ui/touchGuard.js';
import { useState, useRef, useEffect } from 'preact/hooks';
import { Art } from '../../lib/art.jsx';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';

const c = (cx, cy, r) => ['circle', { cx, cy, r }];
const e = (cx, cy, rx, ry) => ['ellipse', { cx, cy, rx, ry }];
const r = (x, y, width, height, rx = 0) => ['rect', { x, y, width, height, rx }];
const p = (d) => ['path', { d }];
export const PICTURES = [
  { id: 'fish', icon: '🐟', name: 'fish', shapes: [
    p('M300 150 L370 95 L360 150 L370 205 Z'), e(200, 150, 115, 75), p('M170 80 C190 40 240 45 250 82 Z'), p('M175 222 C195 255 235 250 240 220 Z'),
    c(70, 60, 14), c(45, 105, 9), c(60, 250, 12), p('M30 290 C20 250 50 230 35 195 C65 215 60 255 70 290 Z'), p('M340 290 C330 255 360 240 350 215 C375 235 370 265 380 290 Z')],
    details: [c(130, 130, 12), ['path', { d: 'M110 175 C125 185 140 185 150 172' }], ['path', { d: 'M215 95 C235 125 235 175 215 205' }]],
    play: { say: 'Swim, fish, swim!', groups: [{ cls: 'a-swim', ids: [0, 1, 2, 3], details: [0, 1, 2] }, { cls: 'a-bubble', ids: [4] }, { cls: 'a-bubble d1', ids: [5] }, { cls: 'a-bubble d2', ids: [6] }, { cls: 'a-sway', ids: [7] }, { cls: 'a-sway d1', ids: [8] }] } },
  { id: 'house', icon: '🏠', name: 'house', shapes: [
    r(0, 250, 400, 50), r(90, 140, 200, 120), p('M70 145 L190 50 L310 145 Z'), r(240, 60, 28, 50), r(165, 185, 50, 75, 6), r(110, 160, 40, 40, 4), r(230, 160, 40, 40, 4),
    c(350, 50, 30), p('M30 250 C30 215 60 205 60 175 C75 210 95 220 90 250 Z')],
    details: [c(205, 225, 4), ['path', { d: 'M130 160 L130 200 M110 180 L150 180 M250 160 L250 200 M230 180 L270 180' }]],
    play: { say: 'Home sweet home!', groups: [{ cls: 'a-pulse', ids: [7] }, { cls: 'a-sway', ids: [8] }, { cls: 'a-door', ids: [4], details: [0] }, { cls: 'a-glow', ids: [5] }, { cls: 'a-glow d1', ids: [6] }], extras: [['circle', { cx: 254, cy: 45, r: 10, class: 'a-smoke' }], ['circle', { cx: 254, cy: 45, r: 12, class: 'a-smoke d1' }], ['circle', { cx: 254, cy: 45, r: 9, class: 'a-smoke d2' }]] } },
  { id: 'car', icon: '🚗', name: 'car', shapes: [
    r(0, 255, 400, 45), p('M40 225 L40 170 C40 160 50 155 60 155 L110 155 L150 100 L270 100 L310 155 L350 160 C365 162 370 172 370 185 L370 225 Z'),
    p('M160 112 L200 112 L200 155 L128 155 Z'), p('M215 112 L262 112 L292 155 L215 155 Z'), c(115, 230, 35), c(300, 230, 35), c(115, 230, 14), c(300, 230, 14), r(345, 175, 22, 16, 5)],
    details: [['path', { d: 'M207 160 L207 215 M230 175 L250 175' }]],
    play: { say: 'Beep beep! Off we go!', groups: [{ cls: 'a-drive', ids: [1, 2, 3, 8], details: [0], sub: [{ cls: 'a-wheel', ids: [4, 6], extras: [['path', { d: 'M115 200 L115 260 M85 230 L145 230', class: 'spoke' }]] }, { cls: 'a-wheel', ids: [5, 7], extras: [['path', { d: 'M300 200 L300 260 M270 230 L330 230', class: 'spoke' }]] }] }] } },
  { id: 'flower', icon: '🌼', name: 'flower', shapes: [
    r(160, 230, 80, 70, 8), r(150, 220, 100, 22, 6), p('M195 220 L195 135 L207 135 L207 220 Z'), e(160, 185, 38, 16), e(242, 170, 38, 16),
    c(201, 55, 32), c(250, 90, 32), c(232, 145, 32), c(170, 145, 32), c(152, 90, 32), c(201, 98, 30), c(60, 60, 26), c(345, 245, 22)],
    details: [],
    play: { say: 'The flower is dancing in the sun!', groups: [{ cls: 'a-flower', ids: [2, 3, 4, 5, 6, 7, 8, 9, 10] }, { cls: 'a-pulse', ids: [11] }, { cls: 'a-hop', ids: [12] }] } },
  { id: 'rocket', icon: '🚀', name: 'rocket', shapes: [
    p('M200 20 C245 60 255 120 250 200 L150 200 C145 120 155 60 200 20 Z'), p('M150 150 L105 215 L150 200 Z'), p('M250 150 L295 215 L250 200 Z'),
    c(200, 105, 26), p('M165 200 L235 200 L220 245 L200 290 L180 245 Z'), c(60, 70, 10), c(320, 50, 14), c(340, 240, 9), c(70, 230, 16)],
    details: [['path', { d: 'M160 60 L240 60' }]],
    play: { say: 'Three, two, one, blast off!', groups: [{ cls: 'a-launch', ids: [0, 1, 2, 3], details: [0], sub: [{ cls: 'a-flame', ids: [4] }] }, { cls: 'a-twinkle', ids: [5] }, { cls: 'a-twinkle d1', ids: [6] }, { cls: 'a-twinkle d2', ids: [7] }, { cls: 'a-twinkle d1', ids: [8] }] } },
  { id: 'rainbow', icon: '🌈', name: 'rainbow', shapes: [
    p('M30 240 A170 170 0 0 1 370 240 L340 240 A140 140 0 0 0 60 240 Z'), p('M60 240 A140 140 0 0 1 340 240 L310 240 A110 110 0 0 0 90 240 Z'),
    p('M90 240 A110 110 0 0 1 310 240 L280 240 A80 80 0 0 0 120 240 Z'), p('M120 240 A80 80 0 0 1 280 240 L250 240 A50 50 0 0 0 150 240 Z'),
    p('M10 260 C0 230 30 215 50 225 C60 200 100 205 105 230 C130 225 140 260 115 270 L25 270 C15 270 10 265 10 260 Z'),
    p('M290 260 C280 230 310 215 330 225 C340 200 380 205 385 230 C400 235 400 265 385 270 L305 270 C295 270 290 265 290 260 Z'), c(200, 60, 26)],
    details: [],
    play: { say: 'A beautiful rainbow!', groups: [{ cls: 'a-shimmer', ids: [0] }, { cls: 'a-shimmer d1', ids: [1] }, { cls: 'a-shimmer d2', ids: [2] }, { cls: 'a-shimmer d3', ids: [3] }, { cls: 'a-drift', ids: [4] }, { cls: 'a-drift back', ids: [5] }, { cls: 'a-pulse', ids: [6] }] } },
  { id: 'teddy', icon: '🧸', name: 'teddy', shapes: [
    c(140, 50, 28), c(260, 50, 28), c(140, 50, 13), c(260, 50, 13), c(200, 100, 70), e(200, 225, 75, 70), e(200, 230, 40, 38),
    e(118, 200, 24, 45), e(282, 200, 24, 45), e(150, 285, 38, 22), e(250, 285, 38, 22), e(200, 120, 30, 22)],
    details: [c(175, 88, 7), c(225, 88, 7), e(200, 110, 10, 7), ['path', { d: 'M200 117 L200 128 M188 132 C195 138 205 138 212 132' }]],
    play: { say: 'Teddy is dancing!', groups: [{ cls: 'a-dance', ids: [0, 1, 2, 3, 4, 5, 6, 9, 10, 11], details: [0, 1, 2, 3], sub: [{ cls: 'a-wave-l', ids: [7] }, { cls: 'a-wave-r', ids: [8] }] }] } },
  { id: 'paper', icon: '📄', name: 'blank page', shapes: [], details: [] },
];
const COLOURS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#f06292', '#8d6e63', '#212121', '#ffffff'];
const NAMES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'black', 'white'];
const PAPER = '#f3ecdf';

export function Colouring({ pictureId }) {
  const pic = PICTURES.find((x) => x.id === pictureId) || PICTURES[0];
  const blank = !pic.shapes.length;
  const [fills, setFills] = useState({});
  const [lines, setLines] = useState([]);
  const [colour, setColour] = useState(0);
  const [tool, setTool] = useState(blank ? 'crayon' : 'fill');
  const [playing, setPlaying] = useState(false);
  const done = !blank && pic.play && pic.shapes.every((_, i) => fills[i]);
  const cheered = useRef(false);
  useEffect(() => { if (done && !cheered.current) { cheered.current = true; haptic('success'); say('All coloured in! Press play!'); } if (!done) cheered.current = false; }, [done]);
  const play = () => { haptic('medium'); setPlaying(true); say(pic.play.say); };
  const svg = useRef(null);
  const drawing = useRef(null);
  const fg = useRef(oneFinger()).current;   // one finger draws; a resting hand doesn't interrupt it
  const pt = (ev) => { const m = svg.current.getScreenCTM().inverse(); const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [Math.round(q.x), Math.round(q.y)]; };
  const down = (ev) => {
    if (tool !== 'crayon' || !fg.down(ev)) return;
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    drawing.current = ev.pointerId;
    setLines((l) => [...l, { c: COLOURS[colour], pts: [pt(ev)] }]);
  };
  const move = (ev) => {
    if (!fg.move(ev) || drawing.current !== ev.pointerId) return;
    const q = pt(ev);
    setLines((l) => { const last = l[l.length - 1]; const [x, y] = last.pts[last.pts.length - 1]; if (Math.hypot(q[0] - x, q[1] - y) < 3) return l; return [...l.slice(0, -1), { ...last, pts: [...last.pts, q] }]; });
  };
  const up = (ev) => { if (fg.up(ev) && drawing.current === ev.pointerId) drawing.current = null; };
  const fill = (i) => { if (tool !== 'fill' || playing) return; haptic('light'); setFills((f) => ({ ...f, [i]: COLOURS[colour] })); };
  const pick = (i) => { haptic('light'); setColour(i); say(NAMES[i]); };
  const Shape = ([tag, a], i, extra) => { const T = tag; return <T key={i} {...a} {...extra} />; };
  return (
    <div class="col-wrap">
      <div class="col-tools">
        {!blank && <button type="button" class={`col-tool ${tool === 'fill' ? 'on' : ''}`} {...kidTap(() => { haptic('light'); setTool('fill'); })} aria-label="Fill"><Art name="ui-fill" emoji="🪣" class="ico-fill" /></button>}
        <button type="button" class={`col-tool ${tool === 'crayon' ? 'on' : ''}`} {...kidTap(() => { haptic('light'); setTool('crayon'); })} aria-label="Crayon"><Art name="crayon" emoji="🖍️" class="ico-fill" /></button>
        <button type="button" class="col-tool" {...kidTap(() => { haptic('light'); setLines((l) => l.slice(0, -1)); })} aria-label="Undo the last line">↩️</button>
        <button type="button" class="col-tool" {...kidTap(() => { haptic('medium'); setFills({}); setLines([]); })} aria-label="Start again"><Art name="ui-eraser" emoji="🧽" class="ico-fill" /></button>
      </div>
      <svg ref={svg} class={`col-page ${tool}`} viewBox="0 0 400 300" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <rect width="400" height="300" rx="14" fill={fills.bg || PAPER} {...(tool === 'fill' && !playing ? kidTap(() => fill('bg')) : {})} />
        {playing ? <PlayScene pic={pic} fills={fills} /> : <>
        <g class="col-fills">{pic.shapes.map((s, i) => Shape(s, i, { fill: fills[i] || PAPER, ...(tool === 'fill' ? kidTap(() => fill(i)) : {}) }))}</g>
        {!playing && <g class="col-lines">{lines.map((l, i) => <polyline key={i} points={l.pts.map((q) => q.join(',')).join(' ')} stroke={l.c} />)}</g>}
        <g class="col-outline">{pic.shapes.map((s, i) => Shape(s, i))}{pic.details.map((s, i) => Shape(s, `d${i}`, s[0] === 'circle' || s[0] === 'ellipse' ? { class: 'solid' } : {}))}</g>
        </>}
        {playing && <g class="col-lines">{lines.map((l, i) => <polyline key={i} points={l.pts.map((q) => q.join(',')).join(' ')} stroke={l.c} />)}</g>}
      </svg>
      {done && !playing && <button type="button" class="col-play" {...kidTap(play)} aria-label="Play"><Art name="ui-play" emoji="▶" class="ico-fill" /></button>}
      {playing && <button type="button" class="col-play stop" {...kidTap(() => { haptic('light'); setPlaying(false); })} aria-label="Stop and colour"><Art name="crayon" emoji="🖍️" class="ico-fill" /></button>}
      <div class="col-palette">
        {COLOURS.map((cl, i) => <button type="button" key={cl} class={`col-swatch ${colour === i ? 'on' : ''}`} style={{ background: cl }} {...kidTap(() => pick(i))} aria-label={NAMES[i]} />)}
      </div>
    </div>
  );
}

/** The finished picture, come to life: each group of parts (with its own colours and outlines) moves together. */
function PlayScene({ pic, fills }) {
  const used = new Set(), usedD = new Set();
  const mark = (g) => { g.ids.forEach((i) => used.add(i)); (g.details || []).forEach((i) => usedD.add(i)); (g.sub || []).forEach(mark); };
  pic.play.groups.forEach(mark);
  const solid = (s, key, fill) => { const [T, a] = s; return <T key={key} {...a} class={`col-solid ${a.class || ''}`} fill={fill} />; };
  const detail = (s, key) => { const [T, a] = s; return <T key={key} {...a} class={T === 'circle' || T === 'ellipse' ? 'col-dot' : 'col-line'} />; };
  const group = (g, k) => (
    <g key={k} class={`anim ${g.cls}`}>
      {g.ids.map((i) => solid(pic.shapes[i], i, fills[i] || PAPER))}
      {(g.details || []).map((i) => detail(pic.details[i], `d${i}`))}
      {(g.extras || []).map((x, i) => solid(x, `x${i}`, 'none'))}
      {(g.sub || []).map((sg, i) => group(sg, `s${i}`))}
    </g>
  );
  return (
    <g class="col-play-scene">
      {(pic.play.extras || []).map((x, i) => { const [T, a] = x; return <T key={`e${i}`} {...a} class={`anim ${a.class}`} fill="#e8e4dc" stroke="none" />; })}
      {pic.shapes.map((sh, i) => (used.has(i) ? null : solid(sh, i, fills[i] || PAPER)))}
      {pic.details.map((d, i) => (usedD.has(i) ? null : detail(d, `d${i}`)))}
      {pic.play.groups.map(group)}
    </g>
  );
}
