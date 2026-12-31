# The village's market garden: plan (2026-12-22) and what was built

The flower garden south of the brook had lost its purpose once nothing was grown there, had the same well as the
meadow's farm, and looked like filler, so close to the start of the game. The area can hold three things: a flower maker, an apple run and a flower seller. The woman by the apple cart gets a purpose in one of them, as just handing her apples is boring. The sleeping gardener moved to the meadow's farm.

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
can" goes with them. **Stays:** shed (now hers: the brown letter, the push mower), hammock (to the quiet east end, its two
big trees with it), fruit trees (moved to the wheel), the loose apples and the dog.

**Not again:** giant flowers with a sleeping bee and water channels are the castle's (`warmebron.js`, `waterworks.js`).

**Build order:** the flower table alone in a small test page first (`physical-toy-design`); then land, hedge, greenhouse
and planting; then the apple run and the woman; then bouquets and window boxes. A look after each.

**Gone again (2026-12-24):** the apple run, its water wheel and the juice press it became. The mud kitchen stands there now: [dorp-mudkitchen-plan.md](dorp-mudkitchen-plan.md).

## Laid out anew (2026-12-23): greenhouse west, flower bed, the lady without her basket

The flower lady has no basket and stands more to the south-east. The greenhouse stands much further west, partly out of the
picture, with the bushes stretched along; beside it the spots for the larger flowers, and where it stood a flower bed. Flowers never jump into a house's boxes just because she comes near with a bouquet. This replaces what stands below about her basket, pails, border and the peeping flowers.

- **Places** (`set-dorp.js`: `GLASS`, `BED`, `PICK`, `LADY`): greenhouse far west; the nine heaps beside it in three loose
  rows (a save knows a heap by its number: keep the order); the lane; the bed of flowers to pick (the old border along the
  hedge moved here); the shed. She stands in front of the bed, right of the lane's end. The hedge runs on to the west shore.
- **She holds an open cone of wrapping paper**, empty at first, and the flowers in it are the bouquet so far. A flower given
  flies into the cone; with three she ties a ribbon. No pails: they looked like the place to get flowers.
- **Second round, the same day** (she thinks only when touched, and holds an empty bouquet at first). A tap on her: she thinks of a flower, then of that flower in a bouquet; never by herself. The tied bouquet floats
  into the girl's fist in 2.6 s; then the thought of the house; five seconds later a new empty cone.
- **Then she thinks of a house** as on the square, first with bare window boxes, then with flowers in them. (With an orange
  pointed roof a fresh pair of eyes took it for the shed beside her.)
- **At the houses nothing goes in by itself.** With a bouquet in the girl's hands the bare boxes near her stir by turns (a
  hop, the leaves reach up). A tap on a house, window or box: she walks up to it and throws the flowers into the boxes one
  after another. Given to a neighbour, they fly to that neighbour's house. They fly wide of the wall and come down into the
  box from above, so nothing of the house covers them, and an old flower goes only when its new one lands. Look with `tests/t-dorp-boxes.mjs`, a strip of
  pictures per house. The postman at his door: she stands beside him. The accordion player sits at his house's corner, not
  before the low window.
- **Third round, the same day.** Handing over: her hands go out first, 0.7 s later it comes, and it stops exactly where she will hold it
  (`gripOf` in `props.js`). At a house: she stops `BACK` steps before the doorstep and throws; the door stays shut. In the boxes: the stems stand inside the wood, behind the leaves. The box under the lady at her
  window is deeper, so its flowers stand before her arms. `tests/t-dorp-boxkinds.mjs` puts every kind of flower in every box.
- **New petal** (Claude): it still comes with each bouquet, but simply lies on the flower table the next time; it no longer
  whirls through the air from her to the greenhouse.

## Reworked (2026-12-22, late): the flower lady and the apple wheel

After playing it: a flower lady who hints that you can give her flowers, makes a bouquet, and then hints that it can
decorate a house nearby. No cart. The crates of apples stand by the water wheel, which fills them, not by the doghouse. A full crate bursts open at a tap and the apples roll everywhere; they go back only by hand through the wheel, never by themselves from the trees. The apples slide neatly along the wood, and the water is wider at the wheel.

