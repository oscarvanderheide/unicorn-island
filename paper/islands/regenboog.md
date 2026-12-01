# The candy island (`regenboog`): inventory and brief

Map: `SETS=regenboog node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). The island lies under the sea until the seven
rings are done; `?set=regenboog` (what the map and the place shots load) raises it at once. A copy as of 2026-12-01 is
next to this file (`regenboog-map.jpg`, `regenboog-map-labels.jpg`). The map is in the world's measure. `set-regenboog.js`
uses its own: world = set + (129.65, 53.53). Coordinates below are the set's own, as in the code.

## What is there now

| What                                                    | Where (set)                                                                                                                  | Hangs on it                                                                                                                                           |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Land: an oval of candy pink, 43 by 30, no sand round it | `regenboogLand()` in `lands.js`                                                                                              | it rises from the sea after the rings (`voyage.js`, toy `opkomst`)                                                                                    |
| The jetty                                               | west, x -23.8..-20.4 at z 0, its planks running up onto the land with a bridging floor                                       | the boat (`boat.js`, `voyage.js`), the parrot's grab (`parrotoar.js`); place `west`; camera `brug-regenboog`; `t-paper-oarwater`, `t-paper-candylead` |
| The striped path                                        | jetty to the round place, wiggling four times                                                                                | nothing                                                                                                                                               |
| The round place                                         | (-0.28, 1.26)                                                                                                                | the gumball machine (0.85, 0.1); place `middle`                                                                                                       |
| Stepping stones                                         | two rows in the rainbow's colours: up towards the rainbow (stops two steps short), east towards the pond (stops on the lawn) | nothing                                                                                                                                               |
| The rainbow                                             | (0, -5.04), at the back                                                                                                      | the ride (`wonders.js`), the voyage throws her on its top; place `bow`; spot `regenboog`; camera `boog`; `t-paper-play` (`rainbow`)                   |
| The rainbow tree                                        | (2.52, 2.24), on the place's east edge                                                                                       | the fruit; place `tree`                                                                                                                               |
| The mushroom ring                                       | (-10, -3)                                                                                                                    | the big one is `paddenstoel` (spot hard-coded); place `shrooms`; `t-paper-play` walks onto it from 1.6 east                                           |
| The memory house                                        | (-16.2, -5.0)                                                                                                                | `games.js`; place `memory`; `t-paper-play` (`games`)                                                                                                  |
| The stamp house                                         | (15.7, -3.6), a step from the cake's wafers                                                                                  | `games.js`; place `stamps`                                                                                                                            |
| The xylophone house                                     | (7.8, -10.6)                                                                                                                 | `games.js`; place `xylophone`                                                                                                                         |
| The parrot, its perch and the drums                     | perch (-13.9, 2.3), drums (-15.9, 2.1), her mat south of them                                                                | `feathers.js`, `parrotoar.js`; place `drums`; camera `trommels`; `t-paper-parrotoar`, `-parrotfeather`                                                |
| The candy floss lady                                    | (-11.5, 3.0), beside the path                                                                                                | place `candyfloss`                                                                                                                                    |
| Two alpacas                                             | wander (-14.4..-11, 6.4..9.4)                                                                                                | place `alpacas`                                                                                                                                       |
| The palette                                             | (-3.2, 6.9), a step up                                                                                                       | the paints (`wonders.js`); place `paint`; camera `palet`; `t-paper-palet` (uses set coordinates from `paint`)                                         |
| The maypole and the children                            | (-1.2, 12.4)                                                                                                                 | place `children`; `t-paper-palet`                                                                                                                     |
| The rabbit and its holes                                | (4.48, 6.44), (7.56, 7.28), (2.66, 7.84)                                                                                     | place `rabbit`                                                                                                                                        |
| The flamingos' pond                                     | (9.24, 3.64)                                                                                                                 | the flamingos; place `pond`                                                                                                                           |
| The gummy bear in his lemonade                          | (9.6, 9.3)                                                                                                                   | `gummy.js`; `t-paper-characters`                                                                                                                      |
| The cake, its stair and slide                           | (16.0, 1.9), stair foot (18.3, 4.5), slide end (15.1, 6.4)                                                                   | `macarons.js`, `mamafly.js`; places `hill`, `hilltop`; camera `macarontop`; `t-paper-macarons`, `-cakestair`, `-mama`, `-candylead`                   |
| The monkey on his lollipop                              | (12.2, -0.6), south-west of the cake                                                                                         | place `monkey`                                                                                                                                        |
| Candy-floss trees                                       | ten groves of two or three, by `findSpots`                                                                                   | nothing                                                                                                                                               |
| Pompom beds                                             | fourteen mint beds by `findSpots`, anywhere with room                                                                        | nothing                                                                                                                                               |
| Clouds, lollies, canes                                  | six, six and four, each where it happened to fit                                                                             | nothing                                                                                                                                               |

## What the map shows

![the candy island from above](regenboog-map-labels.jpg)

- **One path.** The striped path runs from the jetty to the round place and stops. Nothing else on the island has a way to
  it: not the houses, the rainbow, the cake or the slide.
- **Stepping stones lead nowhere.** The row towards the rainbow stops two steps short of it. The row towards the pond ends
  on the open lawn.
- **The beds are scattered.** Fourteen mint beds lie wherever `findSpots` found room. None belongs to anything.
- **The groves are scattered too.** Ten groves stand wherever there was room, mostly in the north-east behind the cake.
  From the camera the cake hides them.
- **Things jammed or hidden:**
  - the stamp house stands a step from the cake's stair, and from the camera the cake hides her at its door;
  - the monkey sits south-west of the cake, right behind the slide's high bend, so from the camera the slide hides him
    and her;
  - a cloud stands against the memory house's east wall.
- **The jetty's planks lie on the land.** They run onto the candy ground, with a floor bridging the step. These are the
  "loose planks on the ground" Oscar turned down on the meadow.
- **Flat**, all of it, except the palette and the cake.
- The report's two hits: the path's inner stripes run into the round place.

## Brief (a proposal for Oscar to change)

**Idea: a candy fair round a rainbow.** From the jetty one striped candy way runs east to the round place in the middle.
From there a way goes to each thing:

- north to the rainbow's foot, and on to the xylophone house;
- east to the stamp house, where the monkey sits on his lollipop;
- south-east between the flamingos and the lemonade to the slide's end and the cake's stair.

Low rises at the back carry the clouds and the sweets. All round, the island is a **candy wood**: candy-floss trees,
giant lollies and canes in thick stands, one kind to a stand, and the ways wind through it. Open ground is only at the
round place, the jetty's landing, the pond and the clearings where the things are. She comes upon the alpacas, the
children at their maypole, the rabbit, the palette, the drums, the gummy bear and the candy floss lady as she walks
(Oscar, on the forest: "there's a lot of empty space ... the idea is to discover things walking through the trees").

**Landmarks**

- the rainbow (back, middle);
- the cake with its slide (east);
- the three game houses: memory in the west, xylophone at the back, stamps in the east;
- the palette (front);
- the floss wood on its rise (north-west).

**Zones**

- **The arrival (west):** the jetty in its notch, two floss trees north of the landing to greet her. South of the way, the
  parrot on its perch with the drums, and the candy floss lady at the way's side. A branch goes north to the memory house,
  with a bed by its door.
- **The floss wood (north-west):** a low rise with two groves (pink, violet), a cloud, a cane and a wild bed of pompoms on
  its slope. The mushroom ring stands on the lawn in front of it.
- **The rainbow (north):** the way ends at its foot. Behind it lie six little beds in its own colours, red to violet. The
  cloud hill rises behind them, with two clouds and a mint grove.
- **The houses at the back (north-east):** the xylophone house with a bed by its door. The stamp house sits west of the
  cake, not behind it, with the monkey's lollipop beside it. The lolly knoll between them has three lollies and two canes.
- **The cake (east):** the stair, the slide and the way to them. Two floss trees stand behind the cake.
- **The front (south):** the palette, the maypole, the rabbit's holes, the pond and the gummy bear. All of it is on open
  lawn, with nothing tall.

**Paths** (all the island's own kind: cream, with a lilac and a mint stripe; the stripes stop short where a way meets the
round place, another way, a door or the landing)

- The main way: from the jetty's landing, in one gentle line, to the round place.
- Off it, north-west to the memory house's door.
- From the place north to the rainbow's foot, and off that north-east past the rainbow's east foot to the xylophone house.
- From the place east to the stamp house's door.
- From the place south-east past the rabbit's holes, between the pond and the lemonade, to the slide's end and the stair's
  foot.
- No stepping stones.
- **The landing:** the jetty comes in through a notch cut in the land. Its planks run into it, and two treads of the same
  wood step up to the candy ground (the deck lies at -0.12, the ground at 0, as on the meadow). The way starts there as
  wide as the planks and narrows softly to its own width.

**Height** (each low enough to walk onto anywhere; nothing that wanders stands on them, as the alpacas, children, rabbit
and flamingos keep a fixed height)

- the floss wood's rise (0.26), north-west;
- the cloud hill (0.2), behind the rainbow;
- the lolly knoll (0.22), between the xylophone house and the cake.
- The middle and the front stay flat: the rainbow (the voyage drops her on it), the palette, the pond, the maypole.

**What must stay**

- The jetty's outer end and posts: the boat docks there (`boat.js`, `voyage.js`).
- The drums, the perch and her mat: placed on Oscar's own words, and `parrotoar.js` walks her there.
- The rainbow at its place and at ground height: the voyage and the ride test depend on it.
- The palette and `paint`: `t-paper-palet` derives its measure from that place.
- The maypole, the gummy bear, the cake and `HILLBOX`: each placed on Oscar's own words, and the cake tests know them.
- The big mushroom, the gumball machine, the round place and the rainbow tree.

## Rebuilt (2026-12-01)

![the candy island from above, rebuilt](regenboog-map-rebuilt.jpg)

Built as briefed, not yet seen by Oscar:

- **The landing:** a notch in the land as wide as the planks. The planks run into it, and two treads of their own wood
  step up to the ground. The way flares from the planks' width to its own. The old bridging floor is gone. A strip of
  ground floor runs up to the first tread, because the land's floor keeps 0.22 in from its edge. Walked with keys from
  the deck onto the land and back.
- **Ways:** six, each from somewhere to something, as in the brief. Two side ways end at something to find: from the main
  way past the candy floss lady to the alpacas' meadow, and from the rabbit's clearing on to the maypole. The stepping
  stones are gone.
- **The candy wood** (`STANDS`, `CLEARINGS` in `set-regenboog.js`): about 150 trees, lollies and canes on a jittered
  grid. Each spot belongs to the nearest of fourteen stands, and each stand is one kind (floss of one colour, lollies or
  canes). The wood keeps off the ways, the clearings, the houses, the cake, the named places and the shore.
  - They are cards in the island's one plant piece, so the wood costs no draws: `__p.stats()` calls are 158 at `start`
    and 258 at `middle`, the same as before.
  - A tall card between the camera and her is taken away while it stands there (`clearInFront`, in the set's step). It
    uses the same rule as `hideTreesInFront` in `paper.js`, which works only on `q.trees`, not on these cards. The shots
    also carry `clearView: true`.
- **Planted by hand** (`GROVES`, `BEDS`, and the lists of clouds, lollies and canes in `set-regenboog.js`), in place of
  `findSpots`:
  - five groves of one colour each: two in the floss wood, one on the cloud hill, two by the landing, two behind the cake;
  - beds by the memory, stamp and xylophone doors;
  - a wild bed on the floss wood's slope;
  - the six rainbow beds;
  - three clouds, three lollies and three canes, all on the rises.
- **Rises:** the floss wood, the cloud hill and the lolly knoll (`KNOLLS`). Everything planted on them stands at their
  height (`groundAt`).
- **Moved:**
  - the stamp house, from (15.7, -3.6) to (10.8, -5.4), west of the cake (place `stamps` to (10.8, -2.8));
  - the monkey's lollipop, from (12.2, -0.6) to (8.5, -4.5), beside the stamp house (place `monkey` to (7.4, -2.9));
  - the rabbit's middle hole, from (7.56, 7.28) to (6.0, 7.6), off the south-east way;
  - the unicorn's start, to (-19.4, 0.75), off the treads;
  - the gumball machine, from (0.85, 0.1) to (1.7, 1.4), and the rainbow tree, from (2.52, 2.24) to (3.9, 2.3) (place
    `tree` with it). Both are off the line from the camera to her at the rainbow, where they stood blurred in front of her.
- **New places** for the place shots: `wood`, `beds`, `slide`.

Not changed: the jetty's end and the boat, the rainbow, the round place, the mushrooms, the memory and xylophone houses, the drums, the parrot, the candy floss lady, the alpacas, the palette, the
maypole, the pond, the flamingos, the gummy bear, the cake, the stair and the slide, the cameras.

Still to judge:

- The place shot `hilltop` starts mama's film the first time (the baby leads her to the top), and every shot after it
  is the film. The layout does not cause this: the film starts on the cake's top the first time. Take it last, or apart (`PLACES=hilltop`).
- From the default camera, the gummy bear stands blurred in the foreground of the `pond` and `rabbit` shots. He does
  not cover her, and he was there before.
