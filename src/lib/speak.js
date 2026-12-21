// Words said aloud. Recorded clips (public/voice/, listed in voice.json) play first, joined in order
// when a line is made of several parts; if any part has no clip, the phone's own voice says the whole line.
import { isNative } from './native.js';
import { getState } from './store.js';

let tts = null;
let clips = null;            // key → file name
let playing = null;
const loadClips = () => (clips ??= fetch('./voice/voice.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
loadClips();

/** A clip's key: lower case, letters and numbers only, words joined by '-' ("Where's the dog?" → wheres-the-dog). */
export const clipKey = (t) => String(t).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Cover a whole line with recorded pieces, fewest pieces first: "Where's the dog?" → "where's the" + "dog".
 * Returns the clip files in order, or null if any word has no recording (then the phone's voice says it all).
 */
function cover(line, map) {
  const words = String(line).toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return null;
  const best = new Array(words.length + 1).fill(null); best[words.length] = [];
  for (let i = words.length - 1; i >= 0; i--) {
    for (let j = words.length; j > i; j--) {
      const f = map[words.slice(i, j).join('-')];
      if (f && best[j] && (!best[i] || best[j].length + 1 < best[i].length)) best[i] = [f, ...best[j]];
    }
  }
  return best[0];
}

function stop() {
  if (playing) { playing.cancelled = true; playing.audio?.pause(); playing = null; }
  try { if (!isNative && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch { /* none */ }
}

async function playClips(files) {
  const run = { cancelled: false, audio: null };
  playing = run;
  for (const f of files) {
    if (run.cancelled) return;
    await new Promise((res) => {
      const a = new Audio(`./voice/${f}`); run.audio = a;
      a.onended = a.onerror = res; a.play().catch(res);
    });
  }
}

async function phoneVoice(text) {
  try {
    if (isNative) {
      tts = tts || (await import('@capacitor-community/text-to-speech')).TextToSpeech;
      await tts.stop().catch(() => {});
      await tts.speak({ text, lang: 'en-GB', rate: 0.85, pitch: 1.05 });
      return true;
    }
    if (typeof speechSynthesis !== 'undefined') {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB'; u.rate = 0.85; u.pitch = 1.05;
      speechSynthesis.speak(u);
      return true;
    }
  } catch { /* no voice on this phone */ }
  return false;
}

/** Say a line: a string, or the parts it's made of (["Yes!", "the dog"]) so recorded clips can be joined. */
export async function say(line) {
  if (!getState().settings.voice) return false;
  const parts = (Array.isArray(line) ? line : [line]).filter(Boolean);
  stop();
  const map = await loadClips();
  const files = cover(parts.join(' '), map);
  if (files) { playClips(files); return true; }
  return phoneVoice(parts.join(' '));
}
