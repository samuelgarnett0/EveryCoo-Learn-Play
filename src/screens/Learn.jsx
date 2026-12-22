// Learn & Play: little games that help children talk, count and make sense of their day.
// Pictures are emoji until the drawn stickers arrive (see art.js), or the family's own photos.
// Words are said aloud (recorded clips, else the phone's voice). Games suited to the child's age come first.
// Every answer is noted on this device (right or not, and how long it took) for the grown-ups – see playlog.js.
import { useState, useMemo, useEffect, useRef } from 'preact/hooks';
import { useStore, getState, setState, uid, currentChild, ageMonths } from '../lib/store.js';
import { haptic } from '../lib/native.js';
import { say } from '../lib/speak.js';
import { useArt, Art } from '../lib/art.jsx';
import { startSession, endSession, logAnswer } from '../lib/playlog.js';
import { Card, Btn, Field, openSheet, toast, confirmDelete } from '../ui/kit.jsx';
import { onBack } from '../lib/nav.jsx';
import { Coo } from '../ui/Mascot.jsx';
import { musicHold } from '../lib/music.js';
import { Colouring, PICTURES } from './learn/Colouring.jsx';
import { Tracing, SETS as TRACE_SETS } from './learn/Tracing.jsx';
import { Racetrack } from './learn/Racetrack.jsx';
import { Gadgets, LEVELS } from './learn/Gadgets.jsx';
import { levelPrice, levelKey, owns } from '../lib/coins.js';
import { askToBuy } from './DressUp.jsx';
import { Robot, LEVELS as ROBOT_LEVELS } from './learn/Robot.jsx';
import { SillyWords, CooHelp, PROBLEMS } from './learn/Words.jsx';
import { Sledge } from './learn/Sledge.jsx';
import { StickerBook, PAGES as STICKER_PAGES } from './learn/StickerBook.jsx';
import { Seek, LEVELS as SEEK_LEVELS } from './learn/Seek.jsx';
import { createPortal } from 'preact/compat';
import { kidTap, KidClose } from '../ui/kidSafe.jsx';
import { setBookView, setChildLock, setPinned, canPin, releasePin, appPinned } from '../lib/bookView.js';

