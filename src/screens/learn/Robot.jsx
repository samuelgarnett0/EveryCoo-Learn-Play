// Robot route: put arrows in a row, press Go, and the robot follows them to the flag.
// Rules and levels are in robotLogic.js (tested in tests/robot.test.mjs).
import { useState, useEffect, useRef } from 'preact/hooks';
import { Art } from '../../lib/art.jsx';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { logAnswer } from '../../lib/playlog.js';
import { LEVELS, run, find } from './robotLogic.js';

export { LEVELS };
const TOOL = {
  U: { icon: '⬆️', word: 'up' }, D: { icon: '⬇️', word: 'down' }, L: { icon: '⬅️', word: 'left' }, R: { icon: '➡️', word: 'right' },
  J: { icon: '🦘', word: 'jump' }, x2: { icon: '×2', word: 'two times' }, x3: { icon: '×3', word: 'three times' },
};
const TILE = { '#': '🌳', o: '🪨', k: '🔑', D: '🚪', F: '🏁' };
const TILE_ART = { '#': 'robot-tree', o: 'robot-rock', k: 'robot-key', D: 'robot-gate', F: 'robot-flag' };

export function Robot({ levelId, onNext }) {
  const level = LEVELS.find((l) => l.id === Number(levelId)) || LEVELS[0];
  const [prog, setProg] = useState([]);
  const [pos, setPos] = useState(find(level.map, 'S'));
  const [state, setState] = useState({ at: -1, bump: null, jump: false, key: false, won: false, running: false });
  const [dir, setDir] = useState('front');   // which way the robot faces: front, left, right, back
  const timers = useRef([]);
  const started = useRef(Date.now());
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => { const t = setTimeout(() => say(level.id === 1 ? 'Help the robot get to the flag! Put arrows in a row, then press Go' : level.name), 400); return () => { clearTimeout(t); clear(); }; }, []);

  const add = (c) => { if (state.running) return; if (prog.length >= level.slots) { say('No more room. Press Go!'); return; } haptic('light'); say(TOOL[c].word); setProg([...prog, c]); };
  const remove = (i) => { if (state.running) return; haptic('light'); setProg(prog.filter((_, k) => k !== i)); };
  const reset = () => { clear(); setDir('front'); setPos(find(level.map, 'S')); setState({ at: -1, bump: null, jump: false, key: false, won: false, running: false }); };
  const go = () => {
    if (!prog.length) { say('Add some arrows first'); return; }
    reset(); haptic('medium');
    const { steps, result } = run(level, prog);
    let key = false;
    steps.forEach((s, i) => timers.current.push(setTimeout(() => {
      if (s.key) { key = true; haptic('light'); say('Got the key!'); }
      if (!s.bump) setPos((p) => { const dx = s.x - p[0], dy = s.y - p[1]; setDir(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : dx < 0 ? 'left' : 'front') : (dy < 0 ? 'back' : 'front')); return [s.x, s.y]; });
      setState({ at: s.from, bump: s.bump || null, jump: s.jump, key, won: false, running: true });
    }, 250 + i * 520)));
    timers.current.push(setTimeout(() => {
      const won = result === 'win';
      setState((st) => ({ ...st, won, running: false, at: -1 }));
      logAnswer(`robot level ${level.id}`, won, Date.now() - started.current);
      if (won) { haptic('success'); say('Hooray! The robot made it!'); }
      else { haptic('warning'); say(result === 'bump' ? 'Bump! Try a different way' : 'Not there yet. Add some more'); }
    }, 300 + steps.length * 520));
  };

  const cols = level.map[0].length;
  return (
    <div class="rb-wrap">
      <div class="rb-board" style={{ '--cols': cols, '--rows': level.map.length }}>
        {level.map.flatMap((row, y) => [...row].map((ch, x) => (
          <div key={`${x}-${y}`} class={`rb-cell ${ch === '#' ? 'tree' : ''}`}>{ch === 'k' && state.key ? '' : ch === 'D' && state.key ? <Art name="robot-gate-open" emoji="🔓" class="rb-art" /> : TILE[ch] ? <Art name={TILE_ART[ch]} emoji={TILE[ch]} class="rb-art" /> : ''}</div>
        )))}
        <div class={`rb-bot ${state.running && !state.won && !state.bump ? 'walking' : ''} ${state.jump && state.running ? 'hop' : ''} ${state.bump ? 'bump' : ''} ${state.won ? 'won' : ''}`}
          style={{ '--x': pos[0], '--y': pos[1], '--bx': state.bump?.[0] || 0, '--by': state.bump?.[1] || 0 }}>
          <Art name={state.won ? 'robot-hooray' : state.bump ? 'robot-dizzy' : state.running ? (dir === 'back' ? 'robot-back' : dir === 'front' ? 'robot-front' : 'robot-side') : 'robot-front'} emoji="🤖" class={`rb-art ${dir === 'left' && state.running && !state.won && !state.bump ? 'flip' : ''}`} />
        </div>
      </div>
      <div class="rb-prog" aria-label="The robot's commands">
        {Array.from({ length: level.slots }, (_, i) => (
          <button type="button" key={i} class={`rb-slot ${prog[i] ? 'full' : ''} ${state.at === i ? 'now' : ''}`} {...kidTap(() => prog[i] && remove(i))} aria-label={prog[i] ? `${TOOL[prog[i]].word}: tap to take away` : 'empty'}>
            {prog[i] ? TOOL[prog[i]].icon : ''}
          </button>
        ))}
      </div>
      <div class="rb-tools">
        {level.tools.map((c) => <button type="button" key={c} class="rb-tool" {...kidTap(() => add(c))} aria-label={TOOL[c].word}>{c === 'J' ? <Art name="robot-spring" emoji="🦘" class="rb-art" /> : TOOL[c].icon}</button>)}
        <span class="rb-gap" />
        {state.won && onNext && <button type="button" class="rt-btn go" {...kidTap(onNext)}>Next ➡</button>}
        {!state.won && <button type="button" class="rt-btn go" disabled={state.running} {...kidTap(go)}>▶ Go</button>}
        <button type="button" class="rt-btn" {...kidTap(() => { haptic('medium'); reset(); setProg([]); })} aria-label="Clear">🧽</button>
      </div>
    </div>
  );
}
