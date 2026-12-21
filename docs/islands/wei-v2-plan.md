# The meadow, version 2: one walk from west to east (plan, 2026-12-20)

Oscar, 2026-12-20, after four rounds of the farm (`wei-farm-plan.md`): "the way the field is cut of in a straight west-east
line at the south to make some grass area before the bridge to beach island feels very unnatural. same with the fence
running north-south. i feel like you stopped thinking about the overal game experience and just quite literally take the
easiest route to sort of answer my questions/suggetsions without thining it through. the area east of the fence also feels
cramped. im also thinking .. wouldnt it make for a nicer experience when the meadow arrow starts of with the corn field and
then we get to a small open patch with a fence and the mama [ewe]. and we have to find the baby [lamb] in the field and
bring her to mama to make the fence go open. then we get to the farmland. and maybe the farm part can have some height
differences because the hill thing feels .... i dunno ... weird and random... .and then further east the island narrows
and we have to go through some valley and then we can climb and get up the mountain. ... the bridge to the beach area
should be at the south part of the farm area. in the corn field there could be some hidden animals / characters that we
discover by walking close to them. there could be some nice farming activities i dunno."

He read the plan below (with the sketch) and said "sounds good go ahead". His three open questions were left to Claude's
picks: the bank with a hedge (not a brook), and all three farming bits. **Everything marked (mine) is Claude's.**

![the sketch](wei-v2-sketch.jpg)

## The idea

One walk from west to east, each area opening out of the one before: arrive straight into the corn, find the lamb hidden in
it and bring it to its mother at a gate, go up onto a farm on rolling ground, slip through a narrow valley between rock
walls, and come out under the waterfall and the high mountain where the nest is. The island is about 76 steps from end to
end (49 before), three lobes joined by two waists, so every boundary is the land itself: the corn's edge, a bank with a
hedge on top, the valley's rocks.

## The beats (the first time, with the egg)

1. **The corn** (arrive here). From the village's bridge, low and close: corn all around. No path or open lane through the stalks. Somewhere
   a lamb bleats, far off a sheep answers. She discovers the animals as she gets close.
   The lamb hides in one of four spots. Its bleats and the rustling stalks grow louder after a minute. A
   hen and her chicks that scatter and line up behind her (mine); a hedgehog that rolls into a ball, then trundles off
   (mine); the birdwatcher on the corn's margin; the coin clearing. Play: the corn itself, and corn cobs to pick and give
   to animals on the farm (mine).
2. **The ewe's patch.** A small sunny hollow where the island narrows; dandelion clocks. Along its east side a grassy bank
   curving with the land from shore to shore, a hedge on top, a field gate where the track goes up; over the hedge only
   treetops and the farmhouse's roof. The ewe at the gate, facing the corn, calling back each time the lamb bleats. Bring
   her the lamb: hearts, she butts the latch, the gate swings open into the farm, the two trot up into their pasture. The
   gate stays open.
