// Child-safe controls for the full-screen book reader and the Learn games.
import { parentGate } from './ParentGate.jsx';
import { haptic } from '../lib/native.js';

/**
 * A press for little hands that still counts while other fingers are on the screen (a grown-up guiding
 * their hand, a palm resting on the page): it fires when the same finger lifts on or near the button.
 * Keyboard and screen-reader clicks still work.
 */
export function kidTap(fn) {
  return {
    'data-kt': '',
    onPointerDown: (e) => { e.currentTarget.dataset.p = e.pointerId; e.currentTarget.dataset.t = Date.now(); },
    onPointerUp: (e) => {
      const el = e.currentTarget;
      if (el.disabled || el.dataset.p !== String(e.pointerId)) return;
      delete el.dataset.p;
      if (Date.now() - Number(el.dataset.t || 0) > 900) return;   // a resting hand lifting, not a tap
      const b = el.getBoundingClientRect(), pad = 28;
      if (e.clientX < b.left - pad || e.clientX > b.right + pad || e.clientY < b.top - pad || e.clientY > b.bottom + pad) return;
      fn();
    },
    onPointerCancel: (e) => { delete e.currentTarget.dataset.p; },
    onClick: (e) => { if (e.detail === 0) fn(); },
  };
}

/**
 * ✕ closes straight away: children may leave a game or a book. Only when the screen is pinned does closing
 * (which also unpins) ask the grown-ups' sum first, as leaving the app does.
 */
export function KidClose({ onClose, what = 'this', pinned = false }) {
  return (
    <button type="button" class="sr-btn sr-close" aria-label={`Close ${what}`}
      onClick={() => { haptic('light'); if (pinned) parentGate(onClose, `Close ${what} and unpin the screen?`); else onClose(); }}>✕</button>
  );
}
