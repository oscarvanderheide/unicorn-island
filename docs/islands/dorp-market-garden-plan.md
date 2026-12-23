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

## Laid out anew (2026-12-23): greenhouse west, flower bed, the lady without her basket

Oscar: "the flower lady should not have the basket. she should stand more to the southeast, right of where our girl is. the
glass building should go much more west, partly outside of the screenshot (and the bushes may need to be extended west too
i guess). then next to it we have the spots for the larger flowers we can create. where the glass building was we can have
flower bed. right now flower lady is very confusing. and when getting close to a house with bouquet it suddenly puts flowers
there very confusing". This replaces what stands below about her basket, pails, border and the peeping flowers.

- **Places** (`set-dorp.js`: `GLASS`, `BED`, `PICK`, `LADY`): greenhouse far west; the nine heaps beside it in three loose
  rows (a save knows a heap by its number: keep the order); the lane; the bed of flowers to pick (the old border along the
  hedge moved here); the shed. She stands in front of the bed, right of the lane's end. The hedge runs on to the west shore.
- **She holds an open cone of wrapping paper**, empty at first, and the flowers in it are the bouquet so far. A flower given
  flies into the cone; with three she ties a ribbon. No pails: they looked like the place to get flowers.
- **Second round, the same day** (Oscar: "flower lady should only show the thinking bubble when interacting with her.
  initially she should hold empty bouquet ... it should maybe just slowly float to our hands ... then after like 5 seconds
  or so she should get new empty bouquet. when she hands us the bouquet, then she should show the thinking bubble with house
  yes"). A tap on her: she thinks of a flower, then of that flower in a bouquet; never by herself. The tied bouquet floats
  into the girl's fist in 2.6 s; then the thought of the house; five seconds later a new empty cone.
- **Then she thinks of a house** as on the square, first with bare window boxes, then with flowers in them. (With an orange
  pointed roof a fresh pair of eyes took it for the shed beside her.)
- **At the houses nothing goes in by itself.** With a bouquet in the girl's hands the bare boxes near her stir by turns (a
  hop, the leaves reach up). A tap on a house, window or box: she walks up to it and throws the flowers into the boxes one
  after another. Given to a neighbour, they fly to that neighbour's house. They fly wide of the wall and come down into the
  box from above, so nothing of the house covers them, and an old flower goes only when its new one lands ("no weird
  flickering or flowers dissapearing (partly) behind (parts of) house"). Look with `tests/t-dorp-boxes.mjs`, a strip of
  pictures per house. The postman at his door: she stands beside him. The accordion player sits at his house's corner, not
  before the low window.
- **Third round, the same day.** Handing over: "girl should stick out her hands and then it should float into her hands. now it
  floats a bit too far": her hands go out first, 0.7 s later it comes, and it stops exactly where she will hold it
  (`gripOf` in `props.js`). At a house: "we now move like very very close to it. just make us throw the flowers from a little
  more distance": she stops `BACK` steps before the doorstep and throws; the door stays shut. In the boxes: "sometimes part of
  the flower is shown in front of it": the stems stand inside the wood, behind the leaves. The box under the lady at her
  window is deeper, so its flowers stand before her arms. `tests/t-dorp-boxkinds.mjs` puts every kind of flower in every box.
- **New petal** (Claude): it still comes with each bouquet, but simply lies on the flower table the next time; it no longer
  whirls through the air from her to the greenhouse.

## Reworked (2026-12-22, late): the flower lady and the apple wheel

Oscar, after playing it: "I think there should be a flower lady. So who will sort of hint at you giving her flowers, and
then she will make a bouquet. And then, a sort of hint that we can decorate a house with it would be nice ... near the
flower or the flower area maybe. The cart, you know what? Get rid of the cart. We also have the crates with apples. And
right now it's near the doghouse, but it serves no purpose there ... the water wheel could be used to fill the crates. Once
they're full, ... when you click on it, that by accident they open up or something and the apples are all everywhere. And
then we should be able to put the apples back into the crates, not directly, but by using the water wheel. So it should not
fill automatically from the apples in the trees, but by us manually putting apples in there ... it's buggy sometimes when
the apples ... slide down on the wooden structure. Make sure it looks tight ... the water could be made a bit wider, at
least where the water wheel is".

- **Gone:** the cart, its heap, the woman catching and fetching apples, trees over the trough, fruit dropping by itself.
- **Apple run** (`applerun.js`, places in `rolling.js` `RUN`), from the lane westward: a low trough, the wheel, two
  gutters on a post, a third gutter going south, two crates on the lawn. The trough, baskets and two gutters stand in one
  upright plane and the fruit is real balls in it (`rolling.js`, tried without the game by `t-rolling.mjs`); each crate has
  a small plane of its own. In between, fruit is led along the wood by the code: over a basket's flap, down the south gutter.
  - **Pears** (Oscar, 2026-12-23): one crate of apples, one of pears. No signs and no arrows on anything. An apple lies ready
    on the trough and glides off at a tap; the next one is laid while nobody looks. A crate opens at any tap, however full.
  - **The wheel** (Oscar, 2026-12-23: "is if the strings/ropes are upside down", "the gutters should have opening on the
    waterside. then the apples can roll off into basket and also roll out of basket again"): baskets hang level on two
    cords, always. The wheel stands still a moment when fruit is to get in or out, a flap folds down and the fruit rolls
    across. A basket already past is missed; the fruit waits for the next.
  - **South gutter** (his idea: "another guther that is oriented north-south and then the fruit falls in the crate which is
    further south"): it swings by itself to the crate of the fruit on it. Drag or tap swings it by hand, for six seconds.
  - **Put down where she stands:** fruit starts to roll at her hands, or where the finger lets go, never at the top.
  - **The dog** ("i like the dog playing with the apples. but its a bit too wild"): he fetches one piece now and then at a
    trot, stays off the run (`S.calm` in `applerun.js`, read by `dog.js`), and sits and watches while fruit is on its way.
  - Tests: `t-dorp-garden.mjs` (`ONLY=crates|put|tilt|sort|dog`), `t-dorp-wheelride.mjs` (one apple and one pear all the way,
    picture by picture).
- **Crates:** five fill one (a coin); a tap opens it, however much is in it (Oscar: "we should be able to open the apple crate always"). Since 2026-12-23 one holds apples and one pears (Oscar: "one crate of
  apples and one of pears would be nice"). The pears also come from the orchard's pear trees.
- **Clear that fruit goes on the trough** (2026-12-23, Oscar: "its not clear for my kids they can put the apple on this
  thing"). Signs with the fruit's picture were tried and refused the same day ("instead of the signs. put on apple on the
  right gutter. and when we click it it glides to the wheel"). An apple lies ready there behind a peg; a tap and it goes the
  whole way, as the fifth of the apple crate. The next one lies there once nobody is looking. While fruit is carried the
  trough hops. A tap on a crate or the wheel with fruit in her hands: she takes it to the trough.
- **Fruit size** `RUN.r` 0.115 (was 0.15, "too big"); crates lower, so that one sees what is in them. In a bucket the fruit
  is seen whole: a low lip, no wood in front, and it is lifted only once the bucket is clear of the trough's end.
- **Sorting** (Claude's idea): the lower gutter tips by itself to the crate of the fruit that comes next, and a gate on the
  upper one keeps the other kind back until it is empty. A gutter she has touched stays hers for six seconds, so mixing
  stays possible.
- **Under a finger** (Claude's idea): loose fruit can be dragged to the trough, besides carried there one by one. Held over
  the trough it stays above the wood and under the finger; loose fruit comes to lie `APART` from the next one.
- **Upper gutter tilted back** holds a row; the lower one chooses the crate.
- **The pool** at the wheel is twice the brook's width (`brookWide` in `set-dorp.js`; `ribbon` takes a width that varies).
- **Flower lady** (`flowerlady.js`), west of the lane just inside the hedge, two pails beside her. Her thought: a bouquet of
  three, those she has in colour, the others white. Two are there from the start, so the first flower makes a bouquet. Then
  she thinks of a house with flowers under its windows, and near a house the bouquet's flowers peep up out of its boxes
  (Claude's idea). A new petal shape comes with each bouquet now, not with a basket of apples.
- **Hiding place:** the crates by the kennel became grandma's rose bush (`seek.js`), so two hiding places are left there.
- **Tests:** `t-dorp-garden.mjs` (`ONLY=flowers|crates|tilt|bouquet`, `LOOK=1` for real pictures). Toys: `waterrad`,
  `bloemenvrouw`, `fruit`.

## Built first (2026-12-22, the same evening; what stands above has replaced its cart and its run)

- **Files:** `ownflower.js` (a flower as one word, its petals and drawing), `flowertable.js` (the sheet), `flowertable.html`
  (the sheet alone, to try), `greenhouse.js`, `flowerplot.js` (heaps, growing, what each petal does), `applerun.js`,
  `market.js` (cart, woman, bouquet, window boxes; now `flowerlady.js`). Tests: `t-dorp-garden.mjs` (`ONLY=flowers|run|fetch|full|bouquet`),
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
