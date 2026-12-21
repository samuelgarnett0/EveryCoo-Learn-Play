// The word engine shared by Silly words and Coo needs help!: things, and describing or doing words that
// change how a thing looks and moves. Tags say what a thing can do (help solve a problem).
// Each word works on one "layer" (size, move, turn, wiggle, look), so several words can stack.
export const THINGS = [
  { id: 'tiger', icon: '🐯', word: 'tiger', tags: ['animal', 'strong'] },
  { id: 'dog', icon: '🐶', word: 'dog', tags: ['animal'] },
  { id: 'cat', icon: '🐱', word: 'cat', tags: ['animal'] },
  { id: 'elephant', icon: '🐘', word: 'elephant', tags: ['animal', 'strong', 'water'] },
  { id: 'giraffe', icon: '🦒', word: 'giraffe', tags: ['animal', 'tall'] },
  { id: 'pig', icon: '🐷', word: 'pig', tags: ['animal'] },
  { id: 'frog', icon: '🐸', word: 'frog', tags: ['animal'] },
  { id: 'fish', icon: '🐟', word: 'fish', tags: ['animal'] },
  { id: 'bird', icon: '🐦', word: 'bird', tags: ['animal', 'flies'] },
  { id: 'duck', icon: '🦆', word: 'duck', tags: ['animal', 'swims'] },
  { id: 'snail', icon: '🐌', word: 'snail', tags: ['animal'] },
  { id: 'bear', icon: '🐻', word: 'bear', tags: ['animal', 'strong'] },
  { id: 'dragon', icon: '🐉', word: 'dragon', tags: ['animal', 'flies', 'light'] },
  { id: 'robot', icon: '🤖', word: 'robot', tags: ['strong'] },
  { id: 'car', icon: '🚗', word: 'car', tags: [] },
  { id: 'tractor', icon: '🚜', word: 'tractor', tags: ['strong'] },
  { id: 'fireengine', icon: '🚒', word: 'fire engine', tags: ['water'] },
  { id: 'helicopter', icon: '🚁', word: 'helicopter', tags: ['flies'] },
  { id: 'rocket', icon: '🚀', word: 'rocket', tags: ['flies'] },
  { id: 'boat', icon: '⛵', word: 'boat', tags: ['swims'] },
  { id: 'ladder', icon: '🪜', word: 'ladder', tags: ['tall'] },
  { id: 'umbrella', icon: '☂️', word: 'umbrella', tags: ['shelter'] },
  { id: 'house', icon: '🏠', word: 'house', tags: ['shelter'] },
  { id: 'tent', icon: '⛺', word: 'tent', tags: ['shelter'] },
  { id: 'torch', icon: '🔦', word: 'torch', tags: ['light'] },
  { id: 'candle', icon: '🕯️', word: 'candle', tags: ['light'] },
  { id: 'sun', icon: '☀️', word: 'sun', tags: ['light'] },
  { id: 'bucket', icon: '🪣', word: 'bucket of water', tags: ['water'] },
  { id: 'cloud', icon: '🌧️', word: 'rain cloud', tags: ['water'] },
  { id: 'snowman', icon: '⛄', word: 'snowman', tags: ['cold'] },
  { id: 'ice', icon: '🧊', word: 'ice', tags: ['cold'] },
  { id: 'bread', icon: '🍞', word: 'bread', tags: ['food'] },
  { id: 'cake', icon: '🎂', word: 'cake', tags: ['food'] },
  { id: 'banana', icon: '🍌', word: 'banana', tags: ['food'] },
  { id: 'ball', icon: '⚽', word: 'ball', tags: ['toy'] },
  { id: 'teddy', icon: '🧸', word: 'teddy', tags: ['toy', 'friend'] },
];

