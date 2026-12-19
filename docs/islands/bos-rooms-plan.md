# The forest as rooms in a thick wood (plan, 2026-12-19)

**Second round, later on 2026-12-19.** Oscar: "i like how the forest feels now with paths between areas but i thikn the
island can be made somewhat larger to make the areas be located a bit further apart. The starting quest is kinda
confusing. the design of the sleeping trees is weird. if its sleeping trees. then the path should be blocked by the way
they hang and then when the music plays they should get erect again not evaporate. but please reconsider their design
carefully right now they look shit. after the quest the harp player should be seated in somewhere where we can
intereact to make him play and animals will sit down. also make sure the signs on the signpost are oriented correctly
when taking camera position into account. the varens ... that near the starting part that prevent girls from going to
other paths ... i dunno it feels weird that we cant cross it." What changed:

- **The island is 1.3 times as large** about the bridge's landing (`lands.js` `BOS_GROW`, `bosGrow`); the rooms keep their
  size and move apart, the ways between them grow longer (`set-bos.js` `M`). The positions in this note below are from
  before: in the set they pass through `M`. Walks of more than a few rooms go by the set's own route graph of its ways
  (`S.routes` in `paper.js`), the local way-finding only reaching about 8 units.
- **The sleeping trees are two young birches** (`boswake.js` `BIRCH`), one either side of the glade's way out, which now
  leaves the glade's back straight away from the camera. Asleep, each is bowed over across the way, its crown low, its
  hanging twigs reaching the grass, the two crowns meeting: a door of leaves, breathing (two poses in turn). A tap on one
  asleep: it shivers and snores, a low soft note. Birches really do this: snow bows young ones over a path and they
  straighten in spring. At "alle klokken luiden" each yawns (half up), stretches (its twigs shaken out, leaves flying)
  and stands up straight, a beat after the other; from then on they are the way's two gateposts. The three blue trees
  and their bells are gone, and with them her taps on the bells: the quest is find three strings, bring them, listen.
- **Less confusing:** each place still holding a string twinkles in turn now and then, seen from anywhere in the glade,
  heard only near it, so there is always something to go and look at.
- **The harpist's own place:** asleep he sits beside the birches; at the waking he hops over on his toadstool, harp in
  arms, to the far side of the fairy ring (`CONCERT` in `set-bos.js`). A tap on him there and he plays, the ring's
  toadstools singing along, she sits on the lawn in front of the ring and the forest's animals come and sit round her
  (`folk.js` musician, `harpO.rim`).
- **The signpost** turns its boards to the camera: each board points left or right on the screen as its way runs as
  seen from where the camera stands, tilted up for a way that runs away from it (`crossing.js` `aim`).
- **The ferns** stand only along the rooms' rims and deep in the wood, never across a way or a lawn she might want to
  cross; the low ones in front of the glade are gone.
