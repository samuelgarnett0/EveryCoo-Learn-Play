// Stories for children: a bookshelf. Chunky books stand on wooden shelves; tap one and it wobbles, slides out
// and opens. Stars under a book count the times it's been read. The second shelf holds real books read at home
// (a grown-up takes a photo of the cover): they can't be read here, but each one gets a tick and a star every
// time it's read again. Grown-up things (adding your own books, recording, deleting) are behind the lock.
import { useState, useEffect, useRef } from 'preact/hooks';
import { useStore, setState, getState, currentChild, ageMonths } from '../lib/store.js';
import { haptic } from '../lib/native.js';
import { say } from '../lib/speak.js';
import { parentGate } from '../ui/ParentGate.jsx';
import { openSheet, toast, Field, Btn, confirmDelete } from '../ui/kit.jsx';
import { STORIES, storiesFor } from '../lib/stories.js';
import { bookAsStory } from '../lib/storybooks.js';
import { useMediaUrl } from '../lib/media.js';
import { Art } from '../lib/art.jsx';
import { Coo } from '../ui/Mascot.jsx';
import { openStory, StoriesPanel } from './Stories.jsx';
import { sparkle } from './Home.jsx';

const uid = () => Math.random().toString(36).slice(2, 10);
const realOf = (s) => (s.realBooks || {})[currentChild(s).id] || [];
const saveReal = (list) => setState((s) => ({ realBooks: { ...(s.realBooks || {}), [currentChild(s).id]: list } }));

/** A photo shrunk to a small cover (kept on the phone). */
function shrink(file, max = 420) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82)); };
    img.onerror = rej; img.src = url;
  });
}

/** One book standing on the shelf. */
function Book({ story, reads, i, onOpen }) {
  const custom = useMediaUrl(story.custom ? story.cover : null);
  const [out, setOut] = useState(false);
  const pick = (ev) => {
    if (out) return;
    haptic('medium'); sparkle(ev, ['⭐', '✨']);
    setOut(true); say(story.title);
    setTimeout(() => { onOpen(); setOut(false); }, 650);
  };
  const tint = story.tint || ['#e58f8f', '#f2b48f'];
  return (
    <button type="button" class={`shb ${out ? 'out' : ''}`} style={{ '--i': i, '--c1': tint[0], '--c2': tint[1], '--r': `${((i * 37) % 7) - 3}deg` }} onClick={pick} aria-label={story.title}>
      <span class="shb-cover">
        {story.coverImg || custom
          ? <img class="shb-img" src={story.coverImg || custom} alt="" draggable={false} />
          : <span class="shb-pic"><Art emoji={story.cover || '📘'} class="shb-art" /></span>}
        <b class="shb-title">{story.title.replace(/:.*/, '')}</b>
        {story.interactive && <span class="shb-tap" aria-hidden="true">👆</span>}
      </span>
      {reads > 0 && <span class="shb-stars" aria-label={`Read ${reads} times`}>{'★'.repeat(Math.min(5, reads))}{reads > 5 ? '+' : ''}</span>}
    </button>
  );
}

/** A real book from home: its cover photo, a tick, and stars for each time it's been read. */
function RealBook({ b, i }) {
  const [wob, setWob] = useState(0);
  const tap = (ev) => {
    haptic('light'); setWob(Date.now());
    say(b.reads > 1 ? `${b.title}. You've read it ${b.reads} times!` : `${b.title}. You read it at home!`);
    openSheet(({ close }) => <RealBookCard b={b} close={close} />, { title: b.title });
  };
  return (
    <button type="button" key={wob} class={`shb real ${wob ? 'wob' : ''}`} style={{ '--i': i, '--r': `${((i * 53) % 7) - 3}deg` }} onClick={tap} aria-label={b.title}>
      <span class="shb-cover"><img class="shb-img" src={b.photo} alt="" draggable={false} /></span>
      <Art name="ui-yes" emoji="✅" class="shb-tick" />
      <span class="shb-stars">{'★'.repeat(Math.min(5, b.reads))}{b.reads > 5 ? '+' : ''}</span>
    </button>
  );
}

function RealBookCard({ b, close }) {
  const again = () => {
    haptic('success'); say('Another star!');
    saveReal(realOf(getState()).map((x) => (x.id === b.id ? { ...x, reads: x.reads + 1, last: Date.now() } : x)));
    close();
  };
  return (
    <div class="form rb-card">
      <img class="rb-photo" src={b.photo} alt="" />
      <p class="rb-stars">{'★'.repeat(Math.min(10, b.reads))}</p>
      <button type="button" class="btn btn-primary full big-again" onClick={again}>⭐ We read it again!</button>
      <button type="button" class="link small" onClick={() => parentGate(() => confirmDelete(`Take "${b.title}" off the shelf?`, () => { saveReal(realOf(getState()).filter((x) => x.id !== b.id)); close(); }), 'Taking a book off the shelf')}>Take it off the shelf</button>
    </div>
  );
}

