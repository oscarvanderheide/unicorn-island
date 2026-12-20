# The look

How the world looks: every island its own, how things are planted, what is a flat card and what is folded card, and the figures still to draw. Read with `docs/STYLE.md` before drawing.

## Every island its own (Oscar, 2026-11-27)

"all the areas need to feel unique. now i see like all the same elements like the flowers and mills and grass tufts everywhere. that doesnt make it feel like exploring a new area." So: **nothing grows or stands on two islands.** A shared maker is fine for how a thing works, not for how an island looks. What each has (`flora.js` holds everything that is not the village's):

| Island | Trees | On the ground | Small things | Light at night |
|---|---|---|---|---|
| Village | round lollipop trees, a few pines | grass tufts, wild flowers, her garden's beds | toy windmills, benches, the fountain, the stall | lanterns |
| Forest | pines only, small and tall; the oak | ferns, toadstools, fallen leaves, mossy stones, a few flowers to pick | the picnic, the cabin | (none yet) |
| Meadow | trees in blossom | flowers everywhere, dandelion clocks, drifts of golden grass | the kite, the balloon, two benches | two lanterns on the path |
| Beach | palms | sand, shells, starfish, beach grass on the dune | parasols, driftwood, a rowing boat, the sandcastle | the lighthouse |
| Rainbow island | candy-floss trees | pompom flowers, sprinkles, paint | springy mushrooms, the rainbow | (none yet) |
| Castle | tall cypresses | a mown lawn | clipped bushes in pots, rose hedges, pennants, a golden ball that spins | (none yet) |

Still shared and to be judged: the bench (village, meadow, beach), the lantern (village, meadow), the plank bridges, picking flowers (village, forest, meadow).

## How things are planted (Oscar, 2026-11-27)

"the filling of the grass with things like flowers and whatnot feels very messy ... without the flowers and the tufts it feels empty. but now its just like objects randomly scattered throughout the grass fields." Tried on the meadow first (`set-wei.js`, "planting, composed"); he said "MUCH better do it for all", and every island is planted this way now. The helpers are `findSpots`, `inOval` and `plantAt` in `flora.js`.

Where the idea comes from: the remake of Link's Awakening (a toy diorama with soft focus, as ours is: flowers stand in small tidy groups on plain ground), Animal Crossing (flowers in beds and clusters, the ground itself carries the pattern), garden design in drifts (one plant per drift, as Piet Oudolf plants), and model railways (grass and flowers gather at the foot of things; bare ground between). Lumino City itself leaves most of its ground plain card.

1. **Things grow in patches, never singly.** Between the patches the lawn is bare, and the bareness is the calm.
2. **A patch is a cut of other grass with one kind of flower in one family of colours**: thick and tall in the middle, thinning out, a few tufts at its rim. Patches differ from each other; inside, a patch is all one thing.
3. **Tall things stand at the back and the sides**: golden grass, trees. Trees stand in groves of two or three of one colour, with tufts at their feet, and never where they would hide her on a path.
4. **Every patch and grove is placed by hand** in the set file; only the places inside a patch are left to chance.
5. Small loose things of one kind stand together too (the dandelion clocks have two corners of their own).

How each island does it:

| Island | Patches | Trees | Its own twist |
|---|---|---|---|
| Meadow | fields in rows: lavender, poppies, wheat (paper cards, all can be picked), golden grass on the mountain's tiers | six lone umbrella trees of paper, by hand | the dandelions' two corners |
| Village | ten flower plots (daisies or tulips, one colour each) on paler grass, nine tight clumps of tufts | twelve groves: round trees of one colour, or pines | tufts at the foot of every tree; places found by chance among what is free, never with a path close behind a tree |
| Forest | eighteen beds of ferns, twelve carpets of fallen leaves, three plots of bluebells | pines, as before | seven fairy rings of toadstools |
| Beach | thirteen clumps of beach grass on the dune | palms, by hand | the shells lie where the sea left them: a line along the south shore and two heaps; starfish in threes |
| Rainbow island | nine plots of pompoms, one colour each, on greener grass | six groves of candy-floss trees, one colour each | sprinkles in a ring round every tree and round the middle |
| Castle | none: a mown lawn | eight cypresses in rows beside the castle and by the east shore, by hand | the clipped bushes and rose hedges already stood in order |

## Paper or folded card

Oscar asked whether what lives should be paper. The rule now:

- **A flat cut-paper card on a white backing card** (a "figure": drawn in code with `cut.js`, always facing the camera): everything that **lives** (the sisters, unicorns, animals, people, birds, butterflies), and everything she **holds, carries, kicks, eats or is given** (the ball, the watering can, a carrot, an egg, a bun, a fish, a kite). Also a scarecrow, because it is a somebody.
- **Folded and stacked card in three dimensions**: everything she **walks on, round, into or sits on**: land, water, bridges, houses, fences, benches, beds, the swing and slide, lanterns, the fountain, the well, the picnic cloth.
- **Plants and trees are becoming cards too** (Oscar, 2026-12-01: "the flower like thingies in the meadow should be paper style not 3d. we should be able to pluck them like other flowers. im also thinking i want the trees paper style"; "same in candy island and castle"). `cardfield.js` stands an island's plants as cut-paper cards (drawn in `flowercards.js`, each island its own), all one piece, each turned to the camera as a figure is and moving a little in the air; only the paper takes a tap; a flower that can be picked is held as the same card. Done: the meadow (lavender, poppies, wheat, golden grass, dandelion clocks, the umbrella trees), the candy island (pompoms, candy-floss trees, the rainbow tree), the castle (roses, cypresses, clipped bushes in pots). The village's and forest's garden flowers are cards too (`bloomcards.js`). Since then every tree and plant is paper (see "Nothing smooth and round" below).
- **Air** (confetti, water drops, wind curls) is loose flat paper.
- When unsure: would a child pick it up? Then it is a card.

**Nothing smooth and round** (Oscar, 2026-12-01, after asking how Paper Mario does it: "i usually prefer the paper style. should we make everything but the world itself paper style? like all the trees and whatnot?"; then "just do it all"). Paper Mario's rule, which is ours: a thing that reads from one side is a flat card turned to the camera (plants, trees, food, small props, what she taps); a thing she walks round, into or on is folded card, real 3D but only flat sheets with crisp edges (houses, towers, bridges). What looks wrong is neither: spheres, smooth cylinders, cones and tori with many sides read as clay or plastic. So:

- Plants, trees, sweets, food, small props and what she taps become cards: `S.cardTree` (paper.js) for a tree, `cardfield.js` for many small plants, `S.figure` for a prop.
- Round structures become folded card with few sides: 6 (the cat's hut is the model), 8 or 12 where a stair or a ride must still fit inside (the castle's tower stair).
- Kept round: the ground and water, light (beams, glows, halos, fireflies), the trampoline's mat, the egg cave's rolling stone, thin sticks and threads.
- Done (2026-12-01): the village's paper flowers (`bloomcards.js`: daisy, tulip, sunflower, rose, bell stalk, one drawing per colour; `meadow()` and `flowerBed()` stand them as a card field, so `bloom()` is gone); pebbles as flat chips of card (`pebble()` in props.js); the fountain, well, lanterns, jetty posts, seed mounds, the zipline's post and mat folded (`facet()` in kit.js gives a few-sided cylinder crisp folds); in the rooms the bedroom lamp, the cat's table, ball, candles, bottles and stool, the shop's mirror frame, hooks and bell, the workshop's logs, jars and paint pots, the treehouse's beam and paper lantern, and the cave's glowing and puzzle mushrooms (cards that glow), its groove stones (twenty-sided folded boulders, since they turn as she sets them aside), nest and gold plate.
- Done (2026-12-01): the pines (village, forest, the first island), cut from paper (`pineTree` in flowercards.js). The beach: palms cut from paper (`palmTree` in beach.js, a tap drops the coconut card), an eight-sided lighthouse with a straight-bar rail, voyage rings of eight card segments, six-sided sandcastle towers, bucket, floats and seat, square posts, a stepped sand heap; the diving scene's floats are rounded cards. The meadow: the balloon a faceted lantern of flat gores, the trampoline's pad twelve card cushions, the nest's hay a ragged slab. The forest: the oak's crown a leaf-cloud card behind the treehouse's hut (it turns only a little, or its ends swung through the roof), the beech's crown a card in front of its trunk, the hide-and-seek bushes cards with their berries drawn (`standCard`, cardfield.js), the witch's pumpkins and chimney puffs cards, the fairy rings' toadstools one cardfield; the oak's and beech's trunks, the cabin's and the jetty's logs, the cauldron and the owl's stump six-sided folds (`facet`). The waterfall cave: its boulders two stacked slabs each. Paper trees of another island than hers are glued one piece per drawing (`glueTrees`, `layFarCards`), so the forest's hundred pines seen from the village cost a handful of draws.
- Done (2026-12-01): the candy island's clouds, canes and lollies (cards in its plant piece, `sweetcards.js`), the rainbow's step clouds, six-sided mushrooms, maypole and drums, round card windows and lemon slices; the castle's six-sided side towers, eight-sided tall tower, a twelve-sided carousel, the golden ball folded from eight gores, the hedges' roses cards; in the castle the hall's gold, cake, music box, chandelier and juggling balls, the stair's wall of thirteen flat panels, its basin and torch flames, the treasure room's pillar and cushion. The snow island (`snowcards.js`): firs and the Christmas tree cards (its lights glowing card dots), the snowman a stack of cards, igloos faceted domes, the heap and drifts six-sided mounds, holly and snowdrops one card field, the workshop's snow edge, wreath and smoke cards; the Christmas house's toilet, table, roll, logs and candle six-sided, the bell, hat, flame and garland cards.
- Left round on purpose: the egg cave's rolling stone, light (beams, glows, fireflies), the trampoline's mat, thin sticks and threads, the castle island's low hills (already faceted). The lollipop trees were already slotted discs of card.

Calls made on the night of 26 to 27 November, by that rule:

| Thing | It is | Why |
|---|---|---|
| The people, the sheep, the otter, the dolphin, the gull, the crab, the turtle, the seal | cards | they live |
| The gardener's wheelbarrow, the fisherman's crate and rod, grandma's knitting | part of their card | it is what they are doing: one drawing, so it moves with them |
| The painter's easel | a card of its own | its picture changes, and a card can show a new drawing |
| The bun, the apple she takes, the stall's basket, the paper aeroplane, the kite | cards | she holds or throws them |
| The apples lying on the stall's counter | folded (little balls) | they are part of the stall; the one she takes becomes a card |
| The balloon and its basket, the seesaw, the stall, the lighthouse, the pier, palms, parasols | folded | she climbs in, sits on, walks round or under them |
| The sandcastle, its bucket and spade | folded | she builds it; it is a place, not a thing she carries |
| The kite's string | two thin strips of card | a drawn line was a hair wide and drowned in the soft focus |
| The brambles and their roses | folded, spiky cut card | a hedge is in her way: it is part of the world |
| Coconuts, shells, pebbles | folded | they lie there; if she may pick one up one day, that one becomes a card |
| The lighthouse's beams, wool flying off a sheep, dandelion seeds | loose flat paper and light | air |

One more thing follows from the rule: **what she holds is given to the living only.** A flower is not handed to the kite, an apple not to the basket (cards that are things are marked `thing`).

Still breaking the rule: the picnic basket and apples in the forest.

## Figures to draw

Each girl and unicorn needs a side, front and back view.

- **Anna and Fenna:** stand, walk, sit, arms up (a tool is hers), carrying overhead, riding, swimming, asleep, climbing. Twenty-seven outfit pieces in five slots for sale (2026-12-20, Oscar: "some more outfits for in the store. the kids like the outfits lol. maybe we need like a second screen": fifteen new ones, all Claude's picks: dresses with dots, daisies and stars; cat, bunny and dragon suits on the unicorn onesie's cut (`ONESIE` in kids.js); a party hat, a woolly hat, cat ears, a witch's hat; a scarf; a teddy and a magic wand; butterfly wings and a cape. The shop's sheet (`shopui.js` `PAGES`) has three picture tabs beside the mirror: clothes, head, and things to hold or wear on neck and back. Prices in props.js `PRICES`, 165 coins for the new batch, not yet confirmed by Oscar).
- **Unicorns:** the egg (per kind), the baby, the friend she rides (with wings), the mama, the old unicorns.
- **Animals, by island:** dog, chicken and chick, ducks, pig; hedgehog, owl, squirrel; sheep, deer, cricket, otter; crab, gull, turtle and babies; rabbit, parrot, flamingo; peacock, dragon; whale, dolphins, jellyfish.
