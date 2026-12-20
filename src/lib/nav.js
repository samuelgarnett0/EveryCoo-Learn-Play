// Android back button: the newest handler gets it; with none, the app goes to the background as usual.
import { App } from '@capacitor/app';
import { isNative } from './native.js';
const stack = [];
export function onBack(fn) { stack.push(fn); return () => { const i = stack.lastIndexOf(fn); if (i >= 0) stack.splice(i, 1); }; }
if (isNative) App.addListener('backButton', () => { const f = stack[stack.length - 1]; if (f) f(); else App.minimizeApp(); });
