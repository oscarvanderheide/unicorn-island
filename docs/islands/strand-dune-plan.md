# The west dune and the fishing pier

**Since 2026-12-22** the way is shorter (Oscar: "can we make the jetty shorter?"). The jetty ends at the fisherwoman, x -23.7.
At x -20.7 the stair starts straight away and climbs south along the dune's back to the lookout: about 32 steps from the
bridge to the sand instead of 45. The south leg, the bend round the dune and its west approach are gone.

- **Camera** (2026-12-24, Oscar: it "sort of rotates all around us. I don't like it. Not at all"): since the stair climbs south
  the camera had to go from the jetty's side (it looks north) to behind her back, and went 203 degrees round and then part of
  the way back. Now it turns 132 degrees (`CLIMB`), once, in the first half of the stair, comes in close over her right
  shoulder and keeps that side over the top. She climbs slower (`S.slow`), slowest near the top; down she walks as ever.
  What is left: at the foot of the stair it still comes round from her front, since she walks towards the camera there.
  Only another route can take that away (below). Film it: `tests/t-strand-climb.mjs` (`SHAPE=laptop|phone`, `BACK=1`).
- **On the jetty** (`game/pierplay.js`, Claude's ideas): a rod in a bucket (tap: she casts; a tap when the float dips hauls up a
  fish, a boot, a starfish or the seal; a tap far away puts the rod back), three loose planks, fish that leap over before her.

### Proposal, not built: climb towards the open sea (2026-12-24, Claude's, waits for Oscar)

Oscar wants the climb close behind her, a bit tired, and at the top "this beautiful, amazing view of the sea" with gulls and
calm; now the first thing she sees there is the lagoon and the whole beach, "a little bit overwhelming".

- **The way:** leave the jetty at about x -13.4 (between the crabbing boy and the rod, before the fisherwoman, who stays a
  detour), a fenced plank path south onto the sand, one bend, and up the dune **westward** at about z -7, in a hollow between
  two shoulders of sand. Then south along the crest to today's lookout, and today's stair down east to the beach.
- **Camera:** 0 on the jetty, a quarter turn at the most (to 90-100 degrees, behind her) in the bend, never in front of her.
  Along the crest it looks at the sea past her; down the last stair it eases back to 0. The way back is the same, mirrored.
- **What she sees:** climbing, only sand, marram and sky. On top open sea, horizon, sky and a few gulls: the lagoon, the bar and
  everybody are behind the camera. The beach comes second, while she goes down.
- **Cost:** the island is not turned and nothing on the beach moves, but the dune's north half is reshaped, the old north stair
  goes, rails close the new path off from the kite's mound, and the two palms there may have to move out of the camera's way.
  The rod, the crabbing boy and the tests that know `stair` and `bend` need a look.
- **Tried** in a rough version on the local branch `task/dune-view` (not on main). Pictures from it, in order: climbing, the last
  steps, the first top, going down: [laptop](strand-climb-laptop.jpg), [phone](strand-climb-phone.jpg). Over the whole way the
  camera turns 210 degrees in all, at most 44 a second (today 279, at most 104), also on the way back.
- **Learned there:** the village lies north-west and the traffic island south-west of the top, so open sea shows only between
  them (yaw about 1.75) and a light sea mist has to fade them. The two palms on the kite's mound stand before the camera and
  must move. Still wrong: the end of the jetty shows on the right while she climbs (a higher shoulder of sand there), taps on
  the slope do not work, no puffing yet.

The map and the notes below are of 2026-12-20; the jetty's west and south parts in them are no longer there.

Oscar's revision on 2026-12-20 replaces the first layout below. The sand now reaches west under a continuous ridge.
One smooth sand hill runs from the north shore to the south shore, with marram on both sides of the crossing.

