// Silly words: pick a thing and any describing or doing words, and it acts them out ("a lazy, hungry tiger").
// Coo needs help!: a little problem; pick a thing (and words, like "flying" or "giant") and see if it helps.
import { useState, useEffect, useRef } from 'preact/hooks';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { logAnswer } from '../../lib/playlog.js';
import { Art, useArt } from '../../lib/art.jsx';
import { THINGS, WORDS, PROBLEMS, phrase, tagsOf, layers } from './words.js';

export { PROBLEMS };
// what a problem's picture turns into once it's solved
const SOLVED_ART = { 'fire-0': 'help-fire-out', 'hot-1': 'help-lolly' };
const MAX_WORDS = 5;

/** A thing doing its words. Each layer is a nested span so their animations stack. */
export function Actor({ thing, words, class: cls = '' }) {
  const art = useArt();
  // sleepy and lazy things shut their eyes, when there's a drawn picture of that
  const sleepy = words.some((w) => w.id === 'sleepy' || w.id === 'lazy') && art(`thing-${thing.id}-sleep`);
  const [size, move, turn, wiggle, look] = layers(words);
  const slow = words.some((w) => w.slow), fast = words.some((w) => w.id === 'fast');
  const extras = words.map((w) => w.extra).filter(Boolean);
  return (
    <div class={`actor ${cls}`} style={{ '--spd': slow ? 2.4 : fast ? 0.45 : 1 }}>
      <span class={`al ${size}`}><span class={`al ${move}`}><span class={`al ${turn}`}><span class={`al ${wiggle}`}>
        <span class={`al actor-ico ${look}`}><Art name={sleepy ? `thing-${thing.id}-sleep` : `thing-${thing.id}`} emoji={thing.icon} /></span>
        {extras.map((e, i) => <span key={i} class="actor-extra" style={{ '--i': i }}>{e}</span>)}
      </span></span></span></span>
    </div>
  );
}

function Palette({ thing, words, setThing, toggle, tab, setTab }) {
  return (
    <div class="sw-pal">
      <div class="sw-tabs">
        <button type="button" class={`sw-tab ${tab === 'things' ? 'on' : ''}`} {...kidTap(() => { haptic('light'); setTab('things'); })}>🐯 Things</button>
        <button type="button" class={`sw-tab ${tab === 'words' ? 'on' : ''}`} {...kidTap(() => { haptic('light'); setTab('words'); })}>✨ Words</button>
      </div>
      <div class="sw-grid">
        {tab === 'things'
          ? THINGS.map((t) => <button type="button" key={t.id} class={`sw-chip ${thing?.id === t.id ? 'on' : ''}`} {...kidTap(() => setThing(t))} aria-label={t.word}><Art name={`thing-${t.id}`} emoji={t.icon} /><small>{t.word}</small></button>)
          : WORDS.map((w) => <button type="button" key={w.id} class={`sw-chip ${words.includes(w) ? 'on' : ''}`} {...kidTap(() => toggle(w))} aria-label={w.word}><Art name={`word-${w.id}`} emoji={w.icon} /><small>{w.word}</small></button>)}
      </div>
    </div>
  );
}

function useWords() {
  const [thing, setThingS] = useState(null);
  const [words, setWords] = useState([]);
  const [tab, setTab] = useState('things');
  const setThing = (t) => { haptic('light'); setThingS(t); say(phrase(t, words)); setTab('words'); };
  const toggle = (w) => {
    haptic('light');
    const next = words.includes(w) ? words.filter((x) => x !== w) : [...words, w].slice(-MAX_WORDS);
    setWords(next);
    if (thing) say(phrase(thing, next)); else say(w.word);
  };
  return { thing, words, tab, setTab, setThing, toggle, setWords, setThingS };
}

export function SillyWords() {
  const p = useWords();
  const [n, setN] = useState(0);   // replays the entrance when something changes
  useEffect(() => { const t = setTimeout(() => say('Pick a thing, then pick words to change it!'), 400); return () => clearTimeout(t); }, []);
  useEffect(() => setN((k) => k + 1), [p.thing, p.words]);
  return (
    <div class="sw-wrap">
      <div class="sw-stage">
        {p.thing ? <Actor key={n} thing={p.thing} words={p.words} class="pop" /> : <div class="sw-empty">👉 🐯</div>}
        {p.thing && <div class="sw-sentence">{phrase(p.thing, p.words)}</div>}
        {p.thing && <button type="button" class="rt-btn sw-clear" {...kidTap(() => { haptic('medium'); p.setThingS(null); p.setWords([]); p.setTab('things'); })} aria-label="Start again">🧽</button>}
      </div>
      <Palette {...p} />
    </div>
  );
}

export function CooHelp({ problemId, onNext }) {
  const prob = PROBLEMS.find((q) => q.id === problemId) || PROBLEMS[0];
  const p = useWords();
  const [made, setMade] = useState(null);     // { thing, words, ok, key }
  const [solved, setSolved] = useState(false);
  const tries = useRef(0), started = useRef(Date.now());
  useEffect(() => { const t = setTimeout(() => say(prob.ask), 400); return () => clearTimeout(t); }, []);
  const make = () => {
    if (!p.thing) { say('Pick a thing first'); return; }
    const tags = tagsOf(p.thing, p.words), ok = prob.needs.some((n) => tags.has(n));
    const what = phrase(p.thing, p.words);
    setMade({ thing: p.thing, words: p.words, ok, key: Date.now() });
    logAnswer(`help ${prob.id}`, ok, Date.now() - started.current);
    if (ok) { haptic('success'); setSolved(true); say(`${what[0].toUpperCase()}${what.slice(1)}! ${prob.thanks}`); return; }
    haptic('warning'); tries.current++;
    say(`${what[0].toUpperCase()}${what.slice(1)}! Hmm, that didn't help. ${tries.current >= 2 ? `Try ${prob.hint.toLowerCase()}.` : 'Try something else!'}`);
  };
  return (
    <div class="sw-wrap">
      <div class={`sw-stage ch-stage ${prob.dark ? 'dark' : ''} ${prob.river ? 'river' : ''} ${solved ? `solved ${prob.done}` : ''}`}>
        <div class="ch-ask">{prob.ask}</div>
        {prob.rain && !solved && <div class="ch-rain" aria-hidden="true" />}
        {prob.scene.map(([e, x, y, s], i) => <span key={i} class={`ch-prop p${i} live-${prob.id}-${i}`} style={{ left: `${x}%`, top: `${y}%`, fontSize: `${s}em` }}><Art name={(solved && SOLVED_ART[`${prob.id}-${i}`]) || `help-${prob.id}-${i}`} emoji={e} class="ch-art" /></span>)}
        <img class="ch-coo" src={`mascot/frames/${solved ? 's1-hooray' : made && !made.ok ? 's1-thinking' : 's1-idle'}.webp`} alt="Coo" />
        {made && <Actor key={made.key} thing={made.thing} words={made.words} class={`pop ch-made ${made.ok ? 'ok' : 'nope'}`} />}
        {solved && <div class="ch-yay">🎉</div>}
      </div>
      {solved
        ? <div class="sw-pal ch-done"><button type="button" class="rt-btn go" {...kidTap(onNext)}>Next ➡</button></div>
        : (
          <div class="ch-pal">
            <Palette {...p} />
            <button type="button" class="rt-btn go ch-make" {...kidTap(make)}>✨ Make it!</button>
          </div>
        )}
    </div>
  );
}