function AddRealBook({ close }) {
  const [photo, setPhoto] = useState(null);
  const [title, setTitle] = useState('');
  const inp = useRef(null);
  const add = () => {
    if (!photo) { toast('Take a photo of the cover first', 'warn'); return; }
    saveReal([...realOf(getState()), { id: uid(), title: title.trim() || 'Our book', photo, reads: 1, added: Date.now() }]);
    haptic('success'); close(); setTimeout(() => say('A new book on the shelf!'), 300);
  };
  return (
    <div class="form">
      <p class="muted small">A book you've read together at home. Take a photo of its cover: it goes on the shelf with a tick, and gets a star every time you read it again.</p>
      <button type="button" class="rb-shot" onClick={() => inp.current?.click()}>
        {photo ? <img src={photo} alt="" /> : <><Art name="camera" emoji="📷" class="rb-cam" /><b>Take a photo of the cover</b></>}
      </button>
      <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={async (e) => { const f = e.currentTarget.files?.[0]; if (f) { try { setPhoto(await shrink(f)); } catch { toast('Couldn\'t open that photo', 'warn'); } } }} />
      <Field label="What's it called?"><input class="input" value={title} placeholder="e.g. The Gruffalo" onInput={(e) => setTitle(e.currentTarget.value)} /></Field>
      <Btn class="full" onClick={add}>Put it on the shelf</Btn>
    </div>
  );
}

/** Books in rows that fit the screen, each row on its own wooden shelf. */
function Shelf({ items, label, tone, empty }) {
  const el = useRef(null);
  const [per, setPer] = useState(5);
  useEffect(() => {
    // book width: the same as --bw in the CSS, clamp(92px, 13vmin, 150px)
    const fit = (w) => { const bw = Math.max(92, Math.min(150, Math.min(innerWidth, innerHeight) * 0.13)); setPer(Math.max(2, Math.floor((w - 32 + 18) / (bw + 18)))); };
    const ro = new ResizeObserver(([e]) => fit(e.contentRect.width));
    ro.observe(el.current); return () => ro.disconnect();
  }, []);
  const rows = [];
  for (let i = 0; i < Math.max(1, items.length); i += per) rows.push(items.slice(i, i + per));
  return (
    <section class="shelf" ref={el}>
      <h2 class={`shelf-h ${tone}`}>{label}</h2>
      {rows.map((r, k) => <div class="shelf-row" key={k}>{r}{k === rows.length - 1 && empty}</div>)}
    </section>
  );
}

export function Bookshelf({ go }) {
  const s = useStore();
  const kid = currentChild(s);
  const [grown, setGrown] = useState(false);
  const months = ageMonths(kid.birth);
  const reads = s.settings.storiesRead || {};
  // their age's books first, then the rest; their own books at the front
  const mine = (s.storybooks || []).map(bookAsStory);
  const picks = storiesFor(months);
  const rest = STORIES.filter((x) => !picks.includes(x));
  const coo = [...mine, ...picks, ...rest].filter((b) => b.id !== 'count-stars-play');   // that one is the Counting game
  const real = realOf(s);
  useEffect(() => { const t = setTimeout(() => say(real.length ? 'Pick a book!' : 'Pick a book to read together!'), 500); return () => clearTimeout(t); }, []);
  if (grown) {
    return (
      <div class="screen stories-screen">
        <header class="screen-head"><button type="button" class="back" onClick={() => setGrown(false)} aria-label="Back">‹ Bookshelf</button><h1>Books: grown-ups</h1></header>
        <StoriesPanel />
      </div>
    );
  }
  return (
    <div class="bookshelf">
      <header class="bs-top">
        <button type="button" class="round-btn" onClick={() => { haptic('light'); go('home'); }} aria-label="Back"><Art name="ui-back" emoji="‹" class="ico-fill" /></button>
        <h1 class="bs-h">My books</h1>
        <button type="button" class="round-btn" onClick={() => parentGate(() => setGrown(true), 'Adding books and recording are for grown-ups')} aria-label="Grown-ups"><Art name="ui-lock" emoji="🔒" class="ico-fill" /></button>
      </header>
      <div class="bs-body">
        <Coo roam={false} size="min(30vh, 22vw)" class="bs-coo" />
        <div class="bs-shelves">
          <Shelf label="Read with Coo" tone="t-rust" items={coo.map((st, i) => <Book key={st.id} story={st} i={i} reads={reads[st.id] || 0} onOpen={() => openStory(st)} />)} />
          <Shelf label="Books we've read at home" tone="t-blue"
            items={real.map((b, i) => <RealBook key={b.id} b={b} i={i} />)}
            empty={<button type="button" class="shb add" onClick={() => parentGate(() => openSheet(({ close }) => <AddRealBook close={close} />, { title: 'A book from home' }), 'Adding a book from home')} aria-label="Add a book we read at home">
              <Art name="camera" emoji="📷" class="shb-add-ico" /><b>Add a book</b></button>} />
        </div>
      </div>
    </div>
  );
}
