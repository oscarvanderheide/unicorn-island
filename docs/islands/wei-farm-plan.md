# The meadow as a farm under a high mountain (plan, 2026-12-19)

**Replaced on 2026-12-20 by `wei-v2-plan.md`** (the whole island reshaped as a route). Kept for what Oscar said in its rounds.

Oscar, the evening of 2026-12-19, going to sleep: "for meadow. .... im thinking some sort of farm like area with a large
field of i dunno corn or hay or whatever like high stuff that we can walk through. camera angle/position important here.
we might go for up close first and zoomed out later. also somehow i have a feeling a hill could be nice but i dunno. the
mountain could be much higher and with nice camera movement it could feel like a real climb. i think we can also do
somethign interesting with close up camera when near the giant (sleeping or awake with bell)."

Written and built as a first version the same night, while he slept, following `.claude/skills/island-design` and the way
the forest (`bos-rooms-plan.md`) and the candy town (`regenboog-town-plan.md`) were redone. **Everything here that is not
in his message above is Claude's guess, marked (mine), for him to change.**

![the plan on today's map](wei-farm-sketch.jpg)

## The idea

**You come in at a small farmyard, cross a field of corn taller than you, and climb out of it onto a ridge from which the
whole valley and a very high mountain open up.** Close first, wide later: the camera is low in the yard, right over her in
the corn, and pulls far back only when she climbs out onto the ridge. The meadow's old pieces (waterfall, mountain, nest,
balloon, painter, cows, giant, flute) are the valley beyond the ridge, where they were.

## The beats (the first time, with the egg)

