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

Checked at 750 × 313 (`tests/t-paper-candytown.mjs`, no CONTINUITY lines): the bear's task walked area by area (a game won, the sweet carried round by the square and the woods; the gumball rolled into the heap, kicked out and carried round); the bear's thought in each of its three drawings; the blow film at the door, the rise inside the cake, the pop on the top; the mama film's first half on the top with her sister rising out of the hatch; the ride down the slide to the square; the walk back to the fallen baby and the film's second half to the end (`sawMama` set). `tests/t-paper-biscuit.mjs` runs the doors' film and walks her onto the square (its one CONTINUITY line, the girl and her baby overlapping at the gate, was there before).

Changed after the first pictures: the door in the cake's foot faces south-west, beside the bear, so the film's second half has the lawn south of the cake to itself; the square's camera looks up a little so the cake's top shows over the woods; the bear's thought shows beside his head, bigger; she and her baby glide into the slide's chute instead of jumping onto it.

Not done yet:
- a full look at every place (`/paper-look regenboog`);
- open play in each quarter beyond what was there;
- the room inside the cake is plain and a little dark;
- `game/bubble-bay.js` is no longer used; `tests/t-paper-bay-touch.mjs` and the candy part of `tests/t-paper-play.mjs` still aim at the old island's spots;
- a save made on the old hill puts her back at her old spot, which may now be somewhere else on the new ground (the game steps her out of anything solid).

## Second round (2026-12-18), after Oscar played it locally

Oscar: "i like but its tricky to walk back because we need to get like almost outside of the visible part of the screen. this is especially difficult when tapping instead of moving with arrow keys (which is not possible on iphone)." "i also think the area with the cake should be somewhat elevated. that makes it more natural to not be able to walk there directly when in the game house zone for example." "im also missing some animals and things to make the world feel alive a bit." "i think the bushes/trees design could be improved. the bushes i dunno they are like inside the eartth at the bottom."

What changed:
- **Walking back by tapping.** Every area's camera still stands still while she is well inside its picture, but it now gives way once she comes towards it or to its sides (`near` and `side` on a shot, paper.js): she stays round the middle of the picture, so there is always ground beyond her to tap. The town's cameras look a little lower than before (their `ly` 0.6 less). In the town the doors' wall and its trees are put away once she is north of the square's south edge, as they already were further in: the cameras that give way stood among those trees. `tests/t-paper-candyexits.mjs` taps the way from each area to the next as a child would, along the path, never under the buttons: ten of the twelve ways take two to four taps; the woods down to the square and the square to the doors (both straight towards the camera, 9 m) take five.
- **The cake garden raised.** The island's whole north end is a sheet of sponge cake 1.5 m high (the terrace is 1.0), lawn on top, a band of cream along its edge, one biscuit stair up from the end of the way through the woods. From the terrace the garden is now a cliff over the gumdrops. The cake, the bear, the door, the rabbit's holes, the rainbow tree, the pompom beds and the slide's start went up with it; the slide's legs stand on the ground below the cliff. A tap on a thing on another level (the bear from the square) walks her there by the stairs, the bends and the square; a tap on the ground of another level only takes her as near as she can get.
- **Bushes** (`hedge`, biscuit-cards.js, also at the doors and in the cub hunt): round clumps that stand on the ground with a row of shade under them; they ran past the bottom of their card and were cut off flat. The tall trees' trunks flare out into roots at their foot.
- **Animals**: four butterflies in sweet-wrapper colours (the woods, the rainbow tree in the garden, the floss stall); each lands on her head if she stands still near it. That is all so far: new candy creatures (Claude's ideas, to choose from: sugar birds on the square's bunting that flutter up as she passes, a snail with a lollipop shell among the mushrooms, marshmallow lambs on the garden lawn) need drawings of their own.

## The town's own animals (2026-12-18)

Oscar picked all three of Claude's ideas ("All three"). Drawings in `game/animals2.js` (on the sheet `animals2.html`), what they do in `game/candy-critters.js`, checked by `tests/t-paper-candyanimals.mjs`:
- **Sugar birds** (three, pink with a cream belly): on the two gingerbread roofs round the square, low on the slopes, the eaves and the west roof's chimney (the bunting's string was above the square's picture, the east roof's top is under the buttons). When she walks by under them, or a tap, one flutters up and lands on another free spot; now and then one peeps with its head up.
- **The lollipop snail** (mint, a pink lollipop with a cream swirl for a shell): crawls slowly between three spots in front of the west bend's mushrooms. A tap, or her walking right up to it, and it hides in its lollipop; it peeks out after a few seconds and crawls on.
- **Marshmallow lambs** (two): graze the garden's lawn west of the cake, beyond the bear (behind it the garden's camera cannot see them; since the third round the slide comes down east of it). A tap and one bounces with its eyes shut, bleats and trots after her for a while, to her nearer side (a follower used to cross her card to her far side; the alpacas follow the same rule).

Not yet approved by Oscar on the sheet, as STYLE.md asks.

## Third round (2026-12-18)

