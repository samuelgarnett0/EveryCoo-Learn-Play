// Small shared pieces: cards, buttons, fields, a bottom sheet and toasts.
import { useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';

export const Card = ({ class: c = '', children, ...p }) => <section class={`card ${c}`} {...p}>{children}</section>;
export const Btn = ({ kind = 'primary', class: c = '', children, ...p }) => <button type="button" class={`btn btn-${kind} ${c}`} {...p}>{children}</button>;
export const SectionTitle = ({ children, action }) => <div class="section-title"><h3>{children}</h3>{action}</div>;
export const Chips = ({ options, value, onChange }) => (
  <div class="chips">{options.map((o) => <button type="button" key={o.value} class={`chip ${o.value === value ? 'on' : ''}`} onClick={() => onChange(o.value === value ? null : o.value)}>{o.label}</button>)}</div>
);
export const Field = ({ label, children }) => <label class="field"><span class="field-label">{label}</span>{children}</label>;

let pushSheet = null, pushToast = null;
export function openSheet(render, { title } = {}) { pushSheet?.({ render, title, key: Date.now() }); }
export function toast(text) { pushToast?.(text); }
export function confirmDelete(q, yes, label = 'Delete') {
  openSheet(({ close }) => (
    <div class="form"><p>{q}</p><div class="row gap"><Btn kind="ghost" class="grow" onClick={close}>Cancel</Btn><Btn kind="danger" class="grow" onClick={() => { yes(); close(); }}>{label}</Btn></div></div>
  ));
}

export function Overlays() {
  const [sheet, setSheet] = useState(null);
  const [toasts, setToasts] = useState([]);
  pushSheet = setSheet;
  pushToast = (t) => { const id = Math.random(); setToasts((l) => [...l, { id, t }]); setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), 2600); };
  const close = () => setSheet(null);
  return createPortal(<>
    {sheet && (
      <div class="sheet-wrap" key={sheet.key}>
        <div class="sheet-backdrop" onClick={close} />
        <div class="sheet" role="dialog" aria-modal="true">
          <div class="sheet-head"><h2>{sheet.title}</h2><button type="button" class="icon-btn" onClick={close} aria-label="Close">✕</button></div>
          <div class="sheet-body">{sheet.render({ close })}</div>
        </div>
      </div>
    )}
    <div class="toasts" aria-live="polite">{toasts.map((x) => <div key={x.id} class="toast">{x.t}</div>)}</div>
  </>, document.body);
}