export const WORDS = [
  { id: 'big', icon: '🔼', word: 'big', layer: 'size', cls: 'w-big' },
  { id: 'giant', icon: '⛰️', word: 'giant', layer: 'size', cls: 'w-giant', tags: ['tall', 'strong'] },
  { id: 'tiny', icon: '🔽', word: 'tiny', layer: 'size', cls: 'w-tiny' },
  { id: 'flying', icon: '🪽', word: 'flying', layer: 'move', cls: 'w-flying', tags: ['flies'], extra: '🪽' },
  { id: 'jumping', icon: '🦘', word: 'jumping', layer: 'move', cls: 'w-jumping' },
  { id: 'fast', icon: '💨', word: 'fast', layer: 'move', cls: 'w-fast', extra: '💨' },
  { id: 'swimming', icon: '🌊', word: 'swimming', layer: 'move', cls: 'w-swimming', tags: ['swims'], extra: '🌊' },
  { id: 'lazy', icon: '🛋️', word: 'lazy', layer: 'turn', cls: 'w-lazy', slow: true, extra: '💤' },
  { id: 'spinning', icon: '🌀', word: 'spinning', layer: 'turn', cls: 'w-spinning' },
  { id: 'upside', icon: '🙃', word: 'upside-down', layer: 'turn', cls: 'w-upside' },
  { id: 'dancing', icon: '💃', word: 'dancing', layer: 'wiggle', cls: 'w-dancing', extra: '🎵' },
  { id: 'happy', icon: '😊', word: 'happy', layer: 'wiggle', cls: 'w-happy', extra: '✨' },
  { id: 'sad', icon: '😢', word: 'sad', layer: 'wiggle', cls: 'w-sad', extra: '💧' },
  { id: 'grumpy', icon: '😤', word: 'grumpy', layer: 'wiggle', cls: 'w-grumpy', extra: '💢' },
  { id: 'sleepy', icon: '😴', word: 'sleepy', layer: 'wiggle', cls: 'w-sleepy', slow: true, extra: '💤' },
  { id: 'hungry', icon: '😋', word: 'hungry', layer: 'wiggle', cls: 'w-hungry', extra: '🍕' },
  { id: 'noisy', icon: '📣', word: 'noisy', layer: 'wiggle', cls: 'w-noisy', extra: '🎺' },
  { id: 'rainbow', icon: '🌈', word: 'rainbow', layer: 'look', cls: 'w-rainbow' },
  { id: 'glowing', icon: '💡', word: 'glowing', layer: 'look', cls: 'w-glowing', tags: ['light'] },
  { id: 'frozen', icon: '❄️', word: 'frozen', layer: 'look', cls: 'w-frozen', tags: ['cold'], extra: '❄️' },
  { id: 'ghostly', icon: '👻', word: 'see-through', layer: 'look', cls: 'w-ghost' },
  { id: 'rainy', icon: '🌧️', word: 'rainy', layer: 'look', cls: '', tags: ['water'], extra: '🌧️' },
  { id: 'strong', icon: '💪', word: 'strong', layer: 'look', cls: '', tags: ['strong'], extra: '💪' },
];
const LAYERS = ['size', 'move', 'turn', 'wiggle', 'look'];

/** "a lazy, hungry tiger" */
export function phrase(thing, words) {
  const ws = words.map((w) => w.word);
  const desc = ws.length > 1 ? `${ws.slice(0, -1).join(', ')} and ${ws[ws.length - 1]}` : ws[0] || '';
  const all = `${desc} ${thing.word}`.trim();
  return `${/^[aeiou]/.test(all) ? 'an' : 'a'} ${all}`;
}
export const tagsOf = (thing, words) => new Set([...thing.tags, ...words.flatMap((w) => w.tags || [])]);
/** Classes per layer, outermost first; when two words share a layer the later one wins it. */
export function layers(words) {
  const by = {};
  for (const w of words) if (w.cls) by[w.layer] = (by[w.layer] ? `${by[w.layer]} ` : '') + w.cls;
  return LAYERS.map((l) => by[l] || '');
}

/** Coo needs help! problems: the scene, what's wanted, and the hint after two tries. */
export const PROBLEMS = [
  { id: 'kite', icon: '🪁', ask: 'Coo\'s kite is stuck up the tree! What could get it down?', needs: ['tall', 'flies'], hint: 'Something tall, or something that flies', scene: [['🌳', 70, 58, 9], ['🪁', 72, 22, 3.5]], done: 'kite-down', thanks: 'The kite is down! Thank you!' },
  { id: 'dark', icon: '🌙', ask: 'It\'s too dark for Coo to see! What could help?', needs: ['light'], hint: 'Something that makes light', scene: [['🌙', 80, 15, 4]], dark: true, done: 'lit', thanks: 'Now Coo can see!' },
  { id: 'fire', icon: '🔥', ask: 'Oh no, the bonfire is too big! What could put it out?', needs: ['water'], hint: 'Something with water', scene: [['🔥', 68, 62, 7]], done: 'out', thanks: 'Phew! The fire is out!' },
  { id: 'rain', icon: '🌧️', ask: 'It\'s raining on Coo! What could keep him dry?', needs: ['shelter'], hint: 'Something to hide under', scene: [['🌧️', 30, 18, 6], ['🌧️', 60, 14, 6]], rain: true, done: 'dry', thanks: 'Nice and dry! Thank you!' },
  { id: 'river', icon: '🏞️', ask: 'Coo wants to cross the river. What could help?', needs: ['swims', 'flies'], hint: 'Something that floats or flies', scene: [], river: true, done: 'across', thanks: 'Across the river! Hooray!' },
  { id: 'hot', icon: '🥵', ask: 'It\'s so hot, Coo\'s ice lolly is melting! What could cool it down?', needs: ['cold'], hint: 'Something cold', scene: [['☀️', 78, 16, 7], ['🍭', 64, 64, 4]], done: 'cool', thanks: 'Lovely and cold!' },
  { id: 'duck', icon: '🦆', ask: 'The duck is hungry! What could it eat?', needs: ['food'], hint: 'Something to eat', scene: [['🦆', 70, 66, 6]], done: 'fed', thanks: 'Yum! The duck is happy!' },
  { id: 'rock', icon: '🪨', ask: 'A big rock is in Coo\'s way! What could move it?', needs: ['strong'], hint: 'Something strong', scene: [['🪨', 66, 64, 9]], done: 'moved', thanks: 'The rock is moved! Thank you!' },
  { id: 'lonely', icon: '💛', ask: 'Coo is lonely. Who could play with him?', needs: ['animal', 'friend', 'toy'], hint: 'A friend or a toy', scene: [], done: 'friends', thanks: 'Best friends!' },
];
