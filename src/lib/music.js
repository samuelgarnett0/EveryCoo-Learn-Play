// Background music: Coo's gentle tune (public/sounds/music.ogg, from scripts/coo-sounds.py), looped without a gap
// or click by Web Audio. Soft on the home screen, softer at night; it fades out while a game is open (so the
// game's voice is clear) and pauses when the app is in the background. Grown-ups can turn it off.
import { getState } from './store.js';

let ctx = null, gain = null, src = null, buf = null, loading = null;
let onHome = false, holds = 0;
const night = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
const level = () => (getState().settings.music === false ? 0 : night() ? 0.1 : 0.22);
const wanted = () => onHome && holds === 0 && level() > 0;

function load() {
  if (loading) return loading;
  loading = (async () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    const j = await (await fetch('./sounds/sounds.json')).json();
    if (!j.music) return null;
    buf = await ctx.decodeAudioData(await (await fetch(`./sounds/${j.music}`)).arrayBuffer());
    return buf;
  })().catch(() => null);
  return loading;
}
function fadeTo(v, secs) {
  if (!gain) return;
  const t = ctx.currentTime;
  gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + secs);
}
async function update(secs = 1.2) {
  if (!wanted()) { fadeTo(0, Math.min(secs, .8)); return; }
  if (!(await load())) return;
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  if (!src) { src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); src.start(); }
  fadeTo(level(), secs);
}

/** The home screen is showing (true) or not (false). */
export function musicOnHome(on) { onHome = on; update(); }
/** Hold the music down while something else needs quiet (a game); release when done. */
export function musicHold(on) { holds = Math.max(0, holds + (on ? 1 : -1)); update(on ? .6 : 1.5); }
/** After the setting changes. */
export const musicRefresh = () => update(.5);

// browsers only start sound after a tap; and nothing plays in the background
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => { if (wanted() && (!ctx || ctx.state !== 'running')) update(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (wanted()) ctx.resume(); });
  setInterval(() => { if (wanted()) update(3); }, 5 * 60e3);   // softer when evening comes
}
