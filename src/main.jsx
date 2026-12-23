import { render } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import './styles.css';
import { Home } from './screens/Home.jsx';
import { Grownups } from './screens/Grownups.jsx';
import { Privacy } from './screens/Privacy.jsx';
import { StoriesScreen, StoryHost } from './screens/Stories.jsx';
import { DressUp } from './screens/DressUp.jsx';
import { Trophies } from './screens/Trophies.jsx';
import { Bookshelf } from './screens/Bookshelf.jsx';
import { CoinPop } from './ui/CoinPop.jsx';
import { Landing } from './screens/Landing.jsx';
import { applyCoinGrants, importBadges, importEveryCooChildren } from './lib/playlog.js';
import { getState, setState } from './lib/store.js';
import { say } from './lib/speak.js';
import { LearnHost } from './screens/Learn.jsx';
import { ParentGateHost } from './ui/ParentGate.jsx';
import { Overlays, openSheet } from './ui/kit.jsx';
import { applyLook } from './lib/night.js';
import { onBack, askToLeave } from './lib/nav.jsx';
import { setWindowBg } from './lib/bookView.js';
import { syncChildren } from './lib/playlog.js';
import { useStore } from './lib/store.js';

import { installTouchGuard } from './ui/touchGuard.js';
installTouchGuard();
applyLook();
// the painted backgrounds behind the games: full addresses, so they don't depend on where the stylesheet is
const artUrl = (f) => `url("${new URL(`./art/${f}`, location.href).href}")`;
document.documentElement.style.setProperty('--bg-day', artUrl('bg/day.webp'));
document.documentElement.style.setProperty('--bg-night', artUrl('bg/night.webp'));
// which set of pictures this build has: the 3D test build ("toy") ships a look.json; the others don't
fetch('./look.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.look) document.documentElement.dataset.look = j.look; }).catch(() => {});
// nothing animates while the app is in the background
document.addEventListener('visibilitychange', () => { document.documentElement.dataset.hidden = document.hidden ? '1' : '0'; if (!document.hidden) { applyCoinGrants(); importBadges(setState); } });   // chore coins and badges from while we were away
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyLook);

function App() {
  // start: bring in EveryCoo's children, then sign in – straight away with one child, else "Who's playing?"
  const [page, setPage] = useState('start');
  const [greet, setGreet] = useState(0);
  const signIn = (k) => { const kid = k || getState().children.find((c) => c.id === getState().childId); setGreet(Date.now()); setPage('home'); setTimeout(() => say(kid?.name ? `Hello, ${kid.name}!` : 'Hello!'), 700); };
  useEffect(() => {
    let done = false;
    const go2 = () => {
      if (done) return; done = true;
      const kids = getState().children;
      if (kids.length === 1) { setState({ childId: kids[0].id }); signIn(kids[0]); } else setPage('landing');
    };
    importEveryCooChildren(setState).then(() => { importBadges(setState); return applyCoinGrants(); }).finally(go2);
    setTimeout(go2, 1500);   // don't wait long if EveryCoo is slow to answer
  }, []);
  const kids = useStore((s) => s.children);
  useEffect(() => { syncChildren(kids); }, [kids]);
  const go = (p) => { setPage(p); document.querySelector('.scroller')?.scrollTo(0, 0); };
  useEffect(() => onBack(() => (['home', 'landing', 'start'].includes(page) ? askToLeave(openSheet) : go(page === 'privacy' ? 'grownups' : 'home'))), [page]);
  useEffect(() => { setWindowBg(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1b1d24'); });
  return (
    <>
      {page === 'start' ? <div class="world" /> : page === 'landing' ? <Landing onPick={signIn} go={go} /> : page === 'home' ? <Home go={go} greet={greet} /> : page === 'dressup' ? <DressUp go={go} /> : page === 'trophies' ? <Trophies go={go} /> : page === 'stories' ? <Bookshelf go={go} /> : (
        <main class="scroller">
          {page === 'grownups' && <Grownups go={go} />}
          {page === 'privacy' && <Privacy go={go} />}
        </main>
      )}
      <LearnHost />
      <StoryHost />
      <ParentGateHost />
      <Overlays />
      <CoinPop />
    </>
  );
}
render(<App />, document.getElementById('app'));
