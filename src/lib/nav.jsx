// Android back button: the newest handler gets it; with none, the app goes to the background as usual.
import { parentGate } from '../ui/ParentGate.jsx';
import { useEffect } from 'preact/hooks';
import { App } from '@capacitor/app';
import { isNative } from './native.js';
const stack = [];
export function onBack(fn) { stack.push(fn); return () => { const i = stack.lastIndexOf(fn); if (i >= 0) stack.splice(i, 1); }; }
/** Back on the home screen: ask before leaving the app (a second Back while asking means stay). */
let asking = null;
function LeaveAsk({ close }) {
  useEffect(() => { asking = close; return () => { asking = null; }; }, []);
  return (
    <div class="form leave-ask"><p class="leave-q">Leave Learn &amp; Play?</p>
      <button type="button" class="btn btn-primary full leave-stay" onClick={close}>Stay and play</button>
      <button type="button" class="btn btn-ghost full" onClick={() => { close(); parentGate(() => App.minimizeApp(), 'Leave Learn & Play?'); }}>Leave</button>
    </div>
  );
}
export function askToLeave(openSheet) {
  if (asking) { asking(); return; }
  openSheet((p) => <LeaveAsk {...p} />);
}
if (isNative) App.addListener('backButton', () => { const f = stack[stack.length - 1]; if (f) f(); else App.minimizeApp(); });
