# Candy island behind the gate: plan (2026-12-18, not built yet)

Oscar: "when the gate opens we need to get to like the town square and it should have like two or three areas with
different purposes. like a game area with the houses with the different games. and an area with like candy related
things ... and then to get to the top of the cake, i like the idea of the large gummy bear and bubbles and we need to do
something before we can go to the top with the bubble. and the way down is then still the slide i suppose. maybe like an
entrance at the bottom into the cake and the bubble as an elevator to the top." Read `.claude/skills/island-design` first.

Sketch: `regenboog-town-sketch.jpg` (the island from above, the bay and gate as built, the rest to come). The hill with
its laps and turning camera (`bcfdb87`) goes; the island becomes flat town and garden, with the cake as its one height.
Everything listed below already exists in the game and gets a place with a reason; new drawing is marked *new*.

## Beats

1. **The doors part** (built): the bear family runs in, the camera rises over the doors.
2. **The town square** (just north of the gate). Oscar on the village built there now: "i dont like the current village
   that we enter when the gates open so when proceeding make sure it doesnt stay as is". So the cottages, mill and
   backdrop behind the doors go, and the square is built new, real and walkable, with no cut through the bakery. Small and round: the bakery, the bears' home, bunting. Over the roofs to the north the cake
   stands tall (the goal, seen but out of reach). Two lanes bend away west and east between houses, so neither quarter
   is seen from the square; a wider way runs north towards the cake. One still shot for the square.
3. **The games quarter** (west): the memory, stamp and xylophone houses round a little fairground and the maypole
   children (both sisters can join their dance). Opened with a view from the lane's bend. Play: the dance, the games
   themselves. Thread: one game house gives a prize sweet. (The jetty, the boat, the drums and the parrot are in the bay
   since 2026-12-18; the way home is back through the doors.)
4. **The sweets quarter** (east): the candy floss lady's stall, the gumball machine, the alpacas carrying sacks of sugar,
   the painter's palette (icing a biscuit, *new* use), a lemonade stand. Play: a sprinkle heap to kick through, candy
   floss to eat, the alpacas trotting after her. Thread: the gumball machine gives the second sweet.
5. **The cake garden** (north): the giant gummy bear in his lemonade pond beside a door at the cake's foot (*new*: the
   door). He blows bubbles with a big wand, but they pop at once: he is pale and weak. He needs sweets: one won in the
   games quarter (a prize from a game house) and one from the sweets quarter (a gumball). Each one he eats colours him
   (his existing trick); with both he is a rainbow bear and blows one giant bubble round her and the unicorn. Play:
   hugging him, sliding down his tummy into the lemonade, popping the little bubbles he blows.
6. **Up inside the cake** (*new*): the bubble floats in at the door and rises through the hollow cake: layers of
   sponge, jam and cream going by, a cut to a tall cutaway room beside the world, as her front door is.
7. **The top**: the bubble pops her out on top of the cake; the mama film plays the first time (as now).
8. **Down**: the slide spirals off the cake and ends in the town square.

## Oscar's answers (2026-12-18)

- The gummy bear's task: **a sweet from each quarter** (one won at a game house, one from the gumball machine).
- Height: **the games quarter on a terrace**, a low one with stairs up, besides the cake.
- The cake: **glimpsed over the roofs** from the square.
- Shipping: **wait** until the town is built and he has seen it.
- On the first layout map: "not sure im getting confidence from that mapping you showed. i want it to feel like different
  areas on the island. camera could help there because its outside of course so not separate rooms". So each area is a
  place of its own: its own ground colour and props, kept apart by candy-floss woods and gumdrop hedges, a still camera
  shot per area and per bend that glides to the next as she walks, and no quarter seen from the square.
  Layout proposed: `regenboog-town-layout.jpg` (cameras A to G).

## Asked before (answered above)

