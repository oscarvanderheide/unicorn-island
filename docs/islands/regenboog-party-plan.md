# The candy island as a surprise party to welcome them: the plan to build from

**Status: agreed, and being built.** The party welcomes the girls and the unicorn: no birthday, no candle to blow out, no "Lang zal
ze leven". It is risky to build, so build it in small steps and check each with care. Step 1 (two tries) is done.

Why: the old island had many fun things but was a bit of a mess and not memorable. The new one should feel like a magical
Disneyland. Old things may be used again but need not be. No slide down from the cake: the water slide on the meadow's mountain is
much more impressive. This file goes before `regenboog.md`, `regenboog-town-plan.md` and the handoff wherever they differ.

The same plan in plain words: <https://claude.ai/artifact/FYi8kUpEr5aPhb6tgMY1Qd>. Pictures: `regenboog-party/*.jpg`,
drawn by `tests/islands/regenboog-party.html?pic=<name>` with the game's own figures. They show ideas and mood, not the game's camera.

Load `island-design`, `placing-things`, `physical-toy-design`, `puzzle-design` and `adventure-progression` with it.

## The idea

**Nobody has ever visited this island: it lay under the sea until just now. The islanders are secretly preparing a party for their
very first guests, the two girls and the baby unicorn, and the guests are far too early.** The girls see that there will be a party
and help with it. Nobody tells them for whom. At the high point it turns out to be for them. The clue that has been there all along:
three small hats on the table, one with a hole for a horn.

Every thing on the island is for the party, or it goes. It begins quiet and nearly empty, she meets the others one at a time, and
sees them all together once. The present is the star itself: the eruption threw it into the bear's lap, and he hides it, badly.

Three things to keep right in every step:

1. **One thing to look at** in each picture, and one colour of its own for each place (below).
2. **The bear is the one you remember.** He is huge, he hides badly, and he turns up in every place.
3. **Hiding is standing still.** Someone who hides stands behind a thing much too small for them. When she looks
   or walks their way they freeze (eyes to the side, breath held); when she walks on, they peek out behind her back. Nobody steps
   away or is pushed.

![the party](regenboog-party/party.jpg)

## The lie of the land

![the map](regenboog-party/map.jpg)

In the set's own measure, as in `set-regenboog.js` (world = set + (155.05, 53.53)). These are first numbers: put them on the map
(`t-paper-map.mjs`) before anything is built.

| Place | Where | Its colour | The one thing to look at | What goes from there now |
| --- | --- | --- | --- | --- |
| The bay | south of the biscuit wall (z about 28.5), unchanged | sand and mint | the rainbow, then the doors | nothing |
| The square | middle (-6, 14), radius about 8.5 | cream biscuit | the flat cake with the star | the woods way; the two houses move to its back edge |
| The sweet works | a room; its front on the square's back edge, (-6, 1) | caramel | the wall of chutes | the cake's garden |
| The cloud wood | middle (-23, 8), one step up (about 1.2) | pale pink and white | the highest cloud, with the lamb | the west bend and the games terrace |
| The paper works | middle (13, 10) | lemon and mint | the wrapping machine | the east bend, market and rides |

The north shore comes in from about z -18 to about -10: the cake's garden is no longer needed. The bay, the jetty and the rainbow
do not move, so the voyage, the landing and the parrot stay as they are.

**Cameras.** One still picture per place, gliding from one to the next, as now (`shots`). None turns with every step she takes
(the hill that turned as she walked round it did not feel nice).

- `plein`: wider than today, about 15 across, low, with the flat cake a little right of the middle and the table left of it. The
  bear's hiding place must be inside it.