| | Area | First shot (camera) | Hidden | Playground | Thread | What changes |
|---|---|---|---|---|---|---|
| 1 | **The farmyard** (west, where the village's bridge lands) | **A**: low and close (span 9, rise 0.26), the bridge's own camera low too, so nothing past the fence shows | everything past the fence: a wall of corn stands behind it | the farmhouse's cake game, the ewes in their pen (puff, wool flies), the round bale | a ewe bleats at the field gate, a tuft of wool on it; a round bale lies against the gate | she pushes the bale (walks into it): it rolls off across the yard and the gate swings open (mine). The bale is a toy from then on |
| 2 | **The corn** | **B**: close and high, looking down into the stalks round her (span 6.5, rise 0.75) | the lamb, at one of three spots, different each game; a round clearing with a coin | the corn itself: every stalk bends away from whoever walks through and springs back, rustling (Oscar's tall grain, planned 2026-12-19) | the lamb bleats; near it the stalks shiver now and then (a hint that grows after a while) | found, the lamb hops out and from then on follows her (she was the meadow's companion already) |
| 3 | **The ridge** | **C**: stepping up out of the corn the camera rises and goes far back (span 17, rise 0.48): the valley, the waterfall, and the mountain with the nest's glow on top, the goal seen for the first time | | the kite on the top (as on the old windy hill), a bench, the goat | the glow on the mountain | |
| 4 | **The valley** | **D**: as the meadow's camera is now | the waterfall cave and its bell (as now) | balloon, trampoline, painter, cows, otter, singing stones, dandelions, flute player | the mountain | |
| 5 | **The mountain**, much higher | low under the rock looking up; side-on on the ledges; wide over the valley near the top (as `klim1`-`top` now, re-measured) | | | the nest on top: the hatching as now | |
| 6 | **The giant** (south shore of the valley) | **E**: asleep, low and close by his face, so he fills the picture like a hill; standing, the camera looks up at him | | sneeze, belly bounce, the bell, the toss | | |

The way to the beach (after the hatching) runs back west below the ridge's south end and through the corn's south edge to
the bridge, where a little trodden clearing in the corn meets it.

## Why this shape

- **Closed start, one thing to wonder about:** the yard shows only a ewe calling at a gate and a wall of corn. Behind
  the corn there is nothing to see yet. The gate is a real little thing to do (push the bale), not a tap.
- **Finding is searching:** the lamb is in the corn, out of sight, somewhere different each game. She hears it; the stalks
  near it shiver. The corn hides it for real; no trail leads to it.
- **Height separates the areas:** the ridge (five terraces of 0.3, walked up anywhere, no stairs) stands between the farm
  and the valley, so from the corn the valley is not seen. Coming up out of the corn is the reveal, the way coming over a
  dune shows the sea.
- **Close first, wide later** is the camera's whole job here: A low, B over her shoulder in the corn, C far back.
- **One world:** from above it reads as a farm on the west lobe, a hill across the waist, and a valley under the mountain
  on the east lobe; the bridges and the jetty stay where they are.

## What moves

- **The old windy hill** (north-west, two tiers) goes; the kite, the bench, the goat and the hill's coin move to the ridge.
- **The quilts of fields** go; the corn is the meadow's field now. Wheat stays as golden grass on the mountain's ledges.
- **The farmhouse** (cake game) and the **sheep's pen** move into the yard. The baker stands at his door.
- **The trampoline** moves into the valley; the balloon a little east, off the ridge.
- The ways: a trodden track from the bridge across the yard to the gate; none in the corn; the valley's lane from the
  ridge's foot to the pool as now.
- Places: `start`, `cross` (now the yard's middle), `hill` (the ridge's top), `sheep`, `bakery`, `trampoline`, `balloon`
  move with their things; new `corn`, `ridge`, `giant`.

## Not decided (questions for Oscar)

1. Corn (maize) or wheat? I drew corn: kids know it, and it stands taller than her. (mine)
2. Is pushing the bale enough of a first thing, or should the farmer ask for something?
3. Does the lamb stay with her after it is found (as now), or run home to its mother?
4. The mountain: how high? First try: the top at about 9 instead of 5.5, with a fourth wall.

## Built (first version, the night of 2026-12-19)

What is in the game now (`set-wei.js`, `corn.js`; test `tests/t-paper-farm.mjs`):

- **The farmyard**: the farmhouse with the cake game and the baker at its door, two round bales by it, the sheep's pen
  with a ewe and the lamb's home, a lantern. A fence of posts and rails runs from the north shore to the south shore
  along the corn's edge (solid, no way round its ends), with a two-leaved field gate in line with the bridge.
- **The gate**, the first time with the egg (story stage `ei`; saved as `gear.farmGate`): a round bale lies against it.
  Walking into the bale or tapping it gives it a shove; pushed against the fence it rolls along it. Once it is off the
  gate, the gate swings open. Any other time it stands open and the bale lies in the yard, still a toy.
- **The ewe** stands by the gate and calls with a hop each time her lamb bleats in the corn.
- **The corn**: about 1100 stalks of maize (1.75 tall, she is about 1.2), in rows running away from the camera, from the
  fence to the ridge's foot and from shore to shore; a round clearing in the middle with a coin; a little trodden
  clearing at the beach's bridge. Every stalk bends away from whoever walks through and springs back with a rustle; the
  ones between her and the camera bow down out of its way (`cardField` option `part`), so she walks in a hollow of bent
  stalks and is never hidden.
- **The lamb**, the first time (`gear.lambFound`): at one of three spots in the corn, another each game
  (`gear.lambSpot`). Every 7 to 10 seconds she bleats and the corn round her shivers; after a minute more often. A tap on
  her and she is the girl's friend and follows her, as before.
- **The ridge**: five terraces of 0.3 (top at 1.5) across the island's waist, walked up anywhere. On top the kite, a bench
  and the goat; patches of lavender and poppies on the slopes (to pick).
- **Cameras** (`shots`): `erf` the yard (span 9, rise 0.26), `mais` the corn (span 6.5, rise 0.78), `rug` the ridge (span
  18, turned 0.4 towards the east, leaning towards the mountain), `reus` in front of the sleeping giant (span 7.5, rise
  0.15). The village's bridge onto the meadow (`brug-oost` in `set-dorp.js`) is low and close now (it was span 26).
- **The mountain**: its tiers at 3.1, 5.6 and 8.2 (were 3.1, 4.1, 5.5); the climbing walls follow; the sun sinks 10.7.
- Moved: the old windy hill and the quilts of fields are gone; the trampoline and the balloon are in the valley; the
  birdwatcher hides in the valley's north-west corner; one rain puddle is in the yard, one below the ridge.

**Checked** in a cloud container's software renderer (slow, so long walks were shortened with `placeAt`), at 750 × 313:
the farm test (gate shut, bale pushed, gate open, into the corn, lamb found, up the ridge: no continuity lines), the
mountain's climb (up all three walls and down again), the map, and stills of every new place.
**Not checked:** how the corn feels walked through by tapping on a phone (taps into the corn, many steps across), the
draw cost of 1100 more cards on the phone, the hatching film on the higher top (see below), sounds by ear.

**Open, for Oscar** (besides the four questions above):
- The ridge's terraces read a little like a layered cake. Grassy sides instead of brown card edges, or fewer, higher steps?
- From the ridge the mountain is at the picture's right edge; turning the camera further would leave north far behind.
- The corn is 12 steps across: is that a lovely wander or too much walking?

## Round 2 (2026-12-20): bigger

Oscar on the first version: "you kept the original size of the island did you not? it looks crampe ... the farm area can
be nicer, more space more animals and some cute interactions. the wheat/corn field is a nice way of separating the
farmland from the rest. but the rest also feels crampe." His answers: maize is fine, the bale is fine for now, the lamb
follows her after, the ridge looked cakey "mostly because its too small", the corn's width is fine.

- The island is about twice as big (`lands.js` weiLand), the valley by the mountain too. The village's bridge, the beach's
  jetty and the castle's bridge still land on its shore.
- The farm (west of the corn fence, gate now at x -4): the farmhouse at the back facing south over everything (from the
  yard the camera looks north, so anything at the front stood in front of the rest), the cows' paddock beside it,
  the sheep's pen in the south by the jetty, the bales and (Claude's idea) a loose hay heap to run through, straw flying up
  like the forest's leaves, with four rabbits round it that hop away when she comes (walkfx.js flock, as the pigeons).
