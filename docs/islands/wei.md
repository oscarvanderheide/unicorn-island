# The meadow (`wei`): corn, farm, mountain

## How it feels

First you are small and lost between the corn, then you climb until you can see it all. (A first wording, easy to change.) Three moods in a row: getting lost in the cornfield, pottering about on a friendly farm, and a really
adventurous climb up the mountain.

- **The picture runs ahead of her with her own steps**, so that the next place shows, and can be tapped, well before she is there (`leads: true` in the set, `ahead` on a shot, `paper.js`). She stops, it stops. On the mountain only to either side (`aheadNear: 0`: the rock stands right behind the camera), and not in the gorge, which has a camera of its own behind her (`eastcam.js`).
- **An honest note:** the meadow has no very distinct feel of its own yet. It looks nice and there are things to do, and that is
  good enough for now. So this is no assignment to redo it. Whoever changes something here anyway: pick
  what makes small to high stronger, and leave out what could stand on any island.
- **Keep it so:** the camera is low and close in the corn, wide on the farm, behind her and looking up in the gorge, far out
  on the top. The farm is roomy (it was much too crowded once); the gorge and the mountain feel big because she
  is small in them.

## The story here

Bubble = what is in the thought bubble.

1. **The corn.** A patch of grass by the bridge, then stalks taller than she is. A lamb bleats somewhere in it. At the shut gate
   its mother calls. *Bubble, the ewe, when tapped: her lamb among the corn.* Bring her the lamb and the two bump the gate open.
2. **The farm.** Nothing has to be done. For who likes a thread: the baker stands at a long table with three empty cake stands. *Bubble, the
   baker, the first time she is near and at a tap on the table with nothing baked: three cakes.* She bakes at the farmhouse door, and the
   finished cake goes to the long table by itself: it hops out of the door and over the yard onto the next empty stand. The picture stands still meanwhile, with the door and the table both in it: it went there while she walked to the door, and it stays until she walks off. What
   stands there waits for the feast (a tap: it wobbles) and is kept with the game (`S.gear.cakes`). Only when all three stands are taken a cake stays
   on a little table by the door, never picked up by itself: every tap on it is a bite, five and it is gone.
   **With the third, the feast** (`cakefeast.js`), and again with every three new ones: the baker calls, the farm walks in and stands
   round the table to the flute; a slice flies to each of them, and for each a straight wedge is gone from its cake, with the layers showing inside (never bite marks: only the slices are bitten); the music stops, all bite at once, three
   times, the farmer burps; the piglet that had none jumps onto the table for the last slice; then the flute plays fast and all dance. The
   ewe and her lamb are there once they are home. The third cake begins it by itself. In the evening and in the storm the three wait. *Bubble, the baker: a cake with the sun behind it*; by day, *three cakes with bites out of them*, and a tap on the table begins it. Test: `tests/t-wei-cakefeast.mjs`.
3. **The gorge.** Stepping stones that sing, rock on both sides, out through the waterfall, and there is the mountain, right up.
   On the last stones before the waterfall the film bars slide in bit by bit, with every step she takes, while she still walks by herself. Out in
   the open it becomes a film, once in a story round: the whole mountain from its foot, then slowly up to the nest on top, a moment there, and in one
   move back to her, in the sun.