Oscar played it again and sent fourteen points. In his words, and what changed:
- "the boat is sort of under the jetty. move it more left. also the oar is too close to the jetty": the boat moors out past the jetty's end (set-strand.js), its oar in it.
- "no interactions when clicking trees or bushes": every cut-paper tree and hedge in the town and along the bay's wall shakes on its foot with a rustle and petals, and she walks over to it; every third shake of a tree a sweet pops out (game/wobble.js; the sweet is Claude's idea).
- "there's some invisible walls between the areas. dont like that. we can place the colored sort of stones more carefully to sort of make a path to the plateau with the cake and large gummy bear": the four invisible walls round the floss woods are gone. Lines of gumdrops fence the way through the woods to the garden's stair and close off the woods on either side; the two gumdrop hedges were leaky (0.8 apart) and are now set close. The bend trees she could stand behind moved in among the woods.
- "the stairs to the game houses ... feet go through the purple when walking onto the plateau": the top step's floor reached in under the terrace's edge and, being registered first, won there; the edge strip is the terrace's now, from a hand's width out (her card turns after the camera and half of it went behind the cliff). The garden stair the same.
- "the girls and two boys dont really do a dance when interacting with the may pole": two laps each to a skipping tune, the sisters one way and the boys the other, weaving in and out, a hop on every beat (candy.js children).
- "the monkey doesnt really seem to do anything": a tap and it slides down its lollipop, cartwheels over to her, claps, cartwheels back and climbs up; up there it waves at her now and then when she is near (candy.js monkey).
- "on the starting area, i can walk all the way to the left to go around the sort of yellowish wall": the biscuit wall and what keeps her in now run from shore to shore.
- "can no longer go up the small clouds of the rainbow and slide down": the bay's rainbow is climbable again.
- "the slide from the cake should end on the raised platform of the cake itself": it runs round the cake's east side and ends on the garden's lawn south-east of it.
- "the small bears in the starting area should only reveal themselves after having interacted with the crying bear. once the bear in the water is found, let me float around the water in his donut": the cubs are not there until she has met him (cubs found earlier in a saved game stay home); with the third home, a tap on the empty ring and she climbs in, steered as the boat is, a tap on her and she hops ashore (cub-hunt.js).
- "the matt near the drums is partly off the island": the drums, the rock and the parrot's perch moved a step in from the shore.
- "the green patch is extending too far, even above the water": the patch under the bay's three east trees is smaller.
- "when a green ball comes from the gum machine, when i click it, girl just uses it to blow bubble, cant seem to give it to the bear": the machine dropped a small green gumball to chew that looked just like the bear's. It never drops green now, nor anything on the turn that sends his rolling; a tap on his while it rolls or peeks takes her into the sprinkle heap after it.
- paper.js: the unicorn, stuck on a corner walking after her, goes round by her steps or finds a way round as she does before it is put beside her.

Not done yet: "need some more open ended play ideas or interactions because starting area feels large, and also the east area feels large with lots of walking". The doughnut ride, the rainbow and the shaking trees add some to the bay; ideas for more are offered to Oscar to pick from.

## Fourth round (2026-12-18/19)

Oscar played the third round. His points and what changed:
- "big green ball not coming out of the machine for me? only small otehr colored ones?": it rolled 8 m off into the sprinkle heap and hid, and was drawn sky blue. Now it rolls a few steps out of the machine and lies there, green and two and a half times the size of the small ones.
- "the mist is also fucked ... when i move further north then sort of instantly things appear like teh gates which then dissapear": the bay's mist is gone, and the bay's wall, gates and trees stay while she flies (they came and went with the camera's height).
- "it can take quite long for the sister to arrive at the may pole dance. use another song btw. the dance is cute i like it": "In and Out the Dusty Bluebells" (written from memory: it may not be the tune note for note), three laps to keep the pace, the sister in from the picture's edge when she is far off.
- The cake: "should not have a door but always be open. inside, the gummy bear should be. when we make him rainbow color he will put us in bubble and we go up ... sister ... stands on the hole they came out of. sister should not walk down the cake but take the slide. we should be able to go up again by going inside and interacting with the gummy bear. so maybe get rid of the hugging interaction": an open arch; the bear in a little lemonade pond inside the cake (set-taart.js), fed there; a rainbow bear blows the bubble every time she taps him; no hug; on top her sister keeps off the hatch and goes down by the slide. A bubble now and then floats out of the arch while he is pale.
- "some sort of interaction with the bears would be nice ... let them hug me. or like a group hug": once home inside the gate, a tap on any of the bear family and they hug her, cubs either side, the parent leaning in.
- Decorating ("think like ... professional decorators. how to group things"), from Claude's list he OK'd: the gingerbread lane on the square (cane fences framing each house, lollipop lamps, the kick scooter in its rack: scooter.js); the game houses with gingerbread fronts ("i'd like it for the three game houses too"); the games terrace as a fair (bunting over the maypole, two wafer benches to sit on); the sweets quarter's market (cart, gumball machine and lemonade stand in one row under bunting, the sprinkle heap in front).
- Left out of that list, and why: a mushroom ring in the floss woods (the west bend has one already: one kind per island); a candyfloss machine (the candy floss lady's cart is one). The gummy fish for a fishing spot by the bay's pond waits for Oscar's OK on the animal sheet (animals2.html, "gomvis").
- Tests may run the game's clock up to three times as fast (`__p.speed(k)`); the candy tests do.
- Instead of the mushroom ring and the candyfloss machine ("dont build them but build something else that fits with the style of the island instead"), Oscar picked from Claude's list: a liquorice seesaw, in the sweets quarter's open west side between the market and the palette ("put the seasaw in the east area"; it was first in the floss woods) (the village seesaw's sum in toys.js with a candy look, her baby on the other end; test `t-paper-candyseesaw.mjs`), and a chocolate fountain at the market row's east end (`chocfountain.js`: she dips a marshmallow, eats it, and wears a chocolate moustache for a few seconds; test `t-paper-candychoc.mjs`). The giant cupcake to hide behind moved from where the lemonade stand was to past the fountain.
- Not yet looked at: the woods camera at the square's end runs in under the square's bunting, which fills the picture (it was so before).
