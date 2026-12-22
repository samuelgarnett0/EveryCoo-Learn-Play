// Rhymes: pick a record (each one spins when touched), then the rhyme plays out as a little scene. Each line is
// sung by the narrator; its words light up one by one with a bouncing ball; the pictures act it out (the
// spider climbs, the rain washes it down, Humpty falls) and Coo joins in. A grown-up's action tip sits small
// at the bottom. Tap ▶ to sing again, or the speaker to hear the current line.
import { useState, useEffect, useRef } from 'preact/hooks';
import { haptic } from '../../lib/native.js';
import { say } from '../../lib/speak.js';
import { kidTap } from '../../ui/kidSafe.jsx';
import { Art } from '../../lib/art.jsx';
import { Coo, cooReact } from '../../ui/Mascot.jsx';
import { logAnswer } from '../../lib/playlog.js';

// a scene: props are [art name, emoji, x %, y %, size (% of stage height), { line: class while that line is sung, from: first line shown, to: last }]
export const RHYMES = [
  { id: 'twinkle', title: 'Twinkle Twinkle', icon: 'star', emoji: '⭐', tone: '#8fb4d9', night: true,
    words: 'Twinkle, twinkle, little star,\nHow I wonder what you are.\nUp above the world so high,\nLike a diamond in the sky.\nTwinkle, twinkle, little star,\nHow I wonder what you are.',
    actions: 'Open and close your hands for twinkling stars, then point up high.',
    props: [['moon', '🌙', 82, 18, 22, {}], ['star', '⭐', 50, 36, 40, { all: 'twinkle', 2: 'rise', 3: 'glow' }], ['gem', '💎', 26, 28, 16, { from: 3, to: 3, all: 'pop' }],
      ['shape-star', '✨', 18, 16, 10, { all: 'twinkle d1' }], ['shape-star', '✨', 70, 52, 8, { all: 'twinkle d2' }], ['shape-star', '✨', 36, 62, 7, { all: 'twinkle d3' }]] },
  { id: 'boat', title: 'Row Your Boat', icon: 'rowing boat', emoji: '🚣', tone: '#9fc6a0',
    words: 'Row, row, row your boat,\nGently down the stream.\nMerrily, merrily, merrily, merrily,\nLife is but a dream.',
    actions: 'Sit facing each other holding hands and rock backwards and forwards as you row.',
    props: [['deck-help-river', '🌊', 50, 72, 36, { all: 'drift' }], ['rowing boat', '🚣', 46, 56, 34, { all: 'rock', 1: 'rock glide' }], ['fish', '🐟', 74, 74, 14, { from: 2, to: 2, all: 'leap' }], ['duck', '🦆', 22, 70, 14, { all: 'bob' }], ['sun', '☀️', 84, 16, 20, { all: 'spin-slow' }]] },
  { id: 'incy', title: 'Incy Wincy', icon: 'spider', emoji: '🕷️', tone: '#bea8dd', spout: true,
    words: 'Incy Wincy spider climbed up the water spout.\nDown came the rain and washed the spider out.\nOut came the sunshine and dried up all the rain,\nAnd Incy Wincy spider climbed up the spout again.',
    actions: 'Walk your fingers up, wiggle them down like rain, make a big sun, then climb again.',
    props: [['spider', '🕷️', 50, 80, 18, { 0: 'climb', 1: 'washed', 2: 'sit', 3: 'climb' }], ['help-rain-0', '🌧️', 56, 14, 26, { from: 1, to: 1, all: 'rain' }], ['sun', '☀️', 80, 18, 26, { from: 2, all: 'spin-slow pop' }]] },
  { id: 'humpty', title: 'Humpty Dumpty', icon: 'humpty', emoji: '🥚', tone: '#f2cd66',
    words: 'Humpty Dumpty sat on a wall,\nHumpty Dumpty had a great fall.\nAll the king\'s horses and all the king\'s men\nCouldn\'t put Humpty together again.',
    actions: 'Bounce them on your knee, and gently "fall" them between your knees on the great fall.',
    props: [['humpty', '🥚', 50, 58, 50, { 0: 'bob', 1: 'fall', 2: 'fallen', 3: 'fallen wobble' }], ['horse', '🐴', 16, 70, 22, { from: 2, all: 'trot' }], ['horse', '🐴', 84, 70, 22, { from: 2, all: 'trot flip' }], ['crown', '👑', 50, 18, 12, { from: 2, all: 'pop' }]] },
  { id: 'baa', title: 'Baa Baa', icon: 'sheep', emoji: '🐑', tone: '#f2b48f',
    words: 'Baa, baa, black sheep, have you any wool?\nYes sir, yes sir, three bags full.\nOne for the master, one for the dame,\nAnd one for the little boy who lives down the lane.',
    actions: 'Hold up one, two, three fingers for the bags.',
    props: [['sheep', '🐑', 36, 62, 38, { all: 'bob', 1: 'nod' }], ['bobbin', '🧶', 66, 70, 13, { from: 1, all: 'pop' }], ['bobbin', '🧶', 76, 70, 13, { from: 2, all: 'pop d1' }], ['bobbin', '🧶', 86, 70, 13, { from: 3, all: 'pop d2' }], ['house', '🏠', 84, 32, 22, { from: 3, all: 'pop' }]] },
  { id: 'farm', title: 'Old MacDonald', icon: 'cow', emoji: '🐄', tone: '#e58f8f',
    words: 'Old MacDonald had a farm, E-I-E-I-O.\nAnd on that farm he had a cow, E-I-E-I-O.\nWith a moo moo here and a moo moo there,\nHere a moo, there a moo, everywhere a moo moo.\nOld MacDonald had a farm, E-I-E-I-O.',
    actions: 'Let them pick the next animal and make its noise together.',
    props: [['farmer', '🧑‍🌾', 20, 62, 34, { all: 'bob' }], ['cow', '🐄', 56, 64, 38, { from: 1, all: 'pop', 2: 'moo', 3: 'moo' }], ['tractor', '🚜', 84, 72, 22, { all: 'drive-slow' }], ['chicken', '🐔', 40, 80, 13, { from: 3, all: 'hop' }]] },
  { id: 'bus', title: 'Wheels on the Bus', icon: 'bus', emoji: '🚌', tone: '#8fb4d9',
    words: 'The wheels on the bus go round and round,\nRound and round, round and round.\nThe wheels on the bus go round and round,\nAll day long.',
    actions: 'Roll your arms for the wheels. Add verses: wipers go swish, horn goes beep, babies go waah.',
    props: [['bus', '🚌', 50, 60, 46, { all: 'bus' }], ['tree', '🌳', 12, 50, 30, { all: 'pass' }], ['sun', '☀️', 84, 16, 20, { 3: 'spin-slow' }]] },
  { id: 'garden', title: 'Round the Garden', icon: 'teddy', emoji: '🧸', tone: '#9fc6a0',
    words: 'Round and round the garden,\nLike a teddy bear.\nOne step, two step,\nTickle you under there!',
    actions: 'Circle your finger on their palm, walk up their arm and tickle!',
    props: [['teddy', '🧸', 50, 60, 44, { 0: 'circle', 1: 'bob', 2: 'step', 3: 'giggle' }], ['flower', '🌸', 18, 76, 14, { all: 'sway' }], ['sunflower', '🌻', 84, 66, 26, { all: 'sway d1' }], ['butterfly', '🦋', 70, 26, 12, { all: 'flutter' }]] },
  { id: 'head', title: 'Head and Shoulders', icon: 'heads', emoji: '🙆', tone: '#f2cd66',
    words: 'Head, shoulders, knees and toes, knees and toes.\nHead, shoulders, knees and toes, knees and toes.\nAnd eyes and ears and mouth and nose.\nHead, shoulders, knees and toes, knees and toes.',
    actions: 'Touch each part as you sing it, faster each time.',
    props: [['heads', '🙆', 50, 58, 52, { all: 'bounce' }], ['shape-star', '✨', 24, 30, 10, { all: 'twinkle' }], ['shape-star', '✨', 78, 34, 10, { all: 'twinkle d2' }]] },
  { id: 'bobbin', title: 'Wind the Bobbin', icon: 'bobbin', emoji: '🧵', tone: '#e58f8f',
    words: 'Wind the bobbin up, wind the bobbin up,\nPull, pull, clap, clap, clap.\nPoint to the ceiling, point to the floor,\nPoint to the window, point to the door.\nClap your hands together, one, two, three,\nPut your hands upon your knee.',
    actions: 'Roll your fists, pull, clap and point along with the words.',
    props: [['bobbin', '🧵', 50, 56, 40, { 0: 'wind', 1: 'pull', 4: 'bounce' }], ['door', '🚪', 84, 62, 30, { from: 3, all: 'pop' }], ['star', '⭐', 50, 12, 10, { from: 2, all: 'twinkle' }]] },
];