- The ridge: five tiers of 0.3 over a much bigger footprint, so the steps read as a slope, not a cake.
- Checked (cloud, software drawing): `t-paper-farm.mjs` passes with no CONTINUITY lines; map shows only the old path-flare
  overlaps; shots of the paddock, hay heap and rabbits at 750 × 313. Not re-run: the mountain climb (walls unchanged).
- Ideas not built yet: bottle-feeding the calf (a bottle card exists, CARDS3.fles), hens, beehives by the lavender.

## Round 3 (2026-12-20 late morning): the lamb opens the valley

- Oscar: "should the lamb finding have some story purpose? like we bring baby lamb to mother lamb on the layered hill and
  then she does something that allows use to progress further?" He took Claude's version: a fence runs across the island's
  waist east of the ridge (x 16.5, shore to shore, the same posts and rails as the farm's), one gap where the way down to
  the valley goes through (16.5, 1.8). The first time (with the egg) the lamb's mother stands in the gap, looking west,
  calling every 6-9 s (heard from the corn). The lamb (found in the corn, following her) comes within 2.6 of her: it bounds
  to her side, hearts, and after about 3 s the gap opens and the two walk down to (19.8, 3.6) and graze there; the lamb no
  longer follows her. Saved as gear.lambHome. Any other time the gap is open and the two graze in the valley (corn.js
  ewePath). Shot 'pad' at the gap looks east over the valley.
- The view from the ridge's top still shows the valley over the fence: a glimpse of where she is going, not a way there.
- The corn ends at z 5.4: a strip of open meadow along the south shore where the beach's bridge lands; the trampoline
  moved onto it (3.6, 7.9), between the bridge and the jetty (Oscar: "the trampoline and jetty placement are weird now").
- Corn camera (Oscar: first "somewhat west ... show the mountain", then "more south instead of west. its ok not to show the
  mountain", "a bit lower"): from the south, yaw -0.25, rise 0.24, ly 1.8; the stalks part along a 10-step wedge toward
  the camera. The ridge's bench moved in from the edge (Oscar: "scary close to the edge").
