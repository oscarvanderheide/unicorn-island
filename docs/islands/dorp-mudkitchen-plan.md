# The village's mud kitchen and the brook's pool: what is built, and what was turned down

## Built (2026-12-24): throwing things in the brook, and a small mud kitchen

Throwing things in the brook: crates with things to throw in, and animals can be thrown in too and climb out by themselves. The mud kitchen
stays as one thing with several fixed interactions.

- **A tap takes it, the next tap says where to.** Anything out of a crate, off the grass or off the stove, the raccoon and the hen too, stays in
  her hands. A tap on the water throws it in from where she stands (she never walks up to the water for it), a tap on the kitchen puts it on the stove (not an animal), a tap on her puts it down (fruit she
  eats). Taking something else lets the first one go back. A finger still carries or flicks things straight there. The slats of a fruit crate
  drop its front open and all rolls out. A finger through the water pulls it along.
- **How she finds the brook, without a sign:** while she holds something beside the pool the water jumps up here and there, and the free
  plates of the stove glow. And with a girl near who has not thrown anything in yet, the hen walks up to the apple crate, pecks, and an apple
  flies into the water: after three seconds, then every twenty or so, four times at most, never again once a girl has thrown something.
- **In the water** (`game/brookplay.js`, drawings `brookcards.js`): stones sink with rings, the duck squeaks, the ball skims, flowers give off
  their colour and colours mix, fruit bobs. All of it drifts under the footbridge and out to sea; the crates fill again by themselves.
- **Animals** (`brookAnimals`): the raccoon (`raccooncard.js`) and the hen (a tap: she lifts it over her head, where it kicks; or by finger) and the village's dog
  (finger only, its tap stays its own). Each swims to the orchard's bank, to a spot where neither girl nor unicorn stands before it, climbs out, dries itself in its own way (the raccoon wrings out its tail) and walks home.
  Left alone, raccoon and hen potter between a few spots round the kitchen (`potter`; test `tests/t-dorp-potter.mjs`); one that is tapped waits for her.
- **The mud kitchen** (`game/mudkitchen.js`): old planks, at the girls' size. Four parts, each answers a tap by itself, no order: pans ring,
  the spoon whirls the mud, the oven bakes a mud cake (another each time; it can be thrown in and melts), the cupboard opens on a kettle, a pan of mud and a pot of pebbles (no animal in it): a tap and one hops onto the stove. On a plate everything gets hot in its own way (whistles, plops, jumps); things from the crates can be put there by finger too.
- **Nothing goes through its wood:** what is carried or thrown goes in front of the kitchen, over its top, and over the back board
  (`brook.standsInTheWay` in `mudkitchen.js`).
- **Where, and why:** the brook is widened to about 3 at the orchard so that what floats is seen. Kitchen and crates stand loosely along
  the bend of the bank, each a little turned, the kitchen at the west end: at the east end it hid the footbridge. She stands in front of them.
- Test: `tests/t-dorp-throwin.mjs` (`ONLY=tap,colour,held,fruit,raccoon,hen,dog,far,kitchen`).

# Before that


The juice press looked and felt low effort. Wanted: open-ended play, mixing ingredients together, but no witch's pot,
which does not fit the starting island. Of three ideas the mud kitchen was chosen. It took the place of the press, its trough and its funnel.

## Rethink (2026-12-24, drawings)

The large tub looked out of place in the game. The mistake: the tub was made as big as a finger needs, not as big as a thing in that garden is.

![a kitchen of old planks; a muddy spot at the brook](dorp-mudkitchen-rethink.jpg)

- **Rule:** everything the size it would have beside the girls. The finger's room comes from elsewhere: it may circle anywhere over the
  kitchen, and she stirs along with her spoon.