// ---------- picture packs: [picture, word, sound it makes] ----------
export const DECKS = [
  { id: 'animals', label: 'Animals', icon: '🐶', cards: [['🐶', 'dog', 'Woof woof!'], ['🐱', 'cat', 'Meow!'], ['🐮', 'cow', 'Moo!'], ['🐷', 'pig', 'Oink oink!'], ['🐑', 'sheep', 'Baa!'], ['🦆', 'duck', 'Quack quack!'], ['🐴', 'horse', 'Neigh!'], ['🐔', 'chicken', 'Cluck cluck!'], ['🐸', 'frog', 'Ribbit!'], ['🦁', 'lion', 'Roar!'], ['🐘', 'elephant', 'Toot!'], ['🐵', 'monkey', 'Ooh ooh ah ah!'], ['🐟', 'fish'], ['🐦', 'bird', 'Tweet tweet!'], ['🐝', 'bee', 'Buzz!'], ['🐻', 'bear', 'Grr!']] },
  { id: 'food', label: 'Food', icon: '🍌', cards: [['🍌', 'banana'], ['🍎', 'apple'], ['🍞', 'bread'], ['🧀', 'cheese'], ['🥛', 'milk'], ['🍪', 'biscuit'], ['🥕', 'carrot'], ['🍓', 'strawberry'], ['🥚', 'egg'], ['🍝', 'pasta'], ['🍇', 'grapes'], ['💧', 'water']] },
  { id: 'home', label: 'At home', icon: '🏠', cards: [['🛁', 'bath'], ['🛏️', 'bed'], ['🪑', 'chair'], ['🚪', 'door'], ['🥄', 'spoon'], ['🥤', 'cup'], ['🧸', 'teddy'], ['📚', 'book'], ['⚽', 'ball'], ['👟', 'shoes'], ['🧦', 'socks'], ['🧢', 'hat']] },
  { id: 'out', label: 'Out & about', icon: '🚗', cards: [['🚗', 'car', 'Beep beep!'], ['🚌', 'bus', 'Beep!'], ['🚂', 'train', 'Choo choo!'], ['✈️', 'aeroplane', 'Neeeow!'], ['🚲', 'bike', 'Ring ring!'], ['🚜', 'tractor', 'Brrrm!'], ['🚒', 'fire engine', 'Nee naw!'], ['⛵', 'boat'], ['🌳', 'tree'], ['🌸', 'flower'], ['☀️', 'sun'], ['🌙', 'moon']] },
  { id: 'body', label: 'My body', icon: '👃', cards: [['👃', 'nose'], ['👀', 'eyes'], ['👂', 'ears'], ['👄', 'mouth'], ['✋', 'hand'], ['🦶', 'feet'], ['🦷', 'teeth'], ['💇', 'hair'], ['👶', 'baby'], ['🤗', 'cuddle']] },
  { id: 'feel', label: 'Feelings', icon: '😊', cards: [['😊', 'happy'], ['😢', 'sad'], ['😠', 'cross'], ['😴', 'sleepy'], ['😲', 'surprised'], ['😨', 'scared'], ['🤒', 'poorly'], ['😋', 'yummy']] },
  { id: 'colours', label: 'Colours', icon: '🎨', cards: [['🔴', 'red'], ['🟠', 'orange'], ['🟡', 'yellow'], ['🟢', 'green'], ['🔵', 'blue'], ['🟣', 'purple'], ['🟤', 'brown'], ['⚫', 'black'], ['⚪', 'white']] },
  { id: 'shapes', label: 'Shapes', icon: '🔺', cards: [['⚪', 'circle'], ['🟥', 'square'], ['🔺', 'triangle'], ['⭐', 'star'], ['❤️', 'heart'], ['🔷', 'diamond'], ['🌙', 'moon'], ['🥚', 'oval']] },
];
const LETTERS = [['🍎', 'a', 'apple'], ['⚽', 'b', 'ball'], ['🐱', 'c', 'cat'], ['🐶', 'd', 'dog'], ['🥚', 'e', 'egg'], ['🐟', 'f', 'fish'], ['🍇', 'g', 'grapes'], ['🎩', 'h', 'hat'], ['🍦', 'i', 'ice cream'], ['🧃', 'j', 'juice'], ['🪁', 'k', 'kite'], ['🦁', 'l', 'lion'], ['🌙', 'm', 'moon'], ['👃', 'n', 'nose'], ['🐙', 'o', 'octopus'], ['🐷', 'p', 'pig'], ['👑', 'q', 'queen'], ['🌈', 'r', 'rainbow'], ['☀️', 's', 'sun'], ['🌳', 't', 'tree'], ['☂️', 'u', 'umbrella'], ['🚐', 'v', 'van'], ['💧', 'w', 'water'], ['🦊', 'x', 'fox'], ['🪀', 'y', 'yo-yo'], ['🦓', 'z', 'zebra']];
const OPPOSITES = [[['🐘', 'big'], ['🐭', 'small']], [['🔥', 'hot'], ['🧊', 'cold']], [['⬆️', 'up'], ['⬇️', 'down']], [['☀️', 'day'], ['🌙', 'night']], [['😊', 'happy'], ['😢', 'sad']], [['🐇', 'fast'], ['🐢', 'slow']], [['🚪', 'open'], ['🔒', 'closed']], [['💡', 'on'], ['🌑', 'off']], [['🌲', 'tall'], ['🌱', 'short']], [['🔊', 'loud'], ['🤫', 'quiet']]];
const ROUTINES = [
  { label: 'Morning', steps: [['🌅', 'wake up'], ['🚽', 'nappy or potty'], ['🥣', 'breakfast'], ['👕', 'get dressed']] },
  { label: 'Bedtime', steps: [['🛁', 'bath'], ['👕', 'pyjamas'], ['📖', 'story'], ['🛏️', 'bed']] },
  { label: 'Teeth', steps: [['🪥', 'toothbrush'], ['🫧', 'toothpaste'], ['😁', 'brush'], ['💧', 'rinse the brush']] },
  { label: 'Going out', steps: [['🧥', 'coat on'], ['👟', 'shoes on'], ['🚪', 'out the door'], ['🛝', 'park']] },
  { label: 'Planting', steps: [['🌰', 'seed'], ['💧', 'water'], ['🌱', 'shoot'], ['🌻', 'flower']] },
];
// Traditional rhymes (out of copyright), with actions to do together
const RHYMES = [
  { title: 'Twinkle Twinkle Little Star', icon: '⭐', words: 'Twinkle, twinkle, little star,\nHow I wonder what you are.\nUp above the world so high,\nLike a diamond in the sky.\nTwinkle, twinkle, little star,\nHow I wonder what you are.', actions: 'Open and close your hands for twinkling stars, and point up high to the sky.' },
  { title: 'Row, Row, Row Your Boat', icon: '🚣', words: 'Row, row, row your boat,\nGently down the stream.\nMerrily, merrily, merrily, merrily,\nLife is but a dream.', actions: 'Sit facing each other holding hands and rock backwards and forwards as you row.' },
  { title: 'Incy Wincy Spider', icon: '🕷️', words: 'Incy Wincy spider climbed up the water spout.\nDown came the rain and washed the spider out.\nOut came the sunshine and dried up all the rain,\nAnd Incy Wincy spider climbed up the spout again.', actions: 'Walk your fingers up, wiggle them down for rain, make a big circle for the sun.' },
  { title: 'Humpty Dumpty', icon: '🥚', words: 'Humpty Dumpty sat on a wall,\nHumpty Dumpty had a great fall.\nAll the king\'s horses and all the king\'s men\nCouldn\'t put Humpty together again.', actions: 'Bounce them on your knee, and gently "fall" them between your knees on the great fall.' },
  { title: 'Baa Baa Black Sheep', icon: '🐑', words: 'Baa, baa, black sheep, have you any wool?\nYes sir, yes sir, three bags full.\nOne for the master, one for the dame,\nAnd one for the little boy who lives down the lane.', actions: 'Hold up one, two, three fingers for the bags.' },
  { title: 'Old MacDonald Had a Farm', icon: '🐄', words: 'Old MacDonald had a farm, E-I-E-I-O.\nAnd on that farm he had a cow, E-I-E-I-O.\nWith a moo moo here and a moo moo there,\nHere a moo, there a moo, everywhere a moo moo.\nOld MacDonald had a farm, E-I-E-I-O.', actions: 'Let them pick the next animal and make its sound together.' },
  { title: 'The Wheels on the Bus', icon: '🚌', words: 'The wheels on the bus go round and round,\nRound and round, round and round.\nThe wheels on the bus go round and round,\nAll day long.', actions: 'Roll your arms for the wheels. Add verses: wipers go swish, horn goes beep, babies go waah.' },
  { title: 'Round and Round the Garden', icon: '🧸', words: 'Round and round the garden,\nLike a teddy bear.\nOne step, two step,\nTickle you under there!', actions: 'Circle your finger on their palm, walk up their arm and tickle!' },
  { title: 'Head, Shoulders, Knees and Toes', icon: '🙆', words: 'Head, shoulders, knees and toes, knees and toes.\nHead, shoulders, knees and toes, knees and toes.\nAnd eyes and ears and mouth and nose.\nHead, shoulders, knees and toes, knees and toes.', actions: 'Touch each part as you sing it, faster each time.' },
  { title: 'Wind the Bobbin Up', icon: '🧵', words: 'Wind the bobbin up, wind the bobbin up,\nPull, pull, clap, clap, clap.\nPoint to the ceiling, point to the floor,\nPoint to the window, point to the door.\nClap your hands together, one, two, three,\nPut your hands upon your knee.', actions: 'Roll your fists, pull, clap and point along with the words.' },
];
const COUNT_THINGS = [['🦆', 'ducks'], ['🍎', 'apples'], ['⭐', 'stars'], ['🐟', 'fish'], ['🎈', 'balloons'], ['🚗', 'cars'], ['🍓', 'strawberries'], ['🐞', 'ladybirds']];
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// ---------- games, with the age (months) each is good from ----------
const GAMES = [
  { id: 'look', icon: '🎴', label: 'Look & say', from: 6, desc: 'Big picture cards to name together' },
  { id: 'photos', icon: '📷', label: 'My people & things', from: 6, desc: 'Your own photos: Grandma, their cup, the dog' },
  { id: 'rhymes', icon: '🎵', label: 'Rhymes', from: 0, desc: 'Nursery rhymes with actions to do together' },
  { id: 'find', icon: '🔎', label: 'Find it', from: 15, desc: '"Where\'s the dog?" – tap the right picture' },
  { id: 'sounds', icon: '🔊', label: 'Who says that?', from: 15, desc: 'Hear a sound, find the animal or vehicle' },
  { id: 'feel', icon: '😊', label: 'Feelings', from: 18, desc: 'Name how faces are feeling' },
  { id: 'count', icon: '🔢', label: 'Counting', from: 24, desc: 'Tap and count along, up to 5, then 10' },
  { id: 'pairs', icon: '🃏', label: 'Matching pairs', from: 24, desc: 'Turn over two cards to find a pair' },
  { id: 'colours', icon: '🎨', label: 'Colours & shapes', from: 24, desc: 'Find the colour or the shape' },
  { id: 'opposites', icon: '↔️', label: 'Opposites', from: 30, desc: 'Big and small, hot and cold' },
  { id: 'order', icon: '➡️', label: 'What comes next?', from: 30, desc: 'Put the steps of the day in order' },
  { id: 'letters', icon: '🔤', label: 'Letters & sounds', from: 36, desc: 'a is for apple – getting ready for school' },
  { id: 'colouring', icon: '🖍️', label: 'Colouring', from: 18, desc: 'Tap to fill, or scribble with a crayon' },
  { id: 'race', icon: '🏎️', label: 'Build & race', from: 30, desc: 'Draw a road with a finger, then race it' },
  { id: 'trace', icon: '✍️', label: 'Trace it', from: 36, desc: 'Follow the star to write numbers and letters' },
  { id: 'gadgets', icon: '🔧', label: 'Gadget workshop', from: 42, desc: 'Build a machine of wheels and sticks to get the ball home' },
  { id: 'findcoo', icon: '🔍', label: 'Find Coo', from: 24, desc: 'Coo is hiding in a busy picture; each one is trickier' },
  { id: 'spot', icon: '👀', label: 'Spot them all', from: 30, desc: 'Eight things to find in one big picture' },
  { id: 'silly', icon: '🐯', label: 'Silly words', from: 24, desc: 'Pick a thing and some words: a lazy, hungry tiger!' },
  { id: 'help', icon: '🪄', label: 'Coo needs help!', from: 30, desc: 'Make something to solve the problem: a flying pig?' },
  { id: 'robot', icon: '🤖', label: 'Robot route', from: 36, desc: 'Put arrows in a row to get the robot to the flag' },
  { id: 'stickers', icon: '📒', label: 'Sticker book', from: 18, desc: 'Peel off stickers and stick them on a picture' },
  { id: 'sledge', icon: '🛷', label: 'Sledge ride', from: 30, desc: 'Draw hills and ramps, then watch the sledge go' },
];
// drawing and building games: Coo stays out of the way of little fingers
const NO_COO = ['rhymes', 'colouring', 'race', 'trace', 'gadgets', 'findcoo', 'spot', 'silly', 'help', 'robot', 'sledge', 'stickers'];

