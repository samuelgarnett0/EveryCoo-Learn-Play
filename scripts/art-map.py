#!/usr/bin/env python3
"""Write public/art/art.json: which drawn picture shows for each word, emoji or art name.

A game asks for a picture by word ("dog"), by emoji ("🐶") or by name ("game-pairs"); the first match shows,
else the emoji stays. Run after cutting new sheets (scripts/cut-stickers.py):  python3 -I scripts/art-map.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
M = {
 # Brief A, parts 1 and 2: animals
 'animals/dog': ['dog', '🐶'], 'animals/cat': ['cat', '🐱'], 'animals/cow': ['cow', '🐮', '🐄'], 'animals/pig': ['pig', '🐷', '🐖'], 'animals/sheep': ['sheep', '🐑'],
 'animals/duck': ['duck', '🦆'], 'animals/horse': ['horse', '🐴'], 'animals/chicken': ['chicken', '🐔', '🐓'], 'animals/frog': ['frog', '🐸'],
 'animals/lion': ['lion', '🦁'], 'animals/elephant': ['elephant', 'big', '🐘'], 'animals/monkey': ['monkey', '🐵'], 'animals/fish': ['fish', '🐟'],
 'animals/bird': ['bird', 'robin', '🐦'], 'animals/bee': ['bee', '🐝'], 'animals/bear': ['bear', '🐻'], 'animals/mouse': ['mouse', 'small', '🐭'], 'animals/rabbit': ['rabbit', 'fast', '🐇'],
 # parts 3 and 4: food
 'food/banana': ['banana', '🍌'], 'food/apple': ['apple', '🍎'], 'food/bread': ['bread', '🍞'], 'food/cheese': ['cheese', '🧀'], 'food/milk': ['milk', '🥛'],
 'food/biscuit': ['biscuit', '🍪'], 'food/carrot': ['carrot', '🥕'], 'food/strawberry': ['strawberry', '🍓'], 'food/egg': ['egg', '🥚'],
 'food/pasta': ['pasta', '🍝'], 'food/grapes': ['grapes', '🍇'], 'food/water': ['water', '💧'], 'food/ice-cream': ['ice cream', '🍦'], 'food/juice': ['juice', '🧃'],
 'food/cereal': ['cereal', 'breakfast', '🥣'], 'food/toothpaste': ['toothpaste'], 'food/toothbrush': ['toothbrush', '🪥'], 'food/seed': ['seed', '🌰'],
 # parts 5 and 6: at home
 'home/bath': ['bath', '🛁'], 'home/bed': ['bed', '🛏'], 'home/chair': ['chair', '🪑'], 'home/door': ['door', 'closed', '🚪'], 'home/spoon': ['spoon', '🥄'],
 'home/cup': ['cup', '🥤'], 'home/teddy': ['teddy', '🧸'], 'home/book': ['book', '📚'], 'home/ball': ['ball', '⚽'],
 'home/shoes': ['shoes', 'shoes on', '👟'], 'home/socks': ['socks', '🧦'], 'home/bobble-hat': ['hat', '🧢'], 'home/coat': ['coat', 'coat on', '🧥'],
 'home/t-shirt': ['t-shirt', 'get dressed', '👕'], 'home/pyjamas': ['pyjamas'], 'home/potty': ['potty', 'nappy or potty', '🚽'], 'home/door-open': ['open', 'out the door'], 'home/crown': ['crown', 'queen', '👑'],
 # parts 7 and 8: out and about, sky and garden
 'out/car': ['car', '🚗'], 'out/bus': ['bus', '🚌'], 'out/train': ['train', '🚂'], 'out/aeroplane': ['aeroplane', '✈'], 'out/bike': ['bike', '🚲'],
 'out/tractor': ['tractor', '🚜'], 'out/fire-engine': ['fire engine', '🚒'], 'out/boat': ['boat', '⛵'], 'out/van': ['van', '🚐'],
 'out/tree': ['tree', '🌳'], 'out/flower': ['flower', '🌸'], 'out/sun': ['sun', '☀'], 'out/moon': ['moon', '🌙'], 'out/rainbow': ['rainbow', '🌈'],
 'out/star': ['star', '⭐'], 'out/kite': ['kite', '🪁'], 'out/umbrella': ['umbrella', '☂'], 'out/sunflower': ['sunflower', '🌻'],
 # part 10: feelings
 'feel/happy': ['happy', '😊'], 'feel/sad': ['sad', '😢'], 'feel/cross': ['cross', '😠'], 'feel/sleepy': ['sleepy', '😴'], 'feel/surprised': ['surprised', '😲'],
 'feel/scared': ['scared', '😨'], 'feel/poorly': ['poorly', '🤒'], 'feel/yummy': ['yummy', '😋'], 'feel/cuddle': ['cuddle', '🤗'],
 # part 11: colours
 'colours/red': ['red', '🔴'], 'colours/orange': ['orange', '🟠'], 'colours/yellow': ['yellow', '🟡'], 'colours/green': ['green', '🟢'], 'colours/blue': ['blue', '🔵'],
 'colours/purple': ['purple', '🟣'], 'colours/brown': ['brown', '🟤'], 'colours/black': ['black', '⚫'], 'colours/white': ['white'],
 # part 12: shapes (the star and moon shapes only by name: "star" and "moon" are the sky ones)
 'shapes/circle': ['circle', '⚪'], 'shapes/square': ['square', '🟥'], 'shapes/triangle': ['triangle', '🔺'], 'shapes/star': ['shape-star'], 'shapes/heart': ['heart', '❤'],
 'shapes/diamond': ['diamond', '🔷'], 'shapes/moon': ['shape-moon'], 'shapes/oval': ['oval'], 'shapes/burst': ['burst', '🎉'],
 # part 13: letters and rhymes
 'letters/octopus': ['octopus', '🐙'], 'letters/fox': ['fox', '🦊'], 'letters/yo-yo': ['yo-yo', '🪀'], 'letters/zebra': ['zebra', '🦓'], 'letters/ladybird': ['ladybird', '🐞'],
 'letters/balloon': ['balloon', '🎈'], 'letters/spider': ['spider', '🕷'], 'letters/rowing-boat': ['rowing boat', '🚣'], 'letters/humpty': ['humpty'],
 # parts 14 and 15: opposites and the day's routines
 'opposites/hot': ['hot', '🔥'], 'opposites/cold': ['cold', 'ice', '🧊'], 'opposites/up': ['up', '⬆'], 'opposites/down': ['down', '⬇'], 'opposites/day': ['day'],
 'opposites/night': ['night'], 'opposites/slow': ['slow', 'tortoise', '🐢'], 'opposites/on': ['on', '💡'], 'opposites/off': ['off', '🌑'],
 'opposites/tall': ['tall', '🌲'], 'opposites/short': ['short', '🌱'], 'opposites/loud': ['loud', '🥁'], 'opposites/quiet': ['quiet', '🤫'], 'opposites/wake-up': ['wake up', '🌅'],
 'opposites/brush': ['brush', '😁'], 'opposites/rinse': ['rinse the brush'], 'opposites/park': ['park', 'slide', '🛝'], 'opposites/watering-can': ['watering can'],
 # parts 16 and 17: game buttons
 'buttons/head': ['heads', '🙆'], 'buttons/bobbin': ['bobbin', '🧵'], 'buttons/card-back': ['card back', '🃏'], 'buttons/cards': ['game-look', '🎴'],
 'buttons/camera': ['game-photos', 'camera', '📷'], 'buttons/music': ['game-rhymes', '🎵'], 'buttons/magnifier': ['game-find', '🔎'], 'buttons/listen': ['game-sounds', '🔊'],
 'buttons/blocks-123': ['game-count', '🔢'], 'buttons/pairs': ['game-pairs'], 'buttons/palette': ['game-colours', '🎨'], 'buttons/see-saw': ['game-opposites', '↔'],
 'buttons/footsteps': ['game-order', '➡'], 'buttons/blocks-abc': ['game-letters', '🔤'], 'buttons/well-done': ['well done'],
 # part 18: making and building
 'making/crayon': ['crayon', 'game-colouring', '🖍'], 'making/paint-bucket': ['paint bucket', '🪣'], 'making/car-red': ['race-red', 'game-race', '🏎'], 'making/car-blue': ['race-blue'],
 'making/car-yellow': ['race-yellow'], 'making/flag': ['flag', '🏁'], 'making/wheel': ['gadget-wheel'], 'making/plank': ['gadget-plank'], 'making/ball': ['gadget-ball'],
}

out = {}
for f, keys in M.items():
    assert (ROOT / 'public/art' / f'{f}.webp').exists(), f
    for k in keys:
        assert k not in out, f'{k} is used twice'
        out[k] = f + '.webp'
        if len(k) == 1 and not k.isascii(): out[k + '\ufe0f'] = f + '.webp'   # with and without the emoji variation mark
(ROOT / 'public/art/art.json').write_text(json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True))
print(len(M), 'pictures,', len(out), 'names')