- **Top (Claude's choice):** a play kitchen of old planks, as people build in gardens: bowl, pans on hooks, a pot, an oven that bakes the cake.
- **Bottom:** the mud is the ground, where the brook wets its bank; stamp and stir with a stick; a plank with pots.

### The plank kitchen, and bringing things to it (mockup, 2026-12-24)

The kitchen of old planks has the right look; the open question was how to bring all sorts of things to it, hence a mock-up.

![the mockup: a cake with all of it in](dorp-mudkitchen-mock.jpg)

Playable: `node tests/mudkitchen/build-mock.mjs <out.html>` (`mock.js`; test `tests/t-dorp-mudmock.mjs`). A basket on a hook goes on her arm; what is
tapped goes in it (six at most); a tap on the bowl tips it all in. Without the basket: one thing in her hands. Every thing keeps its drawing,
bleeds its colour, and ends in the cake; the ball does not fit and lies on top. Stirring works anywhere over the kitchen.

**Turned down**: too arranged, and difficult for the girls to understand. A
chain of steps is a recipe, not open play. Proposed instead, and built (above): throwing things in the brook (one action that
answers at once: floating, sinking, flowers colouring the water).

## Built (2026-12-24), turned down the same day: the tub

In the second drawings the water wheel had no purpose any more. So the wheel and its pool are gone,
and the bucket is dipped in the brook. `game/mudtub.js` (tub, mud, heap, bucket, bench), `game/fruitcrates.js` (the two crates),
test `tests/t-dorp-mudtub.mjs`. Tub and test were removed later that day; they are in the history.

- **Stirring** is the only thing a finger does on the mud. More water: thinner, it swirls on after the finger and closes again. More
  earth: stiff, the furrow stays. The colours really run through each other (`mudFlow`), and slowly become one.
- **In it goes** by finger, let go over the tub, or by a tap (a tap throws it in by itself): earth, water, the finds on the bench, fruit
  from the crates or off the grass. What she holds, fruit or a flower, goes in with a tap on the tub.
- **In the mud** apples, pears and stones sink a good way, leaves and flowers float. Fruit bleeds red or yellow; a flower falls apart
  into its petals. A tap on a thing: out it jumps. A tap on bare mud: a poke.
- **Where:** one patch of trodden earth between the orchard and the lane: heap, tub, bucket at the water, bench along the brook, and the
  two crates (bigger, eight each) in front of the bench, not hidden behind it as in the drawing. When she stirs from the front she walks round
  to the far side meanwhile, so she never stands before the mud. The dog sits and watches (`S.calm`).
- Too full: it runs over the edge. Nothing is kept between visits, and nothing is right or finished.
- **Not built yet:** the basin and the cakes, and who gets one. That waits until the stirring has been tried.

## Second round (2026-12-23), after the first drawings

No zoomed-in views and no separate game room: it all happens in the ordinary view of the island, with crates of fruit, and the
kitchen is larger. **This replaces every closer camera, the
table and the big bowl on it below.** Agreed, without the wheel.

![mixing, in the island view](dorp-mudkitchen-island1.jpg)
![a cake turned out, the same view](dorp-mudkitchen-island2.jpg)

- **The camera never moves closer.** All of it happens in the area's ordinary shot, and she can walk off at any moment.
- **A big old tub on the ground** instead of a bowl on a table: a quarter of the screen wide (about 178 points at 750), so a finger
  stirs in it right there. The girls stand at its far side.
- **Round it:** two big open crates of apples and pears, the heap of earth, the bucket, a low bench with loose finds.
- **Cakes:** the tub is too big to tip, so a small basin from the bench is dipped in it and turned over on the bench. The mud in
  the tub stays as they made it.
- How the mud behaves, bleeds and holds things, and who gets a cake, stays as below. Reactions must read at this size: whole-body ones.

## First round (its close views are off)

![in its spot](dorp-mudkitchen-place.jpg)
![close by, while she mixes](dorp-mudkitchen-mix.jpg)
![the moments](dorp-mudkitchen-moments.jpg)
![three bowls and what comes out](dorp-mudkitchen-bowls.jpg)
![who gets it](dorp-mudkitchen-eaters.jpg)

- **Place and keeper:** a play kitchen of old planks on the brook's south bank, where the press stands; the sisters' own.
  **Their round:** earth from the heap, water from the bucket, fruit from the crates, flowers and leaves from the garden,
  into the bowl, out on the table, to somebody.
- **Groups:** the table is the anchor. On it one enamel bowl, under it the two crates (they move here), a heap of earth with a
  trowel on one side, the bucket on the other under the wheel's baskets, all on one patch of trodden earth.
- **Left open, for:** the lawn towards the lane, where the trough stood: the dog, and carrying a cake away.
- **The wheel** stays in the drawings: each basket drops a splash in the bucket. The kitchen works without it.

## How it plays

- **A tap on the bowl:** the girls stand behind the table, facing us, and the camera glides in until the bowl is half as wide
  as the screen. In the ordinary shot the bowl is too small to stir. It is the same place, no sheet opens over it, and there are no
  buttons or rows of choices: what lies on the table is what there is. A tap beside the table: back out.
- **One finger action: stir.** What it does depends on what is in the bowl. Soup swirls on after the finger and closes
  again; dough keeps the furrow, and holds the spot where she stopped. Pressing on a fruit squashes it.
- **Two things decide the mud:** earth and water, by the scoop, as much as she likes, back and forth: too runny, more
  earth; too stiff, more water. Nothing is ever wrong or finished.
- **How things get in:** a finger drags them from the table over the bowl and lets go. Earth: drag the trowel, one scoop; water: drag
  from the bucket, a ladle comes along full. The table holds a few loose things from round about, others each time she comes, plus
  what she carried here; the crates stay below. A finger can also pull a thing back out, dripping.
- **Her sister** comes to stand at the table too while they mix (Claude's idea; usually only one girl is out).
- **Everything goes in,** also whatever she carries here from elsewhere. Heavy things plop and sink, light ones stay on top until
  stirred under. Fruit, petals and grass bleed: first a blot, then streaks, then one new colour. When she stops, it stays so.
- **Out:** drag the bowl over by its rim, lift it. What sank is on top. Stiff mud stands, soft mud sags, soup runs over the table.
- **Then:** leave it, or carry it to somebody. At the table itself, while the camera is still close: the dog, once it is her
  friend, eats it, gets a mud beard and shakes itself; a bird (new here) takes what sticks out on top. Everybody else stands further off
  and answers when a cake is carried to them, with the whole body, because the ordinary shot is far: the flower lady (by her
  bed, south of the hedge) pretends to eat and it goes behind her back into the bed; grandma nibbles politely. The drawing of
  who gets it is enlarged, and the wheel does not stand behind the flower lady.
- **A second use nobody asks for:** splashing in the soup, burying a thing and finding it again, drawing in stiff mud.
- **Works without the unicorn.**

## Before decorating anything

The feel of the mud cannot be judged from drawings. First a page of its own, as `flowertable.html` was: the bowl, earth, water,
an apple and petals, to stir with a finger. Only when that is fun does it go on the island.

The drawings come from one rule (`tests/mudkitchen/mud.js`: how wet, which colours, how far stirred, what is in it), with
the game's own figures and things over a shot of the real spot. `node cdp.mjs tests/t-dorp-mudsheet.mjs` makes them again.
The bowl, table, bucket, earth, leaves, grass, pebble and snail are new drawings.
