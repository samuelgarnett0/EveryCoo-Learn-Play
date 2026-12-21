import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// coins.js needs the store (localStorage); give it a tiny stand-in
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const store = await import('../src/lib/store.js');
const coins = await import('../src/lib/coins.js');

test('earning, the daily cap, buying and unlimited testing coins', () => {
  store.setState({ children: [{ id: 'a', name: 'Ava' }], childId: 'a' });
  for (let i = 0; i < 200; i++) coins.earn('answer');
  assert.equal(coins.coinsOf(), coins.DAILY_CAP, 'capped for the day');
  coins.give('a', 20);
  assert.equal(coins.coinsOf(), coins.DAILY_CAP + 20, 'grown-up coins are on top of the cap');
  assert.equal(coins.buy('coo:hat:crown', 30), true);
  assert.equal(coins.coinsOf(), coins.DAILY_CAP - 10);
  assert.ok(coins.owns('coo:hat:crown'));
  assert.equal(coins.buy('x', 1000), false, 'not enough coins');
  store.updateSettings({ devUnlimited: true });
  assert.equal(coins.buy('x', 1000), true);
  assert.ok(coins.owns('x'));
  store.updateSettings({ devUnlimited: false });
  assert.ok(!coins.owns('x'), 'testing unlocks are not kept');
  assert.equal(coins.coinsOf(), coins.DAILY_CAP - 10, 'unlimited spends nothing');
});
test('later levels cost coins, early ones are free', () => {
  assert.equal(coins.levelPrice('robot', 0), 0);
  assert.ok(coins.levelPrice('robot', 11) > coins.levelPrice('robot', 8));
  assert.equal(coins.levelPrice('look', 5), 0);
});
test('provider only accepts coin rewards, with limits', () => {
  const java = readFileSync(new URL('../android/app/src/main/java/app/everycoo/learnplay/PlayLogProvider.java', import.meta.url), 'utf8');
  assert.ok(java.includes('matcher.match(uri) != COINS') && java.includes('CONFLICT_IGNORE') && java.includes('MAX_GRANT = 500'));
  assert.ok(java.includes('public int delete') && java.includes('read only'));
});
