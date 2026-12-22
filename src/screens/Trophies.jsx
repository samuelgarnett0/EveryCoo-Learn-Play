// The trophy cabinet: the chore badges a child has won in EveryCoo, drawn as cartoon trophies on wooden
// shelves. New ones arrive one at a time with a cheer. A few not won yet sit as dotted shadows, so there's
// something to aim for. Everything is narrated, so no reading is needed.
import { useEffect, useState } from 'preact/hooks';
import { useStore, setState, getState, currentChild } from '../lib/store.js';
import { Art } from '../lib/art.jsx';
import { haptic } from '../lib/native.js';
import { say } from '../lib/speak.js';
import { Trophy } from '../ui/Trophy.jsx';
import { Coo, cooReact } from '../ui/Mascot.jsx';
import { sparkle } from './Home.jsx';

const SHELF = 4;
const SOON = 3; // how many not-won-yet shadows to show

/** The trophies won, oldest first, and the few closest to being won. */
export function cabinetOf(child) {
  const all = child?.badges || [];
  const won = all.filter((b) => b.earned).sort((a, b) => (a.earned < b.earned ? -1 : a.earned > b.earned ? 1 : 0));
  const soon = all.filter((b) => !b.earned && !b.off).sort((a, b) => b.progress - a.progress).slice(0, SOON);
  return { won, soon };
}

/** How many trophies this child hasn't seen in the cabinet yet. */
export const newTrophies = (child) => cabinetOf(child).won.filter((b) => !(child?.trophiesSeen || []).includes(b.id)).length;

export function Trophies({ go }) {
  const kid = useStore(currentChild);
  const { won, soon } = cabinetOf(kid);
  const [seen] = useState(() => kid?.trophiesSeen || []);
  const fresh = won.filter((b) => !seen.includes(b.id));
  const [show, setShow] = useState(null);       // the trophy held up big
  const [queue, setQueue] = useState(fresh);    // new ones still to celebrate

  useEffect(() => {
    if (!won.length) { setTimeout(() => say(kid?.linked ? 'Help at home to win trophies!' : 'Your trophies will live here!'), 400); return; }
    if (!fresh.length) setTimeout(() => say(won.length === 1 ? 'Your trophy!' : `Your ${won.length} trophies!`), 400);
    // remember they've been seen, so the home button stops showing them as new
    if (kid) setState((s) => ({ children: s.children.map((c) => (c.id === kid.id ? { ...c, trophiesSeen: (c.badges || []).filter((b) => b.earned).map((b) => b.id) } : c)) }));
  }, []);

  // new trophies: one at a time, held up big with a cheer
  useEffect(() => {
    if (show || !queue.length) return;
    const t = setTimeout(() => { const b = queue[0]; setQueue(queue.slice(1)); hold(b, true); }, 700);
    return () => clearTimeout(t);
  }, [queue, show]);

  const hold = (b, isNew) => {
    haptic(isNew ? 'success' : 'light');
    cooReact(isNew ? 'right' : 'tap');
    setShow({ b, isNew });
    say(isNew ? `A new trophy! ${b.title}!` : `${b.title}! ${b.desc || ''}`);
  };
  const tapSoon = (ev, b) => {
    haptic('light'); sparkle(ev);
    say(b.progress >= 0.75 ? 'Nearly there! Keep helping!' : 'Keep helping at home to win this one!');
  };

  const items = [...won.map((b) => ({ b })), ...soon.map((b) => ({ b, locked: true }))];
  const shelves = [];
  for (let i = 0; i < Math.max(2, Math.ceil(items.length / SHELF)); i++) shelves.push(items.slice(i * SHELF, i * SHELF + SHELF));

  return (
    <div class="trophies">
      <header class="dress-top">
        <button type="button" class="round-btn" onClick={() => { haptic('light'); go('home'); }} aria-label="Back"><Art name="ui-back" emoji="‹" class="ico-fill" /></button>
        <h1 class="tr-h">🏆 Trophies</h1>
        <span class="tr-count" aria-label={`${won.length} trophies`}>{won.length}</span>
      </header>
      <div class="tr-cabinet">
        <div class="tr-glass">
          {shelves.map((row, r) => (
            <div class="tr-shelf" key={r}>
              {row.map(({ b, locked }, i) => (
                <button type="button" key={b.id} class={`tr-item ${locked ? 'soon' : ''} ${!locked && !seen.includes(b.id) ? 'new' : ''}`} style={{ '--i': r * SHELF + i }}
                  onClick={(ev) => (locked ? tapSoon(ev, b) : (sparkle(ev), hold(b)))} aria-label={locked ? 'A trophy still to win' : b.title}>
                  <Trophy b={b} locked={locked} />
                  {locked && <span class="tr-bar"><i style={{ width: `${Math.round(b.progress * 100)}%` }} /></span>}
                </button>
              ))}
            </div>
          ))}
          {!won.length && <p class="tr-empty">{kid?.linked ? 'Help at home to win trophies!' : 'Your trophies will live here!'}</p>}
        </div>
      </div>
      <Coo roam={false} size="min(22vh, 20vw)" class="tr-coo" />
      {show && (
        <div class="tr-show" onClick={() => setShow(null)} role="dialog" aria-label={show.b.title}>
          <div class={`tr-big ${show.isNew ? 'arrive' : 'wobble'}`}><Trophy b={show.b} /></div>
          <b class="tr-title">{show.b.title}</b>
          {show.isNew && <span class="tr-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>}
        </div>
      )}
    </div>
  );
}

// for checks in the browser: a few made-up badges on the current child
if (typeof window !== 'undefined') window.__demoTrophies = () => {
  const kid = currentChild(getState());
  const mk = (id, title, emoji, tier, shape, earned, progress = 1) => ({ id, group: '', title, emoji, desc: '', tier, shape, earned, progress, have: 0, need: 0 });
  const badges = [mk('total-10', 'Helping hand', '🤝', 'bronze', 'circle', '2026-12-01'), mk('perfect-3', 'Hat-trick', '✨', 'teal', 'hex', '2026-12-05'),
    mk('chore-bed-7', 'Make bed: a whole week', '🛏️', 'bronze', 'oct', '2026-12-10'), mk('total-50', 'Busy bee', '🐝', 'silver', 'circle', '2026-12-20'),
    mk('perfect-7', 'Perfect week', '⭐', 'gold', 'hex', null, 0.8), mk('coins-100', 'Piggy bank', '🐷', 'rose', 'circle', null, 0.4), mk('total-100', 'Super helper', '🦸', 'gold', 'circle', null, 0.5)];
  setState((s) => ({ children: s.children.map((c) => (c.id === kid.id ? { ...c, linked: c.linked || 'demo', badges, trophiesSeen: ['total-10', 'perfect-3'] } : c)) }));
};
