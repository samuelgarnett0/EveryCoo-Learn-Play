// The child's home: a little world. Sky, drifting clouds, the sun (or the moon at night) and rolling hills,
// with Coo on his hill at the bottom left. Two big choices – Learn and Play – then a few big tiles for that
// choice, the ones for the child's age first. Everything squishes, bounces and answers a tap.
import { useState, useEffect, useRef } from 'preact/hooks';
import { toast } from '../ui/kit.jsx';
import { onBack } from '../lib/nav.jsx';
import { Avatar } from './Landing.jsx';
import { CoinCount } from './DressUp.jsx';
import { canPin, appPinned, setAppPinned } from '../lib/bookView.js';
import { useStore, setState, currentChild, ageMonths, getState } from '../lib/store.js';
import { GAMES, openLearnGame, photosOf } from './Learn.jsx';
import { parentGate } from '../ui/ParentGate.jsx';
import { haptic } from '../lib/native.js';
import { say } from '../lib/speak.js';
import { Coo, cooReact } from '../ui/Mascot.jsx';
import { Art } from '../lib/art.jsx';
import { musicOnHome } from '../lib/music.js';
import { useUpdate, hasUpdate } from '../lib/updater.js';
import { cabinetOf, newTrophies } from './Trophies.jsx';
import { STORIES } from '../lib/stories.js';
import { openStory } from './Stories.jsx';
export const COUNT_BOOK = 'count-stars-play';

export const CATEGORIES = [
  { id: 'learn', label: 'Learn', icon: '🔤', mini: ['🐶', '🔢', '🍎'], tone: 't0', hello: "Let's learn!",
    games: ['look', 'find', 'sounds', 'photos', 'feel', 'count', 'colours', 'findcoo', 'silly', 'opposites', 'order', 'spot', 'letters', 'trace', 'robot'] },
  { id: 'play', label: 'Play', icon: '🎨', mini: ['🖍️', '🏎️', '🔧'], tone: 't1', hello: "Let's play!",
    games: ['stories', 'stickers', 'colouring', 'pairs', 'rhymes', 'help', 'race', 'sledge', 'gadgets'] },
  { id: 'dress', label: 'Dress up', icon: '👕', mini: ['🎩', '👓', '👟'], tone: 't2', hello: "Let's dress up!", page: 'dressup' },
];
// the story books (moved from EveryCoo) open their own library page
const STORIES_TILE = { id: 'stories', icon: '📚', label: 'Stories', from: 0 };
const isNight = () => document.documentElement.dataset.night === '1' || document.documentElement.dataset.theme === 'dark';

/** A little burst of sparkles where a finger landed. */
export function sparkle(ev, chars = ['✨', '⭐', '💛']) {
  const x = ev?.clientX ?? innerWidth / 2, y = ev?.clientY ?? innerHeight / 2;
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('span'); s.className = 'sparkle'; s.textContent = chars[i % chars.length];
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    const a = (i / 6) * Math.PI * 2; s.style.setProperty('--dx', `${Math.cos(a) * 60}px`); s.style.setProperty('--dy', `${Math.sin(a) * 60}px`);
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
  }
}

