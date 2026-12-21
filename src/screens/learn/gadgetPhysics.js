// Gadget workshop's world: levels, parts and the physics, kept apart from the screen so it can be tested
// without a browser (tests/gadgets.test.mjs checks every level can be solved).
export const W = 1200, H = 600, R = 34, SNAP = 30, BALL = 26;
const g = (x, y, w, h, angle = 0) => ({ x, y, w, h, angle });
export const LEVELS = [
  { id: 1, name: 'Roll it', build: { x: 60, y: 300, w: 360, h: 230 }, goal: { x: 960, y: 420, w: 200, h: 110 }, ball: [470, 500], ground: [g(600, 560, 1300, 60)] },
  { id: 2, name: 'Bumpy', build: { x: 60, y: 300, w: 360, h: 230 }, goal: { x: 980, y: 420, w: 190, h: 110 }, ball: [470, 500], ground: [g(600, 560, 1300, 60), g(680, 530, 120, 30, 0)] },
  { id: 3, name: 'Up the hill', build: { x: 50, y: 300, w: 330, h: 230 }, goal: { x: 990, y: 300, w: 180, h: 110 }, ball: [430, 500], ground: [g(260, 560, 600, 60), g(700, 480, 520, 60, -0.3), g(1060, 440, 320, 60)] },
  { id: 4, name: 'Over the dip', build: { x: 50, y: 290, w: 360, h: 230 }, goal: { x: 960, y: 410, w: 200, h: 110 }, ball: [460, 500], ground: [g(270, 560, 560, 60), g(1000, 560, 480, 60), g(655, 567, 210, 30)] },
  { id: 5, name: 'Down and up', build: { x: 50, y: 160, w: 340, h: 220 }, goal: { x: 950, y: 310, w: 230, h: 160 }, ball: [740, 500], ground: [g(220, 420, 440, 40), g(520, 505, 300, 40, 0.3), g(760, 550, 300, 40), g(1000, 505, 300, 40, -0.3), g(1130, 460, 200, 40)] },
  { id: 6, name: 'Play', build: { x: 40, y: 140, w: 1120, h: 390 }, goal: null, ball: [600, 470], ground: [g(600, 560, 1300, 60), g(900, 520, 200, 30, -0.25)] },
];
export const inBox = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
export const SPIN = 0.16;

/** The ready-made car: two driving wheels, a chassis, and a rigid bumper plate in front of the front wheel
 *  that reaches nearly to the ground, so the car pushes the ball instead of driving up over it. */
export function starterCar(level) {
  const b = level.build, y = b.y + b.h - R - 6, x1 = b.x + 70, x2 = x1 + 150;
  const tx = x2 + R + 10, top = y - 34, low = y + R - 16;      // bumper: top and bottom corners
  return {
    wheels: [{ type: 'cw', x: x1, y }, { type: 'cw', x: x2, y }],
    sticks: [
      { ax: x1, ay: y, bx: x2, by: y },          // chassis
      { ax: x1, ay: y, bx: tx, by: top },        // roof brace (triangle: rigid)
      { ax: x2, ay: y, bx: tx, by: top },
      { ax: tx, ay: top, bx: tx, by: low },      // the bumper plate
      { ax: x2, ay: y, bx: tx, by: low },        // brace (triangle: rigid)
    ],
  };
}

/** Build the physics world for a machine. M is matter-js. */
export function makeWorld(M, level, wheels, sticks) {
  const { Engine, Bodies, Body, Composite, Constraint, Events } = M;
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8, constraintIterations: 6 });
  const group = Body.nextGroup(true);
  const ground = level.ground.map((q) => Bodies.rectangle(q.x, q.y, q.w, q.h, { isStatic: true, angle: q.angle, friction: 1 }));
  // invisible walls: left, right, top, and a floor below the gaps, so nothing leaves the screen
  const walls = [Bodies.rectangle(-40, H / 2, 80, H * 3, { isStatic: true }), Bodies.rectangle(W + 40, H / 2, 80, H * 3, { isStatic: true }),
    Bodies.rectangle(W / 2, -40, W * 2, 80, { isStatic: true }), Bodies.rectangle(W / 2, H + 40, W * 2, 80, { isStatic: true, friction: 1 })];
  // low grip on the ball: a spinning wheel pushes it rather than climbing it
  const ball = Bodies.circle(level.ball[0], level.ball[1], BALL, { friction: 0.05, frictionStatic: 0.1, restitution: 0.2, density: 0.0015 });
  const wb = wheels.map((w) => Object.assign(Bodies.circle(w.x, w.y, R, { friction: 1, density: 0.002, collisionFilter: { group } }), { kind: w.type }));
  const key = (x, y) => `${Math.round(x)},${Math.round(y)}`;
  const at = new Map(); wb.forEach((b, i) => at.set(key(wheels[i].x, wheels[i].y), { body: b, local: { x: 0, y: 0 } }));
  const cons = [];
  const sb = sticks.map((s) => {
    const cx = (s.ax + s.bx) / 2, cy = (s.ay + s.by) / 2, len = Math.hypot(s.bx - s.ax, s.by - s.ay), ang = Math.atan2(s.by - s.ay, s.bx - s.ax);
    const body = Bodies.rectangle(cx, cy, len, 10, { angle: ang, density: 0.001, friction: 0.1, collisionFilter: { group } });
    for (const [ex, ey, sign] of [[s.ax, s.ay, -1], [s.bx, s.by, 1]]) {
      const local = { x: Math.cos(ang) * sign * len / 2, y: Math.sin(ang) * sign * len / 2 };
      const k = key(ex, ey), other = at.get(k);
      if (other) cons.push(Constraint.create({ bodyA: body, pointA: local, bodyB: other.body, pointB: other.local, length: 0, stiffness: 1 }));
      else at.set(k, { body, local });
    }
    return body;
  });
  Composite.add(engine.world, [...ground, ...walls, ball, ...wb, ...sb, ...cons]);
  Events.on(engine, 'beforeUpdate', () => { wb.forEach((b) => { if (b.kind !== 'free') Body.setAngularVelocity(b, b.kind === 'cw' ? SPIN : -SPIN); }); });
  return { engine, ground, ball, wb, sb };
}

/** Run a machine without drawing it: did the ball get home (stay in the goal for 0.6s) within `seconds`? */
export function simulate(M, level, wheels, sticks, seconds = 25) {
  const w = makeWorld(M, level, wheels, sticks);
  let inGoal = 0;
  for (let t = 0; t < seconds * 1000; t += 1000 / 60) {
    M.Engine.update(w.engine, 1000 / 60);
    if (level.goal && inBox(level.goal, w.ball.position.x, w.ball.position.y)) { inGoal += 1000 / 60; if (inGoal > 600) return { home: true, t: t / 1000 }; } else inGoal = 0;
  }
  return { home: false, ball: w.ball.position };
}
