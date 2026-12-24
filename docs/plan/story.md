# The story

**The story as it is now, in short: the numbered beats on each island's page (`docs/islands/`), in order in [GAME.md](../GAME.md).** This is the long version, to look things up in.

Everything Oscar decided about the story's thread, the films and the climbs, in the order it was written down. Later sections refine earlier ones: where two disagree, the later one is what is built. Where each island's own toys and characters are decided, see `docs/islands/<island>.md`.

**The story's first act, built 2026-11-27** (the thread put back in, from the start to the hatching; `tests/t-paper-play.mjs`, parts `egg`, `witch`, `hatch`):

- **It begins at the beginning** (`set-huis.js`, `dream` in `story.js`): night at home, both sisters asleep, the shared dream of an egg that hatches in a paper cloud, then morning. No unicorn yet. The sister button (her sister's face) swaps Anna and Fenna; the other one sleeps at home. The bare link starts here; `?set=...` still looks at one island with everything open.
- **The mirror in the bedroom** (2026-11-29, Oscar: "a mirror where we can change the hair style, hair color and also gender for the active character", so friends' children can play themselves): a standing mirror against the back wall beside Fenna's bed (the room is wider for it: 7.2 instead of 5.4, the beds a little closer to the lamp); she shows in its glass when she comes near; a tap opens a sheet like the shop's (`mirrorui.js`), pictures only: girl or boy (a T-shirt and blue shorts; a bought dress colours the shirt), five skins, six ways to wear her hair (ponytail, two bunches, short, long, curls, a bun), glasses, seven hair colours. Each sister keeps her own look, saved with the game. The look is colours and pieces on the doll's same joints (`kids.js` `setLook`), so every pose, ride, bed and dance follows; the default draws today's Anna and Fenna pixel for pixel. Sheet: `game/looks.html`; test: `tests/t-paper-mirror.mjs`. **The rocking unicorn** (hobbel.js, Oscar: something for the free corner left of Anna's bed): a paper card on wooden rockers; a tap and she climbs on in her riding pose, pushing in time (stick, arrows, a finger beside her) rocks it high, it neighs at the top of a big rock, a tap on her hops her off; her unicorn waits beside it.
- **The sisters play together** (2026-11-29, Oscar: "more moments/interactions where both girls are doing something ... throughout the game"; besides the seesaw, the tower and the feast): her sister comes running by herself when the girl starts, and runs home to bed after (`sister.js`: one moment has her at a time; off the island she is in bed at once). **Snow:** her first snowball and her sister comes; she scoops her own, answers every throw with one back (walking on dodges it), plops down giggling when hit, now and then hops out of the way. **Meadow trampoline:** she climbs on from the other side and bounces too; whoever lands while the other is down in the mat throws her up extra high. **Forest picnic:** she sits across the cloth and eats an apple or a nut along with her. A tap on her sister while she is out: a hello. Test: `tests/t-paper-sisters.mjs`.
- **The egg's cave** (`set-hol.js`): in through the dark mouth in the forest's rock. Three things to work out (light three mushrooms and the vines lift; roll the stone onto its plate and the stone door sinks; lift the three stones out of the groove so the water runs to the wilted flower: it drinks, stands up and blooms, and the petal door opens (Oscar, 2026-11-29: the sunbeam on a crystal was too hard for the girls)), and the egg in its nest. From then on the egg hops along behind her (`quest.stage` `'ei'`).
- **The witch of the forest** (`folk.js`, in the clearing): before the egg only her pot stands there, cold and empty (Oscar: she should only appear once we have the egg); when she first comes near with the egg, the witch appears in a puff of stars and shows what her potion wants: a flower, an apple and water from the can. With all three in the pot it boils over in stars and the potion is hers. **The brambles on the bridge to the meadow now bloom for the potion, not for the can.**
- **The egg hatches** (`star` in `critters2.js`, on the meadow): a warm little star sleeps on the hill until the egg comes along; then it is shy and hops away twice (hill top, lower down, by the crossing). The third time it stays, flies to the egg and circles it; the egg cracks, opens, and the unicorn is there and follows her. The hatching is a moment to watch: she stands still facing the egg while the camera pushes in low and close (the meadow's span 15 to 6), and glides back a little after the unicorn is out.
- **Musicians**: a guitar girl on the beach, a harpist hidden in the forest, a flute boy on the meadow's east lawn by the sleeping giant, a trumpeter at the castle gate; each silent until tapped.
- So the chain is now: **dream -> egg cave -> witch's potion (brambles) -> the meadow: the star hatches the egg -> snorkel -> hookshot -> the beach.**

**The story's second act, built 2026-11-27 (evening)** (Oscar: "once we have the grown unicorn, can we ride it? we need to add quest where we find wings for it and then we can fly it"; tests `ride`, `wings`, `fly`, `savewings`):

- **Growing:** the rainbow tree in the rainbow island's middle (pastel crown, rainbow fruit hanging under it; `rainbowTree` in `wonders.js`). Shaken, it drops a rainbow fruit; given to the baby unicorn she grows into the big unicorn (a moment with the camera close). The story stage stays `'baby'`; growing, wings and feathers live in `gear` (`grown`, `wings`, `feathers`), saved with the rest.
- **Riding:** with the big unicorn, a round button bottom right (her head) puts the girl on its back and takes her off again; riding is a way of walking (faster), not a toy; a toy or a door gets her off first.
- **The wings:** once grown, the owl (forest), the gull (beach) and the parrot (rainbow island; the castle is reached only by flying, so its feather could not be there) each let a feather drift down at a tap (again while it is still missing); feathers she has show after her coins; the witch, her potion done, wants all three and brews them into wings (`FIGS.groot` has no wing, `FIGS.grown` its folded wing).
- **Flying:** riding with wings, a second button (the wings) takes them up high with big paper wings beating, the camera wide; in the air a tap is only where to fly, over the water too, over the outdoor islands only, no doors; the same button lands on the nearest ground. While flying it is the only button.
- `?set=...` links start with a grown, winged unicorn, so flying can be tried at once.

- Still ideas: a lagoon at the beach out to the seal's rock; a spot of bubbles where she dives into a cut-paper sea seen from the side; more things for the hookshot to catch (he said it would be funny if it works out: tell me what it should grab).

## The castle: the end of the story (Oscar, 2026-11-28)

"for the castle ... its like the end of the game and right now we can sit on the throne in the castle and thats it? ... take
some inspiration from paper mario games ... some puzzles (appropriate for my daughters of course). and some sort of magical
interaction (dont rush it please). and then like a feast with all the characters from the entire world. and the girls dancing
... and then they get tired and fall asleep. and the unicorn flies them home and brings them to bed. and then a new cycle
starts where they dream about an egg."

How it goes (first version, 2026-11-28; each step is something she does, never something to read):

1. **The hall is asleep.** In through the castle's gate: the great hall is pale and quiet, the banners grey. At the back a tall
   golden door with three empty star-shaped sockets above it. Somewhere a little castle kitten.
2. **Three small puzzles, each a star for the door** (toddler-sized: no fail, no timer, everything answers a touch):
   - *The crooked paintings*: three portraits (her unicorn, the little dragon, the peacock) hang askew or upside down; a tap
     turns one a quarter; when all three hang straight their faces smile and a star flies to the door.
   - *The shapes*: a star, a heart and a moon, paper blocks lying about the hall; three stands with the same shapes on top.
     She carries a block (a tap) to a stand (a tap): the right one clicks in with a sparkle, a wrong one wobbles and waits.
   - *The kitten*: hides behind one of three things (a big vase, a chest, a curtain) with its tail peeking out; a tap there
     and out it pops; three times found and it brings her the last star.
3. **The magic.** With three stars in, the golden door swings open: up to the top of the tower, at night under a sky full of
   paper stars. Her unicorn's horn glows. One star shines brighter: she taps it, and a line of light runs to the next that
   lights up; star by star she draws a big unicorn in the sky. Then it comes alive: a shooting star, the picture glows, magic
   rains down, and the camera goes far up and back.
4. **The feast.** Back in the hall everything unfolds like a pop-up book: colour runs into the banners, a long table rises
   from the floor, and one by one everybody from the islands pops up round it (the baker, the painter, the musicians, the
   shopkeeper, the witch, the gardener, the fisherman, grandma, the ice cream man, the candy floss lady, animals...). Food
   on the table to tap and eat. Her sister is there too.
5. **Dance mode.** A tap on the music box: a happy dance tune, and everybody dances (hops, turns, sways); when the music
   stops, everybody freezes (a freeze dance); a tap and it plays again. After a few dances: yawns.
6. **Home to bed.** The candles go low; the girls sit by the fire and their eyes close. The picture dips to dark. Their
   unicorn flies them home through the night, slowly, over the sea and the islands (a wide, quiet shot), to the house and
   into bed. A dream cloud: a new egg. The story begins again (her clothes, coins and tools stay; the unicorn will hatch and
   grow again).

**Second version (Oscar, 2026-11-28):** "the castle when entering needs some sort of hall with some characters with
funny/cute interactions (like a knight, a jester, a lady). then a room that leads into the treasure room with some coins ...
and then a door to a stairway ... maybe circular stairs ... with a camera movement we should get a sense of scale that we are
really going to climb up some tower. then everytime we go up a part we need to do some puzzle. maybe it gives us a key to open
a gate ... right now we just have a room with three puzzles in there and its cramped and difficult to click on things because
the unicorn is in the way ... the dance should really be like all the characters forming an audience cheering for our main
characters (the girls, the witch, the unicorn) dancing in the middle". So the castle is now four rooms in a row:

1. **The great hall** (set-kasteelzaal.js): the knight, the jester and the lady, each with three funny things that come one
   tap after the other (the knight's visor clangs shut and he stumbles about blind; the jester cartwheels and walks on his
   hands; the lady blows a kiss and a heart floats over to her). The golden door at the back opens when she comes near.
2. **The treasure room** (set-schatkamer.js): heaps of gold that slide and jingle, three chests that fly open and give coins
   (full again every story round), a crown that floats onto her head, gems that ring. A little door at the back.
3. **The stair** (set-kasteeltrap.js): a round tower cut open at the front, a spiral of steps round an open well, four turns
   high. Coming in, the camera looks up the whole tower and back down to her. Her unicorn waits at the bottom, by the door.
   A portcullis at the start of turns 2, 3 and 4; a puzzle on each landing gives the key (the paintings, the kitten, the
   shapes, which go into the last gate's lock themselves); the key flies in, turns, the gate rattles up and the camera looks
   up the next turn. The steps over each other are floor only near her height (paper.js floorAt `band`), and the steps in
   front, higher than she is, fold out of the camera's way.
4. **The top** (set-kasteeltoren.js): the magic, as before. Then straight to the hall: the feast unfolds.
5. **The party** (2026-12-03, Oscar: "combining the feast and the dance"): the tables and the food stay, nobody eats; the
   music starts as soon as the hall has unfolded and everybody dances where they stand (placed so nobody is inside a table).
   In the middle the girls and the two unicorns, the witch by the table. Each of the girls and the witch gets a solo at the
   front and centre while everybody cheers (ours: two flips, a headspin, a twirl into the air and a cartwheel down). In the
   film all three in one dance; with the music box one a dance in turn, freeze when the music stops, three dances, then the
   sleepy end as before. Also that day: the last line of the stars waits for a tap on the first star; the girls hop on and
   off the unicorns in an arc instead of at once; at home the quiet room lasts a few seconds longer before the dream.

**Third version (Oscar, 2026-11-28, after playing it):** the courtyard "feels random"; the hall "small and besides the three
characters not much to do. maybe lift the camera"; "the gold piles ... should be paper style. and when we interact we get
coin"; the crown and the chests paper style too; on the stair "the stairs in front of the camera just disappear which makes
it look weird. the puzzles are cramped. we should have like separate puzzle rooms and we get rewarded a key that we drag to
the gate"; "at the top, we should have a nice view of the island. the outline ... does in no way resemble a unicorn"; both
girls dancing, then asleep lying down, the unicorn flying (wings) them home, standing by the bed and walking out, "only then
do they start the dream. make sure it doesnt feel rushed". So:

- **The garden** (set-kasteel.js): one plan mirrored on the gate's axis: a round court with the golden ball, a long avenue
  south, a cross avenue east-west, two box-hedged rose beds in rows, cones lining the avenue, the peacock's checkerboard lawn
  west and the carousel east, cypresses in pairs.
- **The hall**: a higher camera; the king on his throne (cards6.js `koning`, drawn sitting: a tap and he waves, laughs, dozes
  off); her own little chair beside the dais (she sits, a fanfare, the king waves, the castle's people bow); at the feast the
  throne stands at the head of the hall and he claps along and dozes off at the end; the chandelier swings at a tap.
- **The treasure room**: gold heaps of stepped gold card with paper coins, a coin a tap (five a heap each story round); paper
  chests; the shop's paper crown, worn as part of her drawing while she twirls. The unicorn waits by the door.
- **The stair**: a higher camera following her up, so no step folds away (one hanging right over her goes see-through). A
  door on each landing to a puzzle room of its own (set-kasteelpuzzel.js: the paintings, the kitten, the shape box; on 2026-11-29 Oscar swapped the last two for the story blocks, egg to baby in order, and a footstool pushed against a toy chest as a step up to a key on a high shelf; on 2026-12-04, "maybe a second object to push would be nice ... its the last puzzle", a stair of three: the blue toy block against the taller chest, then the stool against the block, and the shelf a little lower so her hands reach the key); the
  puzzle gives a key in the gate's colour (castlekey.js), she carries it out and it is dragged with a finger to the lock (a
  tap on the gate does it too). Keys are `sleutel-k` in the purse, so they survive the door.
- **The top**: the first time up each round, a slow look from the castle's top over the garden and the sea; the stars draw
  her whole body, from her own drawing.
- **The ending**: slower everywhere (the feast unfolds in about eleven seconds, three dances of nine, a round of applause,
  a sleepy part of sixteen seconds, a flight of twenty-four); the girls lie asleep on red cushions (kids.js napL/napR); the
  wings beat on the flight; at home the unicorn stands by her bed, bends to her, and walks out before the dream begins.

## The story, second take (Oscar, 2026-11-28; built the night of 28 to 29 November)

Oscar: "the more i think about it the weaker the story feels ... there's no real purpose in going to the castle. no real
problem to solve". A first draft (a mama made of stars, growing on each island's food, the companions as wrong mamas) and
a second agent's ideas were turned down. What he decided, and what was built that night (each a commit of its own):

- **The baby stays a baby the whole game** ("my girls like the baby unicorn"; the big one takes too much room in the rooms)
  and **carries one girl** ("the baby unicorn can definitly carry one girl"): the ride button is her head from the moment
  she hatches; the witch's wings are little wings on the baby (`figures.js` `babyWings`, `wingAt`, `seat`). No growing:
  the rainbow fruit is just a fruit. Old saves where she had grown come back as the baby.
- **The grown unicorn is her mama**: a figure of the stage (`paper.js` `mama`, `S.mama()`), shown only where a set says.
- **The start as built**: the dream of the egg and the unicorn hatching, the egg's cave.
- **The giant pumpkin** (his pick from the ideas): the witch's growing potion went wrong in the night and one of her
  pumpkins, as big as a house, sits on the bridge to the meadow (`pumpkin.js`; the brambles are gone). Her **shrinking
  potion** wants, as he asked, **the red mushroom with white dots** (the forest's boar piglets root it up; it first stood in the clearing), **something only in the
  treehouse** (the tiniest acorn, which the squirrel picks out of its store in the treehouse room) and grandma's smallest
  button (`potion.js`, three new cards). What she finds flies into her row by the coins (it survives doors and saves); a
  tap on the witch and in it goes. She brews, tastes, and her own hat shrinks to a thimble for a while (`story.js`, four
  more witch frames). Poured over the pumpkin: it shrinks with a squeak and hops to the side of the bridge.
- **The hatching: putting the sun to bed** (his pick): a nest on the meadow hill's top glows while the egg is still to be
  brought; the egg hops in; by day a big paper sun with a sleepy face hangs over the sea behind the hill and three taps put
  it to bed (the sky button works too); in the dark the egg glows, knocks and cracks, and the baby is there (`hatch.js`).
  **How it hatches** (2026-12-24, Oscar: the cracking "looks very childish"; the hug "quite low effort"): one set of drawings,
  `hatchegg.js` (sheet: `hatching.html`), for the nest and, shorter, for the dream. A crack runs on through the shell with each
  knock, a bit falls out, an eye looks out, a horn comes through the top, she stands up with the top of the shell for a hat,
  shakes it off and jumps out; no flash, no burst of confetti. The shell stays in the nest. Then the hug, **in turns**: the
  baby trots to the girl, who goes down on her knees with her arm round its neck while it leans into her, and then to her
  sister; who is not hugging waits with her hands together.
- **The look up** (his idea): then the camera looks out east with them, low, at the stars and the castle far off with a warm
  light at the top of its keep; she wags, hops, tries to fly there and plops on her bottom. That is why the castle, and
  why wings. Then morning.
- **The feathers** (his yes to the episodes, `feathers.js`): on the beach the gull steals her ice cream and sits with it on
  the red parasol by the cart; scared, it drops it and its feather. On the candy island the parrot plays back what she
  drums on four candy drums; after three tunes its feather comes. The owl's is still a tap.
- **The end** (his words: "at the top of the castle tower in the end we make the mama grown unicorn appear. she lands next
  to us. then baby and moma take anna and fenna down for the feast and dancing"): when the stars' picture comes alive,
  mama steps out of it and glides down to the tower beside her baby; they nuzzle; the sister comes up the stair; one girl
  on each unicorn, they fly down to the feast. Mama stands beside the king and dances in the middle.
- **Falling asleep is new** ("i dont like how right now there appear like red beds all of a sudden and the fallping asleep
  is looking wierd ... we could even play with camera"): no cushions and no lying cards; the girls sit down at mama's
  feet, lean on each other and fall asleep under her bent head, the baby close by, the ring nods off, and the camera rises
  slowly from close and low up over the whole candle-lit hall. Then mama and the baby fly them home, one girl each; at home
  both stand by the bed and walk out, and the dream comes.

Tests: `tests/t-paper-story.mjs` (`ONLY=hatch|potion|feathers`, pressing things where they are on the 750 x 313 screen),
`tests/t-paper-ending.mjs` (`ONLY=tower|sleep`), `tests/t-paper-round.mjs` (an old save from when she grew; the falling-asleep
point; a second story round in the same sitting). The old `witch` and `hatch` parts of `t-paper-play.mjs` are gone (they
tested the brambles and the star). Every story point in the `?test` book loads.

Fixed after checking it as she meets it: the pumpkin is only small once the potion is poured (a reload no longer skips it);
a second round in one sitting starts clean (pumpkin, sun, the tower's stars, the parrot's count); night hatches the egg
only near the nest; if day comes back before it hatches, the sun comes up again; the witch takes the three things only when
all three are found (till then she shows what is missing); a tap on the gull while its feather is wanted shows an ice
cream above it, a tap on the parrot makes the drums play a little by themselves; every tune the parrot copies counts.

The full `t-paper-play.mjs` run: 415 ok. What fails also fails on the code from before that night (the swing's flings, the
hen and the ducks; the house's doorstep lands in the same place on both) or is by design (the trumpeter at the castle can
only be flown to); the treasure-room coins were not compared.

**Redone on 2026-11-29 after Oscar played it** ("theres no kind of indication that its related to the potion at all";
"the sun appears blurred"; "the hatching is way too fast and doesnt feel magical"; "when looking up the sky its not
clear at all what we are looking for/at"; "shes too far in front and her legs need to go down a bit"):

- **Thought bubbles** (`bubble.js`): a paper cloud card with a picture in it, over somebody's head, as sharp as she is.
- **The pumpkin** is a paper honeycomb pumpkin, big and small (card slices round its middle). Tapped without the potion she
  walks up, bonk, and thinks of the potion. With it, the camera comes close, the bottle floats out of her hands up over the
  pumpkin and tips, pink drops fall on it, it sparkles, and then it shrinks.
- **The witch shows what the potion does**: the camera comes close; she takes off her hat and puts it on the ground, tips
  the bottle over it, and it shrinks to a thimble; then she thinks of the big pumpkin (a bubble); then she pops the little
  hat on and gives the potion (`story.js` four hatless witch frames and her hat as a card).
- **The sun** hangs close behind the hill's top, sharp, with a face: the first tap it yawns, the second its eyes close,
  the third a paper cloud tucks it in and down it goes.
- **The hatching** takes about twelve seconds: fireflies circle the nest, a music box, the egg glows in heartbeats, rocks
  three times, cracks with light shining out, the horn and ears peep out, then a flash and the baby.
- **The look up**: she wags and a bubble over her shows the castle; a whoosh and a cut to the real castle from the sea, its
  window glowing warm; a cut back; she tries to fly, plops down, and a bubble shows wings. (The castle says where its keep
  is: `S.shared.keepAt`.)
- **Riding** has its own pose (`kids.js` 'ride'): astride, the near leg hanging down the unicorn's side, sitting further
  back.

**And on 2026-12-17** ("when we reach the top the camera sort of shows sky above us ... dont do it"; "when we put egg in
the nest, a cutscene style should start s.t. we are no longer able to move but the player should manually press the sun a
few times"; "after the girls have cuddled the baby unicorn, the camera instantly moves to show the sky ... a smooth movement
of the camera would be preferred"; the sister "just kinda randomly appears ... make her climb too ... only show us how shes
climbing the final part"):

- The camera up a climbing wall looks at a height of its own (`climbwall.js`, `fy: 0`): on the upper tiers it used to count
  the tier twice and look into the empty sky.
- The egg in the nest starts a film (film bars, `hatch.js` `watch` with `lets`): she stays by the nest, only the sun
  answers a tap, until the hatching and the hug are over. She stands north-west of the nest now.
- Her sister climbs the last wall: she starts as high on it as she can while still out of the picture (about a second of
  climbing), pulls herself over the lip and runs to the nest. When it is all over she walks to the wall, climbs down out of
  the picture and goes home.
- From the hug to the stars there is no cut: the camera glides round while the three walk to their places side by side
  (clear of the nest), and the first star waits for it (`mountain.js` `LEAD`). The cut back to them facing south stays.
- The egg hops into the nest in one arc instead of being put there.

**And again on 2026-11-29** ("make it smoothly fall down from above ... no need to show the castle yet ... add like a mountain
thing we can climb ... a constellation lighting up one star at a time ... the unicorn shown the thinking bubble with the
wings ... the wings are not cute"):

- The sun is lowered in from above on its thread when the egg is in the nest, and sinks at an even pace, a little per tap.
- After the hatching no castle: the baby hops, a heart, and the morning comes.
- **The mountain** (`set-wei.js`, `mountain.js`): the waterfall's cliff can be climbed, stone steps up its east side, ledge
  by ledge (its old invisible wall is gone). At the top, evening comes, she and her unicorn stand with their backs to us, the
  camera low behind them, and star by star (a note each) her mama's unicorn lights up in the sky; then the day comes back.
- **No see-through figures** (Oscar, 2026-12-01: "since when do we get transparancy when character is behind something? i
  never asked for it"). A pale copy of her showing through rocks and walls was added for his "the character dissapears behind
  stairs and mountain parts" and is gone again: where she is hidden, fix the camera or the set. The climb's three shots look
  up a little less steeply for it; `tests/t-paper-mountain-hidden.mjs` measures how much of her the mountain hides, up and down.
- **The star picture** (`constellation.js`, his: "the constellation self intersects and doenst look like a unicorn at all"):
  16 stars round mama's own outline in order (horn, nose, chin, chest, front leg, belly, hind leg, tail, back, ear), so
  the lines never cross; when the last one is lit her drawing glows in faintly inside. The same picture on the castle's tower.
- ~~**At the meadow's east end**, while she has no wings, the baby looks east and thinks of wings (a bubble).~~ Gone, with
  its lookout of planks (Oscar, 2026-12-01: "it looks like a jetty but it doesnt behave as such. get rid of that lookout. its
  no longer part of the storyline"). The meadow's one jetty is the rustic one in the south-east.
- **Round wings** everywhere (`wing.js`): the folded ones on the drawings, the beating ones, the fly button, the bubble.

**Meeting the witch, 2026-11-29** (Oscar: "the mushroom in the forest after getting the egg is way too easy to find ... paths
meet but nothings there. when having picked up the mushroom and getting close to witch it is automatically given to her and
things just happen so fast its difficult to understand. i think the things to find for the witch should not be findable
before we have encountered the witch. and encountering her should have some special cinematic elements to it ... then she
should have thinking bubbles for the items we need one by one. and when we come back to her later, the missing items could
be shown like they are now"):

- **Nothing for the potion before she has met the witch** (`gear.metWitch`, saved first, cleared each new round; an old save
  with a find or the potion counts as met). Before that, the piglets only squeal, the squirrel only hops, grandma only waves,
  and a bonk on the pumpkin made her think of the witch, not of a potion she has never seen (since 2026-12-24 she thinks
  "...", see "The drawing in the cave" at the end).
- **The first meeting is a little film** (`folk.js` witch, mode `meet`, about 14 seconds): dark film bars slide in and the
  buttons step aside (any toy with `cinema: true`, `paper.js` `filmBars`); she walks to the front of the pot; the house's
  window glows and the chimney puffs lilac; the cold pot lights itself, bubbles, and six notes rise; pop, the witch jumps out
  of the pot and lands beside it, glad to see the egg; the camera steps back and she thinks of the three things one bubble at
  a time, **each thing beside who has it** (`potion.js` WISH: the mushroom and a piglet, the acorn and the squirrel, the
  button and grandma).
- **The mushroom** is rooted up by the boar piglets (a tap on them: snouts in the earth, earth flies, pop, the red mushroom,
  and it flies to her row). The clearing where the paths meet is empty again: something for it is still to be picked.
- **Coming back** she hops and shows what is still missing as cards over the pot, as before. With all three in her row she
  beckons; a tap and she walks to the front of the pot, the film bars come, and each thing flies from her up into the pot one
  by one (a splash, a new colour) before the brewing; the whole potion-making is in film bars.
- Story points: "The witch, with the egg (meeting her)" and "The witch met: nothing found yet". Test: `t-paper-story.mjs`
  `ONLY=potion`.

**The forest's crossing, 2026-11-29** (Oscar: "a signpost would be nice but it needs more. its just a weird place. you can
redesign some paths and whatnot"): the bridge path used to end at a bare lawn, the cave path began again beside it, and the
stones east began in the trees. Now (`crossing.js`, `set-bos.js`):

- **The old silver beech** stands in the middle of a round clearing in a ring of trodden earth, and every path starts at the
  ring: from the bridge, up to the cave, stones west to the cabin and **on to the witch's corner** (her place had no way to
  it), and stones east to the orchard (and on to the oak as before). No trees in front of it on the camera's side, and a shot
  of its own that comes a little closer.
- **A signpost** at its foot, one paper card: four boards with pictures, no words: the egg (the cave), the witch's hat, the
  treehouse, a little house (the village).
- **Hide and seek** (the forest's "hide and seek in the bushes", whose bushes stood there as grey balls): a tap on the beech
  and she turns her back, leans on the trunk and counts ten notes, the camera close on her, while her sister runs in and
  crouches behind one of the four bushes round the clearing. Near the right bush it rustles and the top of her head peeks
  over. A tap on a bush: she walks over and looks; the wrong one, a little bird flutters out and her sister giggles and
  peeks; the right one, her sister jumps up laughing (a coin the first time). She waits by the beech for another round, and
  runs home when the girl walks off. Test: `t-paper-story.mjs` `ONLY=crossing`.

**Not done yet, or to look at:**

- The storyboard page from the evening shows the old star story; it is stale.
- New cards were drawn in code that night (mushroom, acorn, button, the witch's tiny hat, the baby's folded wings, the sun's
  face): worth a look on the sheets, and helpers may redraw them per STYLE.md.
- The sky look's camera was tuned on the 750 x 313 phone picture: the castle sits at the left, partly behind a tree.
- The dream is as built (Oscar: keep it); nothing in it points to the hill yet, only the nest's glow does.
- Whether mama should stay somewhere in the world after the first round (now she is only at the castle's end).

## The story without the hookshot (Oscar, 2026-11-29)

Oscar: "the part on the meadow with the hookshot is fucked. no hint at all for the kids they need to enter the waterfall.
also, we get two items really close after one another. the hookshot is only used once ... every island has something
memorable. and every item is memorable." Of the proposed story line he kept everything but the hookshot ("i dont like the
hookshot i guess. but the snorkle at the red cross yeah"), wanted "something else to be able to use the boat", found the
proposed secrets for the waterfall cave lame, and asked for a side view when diving. Built that day:

- **The gap in the beach bridge**: red and white tape at each lip; a tap and she climbs on her baby, who leaps it with her
  in a big arc (`leapGap` in `gear.js`). Before the hatching she looks at the gap and thinks of the baby.
- **The snorkel** lies in the red cross's treasure on the beach (`beach2.js`), not with the otter any more.
- **The boat has no oars** (`boat.js`): a tap and she walks out and thinks of them under the waves (a bubble).
- **The dive** (`set-duik.js`, a room seen from the side): with the snorkel she swims onto the ring of bubbles by the
  pier's head in the bathing bay. Under the pier: cut-paper water in layers, light from the surface, the pier's posts
  with weed and mussels, seaweed that sways harder at a tap, a school of fish that darts apart, a clam with a pearl (a
  coin, once). She swims with the stick, the arrows or a finger beside her, lying along the water, mask on; the baby
  paddles after her. A crab sits on one oar and a ray lies on the other until tapped; she takes both, and swims up at
  the surface to be back at the beach. Now the boat goes.
- **The owl's feather** comes at night (`owlHoots` in `feathers.js`): by day she thinks of the moon and the sky button
  wiggles; at night the girl hoots back to her three times.
- **What is next** (changed 2026-11-30, Oscar: the baby's hint at every tap was "too easy"): the fortune-teller cat in her
  purple hut in the village (`fortune.js`, `set-kat.js`) shows it in her crystal ball: the egg, the night, the treasure, the
  oars, the boat, the missing bird, the witch, the castle (`houseHint` in `paper.js`). A tap on the baby gives no hint.
- **The waterfall cave** keeps its crystals; its chest gives coins. Its secret (2026-12-01): the giant's bell, see below.
- So the chain is now: **dream -> egg cave -> witch's potion (pumpkin) -> the meadow: the sun to bed, the hatching -> the
  baby leaps the gap -> the beach: the treasure (snorkel) -> the dive (oars) -> the boat and the rings -> the candy island
  -> three feathers (gull, parrot, owl at night) -> wings -> the castle.**
- Not done yet: the snorkel's other dives (the village pond: the fisherman's lost boot), the otter showing the way under
  the waterfall, the cave's secret. Test: `tests/t-paper-dive.mjs` (`ONLY=gap|snorkel|dive|owl|hint`).

## The parrot takes the oar (Oscar, 2026-11-30)

He did not like the feather quest: all three feathers could be found at once after the hatching, nothing kept her on the
candy island, and the witch only came in at the end. The plan he liked: something starts on the candy island and she
cannot leave till she has it; the feather there makes her think of the witch; the witch tries it, shows one feather is not
enough, and sends her for the gull's and the owl's. Built so far, as a prototype he approved ("the stealing the oar part
is awesome"):
- **The boat is cut from card and has one oar** (`boat.js`): painted card sides with white cut edges, the bow swept up, a
  floor and two seats; she rows with one oar on her side. Under the pier there is one oar too, under the crab (`set-duik.js`).
- **The grab** (`parrotoar.js`): when she comes near the boat at the candy island's jetty while the parrot's feather is
  wanted, the camera goes to the boat: the parrot tugs the oar out, tumbles over backwards, and drags it (it is twice its
  size) walking backwards to the candy drums, now by the jetty.
- **The drums**: it plays them with the oar held by its end, swung up over its head and slammed on the drum two along. She
  plays a tune, it bonks it back; after the third it drags the oar to the boat, shoves it in, and its feather drifts down.
  Till then a tap on the boat makes her think of the parrot (`gear.parrotOar`, cleared each round).
- **The parrot's feather points to the witch** (`paper.js` featherFloat): picked up, her baby sniffs it and floats up off
  the ground, wobbling, plops down, and thinks of the witch. The drum game alone no longer gives the feather: only the oar.
- **The witch tries it** (`folk.js`, mode `try`, a film of about 15 s): coming near her with it starts it. In goes the
  feather, the pot boils red, and the baby gets ONE little wing: it flaps, goes round in circles a little off the ground,
  and plops on its bottom. The wing goes poof, she laughs, the feather hops back out to her, and in the steam she shows
  the two still missing, each with its bird over it: the owl and the gull (`gear.wingTry`, cleared each round).
- **Only then** are the gull's and the owl's feathers wanted (an old save with two feathers already goes on). The next
  thing (the cat's crystal ball): the parrot, the witch, the gull or the owl, the witch, the castle.
- So the chain is now: **... the boat and the rings -> the candy island: the parrot takes the oar, drums, gives it back
  with its feather -> the baby floats, thinks of the witch -> the witch's try: one wing -> the gull's and the owl's
  feathers -> the witch's wings -> the castle.**
- Tests: `tests/t-paper-parrotoar.mjs` and `tests/t-paper-witchtry.mjs` (`ONLY=float|try`), each records its videos.

## The story's thread, refined (Oscar, 2026-11-30; agreed, not built yet)

Oscar played it through: the start up to the hatching works, but after it things get unclear or weird. The rule from now
on: **first the problem is seen, then somebody thinks a cloud, and only then the answer.** Nobody gets a thing before they
know why they want it. And one wish carries the game after the hatching: **the baby wants to get to her mama** (her
stars, and at the end the castle's tower).

- **The witch's first meeting** (Oscar: she "doesnt even know what the problem is"): she **comes flying in on her
  broom** (not out of the pot), a loop, and lands by the pot, glad about the egg; then **both girls** each think of the
  giant pumpkin on the bridge (a cloud each); she looks at their clouds, gasps, hand over her mouth (her pumpkin!),
  scratches her chin under a "..." cloud, humming (was a swirl till 2026-12-04); **aha**: a star pings over her hat and the hat springs up; only then her three
  clouds, one by one, each beside who has it.
- **Her arrival, slower (2026-12-17, Oscar: "when we get near her house and the cutscene starts it feels a little bit
  rushed. the broom is also not between her legs i think. and the animals/items in her thinking bubble are not nicely
  placed inside of the thinking bubble. not like centered")**: the camera first stays with the girl as she walks up and
  stops, then glides west over the clearing (rustle); both girls turn to look; a twinkle far off over the sea; she comes
  in from much further, at an even speed, slowing only to land (7.6 s, the camera going along with her); down, she
  stands 1.3 s before she sees the egg. Every later beat hangs on `LANDED`/`GLAD` in `folk.js`. On the broom she
  sits astride (Oscar: "it should be between her legs, so one leg in front of it, one leg behind", "the legs ... should
  be bended slightly"): her riding frame (`story.js` heks frame 14) has her far leg and near thigh, knees bent forward;
  the broom is one whole card just in front of that; her near shin and shoe are a card of their own (`heksBeen`) in front
  of the broom. Each placed on her card's plane as it turns after the camera (`witchfly.js`), so the order holds from any
  side. (Half the stick in her drawing and half in the broom's showed as two sticks.) The pumpkin's fly-by uses the same.
  Then (Oscar: "the way she sits on the broom its weird. if anything she should be holding it with one hand. maybe it
  should be slightly tilted", and "when she lands near the pot the broom kinda dissapears behind the pot"; drawn after how
  witches on brooms are usually drawn: leaning into the flight, hands on the stick ahead, feet dangling, the broom never
  quite flat): she leans forward, her far hand grips the stick ahead of her (the fist on the front card), the spoon up in
  the other; she and her broom tilt with her path, nose a little down coming in, up climbing, level as she sets down. She
  touches down a step west of her spot, so the broom's tip is clear of her pot, and hops the rest of the way. Her wish clouds: the thing and who has it side by side in the cloud's middle
  (`potion.js` wishOf), and the camera steps back and up so each cloud is whole between the film bars.
- **The pumpkin shrinks, and the witch comes to see**: on her broom, a happy loop over the bridge, and home again. So the
  kids know she can fly before they need flying.
- **The meadow: the hatching on top of the mountain** (Oscar's idea). The mountain is much higher, and the climb is a
  piece of its own with camera play (low under the cliff looking up, side-on on a ledge, wide over the meadow near the
  top). The nest is up there (its glow seen from below is the invitation; it leaves the hill). At the top: the egg in the
  nest, the sun lowered in on its thread and put to bed, evening, the hatching. Then **both girls hug the baby** (hearts,
  she nuzzles each). Then, from right there with the view, her mama's stars light up one by one. The last star comes
  loose as a shooting star and falls south, over the gap towards the beach: that is where to go, and why the baby dares
  the leap. Then morning.
- **The beach:** coming near the boat shows the cloud of the missing oar under the waves by itself (once). The 3D logs
  go. The spade is a big paper spade stuck upright by the sandcastle, red handle, one sparkle. She holds it by its grip
  in both hands, the blade out ahead of her above the sand (2026-12-01: "its just randomly floating next to her").
  Digging is one tap, one whole hole (Oscar: "when i had to dig three times for the treasure chest i was getting quite
  frustrated"): three scoops in a row, each the blade stamped in, levered up with a clump on it and the clump flung onto
  the heap; anywhere it can turn up a little surprise (a crab, a lost sock, a coin) and the tide fills the holes later.
  A tap on the red cross (without the spade she fetches it first) is a little film: the paper chest's lid shows on the
  second scoop, it pops out after the third, she sticks the spade in the sand, the lid lifts and opens on gold, and the
  snorkel flies to her. The stick and arrows walk without digging. A tap on her or the spade in her hands (a wide target) sticks it upright in the sand where she stands;
  taken off the beach, it is back by the sandcastle next time.
- **The dive:** the dive spot is cut-paper bubbles rising and popping in a ring. Taking the oar ends the dive by itself:
  she kicks up through a beam of light, splashes out and holds the oar over her head (the gift pose). She carries it on
  her shoulder, where it can be seen, to the boat and lays it in: clunk, the boat bobs, a sparkle.
- **The candy island: why wings.** When the island rises and throws them onto the rainbow's top, **mama flies by**:
  the big starlit unicorn glides across the sky, and the camera follows her all the way to the castle, high up where no
  boat can come, where she lands on top of the tower. Then back to the baby: she wants to go too. **She has no wings**, so
  no flapping: she rears up, stretches her neck after mama, kicks her front legs in the air, hops, and plops on her bottom.
  Both girls think of the witch on her broom.
- **The parrot** (Oscar: simpler than the drum game for the feather): it still takes the oar; when it is done it drops
  the oar in the boat, flies back over their heads and lets a feather go. The feather is big and falls like a real one,
  rocking left, right, left, right on its way down; it is hers by itself (in her row), and does nothing yet: no floating.
- **The witch's try**: she sees them and the sad baby; the girls' clouds (mama on the tower, the baby plopping); she
  thinks, **aha** with the feather, a spell, and the parrot's feather becomes little wings on the baby. She tries to fly,
  lifts a little, wobbles, and bops down. The witch shows they need more: the gull's and the owl's feathers.
- **The witch's steam shows each bird doing its trick**, so the kids know who to visit: the gull gliding on the wind
  by the lighthouse, the owl flying through the dark forest by night.
- **The gull: a chick that won't fly** (Oscar's pick, replacing the stolen ice cream). On the lighthouse's gallery a gull
  chick sits at the edge while its mama circles and calls. She climbs the lighthouse stair (a reason for that climb). The
  chick hops, flaps and drops onto a ledge just below; the girls lift it back. The trick is a gust: the wind flutters the
  flags and the lantern's pennant, and a chick lifted up into a gust soars off (a small timing skill, like the swing).
  The baby watches it glide and wags; mama gull lets a big feather rock down as thanks.
- **The owl: follow her by night** (Oscar's pick, replacing the three hoots). At night she has a lantern that lights a
  small round of the dark forest. The owl flies a little ahead, waits on a branch and hoots; she hoots back and the owl
  answers from the dark, then flies on (the hoots kept as the way to find her). On the way the lantern finds things:
  fireflies, glowing toadstools, a fox's eyes. The owl leads them to her nest of owlets, and a feather lies in it.
  The day hint stays: by day she sleeps and thinks of the moon, and the sky button wiggles.
  The lantern is simply in her hand when it is night in the forest while the owl's feather is wanted.
- **The castle stays as it is** (Oscar). With this the story's thread is complete; next is building it.
- **Built the same day** (each a commit of its own; stills in tests/tmp): the witch's meeting film with the broom, the girls'
  clouds, her gasp, thinking and aha (`folk.js`, `witchfly.js`, `t-paper-meet.mjs`), and her flight over the shrunk pumpkin
  (`pumpkin.js`); the higher mountain, the climb's shots, the hatching on top, the hug, mama's stars and the shooting star
  (`set-wei.js`, `hatch.js`, `mountain.js`, `t-paper-mountain.mjs`); the spade and the digging, the boat's own oar cloud, no
  logs (`beach2.js`, `boat.js`, `t-paper-dig.mjs`); paper bubbles, the way up out of the dive, the oar carried to the boat
  (`set-duik.js`, `oarcarry.js`, `t-paper-oarhome.mjs`); mama flying to the tower and the baby's plop (`mamafly.js`,
  `t-paper-mama.mjs`); the parrot's feather over her head (`parrotoar.js`, `t-paper-parrotfeather.mjs`); the witch's try
  (`folk.js`); the gull's chick (`gullchick.js`, `t-paper-gullchick.mjs`) and the owl's lantern walk (`feathers.js`,
  `t-paper-owlwalk.mjs`). Thought bubbles now end their last puff on the thinker's head, whatever their size.
- Not done yet: the witch's steam shows the gull and the owl standing over their feathers, not yet doing their tricks. The
  older `t-paper-story.mjs` parts (hatch on the hill, the meeting's old timings, the ice cream theft) are out of date.
- So the chain would be: **dream -> egg cave -> the pumpkin, the witch's aha, the potion -> the mountain: the sun to bed,
  the hatching, the hug, mama's stars, the shooting star -> the gap -> the beach: the boat's cloud, the treasure (snorkel)
  -> the dive (oar) -> the rings -> the rainbow's top -> mama flies to the tower -> the baby
  plops, the girls think of the witch -> the parrot, the oar, the falling feather -> the witch's try -> the gull chick on the
  lighthouse -> the owl through the dark forest -> the witch's wings -> the castle ...**

## The cake, the strawberry and why wings, once more (Oscar, 2026-12-01)

"the cake in the candy land can use another layer so it becomes higher. going up the stairs still feels buggy. the starting
point of the stairs is also like behind the slide ... i want it to spiral upwards in the other direction ... we should be able
to eat the entire strawberry. after we ate it, the movie with mama unicorn should start ... the baby tries to fly i think but
its not really visible because she's behind our character ... the baby unicorn should first get visibly excited ... then she
tries to fly ... she gets sad/dissapointed. then the girls think ... and think ... aha moment and think of the witch. the timing
needs to feel right and not rushed".

- **The cake** (macarons.js) has four tiers. Its stair (eighteen wafers) starts at the front on the right and winds up round
  the back to the front of the top. The slide leaves the top's west edge, passes well over the wafers, and comes round the
  west side to the lawn at the front left. It stays where it is while she climbs (2026-12-03: it used to step aside on the
  west side; Oscar: "that's not necessary").
- **The climb**: her baby comes a wafer behind her (it walked between her and the camera); a push held one way keeps her going
  where the stair turns under it (held right she stood stuck on the last wafer); on the top a held key stops her a moment only.
- **The strawberry** is eaten in three bites, one out of each side and the rest; its leaves are left lying. The camera comes
  close for a bite and her baby takes its other side (mine: they share it). While her baby waits on the top it looks at the
  strawberry, hops and calls, and the strawberry sparkles (mine: the girls cannot read). Eaten up during the story, it starts
  mama's film (`hill.onEaten`) and stays eaten till the film is over; otherwise it grows whole again after a while.
- **The film** (mamafly.js, beats in `B`): mama glides to the tower as before; then back on the cake the three stand across its
  top side-on, her baby nearest the castle and nearest the camera. Excited (hops, turning about, neighs, little stars, about
  3.5 s); she looks up after her mama; up on her hind legs kicking, a big hop, plop; a run-up of little hops, up, plop again;
  sad (head down, three falling notes, two tears, the camera slowly in, about 4 s); the girls think, a hand under each chin and a "..." cloud over each (about
  4.5 s); aha, a star; both think of the witch on her broom while her baby looks up at their clouds. About 41 s in all. (2026-12-02: about 45 s, with her wish bubble and her crying: see below.)
- Tests: `t-paper-cakeclimb.mjs` and `t-paper-mama.mjs` eat the strawberry to start the film.
- **Paper berries** round the ledges (Oscar: "the decorations on the sides of the layers of the cake should be paper style"):
  round cards with a white cut edge facing out, a pale spot and a leaf card, no more round balls.
- Also: held right from the lawn left of the stair's foot now takes her onto it; if she slides down while her baby waits on
  the top, her baby comes down and leads her up again; the slide is glued inside its own group (it can step aside and is
  still a few draws: 191 near the cake, it was 671 unglued); `__p.screenOf(x, y, z)` for tests that tap the real screen.

## The wish to fly, the witch's feather films, the owl by night (Oscar, 2026-12-02)

Oscar played from the cake to the owl: the baby's cry after her tries "not really obvious"; at the witch's try the baby
"partly behind ... a tree"; the owl should "sit on the right side of the cave", her bubble was "partly inside of the cave"
and showed something like a sun ("show the moon instead"); and "I don't know where to find the owl babies". Then, about the
witch: "kinda weird ... the girls hand her the feather as if they knew what was going on". Built that day:

- **The cake film** (mamafly.js): when the baby looks up after her mama she thinks a bubble: blue sky, her mama with her
  wings out and she herself flying up after her (no wings of her own: mine, the wings are the witch's answer). Then the two
  tries and plops. Then she cries plainly: two fat tears fall in turn from her eye, her shoulders shake, little sobs, and the
  wish comes back over her head until the girls start to think. About 45 s. Test `t-paper-mama.mjs`. (Told again the same day: see "The fall off the cake" below; the wish bubble and the crying are gone.)
- **The feathers are worn in her hair** (paper.js `stepHairFeathers`, Oscar: "the feather after getting it from the parrot
  should be worn by the character in hair"): every feather she has stands up behind her head in a little fan till the wings
  are made. `S.feathers.inHair(bird, on)` hides one while a film flies it to the pot; `hairAt(bird)` is where it is.
- **The witch's try, retold** (folk.js mode `try`, beats in `TRY`): the girls' clouds (mama on the tower, the baby plopping),
  her "..." cloud, aha; then she thinks of the feather (a bubble of it) and holds her open hand out to the girl while the feather in
  her hair twinkles; it flies from her hair into the pot; she stirs and red, blue and yellow steam billows up (paper puffs,
  `steamOf`); two little red wings rise out of the steam and fly onto the baby (`wingsCard`, `flyWings`); the flap, the
  wobble, the plop; the wings go poof and the feather hops back into her hair; she thinks again, the owl with her feather on
  a bit of night sky, then the gull with his on blue (`birdFeather`), one after the other. About 36 s.
- **A tap on her later** while those feathers are missing: the same two bubbles, one after the other (mode `birds`), only
  the birds still missing. (The old row of feathers in the steam is no longer shown for the wings.)
- **The good wings** (mode `wings`, beats in `WINGS_T`, Oscar: "the good wings arise from the colored smoke ... and they go
  on the unicorn. and then we girl steps on unicorn and she starts flying. and we go back to the game already on the unicorn
  in flying mode"): coming near her with all three feathers starts it (a tap too). One by one they fly from her hair into
  the pot, she stirs, pearly steam, the wings rise out of it and settle on the baby (`S.giveWings`), a flap up and round, the
  witch cheers, the girl hops on, and the film ends with them taking off (`S.remount`, `S.takeOff`): she is in the air. About
  15 s.
- In both films the baby stands **on the witch's left, past her broom**, in the open (`BABY_AT`); on the girls' right a pine
  stood between her and the camera.
- Test `t-paper-witchfilms.mjs` (`ONLY=try|birds|wings`; the wings from the story point "Three feathers: to the witch").
- **The owl** (set-bos.js, feathers.js `owlHoots`): her ledge is on the cave's right (`rx + 1.6`), so her bubble floats out
  over the grass; the pine in front of it is left out after the tree dice are thrown (a new clearing would have moved every
  pine on the island). By day her bubble is the night (`THOUGHTS.nacht`, a crescent moon on dark sky like the sky button's
  moon). By night she no longer vanishes from her ledge to the beech: her ledge is her first stop, she waits there awake and
  calls every few seconds (wings out, a hoot, pale stars), and after each hoot back flies a short way on to the next of eight
  low branches beside the trails (they were three, high up, and south of her: above the top of the picture), a trail of
  little stars behind her, while the camera glides with her to where she lands (mine), and so on to her nest of owlets by
  the oak. While she thinks of the night near the rock the camera stands back a little (`S.lens`), so the bubble is clear
  of the buttons in the close shot at the cave's mouth. Riding, the glide takes her off her unicorn's back as every toy does,
  and puts her on again after. Test `t-paper-owlfind.mjs` (a shot from where the girl stands at each stop; `RIDE=1`).
  Out of date since: `t-paper-owlwalk.mjs` (three stops) and `t-paper-witchtry.mjs` (the old try's timings).
- Not checked: the sounds by ear; the moment the parrot's feather lands in her hair on the candy island. Seen, not changed:
  standing right at the cave's mouth she is hidden behind the pine in front of it. Her sister does not come to the wings
  film.

## The fall off the cake, the helicopter, one bubble for two (Oscar, 2026-12-02)

"after seeing mama fly the baby unicorn just jumps and in air tries to flap and then she's still midair and like how they
did it in old cartoons (tom jerry, road runner) she then falls down. then we have to slide down and interact with unicorn.
she should have a thinking balloon about a helicoptr ... then the girls think. and they get aha moment. and a single thining
bubble with dots connected to both girls showing the witch on the broom. only then should we be able to do the oar retrieval
scene / game with the parrot." Built that day (mamafly.js, beats `B` and `C2`):

- **The first film** (on the cake's top, as before, about 28 s): mama to the tower; back on the top her girl and she stand
  side-on, the camera square to the way she will leap (`FALL_A`: towards the lawn at the cake's front right, clear of the
  wafers, the slide and the stair's foot). She is excited, looks up after her mama; then, mine: she wiggles her bottom, dashes
  to the edge and leaps; in the air she paddles her legs and bobs, a flutter and a happy neigh (for a moment it works); her
  legs stop; she hangs; looks down; turns and looks at us; a shiver; and drops out of the bottom of the picture with a slide
  whistle (`sfx.whistle`), the camera cuts to the lawn and she lands with a thud, a boing and a puff of dust, little stars
  round her head. Her girl runs to the edge to look down. The film ends there.
- **Dropped**: the wish bubble of her flying beside her mama, the two tries and plops, the crying with tears: they told the
  old version. The excitement and the look up after her mama stay. Her sister no longer comes to the first film.
- **Between the films** (`gear.babyFell`, saved; a reload finds her where she fell): she sits on the lawn and waits (`uni.waits`:
  no riding her), looking up at her girl and calling while she is on the cake, her head down while she is not. While her girl
  is up there a wider camera has both (`waitShot`, mine). She does not go down the slide with her girl (macarons.js). Her girl
  comes down by the slide or the stair; coming within a step and a half of her on the lawn, or a tap on her (`uni.onTap`, a
  new hook in paper.js `tapFigure`), and her girl walks to her side: the second film.
- **The second film** (about 21 s, from the island's own camera, so nothing cuts): she looks at her girl and sniffs, looks up
  at the sky, and thinks a bubble of a candy pink helicopter (`HELI`, its rotor kept inside the cloud's top lobes), the rotor
  fluttering, two hopeful hops; it pops, her head goes down. Her sister has come running. The girls think, a hand under each chin and a "..." cloud over each;
  aha; then one bubble over both (`bubbleOverTwo` in bubble.js: a cloud without puffs between and over their heads, and two
  trails of three puff cards, placed every frame, the smallest just over each head, as `bubbleOver` does for one): the witch on
  her broom. Her baby looks up at it, hops and neighs. Then `gear.sawMama`, and the parrot takes the oar.
- Tests: `t-paper-mama.mjs` (the whole chain: the top, the fall, the slide, the parrot not coming, near her, the second
  film, the parrot coming; a tap on her and then elsewhere does not block it; `TAP=1` for the tap, `STAIR=1` down the stair
  instead of the slide), `t-paper-cakeclimb.mjs` (up the cake to mama), `t-paper-cakestair.mjs`.
- Seen, not changed: while she hangs in the air the camera looks out from the cake's side, so below her there is only sea
  until the cut to the lawn (a camera that also had the lawn below her made her too small).
- Story book (paper.js): two new points after the witch's try, "The gull: on the beach" (by the lighthouse) and "The owl: in
  the forest" (a new place `owl` on the grass right of the cave, below her ledge: at the cave's mouth the pine hides her).
- Not checked: the sounds by ear (the whistle, the boing, the rotor); a girl who rides off the island before the second film
  (she cannot: the oar is in the water until then).

### All three on the top (Oscar, 2026-12-03)

"when walking up the stairs of the cake ... near the top the slide disappears. that's not necessary. when we get to the top,
the scene starts but the candles on top of the cake have disappeared ... also the slide. and the mama unicorn already flies
past when its only the main character on top without the unicorn. we should see the unicorn and the other character there
as well."
- The slide and the top's candles stay, on the climb and in the film (`hold()` is gone from macarons.js).
- The film opens on a cut with her girl, her sister and the baby side by side on the near half of the top, looking out the
  way mama goes (the baby used to be a wafer behind her on the stair, out of the picture). Her sister is back in the first
  film: beside her girl in the side-on shot too, hopping with her. The three stand on the leap's half of the top now
  (baby 0.62, girl 0.05, sister -0.5 along `J`), so the candle ring stands behind them and its nearest front candle left of
  her sister.
- After the film her sister walks down the wafer stair herself to her spot by the fallen baby and keeps her company; the
  second film finds her there. Leaving the island sends her home as before; after a reload she comes running as before.
- Checked: the climb, the film's shots (opening, side-on, the leap, the fall), the sister going down, `t-paper-mama.mjs`
  all ok. Not checked: the sister still on the stair when the second film begins (she would run on from there).

## One pair of wings, and the first flight (Oscar, 2026-12-03)

Oscar: "the true wings come out of the pot. and they go on the unicorn. but then when she starts flying (and that part
feels rushed anyways), she gets like additional wings that are used in the flying animation. that looks weird ... since
this is our first time flying, cant we do something cool with the camera to give it a special feel."

- **One pair of wings.** The baby's drawing has her folded wing painted on; the beating paper wings came on top of it. Now
  a spec can say `bare` (figures.js): her drawings without the folded wing, used while the paper wings are out
  (`fig.spread`, cached apart and warmed up ahead). The paper wings open out of the folded one (from its size, laid back
  along her side) in under half a second and fold back into it; each is lilac with a smaller pearl wing on it, like the
  folded wing and the wings out of the pot; from the side the near one is in front of her body, behind her rider. Mama
  (`grown`, `grownRide`) gets the same.
- **Not rushed.** After the try-out flap the witch's film keeps a glad moment, then the girl walks over to her unicorn and
  hops on (about two seconds more).
- **The first flight is a film of its own** (`takeOff(true)`, `FIRST` in paper.js, about eleven seconds; the camera ideas
  are mine): on the ground the wings open and beat big and slow, close and low, the dust blowing; up they go slowly while
  the camera stays down, looking up at them against the sky and the sun; above the pines it climbs up behind them, the beats
  quicken, a trail of sparkles and a rising run of notes, and the camera swings once all the way round them as it pulls
  back over the whole island; then they glide down to flying height and the girls fly on their own. They fly towards the
  island's middle. No tap or stick and no wing button meanwhile. Only the witch's film starts it; the wing button's
  take-offs are as before.
- Test: `tests/t-paper-firstflight.mjs` (stills of the film's end and every 0.7 s of the flight).

## The first step outside (Oscar, 2026-12-07)

"when exiting the house for the first time, i think we need some camera movement where we maybe see the world (not fully)
zoomed out a bit and in a smooth glide we zoom in to the normal zoom level. not sure if it should be straight line glide or
curved"

- Once a save (`purse.seen` 'buiten'), coming out of her front door: the dark lifts slowly on the village seen wide and
  from high up (the house, the square, the playground, the bridges and the forest across the water), it holds still a
  moment, then the camera comes in to her in one glide of about five seconds and ends on the shot she is in (`REVEAL`,
  `revealShot` in paper.js). About seven seconds all told.
- **Curved, my pick:** the distance closes first and the height follows a little later, so the camera comes in along its
  view and then settles down level behind her, as a crane does. No turn sideways. She can walk the whole time (no film
  bars); a toy's own shot, flying or another door ends it.
- Every story point but the very start counts as having been out; an old save sees it once, on its next way out.
- Test: `tests/t-paper-reveal.mjs` (a new game, out of the door, stills every 0.5 s, and no second glide).

## Every round its own baby, the old ones in the pen (Oscar, 2026-12-03)

"yes please. not sure how you would implement a shy unicorn. but if its just different colors and things like that thats
already fine. and the pen outside should have the baby unicorns. not grown versions."

- **Six coats** (figures.js `COATS`): coat 0 is the first baby as she always was; then peach with stars, sky blue with a
  moon, mint with a heart, lilac with spots, butter yellow with a flower (the mark on her flank, small on her bottom from
  behind). Mane, horn and hooves change with the coat. The egg's spots, and its peeping baby, are in the coat of the baby
  inside (quest.js `EGG`). All mine.
- `gear.coat` is this round's coat, `gear.herd` the coats of earlier rounds' babies, both saved. At the end of a round
  (paper.js `toBed`) her baby, still in her own coat, stands by the bed and walks out; then `wearCoat()` puts the next coat
  on every drawing of the baby and the egg (hers, the dream's, the thought bubbles marked `coat`), and on the ride button.
  An old save keeps its white baby until its round is over. `babySpec(n, wings)` is the baby in coat n.
- **The pen** in the village (pen.js) is where the babies of rounds gone by live, as babies: the newest five, a back row
  and a front row in turn so none stands in front of another. They wait: they look at her when she comes close; a tap on
  one and she hops and neighs in a voice of her own with hearts in her colours, and the others answer one by one; when
  she brings her own baby up to the pen they all hop hello. The coin that lay in the pen's middle lies in front of it now.
- Test: `tests/t-paper-babies.mjs` (`ONLY=pen|coats|round`). Checked at 750 × 313: the pen from the west and the south,
  each coat beside her on the meadow, the bed scene of a round's end. Not checked: the neighs by ear, the dream's cloud
  showing the new coat (it is drawn by `wearCoat` like the rest, not looked at).

## The island rises under the boat (Oscar, 2026-11-28)

"how about this. it doesnt rise next to us but underneath us. and we get sort of blasted upwards and then we land on the
rainbow and slide down ... and then our boat gets destroyed. but with the unicorn grown it can be our boat? and then all other
islands (except the castle of course and maybe the snow island) should be reachable too so we need add the wooden structures
to enter land or depart to see with the unicorn".

- **The last ring** (voyage.js) waits down in the water right over the sunk island, and comes up only when the other six are
  gold. Through it: the water boils, the island rises fast right under the boat, and they are thrown high into the sky. She
  does a somersault and comes down on the very top of the rainbow and slides down it; her unicorn lands beside it; the boat
  tumbles over and splashes down by the island's jetty, where it lies for her (boat.js). (Only with her unicorn along;
  without it the island rises beside the boat as before.)
- **The rainbow** (wonders.js): no more being carried up one side. Little clouds rest on its left half; a tap and she hops up
  them to the top, and slides down the other side.
- **Jetties everywhere** (jetty.js; Oscar, after trying the swimming unicorn: "kinda dumb ... keep the jetties at the other
  islands we can then travel by boat"): every island but the castle's and the snow island has a jetty of its own look (the
  village: white with blue posts and a lantern; the meadow: rustic, a box of flowers; the forest: round logs, moss on the
  posts; the beach and the rainbow island: the jetties they had). The boat comes in at any of them; standing at the end of one
  where the boat is not, it rows off and comes in to fetch her. Where it lies is kept in the save. The bridges close the sea
  between the islands into parts: from the rainbow island to the village it goes round the south of the beach.
  Running into a jetty or the shore beside it (within about six steps of where the boat lies) also brings it in (Oscar:
  "cant seem to enter the jetty from boat at meadow island": from the side it stopped against the planks). The low camera at
  the candy island is only for coming in: setting out, the usual shot, so left is west and the rings are ahead (it looked
  from the south-west, and left sent the boat north-west off the screen's edge).
- **A new story round** (paper.js goHome) puts the boat back at the beach and the island back under the sea, to rise under her once more.
- **The palette's own shot and the maypole** (Oscar, 2026-12-01: "the normal camera angle is kinda shitty for this"; "the two
  kids with curly hair running in circles ... they arent running around anything"): on the painting palette the camera
  glides up high and nearly still (shot `palet`), so the whole sheet and her prints read; it glides back down when she steps
  off. The two children dance round a candy-striped maypole south of the palette (candy.js children), each holding a ribbon
  from its top; two more ribbons hang loose and sway. A tap on the pole or on them and they jump. (The maypole is Claude's idea.)

## Thinking you can see (Oscar, 2026-12-04)

Oscar: "in the cutscenes sometimes the witch or the sisters think and its indicated with a purple spiral but its not clear to
others at all this indicates thinking". The spiral is gone. A first try put a picture of the problem in the cloud (the
pumpkin, the baby who fell, mama on the tower), rocking; Oscar: "rocking sway and humm can be fine. but the content of the
thinking balloon not so much ... some sort of facial expression with hand under chin and like "..." with the dots appearing
and dissapearing would perhaps be better". So now somebody who does not know yet (`bubbleOver(S, name, THOUGHTS.dots, 0,
size, true)` in `bubble.js`) gets a cloud in which three dots come one by one and go again; she puts her hand under her chin
and looks up, with a small closed "hmm" mouth (a sister's pose `think` in `kids.js`, the witch's drawing 13 in `story.js`),
sways her head from side to side and hums "hmm-mm" (`sfx.hum`). Then the aha, as before.

## Pacing and the climbs (Oscar, 2026-12-05)

- **The witch's first meeting** (`folk.js`, `LAND`): she landed and began stirring at once ("weird and rushed"). Now, off her
  broom, she stands a moment, laughs at the egg (a hop, arms up), holds her hand out over her cold pot for a breath, and only
  then snaps it alight and stirs; every later beat is 3 s later (the film is about 36 s). Her broom is drawn against her
  on purpose (`b.with`, witchfly.js). Test: `t-paper-meet.mjs`.
- **Candy island**: the baby no longer leads her to the cake ("stop that. just make him behave as normal"): no sniffing,
  neighing or trotting off; it follows her as everywhere. Nothing points her at the cake now; the film still comes the
  first time she stands on its top.
- **On the cake's top** ("the sister is there immediately in the scene. it feels too abrupt"; she was put there on a cut):
  a few wafers up the stair her sister comes running from off the picture and up the wafers behind the baby
  (`mamafly.js` `stepZusUp`, the stair as a rail: `hill.rail`). On the top the film starts without a cut: the girl walks to
  her place, the baby comes round behind her to its own, her sister up the last wafers to hers; once all three stand
  there, a breath, then mama (`stepGather`; after 9 s anyone still on the way is put there behind a cut). On the stair the
  baby now walks to the stair's foot round the cake instead of being put on it. Test: `t-paper-cakeclimb.mjs`.
- **Down the meadow's mountain** ("buggy jittery"): on each wall the baby was put at the foot a tier below the moment she
  started down, fell there, and was put a step aside when she arrived. Now it walks to the wall's edge on her tier and
  watches her climb, and once she is off the wall it bounds after her in one arc you can see (`climbwall.js`,
  `uni.wallLeap`); her own step over the lip slides instead of jumping. Test: `t-paper-descend.mjs` (`UP=1` the way up).

## The lost star (Oscar, 2026-12-22; built the same evening)

Oscar: "Im not too happy about the storyline when it comes to candy island ... it feels a bit weak". His own thread, from the
hatching to the castle's tower, in his words: "after hatching, we see the constellation thing above the castle tower. But its
missing the last star: the tip of the horn. We maybe faintly see mama unicorn and she sends a light to the lighthouse which
gives us a purpose to go to the beach and climb the lighthouse. When up there, we see the missing start floating in the see.
Then we wanna go there by boat but the oar is missing ... we go through the rings and then a cutscene starts ... we see the
star and row towards it but rumbling intensifies and right before we can reach it the eruption takes place. The star is then
at the top of the cake. When we get it, we want to bring it to mother so thats why we wanna go to the tower top. When there we
see the constellation appearing again and at the last missing point the star we hold it above our head and it flies to that
missing spot and then it makes mother unicorn appear."

**The state** is `gear.star` (`loststar.js`): `sent` (the light went to the lighthouse), `seen` (from up the lighthouse),
`cake`, `worn` (on a ribbon round the baby's neck), `home`. `S.starTo(stage)` sets, redraws and saves it. A save from before
it gets the right one from what she has done (`starFor`); a new dream clears it.

**The beats**, and who thinks what (one cloud at a time, about 3 s, once everybody stands still):

1. **Mountain** (`mountain.js`): her mama in stars, the tip of the horn a blinking empty outline. She bows her head, a soft
   light gathers at her nose and flies to the lighthouse: its lamp warms up and its light goes round, slowly, swelling each
   time a beam comes past. (2026-12-24, Oscar: "the flashing of the lighthouse looks kind of weird", so no more hard
   blink-blink; and no thought bubble after it: "we already know or get an idea of where we should go to".) Her sister is up
   there from the moment the sun hangs on its thread, and goes down the water slide with the girl and the unicorn.
2. **Lighthouse** (`lighthouse.js`; new order 2026-12-23). Oscar: "I see the star already sort of lighting up ... weird that we need
   the lighthouse at all"; "we go up the lighthouse to spot the star, and then ... a thinking bubble that the girls are thinking
   like what to do, and then they think of a boat"; no bubble with mama; "not clear how we go down"; "I don't want the camera to
   show the boat already"; the rings "only when we enter the boat". (Entering at the foot and coming out at the top without showing
   the inside stays: "its fine".)
   - **Before the climb** nothing on the sea gives the star away (`seastar.js`: `vis` is 0 while `gear.star` is `sent`), and there
     are no rings.
   - **Up:** one slow turn of the camera round the tower, past windows that light up one by one, while evening falls. It ends
     looking east over the open sea and does not turn again up there: the star lies out there, away from the boat's jetty.
   - **The star:** she turns the big lamp with her finger. Where the light falls on the star it comes up out of the waves and
     shines. After 14 s without finding it a faint gleam comes and goes there. The camera goes out to it and back.
   - **The idea:** her sister comes up after them (Claude's reading of "the girls"). One cloud over both: dots, the star on the
     waves, a boat beside the star (`TO_THE_STAR`).
   - **Down:** a little house with two doors stands on the gallery, light inside: the way they came out. Once the star is seen, one
     tap on nearly anything takes them back in at those doors; only the lamp, the star and the baby answer for themselves, and a
     finger that drags turns the lamp. Before the star is found, a tap on the doors goes down, and the lighthouse goes on calling. After a
     while without a tap the doors creak and light up, and after 25 s they go by themselves.
   - Later it is free play. Boat found first: *she thinks of the blinking lighthouse*, and the treasure is not there yet (the shovel
     always is).
3. **Beach** (`captain.js`, `treasuremap.js`): before the lighthouse a tap on Captain Ko is a joke (he peers at the lamp
   through his telescope, it blinks, he staggers, his hat flies up). After it he waves both arms and blows his horn till she
   comes. *Ko: the oar under the waves, then the chest*, then the map. With the oar in the boat the star twinkles far out.
   *Girl: the star on the waves.*
4. **Rings and eruption** (`voyage.js`, `seastar.js`, `starchase.js`): once she sits in the boat the rings come up out of the water,
   the nearest first (nobody in the boat: no rings). The star floats ahead through the seven rings, off
   again each time she comes near. After the seventh a film of 14 s, no clouds: calm, a first growl, she stops and looks
   round, the sea boils, she stretches out her hand, a second of silence, and up they go. Once she has slid off the rainbow
   the star comes down behind the biscuit doors (`biscuit-gate.js`); sparkles rise there till they are open. A tap on the
   shut doors: *Girl: the star*, then the bear.
5. **The cake's top** (`mamafly.js`, `mamasky.js`; since 2026-12-24 the folding cake on the square, `foldcake.js`: the gummy
   bear lifts them on, it opens under them and folds up again after the film; no slide): the star in the icing; she lifts it over her head; evening; over the
   castle her mama's picture, blinking together with the star, opens two big wings of starlight. *Baby: the star dropping
   in.* The girl hangs it round her baby's neck. The baby stretches as her mama did, looks round at her own back, no wings,
   and leaps anyway: the cartoon fall and the lawn as before. Her mama's flight past the cake is gone.
6. **Witch and first flight** (`folk.js`, `paper.js` FIRST): *Baby: mama cloud*, then *Girl: the baby plopping down*. At the end
   of the first flight the star on the ribbon sparkles towards the castle and they turn to look. *Baby: the tower with the
   stars over it.*
7. **The tower** (`set-kasteeltoren.js`): she draws from the front of the horn's base round to its back; the tip stays empty and
   blinks with the star on the ribbon. After 8 s without a tap: *Baby: the star dropping in.* A tap on the empty spot or on
   the baby: she holds the star over her head, it goes once round them and up into its place, and her mama comes.

**The fortune teller** (`paper.js` `nextHints`, `set-kat.js`): the first ask shows where to go, the next one in the same visit
what is there. Never how a puzzle is solved. Lighthouse / a hand on the lamp; Captain Ko / the chest; the ring of bubbles / the
oar; the boat / the star on the waves; the parrot; the witch / the baby with little wings; the gull / three buckets; the owl /
the night; the witch / wings; the castle / her mama with the star dropping in. Before the hatching: the witch, what is still
missing for the potion, the pumpkin / the nest, the nest / the night.

## Asking where the egg is (Oscar, 2026-12-22)

Oscar: "the bridge to the forest needs to be gated. we need to meet the fortune teller first. we will ask him about the egg we
saw in the dream (use a thinking bubble. would be nice if both girls are actually in the hut even though its a bit small). then
fortune tellers ball will tell show us the cave."

- **Built, the hut** (`set-kat.js`): while the egg is to be found (`zoek`) both sisters are in the hut. A tap on the cat, the
  ball or the table starts a film of 13 s: one bubble over both with the egg on a night sky, the cat nods, the ball shows the
  cave (`CAVE` in `fortune.js`), they cheer. `S.gear.sawCave` is set and cleared at every new dream; asked again, the ball shows
  the cave without the film. Story point "The fortune teller: where is the egg?", test `tests/t-paper-katei.mjs`.
- **Built, the gate** (`drawbridge.js`; Claude's idea, Oscar: "the drawbridge idea sounds nice yes"): the middle of the forest bridge
  stands straight up on ropes; the keeper (`brugwachter` in `people3.js`) and the winch stand on the lawn left of the landing. A tap
  on the keeper, the winch or the bridge: before the hut she thinks of the egg, the keeper wonders and thinks of the purple hut;
  after it (`sawCave`) she thinks of the cave and may turn the wheel: a tap is about a third of a turn, a held finger goes on, three turns in
  all, and the planks stay where she leaves them. Nothing announces from afar that it can be opened: opening it is the reveal.
  `S.gear.bridgeDown` keeps it down for the round; every new dream it is up again. A first game that has been in the forest already,
  and any start in the forest, finds it down. It is Oscar's exception to "no closed-off areas in the village" (2026-12-20).
  Once open it is her own toy (Oscar, 2026-12-23: "we should also be able to raise the bridge again ourselves"): the wheel turns
  both ways, by a finger round it, taps, or up and down on the stick. It stays where she leaves it (not saved: a new visit finds
  it down), does not go up with her unicorn or sister on it, and the keeper lets it down when she is on the forest's side.
  Story point "The drawbridge: the keeper lets her", test `tests/t-paper-drawbridge.mjs` (`PART=shut|open|again|saves`).
- **The poles** along the village's two long bridges are solid, and she walks in a strip between them (`between` in `set-dorp.js`;
  Oscar: "i can just walk through them"). Test `tests/t-paper-bridgepoles.mjs`.

## The drawing in the cave (Oscar, 2026-12-24)

Oscar: at the pumpkin without the potion "the girls should not think of the witch because they haven't met her yet. Instead,
they should just think without knowing an answer." In the cave, after the egg, "the other sister should actually be going to
the wall where there are like mural drawings with like a very rough sketch of the forest and starting island and the bridges
between them, and also the meadow. And it should have drawn in red, maybe like striped, a path to the mountain ... she sort of
urges the other sister to come and look. And they look at it together. And then they will realize there's an issue ... the
bridge with the large pumpkin. So they think, but they don't know the solution." Of the drawing: "It really needs to feel like
prehistoric, not too much detail".

- **The pumpkin** (`pumpkin.js`): before the witch is met a tap gives "..." and her hand under her chin (`wonder`). Once she is
  met, but without the potion, she thinks of the potion as before (Claude's reading; Oscar did not say).
- **The cave** (`set-hol.js`, part 5; the drawing `mural.js`): once the egg is hers her sister runs in through the gate, is glad
  of the egg, finds the drawing, points at it and beckons (poses `wenk0`, `wenk1`, `wijs` in `kids.js`). The girl is free
  meanwhile; walking up to her sister, or a tap on her or the drawing, starts the film (24 s): the two before it, then through
  their eyes along the red way to the mountain's top, both glad; then one bubble with the pumpkin on the bridge, then "..." over each. Her sister runs off.
  `S.gear.sawMural` and `sawPumpkin` are kept, both forgotten at a new dream. A girl who walks out past it misses nothing she
  needs: coming back, her sister comes again, until the witch is met. A tap on the drawing later is a shorter look of her own.
- **The fortune teller** showed the witch at this point already (`nextHints`); a test now checks it.
- **The drawing itself** (Oscar, 2026-12-24, choosing from three): the charcoal lines; "dont do the hands ... we need to show a
  little unicorn drawing somewhere. the islands need to be a bit more like the actual islands ... the starting island is too
  small. the mountain area is really only the east side of the meadow ... make sure its properly drawn on the wall of the cave.
  and when both sisters are there we could have like a zoom as if we were looking from their eyes and the red stripped line
  could be animated subtly". So: the real shores in one measure, the cave and bridges where they are, the unicorn (red horn)
  beside them. The film goes close, the girls
  out of the picture, along the red way from the cave to the nest, a glow running with it; in the room a soft glow passes
  along the way every six seconds.
  Carved, not pasted on ("its like a map glued to the wall rather than a carving in the wall"): every line is a groove in the
  rock, shaded at its upper left, lit on its lower right lip, with the colour left in it (`carve` in `mural.js`).
  "the unicorn should not be on the island... and its a grown unicorn not a baby unicorn. and the wall feels very bland. not like
  the wall of a rock cave": a baby on the bare rock between the forest and the mountain, big head, short body; and the last
  room's back wall is real rock (`rockFace`): broken faces, cracks, damp, moss at its foot, an overhang, fallen stones, calmer
  where the drawing is.
  "the carving should be more ... brownish. its very black now": earth brown, not charcoal black, and not so rusty that the red
  way is lost in it.
- Story point "The drawing on the cave wall: the way to the mountain", test `tests/t-paper-mural.mjs` (`ONLY=film|ball|pumpkin`).
