# Voice lines for Google AI Studio

Every line the app says, split into pieces that it joins together ("Where's the…" + "dog"). Each piece is
recorded once. A line is spoken in the recorded voice when every piece of it has a recording; otherwise the
phone's own voice says that line, so batches can arrive one at a time.

## How to record

1. Open **Google AI Studio → Generate speech** (single speaker). Pick one warm voice and keep it for every batch
   (Sulafat, Leda, Aoede or Achird are good to try).
2. Paste this into the **style** box, the same for every batch:

   > Read each line on its own, slowly and warmly, like a kind British children's TV presenter talking to a
   > toddler. Smile as you speak. Leave a clear two-second silence after every line. Don't add any words.
   > Lines ending in "…" are the start of a sentence: say them as if the sentence carries on.

3. Paste one batch (one line per line), or several, generate, download it and send it to Claude. Claude cuts it
   into one clip per line with `scripts/cut-voice.py`, which finds each line by ear even without long pauses.
4. Check Google's terms on using generated audio in an app before release.

Tip: phonics letter sounds (the "sss" in sun) are better recorded in your own voice; your own voice works for
everything if you'd rather.

**Recorded:** batches 1 to 8 (all in one reading, cut by `scripts/cut-voice.py`). Batch 9 still to record.

## Batch 1: words (part 1)

aeroplane
apple
apples
baby
ball
balloon
balloons
banana
bath
bear
bed
bee
big
bike
bird
biscuit
boat
book
bread
breakfast
brush
bus
car
carrot
cars
cat
chair
cheese
chicken
circle
closed
coat on
cold
cow
cross
cuddle
cup
day
diamond
dog
door
down
duck
ducks
ears

## Batch 2: words (part 2)

egg
elephant
eyes
fast
feet
fire engine
fish
flower
fox
frog
get dressed
grapes
hair
hand
happy
hat
heart
horse
hot
ice cream
juice
kite
ladybird
ladybirds
lion
loud
milk
monkey
moon
mouse
mouth
nappy or potty
night
nose
octopus
off
on
open
out the door
oval
park
pasta
pig
poorly
pyjamas

## Batch 3: words (part 3)

queen
quiet
rabbit
rainbow
rinse the brush
sad
scared
seed
sheep
shoes
shoes on
shoot
short
sleepy
slow
small
socks
spoon
square
star
stars
story
strawberries
strawberry
sun
surprised
tall
teddy
teeth
toothbrush
toothpaste
tractor
train
tree
triangle
umbrella
up
van
wake up
water
yo-yo
yummy
zebra

## Batch 4: animal and vehicle sounds

Woof woof!
Meow!
Moo!
Oink oink!
Baa!
Quack quack!
Neigh!
Cluck cluck!
Ribbit!
Roar!
Toot!
Ooh ooh ah ah!
Tweet tweet!
Buzz!
Grr!
Beep beep!
Beep!
Choo choo!
Neeeow!
Ring ring!
Brrrm!
Nee naw!

## Batch 5: questions and joining words

Where's the…
Where's…
Find the…
Find…
Who says…
Who feels…
What's the opposite of…
That's the…
That's…
Yes!
the…
says…
and…
then…
is for…
That face is…
Let's count the…
What comes first?
What's next?
Not yet. What comes before that?
Morning.
Bedtime.
Teeth.
Going out.
Planting.
Well done!
You found them all!
Let's write…
capital…
red
orange
yellow
green
blue
purple
pink
brown
black
white
circle
square
triangle
star
heart
diamond
moon
oval

## Batch 6: Build & race, Gadget workshop

Three
Two
One
Go!
You won! Brilliant driving!
Second place! Well done!
Third! Great racing!
The red car
The blue car
The yellow car
Draw a longer road first!
Build a machine to take the ball to the green flag
Build anything you like!
Here is a car with a bumper. Press Go!
Add a wheel first
Build inside the dashed box
You did it! The ball is home!

## Batch 7: Coo

Hello!
Hello there!
Let's learn!
Let's play!
Peekaboo!
Hooray!
Brilliant!
Clever you!
Have another go!
Oops!
Your turn!
Tap the picture!
Bye bye! See you soon!
Night night!

## Batch 8: numbers and letters

One!
Two!
Three!
Four!
Five!
Six!
Seven!
Eight!
Nine!
Ten!
A
B
C
D
E
F
G
H
I
J
K
L
M
N
O
P
Q
R
S
T
U
V
W
X
Y
Z

## Batch 9: new games (Find Coo, Spot them all, Silly words, Coo needs help!, Robot route, Sledge ride)
Until these are recorded the phone's voice says them.

Where's Coo?
Can you find all eight things?
You found Coo! Peekaboo!
That bird isn't Coo! Look for his scarf
Found it!
You found them all! Brilliant!
Pick a thing, then pick words to change it!
Make it!
Hmm, that didn't help.
Try something else!
Coo's kite is stuck up the tree! What could get it down?
It's too dark for Coo to see! What could help?
Oh no, the bonfire is too big! What could put it out?
It's raining on Coo! What could keep him dry?
Coo wants to cross the river. What could help?
It's so hot, Coo's ice lolly is melting! What could cool it down?
The duck is hungry! What could it eat?
A big rock is in Coo's way! What could move it?
Coo is lonely. Who could play with him?
Help the robot get to the flag! Put arrows in a row, then press Go
up · down · left · right · jump · two times · three times
Got the key!
Hooray! The robot made it!
Bump! Try a different way
Not there yet. Add some more
Draw a hill from the flag, then press Go!
One star! · Two stars! · Three stars! · All four stars!
Whoops! Off the edge. Draw some more!
The sledge stopped. Draw a steeper hill!

Describing words, each on its own: big, giant, tiny, flying, jumping, fast, swimming, lazy, spinning, upside-down,
dancing, happy, sad, grumpy, sleepy, hungry, noisy, rainbow, glowing, frozen, see-through, rainy, strong, and, a, an
