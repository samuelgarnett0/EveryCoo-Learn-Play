// Everything the app keeps lives on this device, in local storage. Nothing is sent anywhere.
import { useState, useEffect } from 'preact/hooks';

const KEY = 'learnplay:v1';
const DEFAULTS = {
  children: [],            // { id, name, birth: 'YYYY-MM-DD', colour, linked?: EveryCoo child id }
  childId: null,
  photos: {},              // childId → [{ id, word, src }]
  settings: { haptics: true, voice: true, music: true, night: 'auto', theme: 'system', pinHome: true, pinOff: [] },
};
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return { ...DEFAULTS, ...s, settings: { ...DEFAULTS.settings, ...s.settings } }; } catch { /* first run */ }
  return structuredClone(DEFAULTS);
};
let state = load();
const subs = new Set();
export const getState = () => state;
export function setState(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  subs.forEach((f) => f(state));
}
export const updateSettings = (p) => setState((s) => ({ settings: { ...s.settings, ...p } }));
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Re-render when the picked part of the state changes. */
export function useStore(pick = (s) => s) {
  const [v, setV] = useState(() => pick(state));
  useEffect(() => { const f = (s) => setV(() => pick(s)); subs.add(f); f(state); return () => subs.delete(f); }, []);
  return v;
}

/** The child playing now (or a stand-in, so games work before anyone is added). */
export const currentChild = (s = state) => s.children.find((c) => c.id === s.childId) || s.children[0] || { id: 'guest', name: '', birth: null, colour: '#8fc3e6' };
export const ageMonths = (birth) => (birth ? (Date.now() - new Date(birth).getTime()) / (30.44 * 864e5) : 24);