4. **The storm, and a night in the shed** (`shednight.js`). The same film goes on, there on the grass, with no climbing in between: single drops, then more and
   more, till it pours and is dark. Her sister comes running, and both stand with their arms round themselves, shivering, close enough to see it well. The lamb she
   brought home comes running to them out of the waterfall: this time it saves them. *Bubble, the lamb: the shed with its warm light.* The film ends looking from the south-east, with the waterfall she goes
   back through before her. It opens for the lamb and her sister as it does for her, and the lamb leaps from stone to stone.
   Everybody crosses in leaps, over the pillars too: from the middle of one stone to the middle of the next, landing on each. The egg and the
   unicorn come one stone behind her, and whoever stops stands on a stone of their own.
   She walks back herself, her sister and the lamb ahead; the lamb waits for her and never fetches her. It is no errand: nothing has to be found or
   brought. After that first time she may climb to the top in the rain, while
   the two wait below. The nest does not glow then: with the egg there she shivers and thinks of the shed, and the egg stays with her. At the shed's doors they go
   well inside, out of the rain, and lie down: each on her side, half sunk in the hay, her head on the cow in the middle, her feet to the outside (`slaapL`, `slaapR` in
   `kids.js`); the lamb against the one, the piglets at the other's feet, the egg between them. It rains on until the picture is dark. It stays dark
   a moment, and then it is morning: the sun comes up out of the sea, between the shed and the mountain, and the girls and the lamb walk out. A large
   rainbow draws itself over the sea to behind the mountain, and they turn round to look at it: six strips of cut paper, each with a pattern of its own, out of one paper cloud into another. Then they hug the lamb, because it
   came for them in the rain: in turns, as after the hatching. It leaps up into her arms and lays its cheek against hers (frames 6 and 7 in `drawLam`), while her sister waits
   with her hands together. They stand on the level grass: on the slope to the mud the ground hides their legs. The other animals come out after the hug. *Bubble,
   both girls: the mountain's top with the nest.* The rainbow stays some three minutes; it is only to look at. From then on the nest glows again and takes the egg.
   State: `S.gear.storm` (`seen` after the look at the mountain, `dark`, `done`), once in a story round. The dark and the rain hold only on this island and come back when the game is opened again.
5. **The climb.** Walls to climb, a rope bridge, rock pillars, four ledges. The nest glows at the top.
6. **The hatching.** The egg hops into the nest. That is saved: a game closed here goes on with the egg in the nest. The sun hangs on its thread: three taps and it is in bed. With each tap a few soft bits
   of light drift from the sun into the egg, which glows a little warmer: subtle, never a flash. In the dark the egg
   knocks, cracks, an eye looks out, a horn comes through, and there she is. The girls hug her in turns.
   Both look at the egg from the start, whichever way they walked last. Down the slide afterwards they go one by one: she who is
   played, the unicorn, and then her sister, who waits a little way off until it is her turn.
7. **Mama in the stars.** Over the castle's tower stands a unicorn of stars; the tip of her horn is missing. The castle and
   its mountains stand out of a sea of cloud, everything else there is covered. She sends a light to the
   lighthouse, and its lamp room begins to glow. *No bubble: the light already says where to go.*
8. **Down the water slide**, all three, and south from the farm to [the beach](strand.md).

## Just to play

- **A tap brings her there** (`comes: 'level'` in `set-wei.js`): what only answers where it stands, she walks up to while it does. Not to what is on the water or on another ledge.
- **The outfit shop** (`meadowshop.js`, `set-breiwinkel.js`): sheep, bumblebee, dungarees with a straw hat, and everything she owns already. A tap on the basket of wool and
  the ewe knits a stripe from her own coat, which gets thinner; after the last one she winds the scarf round her own neck and her coat springs back.
- The corn itself; cobs to give to anybody; the hen with her chicks (tap one and all three hide under
  her; close by, the stalks before them bow down so they can be seen) and the rabbit hidden in it.
- **The field:** six rows of holes and only a few vegetables standing in it. Every hole can be watered and grows a surprise. One pour of
  the can reaches three holes side by side, a full can gives six pours. Pulled, a hole comes back by itself. Nothing in it is decoration.
  Every point of a hole's drawing takes the height of the drawn soil under it (`soil` in `turnipfield.js`), and the plants stand on it too: nothing flat on a hill.
- **The big barn and the pasture's shed are one farm's** (`barndress.js`): upright boards in three reds, rows of shakes, a cream edge. Beside its doors each wears
  what is used there: the farmer's hat and fork at the barn. The strips beside the shed's doors stay bare: they are too narrow for anything.
- **The hen house** (`henhouse.js`, inside `set-kippenhok.js`): a tap, or walking up its steps, and she crawls in on hands and knees, sticks at
  her middle, wriggles, pops through, two feet kicking. Inside: a low room of old boards with straw that flies up round her feet, three nests with coins
  in them, a hen who gets up from one more, and three chicks on their perches who learn to fly: head first into the straw, then with a somersault, the
  third time a round through the room and onto her head, where all three can sit on each other. She crawls out backwards.
