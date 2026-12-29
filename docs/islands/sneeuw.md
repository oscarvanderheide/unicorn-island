# The snow island (`sneeuw`)

## How it feels

**The picture runs ahead of her with her own steps**, so that the next place shows, and can be tapped, well before she is there (`leads: true` in the set, `ahead` on a shot, `paper.js`). She stops, it stops.

A holiday: Christmas, sheltered in a snowy hollow, with the whole day to play. (A first wording, easy to change.) It is a bonus for whoever can fly: no story, nothing to solve.

A sliding penguin and the family coming out of the igloo are audible only nearby on the snow island.

## What the girls can do here

No story beats. Find the lost presents for Santa and visit his house, ride the sleigh, throw snowballs with her sister, build up the
snowman, slide on the ice with the penguins, light up the reindeer. *Deep tracks stay behind in the snow.*

- **A tap brings her there** (`comes: 'level'` in `set-sneeuw.js`): what only answers where it stands, she walks up to while it does. Not to what is on the water or on another ledge.
- Santa's firewood (`firewood.js`) stands stacked from his house to the shore on both sides, and closes the ground behind it, where nobody would see her.

Map: `SETS=sneeuw node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). Copies as of 2026-12-01 are next to this file:
`sneeuw-map.jpg` and `sneeuw-map-labels.jpg` (before), `sneeuw-map-rebuilt.jpg` (after). The map is in the world's
measure. `set-sneeuw.js` uses its own: world = set + (8.04, -96.25). Coordinates below are the set's own, as in the code.

The island is reached only by the flying unicorn, so it has no bridge and no jetty, and there is nothing to notch.
The Christmas house inside (`set-kersthuis.js`) is not part of this.

## Areas now

How each area stands today, kept by whoever adds or moves something there (`placing-things` skill). An area not listed has not
been written down yet.

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The landing and the way in | A path through a fir wood, from the shore to the village tree | **Landing**, trodden snow: two ice lanterns. **Way**, winding: firs in groves either side, a lost present under one of them | the first look at the tree |
| The square | A village square with its Christmas tree. No keeper seen; Santa's presents | **Tree**, a round of trodden snow: presents at its foot, an ice lantern where each way leaves. **Behind**: three drifts and the north bank with firs | walking round the tree |
| Santa's yard | Santa's workshop. Santa stands by the door | **Workshop**, snow: wreath, holly either side of the front, Santa. **Sleigh**, west of it: presents aboard. **Trough**, south-west of the front: the reindeer's water, frozen, icicles where it leaks and a frozen puddle before it; three reindeer walking loose round it | the sleigh ride |
| The snowball yard | A place for snowball fights. **No keeper** | **Heap**, a pale round of trodden snow: snowballs, the fort of six low blocks at its south-east. **Snowman**, at the round's far west side: the first ball, waiting to be built up | throwing, and rolling the snowman |
| The igloo camp | The penguins' village | **Three igloos**, one trodden floor: the penguins, their way down to the ice; the birdwatcher, who waddles along with them | waddling after the penguins |
| The ice | A frozen pond, the penguins' slide | **Ice**: reeds at the west and east ends, dry grass and snowdrops on the rim | sliding |
| The woods and the banks | Fir wood round the edge, on four low banks of snow | **Groves** of firs, all one kind. The second lost present lies under two firs between the square and the snowball yard | looking for the presents |

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **The snowball yard**: nobody is there and nothing is left lying to say who plays (no sledge, scarf or shovel). White on white, the heap and fort hardly show. Swap test: heap, fort and snowball could stand on any open snow.
- **The reindeer** are Santa's by their collars only.
- **The north bank** behind the tree is a ledge with firs and nothing to find.
- On the wrong side of a fence: nothing, there are none.

## What is there now

| What | Where (set) | Hangs on it |
| --- | --- | --- |
| Land: an icy rim (-0.32) round a thick oval of snow (0), 33 by 23 | `sneeuwLand()` in `lands.js` | the sea's edge |
| Where she lands | `start` (0, 8.6), her unicorn at (-1.1, 9.0) | arriving by air; the generic camera `sneeuw` |
| The big Christmas tree on a round square | (0, -1.3), square (0, -0.2) | a tap: lights to a tune (`christmasTree`); spot `kerstboom`; place `tree`; camera `kerstboom` |
| Three folded drifts behind the tree | (-0.2, -5.4), (1.9, -6.5), (-1.9, -6.6) | on purpose: no room right behind the tree to be hidden by it |
| Santa's red workshop | (-9.6, -8.1), the green door at (-10.35, -6.9) | the door into the Christmas house (`S.door('kersthuis')`); `t-paper-kersthuis` walks there from place `santa` |
| Santa | (-7.7, -5.4), by his door | presents (`santa`); place `santa`; camera `werkplaats` |
| The sleigh | (-13.2, -4.4); the reindeer line up east of it, up to 4.8 | a tap: she flies home to the village (`sleigh`); place `sleigh` |
| Three reindeer | wandering round (-12, -1.5) | a lamp nose, fairy lights, sliding on the puddle (`snow-jokes.js`); places `reindeer`, `west` |
| The trough and its puddle | (-9.0, -1.85); the puddle (-9.3, -0.8) | one reindeer slides there |
| Three igloos | (10.2, -7.4) big, (13.7, -4.9), (6.6, -8.6) | the penguins' camp; the mother and chick go in at the big one; place `igloos`; camera `iglo` |
| Penguins | waddle in (7.6..13.6, -5.2..-3.0), slide onto the pond from (8.2..11.0, -1.6) | belly slides (`penguins`), and one joke each (`snow-jokes.js`); place `penguins` |
| The frozen pond | (9.6, 1.0), 7 by 4 | gliding (`iceGlide`); place `pond`; camera `ijsbaan` |
| The snowball yard | trodden round (-8.8, 2.8), the heap (-7.6, 3.6), a fort of six blocks on its south-east; no firs south of it to (-12, 9.8), so none stands between the camera and the heap (the snowballs were hard to tap behind the trees) | snowballs (`snowballs`); spot `sneeuwhoop`; place `heap`; `t-paper-sisters` stands her at the heap + (1.2, 0.7) |
| The snowman | (-11.6, 1.5) | built a ball at a time (`snowman`); spot `sneeuwpop`; place `snowman` |
| Ways of packed snow | south up to the square; west to Santa's; east to the igloos; south-west to the yard | |
| Six ice lanterns | along the west and east ways and beside the south way | lit in the evening |
| Firs | 16, in twos and threes round the whole edge, three on the icy rim, three in the south corners | a tap shakes the snow off |
| Drifts | 13 folded mounds (solid), scattered along the edges | |
| Holly | two pairs, by the workshop's east and west corners | |
| Snowdrops | three patches: two by the pond's west bank, partly over each other, one by its east end | |
| Reeds | 26 along the pond's whole south rim | |
| Icebergs | six far out on the sea | |

## What the map shows

![the snow island from above, before](sneeuw-map-labels.jpg)

- **The south half is one empty sheet of snow.** The main way starts at the island's south edge, at nothing, and runs up to
  the square. She arrives in the middle of nowhere.
- **The pond has no way to it.** The penguins go down to it from their camp, but the girl walks over open snow.
- **The way to the yard runs into the yard** in another colour of trodden snow: the report's one overlap (#9 and #10).
- **Firs and drifts stand one by one round the edge**, never a grove. Three firs on the east side and four drifts at the
  north stand on the icy rim against the snow's edge (the report's seven "against" hits). Three firs stand in the south
  corners, on the camera's side.
- **Flat everywhere.** The drifts are solid mounds to walk round, not ground she walks on.
- **The reeds run along the whole south rim of the pond**, between the camera and her on the ice.
- **The snowdrops** by the pond lie partly over each other.

## Brief

**Idea: a snowy hollow round the big tree.** Banks of snow with fir woods on them rise round the back and the sides and
shelter it. The square with the tree is the middle; trodden ways run from there to Santa's door, to the penguins' camp
and on down to the ice, and to the snowball yard. She lands at the open south, where the lanterns light the way in.

**Landmarks:** the big tree (middle), Santa's red workshop (north-west), the big igloo (north-east), the frozen pond
(south-east), the snowman (south-west).

**Zones**

- **The square:** the tree, nothing else on it. A lantern stands at each way out.
- **Santa's yard (north-west):** the workshop, Santa at his door, holly beside the door, the sleigh and the reindeer on the
  trodden snow in front. A fir bank behind it to the west.
- **The north wood:** a long bank of snow behind the tree with two fir groves on it, open in the middle behind the tree
  (the three folded drifts stay there).
- **The penguins' camp (north-east):** the three igloos on trodden snow; the penguins' own way down to the ice.
- **The ice (south-east):** the pond, a fir bank past its east end, reeds in two clumps at the ends of its south rim (the
  middle open towards the camera), snowdrops on its west and south-east banks.
- **The snowball yard (south-west):** the heap, the fort, the snowman; a fir bank behind them to the west.
- **The landing (south):** a round of trodden snow where she lands, two lanterns at the way's start, open lawn of snow
  all round. Nothing tall in the south.

**Paths** (all one packed snow, so where a way meets its round they are one trodden piece)

- The main way: the landing round → the square.
- The square → west → Santa's yard (as before).
- The square → east → the igloo camp (as before), and on from the camp → south → the pond's edge (new: the penguins' way).
- The square → south-west → the snowball yard (as before, now the yard's own snow).

**Height** (low banks, walkable anywhere, she steps up 0.34)

- the north bank behind the tree, 0.26, with the two fir groves;
- the north-west bank beside the workshop, 0.24, behind the sleigh;
- the west bank behind the reindeer and the snowman, 0.22;
- the east bank past the pond, 0.2.

All half a step or more inside the snow's edge, none under a toy, a way or a figure's wandering. The middle and the
south stay flat.

**What must stay:** every toy where it is (the tree, the workshop and its door, Santa, the sleigh with room east of it for
the reindeer, the igloos, the penguins' area and slide spots, the pond, the heap with its fort, the snowman). The places
`santa` and `heap` and the spots, because `t-paper-kersthuis` and `t-paper-sisters` count from them. The cameras.

## Rebuilt (2026-12-01)

![the snow island from above, rebuilt](sneeuw-map-rebuilt.jpg)

Built as the brief says, not yet looked at by the owner. The map's report is quiet (it named eight things before).

- **Banks:** four low banks of snow (`BANKS` in `set-sneeuw.js`), each pulled in half a step from the snow's edge, with a
  cut side a shade bluer than the snow so they read from the camera. She walks onto them anywhere.
  - the north bank behind the tree, 0.26;
  - the north-west bank beside the workshop, behind the sleigh, 0.24;
  - the west bank behind the reindeer, 0.22;
  - the east bank past the pond, 0.2.
- **Firs:** 10 (was 16), all in groves on the banks, each at least 0.45 inside its bank's edge: two on the north-west
  bank behind the sleigh, three and three on the north bank (open behind the tree), two on the east bank. None on the icy
  rim and none in the south corners any more.
- **The west bank is bare:** from Santa's camera, turned to the side, it is the foreground, and firs on it stood big and
  blurred at the foot of the picture at the sleigh. Now it is a plain drift of snow beside the reindeer.
- **Drifts:** the ten scattered folded mounds are gone, the banks are the drifts now. The three behind the tree stay.
- **Ways:**
  - a landing round at `start`, where she arrives; the main way runs from it up to the square (it started at the shore);
  - new: the penguins' way from their camp down to the pond's north bank; it stops on the bank, short of the ice;
  - the yard is the same trodden snow as its way (it was another colour, laid partly over it: the report's overlap).
- **Lanterns:** two at the landing where the way starts, one at each of the three ways out of the square, one where the
  yard's way ends.
- **Holly:** the pair west of the workshop moved to beside its door. The east pair stays.
- **Snowdrops:** two patches apart, on the pond's west bank and south-east of it (two lay partly over each other).
- **Reeds:** two clumps at the ends of the pond's south rim; the middle is open towards the camera.
- **Places:** `igloos` moved to the camp's west end (she stood in the big igloo's door), `west` off the bank's foot
  beside its firs, `east` past the reeds.

Not changed: the tree, the workshop and its door, Santa, the sleigh, the reindeer, the igloos, the penguins, the pond, the
heap and its fort, the snowman, the cameras, the spots, and the places `santa` and `heap` the tests count from.

Still to judge:

- By the penguins (camera `iglo`, low and close) the east bank's firs stand at the right edge of the picture, beside
  her, as the east firs did before.
- The south half is still open snow with the landing in it. That is the camera's side, so nothing tall goes there.

## A snowy fir wood (2026-12-02)

The first rebuild was tidy but empty: the whole south half bare snow and ten firs. Now:

- **The wood:** 64 firs in 14 stands (`STANDS`) round the island and across the south, on the banks too (the west bank's
  firs are back). Open snow is only where something is: the square, Santa's yard with the sleigh and the reindeer's
  ground, the igloo camp and the penguins' way, the ice, the snowball yard, behind the tree, and the landing. Firs keep
  0.6 off every way and round, never on a bank's edge, and the tallest stand at each stand's back.
- **The landing** at `start` is a small opening in the south wood. The way from it winds up between the firs to the
  square.
- **The camera:** a fir between the camera and her stays where it stands; she is hidden behind it a moment. Firs at the picture's foot beside her stay, blurred.
- **Two presents Santa lost** in the wood, each under a fir beside a way (south-east of the winding way, and between the
  ways west and south-west). A tap: it opens and a teddy, a train or a drum pops out. After a while it is wrapped again.
  Places `present`, `present2`, and `way` (halfway up the winding way).
- **For the phone:** about 200 draw calls at the landing (105 before, the forest about 330), the same triangles.

## Sound effects

Penguins honk, the chick whistles and reindeer grunt during their tricks. Sliding, skidding, squeezing snow and landing a snowball each have a separate sound. Santa uses his own chuckle. The penguin bowling trick has one tumble under the individual notes. Nearby firs shed snow with a soft puff.
