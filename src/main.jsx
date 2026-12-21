import { render } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import './styles.css';
import { Home } from './screens/Home.jsx';
import { Grownups } from './screens/Grownups.jsx';
import { Privacy } from './screens/Privacy.jsx';
import { StoriesScreen, StoryHost } from './screens/Stories.jsx';
import { LearnHost } from './screens/Learn.jsx';
import { ParentGateHost } from './ui/ParentGate.jsx';
import { Overlays } from './ui/kit.jsx';
import { applyLook } from './lib/night.js';
import { onBack } from './lib/nav.js';
import { setWindowBg } from './lib/bookView.js';
import { syncChildren } from './lib/playlog.js';
import { useStore } from './lib/store.js';

applyLook();
// nothing animates while the app is in the background
document.addEventListener('visibilitychange', () => { document.documentElement.dataset.hidden = document.hidden ? '1' : '0'; });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyLook);

function App() {
  const [page, setPage] = useState('home');
  const kids = useStore((s) => s.children);
  useEffect(() => { syncChildren(kids); }, [kids]);
  const go = (p) => { setPage(p); document.querySelector('.scroller')?.scrollTo(0, 0); };
  useEffect(() => (page === 'home' ? undefined : onBack(() => go(page === 'privacy' ? 'grownups' : 'home'))), [page]);
  useEffect(() => { setWindowBg(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#1b1d24'); });
  return (
    <>
      {page === 'home' ? <Home go={go} /> : (
        <main class="scroller">
          {page === 'grownups' && <Grownups go={go} />}
          {page === 'privacy' && <Privacy go={go} />}
          {page === 'stories' && <StoriesScreen go={go} />}
        </main>
      )}
      <LearnHost />
      <StoryHost />
      <ParentGateHost />
      <Overlays />
    </>
  );
}
render(<App />, document.getElementById('app'));
