# The candy island (`regenboog`)

> **Being rebuilt (since 2026-12-24). This page gets its feeling and its story beats when that is done.** Until then, in Oscar's words: a really
> crazy, fun, Disneyland type of experience. The plan he said yes to, a surprise party that welcomes the girls and the baby
> unicorn (no birthday), is `regenboog-party-plan.md`; it comes to main with the new island. What must hold for the
> story: the eruption throws them onto the island, they get the star here, the baby wants to fly after her mama and falls, and the
> parrot's feather makes them think of the witch.
>
> **Everything below describes the island as it was before.**

Map: `SETS=regenboog node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). The island lies under the sea until the seven
rings are done; `?set=regenboog` (what the map and the place shots load) raises it at once. A copy as of 2026-12-01 is
next to this file (`regenboog-map.jpg`, `regenboog-map-labels.jpg`). The map is in the world's measure. `set-regenboog.js`
uses its own: world = set + (155.05, 53.53). Coordinates below are the set's own, as in the code.

**Taking this island on next? Start with `regenboog-handoff.md`** (2026-12-17): Oscar's goals, what was tried, what must
not break.

## Areas now

How each area stands today, kept by whoever adds or moves something there (`placing-things` skill). An area not listed has not
been written down yet.

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The landing beach, west | A small sandy beach where the boat comes in. The parrot's, with the band | **Rainbow**, sand, north: its feet on clouds, a sprinkle heap where its slide sets her down. **Band**, a round biscuit floor of its own, south of the way: four drums round the parrot's stone, her mat before them, the perch behind | running in off the boat |
| The bears' picnic, beside the way | A lawn outside the town's doors. The honey bears came for the day to pick candy floss, before the cubs hid | **Handcart**, on its own lawn south of the way: heaped with floss, the third cub asleep in the heap; the bears' blanket beside it with a honey pot and three little pails in the cubs' colours. **Hedge lawn**, north of the way: three bushes, a cub in one; the snail at its east end | the way itself, where found cubs hop home |
| The biscuit doors | The gate in the wall round the town. The honey bear sits before it | **Doors**: a fan of sand, the way ending at their step, hedges and floss trees mirrored either side | the bear family hopping home; the doors' film |
| The floss grove, east | Where the town's candy floss is picked. The picker is not there, only their ladder and basket | **Three trees**, mint lawn: a cub up in the middle one, the ladder and basket at the first. **Jelly** in front of them, with sprinkles fallen from the crowns north-east of it | bouncing on the jelly |
| The square | The town's little square, a few steps in from the doors, being dressed for a party (`regenboog-party-plan.md`, step 2, 2026-12-24). The honey bears keep it: the big one is at the bunting with the pink cub, the other two eye the sweets (it is at its lemonade stand while she is at the market) | **Folding cake**, middle of a round biscuit floor: flat on its foot, the lost star in its icing (`foldcake.js`). **The gummy bear**, right of it, behind a lollipop too thin to hide him. **Party table**, left (`partytable.js`): sweets, balloons, a present, three hats, one with a hole for a horn. **Two houses** behind, bunting half hung between them, the ladder at its loose end | the ring round the cake, for the party; the lawn between the doors and the square, for the scooter |
| The west bend | **No clear shape and no keeper**, a stretch between the square and the terrace | **Mushrooms**, pink ground: four to bounce on, round the climbing tree. By the way: the orange jelly, a glitter heap, a snail | bouncing |
| The games terrace | A village green with games. The children keep the maypole going, the monkey the lollipop | **Maypole**, lilac terrace: two children, two benches looking at it. **Three houses** along the back under bunting, a sign on each: memory, xylophone, stamps | dancing round the maypole |
| The way behind the houses | A short lane from the square to the garden's stair, in under the bunting; seen by the square's own camera | **Way**, biscuits: a gumdrop row and floss trees on either side | the walk up |
| The garden | A lawn on the island's high north end. Nobody seen; two lambs and the rabbit live there. The old cake with its slide stood here until 2026-12-24 | **Rainbow tree**, green lawn, in the middle: a pompom bed either side. **Behind**: rabbit holes, clouds. The lambs graze its west side | quiet for now; the plan's later steps use the north shore |
| The east bend | The place where a candy-island child plays, beside the way from the square to the market | **Hopscotch**, on a lilac floor of its own, north of the way: a row of big marshmallows west to east (one, one, two, one, two, a round peppermint one), the child before the first one (`hopscotch.js`). **Raspberry pond**, pink ground south of the way: two flamingos, the birdwatcher | hopping; the strip south of the row, to step on from |
| The market street | The town's fair. The candyfloss lady keeps the first stall, the honey bear the lemonade stand (`lemonade.js`); the gumball machine and the fountain need nobody | **Row**, on a biscuit pavement like the square's, between candy canes under one bunting: floss cart with two sugar sacks beside it, gumball machine, lemonade stand, chocolate fountain. The way runs into the pavement. Past its east end the big cupcake, a hiding place | strolling along the stalls |
| The alpacas' stop, west of the way | Where the sugar is brought. Two alpacas, who carry it to the floss cart one sack at a time (`sugar.js`; a tap on the sacks sends one) | **Sacks**, ground white with sugar, half in the trees' shade: the trough behind them | the loaded one's lane, along the ground's east edge |
| The rides | The fair's rides, before the stalls | **Gumball bath**, mint lawn: red-rimmed floor before its machine. **Seesaw**, a lilac-rimmed floor of its own, east | walking round both; the bear's green gumball comes to rest north-west of the bath |
| The painting corner | Where the town's children paint, by the sea. Nobody seen, only their paintings | **Palette**, yellow ground: the sheet, three paints, water; behind it three paintings on a low line between two canes. A camera of its own from higher up (`palet`) | walking paint over the sheet |

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **East bend**: the flamingos' pond could trade places with the west bend's mushrooms.
- **West bend**: jelly and glitter heap lie by the way for no reason.
- **Three jellies** (purple, orange, raspberry) and **four heaps** to run through (sprinkles twice in the bay and on the square's rim, glitter at the west bend): the same thing all over the island.
- **The market** has two workers and no customers; the strip behind the stalls is bare.
- On the wrong side of a fence: nothing.

**The hopscotch, 2026-12-23** (Oscar: "maybe we can have hopscotch somewhere else. i think candy island would be a great fit"; the
spot, the marshmallows and the child are Claude's). It took the place of the square of marshmallow tiles that lay there by
itself (Oscar's pick of 2026-12-19): the same marshmallows, bigger, still squeaking when walked over. A tap squashes one at once and
she hops there; any order is good, nothing is counted. No camera of its own.

**The bay, 2026-12-22** (Oscar: "the starting area feels either too large or too empty ... dont overcrowd either"; the layout is
Claude's). One way of golden biscuits runs from the jetty to the doors' step and stays. Sand is where feet go; what is not walked is lawn.
Each group has ground of its own, about one to a phone screen. The west shore cannot move: the jetty, the boat, the
voyage and the parrot's film hang on it. From the bear, none of the cubs' hiding places may be in the picture.
From above, before and after: `regenboog-bay-before-after.jpg`.

**No water in the bay, 2026-12-22** (Oscar: "I don't think there should be water in the starting area of the candy island. We
just got from the beach with a large lagoon, and we rode with a boat over the ocean"; the cub "could hide somewhere else").
The bathing pond, the doughnut ring and the paddling in it are gone. A lawn with the bears' handcart lies there (Claude's
choice): the third cub sleeps in the floss, two ears come up as it breathes, a tap wakes it. The blanket moved next to the
cart, and the south shore came in about a step and a half. Do not put water back in the bay.

**The honey bear's stand, 2026-12-22** (Oscar's pick). There is one honey bear: at home on the square, or at the stand. It
leaves home only out of the picture; at the stand it comes up from behind the counter (`lemonade.js`).

**The market, 2026-12-22** (Oscar picked it from the list of random areas; the layout is Claude's). It had a perfect row of
stalls with "a toy box emptied in front": seesaw, sprinkles, gumballs, palette and alpacas on one floor. Now each has ground of
its own along one way: the alpacas' stop, the pavement, the rides, the painting corner on the bare ground by the sea. The
sprinkle heap went (the bear's gumball has not used it since 2026-12-18). What stands between the camera and the rides stays
low (the drying line is 0.8 high). The zones of the cameras `oostbocht`, `snoep`/`snoepweg` and `palet` meet at z 14 and
z 7.7: nearer to the market, the way on lies under the buttons. From above, before and after: `regenboog-market-before-after.jpg`.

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

## A hill you walk round (2026-12-17, built as a rough first version to try)

Oscar, after the plan below: "it really needs to feel like we are exploring the island, so we start at one point and must
walk a bit and see/discover/explore things and then we go up the next level. we could leverage the thing that we do on the
cake with the camera turning." Asked which shape would work best for that: stacked levels that all face the camera show
everything at once from the shore (the first build's own picture showed it), so the session chose a hill you walk round
(`regenboog-spiral-sketch.jpg`). Then, on the first shots: "it feels kinda cramped".

What is built:

- The island is a quarter bigger (`lands.js`: 27 × 19 instead of 21.6 × 15.2), its west shore and jetty where they were
  (`ORIGIN.regenboog` moved east by 5.4). Everything on it moved out with it.
- Three levels, a lap each: the shore all round at the sea's height, the lawn 1.6 up, the garden with the cake 3.2 up.
- On the shore, from the jetty round the south: the parrot and its drums, the candy floss lady, the rainbow (where she
  lands), the alpacas in the clouds, the flamingos' pond, the gummy bear. The way up is the gumdrop wall past the gummy
  bear, on the far side from the jetty.
- On the lawn: the stamp house, the gumball machine, the maypole, the rabbit's holes, the xylophone house, the memory house,
  the mushrooms, the lollipops, the monkey, the rainbow tree and the palette. The way up to the garden is the gumdrop wall
  beside the palette, on its south face.
- On top: the cake, its stair and its slide.
- The camera goes round with her (`step` in `set-regenboog.js`): it stands outside the hill and looks in at its middle, so
  the hill hides what lies further round until she gets there. Down on the shore it stands low; the higher she is, the
  higher it stands and the further back, so up on the lawn it looks over the shore's tall things (the rainbow, the gummy
  bear) to her. The cake's own camera on its stair still comes after and wins.

What was checked: the map (nothing runs into anything), a shot at every place at 750 × 313, all four climbs up and down,
and the story films of the rings, the blast and the parrot under the watchdog. Not yet: the mama film on the cake's top
by the watchdog, the sister's trampoline and hide-and-seek spots, the rain's puddles by eye.

Still to do (the plan below, steps 2 to 4): the mushroom that bounces her up, the slide into the lemonade, open play for
every thing on the way, and the maypole with both sisters. Whether the climbs need to be found rather than shown by their
canes is for Oscar to say once he has walked it.

## Levels and open play: the plan (2026-12-17, the first plan; the shape is now the hill above)

Oscar: "the candy island feels ... very messy and random. not nice to explore ... what could we do to make it feel like a
coherent island where we explore and then get our curiosity rewarded by finding things with cool interactions rather than
just randomly clicking shit on our screen filled with many different things, some of which can be interacted with, some
not." Then, on a first idea of walled rooms: "i was thinking more of using height. like we start low in some area with some
things to do. and then we have to go up. and maybe with the camera rotating we see the island from another angle." And:
"we can make the levels bigger or add another level to make sure we can have place for all things we have on the island.
but we must also carefully consider the interactions. i like open ended play things. just walking through the leaves to
make them go up in the forest is something thats nice. my girls like that." He asked for a plan with sketches before the
island is redone.

### Why it feels messy (what the map and the shots at 750 × 313 showed)

- **A floor, not a place.** One flat pink oval with about eighteen toys and forty pieces of scenery spread evenly over it.
  Nothing hides anything, so every shot holds eight to eleven unrelated things (by the alpacas: drums, a rock, the perch,
  two cupcakes, two alpacas, the candy floss lady, the palette, a house, lollipops, mushrooms). From the jetty there is
  nothing left to wonder about.
- **No telling what answers.** Lollipops (the row looks just like the monkey's), canes, gumdrops, the clouds on the ground,
  the floss trees and the rises do nothing; the rainbow, the flower beds, the mushrooms, the drums, the paint and the floss
  heap with the birdwatcher do something but look like scenery. A child learns that tapping is a gamble. No candy thing
  has even the small wobble the trees on other islands have.
- **All one weight.** Pastel on pastel pink, the sweets as big as the toys.
- Five layouts since 2026-12-01 each moved things and kept them all, so moving alone does not fix it.

### The idea

**She climbs the island.** It goes up in three levels, low at the front (south, where the camera stands) and high at the
back, each a big flat card with a clean cut edge and a real cliff between (the meadow's mountain steps about 1.4 a tier).
From below she sees the cliff and a hint of what is up there (the top of the rainbow, the cake); up there she looks back
over where she has been. Every way up is something to do, and the fast ways down are rides.

Not the hills of 2026-12-02 ("messy as fuck ... all the paper layers"): those were many thin terraces and smooth slopes.
This is three levels, few edges, each edge meant. The low rises under the game houses go.

![the levels from above, a sketch over today's map](regenboog-levels-sketch.jpg)

![the levels from the side](regenboog-levels-side.jpg)

| Level                                   | What stands there                                                                                                                                                                                                | Camera                                                                    |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Low: the shore**, the island's ground | the jetty, the parrot, its perch and drums, the candy floss lady, the memory house, the alpacas among the ground clouds, the flamingos' pond, the gummy bear in his lemonade, a cloud bank along the south shore | north, as now                                                             |
| **Middle: the play lawn**, one cliff up | the palette, the maypole, the gumball machine, the rainbow tree, the rabbit's holes, a sprinkle heap, the monkey and the lollipops, the stamp house                                                               | turns a little (about 30°) while she climbs, and keeps that while up here |
| **Top: the rainbow garden**, two up     | the rainbow, its beds, the floss trees, the xylophone house, the cake (its stair is the last climb, to the top of the cake)                                                                                      | turns a little the other way; on the cake's top it looks back over it all |

Everything on the island now has a place; if it is cramped, a level grows or a fourth comes (Oscar: "we can make the
levels bigger or add another level"). The camera's turns are Oscar's idea and go against the old rule "never turned far
from north" (`docs/GAME.md`); kept moderate, and turning only while she climbs, so a child sees it go round. The cake's
stair already turns the camera round her (`S.lens`); a resting shot that faces another way is new work in `camera.js`.

**Ways up and down** (the session's own ideas, each on a thing that is there):

- **Up from the shore:** gumdrop stones stuck to the cliff (`climbwall.js`, as on the meadow's mountain), two of them: by
  the palette and by the maypole. A pair of candy canes stands at the top of each, so from below she sees where to go.
- **Up to the garden:** the big mushroom at the foot of the second cliff bounces her up onto it (it already bounces her
  highest); a climbing wall at the east end, by the stamp house, for the way down too.
- **Down, fast:** the rainbow stands on the garden's edge, one foot up and one on the play lawn, so the ride brings her a
  level down. The cake's slide runs all the way down to the shore and ends with a splash in the gummy bear's lemonade.

### Open play: every thing answers, and walking through things is play

The rule: **what looks like it could do something does something.** Only the ground, the cliffs and the bed's grass do
nothing. Things that do nothing and add nothing go.

Oscar's:

- **The maypole: both sisters join.** Two children hold two of its four ribbons; she takes a third and her sister comes
  running for the fourth (as on the trampoline, `sister.js`), and all four dance round. The session's own addition: the
  ribbons wind round the pole as they go and stay wound; dancing the other way unwinds them.
- **The patch on the palette.** The lilac oval at its east end is the palette's thumb hole drawn as a patch (`THUMB` in
  `set-regenboog.js`), and it looks like a fourth paint that does nothing. Cut it as a real hole with the candy ground
  under it, or leave it out. Nothing on the board looks like paint unless it is paint.

The session's own, each one walk or one tap, on things that are there, open ended like the leaf piles:

- **A sprinkle heap** on the play lawn: walk into it and the sprinkles burst up and land where they will, and stay there
  to be kicked again (`leafpile.js` with sprinkles for leaves). It replaces the rings of sprinkles round the trees and the
  middle.
- **Ground clouds** by the alpacas and along the shore: walk into one and it puffs apart into little clouds that drift and
  slowly gather again. The alpacas wander through them.
- **Gumdrops** are the stones on the cliffs; a loose one squishes and wobbles like jelly when she steps on it or taps it.
- **Lollipops:** a tap spins the swirl like a pinwheel, slowing down; brushing past turns it a little.
- **Candy canes** stand at the top of each climb (see above); a tap: a wobble and a ding.
- **Floss trees** wobble like the trees on other islands, and a tuft of floss drifts off.
- **The rabbit** has holes on two levels: tapped on the play lawn, it pops out of a hole on the shore below the cliff.
- **The gumball machine** stands near an edge of the play lawn: a ball that rolls over the edge bounces down to the shore.

Everything else keeps what it does now: the parrot and drums, the candy floss lady, the alpacas, the flamingos, the gummy
bear, the rainbow tree, the game houses, the monkey, the birdwatcher, the cupcakes.

### What moves with it

- The jetty, the parrot, the perch and the drums stay where they are (the oar story and its tests).
- The rainbow moves up a level: the voyage throws her onto its top (`S.shared.rainbow`), and the spot `regenboog` is
  written out by hand in the set.
- The cake moves to the top level, and `HILLBOX`, the slide and the mama film's camera with it.
- `__p.reach` does not count climbing walls, so the reach check in the smoke test needs to learn them before the game
  houses go up a level.
- Every place, camera zone and test spot moves with its thing (`PLACES`, `shots`, `spots`).

### Order of work, each step shipped and shown

1. The three levels and their cliffs, every thing at its new spot, the low rises gone. The map is quiet and there are
   place shots at 750 × 313.
2. The ways up and down: the gumdrop walls, the mushroom, the rainbow a level down, the slide into the lemonade.
3. The camera on each level.
4. The play: the maypole with both sisters, the palette's hole, the sprinkle heap, the clouds, the lollipops, the canes,
   the floss trees, the rabbit across levels, the gumballs over the edge.

## From the plan

From the old plan, moved here on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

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
