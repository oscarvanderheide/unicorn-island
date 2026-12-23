# The castle's island (`kasteel`): inventory and brief

> The island was rebuilt in the night of 2026-12-21 to 22. Read [The Sleeping Castle](kasteel-plan.md) for the design and [the build log](kasteel-build-log.md) for what stands there now. This inventory describes the island before that.

## Areas now

How each area stands today, kept by whoever adds or moves something there (`placing-things` skill). An area not listed has not
been written down yet.

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The valley | A watermill at the edge of the castle's grounds. The baby dragon waits there; no miller seen | **Landing**, grass, west: wild roses, fallen petals, an urn, cypresses. **Mill**, on the stream: water gutter, the wheel with its brake, the house with a shelf under its round window, a flour sack on a trestle beside it (the mouse falls into it), the golden ball in the wheel, the paper boat. **Arch**, east: the plank bridge and the way to it, a lantern | the mill's work, which opens the arch |
| The swan lake | The lake in the castle's gardens. The swans' | **Swan boat**, west bank: willows, reeds. **Picnic island**: the red moon bridge, a landing stage. **Grotto**, east: the stone bridge, the cygnets. **North path**, gravel: the striped hiding tent, the birdwatcher | sailing |
| The rose maze | A clipped garden with turning hedges. The gardener, asleep in the wheelbarrow | **Turning planters**: three, each with the rose sign of its colour. **Checkered lawn**: the peacock. **White garden**, west end: white roses, the stone unicorn by it. **Rabbit doors** in the hedge's foot | finding the way |
| The court | The forecourt before the drawbridge. The rose keeper, at its east end; otherwise **showpieces in a row** | **Round**, gravel, on the axis stair, drawbridge, door: the lion east of it, the fountain west. By themselves on the lawn: the golden ball on its pedestal at the west way, the rose keeper with the potted bush he clips. **Stairs' head**: a pair of potted cones. A low rose hedge along the wall's edge | the view of the castle; splashing in the fountain |
| The warm springs, west wing, front | A hot bath by the dragon's cave | **Pools**, sand: steam, the duck, steps, warm rocks. **Cave**: embers at its mouth. **Giant flowers** round both | bathing |
| The waterworks, west wing, back | The spring's water led down a rock face to the drawbridge's west chain | **Rock wall**, grass: gutters and dams, the dragon's skull, the heavy bucket on its chain. Stepping stones from the springs | leading the water |
| The fair, east wing | One fair on one gravel ground, kept by the toymaker (drawn, waiting for Oscar's word) | **Carousel**, front: its crank box, the animals. **Workshop wall**, back: wheels, belts, the frog and the knight on a plank floor; the drawbridge's east chain runs from it. **The toymaker** between the two, painting a carousel horse on a trestle (`toymaker.js`; a tap: the next of five colours), with a striped toy chest to hide behind | riding, the gears |
| The far bank: the castle's front | The castle's door. The trumpeter keeps it | **Door**, gravel, on the axis: two gate pillars, rose hedges, clipped pairs, a bell on the wall by the door, the trumpeter in the west. **Moat**: swans, the drawbridge and its two chains | the way in |
| The royal stables, far bank, east | A stable yard for two horses and a foal | **Stalls**, cobbles and straw: the vain horse with comb and portrait, the old horse with the foal. **Yard**: hay rack, fork, bucket, trough | combing and feeding |
| The waterfall, far bank, west | A waterfall where sooty pans wash clean. **No cook seen** | **Fall**, rock: the pans on a line beside it, the rainbow, the moat below | washing the pans, parting the water |

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **The court**: only round, lion and fountain hold together. Swap test: golden ball, target, a potted cone and the rose keeper could trade places in any order. The plan wants lion, fountain and golden ball here; the target is there for hide and seek and has no bow, archer or second target.
- **The striped tent** on the lake's north path is a hiding place in the carousel's colours.
- **The pans** hang by a waterfall with no kitchen near; from the court they are the odd thing in the view.
- On the wrong side of a fence: nothing. The planned story beats that are not built are in the [build log](kasteel-build-log.md), not here.

Map: `SETS=kasteel node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). A copy as of 2026-12-01 is next to this file
(`kasteel-map.jpg`, `kasteel-map-labels.jpg`). The map is in the world's measure; the set's own is world = set + (107.75,
-0.57). Coordinates below are the set's own, as in the code. Only the grounds: the hall, the stair, the puzzle rooms, the
tower and the treasure room are sets of their own and not part of this.

## Changed on 2026-12-02 (Oscar)

- **Grass all over**, gravel only for the ways, the rounds and the canal's apron ("the entire castle area should be grass
  with paths and pool and the bushes of course").
- **No raised patches**: the landing, the dragon's knoll, the rose terrace and the lookout mount are on the lawn; the two
  clipped balls of the lookout mount are gone, and the long walk south ends in a little round (with its coin).
- **The mountains' foot**: a low lilac slope all round the rim, so the island's cut side never shows between the mountains.
- **The two long lawns by the canal** are rose beds in box (pink behind, red in front): on the grass they were an empty frame.
- **The carousel's horses** (`molenpaard` in `animals2.js`, five colours) instead of the blocks; she rides the one at the front.
- **New**: the rose keeper with her watering can on the court's north-east rim, the herald's partner (`roseKeeper` in
  `folk.js`, drawing `tuinier` in `people2.js`); two swans on the canal that meet in the middle and make a heart with their
  necks (`swans` in `critters2.js`, drawing `zwaan`). Both are new figures: on the sheets for Oscar to look at.

## What is there now

| What                                                                                                 | Where (set)                                                                                           | Hangs on it                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Land: one long oval of gravel, longer to the west (the meadow's side)                                | `kasteelLand()` in `lands.js`                                                                         | the sea's edge                                                                                                                                                                                                                                                                                                                     |
| A ring of mountains on the island's rim (no beach since 2026-12-02: the gravel runs out to the rim), all one family: soft bell-shaped paper mountains with dripping snow caps and baby mountains between; tall at the back, middling at the sides, low to the west, little at the front, where she is kept a step further off them | `peaks` in the set, null floors (wider inwards at the front) | nobody walks in or out: she only gets here on the winged unicorn. `t-paper-play` castle checks the meadow cannot be walked to                                                                                                                                                                                                      |
| No bridge, no jetty                                                                                  | `kasteelLand().bridge` is still in `lands.js` but nothing builds it                                   | (so the notch rule has nothing to do here)                                                                                                                                                                                                                                                                                         |
| The castle                                                                                           | (0, -4.9), door at (0, -4.2)                                                                          | the door to `kasteelzaal`; three windows with somebody behind (spots `raam0`–`raam2`); `S.shared.keepAt` and `towerTop` (the meadow's mountain looks at it; mama lands on the tower, `mamafly.js`); camera `poort`; place `gate` (the story book's "baby" start); `t-paper-play` castle, `t-paper-castlepuzzles`, `t-paper-ending` |
| Rose hedges round the castle's front, two clipped bushes and two yellow pennants by the gate         | x ±1.3 to ±3.9, z -2.9 to -1.5                                                                        | the windows test stands her in the east pocket (2.6, -1.8)                                                                                                                                                                                                                                                                         |
| The trumpeter                                                                                        | (-2.45, -3.7), between the west hedge and the west tower                                              | the herald (`folk.js` musician): a tap, she sits, he plays, the peacock and the dragon come and sit round; `t-paper-play` music (its "she can walk to the trompetter" starts on the meadow, so it fails on main and will)                                                                                                          |
| The round court with the golden ball                                                                 | (0, 0.6)                                                                                              | toy `bal`; place `court`                                                                                                                                                                                                                                                                                                           |
| The cross walk                                                                                       | from the landing (-20.6) to the east end (10.4), z 0.6                                                | runs straight through the court, under the canal, and ends at bare gravel in the east                                                                                                                                                                                                                                              |
| The canal                                                                                            | (-15.8, 0.6), 6.2 × 1.5, lily pads, five cones each side                                              | place `pond`                                                                                                                                                                                                                                                                                                                       |
| The landing round                                                                                    | (-21.6, 0.6), a pale round                                                                            | where she lands: places `start`, `far`, the unicorn at (-22.0, 1.3)                                                                                                                                                                                                                                                                |
| The long walk south and its little round                                                             | x 0, to (0, 9.0)                                                                                      | coin at its end; place `south`                                                                                                                                                                                                                                                                                                     |
| Two rose beds (box hedge, a cross, roses in rows)                                                    | (±3.4, 5.4)                                                                                           | roses to pick; four clipped balls at their corners; coins (±4.4, 8.0)                                                                                                                                                                                                                                                              |
| The peacock's checkerboard lawn                                                                      | (-8.2, 4.4)                                                                                           | the peacock (-8.2, 3.9); place `peacock`                                                                                                                                                                                                                                                                                           |
| The carousel                                                                                         | (8.0, 4.4)                                                                                            | she and the unicorn ride it; spot `draaimolen`; place `carousel` (8.0, 7.0)                                                                                                                                                                                                                                                        |
| The dragon's rock                                                                                    | (-7.2, -2.7)                                                                                          | the baby dragon sleeps at (-4.6, -1.7), the castle's companion (`companion.js`); place `dragon`                                                                                                                                                                                                                                    |
| The red rose ring                                                                                    | (7.2, -2.7), a ring of roses round a clipped bush                                                     | roses to pick                                                                                                                                                                                                                                                                                                                      |
| Cypresses                                                                                            | three in a row behind each of the castle's side towers, a pair each side of the cross walk at x ±10.6 |                                                                                                                                                                                                                                                                                                                                    |
| Cones along the cross walk                                                                           | x ±3.4, ±5.8                                                                                          |                                                                                                                                                                                                                                                                                                                                    |
| Pink and purple pennants                                                                             | (-8.6, -0.6 / 1.8), (9.4, -0.6 / 1.8)                                                                 |                                                                                                                                                                                                                                                                                                                                    |
| Coins                                                                                                | (-4.4, 8.0), (4.4, 8.0), (0, 9.1), (9.6, 0.6)                                                         |                                                                                                                                                                                                                                                                                                                                    |

## What the map shows

![the castle's island from above](kasteel-map.jpg)

- **The middle is good and stays.** The plan of 2026-11-28 laid the court, the gate, the long walk south, the two rose beds,
  the cones and the cypresses out on the gate's axis, mirrored. That was the answer to "random patches" here, and it reads.
- **The ways do not end at things:**
  - The cross walk runs under the canal (the biggest overlap, 6 m²) and straight through the court and the landing round.
  - In the east it stops on bare gravel by the hills, with a coin.
  - The long walk south ends in a little round against the front hills, with a coin.
  - No way reaches the carousel, the peacock's lawn, the dragon's rock or the red rose ring. Each stands alone on the gravel.
- **Things jammed:** the trumpeter stands half a step from the west tower, behind the rose hedge, his back to the wall. The
  pennants stand in the walking lane west of the court.
- **The dragon is not by its rock:** it sleeps 2.8 away, against the rose hedge.
- **The west half is empty.** Between the canal and the court, and north and south of the canal, there is only gravel.
  The code speaks of "two long lawns" by the canal and "a ring of lavender" round the landing; neither is there.
- **Flat everywhere.** The only height is the ring of mountains.
- The 15 overlaps the report gives are the walk under the canal, the walk through the court and the rounds, and kerbstones
  where the ways end inside them.

## Brief (a proposal for Oscar to change)

**Idea: the king's garden on two axes.** She lands on a round of lawn in the west. One walk takes her east past the long
canal to the court with the golden ball. From there the castle's own axis runs north to the gate and south to a little
lookout mount. Everything else stands in hedged rooms on those two axes, mirrored, and the ground rises at the corners.

**Landmarks:** the castle (north, middle), the golden ball in its court, the canal (west), the carousel (south-east), the
landing mount with its ring of roses (far west).

**Zones**

- **The landing:** a low round mount of lawn (0.25) with a ring of roses, open to the east, and the pink and purple pennants
  where the walk leaves it, like flags put out for her.
- **The canal garden:** the canal in a gravel apron she can walk round, cones along both sides, and outside them two long
  lawns edged in box (the "two long lawns" the code meant). A pair of cypresses closes it at its east end.
- **The cross walk's two crossings,** at x -8.2 and 8.0, each a round of gravel. From each one way goes north up onto a
  low rise and one south to a room:
  - west: north to **the dragon's knoll** (0.2), its rock on top, the dragon asleep at the rock's foot; south to the
    peacock's checkerboard lawn;
  - east: north to **the rose terrace** (0.2), the red rose ring on it; south to the carousel, between the two pennants
    that stood in the lane.
- **The forecourt:** the court, the rose hedges, the gate, as now. The trumpeter moves out from behind the hedge to the
  court's north-west rim, beside the hedge's end, facing the court: there he greets her and his audience can sit round him
  on the court.
- **The rose beds** on the long walk south, as now.
- **The lookout mount:** the long walk south ends on a low round mount (0.3) with four clipped balls, from where the camera
  looks back up the walk at the castle.

**Paths** (each from somewhere to somewhere)

- The landing → the canal's apron (round both sides) → the west crossing → the court's rim.
- The court → north to the gate; → south past the rose beds to the lookout mount; → east to the east crossing.
- Each crossing → north to the knoll or the terrace, south to the peacock's lawn or the carousel.
- The ways end at the rims of the court, the rounds and the apron, not through them.

**Height**

- Four low rises, walked onto anywhere: the landing mount (0.25, far west), the dragon's knoll and the rose terrace (0.2,
  the two back corners, beside the castle), the lookout mount (0.3, the south end, low so nothing stands tall in front).
- The court, the walks, the beds, the carousel and the canal stay flat.

**Trees:** the cypress rows behind the side towers stay; the last of each row stands on the knoll or the terrace. The canal's
east pair moves in to close the canal garden. The pair that stood by the cross walk's east end closes the walk there.

**What must stay**

- The castle, its door, windows, `keepAt` and `towerTop`; the mountains; the place `gate` (paper.js's story book).
- The windows test's spot in the east hedge pocket (2.6, -1.8): kept empty.
- The trumpeter, the dragon, the peacock, the carousel, the golden ball: moved at most, with their places and the points the
  tests stand her at (`t-paper-play` castle, music, friends).
- Every place name, `start` and `uni` inside the landing; the four coins, moved to where the ways end.

Built without Oscar's pick (README step 3) at the caller's instruction, for him to look at before it ships.

## Rebuilt (2026-12-01)

![the castle's island from above, rebuilt](kasteel-map-rebuilt.jpg)

Built as the brief says, with these changes:

- **The carousel and the rose terrace changed corners.** With the rose ring on its terrace in the north-east, right behind
  the carousel, the carousel stood between the camera and her up there. Now the carousel is at the back, beside the
  castle's east tower (8.0, -2.6), and the terrace with the red rose ring is low in front in the south-east (8.0, 4.4).
  So the crossings lead: west, north to the dragon's knoll and south to the peacock's lawn; east, north to the carousel
  and south up onto the rose terrace.
- **Nothing in the middle of the rose ring:** a clipped bush there hid her. She stands among the roses.
- **Two clipped balls on the lookout mount, not four:** the front two stood before her.
- **The cones along the cross walk** moved out from the court (x ±4.4 and ±6.0, from ±3.4 and ±5.8), so the trumpeter's
  audience has room on the court's west rim.
- **The trumpeter** stands in the west rose hedge's pocket beside the gate (-2.55, -2.15), the hedge behind him, open to
  the court, not on the court's rim as the brief said: there the camera at the gate cut him off at the bottom of its
  picture. His audience sits on the court. `t-paper-play` music now stands her at him + (1.3, 2.5) (it was + (2.4, 2.6),
  which is now the golden ball). The east pocket stays empty for the windows test.
- **Smaller things that differ from the brief:** the pink and purple pennants by the carousel flank its front; the third
  cypress of the east row stands behind the carousel, not on a rise; the canal is shorter (5.9 with its rim) and its middle
  moved east to x -14.9; the places `carousel`, `dragon`, `west`, `south` and `pond` moved with what they look at.
- **New places** for the place shots: `herald`, `knoll`, `terrace`.

The map's report now names only kerbstones against their own way (16, each 0.1 m², where a short way's end tapers).
Not changed: the castle, its door and windows, the mountains, the rose hedges at the gate, the two rose beds, the peacock.

## From the plan

Moved here from `docs/PLAN.md` on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The castle (`kasteel`): built as a first pass

East of the meadow's waterfall over a long bridge (its own), so the world is a web and not one long line: village, forest north; meadow east; from the meadow the beach south and the castle east; from the beach the rainbow island east. **The castle** stands at the back: a wall with a gate, a keep, two towers. Three windows with shutters: a tap on one and it opens and somebody looks out (an owl, a chick, a squirrel: always the same one in the same window). **The carousel**: she and the unicorn ride across from each other; pushing turns it and it keeps turning; a touch on her stops it. The peacock (its tail opens into a fan; a tap on the fan and it shimmers), the baby dragon asleep by its rock (smoke ring, smoke ring, then a flame and fireworks). A fountain in the court, two flower beds. To come: the hall inside (the gate is a picture so far), the garden behind, somebody funny at the gate, the treasure.