```
                                                meadow
                                                  |
                                                 gap
fisherwoman and gull ─┬──────── crabbing boy ──────┘
                      |       ╭───╮
                      |       │   │  kite and palms
             rowboat  └───────┤ • ├───────────── square ─── boat
                              │   │  bench        |     bay
                              │   │  sandpipers   |     steps and board
                              ╰───╯              pier
```

- Keep north up from the farm to the eastern turn, with the bridge framed around the gap. A child can tap
  the far lip from the start of the bridge. The fishers are optional stops along the westward walk.
- After the rowboat the view comes close behind her. The grassy shoulders hide the beach until the lookout. A tap on either slope from the top takes her down that flight. One bearing looks across the climb, lookout and descent.
  Open the view at the top. Ease back to the beach view once her feet reach the sand.
- The dune outside the rails has no walking floor. The raised walkway, lookout and treads carry her across it.
  The kite path branches north. The birdwatcher is on the south sand with the sandpipers.
- In the bay, three short steps with rails lead up to the board. The spade rests low in one hand for walking.
  She grips the T and shaft separately to dig.

Check with `tests/t-paper-dune.mjs` (screen taps both ways), `tests/t-paper-board.mjs` and `tests/t-paper-dig.mjs`.

## First layout, superseded

Oscar, 2026-12-19, going to bed: "for the beach area ... some more walking on jetty like wooden structed after the jump
would be ok. we could see characters fishing and things like that. then the feeling of walking over a dune and finally
seeing the see is always magical irl and mmaybe we can reproduce somethign like that with nice camera angles."

