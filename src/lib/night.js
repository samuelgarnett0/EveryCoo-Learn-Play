// Calm at night: from 7pm to 7am (or always, or never) the app turns dim and dark.
import { getState } from './store.js';
const isNight = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
export function applyLook() {
  const { night, theme } = getState().settings;
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const dim = night === 'always' || (night === 'auto' && isNight());
  const r = document.documentElement;
  r.dataset.theme = dim || dark ? 'dark' : 'light';
  r.dataset.night = dim ? '1' : '0';
}
setInterval(applyLook, 60e3);
