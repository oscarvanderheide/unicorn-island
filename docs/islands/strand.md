# The beach (`strand`): inventory and brief

## Areas now

How each area stands today, kept by whoever adds or moves something there (`placing-things` skill). An area not listed has not
been written down yet.

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The fishing jetty | A fishing pier on the way in from the meadow. The fisherwoman and the crabbing boy use it; a rod stands ready for whoever comes by | **Bridge head**, planks: the gap she jumps, three loose planks that clack and splash. **Crabbing**, half way: the boy with line and bucket. **Mermaids' rocks**, in the sea north of the planks from the loose planks to the crabbing boy (`mermaids.js`): three, each with a thing of her own, facing the jetty. **The rod** in its bucket on the north edge, both paper (`pierplay.js`, `tackle.js`): she throws the float out aslant to the north, where the sea is wide; a fish, a boot, a starfish or the seal. **West end**: the fisherwoman, her yellow pail with a fish in it beside her, her gull on a post of the row a little further along, the rowboat at the stair's foot | the walk, with the sea on both sides and fish leaping over; the water north of the rod, where the float lies |
| The big dune | The dune crossing that hides the beach. No keeper needed | **Stair**, sand: up the dune's back from the jetty's west end, the lookout on top, and down east onto the beach; rope rails, marram grass | the first view of the whole beach |
| The grass mound | **No clear shape**: a low green lawn with an edge, on dry sand. No keeper | **Kite**, grass, on the upper step: the fish kite, two palms, two treads and a plank side path | flying the kite |
| The bar and the crossing | A beach bar on the boardwalk. Two dancers in flowered shirts, the ice cream seller | **Bar**, sand: the dancers in front, lamps, two palms to its west, the guitarist under the nearer one, a plank floor to dance on. **Ice cream cart**, on the boardwalk's south side between the dune and the way to the water | dancing |
| The ship and the lighthouse | A rocky point with a lighthouse, and an old ship run aground, with open sand between them. Captain Ko lives in the ship | **Ship**, against a low ridge of sand: Ko at the wheel, the cannon, three palms behind. **Lighthouse**, its own flat rock, on the north-east point. **East jetty**, the boardwalk's end: the boat, and a branch to Ko's landing | the sand before the ship, so that it towers over her; climbing aboard, the boat |
| Family camp, below the dune | A family's corner of the beach, out of the wind. The father keeps it, dozing on his towel with one foot bare until she brings him his sock | **Red parasol**, dry sand at the dune's foot: the bench, the striped towel with small sandals and the cool box (a tap: its lid lifts), the bucket game and its gull. **The birdwatcher**, dug in further along the dune's foot, beside the sandpipers he watches | the sandpipers' stretch of shore |
| Digging place | Where a small child digs, just above the slope. The toddler keeps it: pats, pours, claps when the castle is finished or jumped flat (`beachkit.js`) | **Sandcastle**, one small tower standing: bucket and spade, the turtle with its small captain crab, the crab. The treasure (red cross) lies between it and the camp | digging |
| Swimmers' towels | Where the child in the ring and the snorkel boy left their things | **Lifeguard** on her chair, and behind her the **green parasol** with two towels, the ring child's sandals and the snorkel boy's flippers beside them, and the sunbather, who shuffles 2 m along her own strip (keep it free; the small crabs stay south of it). The bay gull sits on this parasol while it has the whistle | the frisbee, between the towels and the way to the water |
| The lagoon | A guarded bathing water along the whole south coast, floats all round. The lifeguard keeps it | **Shore**: one smooth slope, wet only there, shells along its top, a few stones at both ends. **Shallow west**: the seal pup, the raft further out. **Middle**: the duck; and in the shallows before the lifeguard, from west to east, the snorkel boy, the child in her ring and grandpa. **East**: the diving board, the dive. Those three swim no further out than z 10: there they show in the lifeguard's ordinary picture when she whistles, and the camera does not move. Keep them so | swimming |
| Ko's landing | A branch of the boat's jetty with a platform. Captain Ko keeps it, for the boat and the seal | **Seal's rock**: seal, ball, the gull's posts, a coin; the fish bucket and a coil of rope at the posts | playing ball with the seal |

**Loose there now** (2026-12-22; take a line out when it is solved):

- **The grass mound** is the only lawn on the island; nothing holds it there but the kite.

**2026-12-22, built:** the wide lagoon, its smooth slope (`shore.js`), the crawl (`stroke` in `paper.js`, pose `swim` in `kids.js`), the
raft (`raft.js`), Ko's landing in place of the pier, the bent boardwalk without its square, one music at the bar. Test:
`t-paper-lagoon`. The plan, and what of it is still to come: [strand-sand-plan.md](strand-sand-plan.md). Where the inventory below
still speaks of the pier, the stepped shore or the square, it describes the earlier beach.

