import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, run } from '../src/screens/learn/robotLogic.js';

test('every robot level is solvable with its own tools, inside its slots', () => {
  for (const l of LEVELS) {
    assert.ok(l.solution.length <= l.slots, `level ${l.id} solution too long`);
    assert.ok(l.solution.every((c) => l.tools.includes(c)), `level ${l.id} uses a tool it doesn't offer`);
    assert.equal(run(l, l.solution).result, 'win', `level ${l.id} not solved`);
  }
});
test('robot bumps into trees, rocks and locked doors', () => {
  assert.equal(run(LEVELS[5], ['R', 'R']).result, 'bump');          // walks into the rock
  assert.equal(run(LEVELS[8], ['R', 'D']).result, 'bump');          // locked door, no key yet
  assert.equal(run(LEVELS[0], ['R']).result, 'short');
});
