# Coo's animations: Gemini video prompts

The first frame sheets were drawn one picture at a time, so every frame is slightly different and flicking
through them looks jerky. Video fixes that: a video model keeps Coo the same from frame to frame. So each
animation below is a **short video clip**. Claude turns each clip into smooth frames (about 15 a second),
removes the green background, and lines every clip up on the same spot.

Until the clips arrive, the app animates Coo smoothly from single poses (hops, sways, squash and stretch).

## How to make each clip

1. In Gemini, choose **Video** (Veo).
2. Attach **`branding/coo-standing-hires.png`** (the big standing Coo) as the reference picture every time.
3. Paste the **shared prompt**, then the clip's own line from the list at the end of it.
4. Download the MP4 and send it to Claude with its name from the list (e.g. "wave"). A few at a time is fine.
   Claude saves it as `branding/coo-clips/<name>.mp4` and runs `python3 -I scripts/video-to-clip.py <name>`.

**Done so far:** idle. Made from the 30 s idle: the clean stretch 11.55–15.0 s played forwards and backwards, so the
loop has no join and blinks only every ~8 s (`python3 -I scripts/idle-pingpong.py idle-ext30 idle-loop 11.55 15.0 3`).
His noises from the video play when he's tapped (`python3 -I scripts/coo-sounds.py idle-ext30`).

