// Sticker pictures. Until the drawn stickers arrive every card shows its emoji; once a sheet is cut up,
// public/art/art.json maps a word to its picture (e.g. "dog": "animals/dog.webp") and that shows instead.
// It maps emoji too ("🐶": "animals/dog.webp"), so anywhere an emoji is shown through <Art> or a card, the
// drawn picture takes its place.
import { useState, useEffect } from 'preact/hooks';

let map = {};
const ready = fetch('./art/art.json').then((r) => (r.ok ? r.json() : {})).then((m) => { map = m; }).catch(() => {});
export function useArt() {
  const [, set] = useState(0);
  useEffect(() => { ready.then(() => set(1)); }, []);
  return (word) => (map[word] ? `./art/${map[word]}` : null);
}

/** A symbol: its drawn picture when there is one (public/art, art.json), else the emoji. */
export function Art({ name, emoji, class: c = '' }) {
  const art = useArt();
  const src = (name && art(name)) || (emoji && art(emoji));
  return src ? <img class={`art ${c}`} src={src} alt="" draggable={false} /> : <span class={c}>{emoji}</span>;
}

/** A drawn picture as a loaded <img>, for games that draw on a canvas: null until it's ready (or if there's
 *  no picture for that name); `then` runs once it has loaded, to redraw. */
const imgs = {};
export function artImage(name, then) {
  const path = map[name];
  if (!path) { if (!Object.keys(map).length) ready.then(() => map[name] && then?.()); return null; }
  let im = imgs[name];
  if (!im) { im = imgs[name] = new Image(); im.onload = () => then?.(); im.src = `./art/${path}`; }
  return im.complete && im.naturalWidth ? im : null;
}
