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
   party: one tangled in bunting, one with four hats over its eyes, one asleep on a balloon that sinks and rises as it breathes. Found,
   each stands there a moment with its thing, and the first two run home with it. When the third is home the hats go behind the mint cub's
   back and the bunting behind the big bear's, both much too large to hide, and they smile as if nothing is going on. The doors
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

### The bears' bakery

One long road over the whole picture, seen from the front, and on it one sweet that really rolls (`sweetroad.js`; a sweet's drawing: `sweet.js`).
**In every picture there is one thing, and the wall behind it is plain.** An earlier bakery with four storeys, chutes and seesaws was fun
to roll through, but nobody could see what was going on: too much at once, in too many layers. Do not add to this one.

- The sweet rolls in by itself and comes to rest in a hollow. Each comes in another colour.
- **The bear with the pan:** a tap, he pours chocolate over it; twice covers it all. Nothing there: a puddle, and the next one gets it.
- **The oven:** its door shuts, the sweet swells to a star, out it hops. One that is already as big as can be bursts, and is small again.
- **The bear with the jar:** sprinkles. What falls beside it sticks to whatever rolls over it.
- A tap on the sweet sends it on to the next. She can also pick it up and throw it, back up the road too.
- **The plate** at the end: a tap, and whoever is nearest eats it, she or her baby, and becomes a bit like it (`sweetmood.js`). Three
  at most; what lies there when she leaves goes to the party table.

Test: `tests/t-paper-sweetroad.mjs`. The road by itself, without the game: `tests/sweetroad.html`.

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
- As it stands (`game/cloudwood.js`, the numbers in `lift.js`; tests `tests/t-paper-cloudwood.mjs`, `PART=friends` for the others): on the
  open ground of the west bend, with one tree, four big balloons on it, each another colour, and the lamb on its cloud. A bank of pale
  clouds rises behind the tree while she is there, so that the houses do not distract; while she is up on the terrace the lamb's cloud
  sinks, or it would hang before the steps. No lower clouds: more than this and nobody sees what there is to do.
- Her sister comes running when she holds three, and can be given some (weight 5). The baby, once up, kicks and stays up for a while when
  its balloons are gone. Down on the ground the lamb's three balloons fly to the party table by themselves.
- Not there: balloons for the alpacas, who stand elsewhere.

### The paper works

![everybody and the lollipop wrapped in the paper they made](regenboog-party/wrap.jpg)

Built: `game/paperworks.js`, on the palette in the sweets quarter. There is no machine and no crank: the sheet comes off a
big roll, and that is all there is.

- **The paper:** three paints, a white sheet, water to wash in. Everybody leaves their own print: her shoe, her sister's, the
  baby's hoof. Colours mix where they cross.
- **A finger on the roll:** the painted sheet folds itself round whoever stands on it, and round the big lollipop that always
  does, printed just as they made it, with a bow. A clean sheet rolls out. Who is wrapped walks on in it, the feet sticking
  out; a tap bursts it open, and by itself it opens after a while.
- **For the party:** a sheet with prints on it also flies to the party table (`gear.paper`: the prints). The bear wraps the
  star in it, so the present is in their own paper. The newest sheet counts until he wraps.
- **The girls make the paper themselves.** Nobody else does it for them.

What the bear hides stays hidden: at most a tip or a little light behind him, never the star itself, until the present opens.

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
2. **The square and its high point,** beats 2 to 13 above. Written roughly:
   `game/foldcake.js` the stage, the bear, his clue, the wrapping, the hats, the button and the eruption; `party.js` lamps, guests and hats;
   `partytable.js` the table; `mamafly.js` the guests, the present, mama and the second film. Test: `tests/t-paper-party.mjs`.
   - What is still missing on the table is read from what she has done (`gear.sweets`, `gear.lambDown`); the paper lies there until
     the paper works are built. New in a save is only `gear.wrapped`. Until the present is open (`gear.babyFell`, an old name that
     saves have) nothing is kept, so a game closed halfway begins again at the bear, wrapped parcel and all.
   - The cake is swapped for the stage in the dark: nobody sees a cake before it erupts.
   - One glance must be enough to see who is there and what to do: the camera looks down on them, so plain ground lies behind whoever
     matters; few things in view, one thing at a time. The honey bear and the cubs hide behind the houses until the surprise, and again
     during the present; four guests, off to the sides; nobody looks out of the cake's doors while the present is opened.
   - The bear stands on the stage's right at the party, the guests on the left and behind him.
   - After the films the cake stays tall. The next dream folds it into its stage again.
3. **The train.** After the guests and the hats it takes all three down, the baby in the last carriage: `game/partytrain.js`, test
   `tests/t-paper-partytrain.mjs`. The way is one list, `PATH`. The chocolate fall and the wrapping machine are stand-ins until
   step 4, and like the rail they are only there during the ride. Afterwards a tap on the tall cake is a ride: the train starts on
   the square, climbs twice round the cake and does it all again.
4. **The sweet works, the cloud wood, the paper works,** one at a time, each with its old things going.
5. **The bay's cubs, who hides where, the north shore.** Then `independent-playtesting`, with this plan kept away from the player.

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
