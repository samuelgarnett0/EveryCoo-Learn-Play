// Coins 🪙: each child earns them by learning and reading, and spends them on things for their picture,
// Coo's outfits, and the extra levels. Grown-ups can give coins (and EveryCoo sends chore rewards, see
// docs/LINK.md); in the OG test build a grown-up can switch on unlimited coins for testing.
// All kept on this device with the child's profile.
import { getState, setState, currentChild } from './store.js';

export const DAILY_CAP = 80;                 // at most this many earned from games and books a day
const EARN = { answer: 1, level: 3, story: 5 };
const listeners = new Set();
export const onCoins = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export const unlimited = (s = getState()) => !!s.settings.devUnlimited;
export const coinsOf = (child = currentChild()) => child.coins || 0;
export const owns = (id, child = currentChild()) => unlimited() || (child.owned || []).includes(id);

function patchChild(id, fn) {
  setState((s) => ({ children: s.children.map((c) => (c.id === id ? { ...c, ...fn(c) } : c)) }));
}
const today = () => new Date().toISOString().slice(0, 10);

/** Earn for learning: 'answer' (a right answer), 'level' (a level done), 'story' (a book read to the end). */
export function earn(kind) {
  const kid = currentChild(); if (kid.id === 'guest') return 0;
  const day = today(), got = kid.earned?.day === day ? kid.earned.n : 0;
  const n = Math.min(EARN[kind] || 0, DAILY_CAP - got);
  if (n <= 0) return 0;
  patchChild(kid.id, (c) => ({ coins: (c.coins || 0) + n, earned: { day, n: got + n } }));
  listeners.forEach((f) => f(n));
  return n;
}

/** Grown-ups (and EveryCoo chores): not counted against the daily cap. */
export function give(childId, n) {
  patchChild(childId, (c) => ({ coins: Math.max(0, (c.coins || 0) + n) }));
  if (n > 0 && childId === currentChild().id) listeners.forEach((f) => f(n));
}

/** Buy something (a cosmetic id or a level id). Returns true if it's now theirs. */
export function buy(id, price) {
  const kid = currentChild();
  if (owns(id, kid)) return true;
  if (unlimited()) return true;   // testing: nothing is recorded, so switching it off locks everything again
  if (coinsOf(kid) < price) return false;
  patchChild(kid.id, (c) => ({ coins: (c.coins || 0) - price, owned: [...(c.owned || []), id] }));
  return true;
}

/** Extra levels cost coins: the later ones in each game. id is the level's chip id. */
const LOCK_FROM = { robot: 8, gadgets: 3, findcoo: 5, spot: 5, help: 6 };
export function levelPrice(game, index) {
  const from = LOCK_FROM[game];
  return from == null || index < from ? 0 : 10 + (index - from) * 5;
}
export const levelKey = (game, id) => `lvl:${game}:${id}`;
