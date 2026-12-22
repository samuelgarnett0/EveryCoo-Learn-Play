// Dress up: "Me" (make your own picture) and "Coo" (dress Coo). Every choice is a big picture; some cost
// coins 🪙, earned by learning and reading. Narrated, so no reading is needed.
import { useState } from 'preact/hooks';
import { useStore, setState, currentChild } from '../lib/store.js';
import { haptic } from '../lib/native.js';
import { say } from '../lib/speak.js';
import { coinsOf, owns, buy, unlimited } from '../lib/coins.js';
import { openSheet } from '../ui/kit.jsx';
import { Face, DEFAULT_LOOK, LOOK_PARTS, SKIN, HAIR_COLOURS, TOP_COLOURS, BG_COLOURS } from '../ui/Face.jsx';
import { COO_PARTS, COO_SLOTS } from '../ui/cooLook.js';
import { Coo } from '../ui/Mascot.jsx';
import { Art } from '../lib/art.jsx';
import { sparkle } from './Home.jsx';

const ME_SLOTS = [['skin', '🖐️'], ['hair', '💇'], ['eyes', '👀'], ['mouth', '👄'], ['top', '👕'], ['hat', '🎩'], ['extra', '✨'], ['bg', '🎨']];
const SWATCHES = { skin: SKIN, hairC: HAIR_COLOURS, topC: TOP_COLOURS, bg: BG_COLOURS };

export function CoinCount({ big }) {
  const n = useStore((s) => coinsOf(currentChild(s)));
  const inf = useStore((s) => !!s.settings.devUnlimited);
  return <span class={`coin-count ${big ? 'big' : ''}`} aria-label={`${inf ? 'Unlimited' : n} coins`}><Art name="ui-coin" emoji="🪙" class="ico" /> {inf ? '∞' : n}</span>;
}

/** Ask the child (pictures, big buttons) before spending coins. */
export function askToBuy(label, price, id, then) {
  if (owns(id)) { then(); return; }
  if (!unlimited() && coinsOf() < price) {
    haptic('warning'); say(`You need ${price} coins. Learn and read to earn more!`);
    openSheet(({ close }) => (
      <div class="form buy-ask"><p class="buy-big"><Art name="ui-coin" emoji="🪙" class="ico" /> {price}</p><p class="buy-q">You need {price} coins</p><p>You have {coinsOf()}. Learn and read stories to earn more!</p>
        <button type="button" class="btn btn-primary full" onClick={close}>OK</button></div>
    ));
    return;
  }
  say(`${label}. ${unlimited() ? 'Free for testing' : `${price} coins`}. Get it?`);
  openSheet(({ close }) => (
    <div class="form buy-ask"><p class="buy-big"><Art name="ui-coin" emoji="🪙" class="ico" /> {unlimited() ? '∞' : price}</p><p class="buy-q">Get {label}?</p>
      <div class="row gap">
        <button type="button" class="btn btn-ghost grow buy-no" onClick={close} aria-label="No"><Art name="ui-no" emoji="✖️" class="ico-big" /></button>
        <button type="button" class="btn btn-primary grow buy-yes" onClick={() => { if (buy(id, price)) { haptic('success'); say('Yay! It\'s yours!'); then(); } close(); }} aria-label="Yes"><Art name="ui-yes" emoji="✔️" class="ico-big" /></button>
      </div></div>
  ));
}

