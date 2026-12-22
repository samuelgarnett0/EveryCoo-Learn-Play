// The grown-ups area (behind the parental gate): children, photo cards, play time, settings, privacy and help.
import { useState, useMemo } from 'preact/hooks';
import { useStore, setState, getState, uid, updateSettings } from '../lib/store.js';
import { sessions, clearLog, importEveryCooChildren } from '../lib/playlog.js';
import { Card, Btn, Field, openSheet, toast, confirmDelete } from '../ui/kit.jsx';
import { PhotoCards, GAMES } from './Learn.jsx';
import { applyLook } from '../lib/night.js';
import { UpdateCard } from '../ui/UpdateCard.jsx';
import { musicRefresh } from '../lib/music.js';
import { canPin } from '../lib/bookView.js';
import { give } from '../lib/coins.js';
import { canUpdate } from '../lib/updater.js';
import { isNative } from '../lib/native.js';

export const SUPPORT_EMAIL = 'EveryCoo.app@gmail.com';
const COLOURS = ['#e8937d', '#8fc3e6', '#9cc58a', '#f2c96b', '#c9a3d9', '#f0a868'];

function ChildForm({ child, close }) {
  const [name, setName] = useState(child?.name || '');
  const [birth, setBirth] = useState(child?.birth || '');
  const [colour, setColour] = useState(child?.colour || COLOURS[getState().children.length % COLOURS.length]);
  const save = () => {
    const c = { ...(child || { id: uid() }), name: name.trim(), birth: birth || null, colour };
    setState((s) => ({ children: child ? s.children.map((x) => (x.id === c.id ? c : x)) : [...s.children, c], childId: s.childId || c.id }));
    close();
  };
  return (
    <div class="form">
      <Field label="Name"><input class="input" value={name} onInput={(e) => setName(e.currentTarget.value)} placeholder="First name or nickname" /></Field>
      <Field label="Birthday (picks games for their age)"><input class="input" type="date" value={birth} max={new Date().toISOString().slice(0, 10)} onInput={(e) => setBirth(e.currentTarget.value)} /></Field>
      <Field label="Colour"><div class="row gap">{COLOURS.map((c) => <button type="button" key={c} class={`swatch ${c === colour ? 'on' : ''}`} style={{ background: c }} onClick={() => setColour(c)} aria-label={c} />)}</div></Field>
      <Btn class="full" disabled={!name.trim()} onClick={save}>{child ? 'Save' : 'Add child'}</Btn>
      {child && <Btn kind="ghost" class="full" onClick={() => confirmDelete(`Remove ${child.name}? Their play history stays until you clear it.`, () => { setState((s) => ({ children: s.children.filter((x) => x.id !== child.id), childId: s.childId === child.id ? null : s.childId })); close(); }, 'Remove')}>Remove</Btn>}
    </div>
  );
}
const editChild = (child) => openSheet(({ close }) => <ChildForm child={child} close={close} />, { title: child ? child.name : 'Add a child' });

async function fromEveryCoo() {
  const n = await importEveryCooChildren(setState);
  toast(n == null ? 'EveryCoo isn\'t on this phone, or needs updating' : `${n} from EveryCoo`);
}

const mins = (ms) => (ms < 60e3 ? '<1 min' : `${Math.round(ms / 60e3)} min`);
function PlayTime() {
  const kids = useStore((s) => s.children);
  const list = useMemo(() => sessions(), []);
  const week = Date.now() - 7 * 864e5;
  const rows = kids.map((k) => {
    const mine = list.filter((x) => (x.childId === (k.linked || k.id)) && x.startedAt > week);
    const time = mine.reduce((t, x) => t + ((x.endedAt || x.startedAt) - x.startedAt), 0);
    const right = mine.reduce((t, x) => t + x.correct, 0), wrong = mine.reduce((t, x) => t + x.wrong, 0);
    const by = {}; mine.forEach((x) => { by[x.game] = (by[x.game] || 0) + 1; });
    const fav = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    return { k, time, right, wrong, fav: fav && GAMES.find((g) => g.id === fav[0]) };
  });
  return (
    <Card>
      <h2>This week</h2>
      {!kids.length && <p class="muted">Add a child to see their play time.</p>}
      {rows.map(({ k, time, right, wrong, fav }) => (
        <div class="pt-row" key={k.id}>
          <span class="kid-dot" style={{ '--kc': k.colour }}>{k.name.slice(0, 1).toUpperCase()}</span>
          <div class="grow"><b>{k.name}</b><p class="small muted">{mins(time)} played · {right} right, {wrong} not yet{fav ? ` · loves ${fav.label}` : ''}</p></div>
        </div>
      ))}
      <p class="small muted">Kept on this phone only. If EveryCoo is installed, it can show this too.</p>
    </Card>
  );
}

