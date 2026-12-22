# Next

## Polish plan: make it look and feel like a premium children's app (agreed direction, mock-ups first)
1. Stories as a bookshelf: books on wooden shelves that wobble and pull out when tapped, stars for times read,
   a second shelf of real books read at home (photo of the cover, no reading in the app). Mock-up sent.
2. Rhymes: spinning record picker, then each rhyme plays out as a little scene; words light up as they're
   sung with a bouncing ball, Coo does the actions. Mock-ups sent.
3. Colouring rebuilt on Gemini line art (Brief G): spaces found automatically, so no overlaps or leaks.
4. Everything moves: no still pictures anywhere. Idle breathing on every character, squash and bounce on every
   tap, walk cycles, pictures entering and leaving with spring.
5. More content: more books, rhymes, colouring pages, sticker pages, robot and Find Coo levels.

## Waiting on
- Art: redo Brief A Part 7 (vehicles) simpler and toy-like (the tractor looks like a real brand's), and Part 9
  (body parts) in Coo's style; then Briefs B to E (branding/art-to-make.md)
- Signing secrets in this repo (see README)
- Sticker sheets (all of them listed in branding/art-to-make.md) and voice clips from the user: cut up into `public/art` and `public/voice`
- Coo video clips (branding/coo-animation-prompts.md): idle done; the rest as they arrive (scripts/video-to-clip.py)

## Then
- Trophy cabinet: EveryCoo 1.0.20 serves `/badges` (docs/LINK.md); still to try on a phone. Drawn cabinet art
  (`trophy-cabinet`) and maybe drawn trophies later
- Coins, next: a "where my coins
  came from" list; drawn art for Coo's outfits and the Me picture (nanobanana); per-part Coo colours (scarf,
  wings) once the art has separate layers; looking after Coo (feeding, bedtime) for coins
- **Book ideas handed over from EveryCoo** (its Developer list; full prompts in EveryCoo's git history, commit c3b5dbb, src/lib/devIdeas.js):
  - Moving pictures in your own books: GIF, WebP, MP4 and Lottie pages, also inside a ZIP
  - New art for the built-in books: one Canva picture per page instead of blown-up emoji (WebP, about 1200 px)
  - Vibrations shaped like the sound: a cow's long moo, a duck's two quacks, a star's twinkle; off, gentle or full setting
  - Tap and drag pieces in your own books: transparent PNGs from Canva on a page that wiggle, play a sound, or drag to a spot
  - Drawing and colouring in books: a crayon over any page, and Canva line-art pages that fill when tapped
  - Wide pages on big screens and foldables: phones show the safe middle, tablets reveal more of the picture
- New games, first versions (polish later): Find Coo / Spot them all pictures drawn properly (Gemini scenes
  instead of emoji), more Coo needs help! problems, Sledge ride with saved tracks, Robot route with loops
- Children's own avatars (made in the app, shown on "Who's playing?")
- Looking after Coo: feeding, washing, bedtime, a little home (later)
- **One-off unlock** (decided): some games free, the rest unlocked once with Google Play Billing, in the Play
  build only (the OG build has everything). Purchase and "Restore" behind the parental gate. To decide: which
  games are free, and the price
- EveryCoo side of the link (in EveryCoo's chat, from docs/LINK.md; agree which game stats EveryCoo shows): `.family` provider, `<queries>` for this app, reading play history
- A golden/badged launcher icon for the OG build, so the two are easy to tell apart
- A child playing on a different tablet: ask the user
