// Quick checks that need no browser: the privacy policy and the link contract stay honest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('manifest: AD_ID removed, provider signature-protected, no backup', () => {
  const m = read('android/app/src/main/AndroidManifest.xml');
  assert.match(m, /com\.google\.android\.gms\.permission\.AD_ID" tools:node="remove"/);
  assert.match(m, /android:protectionLevel="signature"/);
  assert.match(m, /android:readPermission="\$\{familyPerm\}"/);
  const g = read('android/app/build.gradle');
  assert.match(g, /familyPerm: 'app\.everycoo\.permission\.FAMILY_DATA_SIDELOAD'/);
  assert.match(g, /familyPerm: 'app\.everycoo\.permission\.FAMILY_DATA'\]/);
  assert.match(m, /android:allowBackup="false"/);
  assert.match(m, /TTS_SERVICE/);
});

test('LINK.md matches the provider', () => {
  const doc = read('docs/LINK.md'), java = read('android/app/src/main/java/app/everycoo/learnplay/PlayLogProvider.java');
  for (const col of ['seq', 'session_id', 'duration_ms', 'avg_answer_ms', 'answer_ms', 'db_id', 'grant_id', 'amount', 'applied_at']) {
    assert.ok(java.includes(`"${col}"`) || java.includes(`AS ${col}`), `provider has ${col}`);
    assert.ok(doc.includes(col), `LINK.md documents ${col}`);
  }
});

test('support email is the app one', () => {
  assert.ok(read('src/screens/Grownups.jsx').includes('EveryCoo.app@gmail.com'));
  assert.ok(read('docs/PRIVACY.md').includes('EveryCoo.app@gmail.com'));
});