Built overnight as a first version on main (test address), from `.claude/skills/island-design` and the way the forest and
the candy island were redone. **Everything here is Claude's reading of that message, for Oscar to change.** The rest of the
beach (the sand, the gull's buckets, the castle, the pier, the bay, the boat) is as it was; see `strand.md` for it.

![the beach from above, with the jetty and the big dune](strand-dune-map.jpg)

## Why the old arrival could not do this

- The bridge comes from the meadow in the north and the camera always looks north, so walking onto the beach she walked
  *towards* the camera: the beach was behind it. The bridge's shot (span 24, high) showed the whole island from far
  instead, palms and Ko's ship blurred in the foreground. Nothing was hidden; there was nothing to come over.
- The sea that matters (the bay, the pier, the open water) is in the south. To see it appear over a dune, the camera has to
  look south while she walks there: the one bold turn on this island, as the cave is the forest's.

## The idea

**Real Dutch coast, in order: a harbour, the dunes, then the beach and the sea.** The bridge runs into a wooden fishing
jetty along the foot of a big dune that stands across the whole north of the island. The dune is a wall: from the jetty
she sees planks, water, people fishing, marram and sky. One wooden stair goes up it, with rope rails, to a small lookout
on the top. From there the camera rises behind her and the whole beach and the sea lie below. Down the other side, the
camera comes round to the beach's own look.

## Beats and their shots

| # | Beat | Shot (`set-strand.js`) | What the camera does | What is hidden |
|---|---|---|---|---|
| 1 | The bridge from the meadow | `brug-zuid` (yaw π) | From behind her, close and low (span 11), looking south: the bridge, the gap ahead, the jetty and the dune beyond | everything past the dune |
| 2 | The leap over the gap | (the gap's own) | as now | |
| 3 | The fishing jetty | `steiger` (yaw π) | A still shot low over the water from the north (span 10.5, rise 0.1): the planks, the two fishers facing the camera, the dune's wall behind | the beach; only the tip of Ko's mast and the top of a palm show at the side (a glimpse) |
| 4 | Up the stair | `duintrap` (yaw π + 0.25) | Close behind her and low (span 7.5), a little to one side: the steps, the rails, the sky | the top until she is on it |
| 5 | The lookout: **the reveal** | `uitzicht` (yaw π) | Rises up and back over her shoulder (span 30, rise 0.3, deep focus): the beach, the castle, the gull's buckets, the pier, the bay with its floats, the lighthouse, the open sea to the horizon | nothing |
| 6 | Down onto the sand | `afdaling` (yaw −π/2) | From the side (the east, where the sand is open): the dune behind her, the beach ahead. The camera is half way round to the beach's look | |
| 7 | The beach | `strand` (yaw 0) | as before, looking north: the big dune is the beach's backdrop | |

All turning shots have `hold: true`, so on the arrow keys "up" keeps meaning what it meant while the key stays pressed
(as the forest's cave). Taps are unaffected.

## The jetty: playground and thread

- **Playground** (new, `game/steiger.js`, drawings in `game/people2.js`, on the sheet `people2.html`, *not yet approved*):
  - **The crabbing boy** (`krabber`): a small boy in a striped shirt and a yellow sun hat on the jetty's edge, his legs
    swinging over the water, a line with a bit of bacon in his hands, a red bucket beside him. A tap: he pulls up a crab and
    laughs. Three in the bucket and the next tap he tips it out over the edge and they plop back in (what Dutch children
    really do in harbours: "krabbetjes vangen").
  - **The fisherwoman** (`visvrouw`): an old woman in a teal bucket hat and a red cardigan, dozing on a folding stool at
    the jetty's far end, her float on the water; a gull stands on the corner post beside her. A tap: a bite, she wakes
    with a start, holds up a fish, proud, and the gull swoops down and flies off with it out over the water. Her face.
    She dozes off again; a while later the gull comes back to its post. (Uses the beach's own gull drawing.)
  - A rowboat tied up at the jetty's west end (nothing to do with it yet).
- **Thread:** the stair. It is the only way on, and it is not locked: the dune hides, it does not block. Coming off the
  bridge she sees the stair at the jetty's west end and a mast and a palm peeking over the dune's east end.

## The dune

- Five thin tiers of sand-coloured card (`TIERS` in `set-strand.js`), like the contour lines of a map: steep towards the
  jetty, a long slope towards the beach. The top is 1.7 above the sand. Marram on every tier, none on the stair.
- She cannot climb it anywhere but the stair (each tier is a floor too high to step onto, and the stair's rope rails are
  walls). The floor round the dune is a hand wider than the dune, so she stops before its foot, not half in it.
- The old green dune with the fish kite moved west of the big one (it is small now); the stair's foot has two palms, one
  of them the one to shake (`palms[2]`). Ko's ship moved a little east, with its sand ridge and palms, to stay clear.
- The island's north shore bulges out under the dune to meet the jetty (`strandLand()` in `lands.js`). The bridge, its
  gap, the pier, the boat's jetty, the bay and everything on the beach stay where they were.
- New places: `steiger`, `stair`, `lookout`, `foot`; `start` is on the jetty now. A coin lies on the lookout (it was on
  the green dune).

## Checked and not checked

- `tests/t-paper-dune.mjs` walks it at 750 × 313: the bridge, over the gap, along the jetty, the crabbing boy and the
  fisherwoman (the gull takes the fish), up the stair, the view, down, the beach, and back up to the jetty.
- Not checked: the tests that know the beach's old spots (`t-paper-play` `beach` and `palm`, `t-paper-dig`,
  `t-paper-characters`), the sounds by ear, how the leap over the gap reads from behind, the rest of the beach's place
  shots (`/paper-look strand`).

## Questions for Oscar

1. **The turn.** Is the camera from behind (looking south) on the bridge and the jetty, swinging round on the way down
   the dune, a good trade for the reveal? Or only turn it at the lookout, and keep the bridge looking north as before?
2. **The dune's look**: stepped tiers of card (as now) or something softer?
3. **A reason to stop on the jetty**: should one of the fishers need something (say the fisherwoman's bait, found on the
   beach later, so coming back is worth it), or are they just there to play with?
4. **Sound at the top**: the sea's waves fading in only when she reaches the lookout (now they are only by the water).
5. The two new figures on the sheet: OK as they are?