const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sayCard = (c) => say(c.letter ? `${c[2].split(' ')[1]}. ${c[1]}` : c[2] ? `${c[1]}. ${c[2]}` : c[1]);
/** A card's picture: an emoji, or one of the family's photos. */
function Pic({ p, big, w }) {
  const art = useArt();
  if (typeof p === 'object') return <img class={`fc-photo ${big ? 'big' : ''}`} src={p.src} alt="" draggable={false} />;
  const src = (w && art(w)) || art(p);
  return src ? <span class="fc-pic"><img class="ei" src={src} alt="" draggable={false} /></span> : <span class="fc-pic">{p}</span>;
}
// fixed card lists, so a game doesn't reshuffle every time the page redraws
const WORD_DECKS = DECKS.filter((d) => !['colours', 'shapes'].includes(d.id));
const NOISY = WORD_DECKS.flatMap((d) => d.cards).filter((c) => c[2]);
const OPP_CARDS = OPPOSITES.flatMap(([a, b]) => [Object.assign([...a], { opp: b[1] }), Object.assign([...b], { opp: a[1] })]);
const LETTER_CARDS = LETTERS.map(([p, l, w]) => Object.assign([p, `${l} is for ${w}`, `${l.toUpperCase()} ${l}`], { letter: true, word: w }));
const choicesFor = (m) => (m < 24 ? 2 : m < 36 ? 3 : 4);

