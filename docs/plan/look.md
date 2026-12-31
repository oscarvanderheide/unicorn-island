# The look

How the world looks: every island its own, how things are planted, what is a flat card and what is folded card. Read with `docs/STYLE.md` before drawing.

## Every island its own

Every area has to feel unique: the same flowers, mills and grass tufts everywhere do not feel like exploring a new place. So: **nothing grows or stands on two islands.** A shared maker is fine for how a thing works, not for how an island looks. What each has (`flora.js` holds everything that is not the village's):

(Brought up to date 2026-12-24 from the islands' pages.)

| Island | Trees | On the ground | Small things | Light at night |
|---|---|---|---|---|
| Village | round trees of one colour, a few pines, fruit trees in the orchard | grass tufts, patches of high fresh grass with buttercups, garden flowers in beds | pinwheels, benches, the fountain, the brook and its crates | lanterns |
| The fortune teller's islet | small blue pines | a cooler green lawn, darker moss | moon stones, paper stars on threads, mist on the water | the hut's windows, the stars on the eaves |
| Forest | pines everywhere; two birches, the old beech, the oak | ferns, long dark grass at the rims, toadstools, fallen leaves, bluebells, mossy stones | the signpost, the picnic, the cabin | her own lantern, fireflies, glowing toadstools, the witch's windows |
| Meadow | umbrella trees | tall corn, poppies, dandelion clocks, golden grass; on the mountain bellflowers, gentians, alpine roses | bales, pens, the tumble bar | see the set |
| Beach | palms | sand, shells, starfish, marram on the dune | parasols, towels, boards, the ship | the lighthouse |
| Candy island | candy-floss trees | (being rebuilt) | (being rebuilt) | (being rebuilt) |
| Castle | tall cypresses, willows by the lake | mown lawn, roses, giant flowers at the springs | clipped bushes in pots, hedges, pennants | lanterns, the white roses |
| Snow | firs | snow, holly, snowdrops, reeds | ice lanterns, drifts | ice lanterns, the tree |

Still shared and to be judged: the bench (village, meadow, beach), the lantern (village, meadow), the plank bridges, picking flowers (village, forest, meadow).

## How things are planted

Without flowers and tufts the grass feels empty, but strewn over it at random they are a mess. The answer below was tried on the meadow first (`set-wei.js`, "planting, composed"); every island is planted this way now. The helpers are `findSpots`, `inOval` and `plantAt` in `flora.js`.

Where the idea comes from: the remake of Link's Awakening (a toy diorama with soft focus, as ours is: flowers stand in small tidy groups on plain ground), Animal Crossing (flowers in beds and clusters, the ground itself carries the pattern), garden design in drifts (one plant per drift, as Piet Oudolf plants), and model railways (grass and flowers gather at the foot of things; bare ground between). Lumino City itself leaves most of its ground plain card.

1. **Things grow in patches, never singly.** Between the patches the lawn is bare, and the bareness is the calm.
2. **A patch is a cut of other grass with one kind of flower in one family of colours**: thick and tall in the middle, thinning out, a few tufts at its rim. Patches differ from each other; inside, a patch is all one thing.
3. **Tall things stand at the back and the sides**: golden grass, trees. Trees stand in groves of two or three of one colour, with tufts at their feet, and never where they would hide her on a path.
   Flowers along a hedge are a full bed of small ones (a tulip about a third of the girls' height), just clear of the bushes, in staggered rows so that none covers the next. Big ones pressed together read as cramped, a few big ones as sparse.
4. **Every patch and grove is placed by hand** in the set file; only the places inside a patch are left to chance.
5. Small loose things of one kind stand together too (the dandelion clocks have two corners of their own).
6. **Every flower she can pick bends aside as she walks through, on every island.** `cardfield.js` does it by itself for each kind that can be picked; `sway` is
   for other plants that should too (ferns, reeds, corn).

## Paper or folded card

The rule is in the skill `characters-and-objects`: flat by default, folded where she walks on, round or into it, never smooth and round. Here is what was
decided for things on the border.

Kept round on purpose: the ground and water, light (beams, glows, halos, fireflies), the trampoline's mat, thin sticks and threads. How it is made:
`S.cardTree` (paper.js) for a tree, `cardfield.js` for many small plants, `S.figure` for a prop, `facet()` in kit.js for a few-sided cylinder.

| Thing | It is | Why |
|---|---|---|
| The people, the sheep, the otter, the dolphin, the gull, the crab, the turtle, the seal | cards | they live |
| The gardener's wheelbarrow, the fisherman's crate and rod, grandma's knitting | part of their card | it is what they are doing: one drawing, so it moves with them |
| The painter's easel | a card of its own | its picture changes, and a card can show a new drawing |
| The bun, the apple she takes, the stall's basket, the paper aeroplane, the kite | cards | she holds or throws them |
| The apples lying on the stall's counter | folded (little balls) | they are part of the stall; the one she takes becomes a card |
| The balloon and its basket, the seesaw, the stall, the lighthouse, the pier, palms, parasols | folded | she climbs in, sits on, walks round or under them |
| The push mower | folded, with flat paper hands on its bar | she pushes it and turns every way: a flat one flips at each turn. What she only holds stays a card |
| The bear's street organ at the fair | folded (`game/fair-organ-case.js`), its puppets and paintings flat cards; the wheel he turns is on his own card | it is big and stands there, with a stage to look into |
| The pogo stick in the fair's workshop | folded (`game/fair-pogo.js`) | she stands on it and rides it: a flat one looked odd under her. Its bar turns so that the near grip ends in her hand |
| The sandcastle, its bucket and spade | folded | she builds it; it is a place, not a thing she carries |
| The balls in the fair's ball pit | flat rounds of one plain colour that face the camera | smooth balls looked like plastic; they still move as real balls |
| The kite's string | two thin strips of card | a drawn line was a hair wide and drowned in the soft focus |
| The old beech in the forest | two cards, the wood and the crown before it | she only counts in front of it; her sister in its crown is a card between leaves and grass, and nobody climbs it where it shows |
| The brambles and their roses | folded, spiky cut card | a hedge is in her way: it is part of the world |
| Coconuts, shells, pebbles | folded | they lie there; if she may pick one up one day, that one becomes a card |
| The lighthouse's beams, wool flying off a sheep, dandelion seeds | loose flat paper and light | air |

One more thing follows from the rule: **what she holds is given to the living only.** A flower is not handed to the kite, an apple not to the basket (cards that are things are marked `thing`).
