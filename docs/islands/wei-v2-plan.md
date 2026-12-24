# The meadow, version 2: one walk from west to east (plan, 2026-12-20)

After four rounds of the farm (`wei-farm-plan.md`): the field cut off in a straight line, the straight fence and the
cramped east felt unnatural. Think of the whole experience, not of the easiest answer to each remark. So: the meadow starts with the cornfield, then a small open patch with a fence and the ewe. She finds the lamb in the field and brings it to its mother, and the fence opens onto the farm. The farm may have some height, but not a random hill. Further east the island narrows into a valley, and then comes the climb up the mountain. The bridge to the beach is at the south of the farm. In the corn hide some animals or characters that she discovers by walking close to them. There are some nice farming activities.

The plan below was approved. Its three open questions were left to Claude's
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
layout in e95bbe9. Step 4, the farm's small things, is `game/farmbits.js`:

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

Not built: hens in the yard, beehives, a tractor. The south of the farm is still open lawn; the bale ends up
rolling into it.

## Notes from a play-through (2026-12-22)

The ewe no longer grows wool and is shorn when touched: she shows her lamb in a thought bubble, perhaps with a hint
to look in the corn, and when she gets it back a film shows them bump the gate open. The kite stands at the middle of the hill's top, without the bench. All bales have the rolled design and can be rolled, those of the hiding spots too. The painter stands a little further north, closer to the mountain. The flute player belongs in the farm area. The farm is nice but disconnected.

- The waiting ewe thinks of her lamb among corn stalks, on a tap and once each time the girl comes near (the second is
  Claude's). Once home, a tap puffs and shears her as before.
- The reunion is a film (corn.js ewePath): nuzzle, both at the gate, a bump that only shakes it, back, a second bump
  opens it, the camera looks through at the farm (the two bumps are Claude's).
- The knoll is rounder and stands clear of the shore, the kite on its crown. No bench.
- Every bale is the rolled one and can be pushed (farmbits.js rollable): the two by the farmhouse and the two hiding spots,
  which moved out of the sheep's pen (one just inside the gate, one by the road to the cows).
- The flute player is on the farm's open lawn between the pen and the mud; the sheep (out through the pen's
  gate), the cows and the pigs come to listen. Not inside the pen (tried and turned down).
- The farm feeling disconnected: not built. Talk first.

## 2026-12-22: grass before the corn

Arriving straight into the corn was too much: first a small open area with just grass. The
bridge now lands on an open, uneven patch of lawn
and the field curves round it (`CORNP` in `set-wei.js`). The round clearing, two cobs and one of the lamb's spots moved
with it. This replaces the arrival described above.