- **The field's sprinkler** stands on a bale in the big red barn, whose doors open on a tap (`barn` in `farmstead.js`, `sprinkler.js`). A tap takes it, a
  tap puts it down: in the field it stands in a furrow and everything within three steps comes up by and by, from the middle outwards; on grass it brings daisies. A tap on the
  barn puts it back.
- **The vegetables:** water, pull, give to anybody, make soup of them in the blue pan before the rows, or throw them over the
  fence with the catapult (`catapult.js`): four lie in it from the start, five fit, and each lands somewhere else, where the nearest animal walks to it.
- The calf's bottle (on its table in the pasture, always full; people and animals drink from it with the teat at their mouth, which every drawing that can be fed needs in `LIPS`, farmbits.js). Beside it on the table a brush, and on the ground a pail of apples and carrots, always full (`carebits.js`). With the brush in her hand a tap on an animal: she goes and stands at its side, and three strokes go down its coat; then it answers its own way (the sheep puffs up, the pig is clean for a moment, the foal has to sit down). With the pail: set down before its nose, and it eats, head down. She keeps either for the next one; a tap on her puts it back. The brush lies on the coat, never beside it or in it: whoever can be brushed needs a line in `COAT`, whoever eats one in `MUZZLE`. The enormous turnip, football, bales to roll, the cow's loose hay in the pasture (straw flies up when walked through), the
  trampoline.
- **The flute player goes for a walk** (`fluitwalk.js`): a tap, a big breath, and he walks off playing: up the path, along the lane past the pasture's gate, round between the bale
  and the play lawn, and home, in some 45 seconds. His tune is a recording, Come Along, one flute and nothing else, and the walk goes by it: a step on every beat, the row bobbing on the same beats, home on the last note. The two piglets, the lamb and the two sheep trot out of the pasture, wait beside his way and fall in behind him one by one. All five
  in the row: a coin, once. A tap on him on the way: a trill and a hop, and the hop runs down the row; a tap on one of them: it hops and says something. She is free meanwhile and walks along if she
  likes; whoever finds her on the way goes round her, each by itself. Home again he waves, they all hop and trot back to the pasture. His way keeps clear of the lavender and the tumble bar: what is put near
  it has to stay out of it (`way` in `set-wei.js`). At night the animals sleep, and he plays the same tune for her alone, she sitting down. The feast at the long table goes first, with a tune of its own. Test: `tests/t-wei-fluitwalk.mjs`.
- **The tumble bar** (`tumblebar.js`) at the back of the play lawn: a low bar for the smaller sister, a high one for the taller, each always on
  her own, facing each other. A tap: she jumps up and rolls round it; every next tap a trick, in turn: the roll, the bat (she sits up, falls back and hangs by her knees). All of it by tapping, anywhere on the picture: while
  she rolls each tap is once more round and faster, and at full speed the next trick follows by itself; while she hangs each tap swings her higher. With
  the get-off button (`rideoff.js`), or after a while without a tap, she lets go and lands with her arms up, from high up with a somersault. A finger kept down does the same. Her sister does it all
  after her, half a beat later. The bars run into the picture on a slant, because a card can only turn in its own plane. Poses: `rek...` in `kids.js`.
  Test, picture by picture: `tests/t-wei-bars.mjs`.
- **The bales to jump over** (`strawjump.js`) at the front of the play lawn: bales of straw, and behind them a heap of the farm's loose hay, the same as the cow's.
  One tap is one go, four seconds for a hop and seven for the stair, at a calm pace (she runs a little faster than she walks, and a leap lasts as long as a real one): she runs and jumps, her sister right behind her, and both trot back. Then the pile has changed by itself, so it shows
  what comes next: one bale, a hop; two, a leapfrog; three, too high: she lands on her tummy on top, legs kicking, and her sister gives a push, so that the pile topples into the hay with
  her; a stair of bales, and off its top with a somersault, head first into the hay, only their feet sticking out. Then one bale again. A tap during a go: once more after it. A tap
  anywhere else, or the stick: she goes there. The bales not in the pile stand beside it. Never tapping for speed, never waiting for a turn. The heap comes back
  together by itself, and may be walked through. Test, picture by picture, with the time each go takes and a check of every frame for flicker: `tests/t-wei-strawjump.mjs`.