const wordsOf = (line) => line.split(/\s+/).filter(Boolean);
const lineMs = (line) => 700 + wordsOf(line).length * 430;   // the narrator's pace (rate .85)

/** The record picker. */
function Records({ onPick }) {
  const [spin, setSpin] = useState(null);
  return (
    <div class="rh-grid">
      {RHYMES.map((r, i) => (
        <button type="button" key={r.id} class={`rh-rec ${spin === r.id ? 'spin' : ''}`} style={{ '--c': r.tone, '--i': i, '--r': `${[-3, 2, -2, 3, -1, 2][i % 6]}deg` }}
          {...kidTap(() => { haptic('medium'); setSpin(r.id); say(r.title); setTimeout(() => onPick(r), 700); })} aria-label={r.title}>
          <span class="rh-disc"><Art name={r.icon} emoji={r.emoji} class="rh-art" /></span>
          <b class="rh-name">{r.title}</b>
        </button>
      ))}
    </div>
  );
}

/** One rhyme playing out. */
function Player({ r, back }) {
  const lines = r.words.split('\n');
  const [li, setLi] = useState(-1);         // the line being sung
  const [wi, setWi] = useState(0);          // the word being sung
  const [playing, setPlaying] = useState(false);
  const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const sing = (from = 0) => {
    clear(); setPlaying(true); haptic('light');
    let t = 300;
    lines.forEach((line, k) => {
      if (k < from) return;
      const ws = wordsOf(line), ms = lineMs(line), per = (ms - 500) / ws.length;
      timers.current.push(setTimeout(() => { setLi(k); setWi(0); say(line); cooReact(k % 2 ? 'tap' : 'right'); }, t));
      ws.forEach((_, j) => timers.current.push(setTimeout(() => setWi(j), t + 250 + j * per)));
      t += ms;
    });
    timers.current.push(setTimeout(() => { setPlaying(false); setWi(999); haptic('success'); logAnswer(`rhyme ${r.id}`, true, 0); }, t));
  };
  useEffect(() => { sing(0); return clear; }, []);
  const at = Math.max(0, li);
  const cls = (o) => { if (!o) return ''; const parts = [o.all || '']; if (o[at] !== undefined) parts.push(o[at]); return parts.join(' '); };
  const shown = (o) => (o.from === undefined || at >= o.from) && (o.to === undefined || at <= o.to);
  return (
    <div class={`rh-play ${r.night ? 'night' : ''}`} style={{ '--c': r.tone }}>
      <div class="rh-stage">
        {r.spout && <div class={`rh-spout l${at}`}><i /></div>}
        {r.props.map(([name, emoji, x, y, size, o], k) => shown(o) && (
          <span key={`${k}-${o.from}`} class={`rh-prop ${cls(o)}`} style={{ left: `${x}%`, top: `${y}%`, height: `${size}%` }}>
            <Art name={name} emoji={emoji} class="rh-prop-art" />
          </span>
        ))}
        <Coo roam={false} size="min(30cqh, 26cqw)" class="rh-coo" />
      </div>
      <div class="rh-words" aria-live="polite">
        <p class="rh-line">{wordsOf(lines[at]).map((w, j) => <span key={`${at}-${j}`} class={`rh-w ${j < wi || (!playing && li >= 0) ? 'sung' : ''} ${j === wi && playing ? 'now' : ''}`}>{w}</span>)}</p>
        {lines[at + 1] && <p class="rh-next">{lines[at + 1]}</p>}
      </div>
      <div class="rh-ctl">
        <button type="button" class="rh-btn" {...kidTap(back)} aria-label="Pick another rhyme"><Art name="ui-back" emoji="‹" class="ico-fill" /></button>
        <button type="button" class={`rh-btn big ${playing ? 'dim' : 'pulse'}`} {...kidTap(() => sing(0))} aria-label="Sing it again"><Art name="ui-play" emoji="▶" class="ico-fill" /></button>
        <button type="button" class="rh-btn" {...kidTap(() => { haptic('light'); say(lines[at]); })} aria-label="Say this line again"><Art name="ui-speaker" emoji="🔊" class="ico-fill" /></button>
      </div>
      <p class="rh-tip">{r.actions}</p>
      <div class="rh-prog"><i style={{ width: `${playing ? ((at + Math.min(1, wi / Math.max(1, wordsOf(lines[at]).length))) / lines.length) * 100 : li < 0 ? 0 : 100}%` }} /></div>
    </div>
  );
}

export function Rhymes() {
  const [r, setR] = useState(null);
  return r ? <Player r={r} key={r.id} back={() => { haptic('light'); setR(null); }} /> : <Records onPick={setR} />;
}
