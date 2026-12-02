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

**Idea:** the land itself rolls. Big terraced hills of marshmallow and gumdrop merge into each other over most of the
island, high at the back and low at the front. The ways and a pink syrup river run in the valleys between them, and
little arched wafer bridges cross it. Sweets stand on the crests and shoulders. It is open and bright: you look out over
it, and the cake hill fits right in. (A first try, separate small hills standing on a flat plain, read level and left the
south bare. The coordinator turned it down.)

**Landmarks**

- the marshmallow hill (north-west, up to 2.0, a lookout on top);
- the rainbow in its hollow, with the hill behind it where the syrup springs;
- the cake with its slide (east);
- the syrup river and the flamingos' pond, now its syrup lake;
- the three game houses, each in its own nook.

**The land** (`height` in `set-regenboog.js`): one height over the whole island, cut every 0.25 into terraces. A
marching-squares pass over a fine grid gives each level's outline, and each level is one piece of card, its cut edge
showing. She walks up them anywhere, because she steps up 0.34. The height is built in four parts:

- **A base** that rises from about 0.8 at the front to 1.6 at the back.
- **Big hills** (`BUMPS`): north-west, behind the rainbow, north-east, behind the cake, by the landing, and low ones in
  the middle and at the front.
- **Valleys** along every way and the river (`VALLEYS`), down to the ground, with the land rising beside them at 0.5 a
  step. Each terrace is about half a step wide.
- **Hollows** (`HOLLOWS`) where things keep their own height: the drums, the candy floss lady, the mushrooms, the rainbow,
  the round place, the rabbit, the pond, the gummy bear, the maypole, the cake, the landing and the three houses.
  - Two hollows are raised terraces instead: the palette lies on a terrace at 0.5, and the alpacas' meadow is one at 0.75
    (they walk on what is under them).
  - Things with a fixed height stay at the ground: the rabbit, the flamingos, the maypole's pole, the rainbow, the cake
    and the gummy bear.
- **The coast:** the land steps down to the sea in terraces, steep at the back and gentle at the front.

**The syrup river:**

- It springs high on the hill behind the rainbow. A little fall of syrup runs down each cut edge.
- It winds along the valley under the xylophone's way and the stamp house's way into the flamingos' pond (its lake),
  then out under the slide's way to the sea.
- It is one smooth ribbon, wider where it slows, glossy pink with a pale edge and a shine down its middle.
- She cannot walk in it; with the snorkel she swims, as in the pond (`S.water`).

**Bridges:** where a way crosses the river (worked out from the two lines), there is a little arch of wafer along the way:

- a gentle hump, its deck sliced into floors one a little higher than the last;
- the wafer's grid pressed into it;
- two rails of rolled wafer on red-and-white candy-cane posts.

**Ways:** they run in the valleys. One climbs: from the main way over the middle mound and up the marshmallow hill's
terraces in a zigzag to the lookout. A way over changing ground is laid in pieces, one per terrace (`runs`).

**Sweets, few, on the crests and shoulders:**

- floss trees in pairs;
- lollies and canes on the north-east hill;
- clouds;
- gumdrops in little groups.

`clearInFront` still takes away a tall card between the camera and her, and every shot keeps `clearView: true`.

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
  - the beds by the doors and the six rainbow beds;
  - the stamp house and the monkey west of the cake;
  - the gumball machine and the rainbow tree off the line to her at the rainbow.
- **Places:** new ones are `lookout` (the marshmallow hill's top), `spring` and `bridge`. The `monkey` place moved to
  (8.0, -2.6), off the river's bank. The rabbit's middle hole moved to (4.4, 9.4), west of the river.
- **Speed and the map's report:** see the commit message.

Still to judge:

- The `hilltop` place shot starts mama's film the first time. Take it alone (`PLACES=hilltop`).
- From the default camera, the gummy bear stands blurred in the foreground of the `pond` and `rabbit` shots, as before.

## Smooth hills (2026-12-02)

Oscar, on the terraced hills: "cant it be smooth hills at least for the larger one in top left? its a bit too much visually otherwise". The whole land is now one smooth sheet over the same height (soft pastel by height: candy pink in the valleys, lemon cream, mint, lilac on the tops). Her floor follows the slope: a floor may carry `fn` for its height (paper.js `floorAt`). Ways and the spring lie draped over the hills. Draw calls at the lookout: 134. All island tests pass.