- **The pasture's shed** (`shed.js`): a tap and she walks up, and its two wide doors swing open; a tap and they shut. Inside: a thick bed of loose hay, cut like the heap in the
  pasture but lying still when she walks through it, a lantern, and on two bales a heap of hay with three pairs of ears: each tap one more kitten looks out, and then all dive back in.
  **At night** (`bedtime.js`) the doors stand open, the lantern burns, and the cow, her calf, the sheep, the lamb and the three pigs walk in one
  after the other and sleep in one heap in the hay; in the morning they walk back to where they were. A tap: it lifts its head and says
  something. The bottle or something to eat: it gets up, meets her on the doorstep, and goes back to bed; she does not walk in among them. The flute player plays for her alone then. The ewe and the lamb
  only go in once the lamb is home. On the night of the storm the cow lies in the middle and the others round her, so there is room for the girls.
  Test of the whole night: `tests/t-wei-storm.mjs` (`ONLY=look|storm|top|nest|back|night`).
- **The little ones play with the baby unicorn** (`pengames.js`), by themselves, by day, when she comes near the pasture on foot with her:
  the baby leaps over the fence to the lamb, the calf and the two piglets. The first time they meet, nose to nose with the lamb. Then a game,
  another one each time she comes back: tag round the ewe (the baby in front, then she turns round and chases them), one after the other over the
  big pig in the mud (the last piglet lands in it), hopping and calling in turns, faster and faster. She walks about freely meanwhile; a tap on one of them and it hops. It is over
  after one game, or when she goes far away or gets on the unicorn. Test: `tests/t-wei-pengames.mjs`.
- **The baker** (`folk.js`), a tap, by turns: a bun for her, which she may eat or give away (he likes one himself); he juggles all
  three from his tray; he throws them far too high, nothing comes down, he looks up, and then one lands on his hat, which goes over
  his eyes, one goes to her unicorn, one into her hands. He never brings a cake: that is his table's. Test: `tests/t-wei-baker.mjs`.
- **The gardener** (`folk.js`) sleeps in his wheelbarrow under the yard's big tree, and a tap never wakes him; each one goes a step further: over he turns, down he slides
  under his hat, the barrow falls over him, and then it walks a little way on his two boots and drops him in again. He never leaves his place for good: left alone he is back as he was within
  some twenty seconds. A full watering can wakes him. Strips of it: `ONLY=tuinman` with `tests/t-wei-grap.mjs`.
- **The donkey** (`donkey.js`) stands by the big round bale between the hedge and the rabbits' hill, and eats from it. A tap, a step
  further every time: it looks round, turns its back and kicks, and the bale rolls nearly up the hill, comes back and bumps into its bottom; harder,
  over the top and down the far side, and it noses the bale back up until it rolls home; it misses, sits on its bottom, and the bale
  rolls against it by itself. The bale is one of hide and seek's: in a round it only brays. When she has pushed the bale away it brings it
  back first. In the evening it sleeps standing up. Test: `tests/t-wei-donkey.mjs`.
- **Its foal** (`foal.js`, drawn in `foalcard.js`) stands in the grass before it: brown and woolly, as tall as the baby unicorn, ears far too big, one of them
  never up. A tap, a step further every time: it kicks like its mother and goes over flat on its chin; it tears round her and the bale, all four legs off the
  ground; it drinks, and she looks round at it. **It is the baby unicorn's playmate:** when she comes by on foot with her, the two play, another game each
  time, by day only. The first time they meet: nose to nose, and the horn tickles. The bale: the foal alone does nothing to it, together they kick it over the hill, and the mother
  brings it home. Rolling on their backs in the grass, a shake, cheek to cheek. On top of the rabbits' hill: one is up there, the other noses it off and it
  slides down. They play where she is not standing. In the evening it sleeps at its mother's feet. It is at the feast too. Test: `tests/t-wei-foal.mjs`.
