// Play sessions and answers, kept on this device only.
// In the Android app every row is also written to the app's own database, which EveryCoo (signed with the
// same key) can read through a protected ContentProvider – see docs/LINK.md. Nothing goes online.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { getState } from './store.js';
import { earn, give } from './coins.js';
const LEVEL_GAMES = ['robot', 'gadgets', 'help', 'findcoo', 'spot', 'sledge'];   // a right answer here is a whole level
import { uid } from './store.js';
import { cooReact } from '../ui/Mascot.jsx';

const NATIVE = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
const Native = NATIVE ? registerPlugin('PlayLog') : null;
const KEY = 'learnplay:log';
const KEEP_DAYS = 120;

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { sessions: [] }; } catch { return { sessions: [] }; } };
const write = (d) => {
  const cut = Date.now() - KEEP_DAYS * 864e5;
  d.sessions = d.sessions.filter((s) => s.startedAt > cut);
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* full */ }
};

let open = null;   // the session being played now

/** Start timing a game (or a book: kind 'story', itemCount = pages) for a child. Ends any session still open. */
export function startSession(child, game, { kind = 'game', itemCount = 0 } = {}) {
  if (open) endSession();
  open = { id: uid(), childId: child.linked || child.id, childName: child.name || '', linked: !!child.linked, game: game.id, gameLabel: game.label,
    kind, itemCount, finished: false, startedAt: Date.now(), endedAt: null, correct: 0, wrong: 0, answerMs: 0, answers: [] };
  save();
  return open.id;
}

/** One answer: what was asked, whether it was right, and how long it took (ms) since the question. */
export function logAnswer(item, correct, ms) {
  if (!open) return;
  const a = { at: Date.now(), item: String(item), correct: !!correct, ms: Math.max(0, Math.round(ms || 0)) };
  open.answers.push(a);
  if (a.correct) { open.correct++; open.answerMs += a.ms; } else open.wrong++;
  cooReact(a.correct ? 'right' : 'wrong');
  if (a.correct) earn(LEVEL_GAMES.includes(open.game) ? 'level' : 'answer');   // coins for learning
  Native?.answer({ sessionId: open.id, childId: open.childId, game: open.game, ...a }).catch(() => {});
  save(false);
}

/** The book (or game) was finished. */
export function sessionFinished() { if (open && !open.finished) { open.finished = true; if (open.kind === 'story') earn('story'); save(); } }

export function endSession() {
  if (!open) return;
  open.endedAt = Date.now();
  save();
  open = null;
}

/** Keep the open session's running totals (and its end, if the app is closed mid-game). */
function save(toNative = true) {
  const d = read();
  const s = { ...open, answers: open.answers.slice(-200) };
  const i = d.sessions.findIndex((x) => x.id === s.id);
  if (i >= 0) d.sessions[i] = s; else d.sessions.push(s);
  write(d);
  if (toNative && Native) Native.session(sessionRow(open)).catch(() => {});
}
const sessionRow = (s) => ({ sessionId: s.id, childId: s.childId, childName: s.childName, linked: s.linked, game: s.game, gameLabel: s.gameLabel,
  startedAt: s.startedAt, endedAt: s.endedAt || Date.now(), correct: s.correct, wrong: s.wrong, avgAnswerMs: s.correct ? Math.round(s.answerMs / s.correct) : 0,
  kind: s.kind || 'game', itemCount: s.itemCount || 0, finished: !!s.finished });

// a game left open when the app goes to the background still counts the time played
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && open) { open.endedAt = Date.now(); save(); open.endedAt = null; } });

export const sessions = () => read().sessions;
/** Forget all play history on this device (and in the shared database). */
export function clearLog() { open = null; try { localStorage.removeItem(KEY); } catch { /* */ } Native?.clear().catch(() => {}); }

/** Bring in EveryCoo's children (merged: a child already linked is updated, not added twice). Returns how many, or null. */
export async function importEveryCooChildren(setState) {
  const list = await everycooChildren();
  if (!list) return null;
  setState((s) => {
    const kids = [...s.children];
    for (const e of list) {
      const i = kids.findIndex((k) => k.linked === e.id);
      const c = { ...(i >= 0 ? kids[i] : { id: uid() }), linked: e.id, name: e.name, birth: e.birth || null, colour: e.colour || (i >= 0 ? kids[i].colour : '#8fc3e6') };
      if (i >= 0) kids[i] = c; else kids.push(c);
    }
    return { children: kids };
  });
  return list.length;
}

/** EveryCoo's children (name, birthday, colour), if EveryCoo is on this phone and signed with the same key. */
export async function everycooChildren() {
  if (!Native) return null;
  try { const r = await Native.children(); return r.found ? r.children : null; } catch { return null; }
}

/** Keep the app's database's list of children up to date, for EveryCoo to match play history to its own. */
export function syncChildren(children) {
  Native?.setChildren({ children: children.map((c) => ({ id: c.linked || c.id, name: c.name, birth: c.birth || null, colour: c.colour || null, linked: !!c.linked })) }).catch(() => {});
}

/** Chore rewards sent by EveryCoo (docs/LINK.md, /coins): add each to its child, then mark it added.
 *  A reward for a child this app doesn't know yet waits until they're brought in from EveryCoo. */
export async function applyCoinGrants() {
  if (!Native) return 0;
  try {
    const { grants = [] } = await Native.coinGrants();
    const kids = getState().children, done = [];
    let total = 0;
    for (const g of grants) {
      const kid = kids.find((c) => c.linked === g.child_id || c.id === g.child_id);
      if (!kid) continue;
      give(kid.id, g.amount); done.push(g.grant_id); total += g.amount;
    }
    if (done.length) await Native.coinsApplied({ ids: done });
    return total;
  } catch { return 0; }
}

const TIERS = ['bronze', 'silver', 'gold', 'rose', 'teal', 'violet', 'sky'];
const SHAPES = ['circle', 'hex', 'oct'];
const short = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

/** EveryCoo's chore badges (docs/LINK.md, /badges), kept on each linked child for the trophy cabinet.
 *  Nothing changes if EveryCoo can't share them (not installed, or an older version). */
export async function importBadges(setState) {
  if (!Native) return null;
  let rows;
  try { const r = await Native.badges(); if (!r.found) return null; rows = r.badges || []; } catch { return null; }
  const byKid = {};
  for (const b of rows) {
    if (!b.child_id || !b.badge_id) continue;
    (byKid[b.child_id] ||= []).push({
      id: short(b.badge_id, 100), group: short(b.group, 60), title: short(b.title, 80), emoji: short(b.emoji, 16), desc: short(b.desc, 160),
      tier: TIERS.includes(b.tier) ? b.tier : 'gold', shape: SHAPES.includes(b.shape) ? b.shape : 'circle',
      earned: /^\d{4}-\d{2}-\d{2}$/.test(b.earned || '') ? b.earned : null,
      progress: Math.max(0, Math.min(1, Number(b.progress) || 0)), have: Number(b.have) || 0, need: Number(b.need) || 0,
    });
  }
  setState((s) => ({ children: s.children.map((c) => (c.linked && byKid[c.linked] ? { ...c, badges: byKid[c.linked] } : c)) }));
  return rows.length;
}