- **Gone:** the cart, its heap, the woman catching and fetching apples, trees over the trough, fruit dropping by itself.
- **Juice press** (all of it gone since 2026-12-24, with the trough, wheel, pool, `applerun.js` and its tests; the crates and the loose fruit stayed, now in `fruitcrates.js`) (`applerun.js`, places in `rolling.js` `RUN`; plain working version since the evening of 2026-12-23), from the
  lane westward: two crates, a low trough, the wheel, a funnel with a glass tube, a glass jar with a screw, a tap and a
  glass. It took the place of the apple run (two tilting gutters and one going south, filling the crates), which felt
  random.
  - **What it should be:** mixing all kinds of things together, as the girls do with potions, but no witch's pot; apples and pears going into some sort of machine; calm; not just a small house; reactions from villagers nearby only. Of four drawn machines the glass press was
    chosen, with a tunnel that brings the fruit into the jar from the side and a screw she taps to lower the press.
  - **The crates** stay, as the source of fruit: a finger takes a piece out, a tap bursts one open. Full again while nobody looks. Nothing fills them by the wheel any more.
  - **The wheel** has four plain baskets on two cords, always level. It stands still a moment with one at the trough and the
    one across right over the funnel's lip, a flap folds down
    and the fruit rolls over. A basket already past is missed. With a full funnel the fruit stays in its basket.
  - **The jar** holds three. A gate in the tube shuts while the plate is low or the jar is full; what comes waits in sight.
    The plate waits for what is still falling. A tap is a quarter turn down; a finger drags it down or up. The juice mixes
    the colours of what was squashed. In an empty jar the plate comes up by itself. The tap pours it all into one glass,
    the plate goes up, and a tap on the full glass: she drinks it.
  - **Not made yet:** flowers in the jar, what a drink does to her, villagers nearby who react, the finished look.
  - **Flat paper, no glass** (a see-through jar looked like 3D glass): the press and the drinking glass are cut-outs (`sheet` in `applerun.js`), a few
    sheets a finger apart with the fruit between them; the inside of jar, tube and glass is pale paper, the juice a flat sheet.
- **An apple lies ready on the trough** behind a peg, and a tap makes it glide to the wheel. No signs. The
  next one lies there once nobody is looking, however much fruit lies about. While fruit is carried the trough hops; a tap
  on a crate, the wheel or the press with fruit in her hands: she takes it to the trough.
- **Put down where she stands:** fruit starts to roll at her hands, or where the finger lets go, never at the top.
- **The dog**: he fetches one piece now and then at a trot,
  stays off the press (`S.calm` in `applerun.js`, read by `dog.js`), and sits and watches while fruit is on its way.
- **Fruit size** `RUN.r` 0.115 (0.15 was too big). Loose fruit comes to lie `APART` from the next one.
- **The pool** at the wheel is twice the brook's width (`brookWide` in `set-dorp.js`; `ribbon` takes a width that varies).
- **Flower lady** (`flowerlady.js`), west of the lane just inside the hedge, two pails beside her. Her thought: a bouquet of
  three, those she has in colour, the others white. Two are there from the start, so the first flower makes a bouquet. Then
  she thinks of a house with flowers under its windows, and near a house the bouquet's flowers peep up out of its boxes
  (Claude's idea). A new petal shape comes with each bouquet now, not with a basket of apples.
- **Hiding place:** the crates by the kennel became grandma's rose bush (`seek.js`), so two hiding places are left there.
- **Tests:** `t-dorp-garden.mjs` (`ONLY=flowers|press|crates|put|dog|bouquet`, `LOOK=1` for real pictures), `t-rolling.mjs`
  (the balls without the game), `t-dorp-wheelride.mjs` (one apple and one pear from trough to jar, picture by picture). Toys: `waterrad`,
  `bloemenvrouw`, `fruit`.

## Built first (2026-12-22, the same evening; what stands above has replaced its cart and its run)

- **Files:** `ownflower.js` (a flower as one word, its petals and drawing), `flowertable.js` (the scene, since 2026-12-31: [dorp-flowertable-plan.md](dorp-flowertable-plan.md)), `flowertable.html`
  (the sheet alone, to try), `greenhouse.js`, `flowerplot.js` (heaps, growing, what each petal does), `applerun.js`,
  `market.js` (cart, woman, bouquet, window boxes; now `flowerlady.js`). Tests: `t-dorp-garden.mjs` (`ONLY=flowers|run|fetch|full|bouquet`),
  `t-dorp-gardenwalk.mjs`. Toys: `kas`, `bloementuin`, `waterrad` (the run), `kraam`.
- **Saved** in `gear.tuin`: `spots` (what stands in each heap), `shapes` (petals she has cut beyond the first eight),
  `known`, `boxes` (each house's flowers).
- **Petals:** twelve (`PETALS`, `TRAY` in `ownflower.js`). Eight lie on the table from the start: round, pointed, heart, tulip,
  star, snowflake, paper loop and ray. Zigzag, sail, butterfly wing and cloud come one with each bouquet of the flower lady.
  The eight must differ at one glance as a whole flower, not only as a loose petal: a wide petal of any outline soon looks
  round when six stand in a ring. A flower is kept by its petals' numbers, so a new petal goes at the end of `PETALS`, and
  an old one never moves or changes.
- **The table on a phone:** never more than four petals under each other; from the ninth on there is a third column. The
  hand swells and glows softly while there are three rings, for then the flower is full; it works with one or two as well.
- **Own ideas while building:** a planted flower pulled up with a finger is in her hand again; flowers change places when
  she plants over one; tulip flowers ring a note for their paper, so a row is a tune; butterfly ones fly off their stem
  and come back; any picked flower can be planted; a fruit drops into the trough by itself now and then, so the run is
  seen at work.
- **The hedge's border** keeps three kinds of ordinary flowers, so a bouquet does not need the flower table.
- **Hammock** east of the lane as on the map. The scarecrow on the meadow was left alone.
- **The run's fruit** is `applestack.js` fruit in the state `run`: moved by `applerun.js`, a ball again once it falls off.
  A tree in front of the run hides her from the low camera: keep that lawn open.