- **The pigs' mud:** who walks through it, a girl or the unicorn, leaves brown prints for thirteen steps, each fainter, and back in the mud the feet are muddy again
  (`muddy` of `prints`, walkfx.js).
- **The rabbit hill** (`bunnyhill.js`): a smooth hump with two holes, to walk all over. The four rabbits run off when she comes near (or taps
  one), in little hops round whatever is in the way, and sit again when left alone. Now and then one runs into a hole and comes out of the other.
  No tricks of their own: they are too small for those to be seen.
- The monkeys, the goat and the otter on the mountain; the painter halfway up, who paints her.
- **The cave where drawings walk** ([wei-cave](wei-cave/README.md)), on the painter's ledge: whatever she draws on its wall gets legs and a face and walks off.
- **Flying over the mountain** (`peaks.js`): in the air she rises by herself as the rock comes near, some fifteen steps before it, and sinks again
  after it, so she never bumps into it or stops. How high goes by the place alone, not by her direction, so flying along the rock or turning
  there is the same. North of the rock it goes down more slowly, so that the camera, south of her, always looks over the rock at her. The rule for
  whatever is built high, on any island: [README](README.md), "Higher than she flies".
- **Coins for who comes flying:** two or three on each of the four little caps on top of the gorge's rock (`CAPS` in `set-wei.js`), which nobody
  reaches on foot; the rest of the rock stays empty. Once each, as every coin that lies on an island. She has to come down for them: from the air no coin is
  picked up. From every spot she can land on she can take off again; she never comes down on the low ground behind the mountain, out of sight (`mayLand`).
- **The secret:** the bell in the cave behind the flowers wakes the sleeping giant, who throws her sky high.

Who does what when touched: [characters.md](../characters.md). The newest plans, all built: the route
[wei-v2-plan.md](wei-v2-plan.md), the east [wei-east-plan.md](wei-east-plan.md), the farm
[wei-farm-layout-plan.md](wei-farm-layout-plan.md). Older: `wei-farm-picnic-plan.md`, `wei-farm-plan.md`, `wei-farmstead-plan.md`.

Older layouts and inventories: [history/wei.md](../history/wei.md).

