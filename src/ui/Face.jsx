// A child's own picture ("Me"): a drawn face built from simple parts, so it looks good at any size.
// LOOK_PARTS lists every choice; some cost coins (price), the first few in each are free.
export const SKIN = ['#f9dcc4', '#f1c7a5', '#e0ac85', '#c68a62', '#9c6644', '#6f4a33'];
export const HAIR_COLOURS = ['#2f2420', '#6b4426', '#b5793e', '#e2b862', '#d9705a', '#8a8f9c', '#8fa8d8', '#c9a6e0'];
export const TOP_COLOURS = ['#d9705a', '#f2c96b', '#7fae6e', '#6f9fd8', '#a58cc4', '#f0a9b8', '#3c4a5c'];
export const BG_COLOURS = ['#cfe0ea', '#f2e3c6', '#d8ead0', '#eedbe8', '#fde8c8', '#d9d4f0'];
export const DEFAULT_LOOK = { skin: 1, hair: 'short', hairC: 1, eyes: 'dots', mouth: 'smile', top: 'tee', topC: 0, hat: 'none', bg: 0, extra: 'none' };

// [id, label, price]
export const LOOK_PARTS = {
  hair: [['none', 'No hair', 0], ['short', 'Short', 0], ['long', 'Long', 0], ['curly', 'Curly', 0], ['bunches', 'Bunches', 5], ['spiky', 'Spiky', 5], ['bun', 'Bun', 8], ['mohawk', 'Mohawk', 12]],
  eyes: [['dots', 'Dots', 0], ['happy', 'Happy', 0], ['big', 'Big', 5], ['wink', 'Wink', 5], ['sleepy', 'Sleepy', 8], ['stars', 'Stars', 15]],
  mouth: [['smile', 'Smile', 0], ['grin', 'Big smile', 0], ['open', 'Ooh', 5], ['tongue', 'Silly', 8], ['cat', 'Cat', 10]],
  top: [['tee', 'T-shirt', 0], ['stripes', 'Stripes', 5], ['dots', 'Spots', 8], ['star', 'Star', 12], ['dino', 'Dinosaur', 20]],
  hat: [['none', 'No hat', 0], ['cap', 'Cap', 5], ['bow', 'Bow', 5], ['party', 'Party hat', 8], ['flower', 'Flower', 8], ['ears', 'Bunny ears', 12], ['cat', 'Cat ears', 12], ['crown', 'Crown', 25], ['wizard', 'Wizard hat', 30]],
  extra: [['none', 'Nothing', 0], ['cheeks', 'Rosy cheeks', 0], ['freckles', 'Freckles', 5], ['glasses', 'Glasses', 10], ['shades', 'Sunglasses', 15], ['paint', 'Face paint', 20]],
};

export function Face({ look: l = DEFAULT_LOOK, size = '100%' }) {
  const look = { ...DEFAULT_LOOK, ...l };
  const skin = SKIN[look.skin] || SKIN[1], hc = HAIR_COLOURS[look.hairC] || HAIR_COLOURS[1], tc = TOP_COLOURS[look.topC] || TOP_COLOURS[0];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} class="face" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={BG_COLOURS[look.bg] || BG_COLOURS[0]} />
      <clipPath id="fc"><circle cx="50" cy="50" r="50" /></clipPath>
      <g clip-path="url(#fc)">
        {hairBack(look.hair, hc)}
        <Top kind={look.top} c={tc} />
        <rect x="43" y="66" width="14" height="12" fill={skin} />
        <ellipse cx="50" cy="48" rx="24" ry="26" fill={skin} />
        <ellipse cx="26.5" cy="50" rx="4" ry="6" fill={skin} /><ellipse cx="73.5" cy="50" rx="4" ry="6" fill={skin} />
        {(look.extra === 'cheeks' || look.extra === 'paint') && <><circle cx="36" cy="58" r="4.5" fill="#f08a8a" opacity=".45" /><circle cx="64" cy="58" r="4.5" fill="#f08a8a" opacity=".45" /></>}
        {look.extra === 'freckles' && [33, 37, 35, 63, 67, 65].map((x, i) => <circle key={i} cx={x} cy={i % 3 === 2 ? 59 : 56} r=".9" fill="#a0613f" />)}
        {look.extra === 'paint' && <path d="M62 38 l3 -6 l3 6 l6 1 l-5 4 l1.5 6 l-5.5 -3 l-5.5 3 l1.5 -6 l-5 -4z" fill="#f2c96b" stroke="#d9a23f" stroke-width=".6" />}
        <Eyes kind={look.eyes} />
        <Mouth kind={look.mouth} />
        {look.extra === 'glasses' && <g fill="none" stroke="#3c4a5c" stroke-width="1.8"><circle cx="40" cy="47" r="6.5" /><circle cx="60" cy="47" r="6.5" /><path d="M46.5 47h7" /></g>}
        {look.extra === 'shades' && <g fill="#2f3440"><rect x="32" y="42" width="15" height="9" rx="3" /><rect x="53" y="42" width="15" height="9" rx="3" /><path d="M47 45h6" stroke="#2f3440" stroke-width="2" /></g>}
        {hairFront(look.hair, hc)}
        <Hat kind={look.hat} />
      </g>
    </svg>
  );
}

