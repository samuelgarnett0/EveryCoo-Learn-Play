// Coo's outfits ("Coo" in Dress up): placeholders drawn with emoji until the art arrives. Each item is
// drawn with <Art name={`coo-${slot}-${id}`}>, so a drawn picture in public/art swaps in by itself.
// Positions are in % of Coo's picture box (frames are 430 × 335; his head top is about 40% across, 15% down,
// his eyes about 30% down, his feet on the ground at about 94%). [id, label, emoji, price]
export const COO_PARTS = {
  colour: [['normal', 'Coo blue', '', 0], ['sunny', 'Sunny', 'hue-rotate(160deg) saturate(1.2)', 5], ['minty', 'Minty', 'hue-rotate(250deg)', 5],
    ['berry', 'Berry', 'hue-rotate(90deg) saturate(1.3)', 8], ['lilac', 'Lilac', 'hue-rotate(40deg)', 8], ['silver', 'Silver', 'grayscale(.9) brightness(1.05)', 12], ['rainbow', 'Rainbow', 'rainbow', 30]],
  hat: [['none', 'No hat', '', 0], ['cap', 'Cap', '🧢', 5], ['bow', 'Bow', '🎀', 5], ['flower', 'Flower', '🌼', 5], ['tophat', 'Top hat', '🎩', 12], ['grad', 'Clever hat', '🎓', 15], ['helmet', 'Helmet', '⛑️', 12], ['crown', 'Crown', '👑', 30]],
  face: [['none', 'Nothing', '', 0], ['glasses', 'Glasses', '👓', 8], ['shades', 'Sunglasses', '🕶️', 12], ['goggles', 'Goggles', '🥽', 15]],
  neck: [['none', 'His scarf', '', 0], ['medal', 'Medal', '🏅', 10], ['beads', 'Beads', '📿', 8], ['tie', 'Tie', '👔', 12], ['lei', 'Flowers', '💐', 10]],
  feet: [['none', 'Bare feet', '', 0], ['trainers', 'Trainers', '👟', 8], ['wellies', 'Wellies', '👢', 10], ['boots', 'Boots', '🥾', 10], ['ballet', 'Dancing shoes', '🩰', 12], ['skates', 'Skates', '⛸️', 20]],
  friend: [['none', 'No friend', '', 0], ['chick', 'Chick', '🐣', 10], ['ladybird', 'Ladybird', '🐞', 10], ['hedgehog', 'Hedgehog', '🦔', 15], ['cat', 'Kitten', '🐱', 15], ['dog', 'Puppy', '🐶', 15], ['turtle', 'Turtle', '🐢', 20]],
};
export const COO_SLOTS = [['colour', '🎨'], ['hat', '🎩'], ['face', '👓'], ['neck', '🏅'], ['feet', '👟'], ['friend', '🐣']];
export const part = (slot, id) => COO_PARTS[slot].find((p) => p[0] === id) || COO_PARTS[slot][0];