## Areas now

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| Landing and corn (west) | A maize field, with a patch of grass where the village's bridge lands | The grass: a man in a yellow waistcoat who holds up one stalk standing apart from the field (`cornprop.js`), on the north side, off the way in. In the corn: the hen's nest, the rabbit's hollows, the round clearing with a coin; east of it, among the stalks beside the way through, the birdwatcher, thin, a cob on his hat | The rest of the grass: arriving, and seeing the corn |
| Farm | A family farm in four corners round one crossing; the farmer keeps the field, the baker is the cook | **Field** (north-west): one ploughed piece over a small hill, never a rectangle, six rows of holes that bend with the slope, all hers to water, a few vegetables standing all over it; the enormous turnip at its front, the scarecrow just north of it in the middle; at the east end of the rows the well and the catapult, aimed at the pasture, and before them the pan on its stove. **Yard** (north): farmhouse and barn at the back (the sprinkler in the barn); on the farmhouse, where the cakes are baked, a bread board with a cake on it in the gable, a rolling pin over the door, checked curtains and a pie and loaves cooling on the sills (`housedress.js`), on the barn upright boards in three reds, hay bulging out of the loft with a bale on the hoist, a patchwork star right of the doors and the farmer's hat, fork and rope left of them (`barndress.js`; flat to the wall, as the doors swing open over it), trodden ground, the baker at the long table, the gardener asleep in his barrow under the big tree, the peacock; the hens at their own house in the north-east corner (`henhouse.js`: on four legs, two steps up to the round door, lapped boards, shingles, a golden cock on the roof), outside the pasture, clear of the long table and not behind the shed, the nest at its near corner where it is seen. The farm's fence closes the grass behind the buildings, where nobody would see her: from the farmhouse to the shore, from the barn round the hens to the shed, from the shed to the rock (`shut.js` closes it from the air). **Pasture** (north-east): one round fence for cows, sheep and pigs, its one gate on the lane, the shed closing the north side, its wide doors onto the grass; a table with the bottle, the cow's loose hay in the north-west corner, a big mud. **South-west, the animals' corner:** the donkey at its bale on a worn patch by the hedge, its foal before it, east of them the rabbits' hill, so they stand well away from the way to the beach, and the flute player on the open lawn south of it. **South-east, the play lawn,** one mown field: the trampoline and the tumble bar at the back (the bar on a worn patch, nobody playing behind it; high bounces end in a somersault, rolled up in a ball, and the picture rises with them), the two football boys before them, seven steps apart: closer together it is no game, and in front of them the bales to jump over with the loose hay behind them, their lane along the shore: the farm's own straw, put out for the children, the bales to spare beside the pile. The way to the beach bends east between the two, so the bale never rolls onto it. Why it lies so: [wei-farm-layout-plan.md](wei-farm-layout-plan.md) | The yard, room round the long table; open grass round every group, nothing near the shore |
| Jetty and beach bridge | The jetty lies in the bay between the corn and the farm, four steps south of the lane; the bridge to the beach leaves the middle of the south shore | | The way to both |
| The gorge and its stream (between farm and mountain, `wei-east-plan.md`) | A stream that has cut its way through the rock, kept by nobody | The stream: a spring on the ridge, the brook, the waterfall over the arch, the pool, fourteen stones, the bend round the rock's foot, the fall into the sea in a small cove. Boulders where the water rolled them, golden grass on the outer bank. On the walls cushions on stone shelves, vines from the shelves and rims, ferns on wet stones: each stands clear of the rock, so it shows whole, and leaves the stepping stones free | The bank by the first stone: to step across |
| Under the mountain (east, `wei-east-plan.md`) | A mountain meadow by a tarn, kept by nobody: the giant sleeps here | The tarn at the mountain's foot: the water slide's end, the otter. Three ledges on the second tier's face, for the goat to climb. On the west half a family of four monkeys: one on a shelf low on the first face, mother and little one on the first ledge, one on a vine over the chasm; behind the mother, long hanging flowers over the mouth of the bell's cave. Halfway up, on the second ledge's west end, the painter at her easel under a small umbrella tree, for the view over the sea, and in the rock beside the climbing wall the open mouth of the cave where drawings walk; the ledge is drawn out west to the ridge to give her room (`tests/t-wei-painter.mjs`). The rocks' own planting: `wei-east-plan.md`, "What grows on the rocks". The giant on the south grass, with poppies at his head and dandelion clocks. | The middle, to stand and look up; the foot of the first climbing wall |
| The outfit shop's lawn (south-west of the basin) | A knitter's cottage under the gorge's south wall; the ewe keeps it | The cottage (`meadowshop.js`): one of the giant's woolly hats for a roof, a yellow door and a lit window with the three outfits, its front turned to the basin (`SHOP_TURN`), the ball of wool with its needles against the wall, stepping stones from the door. High grass that swings aside behind it, along the south shore and behind the giant's feet (`SHOPLAWN` in `wildgrass.js`), with cornflowers | The way to the door, and the view from the waterfall to the mountain and the giant: nothing between them. Coming out of the waterfall the camera goes over the hat like a crane (`camOver`) and round to the front (`winkelwei`) |

## The giant's bell

Behind the waterfall is a hidden cave with a special bell. Picking it up plays the fanfare, and the bell then shows at
the top left beside the coins. With it she can wake the giant, and then comes something wild and magical, like being thrown high into the air and coming down with a parachute. It is no part of the story but a special hidden reward.