**Why the first idle looks a little steppy:** Gemini drew about 6 new drawings a second and held each for 4
frames (old-style cartoon "on fours"). Software in-betweening was tried and makes his eyes ghost, so the fix
is in the prompt: the "animated on ones" rule above. Remaking the idle with it is worth doing.
5. If a clip comes out wrong (Coo changes shape, the camera moves, the background isn't plain green), just
   make it again. GIFs are fine too if that's easier, as long as the background is the same flat green.

## Shared prompt (paste first, every time)

```
Animate this exact character: Coo, a small round cartoon bird with a cream body, blue-grey wings, an orange
beak and feet, pink cheeks and a terracotta neckerchief tied at the back. Keep him exactly as in the
reference picture in every frame: same proportions, same colours, same line thickness and the same friendly
face. Smooth, gentle, bouncy 2D cartoon animation for toddlers, like a quality children's TV show.

Rules for the whole video:
- Background: one flat, plain chroma-key green (#00B140) filling the whole frame. No ground, no shadow on the
  background, no scenery, no text, no other objects or characters.
- Camera: completely still. No zoom, no pan, no cuts.
- Coo is shown full body, facing the viewer unless the action says otherwise, centred, taking up about 60% of
  the frame height, with clear green space all round him (nothing touches the edges).
- His feet stay on the same spot on an invisible floor, except while jumping.
- Start and end on the same neutral standing pose (feet together, wings relaxed, looking at the viewer), so
  clips join smoothly.
- Square 1:1 video, no motion blur, no flicker, nothing appearing or disappearing.
- Motion must be completely smooth and fluid, animated on ones: every frame is a new in-between position, at
  24 frames per second. No held frames, no stepped or limited animation, no choppy "every few frames" drawing
  changes. Gentle easing into and out of each movement, like modern smooth vector animation.

Action:
```

## The clips (add one line after "Action:")

| File | Seconds | Action line to paste |
|---|---|---|
| `coo-idle.mp4` | 4, loops | Coo stands happily and breathes gently, blinks once, and glances left and right. Very small, calm movements. |
| `coo-blink.mp4` | 1 | Coo blinks once, slowly and happily. Nothing else moves. |
| `coo-wave.mp4` | 3 | Coo lifts his right wing and waves hello three times, smiling, then lowers it. |
| `coo-hello.mp4` | 3 | Coo opens both wings wide in a welcoming "hello!", leans forward a little, then settles. |
| `coo-walk.mp4` | 2, loops | Coo walks on the spot in a cheerful waddle, seen from the side facing right, two full steps, wings swinging. His body moves up and down a little with each step but stays in the same place. |
| `coo-run.mp4` | 1.5, loops | Coo runs on the spot, seen from the side facing right, excited, wings out for balance, stays in the same place. |
| `coo-hop.mp4` | 2 | Coo bends his knees, hops straight up a little with wings out, and lands softly with a squash. |
| `coo-jump-cheer.mp4` | 3 | Coo crouches, jumps high with both wings up and eyes closed with joy, and lands with a happy bounce. |
| `coo-clap.mp4` | 3 | Coo claps his wings together four times, delighted, with a little bounce. |
| `coo-dance.mp4` | 4, loops | Coo does a happy little dance on the spot: sways his hips, flaps his wings, bobs his head to a beat. |
| `coo-spin.mp4` | 3 | Coo does a full happy twirl on the spot, then a little bow. |
| `coo-peekaboo.mp4` | 4 | Coo covers his eyes with both wings, waits, peeks out, then throws his wings open: "peekaboo!", and giggles. |
| `coo-think.mp4` | 4 | Coo puts a wing tip to his chin and looks up, thinking; then his eyes light up with an idea and he lifts a wing tip up. |
| `coo-point-right.mp4` | 2 | Coo turns a little and points to the right side of the frame with his wing, smiling, holding the point. |
| `coo-giggle.mp4` | 2 | Coo giggles with his wings over his beak, eyes squeezed happily, shoulders shaking. |
| `coo-oops.mp4` | 3 | Coo scratches the top of his head with a wing, puzzled but smiling, then shrugs kindly. |
| `coo-try-again.mp4` | 2 | Coo gives an encouraging nod and a "you can do it" wing gesture, smiling warmly. |
| `coo-well-done.mp4` | 2 | Coo gives a proud thumbs-up with his wing and a nod. |
| `coo-listen.mp4` | 3 | Coo leans to one side and puts a wing to where his ear would be, listening carefully, then nods. |
| `coo-talk.mp4` | 3, loops | Coo talks to the viewer: his beak opens and closes gently in a talking rhythm, with small friendly wing gestures. |
| `coo-read.mp4` | 4, loops | Coo holds an open picture book and reads it, turning one page, nodding. |
| `coo-draw.mp4` | 4 | Coo holds a fat blue crayon and draws a loopy line in the air in front of him, then admires it proudly. |
| `coo-count.mp4` | 4 | Coo counts to three on his wing tips, holding up one, two, three, nodding with each. |
| `coo-look-around.mp4` | 3 | Coo looks curiously to the left, then to the right, then back at the viewer. |
| `coo-yawn.mp4` | 4 | Coo stretches his wings up and does a big sleepy yawn, then rubs one eye. |
| `coo-sit-down.mp4` | 2 | Coo sits down on the floor, legs out in front, and settles comfortably. |
| `coo-sleep.mp4` | 4, loops | Coo sits on the floor fast asleep, eyes closed, breathing slowly, head nodding gently. |
| `coo-wake-up.mp4` | 3 | Coo, sitting asleep, wakes up, rubs his eyes, smiles and stands up. |
| `coo-flap.mp4` | 3 | Coo flaps his wings fast and lifts a little off the floor, hovers happily, and lands softly. |

**Slow motion (recommended, your idea):** add this line to every action:
*"The whole action happens in slow motion, at exactly half its normal speed, smooth and continuous."*
The app then plays the clip at double speed (`--speed 2` when converting), so every second of movement has twice
as many in-between drawings. Clips that aren't slowed down are played at 1.4×.

**No head turns in idle clips:** add *"He keeps facing the viewer the whole time; no turning or tilting his head."*

Loops: for the clips marked "loops", it helps to add *"The last frame matches the first frame, for a seamless loop."*

## Where each clip plays

Every clip replaces a stand-in picture as soon as it's converted. Most play as Coo's occasional actions on the home
screen; these also answer the child: **giggle** when Coo is tapped, **jump-cheer**, **well-done** or **clap** for a right
answer, **oops** or **try-again** for a "not yet", **spin** or **dance** when a game is finished, **talk** when a game starts.

## Priority

If you only make some, these matter most: **idle, blink, wave, walk, hop, jump-cheer, giggle, oops,
well-done, talk, yawn, sleep**. That covers the home screen, right and wrong answers, and bedtime.
