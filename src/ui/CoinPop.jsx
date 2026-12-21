// "+1 🪙" floating up from the coin counter whenever coins are earned.
import { useState, useEffect } from 'preact/hooks';
import { onCoins } from '../lib/coins.js';

export function CoinPop() {
  const [pops, setPops] = useState([]);
  useEffect(() => onCoins((n) => {
    const k = Date.now() + Math.random();
    setPops((p) => [...p, { k, n }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.k !== k)), 1600);
  }), []);
  return <div class="coin-pops" aria-live="polite">{pops.map((p) => <span key={p.k} class="coin-pop">+{p.n} 🪙</span>)}</div>;
}
