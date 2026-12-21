// In-app updates for the personal OG build (the Google Play app has none: Play updates it).
// The native Updater plugin, which only the OG build has, asks GitHub for the latest build, downloads it and
// opens Android's installer. The web app itself never goes online.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { useState, useEffect } from 'preact/hooks';

const Updater = Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Updater') ? registerPlugin('Updater') : null;
export const canUpdate = !!Updater;

let state = { installed: null, installedName: '', latest: null, checking: false, error: null, progress: null, checkedAt: 0 };
const subs = new Set();
const set = (p) => { state = { ...state, ...p }; subs.forEach((f) => f(state)); };
export function useUpdate() { const [s, setS] = useState(state); useEffect(() => { subs.add(setS); setS(state); return () => subs.delete(setS); }, []); return s; }
export const hasUpdate = (s = state) => !!(s.latest && s.installed && s.latest.versionCode > s.installed);

export async function checkForUpdate(force = false) {
  if (!Updater || state.checking || (!force && Date.now() - state.checkedAt < 10 * 60e3)) return;
  set({ checking: true, error: null });
  try {
    const r = await Updater.check();
    let latest = null;
    try { latest = r.latest ? JSON.parse(r.latest) : null; } catch { /* not JSON */ }
    set({ installed: r.installed, installedName: r.installedName, latest, error: r.error || (latest ? null : 'No build published yet'), checkedAt: Date.now() });
  } catch (e) { set({ error: String(e.message || e) }); }
  set({ checking: false });
}

export async function installUpdate() {
  if (!Updater || !state.latest) return;
  set({ progress: 0, error: null });
  const h = await Updater.addListener('progress', ({ done, total }) => set({ progress: total ? done / total : null }));
  try {
    await Updater.download({ url: state.latest.apk });
    set({ progress: 1 });
    const r = await Updater.install();
    if (r.needsPermission) set({ error: 'Allow "Install unknown apps" for Learn & Play OG, then tap Install again.' });
  } catch (e) { set({ error: String(e.message || e) }); set({ progress: null }); }
  h.remove();
}

if (Updater) {
  checkForUpdate(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
}
