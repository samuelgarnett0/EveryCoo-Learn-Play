// Robot route: the rules and levels, kept apart from the screen so tests/robot.test.mjs can check every
// level is solvable in its slots. A program is a row of commands:
//   U D L R    move one square
//   J          jump: with the next arrow, hop two squares over a rock
//   x2 x3      do the last move again, so it happens 2 or 3 times in all
// Map: S start, F flag, . grass, # tree (blocks), o rock (jump over it), k key, D door (needs the key)
export const LEVELS = [
  { id: 1, name: 'Off you go', map: ['S..F'], tools: ['R'], slots: 5, solution: ['R', 'R', 'R'] },
  { id: 2, name: 'Down and along', map: ['S..', '..F'], tools: ['R', 'D'], slots: 5, solution: ['R', 'R', 'D'] },
  { id: 3, name: 'Zig zag', map: ['S.#', '#..', '##F'], tools: ['U', 'D', 'L', 'R'], slots: 6, solution: ['R', 'D', 'R', 'D'] },
  { id: 4, name: 'Round the tree', map: ['S#F', '.#.', '...'], tools: ['U', 'D', 'L', 'R'], slots: 8, solution: ['D', 'D', 'R', 'R', 'U', 'U'] },
  { id: 5, name: 'Up the hill', map: ['F..', '##.', 'S..'], tools: ['U', 'D', 'L', 'R'], slots: 8, solution: ['R', 'R', 'U', 'U', 'L', 'L'] },
  { id: 6, name: 'Hop!', map: ['S.o.F'], tools: ['R', 'J'], slots: 6, solution: ['R', 'J', 'R', 'R'] },
  { id: 7, name: 'Rocky road', map: ['S.o.o.F'], tools: ['R', 'J'], slots: 8, solution: ['R', 'J', 'R', 'J', 'R', 'R'] },
  { id: 8, name: 'Hop down', map: ['S#.', 'o#.', '.oF'], tools: ['U', 'D', 'L', 'R', 'J'], slots: 6, solution: ['J', 'D', 'J', 'R'] },
  { id: 9, name: 'The key', map: ['S.k', '#D#', 'F..'], tools: ['U', 'D', 'L', 'R'], slots: 8, solution: ['R', 'R', 'L', 'D', 'D', 'L'] },
  { id: 10, name: 'Long way', map: ['S......F'], tools: ['R', 'x2', 'x3'], slots: 5, solution: ['R', 'x3', 'R', 'x3', 'R'] },
  { id: 11, name: 'Big steps', map: ['S...', '###.', '###.', '###F'], tools: ['U', 'D', 'L', 'R', 'x2', 'x3'], slots: 4, solution: ['R', 'x3', 'D', 'x3'] },
  { id: 12, name: 'Big adventure', map: ['S.o.k', '####.', 'F.D..'], tools: ['U', 'D', 'L', 'R', 'J', 'x2', 'x3'], slots: 9, solution: ['R', 'J', 'R', 'R', 'D', 'x2', 'L', 'x3', 'L'] },
];
export const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
export const find = (map, ch) => { for (let y = 0; y < map.length; y++) { const x = map[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };

/** Turn the row of commands into moves: [{ dir, jump, from }] where from is the index of the command shown. */
export function expand(program) {
  const moves = [];
  for (let i = 0; i < program.length; i++) {
    const c = program[i];
    if (DIRS[c]) moves.push({ dir: c, jump: false, from: i });
    else if (c === 'J') { const n = program[i + 1]; if (DIRS[n]) { moves.push({ dir: n, jump: true, from: i }); i++; } }
    else if (c === 'x2' || c === 'x3') { const last = moves[moves.length - 1]; if (last) for (let k = 1; k < Number(c[1]); k++) moves.push({ ...last, from: i }); }
  }
  return moves;
}

/** Run a program. Returns { steps: [{ x, y, from, jump, key, bump }], result: 'win' | 'bump' | 'short' }. */
export function run(level, program) {
  const map = level.map, h = map.length, w = map[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '#' : map[y][x]);
  let [x, y] = find(map, 'S'), key = false;
  const steps = [];
  for (const m of expand(program)) {
    const [dx, dy] = DIRS[m.dir], n = m.jump ? 2 : 1;
    const nx = x + dx * n, ny = y + dy * n, mid = at(x + dx, y + dy), land = at(nx, ny);
    const blocked = land === '#' || land === 'o' || (land === 'D' && !key) || (m.jump && (mid === '#' || mid === 'D'));
    if (blocked) { steps.push({ x, y, from: m.from, jump: m.jump, bump: [dx, dy] }); return { steps, result: 'bump' }; }
    x = nx; y = ny;
    const gotKey = land === 'k' && !key; if (gotKey) key = true;
    steps.push({ x, y, from: m.from, jump: m.jump, key: gotKey });
    if (land === 'F') return { steps, result: 'win' };
  }
  return { steps, result: 'short' };
}