- The cloud wood: wide, looking a little up. Going up on balloons the picture follows her, at the same distance.
- The paper works: from a little higher, so that the paper on the ground reads (today's `palet` has the right tilt).
- The sweet works: seen from the front, cut open, as today's room in the cake.
- No zoom for a toy or a character. The camera only does something of its own in the films: the bear's secret, up, the star,
  the train.

## The story, beat by beat

`gear.star` keeps its stages (`sent`, `seen`, `cake`, `worn`, `home`). New, one mark each: `gear.party` = `{ secret, sweets,
balloons, present }` and `gear.partyDone`. What she made is kept too, so it can come back on the cake: the three sweets, the
paper, what she wrapped. A new dream clears all of it, as it clears the star.

1. **The bay.** Boat, rings, eruption, the landing on the rainbow, the parrot, the three cubs: as now. Each cub is busy with the
   party: one tangled in bunting, one with four hats over its eyes, one asleep on a balloon that sinks and rises as it breathes.
   When the third is home the bear family hides hats and bunting behind their backs and smiles as if nothing is going on. The doors
   open.
2. **The square, half ready.** Bunting up on one side only, a ladder, the party table with three empty places and three small hats, one
   with a hole for a horn. In the middle a low round stage: the cake folded flat, its top a plain party floor she can walk on. A tap
   on it does nothing special. No star and no cake in sight. The gummy bear quickly hides something behind his back that glows: the
   star, which the eruption threw to him. That is why he hides.
3. **His clue.** A tap on him, or walking up to him: he thinks, one cloud at a time, of a sweet, a balloon, a sheet of wrapping paper.
4. **The three places, in any order.** What is made in each walks or floats to the table by itself. The empty places are the only
   list there is. Nobody counts. A place that is not built yet has its thing on the table already.
5. **He wraps.** When the paper is there he turns his back and rustles, and light shines out between his arms.
6. **The hats.** With the third thing on the table it turns evening. She may play on as long as she likes; walking up to him or a tap
   on him begins it. He puts the hats on their heads, the one with the hole over the horn. Now they know.
7. **The red button.** All three stand on the stage. He takes out a small device with one big red button and holds it out: she presses
   it. Only when nobody has touched it for about eight seconds does he press it himself, so that the story cannot get stuck.
8. **Click.** Every light goes out. One quiet moment. Then the cake erupts under their feet, all four tiers, fast, and the light, the
   guests, the drums and the confetti with it.
9. **The party train**, all three aboard, the baby in the last carriage (`train.jpg`). About 28 s down: once round the cake, under the
   chocolate fall, low through the cloud wood, into the wrapping machine and out with a bow on, round the square. Everybody she met
   waves from where they live. A finger on the picture and she throws her arms up.
10. **The present.** At the foot the bear gives it to the baby: star-shaped, in the paper from the paper works, glowing through. She
    opens it. It is the star, and it goes on its ribbon round her neck (`worn`).
11. **Mama**, faint, in the stars. The baby wants to bring her the star: she flaps as hard as she can, comes a hoof's height off the
    ground, lands on her own four feet and looks up with drooping ears. No leap from the cake, no fall, no bowl.
12. **Who can help.** She thinks of the helicopter; then the feather and the witch, as the second film has it. It begins with the baby
    standing on the square.
13. **After** that it is morning.
14. **After.** The cake stays tall and lit and can be seen from the beach and from the air. Lamps on, bunting whole, nobody hides,
    the lemonade stand is open, the maypole stands on the square with a ribbon for each sister. The train is a ride: from the
    square it climbs slowly round the cake and does it all again.

## The toys

### The flat cake

Four rings of folded card, one in the other, like a paper lantern. Each layer's height goes from about 0.05 to full with an
overshoot; the sides show their folds while they are low. Flat it is a stage, and it erupts once, when the red button is pressed. Its top must be able to carry her: she, her sister and
the baby ride on its height.

### The sweet works

![the sweet works](regenboog-party/works.jpg)

**What it is now becoming:** a room of the game (`set-snoepwerk.js`, drawn in `worksroom.js`): the bakery cut open like a doll's house,
four storeys and the shop below, where she and the baby walk about. The picture follows the ball. Rules for everything in it:
one thing is one silhouette with one cream edge; what moves hangs on a pin that is seen; nothing hangs in the air, and one thing hands
the ball to the next; a bear works at every machine and looks at the ball, and none of them is needed for it to get down. The ball's
measures are in `sweetball.js` and do not change: the building is drawn round them. The storey with the chocolate and the oven comes first;
until all are done the bakery's door still opens the old wall (`sweetworks.js`). Test: `tests/t-paper-snoepwerk.mjs`.

A wall seen from the front. A ball of dough rolls down through what she leads it past. Real rolling, slow enough to follow.

- She moves the **chutes** with a finger, each one a tilt left or right, and sees at once where the ball will go.
- **Colour taps** (hold: more colour; two colours mix, `mixPaint` in `wonders.js`), **rolling pins** (longer each time),
  **bellows** (each push rounder and lighter; very light and it rises a step back up), **chocolate fall** (longer under it, more
  of it is covered), **sprinkle drum** (sticks only to what is wet from chocolate or colour; else it bounces off and lies there),
  **oven** (brown, with a crust; too long is only darker, never spoilt).
- A sweet is five numbers: colour, length, air, chocolate, sprinkles, and baked or not. The drawing is made from them, so every sweet looks like what
  was done to it. Three finger-sized parts to touch at one time, at least 0.9 cm on his phone. If they do not fit, the wall is
  two pictures high and the camera follows the ball down.
- It lands on a plate. Drag it to somebody, or eat it herself. A new ball is always waiting. Nothing is wasted.

**What eating does** (`eaters.jpg`), the same rule for everybody, two effects together when the sweet has both:

| In the sweet | What happens | How long |
| --- | --- | --- |
| Colour | hair, mane or fur takes the colour (the bear all over, as now) | until the next sweet |
| Air | floats, higher with more air, feet dangling | sinks after about 10 s |
| Length | neck, tail or arms go long for a moment and spring back | about 6 s |
| Chocolate | a chocolate beard, licked off | about 8 s |
| Sprinkles | a sneeze of sprinkles that stay on the floor and scatter when walked through | once |
| Baked | crunches so loudly that everyone looks round | once |

For the table: any three. What came all the way down hops out of the bakery after her and onto the stand; the newest takes the oldest's
plate. The last thing each of them ate goes on working outside for the times above (`sweetmood.js`); the sprinkles' sneeze stays inside.

### The cloud wood

![the cloud wood](regenboog-party/balloons.jpg)

- Balloons grow on candyfloss trees. Hold: it swells. Let go: ready. Too long: it bursts into confetti, and a new bud is there.
- She takes one in her hand, up to nine; her sister and the baby can hold some too. Drag one onto an animal and it is tied on.
- Lift against weight: snail 1, lamb 2, baby 3, her 6, alpaca 7, bear about 20 (he only gets onto his toes, then one foot, then up).
  More than the weight is higher, not faster. A tap on a balloon in the air lets it go. She never falls: she sinks.
- **The one puzzle:** the lamb on the highest cloud. With six she hangs just off the ground, with nine she reaches it, and the
  lamb hops on. But then they are heavier, and lighter by the lamb's own bunch: let go, balance, land. Clouds on the way are
  places to rest. If it stands still for long, the lamb on its cloud drops one balloon more towards her.
- Up here the baby kicks her legs and will not come down (her wish to fly begins here; her mama's wings do the rest). No thought cloud needed: the picture says it.
- She cannot float off the wood: towards its edge the balloons bring her down by themselves, and she walks on with them. This keeps the
  castle shut.
- Built roughly (`game/cloudwood.js`, the numbers in `lift.js`; test `tests/t-paper-cloudwood.mjs`) on the open ground of the west bend, the
  terrace still behind it. Known fault: from the wood to the west bend by taps alone takes too many (`t-paper-candyexits.mjs`). Down on the ground the lamb's three balloons fly to the party table by themselves. Not there yet: resting on the
  lower clouds, balloons for her sister, the lambs and the alpacas, the baby who will not come down, and the wood's own land.

### The paper works

![the paper works](regenboog-party/wrap.jpg)

- **The paper:** today's sheet and paints (`paint` in `wonders.js`). New: everybody leaves their own print (hooves, paws, the
  snail's line, the ball's band), and pulling the roll's end gives a clean sheet. The last sheet is the machine's paper.
- **The machine:** a table of folded card with a crank she turns. Whatever she leads or carries onto the belt goes in and comes
  out wrapped in that paper, in its own outline, with a bow. An animal walks on in it. A tap: it bursts open.
- Made as one drawing over the figure's own cut-out (its outline filled with the paper, folds and a bow), so it works for every
  figure without a drawing for each.
- **For the table:** the monkey is wrapped up, one end of ribbon sticking out. Pull it with a finger, he spins free. Then she
  wraps one thing for the table, for a guest she does not know yet. That thing is kept (`gear.party.present`) and is in the present at the party.

## Where everything goes

| Now | Then |
| --- | --- |
| Rainbow, parrot, drums, cubs, biscuit doors | stay |
| Honey bear, family, bakery | on the square; its front is the way into the sweet works |
| Gummy bear and his bowl | the big character, all over the island (`gummy.js`: colours and drawing stay, the pond goes) |
| `lemonade.js` | stays, opens at the party |
| `sugar.js`: alpacas, trough, sacks | the cloud wood; the sacks go to the sweet works |
| Floss seller, both lambs, one snail | the cloud wood |
| Paint | the paper works |
| Monkey | the wrapping machine |
| `chocfountain.js` | the fall in the sweet works |
| Hopscotch, scooter, sugar birds, flamingos, birdwatcher | the square's edge, a group each |
| Maypole | the square, from the party on, both sisters can join |
| Slide, stair, `cake-lift.js`, `set-taart.js` | go |
| `games.js` memory and xylophone, stamps, seesaw, gumball machine and bath, mushrooms, jellies, glitter heap, rabbit, rainbow tree, big cupcake | go from here; a thing goes only when the place that replaces it is there. Ask before moving one to another island |

What hangs on them, outside the set: the hiding places and `WATCH.regenboog` in `paper.js`, the hiding places in `seek.js`, the puddles in
`rain.js`, the story book's points in `paper.js` (`start`, `square`, `door`, `slide`, `drums`), the rainbow fruit (`likes.js`, `giant.js` and
others eat it: another tree must give it, or it leaves the game), `t-paper-candy*`, `t-paper-loststar`, `t-paper-macarons`, `t-paper-mama`,
`t-paper-cake*`. Look up the rainbow fruit first. The big
cupcake is what her sister hides behind in hide-and-seek (`seek.js`): that game needs another prop here.