export function DressUp({ go }) {
  const kid = useStore((s) => currentChild(s));
  const [who, setWho] = useState('me');
  const [slot, setSlot] = useState('hair');
  const look = { ...DEFAULT_LOOK, ...kid.look };
  const wear = kid.cooLook || {};
  const save = (patch) => setState((s) => ({ children: s.children.map((c) => (c.id === kid.id ? { ...c, ...patch } : c)) }));
  const pick = (ev, label, price, id, apply) => { haptic('light'); sparkle(ev); askToBuy(label, price, id, () => { apply(); say(label); }); };
  const meSlot = ME_SLOTS.some(([s]) => s === slot) ? slot : 'hair';
  const cooSlot = COO_PARTS[slot] ? slot : 'hat';
  const switchTo = (w) => { haptic('light'); setWho(w); setSlot(w === 'me' ? 'hair' : 'hat'); say(w === 'me' ? 'Make your picture!' : 'Dress up Coo!'); };

  return (
    <div class="dress">
      <header class="dress-top">
        <button type="button" class="round-btn" onClick={() => { haptic('light'); go('home'); }} aria-label="Back"><Art name="ui-back" emoji="‹" class="ico-fill" /></button>
        <div class="dress-who">
          <button type="button" class={`dress-tab ${who === 'me' ? 'on' : ''}`} onClick={() => switchTo('me')} aria-label="Me"><Face look={look} size="40px" /><b>Me</b></button>
          <button type="button" class={`dress-tab ${who === 'coo' ? 'on' : ''}`} onClick={() => switchTo('coo')} aria-label="Coo"><img src="mascot/frames/s1-idle.webp" alt="" /><b>Coo</b></button>
        </div>
        <CoinCount big />
      </header>
      <div class="dress-body">
        <div class="dress-show">
          {who === 'me' ? <div class="dress-face"><Face look={look} /></div> : <Coo roam={false} size="min(46vh, 40vw)" class="dress-coo" />}
        </div>
        <div class="dress-pick">
          <div class="dress-slots">
            {(who === 'me' ? ME_SLOTS : COO_SLOTS).map(([s, icon]) => (
              <button type="button" key={s} class={`dress-slot ${(who === 'me' ? meSlot : cooSlot) === s ? 'on' : ''}`} onClick={() => { haptic('light'); setSlot(s); }} aria-label={s}><Art name={`slot-${s}`} emoji={icon} class="ico-fill" /></button>
            ))}
          </div>
          <div class="dress-grid">
            {who === 'me' && meSlot === 'skin' && SKIN.map((c, i) => <button type="button" key={c} class={`dress-opt sw ${look.skin === i ? 'on' : ''}`} style={{ '--sw': c }} onClick={() => { haptic('light'); save({ look: { ...look, skin: i } }); }} aria-label="skin colour" />)}
            {who === 'me' && meSlot === 'bg' && BG_COLOURS.map((c, i) => <button type="button" key={c} class={`dress-opt sw ${look.bg === i ? 'on' : ''}`} style={{ '--sw': c }} onClick={() => { haptic('light'); save({ look: { ...look, bg: i } }); }} aria-label="background colour" />)}
            {who === 'me' && LOOK_PARTS[meSlot] && <>
              {(meSlot === 'hair' || meSlot === 'top') && <div class="dress-colours">{SWATCHES[meSlot === 'hair' ? 'hairC' : 'topC'].map((c, i) => {
                const k = meSlot === 'hair' ? 'hairC' : 'topC';
                return <button type="button" key={c} class={`dress-sw ${look[k] === i ? 'on' : ''}`} style={{ '--sw': c }} onClick={() => { haptic('light'); save({ look: { ...look, [k]: i } }); }} aria-label="colour" />;
              })}</div>}
              {LOOK_PARTS[meSlot].map(([id, label, price]) => {
                const key = `me:${meSlot}:${id}`, has = !price || owns(key);
                return (
                  <button type="button" key={id} class={`dress-opt ${look[meSlot] === id ? 'on' : ''} ${has ? '' : 'locked'}`} onClick={(ev) => pick(ev, label, price, key, () => save({ look: { ...look, [meSlot]: id } }))} aria-label={label}>
                    <Face look={{ ...look, [meSlot]: id }} />
                    {!has && <span class="price"><Art name="ui-coin" emoji="🪙" class="ico" />{price}</span>}
                  </button>
                );
              })}
            </>}
            {who === 'coo' && COO_PARTS[cooSlot].map(([id, label, emoji, price]) => {
              const key = `coo:${cooSlot}:${id}`, has = !price || owns(key), on = (wear[cooSlot] || 'none') === id || (cooSlot === 'colour' && !wear.colour && id === 'normal');
              return (
                <button type="button" key={id} class={`dress-opt coo-opt ${on ? 'on' : ''} ${has ? '' : 'locked'}`} onClick={(ev) => pick(ev, label, price, key, () => save({ cooLook: { ...wear, [cooSlot]: id } }))} aria-label={label}>
                  {cooSlot === 'colour'
                    ? <img src="mascot/frames/s1-idle.webp" alt="" class={id === 'rainbow' ? 'w-rainbow' : ''} style={{ filter: emoji && id !== 'rainbow' ? emoji : 'none' }} />
                    : <span class="opt-emoji">{emoji ? <Art name={`coo-${cooSlot}-${id}`} emoji={emoji} /> : '✖️'}</span>}
                  <small>{label}</small>
                  {!has && <span class="price"><Art name="ui-coin" emoji="🪙" class="ico" />{price}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