/** One big card at a time. Tap it to hear the word; arrows to move along. */
function LookSay({ cards }) {
  const order = useMemo(() => shuffle(cards), [cards]);
  const [i, setI] = useState(0);
  const [pop, setPop] = useState(0);
  if (!order.length) return null;
  const c = order[i % order.length];
  const go = (d) => { haptic('light'); setI((n) => (n + d + order.length) % order.length); };
  return (
    <div class="fc-wrap fc-look">
      <button type="button" class="fc-card" key={`${i}-${pop}`} {...kidTap(() => { haptic('light'); setPop((n) => n + 1); sayCard(c); })} aria-label={`${c[1]}, tap to hear it`}>
        <Pic p={c[0]} w={c.letter ? c.word : c[1]} big />
        <span class="fc-word">{c[1]}</span>
        {c[2] && <span class="fc-sound">{c[2]}</span>}
      </button>
      <div class="fc-nav">
        <button type="button" class="fc-arrow" {...kidTap(() => go(-1))} aria-label="Back">‹</button>
        <span class="muted small">{(i % order.length) + 1} of {order.length}</span>
        <button type="button" class="fc-arrow" {...kidTap(() => go(1))} aria-label="Next">›</button>
      </div>
    </div>
  );
}

/** Ask for one picture among a few; tap the right one. `prompt` makes the question, `named` shows the word under each. */
function Pick({ cards, choices, prompt, praise, hideWords }) {
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [right, setRight] = useState(false);
  const [score, setScore] = useState(0);
  const set = useMemo(() => shuffle(cards).slice(0, Math.min(choices, cards.length)), [cards, round, choices]);
  const target = useMemo(() => set[Math.floor(Math.random() * set.length)], [set]);
  const q = prompt(target);
  const ask = () => say(q.say);
  const asked = useRef(0);
  useEffect(() => { setWrong(null); setRight(false); asked.current = Date.now(); const t = setTimeout(ask, 350); return () => clearTimeout(t); }, [target]);
  const pick = (c) => {
    if (right) return;
    logAnswer(target[1], c === target, Date.now() - asked.current);
    if (c === target) {
      haptic('success'); setRight(true); setScore((n) => n + 1);
      say(praise ? praise(c) : `Yes! ${c[1]}!`);
      setTimeout(() => setRound((n) => n + 1), 1700);
    } else { haptic('light'); setWrong(c[1]); say(`That's ${c[1]}. ${q.say}`); }
  };
  return (
    <div class="fc-wrap">
      <button type="button" class="fc-ask" {...kidTap(() => { haptic('light'); ask(); })}>🔊 {q.show}</button>
      <div class={`fc-grid n${set.length}`} key={round}>
        {set.map((c) => (
          <button type="button" key={c[1]} class={`fc-choice ${right && c === target ? 'right' : ''} ${wrong === c[1] ? 'wrong' : ''}`} {...kidTap(() => pick(c))} aria-label={c[1]}>
            <Pic p={c[0]} w={c[1]} />
            {(!hideWords && ((right && c === target) || wrong === c[1])) ? <span class="fc-word">{c[1]}</span> : null}
          </button>
        ))}
      </div>
      <p class="muted small center">{score ? `${score} found ⭐` : 'Say it together, then let them point or tap.'}</p>
    </div>
  );
}

