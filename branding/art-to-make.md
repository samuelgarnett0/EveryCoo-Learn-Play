# Everything to make in Gemini (nanobanana)

The complete list of pictures for Learn & Play, apart from Coo's videos. There are five briefs. Each is
a box you paste into a **new** Gemini chat. Then type **next** for each part and **redo** to retry one.
**Attach `branding/coo-standing-hires.png` to the first message of every brief**, so everything is drawn
in Coo's style. Send me the sheets as they come: I cut them up, remove the grey background, name each picture and put it
in the app. Anything not made yet keeps its emoji, so the order doesn't matter and nothing breaks.

| Brief | What | Sheets | Status | Where |
|---|---|---|---|---|
| A | Picture cards (animals, food, home…) and the day and night backgrounds | 18 sheets + 2 backgrounds | **All in** except redos of Part 7 (vehicles: simpler, toy-like) and Part 9 (body parts, in Coo's style) | `branding/learn-art-gemini.md` |
| B | Home screen, game buttons, tools and Dress up icons | 6 | **All in** | below |
| C | Game pieces: robot, sledge, races, Gadget workshop, Coo needs help, Silly words, Find Coo, Spot them all | 18 (+2 optional) | **In**, except Part 20 (Gadget workshop) | below |
| D | Coo's wardrobe and friends | 3 | to do (the app already pins them to him) | below; **attach a picture of Coo** |
| E | Scenes behind the games | 18 | to do | below |
| F | Reworks: toy vehicles, body parts, a slice of bread, people for Find Coo | 3 | to do | below |
| G | Colouring pages (line art the app fills and animates) | 12 pictures | to do | below |

About **64 sheets** in all (66 with the two optional ones). Start with B, D, then C1 to C4, because they show on the most screens.

## Moving things: frames or parts?

Nothing is made as a flipbook of AI frames. AI images don't match from one frame to the next, and that is
what makes animation look janky. The app moves things itself, at 60 frames a second:

- **Moving parts are drawn separately.** The app turns, bobs, squashes and swings each part.
  - Race cars: the body with no wheels, plus one wheel, so the wheels really spin.
  - Helicopter: the body and the rotor.
  - Rocket: the body and the flame.
  - Coo on the sledge: the sledge and Coo, so Coo can lean back and bounce.
  - Gadget workshop: the motor wheel.
  - Coin: a single coin, which the app flips round.
- **Extra frames are asked for only where the shape itself has to change.** These are a few still poses,
  not in-betweens, and the app cross-fades and springs between them:
  - Robot (C1): 5 poses (front, side, back, hooray, dizzy), so it faces the way it walks.
  - Trophy cabinet (B1): doors shut and doors open.
  - Bonfire (C6): 2 flame shapes, cross-faded for a flicker.
  - Ice lolly (C6): whole, melting and a puddle.
  - Coo on the sledge (C3): 3 poses (sitting, "wheee!" with wings up, tumbled over).
  - Silly words animals (C8–C9, optional): eyes shut for sleepy and lazy, mouth open for hungry and noisy.
- **Code drawing stays code.**
  - The colouring pictures: the app needs exact shapes to fill.
  - The trophies: they come in every colour and shape mix.
  - The Me picture in Dress up: its layers line up perfectly as vector drawings.
  - Robot path tiles, arrows and the sledge's drawn lines.

## Dressing Coo: separate Coos, or tracked accessories?

**Tracked accessories.** Drawing a separate Coo for every outfit can't work:
- Coo has about 30 poses and clips. Six hats times four glasses times five shoes, and so on, times 30 poses,
  is thousands of pictures.
- Gemini would never draw them all the same.

What works is to draw each accessory **once**, front on, at Coo's scale (Brief D). The app then pins it to
him. For every pose, and every frame of every clip, I record where the top of his head, his eyes, his neck
and each foot are, and the angle of his head. A script finds these by itself from his outline, his orange
beak and feet, and his eyes. A hat then moves, tilts and squashes with him, including when he hops, waves
and walks. Shoes follow each foot.

**This is built.** `scripts/coo-anchors.py` finds his head top, eyes, neck and feet, and his head's tilt, in
all 112 poses and every frame of his clips (from his outline, beak, scarf and feet). The app pins each piece
to them, frame by frame while a clip plays. Rerun the script whenever a new pose or clip is added.

Limits:
- If a wing covers his face in a pose, the glasses hide for that moment.
- Colours: today the whole of Coo is tinted. Tinting only his scarf or only his wings is possible without
  new art: his scarf is the only red-orange area, so the app can find it and tint just that.

---

## Brief B: home screen, game buttons and tools (6 sheets)

Names (for me): B1 `cat-learn` `cat-play` `cat-dress` `trophy-cabinet` `trophy-cabinet-open` `coin` `ui-lock`
`ui-pin` `ui-guest`; B2 to B4 `game-<id>`; B5 `ui-*`; B6 `slot-*`.

```
You are drawing the buttons and icons for a calm learning-and-play app for babies and toddlers (6 months to 5 years) in a UK parenting app. A parent and child play together on a phone or tablet held sideways. This is a multi-part job: the full brief and every part are below.

HOW WE WORK
- Make PART 1 only now. Each time I type "next", make the next part, in order. Never skip, merge or reorder parts.
- Start every reply with "Part N of 6: <name>". After the image, list the pictures in the order you drew them.
- If I type "redo", make the same part again and fix whatever went wrong.
- Keep exactly the same style, outline thickness, colours and lighting in every part, so everything looks like one set.

ART STYLE
- MATCH THE ATTACHED PICTURE OF COO (the app's mascot) EXACTLY in style: the same bold, even, dark brown outline, FLAT colours with at most one soft shade per area, no airbrushed gradients, no realistic texture or anatomy, simple dot eyes with one white highlight, flat round pink cheeks. Everything should look like it was drawn by the same artist on the same day as Coo.
- Fun, chunky, rounded cartoon in cheerful but slightly soft, muted colours (sage, sky blue, peach, butter yellow, dusty pink, lilac), like a modern toddler picture book or sticker book. Not neon, not realistic, not glossy 3D, not emoji-like, not line art.
- Bold, soft, dark brown-grey outlines (not pure black), even thickness. Simple big shapes, very little detail, readable at thumbnail size by a 2-year-old.
- Every picture is a DIE-CUT STICKER: the object with a thick, clean, even WHITE border all round. No drop shadows, no ground.
- Each icon is ONE clear object (or a tiny group that reads as one), centred, front on or a gentle three-quarter view.
- Nothing scary, sharp or dangerous-looking. Diverse, inclusive people where people appear.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells. One picture per cell, centred, filling about 75% of its cell, with clear space between cells. Pictures never touch or overlap.
- Order: left to right, top row first, exactly as listed.
- The background behind the stickers is ONE flat, solid mid grey #9E9E9E. No gradient, texture, grid lines or shadows.
- ABSOLUTELY NO text, letters, numbers, labels or watermarks, except where a part asks for them on an object.

PARTS
Part 1, Home screen: (1) a stack of three chunky wooden alphabet blocks with A, B, C on them and an open picture book leaning on them (Learn), (2) a paint palette with blobs of paint, a brush and a little red toy car in front (Play), (3) a small wooden clothes hanger with a tiny bobble hat and a pair of round glasses hanging on it (Dress up), (4) a small, chunky wooden display cabinet with two glass doors SHUT and a gold trophy cup visible through the glass, front on, (5) the SAME cabinet, identical size, shape and position, with both glass doors swung OPEN, (6) a single fat gold coin, front on, with a little bird stamped on it, (7) a friendly chunky padlock, (8) a round drawing pin, (9) a smiling star with a question mark on its tummy (a "guest" player)
Part 2, Game buttons 1: (1) a fan of three big picture cards (Look and say), (2) a little stack of instant photos (My people and things), (3) three music notes dancing (Rhymes), (4) a magnifying glass over a paw print (Find it), (5) a cow's head with sound waves coming from its mouth (Who says that?), (6) a happy face and a sad face, two round faces side by side (Feelings), (7) an abacus with chunky beads (Counting), (8) two matching cards, one face down with a star pattern and one face up showing a heart (Matching pairs), (9) a set of round chunky crayons fanned out with a triangle and circle block (Colours and shapes)
Part 3, Game buttons 2: (1) a big elephant and a tiny mouse on a see-saw (Opposites), (2) three footprints stepping forward in a row (What comes next?), (3) an apple with a big letter A block beside it (Letters and sounds), (4) a fat crayon scribbling a curly line (Colouring), (5) a toy racing car on a curvy hand-drawn road (Build and race), (6) a pencil following a dotted star shape (Trace it), (7) a contraption of two wheels joined by a plank with a ball on top (Gadget workshop), (8) a magnifying glass with a little blue-grey bird peeking out of the lens (Find Coo), (9) a pair of big friendly cartoon eyes looking left, with a tiny star (Spot them all)
Part 4, Game buttons 3: (1) a tiger wearing a tiny party hat, laughing (Silly words), (2) a magic wand with sparkles and a little light bulb (Coo needs help!), (3) a friendly round robot with arrow buttons on its tummy (Robot route), (4) a wooden sledge flying off a snowy bump with motion lines (Sledge ride), (5) an open storybook with a crescent moon and stars rising from its pages (Stories), (6) a big chunky plus sign (More games), (7) an open sticker book with puffy stickers on its pages (Sticker book), (8) a little cloth bag of gold coins, (9) a padlock with a gold coin on it (a level that costs coins)

Part 5, Tools: (1) a big round play button (sideways triangle) on a soft green disc, (2) a big tick on a soft green disc, (3) a big cross on a soft red disc, (4) a chunky back arrow pointing left on a cream disc, (5) a glowing light bulb (hint), (6) a speaker with sound waves (say it again), (7) a paint bucket tipping paint (fill), (8) a fat pencil (draw), (9) a pink eraser (rub out)
Part 6, Dress up choices: (1) an open hand (skin colour), (2) a curly hairdo, just the hair (hair), (3) a pair of big friendly eyes (eyes), (4) a big smile (mouth), (5) a little T-shirt (clothes), (6) a bobble hat (hats), (7) three sparkles (extras), (8) a framed picture of a hill and sun (background), (9) a paint palette with a brush (colours)

Begin with Part 1 now.
```

## Brief C: game pieces (17 sheets, plus 2 optional)

Names: C1 and C2 `robot-*`; C3 `sledge-*`; C4 `race-*`; C5 and C6 `help-*`; C7 to C9 `thing-<id>`;
C10 to C12 `word-<id>`; C13 `decoy-*`; C14 to C19 `seek-<theme>-*`. They replace the emoji named in
src/screens/learn/.

```
You are drawing game pieces for a calm learning-and-play app for children aged 1 to 5 in a UK parenting app, played on a phone or tablet held sideways. This is a multi-part job: the full brief and every part are below.

HOW WE WORK
- Make PART 1 only now. Each time I type "next", make the next part, in order. Never skip, merge or reorder parts.
- Start every reply with "Part N of 21: <name>". After the image, list the pictures in the order you drew them.
- If I type "redo", make the same part again and fix whatever went wrong.
- Keep exactly the same style in every part so everything looks like one set.

ART STYLE
- MATCH THE ATTACHED PICTURE OF COO (the app's mascot) EXACTLY in style: the same bold, even, dark brown outline, FLAT colours with at most one soft shade per area, no airbrushed gradients, no realistic texture or anatomy, simple dot eyes with one white highlight, flat round pink cheeks. Everything should look like it was drawn by the same artist on the same day as Coo.
- Fun, chunky, rounded cartoon in cheerful but slightly soft, muted colours, like a modern toddler picture book or sticker book. Not neon, not realistic, not glossy 3D, not emoji-like.
- Bold, soft, dark brown-grey outlines of even thickness. Simple big shapes, little detail: many of these are shown small.
- Every picture is a DIE-CUT STICKER with a thick, clean, even WHITE border all round. No drop shadows, no ground, no scenery.
- Animals and the robot have friendly, happy faces with big eyes. Objects and vehicles have NO faces.
- British versions where it matters (red double-decker bus, UK post box, UK police car, black cab).
- Diverse, inclusive people. Nothing scary, sharp or dangerous-looking.

POSES AND PARTS (important)
- When a part asks for the SAME character in several poses, draw it at exactly the same size, proportions, colours and level of detail in every cell, as if from one model sheet. Only the pose changes.
- When a part asks for an object WITHOUT a piece (for example a car with no wheels), leave that piece out completely and leave the space where it goes empty. Draw the missing piece on its own where listed.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells (or 3 across x 2 down when a part has 6). One picture per cell, centred, filling about 75% of its cell, with clear space between cells. Nothing touches or overlaps.
- Order: left to right, top row first, exactly as listed.
- Background: ONE flat, solid mid grey #9E9E9E. No gradient, texture, grid lines or shadows.
- ABSOLUTELY NO text, letters, numbers, labels or watermarks, except where a part asks for them.

PARTS
Part 1, Robot (one character, model sheet): a small, round, friendly robot, pale blue-grey with a peach panel, stubby arms, two big round eyes on a screen face, a little antenna with a ball on top, and chunky feet. Cells: (1) facing us, (2) walking to the right, side view, (3) facing away (back view), (4) cheering with both arms up and happy eyes, (5) dizzy after a bump, with swirly eyes and little stars over its head, (6) a chunky round tree seen from above at a slight angle, (7) a big grey boulder, (8) a big golden key, (9) a chunky chequered finish flag on a short pole
Part 2 (6 cells), Robot route 2: (1) a little wooden garden gate, SHUT, with a padlock, (2) the SAME gate swung OPEN, (3) a springy jump pad (a round spring under a red pad), (4) a glowing star to collect, (5) a single grass square seen from directly above, (6) a single sandy path square seen from directly above (5 and 6 must tile seamlessly: edges plain, no border on these two only)
Part 3, Sledge ride: (1) a wooden sledge with red runners, side view, facing right, empty, (2) a small blue-grey bird with a cream face, orange beak and feet and a red scarf (Coo) SITTING, side view facing right, as if on a sledge (no sledge drawn), (3) the same bird in the same position with both wings up, beak open, shouting "wheee", (4) the same bird tumbled upside down, dizzy but smiling, (5) a little puff of snow spray, (6) a pencil, (7) a rocket-shaped pencil with a little flame at the back (boost line), (8) a red flag on a pole (finish), (9) a chunky gold star with a sparkle
Part 4, Build and race (the road is seen from above, so the cars are too): (1) a red toy racing car seen from DIRECTLY ABOVE, pointing right, chunky and rounded, (2) the same car in blue, (3) the same car in yellow, (4) a little puff of exhaust smoke, (5) a gold medal on a ribbon, (6) a silver medal on a ribbon, (7) a bronze medal on a ribbon, (8) a start-and-finish arch made of chequered flags, (9) a round traffic light showing green
Part 5, Coo needs help 1: (1) a big round tree with a diamond kite tangled in its branches, (2) the same kite on its own, flying, with a wavy tail, (3) a small bonfire of logs with big orange flames, (4) the SAME bonfire with the flames in a different flickering shape (for animation), (5) the same logs with the fire out, a little wisp of smoke, (6) a grey rain cloud with raindrops, (7) a wide, gentle blue river with grassy banks, drawn as a long band, (8) a big round boulder blocking a path, (9) a chunky table lamp glowing (the dark problem)
Part 6, Coo needs help 2: (1) an ice lolly on a stick, whole, (2) the SAME ice lolly melting and drooping with drips, (3) just a little puddle of melted lolly with the stick lying in it, (4) a hot sun with wavy heat lines (no face), (5) a white duck looking hungry, beak open, (6) a lonely little cushion and a single toy ball (nobody to play with), (7) a wooden bridge plank, (8) a big blue umbrella, open, (9) a slice of bread
Part 7, Silly words things 1: tiger, giraffe, snail, friendly green dragon, the same robot from Part 1 facing us (smaller is fine), a helicopter with NO rotor blades on top, the helicopter's rotor blades on their own seen from the side, a rocket with NO flame, the rocket's flame on its own
Part 8, Silly words things 2: wooden ladder, little house, camping tent, torch (switched on, a beam of light), candle with a flame, beach bucket, snowman, birthday cake with candles, a big round ice cube
Part 9 (OPTIONAL: for "sleepy", "lazy", "hungry" and "noisy"), Silly animals: the tiger, dog, cat, elephant, giraffe, pig, frog, bear and dragon, each with EYES SHUT and a peaceful sleepy smile, same pose as their normal picture
Part 10 (OPTIONAL), Silly animals: the same nine animals with MOUTH WIDE OPEN (munching or shouting), same pose as their normal picture
Part 11, Silly words 1: (1) an up arrow growing bigger (big), (2) a huge mountain (giant), (3) a down arrow getting smaller (tiny), (4) a pair of feathered wings (flying), (5) a kangaroo mid-jump (jumping), (6) a whoosh of speed lines (fast), (7) a curly ocean wave (swimming), (8) a squashy sofa with a pillow (lazy), (9) a swirl (spinning)
Part 12, Silly words 2: (1) a smiling face upside down (upside down), (2) a pair of dancing shoes with music notes (dancing), (3) a happy round face, (4) a sad round face with one tear, (5) a grumpy round face with puffed cheeks, (6) a sleepy round face yawning, (7) a hungry round face licking lips, (8) a megaphone with sound lines (noisy), (9) a rainbow
Part 13 (6 cells), Silly words 3 and birds: (1) a glowing light bulb with rays (glowing), (2) a snowflake (frozen), (3) a friendly smiling ghost (ghostly), (4) a strong flexed arm (strong), (5) a cloud with rain (rainy), (6) a little brown wren
Part 14, Lookalike birds (NOT the bird from Part 3, but small birds a child might mistake for it at a glance): a blue tit, a yellow chick, a small penguin, a green parrot, a white dove, a robin, a sparrow, a little blue bird with NO scarf, a grey pigeon
Part 15, In the park: pine tree, tulip, daisy, picnic basket, squirrel, acorn and an oak leaf together, a smooth pebble, a butterfly, a tennis ball
Part 16, At the beach: beach umbrella, seashell, crab, surfboard, dolphin, seal, palm tree, bucket and spade, coral
Part 17, On the farm and in town: goat, chick, corn on the cob, sheaf of wheat, farmer (diverse, wellies and cap), log pile, little shop with an awning, school building, black cab
Part 18, In town: scooter, UK police car, shopping trolley, cupcake, cup of tea, red UK post box, traffic light, toy balloon bunch, park bench
Part 19, Under the sea and in space: pufferfish, friendly smiling shark, jellyfish, whale, anchor, treasure gem, flying saucer, planet with rings, friendly green alien
Part 20, Gadget workshop (side view, like the wooden wheel and red ball already made): (1) a wooden wheel with an orange rim and a curved arrow going clockwise, (2) the same wheel with a purple rim and the arrow going anticlockwise, (3) a woven goal basket on a short post with a small green flag, (4) a big wooden toolbox, (5) a springy coil spring, (6) a wooden ramp (a wedge), (7) a little wooden crate, (8) a toy hammer and spanner crossed, (9) a gold trophy cup for finishing a level
Part 21, People for Find Coo and Spot them all (small, whole body, standing, each a different skin tone and hair): a toddler, a girl with bunches, a boy, a grown-up in a jumper, a grandma with grey hair and glasses, a grandad with a flat cap, an astronaut, a lifeguard, a child in a swimming costume

Begin with Part 1 now.
```

Some Find Coo things (people, the sun, stars, cars, the sea creatures) already come from Brief A and are
reused.

## Brief D: Coo's wardrobe (3 sheets)

**Attach `branding/coo-standing-hires.png` in the same message**, so the sizes and style match Coo.
Names: `coo-hat-*`, `coo-face-*`, `coo-neck-*`, `coo-feet-*` (one shoe; the app mirrors it for the other
foot), `coo-friend-*`.

```
The attached picture is Coo, the mascot of a toddler learning app: a round, blue-grey bird with a cream face and tummy, orange beak and feet and a red scarf. I need clothes and accessories for him, drawn SEPARATELY (without Coo), so the app can put them on him. This is a multi-part job: the full brief and every part are below.

HOW WE WORK
- Make PART 1 only now. Each time I type "next", make the next part. Never skip, merge or reorder.
- Start every reply with "Part N of 3: <name>". After the image, list the items in order.
- If I type "redo", make the same part again and fix whatever went wrong.

STYLE AND SIZE (important)
- Match the attached picture exactly: the same line thickness and colour, the same soft shading, the same cartoon style, so the items look like they belong on him.
- Draw every item at the size it would be ON Coo in the attached picture, perfectly FRONT ON (facing us, not tilted, not turned), as if lifted straight off him. Hats sit level. Glasses are seen straight on, sized for his eyes.
- No Coo, no body parts, no mannequin: just the item itself, whole.
- Each item is a DIE-CUT STICKER with a thin, clean WHITE border. No shadows.
- Cute and gentle, soft muted colours.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells (Part 3 has 7 items: leave the last two cells empty). One item per cell, centred, with clear space. Nothing touches.
- Order: left to right, top row first, exactly as listed.
- Background: ONE flat, solid mid grey #9E9E9E.
- NO text, labels or watermarks.

PARTS
Part 1, Hats and glasses: baseball cap (peak forwards), big hair bow, a daisy flower to tuck on his head, top hat, graduation cap with tassel, round cycling helmet, golden crown, round glasses, sunglasses
Part 2, Neck and feet: swimming goggles, gold medal on a ribbon (to hang round his neck), a string of chunky wooden beads, a little bow tie, a garland of flowers (lei), ONE trainer (right foot, side-on, sized for his little bird foot), ONE welly boot, ONE walking boot, ONE ballet slipper with a ribbon
Part 3, Skates and friends: ONE ice skate; then little friends who sit by his feet, each about a third of his height, sitting, facing us, happy: a yellow chick, a ladybird, a hedgehog, a kitten, a puppy, a turtle

Begin with Part 1 now.
```

## Brief D2: worn pieces, redone (1 sheet)

D Part 1 is in except the helmet. From Part 2, the bow tie, beads and lei are in. The medal, goggles and
all the shoes came out as free-standing objects: the medal's ribbon loop and the goggles' back strap show,
and the shoes are side-on. Redo them drawn "as worn": anything that would be hidden behind Coo is left out.
Attach `branding/coo-standing-hires.png`.

```
The attached picture is Coo, the mascot of a toddler learning app: a round bird with a cream face and tummy, blue-grey wings, orange beak, orange legs and feet, and a red scarf. I need 8 things for him to WEAR, drawn without Coo, so the app can lay each one on top of him and it looks like he is really wearing it.

THE MOST IMPORTANT RULE: draw each item exactly as you would see it ON Coo in the attached picture, standing facing us, and then lift away Coo. Any part that would be hidden behind his head, neck, body or leg is NOT drawn at all. The item is cut off cleanly where it disappears behind him. It must NOT look like a whole object lying on a table.
- No straps, loops or ribbons going round the back. No inside of a hat, helmet or shoe showing. No far side of a shoe showing.
- Where the item meets his body, the edge follows his body's curve, so it hugs him.

ITEMS (one per cell, left to right, top row first)
1. Gold medal: the ribbon is just two straight red strips that come DOWN from the top of the cell (where they go behind his neck) and meet in a V at the medal. NO closed loop, no ribbon at the top. Sized to hang on his chest below his scarf.
2. Swimming goggles, seen straight on, sized for his eyes in the picture. The strap shows only as two short stubs at the far left and right edges of the lenses, cut off where it goes round the side of his head. No back strap.
3. Round cycling helmet, seen straight on, sitting on his head. Its bottom edge is a smooth curve that hugs the top of his head. No inside rim showing, no straps.
4. Trainer for his RIGHT foot (on our right in the picture), drawn at exactly the size, angle and direction of that foot: seen from the front and a little above, toe pointing down and out to the right like his toes. The top is a round opening his orange leg goes down into; the back of the shoe and the heel are hidden behind his leg, so you do not see them.
5. Welly boot for the same right foot, same view, same size and angle. The leg opening is round and wraps his leg.
6. Walking boot with laces, same view, same size and angle.
7. Ballet slipper, same view, same size and angle. Its ribbon goes UP his leg as two short crossed strips that stop at the top of the cell.
8. Ice skate, same view, same size and angle, with its blade underneath.
9. Leave this cell empty.

STYLE AND SIZE
- Match the attached picture of Coo exactly: the same dark brown outline thickness, flat colours with one soft shade, the same cartoon style and soft muted colours, so the items belong on him.
- Draw every item at the size it would be ON Coo in the attached picture.
- Each item is a DIE-CUT STICKER with a thin, clean WHITE border. No shadows, no ground.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells. One item per cell, centred, with clear space between cells. Nothing touches.
- Background: ONE flat, solid mid grey #9E9E9E. No gradient or texture.
- NO text, labels or watermarks.
```

## Brief E: scenes behind the games (12 backgrounds)

Names: `bg-*`. Brief A already has the day and night hills.

```
You are painting background scenes for a calm learning app for toddlers, used on phones and tablets held sideways, often at bedtime. Game pieces and big cards sit ON TOP of these, so the backgrounds must be calm. This is a multi-part job: the full brief and every part are below.

HOW WE WORK
- Make PART 1 only now. Each time I type "next", make the next part. Never skip, merge or reorder.
- Start every reply with "Part N of 18: <name>".
- If I type "redo", make the same part again and fix whatever went wrong.

STYLE
- MATCH THE ATTACHED PICTURE OF COO (the app's mascot) EXACTLY in style: the same bold, even, dark brown outline, FLAT colours with at most one soft shade per area, no airbrushed gradients, no realistic texture or anatomy, simple dot eyes with one white highlight, flat round pink cheeks. Everything should look like it was drawn by the same artist on the same day as Coo.
- The same chunky, rounded, soft-outlined cartoon style as a modern toddler picture book, but SOFTER and PALER than the stickers (lower contrast), so pieces on top stand out. Muted, warm colours. Nothing bright, nothing glowing hard: the app is used in dark bedrooms.
- Landscape 16:9 unless a part says otherwise. Phones crop the top and bottom and tablets crop the sides, so keep anything important in the middle 60%.
- No characters looking at the viewer, no text, no watermarks.

PARTS
Part 1, Dress up room: a cosy child's bedroom corner: a wardrobe on the left, a round mirror, a rug, a little shelf with hats. The middle third is plain soft wall, kept empty.
Part 2, Trophy room: a warm wooden-panelled wall with a soft rug and a little window, kept very plain in the middle where a trophy cabinet stands.
Part 3, Find Coo, the park: seen from slightly above, soft green grass with a few winding paths, almost empty (things are added on top by the app), very low detail.
Part 4, Find Coo, the beach: sand and a strip of calm sea at the top, almost empty, very low detail.
Part 5, Find Coo, the farm: fields in soft patches, a fence line, almost empty, very low detail.
Part 6, Find Coo, the town: soft grey-lilac paving with a gentle road across, almost empty, very low detail.
Part 7, Find Coo, under the sea: soft blue water getting deeper, sandy bottom, a few faint bubbles, almost empty.
Part 8, Find Coo, space: a deep, soft navy space with faint small stars, almost empty, not bright.
Part 9, Sledge ride, far layer (ultra-wide 32:9, the left and right edges must join up seamlessly): soft snowy mountains far away under a pale sky. Only the bottom half has mountains; the top is sky.
Part 10, Sledge ride, near layer (ultra-wide 32:9, edges join seamlessly, on flat grey #9E9E9E so it can be cut out): a row of snowy pine trees and snowy bumps along the bottom edge only, the top three quarters plain grey.
Part 11, Coo needs help: a gentle garden with a lawn, a fence at the back and a big sky. The middle and lower middle stay open for the problem pieces.
Part 12, Silly words stage: a small theatre stage with soft red curtains drawn back at the sides and a wooden floor, the centre plain and open.
Part 13 to 18, Sticker book pages (`bg-sticker-<page>`), each calm and simple with lots of open space for stickers: a farm (fields, a barn at one side), wild animals (savannah grass and a far-off tree), a picnic blanket on grass seen from above, a child's bedroom wall and floor, a road through the countryside, a garden lawn with a fence.

Begin with Part 1 now.
```

---

## Brief F: reworks (one go, everything that came out wrong)

Paste into a new chat **with Coo attached**. It fixes every picture so far that doesn't fit, so there's no
need to retry sheets one at a time.

```
The attached picture is Coo, the mascot of a toddler learning app. Everything below must be drawn in EXACTLY his style: bold, even, dark brown outline; flat soft colours with at most one gentle shade; simple dot eyes with one white highlight; flat round pink cheeks; chunky rounded shapes; very little detail. NOT realistic, NOT glossy 3D, no airbrushed gradients, no fine mechanical detail, and nothing that looks like a real brand or product. These redo pictures that came out too detailed or too realistic last time.

HOW WE WORK
- Make PART 1 only now. Each time I type "next", make the next part. Never skip, merge or reorder.
- Start every reply with "Part N of 3: <name>". After the image, list the pictures in order.
- If I type "redo", make the same part again and fix whatever went wrong.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells, one picture per cell, centred, filling about 75% of its cell, clear space between cells, nothing touching.
- Every picture is a die-cut sticker with a thick, clean, even WHITE border. No shadows, no ground, no scenery.
- Background: ONE flat, solid mid grey #9E9E9E.
- NO text, letters, numbers, labels or watermarks.

PARTS
Part 1, Vehicles as chunky toddler TOYS (like painted wooden or soft plastic toys, round and simple, big round wheels, about 5 shapes each, side view facing right): car (red), red double-decker bus, steam train (blue), aeroplane (white and blue), child's bike, tractor (RED, simple, no brand look), fire engine with a ladder, sailing boat, delivery van (yellow)
Part 2, My body, each part shown big and clear on a simple round cartoon child's face like Coo's (different skin tones across the nine; no nostrils, no lip shading, no ear folds, no eyelashes): a button nose, two big dot eyes, one simple ear (face seen from the side), a smiling mouth, an open chunky hand (4 fingers and a thumb), a pair of chunky bare feet, a big smile showing teeth, a head of curly hair seen from behind, a smiling baby
Part 3, Odds and ends: a single slice of bread (clearly ONE slice, not a loaf), a whole loaf of bread, a child (diverse) in a swimming costume, a toddler standing, a girl with bunches standing, a boy standing, a grown-up in a jumper standing, a grandma with grey hair and glasses standing, a grandad in a flat cap standing

Begin with Part 1 now.
```

## Brief G: colouring sheets

**Yes, Gemini can make the colouring pictures, and they can still be animated.** I find every closed space in
the drawing automatically (so the fills never spill or overlap), and I can still move the whole picture: the
fish swims, the rocket blasts off, the car drives. For a part that moves on its own (a car's wheels spinning,
a door opening), the part gets its own colour areas, which the script picks out by position, so ask for
those parts to be clearly separate shapes. What matters most is CLOSED lines: any gap lets the colour leak.

```
You are drawing COLOURING-IN pages for toddlers aged 2 to 5 in a UK learning app. The app fills each closed space with colour when a child taps it, so the drawings must follow these rules exactly.

HOW WE WORK
- Make PICTURE 1 only now. Each time I type "next", make the next picture. One picture per image.
- Start every reply with "Picture N of 12: <name>".
- If I type "redo", draw the same picture again and fix whatever went wrong.

RULES (very important)
- Pure black line art on pure white. NO colour, NO grey, NO shading, NO texture, NO hatching, NO gradients.
- Every line is thick (like a fat felt-tip, the same thickness everywhere) and every shape is FULLY CLOSED: no gaps anywhere, lines always meet. A gap lets the colour leak.
- Big, simple, chunky shapes: 8 to 20 spaces to colour in, none tiny. Nothing smaller than a child's fingertip.
- Square image, 1:1. The picture fills the middle with a little white margin. One subject plus a simple setting.
- Friendly, cute, cartoon, in the same style as a toddler colouring book. Animals have big friendly eyes (eyes as small closed circles).
- Moving parts are drawn as clearly separate closed shapes (wheels, doors, wings, tails, flames), so they can be animated.
- NO text, letters, numbers or watermarks.

PICTURES
1 A fish with a big tail and fins, two bubbles, seaweed on the sea floor
2 A car (toy-like) with two big separate wheels on a road
3 A rocket with a round window, fins and a separate flame, three stars
4 A house with a door, two windows, a chimney with smoke, a tree and the sun
5 A flower with big petals, two leaves, a ladybird on a leaf
6 A rainbow with five bands and two fluffy clouds
7 A teddy bear sitting, with a bow tie
8 A dinosaur (friendly, round) with spots on its back
9 A train engine with two carriages and separate wheels
10 A butterfly with big patterned wings on a flower
11 A snowman with a hat, scarf and buttons, falling snowflakes
12 A cat sitting with a ball of wool
```

## Brief H: Coo in parts, for a smooth animation rig (3 sheets)

Coo stops being a set of still poses and becomes one drawing in pieces that the app moves: head, body, wings,
feet, tail, tuft, eyes, beak and bandana, each turning at its own joint. He breathes, blinks, looks at the
child's finger, waves, hops with squash and stretch and talks, all smoothly, and outfits sit on the right piece.
**Attach `branding/coo-standing-hires.png` to every sheet.** Names (for me): H1 `coo-part-*`, H2 `coo-face-*`,
H3 `coo-scarf-*`.

```
The attached picture is Coo, the mascot of a toddler app. I am going to animate him in an app by moving his body parts separately, like a paper puppet. I need his parts drawn ONE BY ONE, separated, so they can be put back together. This is a multi-part job: the full brief and the parts are below.

HOW WE WORK
- Make SHEET 1 only now. Each time I type "next", make the next sheet. Never skip, merge or reorder.
- Start every reply with "Sheet N of 3: <name>". After the image, list the pieces in order.
- If I type "redo", make the same sheet again and fix whatever went wrong.

THE MOST IMPORTANT RULES
- Exactly the same drawing as the attached Coo: the same style, the same dark brown outline thickness, the same flat colours with one soft shade, the same proportions. Every piece is drawn at EXACTLY the size it is in the attached picture, so the pieces fit back together.
- Every piece is drawn WHOLE, including the part you would not normally see because another piece covers it. For example: the body is drawn complete, including the area behind the wings and the top of the body that goes up under the head; a wing is drawn complete, including its top end that tucks in behind the body; a leg is drawn complete up to where it disappears into the body.
- Where a piece joins another (the neck, the top of a wing, the top of a leg, the base of the tail), end it with a smooth rounded end that has NO outline across it, so it can tuck behind the neighbouring piece without a visible line.
- Every piece faces us, straight on, in a neutral resting position, exactly as in the attached picture.
- No white sticker border. Just the drawn piece with its normal outline.
- No shadows, no ground, no text, no labels.

SHEET LAYOUT
- One square image, 1:1. An even 3 x 3 grid of 9 equal cells, one piece per cell, centred, with lots of empty space round every piece. Pieces never touch. If a sheet lists fewer than 9 pieces, leave the last cells empty.
- Order: left to right, top row first, exactly as listed.
- Background: ONE flat, solid, bright green (#00FF00), like a green screen. No gradient, no texture, no shadows.

SHEETS
Sheet 1, his body: (1) his head with NO eyes, NO eyebrows and NO beak (a blank face, but keep the pink cheeks and the little feather fluffs at the sides of the head; no tuft on top), (2) his body: the cream tummy and body on its own, with no head, no wings, no legs and no bandana, drawn whole including the top that goes up under the head, (3) his left wing (on our left), hanging down at his side as in the picture, drawn whole, (4) his right wing (on our right), drawn whole, (5) his tail, drawn whole, (6) his left leg and foot (on our left), the leg drawn up to where it goes into the body, (7) his right leg and foot (on our right), (8) the tuft of feathers on top of his head, on its own
Sheet 2, his face: (1) one open eye: just the white of the eye with its outline, NO pupil, (2) one pupil: the dark round pupil with its white highlight, on its own, (3) one happy closed eye: a curved upside-down U line, like a smile, (4) one sleepy closed eye: a soft downward curved line, (5) one eyebrow, (6) his beak closed, upper and lower beak together, (7) his upper beak only, (8) his lower beak only, slightly open, (9) the inside of his open mouth: a dark rounded shape that shows between the upper and lower beak when he talks or laughs
Sheet 3, his bandana: (1) the band of the bandana as it goes round his neck, the front part only, (2) the big triangle (V) of the bandana that hangs on his chest, on its own, (3) the knot at the side of his neck with its two short tails, on its own, (4) his left wing raised up and out to the side as if waving (on our left), drawn whole, (5) his right wing raised up and out to the side as if waving (on our right), drawn whole

Begin with Sheet 1 now.
```

What I do with them: cut each piece off the green, set its joint (shoulder, hip, neck), then animate him in code.
If a piece comes out at the wrong size, I can scale it to the attached picture, but the style has to match.

**H is in** (h1, h2, h3; h3-alt is Gemini's first go at sheet 3, its knot was cut off).

## Brief H2: Coo's wardrobe for the rig (3 more sheets, same chat as Brief H)

Typed into the same Gemini chat after Brief H, so it keeps his style and size. Each item is drawn as worn, and
anything that should swing is a separate piece (the medal's disc, the graduation cap's tassel), so the app can
let it sway from its own joint.

```
That's great. Now I need his clothes and accessories, drawn the same way, as pieces that go ON the pieces you just drew. Same rules as before: exactly the same style, outline and colours; each item at exactly the right size to fit the pieces from Sheets 1 to 3; straight on, facing us; flat bright green (#00FF00) background; an even 3 x 3 grid, one item per cell with lots of space, nothing touching, empty cells left empty; no white border, no shadows, no text.

THE MOST IMPORTANT RULE FOR CLOTHES: draw each item exactly as it would look WORN by Coo, seen from the front, and then lift Coo away. Anything that would be hidden behind his head, neck, body or leg is not drawn: no straps or ribbons going round the back, no inside of a hat or shoe, no far side of a shoe. Where an item meets him, its edge follows the curve of his head, neck or leg.

Make Sheet 4 now, then Sheet 5 and Sheet 6 each time I type "next".

Sheet 4, hats (each sized to sit on the head from Sheet 1, item 1): (1) a baseball cap, peak forwards, (2) a big hair bow, (3) a daisy to tuck on his head, (4) a top hat, (5) a graduation cap WITHOUT its tassel, (6) the graduation cap's tassel on its own, hanging straight down from its little button, (7) a round cycling helmet that wraps the top and sides of his head, its bottom edge curving round his head, no straps, (8) a golden crown
Sheet 5, face and neck (sized for his face and neck): (1) round glasses, sized for the eyes from Sheet 2, (2) sunglasses, (3) swimming goggles, the strap only showing as short stubs at the sides, (4) a medal's ribbon only: two red strips coming down from where they go behind his neck, meeting in a V, (5) the gold medal disc on its own, with its little top loop, (6) a necklace of chunky wooden beads hanging round his neck, the two ends going up behind his head, (7) a little bow tie, (8) a garland of flowers round his neck, the two ends going up behind his head
Sheet 6, shoes (each drawn ON his LEFT leg and foot from Sheet 1, item 6, so it fits exactly over that foot; his leg goes down into it; I will mirror it for the right foot): (1) a trainer, (2) a welly boot, (3) a walking boot with laces, (4) a ballet slipper with its ribbon crossing up the leg, (5) an ice skate with its blade
```
