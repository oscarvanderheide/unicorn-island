# The look: earlier lists

Moved here from [look.md](../plan/look.md) on 2026-12-24. Counts and lists of November and early December; the rule, and what was changed for it.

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

The rule:

- **A flat cut-paper card on a white backing card** (a "figure": drawn in code with `cut.js`, always facing the camera): everything that **lives** (the sisters, unicorns, animals, people, birds, butterflies), and everything she **holds, carries, kicks, eats or is given** (the ball, the watering can, a carrot, an egg, a bun, a fish, a kite). Also a scarecrow, because it is a somebody.
- **Folded and stacked card in three dimensions**: everything she **walks on, round, into or sits on**: land, water, bridges, houses, fences, benches, beds, the swing and slide, lanterns, the fountain, the well, the picnic cloth.
- **Plants and trees are becoming cards too**. `cardfield.js` stands an island's plants as cut-paper cards (drawn in `flowercards.js`, each island its own), all one piece, each turned to the camera as a figure is and moving a little in the air; only the paper takes a tap; a flower that can be picked is held as the same card. Done: the meadow (lavender, poppies, wheat, golden grass, dandelion clocks, the umbrella trees), the candy island (pompoms, candy-floss trees, the rainbow tree), the castle (roses, cypresses, clipped bushes in pots). The village's and forest's garden flowers are cards too (`bloomcards.js`). Since then every tree and plant is paper (see "Nothing smooth and round" below).
- **Air** (confetti, water drops, wind curls) is loose flat paper.
- When unsure: would a child pick it up? Then it is a card.

**Nothing smooth and round**. Paper Mario's rule, which is ours: a thing that reads from one side is a flat card turned to the camera (plants, trees, food, small props, what she taps); a thing she walks round, into or on is folded card, real 3D but only flat sheets with crisp edges (houses, towers, bridges). What looks wrong is neither: spheres, smooth cylinders, cones and tori with many sides read as clay or plastic. So:

- Plants, trees, sweets, food, small props and what she taps become cards: `S.cardTree` (paper.js) for a tree, `cardfield.js` for many small plants, `S.figure` for a prop.
- Round structures become folded card with few sides: 6 (the cat's hut is the model), 8 or 12 where a stair or a ride must still fit inside (the castle's tower stair).
- Kept round: the ground and water, light (beams, glows, halos, fireflies), the trampoline's mat, the egg cave's rolling stone, thin sticks and threads.
- Done (2026-12-01): the village's paper flowers (`bloomcards.js`: daisy, tulip, sunflower, rose, bell stalk, one drawing per colour; `meadow()` and `flowerBed()` stand them as a card field, so `bloom()` is gone); pebbles as flat chips of card (`pebble()` in props.js); the fountain, well, lanterns, jetty posts, seed mounds, the zipline's post and mat folded (`facet()` in kit.js gives a few-sided cylinder crisp folds); in the rooms the bedroom lamp, the cat's table, ball, candles, bottles and stool, the shop's mirror frame, hooks and bell, the workshop's logs, jars and paint pots, the treehouse's beam and paper lantern, and the cave's glowing and puzzle mushrooms (cards that glow), its groove stones (twenty-sided folded boulders, since they turn as she sets them aside), nest and gold plate.
- Done (2026-12-01): the pines (village, forest, the first island), cut from paper (`pineTree` in flowercards.js). The beach: palms cut from paper (`palmTree` in beach.js, a tap drops the coconut card), an eight-sided lighthouse with a straight-bar rail, voyage rings of eight card segments, six-sided sandcastle towers, bucket, floats and seat, square posts, a stepped sand heap; the diving scene's floats are rounded cards. The meadow: the balloon a faceted lantern of flat gores, the trampoline's pad twelve card cushions, the nest's hay a ragged slab. The forest: the oak's crown a leaf-cloud card behind the treehouse's hut (it turns only a little, or its ends swung through the roof), the beech's crown a card in front of its trunk, the hide-and-seek bushes cards with their berries drawn (`standCard`, cardfield.js), the witch's pumpkins and chimney puffs cards, the fairy rings' toadstools one cardfield; the oak's and beech's trunks, the cabin's and the jetty's logs, the cauldron and the owl's stump six-sided folds (`facet`). The waterfall cave: its boulders two stacked slabs each. Paper trees of another island than hers are glued one piece per drawing (`glueTrees`, `layFarCards`), so the forest's hundred pines seen from the village cost a handful of draws.
- Done (2026-12-01): the candy island's clouds, canes and lollies (cards in its plant piece, `sweetcards.js`), the rainbow's step clouds, six-sided mushrooms, maypole and drums, round card windows and lemon slices; the castle's six-sided side towers, eight-sided tall tower, a twelve-sided carousel, the golden ball folded from eight gores, the hedges' roses cards; in the castle the hall's gold, cake, music box, chandelier and juggling balls, the stair's wall of thirteen flat panels, its basin and torch flames, the treasure room's pillar and cushion. The snow island (`snowcards.js`): firs and the Christmas tree cards (its lights glowing card dots), the snowman a stack of cards, igloos faceted domes, the heap and drifts six-sided mounds, holly and snowdrops one card field, the workshop's snow edge, wreath and smoke cards; the Christmas house's toilet, table, roll, logs and candle six-sided, the bell, hat, flame and garland cards.
- Left round on purpose: the egg cave's rolling stone, light (beams, glows, fireflies), the trampoline's mat, thin sticks and threads, the castle island's low hills (already faceted). The lollipop trees were already slotted discs of card.

## Figures to draw

Each girl and unicorn needs a side, front and back view.

- **Anna and Fenna:** stand, walk, sit, arms up (a tool is hers), carrying overhead, riding, swimming, asleep, climbing. Twenty-seven outfit pieces in five slots for sale (fifteen of them new on 2026-12-20: dresses with dots, daisies and stars; cat, bunny and dragon suits on the unicorn onesie's cut (`ONESIE` in kids.js); a party hat, a woolly hat, cat ears, a witch's hat; a scarf; a teddy and a magic wand; butterfly wings and a cape. The shop's sheet (`shopui.js` `PAGES`) has three picture tabs beside the mirror: clothes, head, and things to hold or wear on neck and back. Prices in props.js `PRICES`, 165 coins for the new batch, not yet confirmed).
- **Unicorns:** the egg (per kind), the baby, the friend she rides (with wings), the mama, the old unicorns.
- **Animals, by island:** dog, chicken and chick, ducks, pig; hedgehog, owl, squirrel; sheep, deer, cricket, otter; crab, gull, turtle and babies; rabbit, parrot, flamingo; peacock, dragon; whale, dolphins, jellyfish.
