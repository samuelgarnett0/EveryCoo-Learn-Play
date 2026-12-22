// Counting: a few friends drop into the meadow, bobbing about. Tap each one to count it: it jumps for joy,
// its number pops up over it (the counting book's painted numbers, waking up), and the same number
// wakes up in the row along the top. When everyone's counted they all jump together and the narrator says
// the total, then a new lot drop in.
import { useState, useEffect, useRef, useMemo } from 'preact/hooks';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { Art } from '../../lib/art.jsx';
import { cooReact } from '../../ui/Mascot.jsx';
import { logAnswer } from '../../lib/playlog.js';

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
// [art name, emoji, one, many]
const THINGS = [
  ['duck', '🦆', 'duck', 'ducks'], ['apple', '🍎', 'apple', 'apples'], ['fish', '🐟', 'fish', 'fish'], ['balloon', '🎈', 'balloon', 'balloons'],
  ['car', '🚗', 'car', 'cars'], ['strawberry', '🍓', 'strawberry', 'strawberries'], ['ladybird', '🐞', 'ladybird', 'ladybirds'], ['chick', '🐤', 'chick', 'chicks'],
  ['bee', '🐝', 'bee', 'bees'], ['butterfly', '🦋', 'butterfly', 'butterflies'], ['frog', '🐸', 'frog', 'frogs'], ['teddy', '🧸', 'teddy', 'teddies'],
  ['banana', '🍌', 'banana', 'bananas'], ['cupcake', '🧁', 'cupcake', 'cupcakes'], ['rabbit', '🐇', 'rabbit', 'rabbits'], ['pig', '🐷', 'pig', 'pigs'],
];
// the counting book's painted numbers, made daytime (no night glow or sparkles): scripts/day-numbers.py
const NUMS = (k, on) => `./art/numbers/n${k}${on ? '-on' : ''}.webp`;

/** Where each friend sits: one or two gentle rows, a little higgledy-piggledy. */
function layout(n, seed) {
  let s = seed;
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const rows = n <= 5 ? 1 : 2, per = Math.ceil(n / rows);
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / per), col = i % per, inRow = row === rows - 1 ? n - per * (rows - 1) : per;
    return { x: ((col + 0.5) / inRow) * 100 + (r() - 0.5) * (40 / inRow), y: (rows === 1 ? 55 : row ? 74 : 34) + (r() - 0.5) * 8, rot: (r() - 0.5) * 16, d: r() * 1.2 };
  });
}

export function Counting({ max }) {
  const [round, setRound] = useState(0);
  const last = useRef(-1);
  const { n, thing, spots } = useMemo(() => {
    let t; do { t = Math.floor(Math.random() * THINGS.length); } while (t === last.current);
    last.current = t;
    const n = Math.min(max, 1 + Math.floor(Math.random() * max));
    return { n: Math.max(2, n), thing: THINGS[t], spots: layout(Math.max(2, n), round * 7 + 3) };
  }, [round, max]);
  const [counted, setCounted] = useState([]);      // the order they were tapped
  const [all, setAll] = useState(false);
  const asked = useRef(0);
  useEffect(() => { setCounted([]); setAll(false); asked.current = Date.now(); const t = setTimeout(() => say(`Let's count the ${thing[3]}!`), 500); return () => clearTimeout(t); }, [round]);
  const tap = (i) => {
    if (all || counted.includes(i)) { haptic('light'); return; }
    const k = counted.length + 1;
    haptic(k === n ? 'success' : 'medium');
    setCounted([...counted, i]);
    say(NUM[k]);
    if (k === n) {
      logAnswer(`count ${n} ${thing[3]}`, true, Date.now() - asked.current);
      setTimeout(() => { setAll(true); cooReact('right'); say(`${NUM[n][0].toUpperCase()}${NUM[n].slice(1)} ${n === 1 ? thing[2] : thing[3]}!`); }, 700);
      setTimeout(() => setRound((r) => r + 1), 3600);
    }
  };
  return (
    <div class={`cn-wrap ${all ? 'all' : ''}`} key={round} style={{ '--n': n }}>
      <div class="cn-row" aria-hidden="true">
        {Array.from({ length: n }, (_, k) => (
          <img key={k} class={`cn-num ${k < counted.length ? 'on' : ''}`} style={{ '--k': k }} src={NUMS(k + 1, k < counted.length)} alt="" draggable={false} />
        ))}
      </div>
      <div class="cn-field">
        {spots.map((p, i) => {
          const k = counted.indexOf(i) + 1;
          return (
            <button type="button" key={i} class={`cn-it ${k ? 'got' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%`, '--rot': `${p.rot}deg`, '--d': `${p.d}s`, '--i': i }}
              {...kidTap(() => tap(i))} aria-label={k ? `${thing[2]} number ${k}` : thing[2]}>
              <span class="cn-body"><Art name={thing[0]} emoji={thing[1]} class="cn-art" /></span>
              {k > 0 && <img class="cn-badge" src={NUMS(k, true)} alt="" draggable={false} />}
            </button>
          );
        })}
      </div>
      {all && <div class="cn-total" aria-live="polite"><img src={NUMS(n, true)} alt={String(n)} /></div>}
    </div>
  );
}
