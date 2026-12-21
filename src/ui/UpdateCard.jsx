// Updates (OG build only): what's installed, what's new, and a button to install the latest build.
import { useUpdate, hasUpdate, checkForUpdate, installUpdate, canUpdate } from '../lib/updater.js';
import { Card, Btn } from './kit.jsx';

export function UpdateCard() {
  const u = useUpdate();
  if (!canUpdate) return null;
  const newer = hasUpdate(u);
  return (
    <Card class="update-card">
      <h2>Updates</h2>
      <p class="small">This build: <b>{u.installedName || '…'}</b>{u.latest && !newer ? ' · up to date ✓' : ''}</p>
      {newer && <>
        <p><b>New build {u.latest.versionCode}</b> is ready.</p>
        {u.latest.notes?.length > 0 && <ul class="small update-notes">{u.latest.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
        {u.progress != null && u.progress < 1
          ? <div class="update-bar"><i style={{ width: `${Math.round((u.progress || 0) * 100)}%` }} /></div>
          : <Btn class="full" onClick={installUpdate}>⬇ Install the update</Btn>}
      </>}
      {u.error && <p class="small muted">{u.error}</p>}
      <Btn kind="ghost" class="full" disabled={u.checking} onClick={() => checkForUpdate(true)}>{u.checking ? 'Checking…' : 'Check for updates'}</Btn>
    </Card>
  );
}