/** Tap each thing to count it out loud. */
function Counting({ max }) {
  const [round, setRound] = useState(0);
  const { n, thing } = useMemo(() => ({ n: 1 + Math.floor(Math.random() * max), thing: COUNT_THINGS[Math.floor(Math.random() * COUNT_THINGS.length)] }), [round, max]);
  const [done, setDone] = useState([]);
  const asked = useRef(0);
  useEffect(() => { setDone([]); asked.current = Date.now(); say(`Let's count the ${thing[1]}!`); }, [round]);
  const tap = (i) => {
    if (done.includes(i)) return;
    const k = done.length + 1; haptic('light');
    setDone([...done, i]);
    if (k === n) { logAnswer(`count ${n} ${thing[1]}`, true, Date.now() - asked.current); haptic('success'); say(`${NUM[k]}! ${NUM[k]} ${k === 1 ? thing[1].replace(/ies$/, 'y').replace(/s$/, '') : thing[1]}!`); setTimeout(() => setRound((r) => r + 1), 2200); } else say(NUM[k]);
  };
  return (
    <div class="fc-wrap">
      <div class="fc-ask">Count the {thing[1]}</div>
      <div class="count-field" style={{ "--n": n }} key={round}>
        {Array.from({ length: n }, (_, i) => (
          <button type="button" key={i} class={`count-item ${done.includes(i) ? 'on' : ''}`} {...kidTap(() => tap(i))}>
            <span class="fc-pic">{thing[0]}</span>{done.includes(i) && <b class="count-n">{done.indexOf(i) + 1}</b>}
          </button>
        ))}
      </div>
      <p class="center count-total">{done.length === n ? `${n}! 🎉` : `${done.length}`}</p>
    </div>
  );
}

/** Turn over two cards; a pair stays face up. */
function Pairs({ count }) {
  const [round, setRound] = useState(0);
  const deck = useMemo(() => { const pick = shuffle(DECKS[0].cards.concat(DECKS[1].cards)).slice(0, count); return shuffle([...pick, ...pick].map((c, i) => ({ c, i }))); }, [round, count]);
  const [up, setUp] = useState([]);
  const [got, setGot] = useState([]);
  const lock = useRef(false);
  useEffect(() => { setUp([]); setGot([]); }, [round]);
  const flip = (x) => {
    if (lock.current || up.includes(x.i) || got.includes(x.c[1])) return;
    haptic('light'); say(x.c[1]);
    const now = [...up, x.i];
    setUp(now);
    if (now.length === 2) {
      const [a, b] = now.map((i) => deck.find((d) => d.i === i));
      lock.current = true;
      setTimeout(() => {
        logAnswer(`pair ${a.c[1]}`, a.c === b.c, 0);
        if (a.c === b.c) { const g = [...got, a.c[1]]; setGot(g); haptic('success'); if (g.length === count) { say('You found them all!'); setTimeout(() => setRound((r) => r + 1), 2000); } }
        setUp([]); lock.current = false;
      }, 900);
    }
  };
  return (
    <div class="fc-wrap">
      <div class={`pairs-grid c${count}`} key={round}>
        {deck.map((x) => {
          const open = up.includes(x.i) || got.includes(x.c[1]);
          return <button type="button" key={x.i} class={`pair-card ${open ? 'open' : ''} ${got.includes(x.c[1]) ? 'got' : ''}`} {...kidTap(() => flip(x))}>{open ? <span class="fc-pic">{x.c[0]}</span> : <span class="pair-back">?</span>}</button>;
        })}
      </div>
      <p class="muted small center">{got.length} of {count} pairs</p>
    </div>
  );
}