export function Grownups({ go }) {
  const s = useStore();
  const set = (p) => { updateSettings(p); applyLook(); };
  return (
    <div class="screen grown">
      <header class="screen-head"><button type="button" class="back" onClick={() => go('home')} aria-label="Back to games">‹ Games</button><h1>Grown-ups</h1></header>
      <UpdateCard />
      <Card>
        <h2>Children</h2>
        {s.children.map((c) => (
          <button type="button" class="pt-row" key={c.id} onClick={() => editChild(c)}>
            <span class="kid-dot" style={{ '--kc': c.colour }}>{c.name.slice(0, 1).toUpperCase()}</span>
            <div class="grow left"><b>{c.name}</b><p class="small muted">{c.birth ? new Date(c.birth).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'No birthday'}{c.linked ? ' · from EveryCoo' : ''}</p></div><span class="muted">›</span>
          </button>
        ))}
        <div class="row gap"><Btn kind="secondary" class="grow" onClick={() => editChild(null)}>＋ Add a child</Btn><Btn kind="ghost" class="grow" onClick={fromEveryCoo}>From EveryCoo</Btn></div>
      </Card>
      <CoinsCard />
      <PlayTime />
      <PhotoCards />
      <Card>
        <h2>Settings</h2>
        <label class="switch-row"><span class="grow">Say words aloud</span><input type="checkbox" checked={s.settings.voice} onChange={(e) => set({ voice: e.currentTarget.checked })} /></label>
        <label class="switch-row"><span class="grow">Music on the home screen</span><input type="checkbox" checked={s.settings.music !== false} onChange={(e) => { set({ music: e.currentTarget.checked }); musicRefresh(); }} /></label>
        <label class="switch-row"><span class="grow">Coloured circles behind the buttons (easier to see)</span><input type="checkbox" checked={!!s.settings.spots} onChange={(e) => set({ spots: e.currentTarget.checked })} /></label>
        <label class="switch-row"><span class="grow">Gentle buzz on taps</span><input type="checkbox" checked={s.settings.haptics} onChange={(e) => set({ haptics: e.currentTarget.checked })} /></label>
        <Field label="Dim at night">
          <div class="seg">{[['auto', '7pm–7am'], ['always', 'Always'], ['off', 'Never']].map(([v, l]) => <button type="button" key={v} class={s.settings.night === v ? 'on' : ''} onClick={() => set({ night: v })}>{l}</button>)}</div>
        </Field>
        <Field label="Look">
          <div class="seg">{[['system', 'Like the phone'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => <button type="button" key={v} class={s.settings.theme === v ? 'on' : ''} onClick={() => set({ theme: v })}>{l}</button>)}</div>
        </Field>
      </Card>
      <Card>
        <h2>Screen pinning 📌</h2>
        <p class="small">Pinning keeps a child in the app: home, other apps and notifications are blocked until a grown-up unpins.
          {canPin ? '' : ' (Only in the Android app.)'} Pin the whole app from the home screen so they can explore anywhere, or pin one game at a time.</p>
        <label class="switch-row"><span class="grow">📌 on the home screen (pins the whole app)</span><input type="checkbox" checked={s.settings.pinHome !== false} onChange={(e) => set({ pinHome: e.currentTarget.checked })} /></label>
        <Field label="📌 inside these games">
          <div class="pin-games">{[...GAMES, { id: 'stories', icon: '📚', label: 'Stories' }].map((g) => {
            const on = !(s.settings.pinOff || []).includes(g.id);
            return <button type="button" key={g.id} class={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ pinOff: on ? [...(s.settings.pinOff || []), g.id] : (s.settings.pinOff || []).filter((x) => x !== g.id) })}>{g.icon} {g.label}</button>;
          })}</div>
        </Field>
      </Card>
      <Card>
        <h2>Privacy</h2>
        <p class="small">No ads, no tracking, no accounts. Names, birthdays, photos and play history stay on this phone. Nothing is sent to us or anyone else.</p>
        <Btn kind="ghost" class="full" onClick={() => go('privacy')}>Read the privacy policy</Btn>
        <Btn kind="ghost" class="full" onClick={() => confirmDelete('Clear all play history on this phone?', () => { clearLog(); toast('Play history cleared'); }, 'Clear')}>Clear play history</Btn>
      </Card>
      <Card>
        <h2>Help</h2>
        <p class="small">Questions or ideas? Email us at {SUPPORT_EMAIL}.</p>
        <a class="btn btn-ghost full" href={`mailto:${SUPPORT_EMAIL}?subject=Learn%20%26%20Play`}>Email us</a>
      </Card>
    </div>
  );
}

/** Coins: what each child has, and giving or taking some (a reward for a chore, say). Chore rewards set in
 *  EveryCoo arrive by themselves. The OG test build also has unlimited coins for testing. */
function CoinsCard() {
  const s = useStore();
  const dev = canUpdate || !isNative;   // the OG build (and the browser preview), never the Play build
  return (
    <Card>
      <h2>Coins 🪙</h2>
      <p class="small">Children earn coins by learning (a coin a right answer, more for a level) and reading (5 for a book to the end),
        up to 80 a day. They spend them on things for their picture and Coo, and on extra levels. Chore rewards from EveryCoo arrive here too.</p>
      {s.children.length === 0 && <p class="small">Add a child first.</p>}
      {s.children.map((c) => (
        <div key={c.id} class="row gap coin-row">
          <b class="grow">{c.name}: 🪙 {c.coins || 0}</b>
          <button type="button" class="chip" onClick={() => give(c.id, -5)} aria-label={`Take 5 coins from ${c.name}`}>−5</button>
          <button type="button" class="chip" onClick={() => give(c.id, 5)} aria-label={`Give ${c.name} 5 coins`}>+5</button>
          <button type="button" class="chip" onClick={() => give(c.id, 20)} aria-label={`Give ${c.name} 20 coins`}>+20</button>
        </div>
      ))}
      {dev && (
        <div class="dev-box">
          <h3>Developer (test build only)</h3>
          <label class="switch-row"><span class="grow">Unlimited coins: everything free to unlock</span><input type="checkbox" checked={!!s.settings.devUnlimited} onChange={(e) => updateSettings({ devUnlimited: e.currentTarget.checked })} /></label>
          <Btn kind="ghost" class="full" onClick={() => confirmDelete('Lock everything again for every child (coins are kept)?', () => { setState((st) => ({ children: st.children.map((c) => ({ ...c, owned: [] })) })); toast('Locked again'); }, 'Lock all')}>Lock everything again</Btn>
        </div>
      )}
    </Card>
  );
}
