// Every Gadget workshop level can be solved with the ready-made car, and nothing can leave the screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import M from 'matter-js';
import { LEVELS, starterCar, simulate, makeWorld, W, H, R } from '../src/screens/learn/gadgetPhysics.js';

for (const L of LEVELS.filter((l) => l.goal)) {
  test(`level ${L.id} "${L.name}" is solved by the ready-made car`, () => {
    const car = starterCar(L);
    const r = simulate(M, L, car.wheels, car.sticks, 15);
    assert.ok(r.home, `ball ended at ${JSON.stringify(r.ball)}`);
  });
}

test('the ready-made car pushes the ball on level 1 instead of driving over it', () => {
  const L = LEVELS[0], car = starterCar(L), w = makeWorld(M, L, car.wheels, car.sticks);
  for (let i = 0; i < 60 * 2.5; i++) {
    M.Engine.update(w.engine, 1000 / 60);
    const front = Math.max(...w.wb.map((b) => b.position.x));
    assert.ok(w.ball.position.x > front, `the car passed the ball at ${i / 60}s`);
  }
});

test('invisible walls keep a machine on the screen', () => {
  const L = LEVELS.find((l) => l.id === 6);
  const y = L.build.y + L.build.h - R - 6, x = L.build.x + L.build.w - 120;
  // a fast car driving right, for a long time
  const w = makeWorld(M, L, [{ type: 'cw', x, y }, { type: 'cw', x: x + 100, y }], [{ ax: x, ay: y, bx: x + 100, by: y }]);
  for (let i = 0; i < 60 * 20; i++) M.Engine.update(w.engine, 1000 / 60);
  for (const b of [...w.wb, w.ball]) {
    assert.ok(b.position.x > 0 && b.position.x < W, `x ${b.position.x}`);
    assert.ok(b.position.y > 0 && b.position.y < H, `y ${b.position.y}`);
  }
});