- **The way to him shows without his face in front of it.** The basin's picture (`BASIN` in `set-wei.js`) looks from the south, high enough that he lies whole at its foot and she
  shows over him; it opens to that within a few steps out of the waterfall (`eastcam.js`). Behind him and before him he has pictures of his own (`reusachter`, `reus`), for which
  `kom` lets go of her (`byGiant`). A tap on his nose, belly or toes brings her round him from anywhere in the basin.
- **The bell** lies in the waterfall cave's chest (`set-grot.js`; the bell is in the treasure chest, no crystals to tap): a gold light leaks round the lid and now and then a silent
  sparkle. A tap: the lid flies open and the bell rises out of it in the acorn's gift film (`giftFilm` in potion.js, with
  `spec`, `scale`, `shot`, `hold`, `done`; wider here, he felt it cut off at the sides), the fanfare; then five coins once.
  `gear.bell`, saved; it stays through a new round. Her row shows it right after the coin count (`showCoins`); a tap on it
  there rings it anywhere, and near the giant wakes him. The crystals are gone.
- **The drawing over the chest** (`giantmural.js`) shows whom the bell is for: the giant asleep as he lies on the meadow, and beside his head a small red bell. Both stay modest on the wall, with bare rock round them, and the bell small beside him as it really is: bigger, they were far too large. It
  must look thousands of years old: burnt stick and rubbed ochre, few lines that shake and do not quite meet, much of it worn away. No even outlines, no pale
  rim round them, no bow or ringing lines: that looked modern. Always clear to see, since nothing here points at it. It hangs a little left above the chest, so
  that the open lid leaves his head and the bell free; the front row of rock rises a little in the middle for it.
- **Waking** (`giant.js`; awake he does not stay lying down but gets up, by vanishing and appearing in
  smoke): with the bell any tap on him is the film. She walks to her spot in front of him and
  holds up her hands; the bell flies up over his face, wiggles and rings, and flies back into her row. He twitches, yawns
  (a foghorn), opens his eyes, and in a big puff of paper smoke (`PUFF`) he is up: `GIANT_UP`, a front view 6.2 tall,
  his hat back on his head, his arms paper arms on brass pins at his shoulders (`GIANT_ARM`, `SHOULDERS`), and waves.
  Lying, he wears his hat: the beanie pulled over the
  crown of his head (to the west, as he lies looking up), its turned-up brim across his forehead, the pompom out past his
  head. (The card is still `PAD` wider than he is, from when the hat lay beside him.) The bell's card is wider than the bell, so it is not cut off when it swings.
- **Standing:** his head or a hand: **the toss**. His right hand comes down beside her and she hops into
  his palm; two flicks pop her up out of it and he catches her, the second higher; he crouches, his hand right down, and
  springs up onto his toes as his arm swings up past his side and lets go at the top (swinging her back and forth over his head looked weird: it needs upward motion). Up she shoots 30 steps, spinning, a trail of
  stars, the camera shaking a little; at the top his red spotted hanky opens (`THINGS.zakdoek`) and she floats down,
  steered left and right (stick, arrows, a finger beside her; only over the grass in front of him) through eight turning
  paper coins, each one hers and a note of a scale (coins, not stars: with coins there is a reason to go several times); she lands, he laughs and waves.
  His belly or feet: **a stomp**: he jumps, lands with a THUMP and everybody near him hops. Near him the camera steps back
  so all of him is in the picture. Left 40 seconds without her (sooner when she is far) he yawns and, in a puff, lies
  down asleep again. Asleep without the bell he is as before (sneeze, belly bounce, toes).
  Claude's picks: the hanky as the parachute, the two pops before the throw, the stomp, the wave, the bell in the row.
- Test: `tests/t-paper-bell.mjs` (`ONLY=cave|giant`).

## Sound effects

The calf learns to moo in its own higher voice. The cow answers with a separate recording. The goat, lamb, pigs and mountain monkeys also have their own calls.

The lost lamb and ewe have distinct voices. The ewe’s reply carries up to 14 steps. The otter dives with a plunk, the peacock calls when it fans out and the scarecrow sends birds scattering. The gate clacks open when the sheep finally push through. Loose fleece makes a soft fabric sound.

Hide-and-seek hints are silent until she guesses or finds her sister.
