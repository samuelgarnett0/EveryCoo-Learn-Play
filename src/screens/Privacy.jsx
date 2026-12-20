// The privacy policy, shown from docs/PRIVACY.md so the app and the published policy never differ.
import text from '../../docs/PRIVACY.md?raw';

const inline = (t) => t.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p));
export function Privacy({ go }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div class="screen grown">
      <header class="screen-head"><button type="button" class="back" onClick={() => go('grownups')}>‹ Grown-ups</button></header>
      <article class="card policy">
        {blocks.map((b, i) => {
          if (b.startsWith('# ')) return <h1 key={i}>{b.slice(2)}</h1>;
          if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>;
          if (b.startsWith('- ')) return <ul key={i}>{b.split('\n').map((l, j) => <li key={j}>{inline(l.replace(/^- /, ''))}</li>)}</ul>;
          return <p key={i}>{inline(b.replace(/\n/g, ' '))}</p>;
        })}
      </article>
    </div>
  );
}
