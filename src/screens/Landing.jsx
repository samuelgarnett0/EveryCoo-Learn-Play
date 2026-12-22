// Who's playing? The children come from EveryCoo on this phone (read when the app starts) and from the
// grown-ups area. Several children: tap your picture. One child: this page is skipped. None yet: a grown-up adds
// them (behind the grown-ups check), or just play. Pictures are a colour and an initial for now; children's own
// made-up avatars go here later.
import { useStore, setState } from '../lib/store.js';
import { Art } from '../lib/art.jsx';
import { haptic } from '../lib/native.js';
import { parentGate } from '../ui/ParentGate.jsx';
import { sparkle } from './Home.jsx';
import { Face } from '../ui/Face.jsx';

export const Avatar = ({ child, size = 'var(--av)' }) => (
  <span class="avatar" style={{ '--kc': child.colour || AV_COLOURS[[...(child.name || '')].reduce((n, ch) => n + ch.charCodeAt(0), 0) % AV_COLOURS.length], width: size, height: size }} aria-hidden="true">
    {child.look ? <Face look={child.look} /> : child.avatar ? <img src={child.avatar} alt="" /> : <b>{(child.name || '?').slice(0, 1).toUpperCase()}</b>}
  </span>
);

export function Landing({ onPick, go }) {
  const kids = useStore((s) => s.children);
  const pick = (k, ev) => { haptic('medium'); sparkle(ev, ['⭐', '✨', '💛']); setState({ childId: k?.id || null }); setTimeout(() => onPick(k), 350); };
  return (
    <div class="landing">
      <div class="landing-sky" aria-hidden="true"><i class="ls-cloud a" /><i class="ls-cloud b" /><i class="ls-sun" /></div>
      <h1 class="landing-h">{kids.length ? "Who's playing?" : 'Hello!'}</h1>
      <div class="who">
        {kids.map((k, i) => (
          <button type="button" key={k.id} class="who-kid" style={{ '--i': i }} onClick={(ev) => pick(k, ev)}>
            <Avatar child={k} />
            <b>{k.name}</b>
          </button>
        ))}
        {!kids.length && (
          <button type="button" class="who-kid" onClick={(ev) => pick(null, ev)}>
            <span class="avatar" style={{ '--kc': '#f2c96b' }}><Art name="ui-guest" emoji="★" class="ico-fill" /></span>
            <b>Let's play!</b>
          </button>
        )}
      </div>
      <button type="button" class="landing-grown" onClick={() => parentGate(() => go('grownups'), kids.length ? 'Add or change children' : 'Grown-ups: add your children')}><Art name="ui-lock" emoji="🔒" class="ico" /> {kids.length ? 'Grown-ups' : 'Grown-ups: add your children'}</button>
    </div>
  );
}
