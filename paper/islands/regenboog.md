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

## Brief: candy hills and a syrup river (Oscar picked it, 2026-12-02)

The first redo (2026-12-01) was a candy fair round a rainbow, on flat ground. The second filled it with a dense candy wood.
Oscar: "for candy island it should have a different feel" (the wood was too like the forest). He picked **candy hills and
a syrup river**.

**Idea:** rolling, layered hills of marshmallow and gumdrop, and a pink syrup river winding across, with little wafer
bridges. Sweets are dotted on the slopes. It is open and bright: you look out over it, and the cake hill fits right in.

**Landmarks**

- the marshmallow hill (north-west, four terraces, a lookout on top);
- the rainbow, with the cloud hill behind it where the syrup springs;
- the cake with its slide (east);
- the syrup river and the flamingos' pond, now its syrup lake;
- the three game houses.

**Hills** (`HILLS` in `set-regenboog.js`): rounded terraces cut from card, stacked, each 0.25 higher than the one under
it, so she walks up them anywhere (she steps up 0.34). The colours are soft: marshmallow white, lilac, gumdrop mint and
lemon. High at the back, low at the front, because the camera looks north over them:

- the marshmallow hill (4 terraces, to 1.0) in the north-west;
- the cloud hill (3, to 0.75) behind the rainbow;
- the gumdrop hill (3, to 0.75) between the xylophone and the stamp house;
- the lemon hill (2) behind the cake;
- low mounds (1): on the way up to the marshmallow hill, by the landing, at the front between the alpacas and the
  maypole, and south of the rabbit's holes.

Nothing that wanders stands on a hill, because the alpacas, children, rabbit and flamingos keep a fixed height. The
houses and toys stay on the ground.

**The syrup river:** it springs on the cloud hill and runs down its terraces. It winds south-east under the xylophone's
way and the stamp house's way into the flamingos' pond, then out under the slide's way to the sea.

- She cannot walk in it; with the snorkel she swims, as in the pond (`S.water`, the pond's own rule).
- Three wafer bridges carry the ways over it. Each is a deck 0.18 up, along the way, with low rails.

**Ways** (as before, the candy kind): they now climb. A way laid over a hill is cut where the ground changes height, and
each piece lies on its own terrace (`runs`). A new way leads from the main way over the gumdrop mound and up the
marshmallow hill's terraces to the lookout.

**Sweets on the slopes, few:**

- gumdrops (a new card, `GUMDROP_CARD`) in little groups;
- lollies and canes on the gumdrop hill;
- clouds on the cloud hill and the marshmallow hill;
- floss trees as accents, two of a colour.

The dense wood is gone. `clearInFront` still takes away a tall card between the camera and her, and every shot keeps
`clearView: true`.

**What must stay**

- The jetty's outer end and posts: the boat docks there (`boat.js`, `voyage.js`).
- The drums, the perch and her mat: placed on Oscar's own words, and `parrotoar.js` walks her there.
- The rainbow at its place and at ground height: the voyage and the ride test depend on it.
- The palette and `paint`: `t-paper-palet` derives its measure from that place.
- The maypole, the gummy bear, the cake and `HILLBOX`: each placed on Oscar's own words, and the cake tests know them.
- The big mushroom, the gumball machine, the round place and the rainbow tree.

## Built (2026-12-02), not yet seen by Oscar

![the candy island from above, rebuilt](regenboog-map-rebuilt.jpg)

- **Kept from the first redo:**
  - the landing (a notch in the land, two treads of the jetty's wood, the way flaring from the planks' width);
  - the ways from the round place to each thing, and the side ways to the alpacas and the maypole;
  - the beds by the doors and the six rainbow beds behind the rainbow;
  - the stamp house and the monkey west of the cake;
  - the gumball machine and the rainbow tree off the line to her at the rainbow.
- **New places:** `lookout` (the marshmallow hill's top), `spring` (in front of the cloud hill), and `bridge` (the stamp
  house's way's bridge). The `monkey` place moved to (8.0, -2.6), off the river's bank. The rabbit's middle hole moved
  to (4.4, 9.4), west of the river.
- **Speed:** `__p.stats()` at `start` / `middle` / `paint`:

  |                         | calls           | triangles          |
  | ----------------------- | --------------- | ------------------ |
  | before (the candy wood) | 163 / 251 / 278 | 239k / 191k / 231k |
  | after                   | 162 / 255 / 282 | 292k / 251k / 291k |

  The extra triangles are the terraces, the river and the ways cut into pieces per terrace.

- **The map report** names the bridges over their ways and the river's two ends in the pond. They lie on top of each
  other on purpose: a bridge over a way, the river running into its lake.

Still to judge:

- The `hilltop` place shot starts mama's film the first time. Take it alone (`PLACES=hilltop`).
- From the default camera, the gummy bear stands blurred in the foreground of the `pond` and `rabbit` shots, as before.