## In what order

Each step can be played, and the story can be finished after each one.

1. **Two tries, in a page of their own, without decoration:** the folding cake (does it look like paper when it opens?) and the
   chutes (can a finger do it on a phone?). Both are built, in `tests/islands/tries/` (`cake.html`, `sweets.html`; `build.mjs <outdir>` makes the page to play:
   https://claude.ai/artifact/F2V6LcHNdeHtHDvvbjTiSQ). `lanterncake.js` (`cake.pose(ks, lean)`) is meant to move into the game.
   Learned: taps while the cake folds down must do nothing, or a tapping child keeps it popping up; the star leans with the
   top tier. Not checked: a real phone, the sounds. The cake is good as it is. The
   wall was fun but slow, and a ball blown up to a star was too large for the gaps. So: everything rolls 1.7 times as fast (`TEMPO`), and
   every gap is wider than the largest sweet (a full star, 37 across). When adding a machine, let a full star and a long sweet
   go down all 16 ways the planks can lie.
2. **The square:** flat cake, joke, bear, table. The places not yet built have their things on the table already.
   Built (`game/foldcake.js`, `partytable.js`; test `tests/t-paper-square.mjs`), not yet on the test address. The old
   cake, its slide, the bubble lift, the bear's sweets and the room in the cake are gone with it, so the star film
   (`mamafly.js`) already plays on the folding cake, or the story could not be finished. The way up and down is a plain
   stand-in for step 3: a second tap on the bear, he lifts all three on, a layer opens at a time; after the film the cake
   folds up under the girls. Left for step 3: his secret thought, the surprise and the light that go with it. The garden, its
   stair and the rainbow tree stay: rainbow fruit is asked for on other islands.
3. **The high point.** The beats above go before this table. The star in the icing, its pull, the leap, the fall and the bowl go; the
   unfolding, the surprise, the hats, the train and the second film stay. What was built first: up, star, dark, surprise, fall. Until the train is there, the cake folds up under them to bring them down.
   The beats and their shots (cake front = the camera looks north, as the square's own does; seconds count from the pop):

   | When | What happens | The shot | Who stands where, and how they get there |
   | --- | --- | --- | --- |
   | the lift | evening falls; the lamps on the cake, the bunting and the houses go on; a layer at a time up | as it is now | as it is now |
   | hers | the star is pulled out of the icing, three pulls, threads of icing; a tap is a tug too; after 8 s her sister tugs once and waits | cake front, close on the top | she walks to the star's left, her sister to its right, the baby in front on the right |
   | 0 | pop: the star over her head | the same, then it glides out until the whole cake and both houses are in it | they stay |
   | 2.4 | the lamps go out: houses, bunting, then the layers from the bottom up; two seconds of dark | wide, cake front | they stay |
   | 7 | mama in stars, she opens her wings; the baby thinks of her with the star in its place | a cut in the dark: low behind them, out to the castle | side by side, their backs to us |
   | 23 | the star round the baby's neck | a cut in the dark: cake front, close | the baby left, then she, then her sister |
   | 25 | the star lights up; its light runs down the layers, over the bunting, into the houses | glides out to wide | they stay |
   | 29 | surprise: everybody jumps out from behind the houses and the cake; drums, confetti | wide, still | the guests to the right of the cake and by the table; the gummy bear came over to the left in the dark |
   | 33 | three hats come down on ribbons, the one with the hole over the horn | glides to the top, close | they look up, then at each other |
   | 38 | the baby stretches, looks for wings, leaps, hangs, falls | as in `mamafly.js` | off to the left |
   | 49 | against the gummy bear's belly and into a bowl of cream | a cut as she falls: the ground on the left | the bear behind the bowl, in front of the table |
   | 52 | the cake folds up under the girls; she walks to the bowl: the helicopter, the thinking, the witch; then it is morning | as it is now | her girl and her sister left of the bowl |

   Written roughly (`game/starpull.js` the pull, `game/party.js` lamps, guests, hats, bowl; `mamafly.js` runs it; test
   `tests/t-paper-highpoint.mjs`); it plays from the bear to the morning. The bear's secret thoughts wait for the three places they are about (step 5).

   For the story afterwards: the star is worn, the baby has fallen (`babyFell`), the second film sets `sawMama`, and only then does
   the parrot come for the oar.
4. **The train.** It takes over when the baby has landed in the cream; nothing is saved on the way.

   | When | What happens | The shot | Who is where |
   | --- | --- | --- | --- |
   | 0 | a streamer shoots out from the cake's top and is a rail; three macaron carriages pop open on it | wide, cake front | the girls on the top |
   | 3.4 | they hop in: she in front, her sister behind, balloons in the last one | the same | the baby in the bowl |
   | 5.4 | down, 28 s: once round the cake, behind the chocolate fall, low through the west wood, past the houses, a plunge into the wrapping machine, out with bows on, along the front of the square. A finger: arms up | goes along with them, looking north | the guests wave |
   | 33 | they hop off, the wrapped present hops to the bowl, the streamer rolls up behind them | still, the square | in front of the cake |
   | 37 | the cake stays tall and lit, from now on | the square's own | her sister goes to the baby |

   Written roughly (`game/partytrain.js`, test `tests/t-paper-partytrain.mjs`). The way is one list, `PATH`. The chocolate fall
   and the wrapping machine are stand-ins until step 5, and like the rail they are only there during the ride. Afterwards a tap on
   the tall cake is a ride: the train starts on the square, climbs twice round the cake and does it all again, the baby in the
   last carriage. Missing: the baby opening the present (what is in it comes from step 5).
5. **The sweet works, the cloud wood, the paper works,** one at a time, each with its old things going.
6. **The bay's cubs, who hides where, the north shore.** Then `independent-playtesting`, with this plan kept away from the player.

## Other ideas

- **The whole island:** a cake cut open like a doll's house, a room per floor (the castle's tower already stacks its rooms, and
  you see it all at once); or a fair where it is always night and she switches the rides on (lovely light, no reason, and the castle
  has a fair). `other.jpg`
- **Up:** the bubble through the inside, longer; or a stair of the presents she wrapped.
- **Down:** a party blower that rolls out under them (still a slide); or the cake folds up with a sigh. `down.jpg`
- **Sweets:** a mixing pot (too near the witch and the mud kitchen); or decorating on a conveyor belt.
- **Balloons:** drawing a floss animal in the air with a finger. **Presents:** one huge one with a smaller one in it, and so on.

## Not known yet

- Whether small children read that it is for them. If not, it still works: the bear wants help, there is a party, and the hats come
  down on their own heads.
- Whether the chutes and the folding cake feel right: step 1.
- All numbers above are first guesses. Nothing here has been tried in the game.