/** Tap the steps in the order they happen. */
function Order() {
  const [r, setR] = useState(0);
  const routine = ROUTINES[r % ROUTINES.length];
  const cards = useMemo(() => shuffle(routine.steps), [r]);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const asked = useRef(0);
  useEffect(() => { setDone([]); asked.current = Date.now(); say(`${routine.label}. What comes first?`); }, [r]);
  const tap = (c) => {
    if (done.includes(c[1])) return;
    const ok = routine.steps[done.length][1] === c[1];
    logAnswer(`${routine.label}: ${routine.steps[done.length][1]}`, ok, Date.now() - asked.current); asked.current = Date.now();
    if (ok) {
      const d = [...done, c[1]]; setDone(d); haptic('light'); setWrong(null);
      if (d.length === routine.steps.length) { haptic('success'); say(`Well done! ${routine.steps.map((x) => x[1]).join(', then ')}.`); setTimeout(() => setR((n) => n + 1), 3200); } else say(`${c[1]}. What's next?`);
    } else { setWrong(c[1]); haptic('light'); say('Not yet. What comes before that?'); }
  };
  return (
    <div class="fc-wrap">
      <div class="fc-ask">{routine.label}: what comes {done.length ? 'next' : 'first'}?</div>
      <div class="fc-grid n4" key={r}>
        {cards.map((c) => (
          <button type="button" key={c[1]} class={`fc-choice ${done.includes(c[1]) ? 'right' : ''} ${wrong === c[1] ? 'wrong' : ''}`} {...kidTap(() => tap(c))}>
            {done.includes(c[1]) && <b class="order-n">{done.indexOf(c[1]) + 1}</b>}
            <span class="fc-pic">{c[0]}</span><span class="fc-word small-word">{c[1]}</span>
          </button>
        ))}
      </div>
      <button type="button" class="link center order-more" {...kidTap(() => setR((n) => n + 1))}>Try another one ›</button>
    </div>
  );
}

function Rhymes() {
  const [open, setOpen] = useState(null);
  return (
    <div class="rhymes">
      {RHYMES.map((x) => (
        <details key={x.title} class="un-why" open={open === x.title} onToggle={(e) => e.currentTarget.open && setOpen(x.title)}>
          <summary><span class="un-ico">{x.icon}</span><b class="grow">{x.title}</b></summary>
          <p class="rhyme-words">{x.words}</p>
          <p class="small"><b>Actions:</b> {x.actions}</p>
        </details>
      ))}
    </div>
  );
}