- **No invisible walls** (Oscar, on a thin stretch behind the glade where she stopped on open grass: "i dont like invisible
  walls in my game. just put more trees"). The wood had three rules that thinned it: far from every floor only one tree
  in four, at middle distance one in two, and none within 3.6 of any room's camera foot. On the grown island those camera
  rings fell in the belts between rooms (the fawn's right on the glade's back edge) and made holes. Now every spot up to 5
  from a floor has its tree, every other one further in, and round a camera's foot the trees only stay under its lens
  (none within 1.2). 1123 trees, nearly all one draw.
- **The birches stand a little up the way**, where the glade's lawn has ended on both sides of it: nearer, the lawn's
  slanting edge let her walk round them. Taken away, the solids between them go right off the island (a solid nothing wide
  still keeps her a hand's width off). Each way now runs on into the room at its ends towards the room's middle, and in
  the walking code (`paper.js` `tryMove`) she sidesteps a little: a way that met the beech's room at a slant left a thin
  wedge of no floor whose tip she stood stuck at. The ways' strips of lawn are cut with a green edge, not a white one,
  which showed as a pale thread on the glade's lawn.
- Checked: `t-paper-boswake.mjs` all ok, also `STEP=edge` (asleep she reaches nothing past the glade, awake every room) (asleep she cannot pass the birches; the strings; the waking; awake she walks
  out between them to the beech; the harpist by the ring plays and all six groups of animals come); the owl's game.

**Built 2026-12-19** with option B (two bays) and one change Oscar asked for when he chose it: "With two bays. also dont
do like the "cross" of two sticks to block the area. instead we could have i dunno slightly different styled trees that
evaporate when the harpist has done his thing." What was built, and where it went its own way from the plan below:

- **The bays** are coves, not channels: each an inlet along a slightly bent line, wide where it meets the sea and narrow at
  its rounded head, the coast softened round both so the headlands are rounded (`lands.js` `BOS_BAYS`, `polyclip.js`
  `inlet`, `soften`). The first try, straight-sided Us, looked dug (Oscar: "the bays in that layout look very unnatural").
- **The way out is shut by three sleepy trees** (`boswake.js` `SLEEPERS`): round, dusky blue where the pines are green and
  sharp, their crowns drooping, their eyes shut, breathing slowly, a shut bellflower hanging from each. A tap while asleep:
  a muffled tok and the tree shivers. At the waking the bells open; each tree she taps rings (bim, bam, bom), rises and
  fades into sparkles of its own blue (my idea: she does the last step herself). The crossed boughs, the sleeping hedge
  round the glade and its wall of solids are gone: the thick wood is the edge now.
- **Floors only in rooms and on ways** (`set-bos.js` `ROOMS`, `WAYS`): she cannot walk into the wood, so the wood needs no
  solid per tree (481 trees, 445 of them one draw). The wood is laid from each room's camera: no tree south of a room may
  be taller than the line from its camera to her head allows (`tallest`); the low growth there is ferns.
- **The harpist** sits at (6.0, 5.2), at the glade's back beside the sleepy trees; the fairy ring at (11.6, 6.8), well
  away from him. The fifth hiding place is a **hollow log** at (12.2, 10.2) (a tap rolls it over); the first game hides
  the strings in the west leaf pile, the glade's west corner and the log.
- **Cameras**: one per room (`shots` in `set-bos.js`); `elfenkring` and `oudeharp` went into the glade's and the oak's.
  The bridge (`brug-noord`): span 9.5, rise 0.22.
- **Tests** moved with it: `t-paper-boswake.mjs` (the first game, the trees, the walk out to the beech) and
  `t-paper-owlfind.mjs` (the longer walk to the nest) pass. `t-paper-cross.mjs` fails the same checks on main as here.

The plan as it was written, before building:

![](bos-rooms-plan.jpg)

## What Oscar asked

> you worked on forest design yesterday. but you kinda missed the point from what i saw. you kept the island as is, and
> just closed off initially and added some camera points. but it still doesnt like an adventure where we have to explore.
> the trees need to be repositioned, and perhaps the island shape as well, to make the areas feel more separated.
>
> when walking on the bridge to the forest, right now camera zooms out to show forest overview. but thats exactly what i
> dont want anymore. the initial area should be like an open place surrounded by trees, and we cant proceed and need the
> interaction with the harp player. think carefully about the placement of the strings it feels weird right now. like
> one of the mushrooms ... its exactly where the harp player is.
>
> i guess i want the areas to be separated by dense placement of trees.

On the first mock (pines either side of where she lands): "those trees left and right of the girl shouldnt be there. the
denseness of the forest is seen already and this makes it difficult to navigate this "open space" in the forest".

## Why yesterday missed

- **The wood is one even grid.** `set-bos.js` throws a jittered grid of pines about 1.6 apart over the whole island and
  keeps them off trails and clearings. She can walk between any two trunks, so there are no areas: only lawn with trees
  dotted over it. The "areas" were boxes for the camera.
- **Yesterday's rule was "no pine may move"** (a new clearing re-rolls every pine). The sleeping edge, the cameras and
  the string spots were all fitted to trunks where they happened to stand. That rule is what kept the island as it was.
  This plan drops it: the wood is laid anew, by hand.
- **The bridge's camera** (`brug-noord` in `set-dorp.js`: span 24, rise 0.55) looks down on the whole forest: the glade,
  the gate, the harpist and both leaf piles show before she lands (the top row below).

## The idea

**The island is thick wood, and the places are rooms cut out of it.** She can stand only in a room or on a way between
two rooms. Everything else is wood too thick to walk into. Between rooms the wood is three or more rows of pines deep, so
from one room the next is not seen. The ways between rooms are short and bend, so the next room opens round the bend.

What this gives:

- **Rooms.** Each room is an open lawn with trees all round: what Oscar asked for at the landing, and the same everywhere.
- **Getting lost a little.** The ways are narrow, with the wood close on both sides.
- **The signpost means something.** From the beech only the mouths of the ways show; its boards say where each one goes.
- **From above** it reads at once: light rooms on a dark wood, joined by ways.

## Seen in the game first (a mock, outside `game/`)

![](bos-rooms-mock.jpg)

A copy of the game with the landing glade cut as a room: an oval of open lawn about 12 × 7 steps, with three staggered
rows of pines round its back and sides about a step apart, none on its shore side and none at the landing. The bridge
got a low, close camera (span 9.5, rise 0.22) and the glade a higher one that looks into it (span 11, rise 0.55).
`game/` is unchanged.

- **On the bridge:** no more overview. Ahead is the shore and a wall of pines; nothing beyond the glade shows.
- **Where she lands:** an open lawn with the wood standing round it, the leaf piles in front, the harpist's ring at the
  right. Easy to walk about in.
- **The wall works as a wall:** at a step apart, three rows read as solid wood from the glade. Her collision keeps her
  0.5 from a pine's middle, so trunks 1.0 or less apart (or two staggered rows) stop her.
- **What the mock got wrong, and the plan fixes:** the harpist sits in the ring at the right, and the old sleeping
  hedge still hangs where it stood. A first try with tall pines either side of the landing hid the glade from the bridge
  but crowded her where she lands (Oscar: no). So from the bridge the glade itself is seen, low and close, and what lies
  beyond it is hidden by its back wall.

## The rooms

Set coordinates; the sketch shows them. They are where the rooms go, not their final outline.

| Room | Middle | Who and what | Its way(s) |
|---|---|---|---|
| **Landing glade** | (8.6, 8.3), open to the shore | the bridge, the leaf piles, the fairy ring with its singing toadstools, the harpist by the sleeping arch | the arch (north-west), asleep at first |
| **Beech crossing** | (−2.5, −0.8), moved up and west | the beech, the signpost, the four bushes for hide and seek | from the arch; out north, west and east |
| **Cave hollow** | (5.0, −7.4), the rock behind it at (5.0, −10.4) | the egg's cave, the owl on her ledge, the birdwatcher | from the beech, bending north-east |
| **Witch's garden** | (−15.6, −2.2) | her house and pot | from the beech, west; on to the nook |
| **Nook** | (−16.8, 3.0) | the hedgehog and its heap | to the bluebells and the jetty |
| **Bluebells** | (−12.2, 6.0) | the bluebells, the butterfly | from the jetty |
| **Boars** | (−10.4, −7.2) | the piglets, the red mushroom | a dead end off the west way |
| **Owl's nest** | (−5.6, −10.0) | the hollow tree, the owlets | a narrow dead end past the boars: a secret |
| **Fawn's glade** | (12.8, −0.8) | the fawn, the woodpecker's orchard, the third squirrel | on the east way |
| **Picnic** | (13.0, −7.0) | the sunny glade with the cloth | a gap north out of the fawn's glade |
| **Cabin** | (19.8, −5.6) | the log cabin and its squirrel | north-east out of the fawn's glade |
| **Oak's glade** | (25.5, 1.5), the whole east lobe | the oak and treehouse, the old harp glade's lawn | east out of the fawn's glade |

Moved for room: the beech (2.6 steps up and west, so a real belt of wood lies between it and the glade), the cave's rock
(2.5 steps north, so the hollow has room of its own and a belt to the beech), and the cabin (a little east). The rest stay
about where they are; what changes is the wood round them. Everything that hangs on a place (toys, coins, cameras,
places, story points, test spots) moves with it.

**The ways** are about 1.2 wide, 3 to 9 steps long, and bend once, so the room at the other end is not seen from the room
you leave. The long east way gets one small pocket halfway (a coin, or one of the owl's hiding places).

## The camera: never a wall between it and her

The camera looks north (the cave's from the east). A pine between it and her hides her, and trees never vanish. So every
room has a **front**, the side its camera stands on, kept low: ferns, bushes, young pines, a fallen log, a fern brake she
cannot walk through. The tall rows stand on the other sides. (The brown arcs on the sketch.)

How low and how far, at 750 × 313: a shot of span *s* and rise *r* stands *D* = *s* / 1.02 steps back (at least 8) and
*D* · *r* high. A tree *d* steps south of her hides her if it is taller than 1.1 + (*D* · *r* − 1.1) · *d* / *D*. For the
glade's mock shot (span 11, rise 0.55) a 2.6-tall pine must stand at least 3.5 steps south of where she walks. For a low
shot it must be much further, which is why the low shots (the oak's) stand in rooms deep enough to hold the camera.

- **The glade's front is the shore.** Nothing tall between the lawn and the water.
- **The cave's front is its east side** (its camera looks from the east, as decided): low there, the rock and tall wood
  behind.
- **On the ways** the follow camera (`bos`) comes higher, about rise 0.6. A way running north is seen down its length;
  one running east or west keeps its south side low for about 3 steps.
- **The watchdog** (her hidden for more than a second) checks every room and way by walking them.

## The bridge

`brug-noord` becomes low and close behind her: about span 9.5, rise 0.22, as in the mock. It covers the whole bridge.
Walking back to the village she faces this camera and the village comes into view as she steps off. No pines at the
landing (Oscar). From the bridge the glade's lawn and its wall show, and nothing of the forest beyond.

## The landing glade

**Open lawn**, about 12 × 7 steps, from the shore to its back wall. Tall wood on its west, north and east sides; the
shore in front. The camera lifts from the bridge's low shot into the glade's shot as she steps off: span about 11, rise
about 0.55, leaning a little after her.

**The harpist moves out of the fairy ring** to a stump at the back of the glade, beside the sleeping arch (6.4, 4.9).
The arch is the glade's one way out: two crossed boughs with three shut bells over the way to the beech (4.8, 4.5). So
the girls see the man with the broken harp sitting by the closed way, playing to it. **The fairy ring stays on the
glade's east side** as its own toy, a good 7 steps from him.

**The sleeping edge** is only the arch now. The thick wood round the glade closes it; no hedge of boughs is needed. The
waking (the bells, bim bam bom) opens the arch, and the bluebells along the way open to the beech, as built.

### Where the strings are

What felt wrong: in the first game one string lay under a toadstool of the ring he sits in, about a step from him; one in
the leaf pile a step from where she lands; and two of the five spots shared one thicket by the shore. Now each spot:

- is at least 3.5 steps from him;
- is its own kind of hiding (inside, up high, round a corner, under, in);
- lies in its own part of the glade;
- and is empty until his film has played, so a kick before meeting him finds nothing.

| | Where | Kind | How she finds it | From him |
|---|---|---|---|---|
| 1 | the west leaf pile (6.7, 8.7) | inside | walk through it or tap it: the leaves fly and the string twirls down | 3.8 |
| 2 | a pine on the glade's north-east rim (12.4, 4.6) | up high | tap the pine: it shakes and the string flutters down | 6.0 |
| 3 | a little pocket in the glade's west wall (2.2, 9.6) | round a corner | walk in: a dead end two steps deep, out of the glade's shot, the string caught on a twig | 6.3 |
| 4 | under a toadstool of the fairy ring (13.4, 6.6) | under | tap it: it hops and the string is underneath | 7.2 |
| 5 | a hollow log on the glade's south-east rim (12.4, 10.0) **(mine)** | in | push or tap the log: it rolls a little and the string slides out | 7.8 |

- **The first game:** 1, 3 and 5: west, south-west and south-east, one kick, one walk round a corner, one push. Later
  games: three of the five, as built.
- **Saves:** hide numbers 1 to 4 keep their kind; 5 changes from a curled fern to the log. `gear.forestPick`,
  `forestFound` and `forestStrings` keep their meaning.
- The rolling log is a toy of its own after the waking: roll it to and fro (a small real physics toy).

## Option A or B: the shore

- **A: trees only.** The island keeps its outline; the belts of wood do all the separating.
- **B: two coves (recommended).** Two bays of sea cut in from the south shore, one each side of the landing glade (blue
  on the sketch). The landing becomes a point of land between them. A cove separates rooms without trees, never stands
  between the camera and her, and from the bridge the glade stands out as its own place. Seen from above, flying over
  later, the landing and the oak's lobe read as places of their own. The cost: the shore is cut by hand in `lands.js`
  (`bosLand`), and the village's bridge lands where it does now.

## What stays, what is redone

**Stays** (decided on 2026-12-18): only the glade is closed, the rest of the forest is open after the waking; no mist;
the signpost as it is; the harpist's film, his broken tune, the song, the bells, the bluebells' ringing, once per save;
the cave seen from the east; a camera per room.

**Redone:**

- **The trees.** The grid goes. Belts of pines by hand, in one `cardField` (one draw), with loose pines (a tap shakes
  them) only on the rims she walks along. She stands only on rooms and ways (`S.floor`), so the wood needs no solid per
  tree except at the rims.
- **Ground cover** in patches by the rooms (`docs/plan/look.md`): ferns along the fronts, toadstools in the shade, leaf
  carpets in the wood.
- **The shots.** Every zone and number follows its room; each is seen in the game again at 750 × 313.
- **`boswake.js`'s positions.** The sleeping edge, the hiding spots, the film's stills and where her sister stands were
  measured against yesterday's trunks.
- **The owl's hide and seek.** Her four hiding places move into rooms and ways, and her hops (each just out of the
  picture) are measured again from the new shots.

**Tests to re-measure:**

- `t-paper-boswake.mjs` (with `STEP=edge`: from the glade asleep she reaches nothing; awake, every room);
- `t-paper-owlfind.mjs`, `t-paper-cross.mjs`, `t-paper-play.mjs` `ONLY=egg`;
- the map (`t-paper-map.mjs`, `SETS=bos`), the place shots, and a watched walk through every room and way.

## How it would be built

1. The shore (if B) and the rooms and ways as polygons, on the map; the map report quiet.
2. The wood: belts, rims, fronts, ground cover. Shots of every room and way at 750 × 313; a walk through each with the
   watchdog.
3. The bridge's camera and the glade with the harpist at the arch and the five spots; the boswake test.
4. Everything else that moved (owl, cameras, places, tests), then `/paper-look bos` and ship.

## Not checked

- **The mock is the glade only.** The other rooms are on the sketch, not seen in the game.
- **The draw cost** of the thick wood on the phone: not measured. Today's start is 368 draws; the belts are one draw, but
  several hundred more cards cast shadows.
- **The ways' camera** (rise about 0.6): reckoned, not seen.
- **The coves:** drawn, not built or seen.
