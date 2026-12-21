// Writes version.json next to the OG APK, so installed OG builds can see there's a newer one and what's new.
// Usage: node scripts/version-json.mjs <release-tag>
import fs from 'node:fs';

const tag = process.argv[2] || 'latest-dev';
const repo = process.env.GITHUB_REPOSITORY || 'samuelgarnett0/EveryCoo-Learn-Play';
const versionCode = +(process.env.GITHUB_RUN_NUMBER || 1);
const versionName = fs.readFileSync(new URL('../android/app/build.gradle', import.meta.url), 'utf8').match(/versionName "([^"]+)"/)[1];
let size = 0;
try { size = fs.statSync('learn-play-og.apk').size; } catch { /* not built here */ }
// what's new: the first lines of the changelog
// what's new: the first bullets of the changelog (a bullet can wrap onto indented lines)
const notes = [];
for (const l of fs.readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').split('\n')) {
  if (l.startsWith('- ')) notes.push(l.slice(2).trim());
  else if (/^\s{2,}\S/.test(l) && notes.length) notes[notes.length - 1] += ` ${l.trim()}`;
}
notes.splice(6);
const out = { versionCode, versionName: `${versionName}-build${versionCode}`, built: new Date().toISOString(), size,
  apk: `https://github.com/${repo}/releases/download/${tag}/learn-play-og.apk`, notes };
fs.writeFileSync('version.json', JSON.stringify(out, null, 1));
console.log(`version.json: build ${versionCode}`);