**2026-12-21** Captain Ko thinks of the chest and shows a chart. Tap him again to see it until the snorkel is found.
The chart has only a red cross, between the parasol and the castle: no trail and no shells (Oscar). On the sand five
shells at (-8.8, 5.6) mark the spot. Digging there works independently, and once she knows
the map she can tap the spot empty-handed to fetch the spade. Other holes still give ordinary finds.
The chart (`beachchart.js`) is framed on the island, to scale: only the last planks of the way in, no cloud, landmarks in
their own order of size (Oscar: "too much focus on the bridge to get to the island. proportions feel off").
The bucket gull arrives when the witch asks for the other feathers after Candy Island. The lagoon reaches farther
east and south. At the striped bar north of the square, tap either dancer for music.

**2026-12-22** The jetty is a third shorter (Oscar: "can we make the jetty shorter? ... we can also make the jetty itself more
interesting"), and the north-east shore runs out further so ship and lighthouse have air (`strandLand()`, "wider to the east").

**2026-12-20** The fishing pier runs west, south and back east to a crossing over the full western dune.
See [the current layout](strand-dune-plan.md) for the entrance, kite, birdwatcher, palms and board.
The inventory below describes the earlier beach.

Map: `SETS=strand node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). A copy as of 2026-12-01 is next to this file
(`strand-map.jpg`, `strand-map-labels.jpg`). The map is in the world's measure. `set-strand.js` uses its own: world = set +
(63.65, 33.53). Coordinates below are the set's own, as in the code.

## What is there now

| What | Where (set) | Hangs on it |
| --- | --- | --- |
| Land: an oval of sand, 31 by 18 | `strandLand()` in `lands.js` | the sea's edge; the bay's shore (`lagoon.js` follows the sand's south edge east of x 1.2) |
| The bridge from the meadow | north, x -0.6..0.6, its planks from the meadow down to z -8.3 | the gap the baby leaps (`leapGap`, z -15.8..-14.2); places `north`, `lip`; camera `brug-zuid`; `t-paper-play` (`hook`) |
| The pier | south, x -1.6..-0.4, from z 7.6 out to its head at 14.2..15.8 | the gull on the head's posts, the seal on its rock, the seal's ball; place `pier`; camera `pier`; coin (-0.6, 15.4) |
| The boat's jetty | east, x 14.3..16.5 at z 0 | the boat (`boat.js`, `voyage.js`, `oarcarry.js`); `t-paper-play` (`boat`), `t-paper-oarhome` |
| The boardwalk | bridge (0, -8.3) to pier (-1, 7.9), wiggling five times | `t-paper-dig` digs just west of it at about (-1.6, 6.4) |
| Stepping stones | four rows: east towards the lighthouse (stops short of it), east to the jetty (eight stones past the guitarist's stool), west onto the dune, west towards the sandcastle (stops short of it) | nothing |
| The green dune | north-west, 0.32 above the sand | the fish kite (-9.6, -3.2); places `kite`, `dune`; coin (-7.6, -2.0); beach grass and flowers |
| The lighthouse on its rock | (13.8, -4.6), about twice as big since 2026-12-22, on a wider rock 0.3 high; she climbs it (`lighthouse.js`, `docs/plan/story.md` "The lost star") | place `light`; camera `vuurtoren`; coin (11.8, -3.7) |
| Captain Ko's ship | (4.4, -5.3), stuck in the sand | `captain.js`; spots `stuurwiel`, `kanon` |
| The gull's bucket game | three buckets at (-6.65..-5.45, 1.8), the gull right of them; a solid of r 0.95 | `gullgame.js`, `t-paper-gullgame`; place `gull` (where she stands to play) |
| The sandcastle and the spade | (-3.4, 3.2) and (-2.0, 3.75) | `t-paper-dig`, `t-paper-play` (`beach`); places `castle`, `spade` |
| The treasure's mark (a red cross on Ko's chart, a ring of shells on the sand) | (-7.2, 4.3), halfway between the parasol and the castle | the treasure with the snorkel (`beach2.js`); place `cross` |
| Parasol and bench | (-7.6, 3.3), bench (-8.6, 3.5) | spot `bank` |
| The ice cream man | (-3.6, 0.75), his cart beside the boardwalk | place `icecream` |
| The turtle | wanders between (-10.3, 5.8), (-9.3, 5.1) and (-8.9, 5.9), west of the treasure's mark | place `turtle`; coin (-5.0, 7.8) |
| The guitarist under a parasol | (8.1, 1.6), parasol (7.4, 1.2) | the crab and the turtle come to listen |
| The crab | wanders (3.9, 1.2) to (8.2, 5.0) | the beach's companion; place `crab` |
| The frisbee | (0.5, 5.8), on the boardwalk | `t-paper-play` (`frisbee`) |
| The bathing bay | south-east, `lagoon.js`; made bigger again 2026-12-17 (about x 1..16, z 5.6..19.4; Oscar: "feels a bit cramped"). The diving board (`divingboard.js`, test `t-paper-board.mjs`): a jetty from the sand at about (11.4, 6) running south-east to a platform, the springboard pointing south-west, all turned 0.62 rad together so the camera sees their tops; a tap on the board and she walks out, bounces twice, somersaults in, and the unicorn hops in after her; place `board`. The swimmers' loops, the duck's home (5.0, 14.6) and the snorkel boy's way were moved out into the new water | the lifeguard (9.75, 6.25), the sunbather (11.9, 3.3), the swimmers, the duck; the dive (7.6, 12.0, `t-paper-dive`); places `lagoon`, `swim`, `duck`, `lifeguard`, `sunbather`; camera `lagune` |
| Seven palms | one by one round the north edge, one in the west | `palms[2]` (-4.2, -6.6) is the `palm` toy (`t-paper-play` stands her at `start` + (-2.5, 2.4)) |
| Shells, starfish, beach grass | a line along the south shore, two heaps; starfish in threes; thirteen clumps on the dune | nothing |

## What the map shows

![the beach from above](strand-map-labels.jpg)

- **The boardwalk wiggles for no reason.** It swings left and right five times between the bridge and the pier. Nothing
  stands at the bends.
- **Stepping stones lead nowhere.** None of the four rows ends at anything:
  - the lighthouse row stops a step short of the rock;
  - the jetty row passes beside the guitarist's stool;
  - the sandcastle row stops two steps short of the castle;
  - the dune row runs under the dune's edge.
- **The decks lie on the sand.** The bridge's planks run a step onto the sand, the pier's a step and a half, the jetty's
  more than a step. These are the "loose planks on the ground" Oscar turned down on the meadow.
- **Things jammed:**
  - The ice cream cart stands against the dune's foot.
  - A palm grows out of the dune's edge (the report flags it, `palms[2]`).
  - The frisbee lies on the boardwalk.
- **The palms stand one by one** round the edge, not in groves. One in the west stands in front of her at the kite.
- **Flat**, except the dune. The east half is one sheet of sand with the ship in it.
- The report's other hits are not layout. Two are the bay's own water sheets (`lagoon.js`). The other two are the
  boardwalk's end boards, a little past its base.

## Brief (a proposal for Oscar to change)

**Idea: a day at the seaside, along one boardwalk.** Boards run from the bridge straight down to the pier. Halfway they
meet a little square of planks, where two more ways branch off: west up onto the dunes, east past the lighthouse to the
boat. Dunes rise at the back with the palms on them. The flat sand in front is for playing, and the bay is for swimming.

**Landmarks:**
- the lighthouse on its rock (east);
- Captain Ko's ship against a sand dune (north);
- the green dune with the fish kite on its top (north-west);
- the pier with the gull's posts (south);
- the sandcastle by the boardwalk (middle).

**Zones**
- **The dunes at the back.** The green dune keeps its place and gets a higher top where the kite flies, with two palms
  behind it. A low sand dune runs behind Ko's ship, with beach grass and three palms. Two palms at the green dune's
  corner by the bridge greet her as she arrives.
- **The family's corner (west):**
  - the parasol and the bench at the green dune's west tip (moved there in the rebuild, see below);
  - the red cross in the open sand;
  - the turtle along the west shore.
- **By the boardwalk:**
  - the sandcastle on its west side, the spade stuck in the sand next to it;
  - the ice cream man across the way, just south of the square, where everybody passes. His cart comes off the dune's
    foot.
- **The play sand (middle):** the frisbee and the crab, east of the boardwalk, open all round.
- **The lighthouse corner (east):** the rock and the lighthouse. The east way runs along the rock's foot. The guitarist
  sits under her parasol beside the way, where people pass.
- **The bay (south-east):** as it is.

**Paths** (all boards, the beach's own kind)
- The boardwalk: from the bridge, in one gentle curve, to the square of planks (0.3, -2.0), and on to the pier.
- West: from the square up onto the green dune (two treads at its edge), across it to the foot of the kite's top.
- East: from the square past Ko's ship and along the lighthouse rock's foot to the jetty.
- No stepping stones. On the beach nothing needs them.
- **The landings:** the bridge, the pier and the jetty each come in through a notch cut in the sand. The planks end there,
  and two treads of their own wood step down to the sand. Each way begins there as wide as the planks and narrows softly
  to its own width. The decks lie higher than the sand (-0.12 against -0.32), so here the treads step down, where on the
  meadow they step up.

**Height**
- The green dune (0.32 above the sand) with its top 0.22 higher, under the kite.
- A low sand dune (0.2) along the north-east shore, behind the ship.
- The play sand, the family's corner and the bay stay flat. That is where things happen, and where she digs.

**What must stay:**
- The bridge, the gap, the pier, the jetty and the boat where they are. Moving them means moving other islands, the dive,
  the boat's stands and the voyage.
- The bay, the dive spot, the lighthouse, Ko's ship, the sandcastle, the spade and the red cross where they are.
  `t-paper-dig` digs at fixed steps from the spade. The cross is the treasure.
- `palms[2]` is the palm toy: it may move, with its spot, if it stays in sight of `start` + (-2.5, 2.4).
- The four coins. They may move to the new landmarks.
- The tests that know the beach: dig, dive, gullgame, oarhome, oarwater, characters, play (`beach`, `frisbee`, `boat`,
  `hook`).

## Rebuilt (2026-12-01)

![the beach from above, rebuilt](strand-map-rebuilt.jpg)

Built as briefed, not yet seen by Oscar:
- **The boardwalk** runs from the bridge in one gentle line to a square of planks at (0.3, -2.0), and on to the pier. The
  old one wiggled five times.
  - West from the square: two wooden treads up onto the green dune, and boards across it to the foot of the kite's top.
  - East: past Ko's ship, along the lighthouse rock's foot, to the jetty. The lighthouse's camera zone now ends at z -1.5,
    so walking the way does not switch to it and back.
  - The four rows of stepping stones are gone.
- **The landings:** the bridge, the pier and the jetty each come into a notch cut in the sand. Their planks end there, and
  two treads of the same wood step down to the sand. The way starts as wide as the planks and narrows to its own width,
  with boards laid across.
  - The decks are shorter by that much: the pier starts at z 9.1 (was 7.6), the jetty at x 14.8 (was 14.3), and the
    bridge's planks end at z -8.5 (was -8.3). `BR` in `lands.js` is unchanged.
  - The sand's floor keeps 0.22 in from its edge, so a strip of sand floor runs up to the first tread.
- **Height:** the green dune has a top 0.22 higher, where the fish kite flies. A low sand dune (0.2) with marram lies
  behind the ship.
- **Palms** stand in groves: two behind the kite's top, two at the green dune's corner by the bridge (`palms[2]`, the one
  to shake, is one of them), three on the sand dune behind the ship. The one that stood in front of her at the kite is gone.
- **Moved:**
  - the ice cream man, from the dune's foot to beside the boardwalk just south of the square, across from the sandcastle;
  - the frisbee, off the boardwalk to (2.6, 4.6);
  - the coin by the lighthouse, onto its rock;
  - the shell heaps, out of the new ways, to the west and the east shore.
- **The family's corner** (the red parasol and the bench) moved to the green dune's west tip, at (-13.2, -0.6). In the
  middle of the west sand it stood in the blurred foreground below her at the kite and the dune. Now it is beside the dune
  and level with her, and behind her from the cross, the castle and the turtle.
- **New places** for the place shots: `square`, `jetty`, `parasol`.

Not changed: the bridge and its gap, the pier's head, the jetty's end and the boat, the bay, the dive, the lighthouse,
Ko's ship, the sandcastle, the spade, the red cross, the guitarist and her parasol, the coins on the dune, the
pier and by the turtle.

Still to judge:
- The map report names twelve pieces, none of them layout. Three are the bay's water sheets (`lagoon.js`). Nine are the
  boardwalk's own boards (`paths.js`) reaching a little past its base where a way starts or bends.

**The boardwalk is only planks (2026-12-23).** Oscar: "the boardwalk is on like a raised patch, thats ugly. dont do that, but
since the sand is maybe curved, make sure the wooden planks dont get partly hidden". The pale strip of paper under the boards
is gone. Each plank lies on the sand itself, as high as the highest ground under it, none lies over another, and dug sand
stays off them (`loosewood` in `paths.js`). A side way begins at the long way's side. Pictures: `tests/t-strand-planks.mjs`.

## From the plan

Moved here from `docs/PLAN.md` on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The gull's bucket game (Oscar, 2026-12-03)

The lighthouse chick ("The gull: a chick that won't fly" in `docs/plan/story.md`) is gone. Oscar: "i click on the lighthouse ... then all of
a sudden im standing on top and its actually way to small for our character. then i jut randomly click and the bird starts
flying and i get a feather. its not fun, its not cute, its not well-implemented and in the end just straight up
confusing" and wanted "a little a puzzle". Of the ideas offered he picked "B", the gull's cup-and-ball game. Built that day
(`gullgame.js`, `meeuwspel`):

- On the open sand west of the sandcastle (set (-6.05, 1.8)) stand three upturned sand buckets in a row, the gull beside
  them on the right with a little fish in its beak. While its feather is wanted it hops and squawks when she is near.
- Walking up to them (while the feather is wanted), or a tap on a bucket or the gull, starts it: she stands at the row's
  left, the camera close and low (a film's bars). A bucket lifts, the gull drops the fish under it, it comes down; the
  buckets swap two at a time in little arcs (2, then 3, then 4 swaps, a little faster each round); the gull looks at her.
- Her tap on a bucket lifts it. The fish: the gull flaps, squawks, takes it back in its beak, and the next round begins.
  Wrong (mine): a crab under it waves its claws, the fish's bucket lifts too so she sees where it went, and the same round
  again. No fail state.
- After three right picks the gull flaps up over her head and lets its feather go (only while it is wanted); it rocks down
  into her hands and her hair, as the others do. Otherwise it only flies its round. The game stays on the beach as a toy.
- Leaving: the stick, the arrows, a finger pushing away from the row, or a tap on her. A toy's `touch` now also gets the
  finger's screen position (paper.js), so the game can tell which bucket was meant.
- The lighthouse is only a lighthouse again (a tap: its light). The story point "The gull: on the beach" stands her at the
  new place `gull`.
- Set right the same day (Oscar: "sometimes the buckets glitch or get on top of each other ... the gull also warps to the
  middle bucket ... make him walk like gulls do"): a swap was only finished on a frame just before its end, so a long frame
  skipped it and the next swap moved a bucket from where it no longer stood; now each swap finishes before the next. The
  gull no longer jumps anywhere: it waddles (quick steps, rocking from foot to foot, a tiny hop now and then) to the middle
  bucket and back, and after the feather flies down to its place beside the row.
- Test `t-paper-gullgame.mjs` (walk up, one wrong pick, three right ones by real taps, the feather). It also checks that the buckets stand in a row whenever it waits and that the gull never jumps; `SLOW=4` runs it on a slowed CPU. Checked at 750 x 313:
  the arrival, the hiding, a swap, the crab, the fish, the prize, after. Not checked: the sounds by ear; riding up to it.

### The beach (`strand`): built as a first pass

South of the meadow over a long bridge (the beach's own). Not a port. A wide island of sand with a green dune. **The sandcastle**: every tap she builds a piece more (tower, tower, wall and gate, big tower, flag); it stays; a tap on the finished castle and she jumps on it. **The lighthouse** on its rock: a tap lights it and two beams turn over the sea; at night it is on by itself. The pier, with the gull on its posts (it flies from post to post, every other time with a fish) and the seal on a rock (claps; a tap on the clapping seal: a ball on its nose). The crab (dances; a tap on the dancing crab, or running at it: it digs in and comes up elsewhere). The turtle (tucks in, then walks on). Palms (a tap shakes one; the first time a coconut drops), parasols, benches, shells. To come: the boat to the rainbow island, shells to hold to her ear, something to dig up, the dolphin for this bridge (the dolphin code only knows bridges that run east-west).

**The digging (2026-12-23).** Oscar: the playground girl "has a nice shovel animation. We need something like that too on the
beach when we shovel ourselves, because right now it sucks", and the pile and the hole "need to be reworked". One tap still
digs a whole hole in three scoops. What is new:
- The sand is a height grid (`game/sandfield.js`): the scoop takes sand out, that same sand flies, lands and slides into a
  heap at its own slope. It is wetter and darker further down. She walks down into the hole and over the heap.
- The shoveling is fifteen drawings of each sister (`GRAAF` in `kids.js`), timed by `HELD` in `beach2.js`: push, heave, hold,
  turn, throw. The spade is seen from the side then, with her fists drawn on its shaft.
- A tap on the hole while she digs is one scoop more; a tap further on is kept, and she digs there next. Her unicorn steps out of
  the way of the flying sand. The chest comes down where nobody stands.
- `tests/t-strand-digodd.mjs` tries those odd cases; `tests/t-strand-digfilm.mjs` films one dig as a strip of pictures; `tests/t-strand-digsheet.mjs` draws all fifteen poses.