// ---------- the family's own photo cards (kept per child, small copies on the phone) ----------
const photosOf = (s) => s.photos[currentChild(s).id] || [];
function savePhotos(list) { const s = getState(); setState({ photos: { ...s.photos, [currentChild(s).id]: list } }); }
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { const k = Math.min(1, 360 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.8)); };
    img.onerror = rej; img.src = url;
  });
}
function openPhotoCard() { openSheet(({ close }) => <PhotoForm close={close} />, { title: 'Add a photo card' }); }
function PhotoForm({ close }) {
  const [src, setSrc] = useState(null);
  const [word, setWord] = useState('');
  const inp = useRef(null);
  const pick = async (f) => { try { setSrc(await shrink(f)); } catch { toast('Couldn\'t open that photo', 'warn'); } };
  return (
    <div class="form">
      <input ref={inp} type="file" accept="image/*" hidden onChange={(e) => { const f = e.currentTarget.files?.[0]; if (f) pick(f); e.currentTarget.value = ''; }} />
      {src ? <img class="fc-photo big" src={src} alt="" onClick={() => inp.current?.click()} /> : <Btn kind="secondary" class="full" onClick={() => inp.current?.click()}>📷 Choose a photo</Btn>}
      <Field label="What do they call it?"><input class="input big-input" value={word} onInput={(e) => setWord(e.currentTarget.value)} placeholder="e.g. Nanny, Biscuit the dog, my cup" /></Field>
      <Btn class="full" disabled={!src || !word.trim()} onClick={() => { savePhotos([...photosOf(getState()), { id: uid(), word: word.trim(), src }]); haptic('success'); toast('Photo card added'); close(); }}>Add card</Btn>
    </div>
  );
}
function Photos({ choices, mode }) {
  const list = useStore(photosOf);
  const cards = useMemo(() => list.map((p) => [{ src: p.src }, p.word]), [list]);
  if (!cards.length) return <p class="center">A grown-up can add photo cards in the Grown-ups area.</p>;
  return mode === 'find' && cards.length >= 2 ? <Pick cards={cards} choices={choices} prompt={(t) => ({ say: `Where's ${t[1]}?`, show: <>Where's <b>{t[1]}</b>?</> })} /> : <LookSay cards={cards} />;
}

/** The family's photo cards, added and removed on the Learn page (not in the full-screen game). */
export function PhotoCards() {
  const list = useStore(photosOf);
  return (
    <Card class="photo-cards" delay={20}>
      <div class="learn-title"><span class="un-ico">📷</span><b>My people & things</b></div>
      <p class="small muted">Real faces and their own things are the best for first words. Add photos of family, pets, their cup, their teddy… They stay on this phone.</p>
      {list.length > 0 && <div class="photo-strip">{list.map((p) => (
        <button type="button" key={p.id} class="photo-thumb" onClick={() => confirmDelete(`Remove "${p.word}"?`, () => savePhotos(photosOf(getState()).filter((x) => x.id !== p.id)), 'Remove')}>
          <img src={p.src} alt="" /><small>{p.word}</small>
        </button>
      ))}</div>}
      <Btn kind="secondary" class="full" onClick={openPhotoCard}>＋ Add a photo card</Btn>
    </Card>
  );
}

// ---------- the page ----------
const DECK_CHIPS = { look: DECKS, find: DECKS, colours: DECKS.filter((d) => d.id === 'colours' || d.id === 'shapes'), photos: [{ id: 'look', icon: '🎴', label: 'Look & say' }, { id: 'find', icon: '🔎', label: 'Find it' }],
  colouring: PICTURES, trace: TRACE_SETS, gadgets: LEVELS.map((l) => ({ id: String(l.id), icon: l.goal ? String(l.id) : '⭐', label: l.name })),
  robot: ROBOT_LEVELS.map((l) => ({ id: String(l.id), icon: String(l.id), label: l.name })),
  help: PROBLEMS.map((q) => ({ id: q.id, icon: q.icon, label: q.ask })),
  findcoo: SEEK_LEVELS.map((l) => ({ id: String(l.id), icon: String(l.id), label: l.theme.name })),
  stickers: STICKER_PAGES.map((p) => ({ id: p.id, icon: p.icon, label: p.label })),
  spot: SEEK_LEVELS.map((l) => ({ id: String(l.id), icon: String(l.id), label: l.theme.name })) };
const FIRST_DECK = { look: 'animals', find: 'animals', colours: 'colours', photos: 'look', colouring: 'fish', trace: 'num', gadgets: '1', robot: '1', help: 'kite', findcoo: '1', spot: '1', stickers: 'farm' };

function Game({ id, m, deckId, setDeck }) {
  const choices = choicesFor(m);
  const word = (t) => ({ say: `Where's the ${t[1]}?`, show: <>Where's the <b>{t[1]}</b>?</> });
  if (id === 'look' || id === 'find') {
    const deck = DECKS.find((d) => d.id === deckId) || DECKS[0];
    return id === 'look' ? <LookSay cards={deck.cards} /> : <Pick cards={deck.cards} choices={choices} prompt={word} praise={(c) => (c[2] ? `Yes! ${c[1]}! ${c[2]}` : `Yes! The ${c[1]}!`)} />;
  }
  if (id === 'sounds') {
    return <Pick cards={NOISY} choices={choices} hideWords prompt={(t) => ({ say: `Who says ${t[2]}`, show: <>Who says <b>{t[2]}</b></> })} praise={(c) => `Yes! The ${c[1]} says ${c[2]}`} />;
  }
  if (id === 'feel') return <Pick cards={DECKS.find((d) => d.id === 'feel').cards} choices={choices} prompt={(t) => ({ say: `Who feels ${t[1]}?`, show: <>Who feels <b>{t[1]}</b>?</> })} praise={(c) => `Yes! That face is ${c[1]}!`} />;
  if (id === 'colours') {
    const deck = deckId === 'shapes' ? DECKS.find((d) => d.id === 'shapes') : DECKS.find((d) => d.id === 'colours');
    return <Pick cards={deck.cards} choices={Math.max(3, choices)} prompt={(t) => ({ say: `Find ${deck.id === 'colours' ? '' : 'the '}${t[1]}`, show: <>Find {deck.id === 'colours' ? '' : 'the '}<b>{t[1]}</b></> })} />;
  }
  if (id === 'count') return <Counting max={m < 36 ? 5 : 10} />;
  if (id === 'pairs') return <Pairs count={m < 30 ? 3 : m < 42 ? 4 : 6} />;
  if (id === 'opposites') {
    return <Pick cards={OPP_CARDS} choices={Math.max(2, choices - 1)} prompt={(t) => { const o = OPP_CARDS.find((c) => c[1] === t.opp); return { say: `What's the opposite of ${o[1]}?`, show: <>{o[0]} What's the opposite of <b>{o[1]}</b>?</> }; }} praise={(c) => `Yes! ${c.opp} and ${c[1]}!`} />;
  }
  if (id === 'order') return <Order />;
  if (id === 'letters') return <LookSay logWord={false} cards={LETTER_CARDS} />;
  if (id === 'rhymes') return <Rhymes />;
  if (id === 'photos') return <Photos choices={choices} mode={deckId} />;
  if (id === 'colouring') return <Colouring pictureId={deckId} />;
  if (id === 'trace') return <Tracing setId={deckId} />;
  if (id === 'race') return <Racetrack />;
  if (id === 'gadgets') return <Gadgets levelId={deckId} />;
  const next = () => { const l = DECK_CHIPS[id]; const i = l.findIndex((d) => d.id === deckId); setDeck(l[(i + 1) % l.length].id); };
  if (id === 'robot') return <Robot levelId={deckId} onNext={next} />;
  if (id === 'silly') return <SillyWords />;
  if (id === 'help') return <CooHelp problemId={deckId} onNext={next} />;
  if (id === 'sledge') return <Sledge />;
  if (id === 'stickers') return <StickerBook pageId={deckId} />;
  if (id === 'findcoo' || id === 'spot') return <Seek mode={id === 'findcoo' ? 'coo' : 'spot'} levelId={deckId} onNext={next} />;
  return null;
}

// ---------- full screen, sideways, child-locked: the same as a book ----------
let current = null;
const subs = new Set();
const setCurrent = (v) => { current = v; subs.forEach((f) => f(v)); };
export function openLearnGame(id) { haptic('light'); setCurrent({ id, key: Date.now() }); }
const closeGame = () => { releasePin(); endSession(); setCurrent(null); };

export function LearnHost() {
  const [g, setG] = useState(current);
  useEffect(() => { subs.add(setG); return () => subs.delete(setG); }, []);
  return g ? createPortal(<Player key={g.key} id={g.id} />, document.body) : null;
}

function Player({ id }) {
  const g = GAMES.find((x) => x.id === id);
  const m = ageMonths(useStore((s) => currentChild(s).birth));
  useEffect(() => { startSession(currentChild(), g); return endSession; }, []);
  useEffect(() => { musicHold(true); return () => musicHold(false); }, []);   // quiet while playing
  const [deckId, setDeck] = useState(FIRST_DECK[id]);
  const [hint, setHint] = useState('');
  const hintT = useRef(null);
  const tell = (h) => { setHint(h); clearTimeout(hintT.current); hintT.current = setTimeout(() => setHint(''), 3200); };
  useEffect(() => { setBookView(true); setChildLock(true); return () => { setBookView(false); setChildLock(false); clearTimeout(hintT.current); }; }, []);
  useEffect(() => onBack(() => tell('Hold ✕ and, still holding, tap the ✕ on the other side to close the game')), []);
  const [pinned, setPin] = useState(appPinned());
  const pinOk = useStore((s) => !(s.settings.pinOff || []).includes(id));
  const pin = async () => {
    if (pinned) { tell(appPinned() ? 'The whole app is pinned 📌 Unpin it from the home screen' : 'Pinned 📌 Close the game with ✕ to unpin'); return; }
    haptic('light'); tell('Tap Pin or Start if your phone asks');
    const ok = await setPinned(true);
    setPin(ok);
    tell(ok ? 'Pinned 📌 Home, other apps and notifications are blocked until you close the game' : 'Not pinned. If your phone didn\'t ask, switch on App pinning in its Settings (search "pin"), then try again');
  };
  const chips = DECK_CHIPS[id];
  useStore((s) => currentChild(s).owned); useStore((s) => s.settings.devUnlimited);   // redraw the locks when something is bought
  const goDeck = (did) => {
    haptic('light');
    const i = chips.findIndex((d) => d.id === did), price = levelPrice(id, i);
    if (!price) { setDeck(did); return; }
    askToBuy(`level ${chips[i].icon}`, price, levelKey(id, did), () => setDeck(did));
  };
  return (
    <div class="sr-full learn-full">
      <div class="sr-top">
        <KidClose onClose={closeGame} onHint={tell} what="the game" />
        <b class="sr-title"><Art name={`game-${g.id}`} emoji={g.icon} class="sr-title-ico" /> {g.label}</b>
        {chips && <div class="lf-decks">{chips.map((d, i) => {
          const price = levelPrice(id, i), locked = price > 0 && !owns(levelKey(id, d.id));
          return (
            <button type="button" key={d.id} class={`lf-deck ${deckId === d.id ? 'on' : ''} ${/^[\w ]+$/.test(d.icon) ? 'txt' : ''} ${locked ? 'locked' : ''}`} {...kidTap(() => goDeck(d.id))} aria-label={locked ? `${d.label}: ${price} coins` : d.label}>
              {locked ? <Art name="coin-lock" emoji="🔒" /> : <Art name={`deck-${id}-${d.id}`} emoji={d.icon} />}{locked && <span class="lock-p"><Art name="ui-coin" emoji="🪙" class="ico" />{price}</span>}
            </button>
          );
        })}</div>}
        {canPin && (pinOk || pinned) && <button type="button" class={`sr-btn ${pinned ? 'on' : ''}`} onClick={pin} aria-label={pinned ? 'Screen pinned' : 'Pin the screen'}>📌</button>}
      </div>
      <div class="sr-stage lf-stage"><Game id={id} m={m} deckId={deckId} setDeck={goDeck} key={`${id}-${deckId}`} /></div>
      {!NO_COO.includes(id) && <Coo roam={false} size="min(26vh, 20vw)" class="coo-game" />}
      {hint && <div class="sr-hint" role="status">{hint}</div>}
    </div>
  );
}

export { GAMES, photosOf, savePhotos, openPhotoCard };
