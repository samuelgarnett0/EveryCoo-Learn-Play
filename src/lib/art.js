// Sticker pictures. Until the drawn stickers arrive every card shows its emoji; once a sheet is cut up,
// public/art/art.json maps a word to its picture (e.g. "dog": "animals/dog.webp") and that shows instead.
import { useState, useEffect } from 'preact/hooks';

let map = {};
const ready = fetch('./art/art.json').then((r) => (r.ok ? r.json() : {})).then((m) => { map = m; }).catch(() => {});
export function useArt() {
  const [, set] = useState(0);
  useEffect(() => { ready.then(() => set(1)); }, []);
  return (word) => (map[word] ? `./art/${map[word]}` : null);
}