3. **The farm on rolling ground.** No terraces: soft swells, the windy knoll in the north-west highest (about 2), the
   farmhouse on a level shelf at the back, the land falling to the south shore and east to the valley. Rooms: the sheep's
   pasture inside the gate; the yard (farmhouse with the cake game, hay heap with rabbits, trampoline); the knoll (kite,
   bench; the first glimpse of the mountain's top); the cows' paddock on the east slope, with the calf's bottle (mine);
   a bale at the top of a slope that rolls downhill (mine). The beach's bridge leaves the south shore, the jetty a cove in
   the south-east.
4. **The valley.** The island narrows again between a tall rock (north) and a low rocky bank (south, low so the camera
   sees over it); a brook from the pool; the goat lives here.
5. **The waterfall basin.** Stepping out of the valley the view opens: the pool, the fall, the mountain with the nest's
   glow. Everything that was here stays (singing stones, otter, painter, cave and bell, giant, flute player, balloon).
6. **The climb to the nest**, as before.

Afterwards back west through the valley and the farm to the beach's bridge (its gap stops them before the hatching).

## What moved in the world

- The village's bridge stays; the meadow grows east from it (`lands.js` weiLand, built with `shoreThrough`).
- The beach 20 steps east (its bridge from the farm's south shore); the candy island moves with it. The castle 30 east
  (`WEI_EAST`), with the meadow's east end. The world-measure tables that name spots on those islands moved with them
  (paper.js WATCH and HIDES, rain.js PUDDLES).

## Built (2026-12-20)

Steps 1 to 3 (the shape, the corn and the ewe's patch, the farm, the valley, the mountain moved east) went to main as one
layout in e95bbe9. Step 4, the farm's small things, is `game/farmbits.js` (all Claude's ideas within Oscar's ask):

- **Cobs** on stalks at the corn's edges (near the bridge, at the clearing, two facing the ewe's patch): picked
  into her hands and given to anyone (likes.js: the hens, the cow and calf, the sheep, the rabbits love them). The cob
  card is THINGS.mais. A picked cob grows again after a while.
- **The calf's bottle** (THINGS.melkfles) on the paddock's west gatepost. Once she holds it the calf comes to the gap
  in the paddock's fence, so she gives it from outside the pen (inside, the cow walked through her card). It drinks it
  empty in three gulps, jumps, and the bottle goes back on its post.
- **The rolling bale** (its round end, face on, so that it can turn) on the knoll's south-east shoulder: a tap and she
  pushes it downhill; it rolls through the hay heap (which bursts) and on down the farm's slope towards the south. Back
  on the knoll the next time she comes to the meadow.
- **In the corn**: a hen on her nest with three chicks in a hollow in the south of the field (a cluck and a shiver of
  the stalks gives them away; close by the chicks scatter and come back), and a rabbit with three hiding places in the
  north that runs off twice to the place furthest from her and stays the third time.

Not built: hens in the yard, beehives, a tractor (Oscar: no). The south of the farm is still open lawn; the bale ends up
rolling into it.

## His play-through (2026-12-22)

Oscar: the mother sheep grew her wool and was shorn when touched; "instead she should show a thinking bubble with her
little [lamb] that she's missing ... Maybe also a little hint that we should search inside of the cornfield. When I bring
the [lamb] to its mother, there should be a cutscene where they bump open the gate." The kite "should be" centred on the
hill's top; "get rid of this bench"; the rolled bale's design "is much better ... use that rolled up haystack ... also for
the other ones, and let me also roll it", hiding spots included. "The painter should be moved a little bit more north,
closer to the mountain. I think the flute player should go to the farm area." And about the farm: "everything is nice, but
it feels a bit ... disconnected. I can't put my finger on it."

- The waiting ewe thinks of her lamb among corn stalks, on a tap and once each time the girl comes near (the second is
  Claude's). Once home, a tap puffs and shears her as before.
- The reunion is a film (corn.js ewePath): nuzzle, both at the gate, a bump that only shakes it, back, a second bump
  opens it, the camera looks through at the farm (the two bumps are Claude's).
- The knoll is rounder and stands clear of the shore, the kite on its crown. No bench.
- Every bale is the rolled one and can be pushed (farmbits.js rollable): the two by the farmhouse and the two hiding spots,
  which moved out of the sheep's pen (one just inside the gate, one by the road to the cows).
- The flute player is on the farm's open lawn between the pen and the mud; the sheep (out through the pen's
  gate), the cows and the pigs come to listen. Not inside the pen (tried; he did not want that).
- The farm feeling disconnected: not built. Talk first.

## 2026-12-22: grass before the corn

Oscar: "when i get to the meadow, it's immediately cornfield. that's a bit too much. There should be a little bit of an open
area where there's just grass, and then I can enter the cornfield." The bridge now lands on an open, uneven patch of lawn
and the field curves round it (`CORNP` in `set-wei.js`). The round clearing, two cobs and one of the lamb's spots moved
with it. This replaces "arrive straight into the corn" above.
