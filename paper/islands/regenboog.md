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

## History

- 2026-12-01, first redo: a candy fair round a rainbow, on flat ground.
- Then a dense candy wood. Oscar: "for candy island it should have a different feel" (too like the forest).
- 2026-12-02, candy hills and a syrup river: terraces of card 0.25 high, then smooth hills (one height field, a land
  sheet, draped ways). Oscar: "it looks messy as fuck. lets go back to the normal look ... it was really too much visually
  with all the paper layers. we need a good redesign for this candy land."

## Brief: a flat, calm candy garden (2026-12-02)

**Idea:** flat candy-pink ground like the other islands (flat card with cut edges, no stacked layers), where giant sweets
each have one place of their own, and the striped ways lead from the jetty to each thing. Fewer things, each one reading
clearly from the camera. Height comes only from the cake and the palette (a step up).

**Landmarks**

- the rainbow at the back, with a gate of two candy canes in front of it;
- the cake with its slide (east);
- the lollipop row along the main way, ending at the monkey's giant lollipop by the round place;
- the flamingos' pink pond.

**Zones**

- **West, by the jetty:** the parrot's drums, the candy floss lady, the alpacas, the memory house.
- **Middle:** the round place (gumball machine, rainbow tree), the mushroom ring north of the way, the palette south of it.
- **North:** the rainbow, its row of beds behind it, the xylophone house.
- **East:** the stamp house, the pond, the cake and slide.
- **South:** the rabbit's holes, the gummy bear, the maypole.

**Ways:** the main way from the jetty to the round place. From the round place they go:

- north, through the cane gate, to the rainbow;
- north-east, off that way, to the xylophone house;
- east, to the stamp house;
- south-east, past the pond, to the slide's end and the cake's stair.

Side ways:

- off the main way: to the memory house and to the alpacas;
- off the south-east way: between the rabbit's holes to the maypole (it used to start on bare lawn).

Side ways start in the middle of the way they leave and are laid first; the round place is laid last (`joined`). The
map's report names only these joins.

**Sweets, each kind in one place** (and which ideas are the session's own):

- **Lollipop row** (own idea): three giant lollies a step north of the main way, never between the camera and her. A gap
  where the mushroom ring opens onto the way.
- **The monkey's lollipop** (own idea to move it): the biggest, at the end of the row by the round place. West of the stamp
  house it stood between the camera and her at the xylophone house's door.
- **Cane gate** (own idea): two canes, hooks turned to each other, beside the rainbow's way where it leaves the round
  place. They frame the rainbow, beside the way.
- **A stand of three canes** behind the xylophone house.
- **Floss trees** in pairs, only along the back.
- **Clouds** along the back.
- **Gumdrops** in three little heaps: behind the rainbow's beds, in the south-west corner, by the grove behind the memory
  house.
- **Beds:** one by each house's door, and the rainbow's row of beds.

**Gone**

- The hills: `height`, the land sheet, `drape`, the terraces, hollows and valleys.
- The climb and its lookout.
- The syrup river and its three wafer bridges. On flat ground it had no source, and its one remaining crossing crowded the
  pond, the rabbit and the gummy bear into one corner.
- The places `lookout`, `spring`, `wood` and `bridge`. New: `lollies`. Moved: `monkey`.
- The scattered gumdrops and the stray cane.

**What must stay** (unchanged): the jetty and its notch, the drums, perch and mat, the rainbow at (0, -5.04), the palette
and `paint`, the maypole, the gummy bear, the cake and `HILLBOX`, the big mushroom, the gumball machine, the round place,
the rainbow tree.

![the candy island from above, flat](regenboog-map-rebuilt.jpg)

Still to judge: from the default camera the gummy bear stands blurred in the foreground of the `pond`, `rabbit` and `tree`
shots, as before.

## No ways, three low rises (2026-12-02)

Oscar, on the flat island: "now its flat but thats not necessary. we can have some heightened parts, but dont go too crazy
with it. some house can be on a heightened part. if we want a really higher part, we can add pebbles to climb. i think the
paths are ugly. how about no paths in candy island."

- **No ways at all:** gone are the striped ways, the round place, the flare off the jetty and the paved spots at the
  doors. The "Ways" part of the brief above no longer holds. She walks anywhere; the sweets, houses and rainbow are what she
  walks to.
- **Three low rises** (`RISES`, `H_RISE` 0.26: a single card with its cut edge, stepped up onto anywhere), one under each
  game house with its bed: lilac under the memory house, lemon under the stamp house, mint under the xylophone house.
  Things standing on a rise take its height (`riseAt`). The places `memory`, `stamps` and `xylophone` moved onto them.
- **No high part with pebbles yet.** A game house is entered by walking to its door, which a climbing wall would break,
  and `__p.reach` does not count climbing walls. If one is wanted, it should be a lookout of its own with nothing that has
  to be walked to on top.

## From the plan

Moved here from `paper/PLAN.md` on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The candy island, set right (Oscar, 2026-12-01)

"the recently added cake in candy island is buggy ... i cannot for the life of me climb the stairs ... we should instead zoom
in and have almost like a side view where we spiral around the cake"; the mat at the drums and the gummy bear's lemonade
"floating" over the island's edge; "the candy island [does not need] a coast line"; the paint "feels kinda flat ... maybe more
arranged like a painters palette around the paper"; the hug "as if the gummy bear gets an extra pair of arms".

- **The cake's stair** (macarons.js) is fifteen wedge wafers with no gaps, once round the cake, and a rail (`S.guide` in
  paper.js): any push on it is up or down along it. A tap on the cake: up by herself; up there a tap on the lawn: down and
  over to it. The camera while she climbs is close, low and beside her, out from the cake, going round with her (`S.lens`);
  tall things in its way are hidden while they are. The camera's turn always takes the short way round. The cake stands a
  step further in from the shore.
- **No sand round the candy island**: the candy ground goes to the sea. The drums, her mat and the parrot's perch a step and
  a half further from the jetty; the gummy bear's pond further in (its wading floor had stayed at the old place).
- **The painting corner** lies on a big wooden palette a step up from the lawn, the paper on it, the three paints in a curve
  round its west end, the water by the thumb hole (mine: the palette's shape, the thumb hole).
- **The hug**: his arms are one card from his shoulders round her back (gummy.js ARMS), no arms on his own drawing.
- **The strawberry on the cake** (macarons.js; Oscar: "add the bite", my idea): up on the top a tap on it and she goes to its
  side and takes a big bite: a bitten card, pale inside, crumbs, a munch, a giggle, her baby hops. About eight seconds later it
  is whole again with a little pop. From below, a tap on it is a tap on the cake (up she goes first).

### The rainbow island (`regenboog`): built as a first pass

East of the beach over a long bridge (its own). (`eiland` is still the name of the first test island, a world of its own.) **A real rainbow** at the back, big enough to walk under: a tap and she is carried up one side, goes slowly over the top and fast down the other, the camera far back. **Paint**: three puddles; walking through one colours her feet and her next thirty-odd steps leave prints of that colour, which stay (the newest 140). **Mushrooms**: four springy ones; walking onto one bounces her, the big one highest. Two flamingos in a pink pond (tap one, the other does the same a moment later), the parrot on its perch (squawks), the rabbit and its three holes (a tap: down one, and it peeks out of the next; a tap on the peeking rabbit: found). Trees in the rainbow's six colours. To come: the rainbow tree and its fruit if the adventure wants them, the boat from the beach.