function hairBack(h, c) {
  if (h === 'long') return <path d="M24 46 C22 20 78 20 76 46 L80 86 L20 86 Z" fill={c} />;
  if (h === 'bunches') return <><circle cx="20" cy="42" r="9" fill={c} /><circle cx="80" cy="42" r="9" fill={c} /></>;
  if (h === 'bun') return <circle cx="50" cy="16" r="10" fill={c} />;
  if (h === 'curly') return <>{[[28, 34], [36, 24], [50, 20], [64, 24], [72, 34], [26, 48], [74, 48]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={c} />)}</>;
  return null;
}
function hairFront(h, c) {
  if (h === 'short' || h === 'long' || h === 'bunches' || h === 'bun') return <path d="M26 44 C26 18 74 18 74 44 C66 34 56 30 44 33 C36 35 30 38 26 44Z" fill={c} />;
  if (h === 'curly') return <>{[[34, 30], [44, 26], [56, 26], [66, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={c} />)}</>;
  if (h === 'spiky') return <path d="M26 42 L28 24 L36 32 L40 16 L47 28 L52 13 L57 28 L63 17 L66 31 L73 24 L74 42 C64 32 36 32 26 42Z" fill={c} />;
  if (h === 'mohawk') return <path d="M44 30 L42 10 L47 18 L50 6 L53 18 L58 10 L56 30Z" fill={c} />;
  return null;
}
function Top({ kind, c }) {
  return (
    <g>
      <path d="M18 100 C18 80 30 72 50 72 C70 72 82 80 82 100Z" fill={c} />
      {kind === 'stripes' && [80, 87, 94].map((y) => <rect key={y} x="18" y={y} width="64" height="3" fill="#fffaf0" opacity=".7" />)}
      {kind === 'dots' && [[32, 84], [46, 90], [60, 82], [70, 92], [38, 96]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" fill="#fffaf0" opacity=".8" />)}
      {kind === 'star' && <path d="M50 78 l3 6.5 l7 .8 l-5.3 4.7 l1.6 7 l-6.3 -3.6 l-6.3 3.6 l1.6 -7 l-5.3 -4.7 l7 -.8z" fill="#f2c96b" />}
      {kind === 'dino' && <><path d="M30 76 l4 -6 l4 5 l4 -6 l4 5 l4 -6 l4 5 l4 -6 l4 5 l4 -5 l2 7" fill="#7fae6e" /><circle cx="42" cy="88" r="2" fill="#fffaf0" /><circle cx="58" cy="90" r="2.5" fill="#fffaf0" /></>}
      <path d="M42 72 Q50 80 58 72" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2" />
    </g>
  );
}
function Eyes({ kind }) {
  const ink = '#2f2a28';
  if (kind === 'happy') return <g fill="none" stroke={ink} stroke-width="2.4" stroke-linecap="round"><path d="M35 48 q5 -6 10 0" /><path d="M55 48 q5 -6 10 0" /></g>;
  if (kind === 'big') return <g><circle cx="40" cy="47" r="5.5" fill="#fff" /><circle cx="60" cy="47" r="5.5" fill="#fff" /><circle cx="41" cy="48" r="3.4" fill={ink} /><circle cx="61" cy="48" r="3.4" fill={ink} /><circle cx="42" cy="46.5" r="1.2" fill="#fff" /><circle cx="62" cy="46.5" r="1.2" fill="#fff" /></g>;
  if (kind === 'wink') return <g><circle cx="40" cy="47" r="3" fill={ink} /><path d="M55 48 q5 -5 10 0" fill="none" stroke={ink} stroke-width="2.4" stroke-linecap="round" /></g>;
  if (kind === 'sleepy') return <g fill="none" stroke={ink} stroke-width="2.4" stroke-linecap="round"><path d="M35 47 q5 5 10 0" /><path d="M55 47 q5 5 10 0" /></g>;
  if (kind === 'stars') return <g fill="#f2b43f">{[40, 60].map((x) => <path key={x} d={`M${x} 41 l2 4.4 l4.8 .6 l-3.6 3.2 l1 4.8 l-4.2 -2.4 l-4.2 2.4 l1 -4.8 l-3.6 -3.2 l4.8 -.6z`} />)}</g>;
  return <g fill={ink}><circle cx="40" cy="47" r="3" /><circle cx="60" cy="47" r="3" /></g>;
}
function Mouth({ kind }) {
  const ink = '#7a3b32';
  if (kind === 'grin') return <path d="M38 57 Q50 72 62 57 Z" fill={ink} />;
  if (kind === 'open') return <ellipse cx="50" cy="61" rx="4" ry="5" fill={ink} />;
  if (kind === 'tongue') return <g><path d="M40 58 Q50 66 60 58" fill="none" stroke={ink} stroke-width="2.4" stroke-linecap="round" /><path d="M47 61 q3 7 6 0" fill="#f08a8a" /></g>;
  if (kind === 'cat') return <path d="M42 58 q4 4 8 0 q4 4 8 0" fill="none" stroke={ink} stroke-width="2.2" stroke-linecap="round" />;
  return <path d="M40 58 Q50 67 60 58" fill="none" stroke={ink} stroke-width="2.6" stroke-linecap="round" />;
}
function Hat({ kind }) {
  if (kind === 'cap') return <g><path d="M26 34 C26 14 74 14 74 34 Z" fill="#6f9fd8" /><path d="M50 30 L86 32 Q86 37 74 36 L50 35Z" fill="#4f7fb8" /></g>;
  if (kind === 'bow') return <g fill="#e86a8a"><path d="M50 22 L36 14 L36 30Z" /><path d="M50 22 L64 14 L64 30Z" /><circle cx="50" cy="22" r="4" fill="#c94c6c" /></g>;
  if (kind === 'party') return <g><path d="M50 0 L38 28 L62 28Z" fill="#a58cc4" /><circle cx="44" cy="20" r="2" fill="#f2c96b" /><circle cx="53" cy="12" r="2" fill="#7fae6e" /><circle cx="50" cy="0" r="3.5" fill="#f2c96b" /></g>;
  if (kind === 'flower') return <g transform="translate(66 26)">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={Math.sin((a * Math.PI) / 180) * 5} r="4.5" fill="#f0a9b8" />)}<circle r="3.5" fill="#f2c96b" /></g>;
  if (kind === 'ears') return <g fill="#fffaf0" stroke="#e8d8cc" stroke-width="1"><ellipse cx="38" cy="10" rx="6" ry="16" /><ellipse cx="62" cy="10" rx="6" ry="16" /><ellipse cx="38" cy="11" rx="3" ry="11" fill="#f0b3b8" /><ellipse cx="62" cy="11" rx="3" ry="11" fill="#f0b3b8" /></g>;
  if (kind === 'cat') return <g fill="#3c4a5c"><path d="M28 32 L30 10 L44 24Z" /><path d="M72 32 L70 10 L56 24Z" /><path d="M31 27 L32 15 L40 23Z" fill="#f0b3b8" /><path d="M69 27 L68 15 L60 23Z" fill="#f0b3b8" /></g>;
  if (kind === 'crown') return <g><path d="M30 30 L32 10 L41 20 L50 6 L59 20 L68 10 L70 30Z" fill="#f2c96b" stroke="#d9a23f" stroke-width="1.2" /><circle cx="50" cy="22" r="2.6" fill="#d9705a" /><circle cx="39" cy="25" r="2" fill="#6f9fd8" /><circle cx="61" cy="25" r="2" fill="#7fae6e" /></g>;
  if (kind === 'wizard') return <g><path d="M50 -6 L30 30 L70 30Z" fill="#4b4f8f" /><path d="M22 30 Q50 38 78 30 Q50 26 22 30Z" fill="#3a3e74" /><path d="M48 10 l1.5 3 l3 .4 l-2.3 2 l.6 3 l-2.8 -1.6 l-2.8 1.6 l.6 -3 l-2.3 -2 l3 -.4z" fill="#f2c96b" /></g>;
  return null;
}
