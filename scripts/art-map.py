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
 'opposites/night': ['night'], 'opposites/slow': ['slow', 'tortoise', '🐢'], 'opposites/on': ['on'], 'opposites/off': ['off', '🌑'],
 'opposites/tall': ['tall'], 'opposites/short': ['short', '🌱'], 'opposites/loud': ['loud', '🥁'], 'opposites/quiet': ['quiet', '🤫'], 'opposites/wake-up': ['wake up', '🌅'],
 'opposites/brush': ['brush', '😁'], 'opposites/rinse': ['rinse the brush'], 'opposites/park': ['park', 'slide', '🛝'], 'opposites/watering-can': ['watering can'],
 # parts 16 and 17: game buttons
 'buttons/head': ['heads', '🙆'], 'buttons/bobbin': ['bobbin', '🧵'], 'buttons/card-back': ['card back', '🃏'], 'buttons/cards': ['cards', '🎴'],
 'buttons/camera': ['camera', '📷'], 'buttons/music': ['music', '🎵'], 'buttons/magnifier': ['magnifier', '🔎'], 'buttons/listen': ['listen', 'ear'],
 'buttons/blocks-123': ['blocks 123', '🔢'], 'buttons/pairs': ['pairs'], 'buttons/palette': ['palette', '🎨'], 'buttons/see-saw': ['see-saw', '↔'],
 'buttons/footsteps': ['footsteps', '➡'], 'buttons/blocks-abc': ['blocks abc', '🔤'], 'buttons/well-done': ['well done'],
 # part 18: making and building
 'making/crayon': ['crayon', '🖍'], 'making/paint-bucket': ['paint bucket'], 'making/car-red': ['race-red', '🏎'], 'making/car-blue': ['race-blue'],
 'making/car-yellow': ['race-yellow'], 'making/flag': ['flag', '🏁'], 'making/wheel': ['gadget-wheel'], 'making/plank': ['gadget-plank'], 'making/ball': ['gadget-ball'],

 # Brief B: home screen, game buttons, tools and Dress up
 'ui/cat-learn': ['cat-learn'], 'ui/cat-play': ['cat-play'], 'ui/cat-dress': ['cat-dress'], 'ui/cabinet': ['trophy-cabinet'], 'ui/cabinet-open': ['trophy-cabinet-open'],
 'ui/coin': ['ui-coin', 'coin', '🪙'], 'ui/lock': ['ui-lock', '🔒'], 'ui/pin': ['ui-pin', '📌'], 'ui/guest': ['ui-guest'],
 'ui/play': ['ui-play', '▶'], 'ui/yes': ['ui-yes', '✔', '✅'], 'ui/no': ['ui-no', '✖', '❌'], 'ui/back': ['ui-back'], 'ui/hint': ['ui-hint', 'glowing', '💡'],
 'ui/speaker': ['ui-speaker', '🔊'], 'ui/fill': ['ui-fill'], 'ui/pencil': ['ui-pencil', 'tool-line', '✏'], 'ui/eraser': ['ui-eraser', 'tool-rub', '🧽'],
 'ui/slot-skin': ['slot-skin'], 'ui/slot-hair': ['slot-hair'], 'ui/slot-eyes': ['slot-eyes'], 'ui/slot-mouth': ['slot-mouth'], 'ui/slot-top': ['slot-top'],
 'ui/slot-hat': ['slot-hat'], 'ui/slot-extra': ['slot-extra'], 'ui/slot-bg': ['slot-bg'], 'ui/slot-colour': ['slot-colour'],
 **{f'games/{g}': [f'game-{g}'] for g in ['look', 'photos', 'rhymes', 'find', 'sounds', 'feel', 'count', 'pairs', 'colours', 'opposites', 'order', 'letters',
    'colouring', 'race', 'trace', 'gadgets', 'findcoo', 'spot', 'silly', 'help', 'robot', 'sledge', 'stories', 'more', 'stickers']},
 'games/coin-bag': ['coin-bag', '💰'], 'games/coin-lock': ['coin-lock'],

 # Brief C: game pieces
 **{f'robot/robot-{k}': [f'robot-{k}'] for k in ['front', 'side', 'back', 'hooray', 'dizzy', 'tree', 'rock', 'key', 'flag', 'gate', 'gate-open', 'spring', 'star', 'grass', 'path']},
 'sledge/sledge': ['sledge-sledge', '🛷'], 'sledge/coo-sit': ['sledge-coo-sit'], 'sledge/coo-wheee': ['sledge-coo-wheee'], 'sledge/coo-tumble': ['sledge-coo-tumble'],
 'sledge/snow-spray': ['snow spray'], 'sledge/pencil': ['sledge-pencil'], 'sledge/boost-pencil': ['tool-boost'], 'sledge/finish-flag': ['sledge-flag', '🚩'], 'sledge/star': ['sledge-star', '🌟'],
 'race/top-red': ['race-top-red'], 'race/top-blue': ['race-top-blue'], 'race/top-yellow': ['race-top-yellow'], 'race/exhaust': ['exhaust'],
 'race/gold': ['gold medal', '🥇'], 'race/silver': ['silver medal', '🥈'], 'race/bronze': ['bronze medal', '🥉'], 'race/arch': ['finish arch'], 'race/go-light': ['race-go'],
 'help/tree-kite': ['deck-help-kite'], 'help/kite': ['help-kite-1'], 'help/bonfire': ['help-fire-0', 'deck-help-fire'], 'help/bonfire2': ['help-fire-flicker'],
 'help/fire-out': ['help-fire-out'], 'help/rain-cloud': ['help-rain-0', 'help-rain-1', 'deck-help-rain', '🌧'], 'help/river': ['deck-help-river', '🏞'],
 'help/boulder': ['help-rock-0', 'deck-help-rock'], 'help/lamp': ['deck-help-dark', 'lamp'],
 'help/lolly': ['help-lolly', 'ice lolly', '🍭'], 'help/lolly-melt': ['help-hot-1', 'deck-help-hot'], 'help/lolly-puddle': ['puddle'], 'help/hot-sun': ['help-hot-0', '🥵'],
 'help/hungry-duck': ['help-duck-0', 'deck-help-duck'], 'help/lonely': ['deck-help-lonely', '💛'], 'help/bridge': ['bridge'], 'help/umbrella': ['thing-umbrella'], 'help/bread-slice': ['slice of bread'],
 **{f'actors/{a}': [f'thing-{a}'] for a in ['tiger', 'dog', 'cat', 'elephant', 'giraffe', 'pig', 'frog', 'bear', 'dragon']},
 **{f'actors/{a}-sleep': [f'thing-{a}-sleep'] for a in ['tiger', 'dog', 'cat', 'elephant', 'giraffe', 'pig', 'frog', 'bear', 'dragon']},
 'things/tiger': ['tiger', '🐯'], 'things/giraffe': ['giraffe', '🦒'], 'things/snail': ['snail', 'thing-snail', '🐌'], 'things/dragon': ['dragon', '🐉'], 'things/robot': ['thing-robot', '🤖'],
 'things/helicopter': ['helicopter body'], 'things/rotor': ['rotor'], 'things/rocket': ['rocket body'], 'things/flame': ['rocket flame'],
 **{f'things/{t}': [f'thing-{t}'] for t in ['ladder', 'house', 'tent', 'torch', 'candle', 'bucket', 'snowman', 'cake', 'ice']},
 'vehicles2/helicopter': ['helicopter', 'thing-helicopter', '🚁'], 'vehicles2/rocket': ['rocket', 'thing-rocket', '🚀'], 'vehicles2/digger': ['digger', '🚧'],
 **{f'words/{w}': [f'word-{w}'] for w in ['big', 'giant', 'tiny', 'flying', 'fast', 'swimming', 'lazy', 'spinning', 'upside', 'dancing', 'grumpy', 'hungry', 'noisy', 'glowing', 'frozen', 'ghostly', 'strong', 'rainy']},
 'words/jumping': ['word-jumping', 'kangaroo', '🦘'], 'words/happy': ['word-happy'], 'words/sad': ['word-sad'], 'words/sleepy': ['word-sleepy'], 'words/rainbow': ['word-rainbow'],
 'words/wren': ['bird-wren', 'wren'],
 'birds/blue-tit': ['bird-blue-tit'], 'birds/chick': ['chick', '🐤', '🐥', '🐣'], 'birds/penguin': ['penguin', '🐧'], 'birds/parrot': ['parrot', '🦜'], 'birds/dove': ['dove', '🕊'],
 'birds/robin': ['bird-robin'], 'birds/sparrow': ['bird-sparrow'], 'birds/blue-bird': ['bird-blue-bird'], 'birds/pigeon': ['bird-pigeon'],
 'seek/pine': ['pine tree', '🌲'], 'seek/tulip': ['tulip', '🌷'], 'seek/daisy': ['daisy', '🌼'], 'seek/basket': ['picnic basket', '🧺'], 'seek/squirrel': ['squirrel', '🐿'],
 'seek/acorn': ['acorn', '🍂'], 'seek/pebble': ['pebble', '🪨'], 'seek/butterfly': ['butterfly', '🦋'], 'seek/tennis': ['tennis ball', '🎾'],
 'seek/beach-umbrella': ['beach umbrella', '⛱'], 'seek/shell': ['shell', '🐚'], 'seek/crab': ['crab', '🦀'], 'seek/surfboard': ['surfboard', '🏄'], 'seek/dolphin': ['dolphin', '🐬'],
 'seek/seal': ['seal', '🦭'], 'seek/palm': ['palm tree', '🌴'], 'seek/bucket-spade': ['bucket and spade', '🪣'], 'seek/coral': ['coral', '🪸'],
 'seek/goat': ['goat', '🐐'], 'seek/corn': ['corn', '🌽'], 'seek/wheat': ['wheat', '🌾'], 'seek/farmer': ['farmer', '🧑‍🌾'], 'seek/logs': ['logs', '🪵'],
 'seek/shop': ['shop', '🏪'], 'seek/school': ['school', '🏫'], 'seek/taxi': ['taxi', '🚕'], 'seek/scooter': ['scooter', '🛴'], 'seek/police': ['police car', '🚓'],
 'seek/trolley': ['trolley', '🛒'], 'seek/cupcake': ['cupcake', '🧁'], 'seek/tea': ['cup of tea', '☕'], 'seek/postbox': ['postbox', '📮'], 'seek/traffic-light': ['traffic light', '🚦'],
 'seek/balloons': ['balloons'], 'seek/bench': ['bench'], 'seek/pufferfish': ['pufferfish', '🐡'], 'seek/shark': ['shark', '🦈'], 'seek/jellyfish': ['jellyfish', '🪼'],
 'seek/whale': ['whale', '🐳', '🐋'], 'seek/anchor': ['anchor', '⚓'], 'seek/gem': ['gem', '💎'], 'seek/saucer': ['flying saucer', '🛸'], 'seek/planet': ['planet', '🪐'], 'seek/alien': ['alien', '👽'],
}
# more names for pictures listed above
for f, more in {'things/house': ['house', '🏠', '🏡'], 'animals/dog': ['🐕'], 'animals/cat': ['🐈'], 'animals/fish': ['🐠'], 'words/swimming': ['🌊']}.items():
    M[f] = M[f] + more

# Coo's wardrobe (Brief D): every file in coo/ by its own name
for f in sorted((ROOT / 'public/art/coo').glob('coo-*.webp')):
    M[f'coo/{f.stem}'] = [f.stem]

out = {}
for f, keys in M.items():
    assert (ROOT / 'public/art' / f'{f}.webp').exists(), f
    for k in keys:
        assert k not in out, f'{k} is used twice'
        out[k] = f + '.webp'
        if len(k) == 1 and not k.isascii(): out[k + '\ufe0f'] = f + '.webp'   # with and without the emoji variation mark
(ROOT / 'public/art/art.json').write_text(json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True))
print(len(M), 'pictures,', len(out), 'names')
