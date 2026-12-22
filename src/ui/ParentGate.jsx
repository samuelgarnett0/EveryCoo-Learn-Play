// A grown-up check before settings, links, contact and anything to buy: a sum written in words,
// answered on a keypad. Young children can't read or work it out; a parent can in a few seconds.
import { useState, useMemo } from 'preact/hooks';
import { createPortal } from 'preact/compat';

const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
let show = null;
/** Ask for a grown-up, then run `then`. */
export function parentGate(then, why = 'This part is for grown-ups') { show?.({ then, why }); }

export function ParentGateHost() {
  const [g, setG] = useState(null);
  show = setG;
  return g ? createPortal(<Gate {...g} close={() => setG(null)} />, document.body) : null;
}

function Gate({ then, why, close }) {
  const q = useMemo(() => { const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7); return { a, b, ans: a * b }; }, []);
  const [typed, setTyped] = useState('');
  const [bad, setBad] = useState(false);
  const press = (d) => {
    const t = (typed + d).slice(0, 2);
    setTyped(t); setBad(false);
    if (t.length === String(q.ans).length) {
      if (Number(t) === q.ans) { close(); then(); } else { setBad(true); setTimeout(() => { setTyped(''); setBad(false); }, 700); }
    }
  };
  return (
    <div class="gate-wrap" role="dialog" aria-modal="true" aria-label="Grown-ups only" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div class="gate card">
        <p class="gate-why">🔒 {why}</p>
        <p class="gate-q">What is <b>{W[q.a]}</b> times <b>{W[q.b]}</b>?</p>
        <div class={`gate-typed ${bad ? 'bad' : ''}`}>{typed || ' '}</div>
        <div class="gate-keys">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button type="button" key={d} class="gate-key" onClick={() => press(d)}>{d}</button>)}
          <button type="button" class="gate-key soft" onClick={close}>Back</button>
          <button type="button" class="gate-key" onClick={() => press(0)}>0</button>
          <button type="button" class="gate-key soft" onClick={() => setTyped('')}>⌫</button>
        </div>
      </div>
    </div>
  );
}