function Sky() {
  const night = isNight();
  const [poke, setPoke] = useState({});
  const tap = (k) => (ev) => { haptic('light'); sparkle(ev, k === 'sun' ? ['☀️', '✨'] : k === 'moon' ? ['⭐', '✨'] : ['💧', '☁️']); setPoke((p) => ({ ...p, [k]: (p[k] || 0) + 1 })); };
  return (
    <div class="sky" aria-hidden="true">
      {night && <div class="stars">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 45}%`, animationDelay: `${(i % 6) * .7}s` }} />)}</div>}
      <button type="button" tabIndex={-1} class={`orb ${night ? 'moon' : 'sun'}`} key={`o${poke.sun || 0}${poke.moon || 0}`} onClick={tap(night ? 'moon' : 'sun')} />
      {[0, 1, 2].map((i) => <button type="button" tabIndex={-1} key={`c${i}-${poke[`c${i}`] || 0}`} class={`cloud c${i} ${poke[`c${i}`] ? 'poked' : ''}`} onClick={tap(`c${i}`)} />)}
    </div>
  );
}

function Hills() {
  const [wig, setWig] = useState(-1);
  return (
    <div class="hills" aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" class="hill back"><path d="M0 150 C200 60 380 90 560 140 C760 195 940 70 1200 120 L1200 300 L0 300 Z" /></svg>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" class="hill mid"><path d="M0 200 C260 150 520 230 760 190 C960 160 1080 200 1200 180 L1200 300 L0 300 Z" /></svg>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" class="hill front"><path d="M0 150 C120 110 300 110 420 170 C560 240 900 230 1200 240 L1200 300 L0 300 Z" /></svg>
      <div class="flowers">{['🌼', '🌷', '🌼', '🌸', '🌼'].map((f, i) => (
        <button type="button" tabIndex={-1} key={i} class={`flower f${i} ${wig === i ? 'wig' : ''}`} onClick={(ev) => { haptic('light'); sparkle(ev, ['🐝', '✨']); setWig(i); setTimeout(() => setWig(-1), 700); }}>{f}</button>
      ))}</div>
    </div>
  );
}

let shownGreet = 0;   // Coo's entrance plays once per sign-in, not every time the home screen comes back
export function Home({ go, greet = 0 }) {
  const s = useStore();
  const [cabOpen, setCabOpen] = useState(false);   // the cabinet's doors swing open when it's tapped
  const kid = currentChild(s);
  const m = ageMonths(kid.birth);
  const [cat, setCat] = useState(null);
  const [fresh] = useState(() => { const f = greet && greet !== shownGreet; shownGreet = greet; return !!f; });
  const [hello, setHello] = useState(fresh);
  useEffect(() => { if (!hello) return undefined; const t = setTimeout(() => setHello(false), 5200); return () => clearTimeout(t); }, []);
  const [more, setMore] = useState(false);
  // more games further down? then the list fades at the bottom and a bouncing arrow says so
  const grid = useRef(null);
  const [below, setBelow] = useState(false);
  const checkBelow = () => { const g = grid.current; setBelow(!!g && g.scrollHeight - g.scrollTop - g.clientHeight > 12); };
  useEffect(() => {
    const g = grid.current; if (!g) return;
    checkBelow();
    const ro = new ResizeObserver(checkBelow); ro.observe(g);
    // a little bounce when the list opens, to show it moves
    const t = setTimeout(() => { if (g.scrollHeight > g.clientHeight + 12 && g.scrollTop === 0) { g.scrollTo({ top: 70, behavior: 'smooth' }); setTimeout(() => g.scrollTo({ top: 0, behavior: 'smooth' }), 520); } }, 900);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [cat, more]);
  const [pinned, setPin] = useState(appPinned());
  const togglePin = () => {
    haptic('light');
    if (pinned) { parentGate(async () => { await setAppPinned(false); setPin(false); toast('Unpinned'); }, 'Unpin the app'); return; }
    toast('Tap Pin or Start if your phone asks');
    setAppPinned(true).then((ok) => { setPin(ok); toast(ok ? 'Pinned 📌 Children can explore the whole app, but can\'t leave it' : 'Not pinned. Switch on App pinning in the phone\'s Settings (search "pin"), then try again'); });
  };
  const upd = useUpdate();
  useEffect(() => { musicOnHome(true); return () => musicOnHome(false); }, []);
  useEffect(() => { setMore(false); }, [cat]);
  useEffect(() => (cat ? onBack(() => { haptic('light'); setCat(null); }) : undefined), [cat]);   // Back: out of Learn/Play first
  const choose = (c, ev) => {
    haptic('medium'); sparkle(ev); say(c.hello); cooReact('tap');
    setTimeout(() => (c.page ? go(c.page) : setCat(c.id)), 260);
  };
  const open = (x, ev) => {
    sparkle(ev);
    if (x.id === 'stories') { setTimeout(() => go('stories'), 180); return; }
    if (x.id === 'photos' && !photosOf(getState()).length) { parentGate(() => go('grownups'), 'Grown-ups add photo cards'); return; }
    // Counting is the painted counting book (wake everyone up and count to ten), opened straight away
    if (x.id === 'count') { const book = STORIES.find((b) => b.id === COUNT_BOOK); if (book) { setTimeout(() => openStory(book), 180); return; } }
    setTimeout(() => openLearnGame(x.id), 180);
  };
  const c = CATEGORIES.find((x) => x.id === cat);
  const games = c ? c.games.map((id) => (id === 'stories' ? STORIES_TILE : GAMES.find((g) => g.id === id))).filter(Boolean) : [];
  const now = games.filter((g) => m >= g.from), later = games.filter((g) => m < g.from);
  return (
    <div class={`world ${s.settings.spots ? 'spots' : ''}`}>
      <Sky />
      <Hills />
      <header class="world-top">
        {c ? <button type="button" class="round-btn back-btn" onClick={() => { haptic('light'); setCat(null); }} aria-label="Back"><Art name="ui-back" emoji="‹" class="ico-fill" /></button>
          : <div class="brand"><span class="brand-mark" aria-hidden="true" /><b>Learn &amp; Play</b></div>}
        {s.children.length > 1 && (
          <button type="button" class="who-now" onClick={() => { haptic('light'); go('landing'); }} aria-label={`${kid.name} is playing. Change who's playing`}>
            <Avatar child={kid} size="44px" /><b>{kid.name}</b>
          </button>
        )}
        <CoinCount />
        {hasUpdate(upd) && <button type="button" class="update-pill" onClick={() => parentGate(() => go('grownups'), 'A new test build is ready')}>⬇ Update</button>}
        {canPin && (s.settings.pinHome !== false || pinned) && <button type="button" class={`round-btn pin-btn ${pinned ? 'on' : ''}`} onClick={togglePin} aria-label={pinned ? 'App pinned: unpin' : 'Pin the app'}><Art name="ui-pin" emoji="📌" class="ico-fill" /></button>}
        <button type="button" class="round-btn lock-btn" onClick={() => parentGate(() => go('grownups'), 'The grown-ups area')} aria-label="Grown-ups area"><Art name="ui-lock" emoji="🔒" class="ico-fill" /></button>
      </header>

      {hello && <h1 class="greet-title" aria-live="polite">Hello{kid.name ? `, ${kid.name}` : ''}!</h1>}
      <main class={`world-main ${c ? 'in' : ''} ${hello ? 'hush' : ''}`} key={cat || 'home'}>
        {!c && (
          <div class="cats">
            {CATEGORIES.map((x, i) => (
              <button type="button" key={x.id} class={`cat ${x.tone}`} style={{ '--i': i }} onClick={(ev) => choose(x, ev)}>
                <span class="cat-pic"><Art name={`cat-${x.id}`} emoji={x.icon} class="cat-ico" /></span>
                <b class="cat-label">{x.label}</b>
                <span class="cat-mini">{x.mini.map((e) => <i key={e}>{e}</i>)}</span>
              </button>
            ))}
          </div>
        )}
        {c && (
          <div class="games">
            <h2 class="games-h">{c.icon} {c.label}</h2>
            <div class={`game-grid ${below ? "fade-below" : ""}`} ref={grid} onScroll={checkBelow}>
              {[...now, ...(more ? later : [])].map((x, i) => (
                <button type="button" key={x.id} class={`game t${i % 5}`} style={{ '--i': i }} onClick={(ev) => open(x, ev)}>
                  <span class="game-pic"><Art name={`game-${x.id}`} emoji={x.icon} class="game-ico" /></span><b>{x.label}</b>
                </button>
              ))}
              {later.length > 0 && !more && <button type="button" class="game more" style={{ '--i': now.length }} onClick={() => { haptic('light'); setMore(true); }}><span class="game-pic"><Art name="game-more" emoji="＋" class="game-ico" /></span><b>More</b></button>}
            </div>
            {below && (
              <button type="button" class="more-below" aria-label="More games below" onClick={() => { haptic('light'); const g = grid.current; g?.scrollBy({ top: g.clientHeight * 0.8, behavior: 'smooth' }); }}>
                <svg viewBox="0 0 60 40" aria-hidden="true"><path d="M8 8 L30 30 L52 8" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" /><path d="M8 8 L30 30 L52 8" fill="none" stroke="#7a529c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </button>
            )}
          </div>
        )}
      </main>

      {!c && (
        <button type="button" class={`cabinet-btn ${newTrophies(kid) ? 'has-new' : ''}`} onClick={(ev) => { haptic('medium'); sparkle(ev); say('Trophies!'); setCabOpen(true); setTimeout(() => go('trophies'), 420); }} aria-label="Trophies">
          <span class="cab-box" aria-hidden="true"><Art name={cabOpen ? 'trophy-cabinet-open' : 'trophy-cabinet'} emoji="🏆" class="cab-ico" /></span>
          <b>Trophies</b>
          {cabinetOf(kid).won.length > 0 && <span class="cab-n">{newTrophies(kid) ? `${newTrophies(kid)} new!` : cabinetOf(kid).won.length}</span>}
        </button>
      )}
      <Coo size="var(--coo-size)" class="home-coo" entrance={fresh} />
    </div>
  );
}
