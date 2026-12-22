// Accidental-touch protection, for the whole app.
//
// Small children hold a tablet with one hand (a thumb or palm resting on the screen) and tap with the other.
// Android then sees a two-finger gesture and sends no "click" for the tap, so buttons seem dead. Here every
// finger is tracked on its own: a quick, still tap by ANY finger presses the button under it, however many
// other fingers are resting on the screen. And a finger that has rested a long time (a holding thumb) or
// slid a long way (a palm) never presses anything when it lifts.
const TAP_MS = 700;        // longer than this is a rest, not a tap
const SLOP = 24;           // px a tapping finger may wander
const live = new Map();    // pointerId -> { x, y, t, el }
let lastSynth = 0, lastEl = null;

// kid-tap buttons (data-kt) already press on their own finger lifting, so they're left alone here
const pressable = (el) => { const b = el?.closest?.('button, a[href], [role="button"], summary, label, input[type="checkbox"], input[type="radio"], [data-tap]'); return b && !b.hasAttribute('data-kt') ? b : null; };

export function installTouchGuard() {
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    live.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), el: pressable(e.target), others: live.size });
  }, true);
  document.addEventListener('pointerup', (e) => {
    const d = live.get(e.pointerId);
    live.delete(e.pointerId);
    if (!d || !d.el || e.pointerType !== 'touch') return;
    const still = Math.hypot(e.clientX - d.x, e.clientY - d.y) < SLOP, quick = performance.now() - d.t < TAP_MS;
    if (!still || !quick || d.el.disabled) return;
    // only needed when another finger was (or still is) on the screen: then the browser sends no click itself
    if (d.others === 0 && live.size === 0) return;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (!under || !d.el.contains(under)) return;
    lastSynth = performance.now(); lastEl = d.el;
    d.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY }));
  }, true);
  document.addEventListener('pointercancel', (e) => live.delete(e.pointerId), true);
  // if the browser does send its own click as well, don't press twice
  document.addEventListener('click', (e) => {
    if (!e.isTrusted || !lastEl) return;
    if (performance.now() - lastSynth < 450 && lastEl.contains(e.target)) { e.stopPropagation(); e.preventDefault(); lastEl = null; }
  }, true);
}

/** For games that follow one finger: true if this pointer is a fresh touch (not one that's been resting). */
export const restingFingers = () => live.size;

/**
 * One finger at a time for drawing and dragging games, chosen sensibly when two hands are on the screen.
 * The finger in charge keeps going while it's moving; a finger that has rested still for a moment (a hand
 * holding the tablet) hands over to a new one; a new finger never interrupts a stroke or drag in progress.
 *   const f = useRef(oneFinger()).current;  down: if (!f.down(ev)) return;  move: if (!f.move(ev)) return;  up: if (!f.up(ev)) return;
 */
export function oneFinger(idleMs = 350) {
  let id = null, lastMove = 0, x = 0, y = 0;
  return {
    get id() { return id; },
    down(ev) {
      if (id !== null && id !== ev.pointerId && performance.now() - lastMove < idleMs) return false;   // busy: ignore the newcomer
      id = ev.pointerId; lastMove = performance.now(); x = ev.clientX; y = ev.clientY;
      return true;
    },
    move(ev) {
      if (ev.pointerId !== id) return false;
      if (Math.hypot(ev.clientX - x, ev.clientY - y) > 2) { lastMove = performance.now(); x = ev.clientX; y = ev.clientY; }
      return true;
    },
    up(ev) { if (ev.pointerId !== id) return false; id = null; return true; },
    reset() { id = null; },
  };
}
