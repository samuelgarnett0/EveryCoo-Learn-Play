// The child's home: who's playing, and big game tiles – games for their age first.
import { useStore, setState, currentChild, ageMonths, getState } from '../lib/store.js';
import { GAMES, openLearnGame, photosOf } from './Learn.jsx';
import { parentGate } from '../ui/ParentGate.jsx';
import { haptic } from '../lib/native.js';
import { Coo } from '../ui/Mascot.jsx';

export function Home({ go }) {
  const s = useStore();
  const kid = currentChild(s);
  const m = ageMonths(kid.birth);
  const now = GAMES.filter((x) => m >= x.from), later = GAMES.filter((x) => m < x.from);
  const open = (x) => {
    if (x.id === 'photos' && !photosOf(getState()).length) { parentGate(() => go('grownups'), 'Grown-ups add photo cards'); return; }
    openLearnGame(x.id);
  };
  const tile = (x, i) => (
    <button type="button" key={x.id} class={`tile t${i % 5}`} onClick={() => open(x)}>
      <span class="tile-ico">{x.icon}</span><b>{x.label}</b>
    </button>
  );
  return (
    <div class="screen home">
      <header class="home-head">
        <div class="brand"><span class="brand-mark" aria-hidden="true" /><div><h1>Learn &amp; Play</h1><small>EveryCoo</small></div></div>
        <button type="button" class="grown-btn" onClick={() => parentGate(() => go('grownups'), 'The grown-ups area')} aria-label="Grown-ups area">🔒 Grown-ups</button>
      </header>
      {s.children.length > 1 && (
        <div class="kids" role="radiogroup" aria-label="Who's playing?">
          {s.children.map((c) => (
            <button type="button" key={c.id} role="radio" aria-checked={c.id === kid.id} class={`kid ${c.id === kid.id ? 'on' : ''}`} style={{ '--kc': c.colour }}
              onClick={() => { haptic('light'); setState({ childId: c.id }); }}>
              <span class="kid-dot">{c.name.slice(0, 1).toUpperCase()}</span>{c.name}
            </button>
          ))}
        </div>
      )}
      <Coo size="min(34vw, 170px)" class="home-coo" />
      {kid.name && <p class="hello">Hello, <b>{kid.name}</b>! What shall we play?</p>}
      <div class="tiles">{now.map(tile)}</div>
      {later.length > 0 && <><h3 class="tiles-h">When you're a little older</h3><div class="tiles later">{later.map(tile)}</div></>}
    </div>
  );
}
