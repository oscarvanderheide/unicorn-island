# The village's market garden: plan (2026-12-22, proposed by Claude; Oscar: "yeah build") and what was built

Oscar, 2026-12-22, about the flower garden south of the brook: "feels stupid now that its no longer about vegetable
growing. not nice that we have the same well as in the farm area on meadow ... low effort filler shit which is not nice
for something so close to the start of the game". Of three directions (flower maker, apple run, flower seller): "i think
the area could fit all three". Also: "the character next to the apple cart also needs a rethink ... just handing her
apples feels ... boring. she can serve some purpose in these ideas"; the sleeping gardener "is probably better off in the
farm area in meadow" (done the same day).

![the plan](dorp-market-garden.jpg)

**Place and keeper:** a market garden, kept by the woman of the cart. **Her round:** catches the apples at the run's end
→ sells them → cuts petals in the greenhouse → wraps flowers for the neighbours.

**What each part makes, the next one uses, and each is play by itself** (nothing waits, nothing is locked):

1. **Greenhouse and flower garden**, south, behind a low clipped hedge with one opening. The flower table: petal shape,
   layers, spin, a heart, pinned. The flower goes into the ground where she chooses and stays (saved). Its shape decides
   how it plays: pointed whirls, bells ring, round ones bounce. The woman's own odd flowers stand there from the start.
2. **Apple run**, north-west. Shaken apples go in the water wheel's buckets, down tilting gutters, to the cart.
3. **The cart**, by the lane between the two: apples on one side, flower buckets on the other. The bouquet she wraps goes
   to a neighbour, whose window boxes then fill with those very flowers. No thought of who wants what: any house will do.

**The woman** (`plukster`): at the run's end with her basket. A good catch, and a run after an apple that jumps the gutter. Basket
full: she empties it into the cart and cuts a new petal shape for the flower table (no count shown; the basket fills to
be seen). A flower in the girl's hands: she wraps it, up to three in one paper.

**Goes:** well, can, seed bed, picket fence, back clumps, sandy yard, the fence-corner pinwheel. The fountain's "fill the
can" goes with them. **Stays:** shed (now hers: the brown letter, the sprinkler), hammock (to the quiet east end, its two
big trees with it), fruit trees (moved to the wheel), the loose apples and the dog.

**Not again:** giant flowers with a sleeping bee and water channels are the castle's (`warmebron.js`, `waterworks.js`).

**Build order:** the flower table alone in a small test page first (`physical-toy-design`); then land, hedge, greenhouse
and planting; then the apple run and the woman; then bouquets and window boxes. Oscar looks after each.

## Built (2026-12-22, the same evening; awaiting Oscar's look)

- **Files:** `ownflower.js` (a flower as one word, its petals and drawing), `flowertable.js` (the sheet), `flowertable.html`
  (the sheet alone, to try), `greenhouse.js`, `flowerplot.js` (heaps, growing, what each petal does), `applerun.js`,
  `market.js` (cart, woman, bouquet, window boxes). Tests: `t-dorp-garden.mjs` (`ONLY=flowers|run|fetch|full|bouquet`),
  `t-dorp-gardenwalk.mjs`. Toys: `kas`, `bloementuin`, `waterrad` (the run), `kraam`.
- **Saved** in `gear.tuin`: `spots` (what stands in each heap), `shapes` (petals she has cut beyond the first four),
  `known`, `boxes` (each house's flowers).
- **Petals:** nine. Round, pointed, heart and tulip from the start; zigzag, sail, ray, butterfly wing and cloud are cut
  by the woman, one for each full basket (five fruits).
- **Own ideas while building:** a planted flower pulled up with a finger is in her hand again; flowers change places when
  she plants over one; tulip flowers ring a note for their paper, so a row is a tune; butterfly ones fly off their stem
  and come back; any picked flower can be planted; a fruit drops into the trough by itself now and then, so the run is
  seen at work.
- **The hedge's border** keeps three kinds of ordinary flowers, so a bouquet does not need the flower table.
- **Hammock** east of the lane as on the map. The scarecrow on the meadow was left alone (Oscar: "the scarecrow position
  isnt nice though. but keep it for now i will go over meadow later").
- **The run's fruit** is `applestack.js` fruit in the state `run`: moved by `applerun.js`, a ball again once it falls off.
  A tree in front of the run hides her from the low camera: keep that lawn open.