- The gummy bear's task: two sweets fetched from the two quarters (above), or something else.
- Whether to ship the opening (bay, bear, cubs, gate) before the town is built.
- Height: he asked for going up a few times ("i was thinking more of using height"); this plan keeps only the cake as a
  height and drops the hill's levels. Keep a low rise somewhere (the games quarter on a terrace?) or not.
- Whether the cake should show over the roofs from the square (a goal glimpsed) or stay hidden until the cake garden
  opens (a bigger reveal).

Ideas here that are Claude's, not Oscar's: the quarters' contents and sides, the two sweets as the bear's task, the
cutaway room inside the cake, the slide ending in the square.

## Built (2026-12-18, branch `task/candy-town`, not shipped)

What stands now, by area (the set's measure; `docs/islands/regenboog-town-layout.jpg` is the sketch it follows):

- **The doors and the square.** The backdrop village behind the biscuit doors is gone (`biscuit-gate.js`: no valley, cottages, mill, bakery door or walls behind the doors). The doors open onto the square (-6, 22.5): paving, two gingerbread houses with a garland between them, the slide's end on its north-east edge. Camera `plein`.
- **West: the games quarter on its terrace** (-19.5, 0.5), one step of 1.0 up, by a stair of three slabs at x -19.1. The three game houses (memory, xylophone, stamps), the maypole with the children, the monkey on his lollipop. Cameras `westbocht` (the lane and the mushrooms at the bend) and `spellen`. The way between the terrace and the cake garden is round by the square and the woods (a gumdrop hedge closes the short cut).
- **East: the sweets quarter** (16.5, 2.5) on mint ground: the candy floss lady, the gumball machine, the lemonade stand, the palette, the sprinkle heap, the alpacas. Cameras `oostbocht` (the flamingo pond at the bend) and `snoep`.
- **North: the woods and the cake garden.** Two rows of candy-floss trees along the way north (camera `bospad`, going along with her); outside the rows the ground is closed, so the woods are a way rather than a wood to wander in. Then the garden: the cake with no stair, the gummy bear in his lemonade beside it, the rainbow tree, the rabbit's holes. Camera `taarttuin`, high, so it sees the garden's near corners.
- **The bear's task** (`game/cake-lift.js`). He starts pale, his bubbles pop as soon as he blows them, and now and then a thought shows what he is missing. A game won in any game house sends a red gummy sweet hopping out of its door. The machine's first turn sends a big green gumball rolling across the sweets quarter into the sprinkle heap, and kicking through the heap brings it out. She carries each to him: red after one, a rainbow bear after both. Then the door in the cake's foot opens.
- **The bubble lift.** A tap on the door: he blows a bubble round her and one round her baby, and they float in at the door. A cut to the inside of the cake (`game/set-taart.js`, a room beside the world): the bubbles rise past the layers to a round of light. A cut to the top: they come up out of a hatch in the icing and pop. The slide is the way down.
- **The mama film** plays on the top the first time, as before. With no stair, her sister comes up out of the hatch and afterwards goes down it and out at the cake's door (`mamafly.js`).

Saved in the game: `bearFound` and `bearSweets` (bits: 1 the sweet, 2 the gumball) and `bearRainbow`, cleared with the rest at a new round. Story points: "the town, the doors open" and "the gummy bear a rainbow (the cake opens)".

Fixed on the way, because the town needs them: the baby unicorn follows her own steps when she is on another level (it slid along the terrace's edge and was put beside her); the gumball machine no longer turns again when she walks off from its front; the gummy bear's drawing kept its colour (with fifteen drawings it was taken for a walk cycle).

Checked: `tests/t-paper-candytown.mjs` plays the bear's task across the areas, the lift and the mama film at 750 × 313, with no CONTINUITY lines; `tests/t-paper-biscuit.mjs` runs the doors' film and walks onto the square (its one CONTINUITY line, the girl and her baby overlapping at the gate, was there before). Not done yet: a full look at every place (`/paper-look regenboog`); open play in each quarter beyond what was there; a save made on the old hill puts her back on the new ground at her old spot, which may be somewhere else now.
