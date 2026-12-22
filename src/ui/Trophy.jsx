// A cartoon trophy for a chore badge from EveryCoo: chunky shapes, a thick outline and flat colours, drawn
// for small children (EveryCoo's own grown-up medals are 3D metal; these are the playful version).
// EveryCoo's three badge shapes become three kinds of prize:
//   circle → a medal on a ribbon   hex → a cup with handles   oct → a rosette
// A badge not won yet is a dotted shadow with a "?".

export const TIER = {
  bronze: ['#d9a073', '#b97c4f'],
  silver: ['#cfd6dd', '#a4aeb8'],
  gold: ['#f2cd66', '#d6a93c'],
  rose: ['#eeaab2', '#cf8590'],
  teal: ['#86cbbf', '#5fa89b'],
  violet: ['#bea8dd', '#9a82bd'],
  sky: ['#9ccbec', '#73a7cc'],
};
const INK = '#3b3442';
const RIBBON = { bronze: '#8fb4d9', silver: '#e5a0a0', gold: '#e58f8f', rose: '#9fc6a0', teal: '#f0b878', violet: '#f2cd66', sky: '#eeaab2' };

export function Trophy({ b, size = '100%', locked }) {
  const [fill, shade] = locked ? ['#d8d4cc', '#bdb8ae'] : TIER[b.tier] || TIER.gold;
  const rib = locked ? '#cbc6bd' : RIBBON[b.tier] || '#e58f8f';
  const line = locked ? '#a39e95' : INK;
  const dash = locked ? '7 6' : undefined;
  const face = locked ? '?' : b.emoji || '⭐';
  const sw = 5;
  return (
    <svg viewBox="0 0 120 140" preserveAspectRatio="xMidYMax meet" width={size} height={size} class={`trophy ${locked ? 'locked' : ''}`} aria-hidden="true">
      {b.shape === 'hex' ? (
        // a cup: handles, bowl, stem and a plinth
        <g stroke={line} stroke-width={sw} stroke-linejoin="round" stroke-linecap="round" stroke-dasharray={dash}>
          <path d="M28 34 C8 34 8 66 34 70" fill="none" />
          <path d="M92 34 C112 34 112 66 86 70" fill="none" />
          <path d="M26 22 H94 V48 C94 72 78 86 60 86 C42 86 26 72 26 48 Z" fill={fill} />
          <path d="M60 86 V100" fill="none" />
          <path d="M46 100 H74 L80 112 H40 Z" fill={shade} />
          <rect x="30" y="112" width="60" height="16" rx="5" fill={fill} />
          {!locked && <path d="M36 30 C36 52 40 62 48 70" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" />}
        </g>
      ) : b.shape === 'oct' ? (
        // a rosette: ribbon tails, a scalloped ring, a disc
        <g stroke={line} stroke-width={sw} stroke-linejoin="round" stroke-dasharray={dash}>
          <path d="M44 78 L30 132 L44 122 L54 134 L58 82 Z" fill={rib} />
          <path d="M76 78 L90 132 L76 122 L66 134 L62 82 Z" fill={rib} />
          <path d={scallops(60, 58, 50, 40, 12)} fill={shade} />
          <circle cx="60" cy="58" r="32" fill={fill} />
          {!locked && <path d="M40 44 A26 26 0 0 1 58 32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" />}
        </g>
      ) : (
        // a medal: a V of ribbon and a round medal
        <g stroke={line} stroke-width={sw} stroke-linejoin="round" stroke-dasharray={dash}>
          <path d="M34 4 H56 L66 54 H48 Z" fill={rib} />
          <path d="M86 4 H64 L54 54 H72 Z" fill={shade} />
          <circle cx="60" cy="88" r="40" fill={fill} />
          <circle cx="60" cy="88" r="30" fill="none" stroke={shade} stroke-width="4" />
          {!locked && <path d="M36 74 A30 30 0 0 1 56 60" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" />}
        </g>
      )}
      <text x="60" y={b.shape === 'hex' ? 58 : b.shape === 'oct' ? 60 : 90} text-anchor="middle" dominant-baseline="central"
        font-size={locked ? 40 : 34} font-weight="800" fill={locked ? '#a39e95' : INK} font-family="Nunito, system-ui, sans-serif">{face}</text>
    </svg>
  );
}

/** A wavy ring: n round bumps between radius r1 (inside) and r2 (outside). */
function scallops(cx, cy, r2, r1, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const p = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    d += `${i ? 'L' : 'M'}${p(a0, r1)} Q${p(am, r2 + 8)} ${p(a1, r1)} `;
  }
  return d + 'Z';
}
