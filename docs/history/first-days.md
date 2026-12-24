# Eenhoornland in paper (2.0): the plan's history

`PLAN.md` was the plan for turning the pixel game into this paper one; what still holds of it is in [GAME.md](../GAME.md) since 2026-12-24.

Moved out of `PLAN.md` on 2026-12-02 so a session reading the plan reads less: the first day's log, the first night's log and what was not right after it, and the list of what the pixel game had. Nothing here is a current task.

## Log of 2026-11-26 (as it happened; the sections above are the summary)

- 2026-11-26: plan written, and the list checked against every `js/world-*.js`, `js/act-*.js` and the named places in `js/map.js`; Oscar agreed to the list.
- 2026-11-26: step 2 (figures with outfit layers) built, **approved by Oscar on the figure sheet** (2026-11-26), with the four choices made along the way (carrying in front, the dotted bow, the balloon on its thread, blinking).
  - The sisters are paper dolls (`game/kids.js`): poses stand, walk, sit, hold, up; eyes that shut and blink; all eleven things the stall sells in five slots, in side, front and back view. Plain, they are pixel for pixel what Oscar approved (checked against the old drawing code, all 13 frames of all three views).
  - Points on her card (`kidPoints`: hand, between her hands, top of her head, seat) for things she holds or sits on.
  - On the island: `?who=fenna`, `?wear=kroon,ketting,jurkregenboog,vleugels,ballon`; in the console `__p.wear([...])`, `__p.pose('sit')`.
  - Shared shapes and the backing card moved to `game/cut.js`.
  - Seen at phone size on the island: dresses, wings, hat, crown, bow, wreath and balloon read; the necklace does not and the rabbit barely does. That is risk 3 above, left for the test piece.
  - Still to draw for later steps: riding, swimming, climbing, asleep in bed (lying down), and every unicorn pose. The test island and figure sheet exist (`game/index.html`, `game/figures.html`; `node cdp.mjs tests/t-paper.mjs`).
- 2026-11-26: step 3 (the test piece) started in the main session. Sorted by which risk each part answers. Done so far:
  1. **A readout for the phone** (`/game/?fps`, also with `?set=dorp`): frames a second and the slowest frame, how tall she is in points and which shot is on, draws and triangles; switches `?shadows=0`, `?dof=0`, `?post=0`, `?dpr=1`, `?bake=0` to see what costs what.
  2. **Oscar's phone, the test island, 2026-11-26** (before the gluing of item 3 went further): everything on 53 frames a second (slowest 45), 202 draws, 45k triangles, she is 58 points tall; without shadows and soft focus 60 (slowest wobbling round 30), 116 draws. What that says: 60 is the cap, so the full look had no room to spare on the smallest set; the pair cannot tell shadows from soft focus apart. **Asked for, not yet in:** the village with everything on, with `shadows=0` alone and with `dof=0` alone. Do not pick what to trim before those are in.
  3. **He holds the phone lying down: 750 by 313 points at x2.** Every phone test uses that shape first (upright is second). 750 and not the full width means the page does not draw under the notch; look at that when the on-screen buttons come.
  4. **Pieces are glued** (`bake` in `game/paper.js`): everything outside a group marked `userData.live` becomes one mesh per kind of paper, each piece's colour kept in its corners (`sheetOf` in `game/kit.js`); a thing that moves as a whole (a tree's crown, a cloud on its thread) is glued the same way inside its own group; the sea is one mesh, rocked on the graphics chip. The island went from 757 draws to 69, the village blockout draws about 120. The picture is unchanged.
  5. **The look is guarded** (`tests/t-paper-look.mjs`): six still shots of the island (day and evening; desktop, phone lying down, phone upright) against reference shots, passing only under 0.02% of the picture (two untouched runs differ in 0.001%). `PRE=ref` takes new references; run it around every change to the stage.
  6. **A set can be built and thrown away.** `game/kit.js` is the kit (paper, card, outlines), `game/paper.js` the stage (light, lens, theatre, she and her unicorn, walking and tapping), `game/props.js` things that stand on more than one set (her house), `game/set-*.js` one file per set: `{ name, build(S) }`, where `S` is the stage's toolbox (`floor`, `floorBox`, `wall`, `solid`, `tap`, `figure`, `lollipop`, `pine`, `sea`, `lamp`). `?set=dorp` picks one; `__p.load(name)` swaps it. Rules this sets, to keep when the kit is frozen:
     - `paper()` materials are shared and never changed after making. A material a set changes (a glowing pane) is made once at the top of its file and kept.
     - Whatever moves sits in a group marked `live`. Taps still find the hidden glued pieces.
     - The stage owns exactly two lamps (`S.lamp(0 | 1, ...)`), dark when unused. Adding or removing a light, or throwing a material away, makes the graphics chip build programs again: a hitch at every gate. Figure and sea materials are therefore kept and handed to the next set. `tests/t-paper-dorp.mjs` goes island, village, island six times and fails if anything piles up or any program is built twice.
     - A floor with height `null` is a hole (the pond). The first floor that holds a spot counts.
     - The village builds in about 65 ms on the Mac; the phone's time is the last thing on the readout's third line ("built in ... ms"); it counts the building and gluing, not the first frame's upload to the graphics chip.
  7. **The village blockout** (`game/set-dorp.js`, live at `/game/?set=dorp`): everything where `js/map.js` has it, by `T(x, z) = ((x - 31) * .6, (z - 42) * .6)`, on three levels (beach, green, and a terrace in the north with her house and two stairs). Real ground paper, her real house, 30 real trees, sea and shadows at village size; fountain, stall, benches, lanterns, swing, slide, pond, pen, arch, sword stone, pole, mud and the two bridges in grey card. 16 named places of the old map can all be walked to (a flood over the floor, `__p.reach()`). **That settles the tile-coordinate question for now: yes**, a set can sit on the old map through one linear map, so `MAP.*` spots keep their meaning; at 0.6 the village is about 25 by 20 steps and does not feel empty or crowded in the blockout. The south lobe and the west lobe are the thin parts. Oscar saw the first shot and found the grey house bland beside the island's; told it was a stand-in he said "ahh ok". The real house and real ground are in because they cost nothing.
  8. **The camera director** (top of the set section in `game/paper.js`; the shots themselves in each set file). A shot is a zone on the floor plus how to look: span (how wide the picture is, so how small she is), rise, a small yaw, how far it follows her, soft focus. All numbers glide from one shot to the next; a new set is a cut. The stick is turned by the camera's yaw, so 'up' is always away from the camera; her left/right and front/back drawings follow the screen too. A shot's zone has a wider way out than in (`pad`). Tested on the village by walking her over every border both ways with a key held (that proves one change per crossing; that she keeps her heading is true by construction there), and with a finger held still on the glass onto the east bridge and into the playground, where the camera turns (`tests/t-paper-dorp.mjs`). The island's one shot is its old camera exactly.
     - **On a bridge the camera looks straight along it.** With a yaw, 'up' walks her into the railing. Yaw only where she has room.
     - **How tall she is, at the size of Oscar's phone (points; measured in the test browser at 750 by 313, not read off his phone):** at her door 76, pond 65, mud 64, playground 59, pen 58, the village's wide default 51, the two bridges 26 and 27. The floor the test holds: 40 wherever there are things to tap, 22 where she only walks through (`play: false`).
     - **A finger that just misses still counts** (`nearTap`): anything that answers a tap is at least 48 points across on the screen, however far back the camera stands.
     - Confetti is cut from the shared paper and never thrown away, and one bit is drawn out of sight at the start, so the first tap on an animal builds nothing while she watches.
  9. **Oscar's laptop, the village, 2026-11-26:** 45 frames a second at her door, 40 on the east bridge, built in 82 ms. A laptop window at x2 is five to seven million pixels against the phone's one, and soft focus, shadows and the film pass are paid per pixel. With the budget below he reads 60 at both spots. So the picture now has a **budget of three million pixels** (`BUDGET` in `game/paper.js`; `?px=0` switches it off, `?px=4` sets another): over it, the picture is drawn coarser and stretched. The phone is under it and unchanged. The test browser could not show his 40 (it reads 54 to 60 at the same size, `tests/t-paper-cost.mjs`); his own reading settled it. He says the phone tends to run better than the laptop.
  10. **The village's paths are cut by hand** after Oscar saw the first blockout's tile rectangles: `ribbon()` in the kit for a winding path, blobs for the square, the sand and the patch, stepping stones for side paths; lanterns stand beside paths, not on the old grid.
  11. **A sheet of paper between sets, built and taken out again the same day.** The first gate swapped the village for the forest mid-bridge behind a sliding sheet. Oscar: it gets in the way, and the islands feel very close. It is gone (the commit before this one has it, `stepGate`, should a door ever want it).
  12. **One world** (`loadWorld` in `game/paper.js`; `tests/t-paper-cross.mjs`). Each set file still thinks in its own measure; the stage puts it at `ORIGIN[name]` and moves whatever it registers (floors, walls, solids, shots' zones, places, lamps). `?set=dorp` builds the village and its `NEAR` neighbour the forest, about 110 ms together on the Mac. The stage asks every set that exists for floor, walls, taps and shots; which set she stands on (`set`) decides only the shot for "everywhere else", and whose trees are drawn loose. Rules this sets:
      - **A shared thing has one owner.** The north bridge, its floor and its far shot are the village's, all the way to the forest's shore. The forest builds no bridge.
      - **One sea** for everything that exists (`buildSea`): each set says what water it wants, the stage makes the rows once.
      - **Two real lights, many lamps.** A set makes lamp descriptions (`S.lamp`); the stage gives its two lights to the two lit lamps nearest her.
      - **The shadow sheet follows the camera** on these sets (`shadow: { follow: 20 }`), moved in whole stitches so shadows do not crawl. The island keeps its own still sheet.
      - **The trees of a set she is not on are one glued piece** (`glueTrees`), swapped for the loose, tappable trees when she steps onto it; a test holds her mid-bridge and checks the picture is the same either way (0.005%). From her door, with the forest in view: about 85 draws and 160k triangles on the phone's shape.
      - **The bridge's length is one number**, `NORTH_GAP` in `game/lands.js`, now 13 steps (it was 6): about six seconds of walking, in the far shot. Oscar has not seen this length yet.
      - Who lives on a set (`S.figure`) stands in the world's measure: use `S.at(x, z)` for where.
  13. **The forest blockout** (`game/set-bos.js`, `/game/?set=bos` starts her there): real ground, 46 real trees, the cave's rock with a dark mouth, the clearing, orchard and nook, winding paths, and in grey the atelier, the seven bushes and the oak with the treehouse. At the cave's mouth the camera comes close and low (she is 84 points tall there on the phone's shape). **A close, low shot needs a clear way to the camera:** no tree is planted between the mouth and where the camera stands, or she is hidden behind it. The cave is not a room yet: the mouth is a dark card.
  14. **A tree is one draw** (two with its shadow): trunk and crown share shadow flags and paper side. Trunks now take the shadow of their own crown, which changed 0.05% of the island's picture; the reference shots were taken again on purpose (2026-11-26).
  15. Walking the whole bridge both ways: two changes of shot each way, the longest frame 17 ms on the Mac, no program built, nothing left behind after three more crossings.
  16. **Making the two islands rich before adding a third** (Oscar, 2026-11-26: animals, interactions, the slide and swing, going into the house; "with this new style we can have much more meaningful interactions"). In three slices, each published for him to react to:
      - **Done: the swing and the slide** (`game/toys.js`; `tests/t-paper-play.mjs`). A toy takes her over through one seam in the stage (`S.play(toy)`, `toy.step(dt, inp)`): while she plays the finger belongs to the toy, and the camera looks at the toy so the picture holds still. One rule for every input: sideways pushes (the stick, or a finger held left or right of her), touching her (or the jump key) gets off. The swing is a real pendulum: a finger held one way for six seconds leaves her under half height, pushing in time takes her to the top. Letting go throws her as the swing moves (a good bit harder than a real swing would); thrown into the pond or the sea she lands there with a splash and hops back out. A close shot with a toy in it needs a clear way to the camera, like the cave's mouth.
      - **Done: walking into her house** (`game/set-huis.js`; doors in `game/paper.js`). The girls' bedroom is a set of its own, built like a doll's house with the front off, standing far beside the world where no camera of the world reaches (and the world's cameras do not reach it: 18 draws inside). `S.door(name, zone, stand, dir)`: two doors of the same name on two sets are one doorway; walking into one in its direction is a cut to the other, with a short dip to dark, and nothing is built. Her front door opens by itself when she comes close; walking along the house does not take her in; inside, walking down off the front of the room anywhere is the way out. A bed is a toy: she hops on and shuts her eyes, a push and she is up. The lamp answers a tap. `reach()` goes through doors.
      - **She finds her way round things** (`wayTo` in `game/paper.js`). A tap used to send her in a straight line, and she stuck behind the flower pots on the way to her own door. Now: the straight line if it is free; otherwise a flood over the floor from where she stands (a few steps beyond the goal at most) and the corners cut. A finger held down still steers her directly.
      - Then: the animals. Eight are drawn on a sheet of their own (`game/animals.js`, `/game/animals.html`, `tests/t-animals.mjs`; made by a helper from the rules in `docs/STYLE.md`): dog, hen, chick, pig, pond duck, hedgehog, owl, squirrel, each with its frames. **Waiting for Oscar's yes on the sheet.** The helper's own doubts: the duck's dive is the weakest drawing, the walks are subtle at phone size, the hen's nest pose has no nest. The dog gets its part first, and with depth.
      - **Done: the animals have parts** (`game/dog.js`, `game/critters.js`). The dog waits on the square, says hello, comes along (over the bridge, into the house), sits when she stops, rolls over, and fetches the ball she kicks (a ball that really rolls and bounces). The hen lays an egg, chicks hop, the pig gets up out of its mud, ducks dive and swim on, the hedgehog curls up when she comes close and rolls when tapped, the owl sleeps by day and hoots when woken, the squirrel runs up the oak for an acorn. Oscar has the sheet's link; no word on the drawings yet.
      - **A tree between the camera and her can fold down flat**, like a page of a pop-up book, and stand up again when she has passed. **Switched off for now:** Oscar liked how it is made but found it odd on the open starting island ("we don't really get lost behind trees anyways"); he sees it for secret areas. A set turns it on with `fold: true`. So views are kept clear by not planting trees in them.
      - **She can never be stuck:** if she ever stands where she could not walk (the slide once let her off inside a tree: Oscar's bug), the stage steps her to the nearest spot where she can.
  17. **Oscar's steer, 2026-11-26, after playing the above:**
      - **Everything felt cramped.** Both islands are now spread out by one number (`SPREAD` in `game/lands.js`): 1.5 at first, 1.8 after his second look ("spacing can be even more"); things keep their size. The pond moved to the middle of the west lobe, away from the playground. **Paths start inside the square's outline** so they are joined to it, and benches and lanterns stand beside paths, never on them (he saw a path stop short of the square with a bench on it). The dog stands on the square in the open. The camera's spans are unchanged, so there is simply more ground between things.
      - **The path to the mud floated on over the sand** where the green ends. A path now lies at the level of what it crosses: the green part ends at the edge, a second piece lies on the sand.
      - **Sound:** a soft wash of waves that grows as she comes near the sea or the pond and is gone indoors (`startWash`, `stepWater`). More sound to come: he asked for calm, small touches like this.
      - **A flower garden by her house** (his idea): two beds on the terrace (`flowerBed` in `game/props.js`), on lighter grass thick with tufts: the first version stood in brown soil, which he found not cosy.
      - **The grass is not bare** (he missed the first island's tufts): `meadow()` scatters tufts in twos and threes and a flower here and there over both islands, never on a path; they are glued, so they cost no draws.
      - **Toy windmills** (his idea): `pinwheel()`, three in the garden, one by the playground, one by the pond, one in the forest clearing. A tap spins one, and so does running past it; it turns in stop-motion steps and slows by itself.
      - **Stray from the pixel game where paper does it better.** "This new style is so much nicer and allows much nicer, calmer, yet more interesting interactions and feel of exploration": port with judgement, drop what does not suit, propose new things. The list above is no longer a contract.
      - **Fewer test runs.** No full round before a publish. `tests/t-paper-smoke.mjs` is the half-minute look; run a longer test only when what it covers changed. **`t-paper-dorp.mjs`, `t-paper-cross.mjs` and `t-paper-play.mjs` still carry places from before the spreading and will fail until their numbers are multiplied by `__p.spread`.**
  18. **Oscar's list of ideas, 2026-11-26** ("feel free to take it and make your own things out of it"). What becomes of each:
      - *The pig's corner has nothing but the pig* + *what happened to the farm, the scarecrow and the birds; watering and growing carrots*: **the south of the village becomes the farm**: the well, the watering can, rows of carrots that grow when watered and can be pulled and fed to the pig, the scarecrow with its birds, the hen and her chicks. Being built first.
      - *A well to throw coins in, for something special later*: the farm's well. For now the can is filled there; the coins come with the coins.
      - *The forest larger, with more animals and things to do; a cabin of logs instead of a normal house; a picnic blanket*: being built second: the forest's land grows, the grey atelier becomes a log cabin, and at the picnic blanket she sits down and the forest's animals come and sit with her.
      - *A treehouse with a zipline again*: the oak has its platform; the ride over the water to the village is a piece of its own, after the above.
      - *Butterflies floating around*: a few, by the flowers; one lands on her head when she stands still.
      - *Gusts of wind over the sea, with dark spirally things*: now and then a gust crosses with paper curls in it; where it passes, windmills spin and tree crowns sway.
      - *A pink unicorn onesie in the shop*: goes on the list of things to wear, to be drawn with the stall.
      - *A step (a kick scooter) instead of the bike*, not necessarily on the first island, for going faster later: noted in place of the bike; needs her drawn riding it.
      - ***No sword any more*** ("not sure I like the idea of a sword in this style of game"). The sword and its stone are out. The brambles on the bridge to the meadow then need another key. Claude's proposal, not yet put to him: **water them**: a full watering can on the withered bramble and it blooms into roses and curls aside. It uses the toy she already knows, and nothing is cut.
  19. **Built from that list and from his next looks, 2026-11-26:**
      - **The farm** (`game/farm.js`; the `farm` part of `tests/t-paper-play.mjs`): the south of the village is green now and holds the well, the watering can, three rows of carrots, the scarecrow with three birds, the pig's mud and the hen. The loop: tap the can (she carries it in front of her), tap the well (the bucket goes down, the can is full, good for two rows), tap a row (she pours, the carrots grow in two steps), tap grown carrots (she pulls one and it flies to the pig, who eats it); an emptied row is seedlings again after a while. With empty hands or an empty can the can gives a hop: no wrong. The birds fly up when she comes close and settle when she has gone.
      - **Spacing 1.7** (1.8 was a little too much).
      - **On the swing she tilts with the ropes** (she leaned the other way): a toy's lean now turns her about the point she sits on.
      - **The ball is cut from paper** like the figures: a round card with a white band that turns as it rolls.
      - **The unicorns' meadow stands wholly on the green** (a corner of its fence hung over the sand).
      - **The fountain** has a basin, a pillar and a bowl of pale stone and water leaping in paper drops (three cut-outs shown in turn); a tap is a big splash.
      - **Benches** are painted wood and can be sat on: a tap, she walks round, hops on; a push and she is up.
      - **Lanterns** are a post with a paper lamp: a tap lights one, a tap puts it out; lit ones near her give real light (the stage's two lights go to the nearest lit lamps).
      - **The flower garden is flowers only**, of five kinds and many sizes (daisy, tulip, tall sunflower, rose, a stalk of bells). **The big ones can be picked:** up to five make a bunch in her hand, and whoever she taps next is given it (`S.offer`). A picked flower grows back.
      - Draws at her door went from about 110 to about 175 with all this (pickable flowers, lamps, birds, drops are loose pieces). Still unknown on the phone; if it costs frames, the birds and the flowers are the first to glue further.
      - **The forest is bigger** (its land about a fifth wider and a quarter deeper than the pixel game's, 84 trees) and has **a cabin of logs** where the atelier stood (`cabin` in `game/props.js`; a tap knocks and the chimney puffs; no inside yet).
      - **The picnic** (`game/picnic.js`) in the clearing: a tap on the checked cloth and she sits; the hedgehog and the squirrel come over and sit with her (they are asked through `guest` in `game/critters.js`), a little cheer when both are there; a push and she is up, and they go home.
      - **Butterflies** (`butterfly` in `game/critters.js`): five, by the garden, the farm and the forest's flowers. When she stands still near one for a moment it comes and sits on her head, and flies off when she walks on.
      - **Gusts of wind** (`stepWind` in `game/paper.js`): now and then dark curls of paper cross the picture from the left; trees they pass sway, and a set's `wind(x, z)` spins its windmills. Out of doors only. `__p.wind(true)` sends one now.
      - Still open from his list: the ride down the zipline from the treehouse, the coins for the well, the unicorn onesie, the step, and what opens the brambles now that the sword is gone.
  20. **From his next looks, 2026-11-26:**
      - **Sound.** The island has a tune of its own, slow and calm (`stepTune`): soft notes far apart over a low hum; resting on a bench or the picnic cloth it comes closer (a second voice, `toy.rest`); lower and slower in the evening; only the hum indoors. **The wash of waves plays only down on the sand or on planks over the water**, not on the grass.
      - **Benches:** a tap sits her down, and so does walking into one from the front (he could not sit).
      - **Lanterns come on by themselves at night** and go off in the morning; a tap still does either.
      - **The day and night button** shows one picture: an svg does not hide by the `hidden` attribute alone, so the moon hung under the sun.
      - **The ball** is a beach ball in six wedges of colour and turns about its middle (turned about its foot it was under the ground half the time).
      - **No darker card under the islands** on the big sets: out in the water it showed as brown ledges between the waves.
      - **Flat cards that overlap lie at slightly different heights** (`lay` in the set files): at the same height they flickered where a path crossed a clearing.
      - **His question: should what lives or is held be paper too?** Claude's answer, adopted as a rule: **everything that lives, and everything she holds or kicks, is a flat cut-paper card on a white backing card** (figures, the ball, the can, the scarecrow, birds, a carrot, an egg); **the world she walks in is folded and stacked card in three dimensions** (land, houses, furniture, trees, toys she sits on). The can, the scarecrow, its birds and the small things are being redrawn as cards, with a fawn and a boar piglet for the forest (a helper, on `game/animals.html`).
      - Still to do from this look: the flower gardens laid out as if somebody planted them, flowers picked anywhere and not only in the beds.
  21. After that, in this order: Oscar's phone readings (the village at her door, on the east bridge and halfway over the north bridge; with everything on, with `shadows=0`, with `dof=0`; and "built in ... ms"); then the bedroom, the inside of the cave (a door is a cut), the swing, the dog, the sword. Known rough spots: the ends of sea rows show beside narrow land, no animal lives in the village or the forest yet, every set file is fetched at the start, and a third island will need sets built aside and thrown away (see the Loading row). The full test round takes about eight minutes because the tests walk her in real time: while changing one thing, run the one test that covers it, and the full round once before a push.
- Before any figure work is handed to a cheaper model, the style rules have to be written down (palette, how pieces are layered and shaded, sizes against a girl, frame rates); the code in `cut.js` and `kids.js` is the only statement of them so far.

## Log of the night of 2026-11-26 to 27 (Oscar asleep; Claude building on its own)

What was asked: go on with the rest of the world, more to interact with, people doing funny things, think about paper or folded card, look at Lumino City and Pok Pok, rewrite this plan to match.

**Nothing below was heard by ear or tried on the phone.** Every sound is untested by a person; the frame rate with the bigger world is unmeasured (on the test machine it stays at 60; triangles are 350k to 480k depending on where she stands, of which the sea is 120k). Each slice was checked by its own short part of `t-paper-play.mjs` and by looking at pictures, never by a full round.

1. **The meadow** (`set-wei.js`), as described above. The bridge is the village's, all the way over.
2. **The brambles** (`bramble` in `props.js`): dry and thorny; a tap with empty hands and they shake and show a watering can; watered they turn green, then bloom into roses and curl aside for good. The fountain fills the can too.
3. **One thing in her hands** (`hands` in `paper.js`, `S.hands`): taking the kite puts the can down; with her hands full a picked flower goes straight into her hair. Every new thing to carry uses this.
4. **A toy may bring its own camera** (`toy.shot`): the balloon pulls it far back; the haze and the far end of the picture go back with it.
5. **Sets out of view are not drawn.**
6. **People** (`folk.js`, drawn in `people.js`, sheet `people.html`). Nobody makes a sound by themselves. The accordion's notes swell and fade and come out of the island's chord of the moment (`sfx.squeeze`), because single plucked notes were what Oscar disliked.
7. **Sheep, lamb, otter** (`critters2.js`, drawn in `animals2.js`, sheet `animals2.html`). Also drawn and waiting: bee, crab, gull, turtle, dolphin, seal, rabbit, parrot, flamingo, peacock, baby dragon.
8. **The balloon was moved to the back of the meadow**: in front it stood between her and the camera and filled the screen. Rule for sets: nothing tall south of where she plays.
9. **The dolphin** (`dolphin` in `critters2.js`): Oscar's wish. Once on every crossing of the east bridge; a tap on it in the air is a flip.
10. **The seesaw** (`seesaw` in `toys.js`): the plank is a small real sum (where it is, how fast it turns, her side a little heavier). A touch kicks off; kicking off within a third of a second of landing counts as well timed and builds a streak. The unicorn rides the other end (`uni.busy` stops it following her).
11. **The paper aeroplane** (`plane` in `toys.js`): Oscar's wish. Speed and nose angle with lift that grows with speed, so it swoops and climbs. It stays where it lands; from the sea or anywhere she cannot stand it comes back to the terrace.
12. **The beach** (`set-strand.js`, `beach.js`), as described above.
13. **The sea in pieces**, and **the fruit stall**; the last grey stand-ins taken away.
14. **What she holds is given to the living only** (`thing` on a card, `LIFELESS` in `paper.js`).
15. **The rainbow island** (`set-regenboog.js`, `wonders.js`) and **the castle** (`set-kasteel.js`, `castle.js`), as described above. Joined by plain bridges: no new gates were invented, the open questions are Oscar's.
16. **Numbers with all seven sets** on the test machine, phone size: built in about 520 ms; at her door 198 draws and 318k triangles; elsewhere 110 to 215 draws and 200k to 480k triangles. **From the balloon everything is in view at once: 312 draws and 672k triangles** (60 frames a second on the test machine). That is the heaviest picture in the game and the first place to read the phone.
17. **Traps met, for whoever works on this next** (the first one bit a fourth time on the 27th: a comment on the swimming-speed line swallowed the calls that step doors, wind and the island's sound, and that was published for an hour; `tests/swallow.py`, run by `tests/parse.sh`, now looks for it).
    - A `//` comment added in the middle of a one-line statement swallows the rest of the line, and the page does not load. Comments go on a line of their own.
    - **`node --check file.js` catches nothing here**: it does not read these files as modules and says yes to a broken one (tried on purpose). `sh tests/parse.sh` feeds each file in as a module and does catch it. The real proof stays the page itself: the smoke run's "no errors on the page".
    - The tests' `until` took an error from the page for a yes, so a part could pass on a page that never loaded. It no longer does.
    - **A card that is put away still took taps**: the accordion's notes, the bun and the apple wait at the middle of the world, which is the fountain square, and a tap on the ground there landed on a note. Hidden cards take no tap now (`pickAt`, `nearTap`).
18. **The rides were tried with a finger as well as keys** (phone size, a press beside her and a press on her). Seesaw: a short press beside her is one kick; a finger held there keeps it going (three kicks in three and a half seconds, no streak); a touch on her gets off. Carousel: a finger held beside her for a second and a half brings it to about full speed; a touch on her stops it and they get off.

### What to look at first, and what is not right yet

- **Listen.** The accordion (`sfx.squeeze`), the hello of the people (`sfx.hello`), the singing stones (`sfx.note`): none was heard by a person. If any of them is a chime that asks for attention, say so and it goes.
- **The phone.** Seven sets now exist at once. Triangles are 320k at her door and up to 480k on the meadow; draws about 200. Nothing was measured on the phone. `?set=dorp&fps` shows the readout.
- **The unicorn stands in the way** now and then: it walks onto the sandcastle's heap and in front of things she wants to tap.
- **Trees can hide her** on the meadow and the beach where I did not clear a view (the tree-folding is still switched off, as asked).
- **Only the first bridge has a dolphin**; the bakery, the cave, the cabin and the castle have no inside; the lighthouse cannot be climbed.
- **The castle's window people are village and forest animals** (owl, chick, squirrel): cards that were there. If the castle should have people of its own, they need drawing.
- **The seesaw's kick is a push to the side** (stick, key, or a finger held beside her), by the one rule of the toys; a touch on her gets off. A finger simply held keeps it going gently; a push in time with the landing builds the streak. Whether small hands find that, only playing will tell.
- **Two things share one rule that may surprise**: with the can or the kite in her hands a picked flower goes into her hair; taking an apple or a bun puts the can down where she stands.
- **Older tests** (`t-paper-dorp.mjs`, `t-paper-cross.mjs`, and the swing, slide, house, dog, animals parts of `t-paper-play.mjs`) were not run tonight and may carry places from before the world grew.

## Appendix: what the pixel game had (a memory aid, not a contract)

Verdicts: **keep** (same idea, built in paper), **redesign** (the idea stays, the form changes), **later** (after the adventure plays through), **cut**. "Spine" means the adventure cannot be finished without it.

Oscar agreed to these verdicts on the morning of 2026-11-26; by the evening he had said to stray freely, and the sword (and with it "sword cuts grass") is out. Kept for what it reminds us of.

### The whole game

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The adventure's stages, tools, gates | keep (spine) | Gates sit on the links between sets | |
| Two sisters, switched by their faces | keep | | |
| Tap to walk, hold to steer, stick, controller, the four buttons | keep | Same rules; buttons redrawn as paper | |
| Action button showing the nearest thing | keep | | |
| Picture bubbles | keep | Small paper cards | |
| Coins and the stall's outfits | keep | Paper-doll clothes | |
| Day, evening, bedtime | keep | The paper island already has it | |
| Jumping, tops to stand on | keep | Sets have real levels and steps | |
| Carrying and throwing animals | keep | | |
| Riding the unicorn | keep (spine) | | |
| Three saves | keep | Own saves for 2.0 | |
| New world each cycle | cut | Egg place, egg kind and weather change instead | |
| The map screen | cut | Nothing opens it today | |
| Big stones to lift (about 200 along the shores) | redesign | Three or four per island, placed by hand | |
| Sword cuts grass and flowers | redesign | Hand-placed patches of paper tufts, far fewer | |
| Swimming along every shore | redesign, later | Only at marked beaches, between the first wave rows | |
| Flying | redesign, later | A set of its own: all the islands as tiny card models seen from high up; she picks where to land, and that set is then built | |
| Weather (rain, autumn, snow) | later | Paper leaves, confetti snow, rain on threads | |
| Old unicorns' five powers | later | | |
| Bike with trailer | later | | |
| A tool becomes hers: it flies up, she holds it over her head, rays, fanfare | keep (spine) | A close shot | |
| Her egg or unicorn following her, and waiting while she plays | keep (spine) | | |
| Coins lying around, in chests and bottles | keep | Placed by hand per set, back every day | |
| Logs and puddles she jumps over | keep | A few per set | |
| Trees, bushes and props that shake when tapped (leaves, an apple she eats, a startled bird) | keep | Every set's trees answer a tap | |
| Birds that fly up, butterflies that follow, fish that jump | redesign | One of these per set at most: the world waits for her | |
| Rare jokes (a nut on her head, a nap after three throws, a twirl, the unicorn's burp) | later | | |
| An old unicorn from the pen walking along for a day | later | Comes with the powers | |

### Opening

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| Start screen | redesign | Two paper dolls to pick from | |
| The dream | redesign (spine) | In bed in the house; the egg appears above the bed; she wakes | |
| Waking at the front door | redesign | She gets up and walks out of the bedroom | |

### Dorp (the village)

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The girls' bedroom, going to bed | redesign (spine) | A walk-in room with a close camera | |
| Sword in its stone | keep (spine) | The pull is a close-up in the world, same tapping | |
| The pen where the unicorn lives afterwards | keep (spine) | | |
| Swing and slide | keep | The swing first: it is the proven hit | |
| Watering can and flower pots | keep | | |
| The stall | keep | | |
| Fountain (splash, wishing pebble) | keep | | |
| Duck pond, benches, ducks | keep | | |
| Dog (rolls, digs, fetches) and chicken (egg, chick) | keep | | |
| Mud pool and the pig to wash | keep | | |
| Balls | keep | With the dog | |
| Scarecrow and the carrot patch | keep | Dressing that answers a tap | |
| Lanterns | keep | They light up in the evening, like the house lamp on the test island | |
| The unicorn race | later, redesign | A run along a path, seen from above and behind | |
| A dolphin leaping over the north bridge when she is halfway | new | It answers her being there, once per crossing; needs the dolphin drawn | Oscar's idea, 2026-11-26 |
| A paper aeroplane | new | A toy of its own: she throws it from the terrace by her house and it glides over the village; where it lands she can throw it again | Oscar's idea, 2026-11-26 ("dunno where to add them") |

### Bos (the forest)

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The cave: two rooms, the crate, the egg | keep (spine) | Close camera | |
| Brambles on the bridge | keep (spine) | | |
| Treehouse: telescope, acorns, hammock | keep | The telescope shows each other island as a small card model made for the telescope (the real set is not loaded) | |
| Zipline to the village | keep | A wide shot: a moment of scale. It is a gate: the village is built while she slides, the far end shown as its horizon cutout until then | |
| Hide and seek in the bushes | keep | | |
| Hedgehog, owl, squirrel | keep | | |
| The clearing, the orchard, the nook | keep | Dressing: places for the egg and the apples | |
| The atelier (sticker maker) | later | | |

### Wei (the meadow)

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The shy star, and the hatching | redesign (spine) | Catching stays; the hatching happens in the meadow with a camera push-in | |
| Waterfall cave: crystals, buttons, switches, the hookshot | keep (spine) | Three close shots | |
| Waterfall and singing stepping stones | keep | Falling paper strips | |
| Kite and dandelions | keep | | |
| The cricket's fiddle and the log bench | keep | | |
| Sheep, deer, otter | keep | | |
| The bakery | later | | |

### Strand (the beach) and the sea

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The gap in the bridge (hookshot) | keep (spine) | | |
| The boat to the rainbow island | redesign (spine) | A wide shot with a tiny boat; she still steers; a much smaller sea | |
| Sailing round the lagoon for fun | later | | |
| Bucket, sand towers, shovel | keep | | |
| Fishing at the pier | keep | | |
| The little islands with hook posts | keep | | |
| Turtle nest | keep | | |
| Crab and gull | keep | | |
| At sea: lighthouse, whale, singing jellyfish, dolphins | keep | Four things, each answering a tap | |
| At sea: seals, the fishing bear, the turtle, floating chests, the palm islet | later | Fewer things, each richer | |
| The funfair tent | later | | |

### Eiland (the rainbow island)

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| Rainbow tree and fruit, and the feeding | redesign (spine) | Shaking stays; the feeding and first ride happen under the tree | |
| Paint puddles and footprints | keep | Paint on paper | |
| Bouncy mushrooms | keep | | |
| Flamingo lagoon | keep | | |
| Rabbit and parrot | keep | | |

### Kasteel (the castle)

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| The hole in the bridge (jumped while riding) | keep (spine) | | |
| Castle hall and the golden door | keep (spine) | | |
| The garden: six flowers, the rainbow, her family, the walk home | redesign (spine) | A walk-in set; the rainbow rises over the whole castle in a wide shot | |
| Carousel | keep | | |
| Faces at the castle windows | keep | | |
| Peacock and little dragon | keep | | |
| Treasure room | later | | |
| The stable (feed, wash, brush, recolour) | later | | |

### Only reached with an old unicorn's power

| Thing | Verdict | In paper | Oscar |
|---|---|---|---|
| Under the sea | later, redesign | A shadow-box set with depth, not a flat side view | |
| Up in the clouds | later, redesign | Clouds on threads | |

## Moved from PLAN.md on 2026-12-11

The build rounds of 27 and 28 November and the order of work as it stood. Much of it has been changed since: where a note in `docs/plan/` or `docs/islands/` says otherwise, that note is what holds.

**Built the same day, on his "go ahead with building":**

- **Flippers and a snorkel** (his idea: "flippers + snorkle somewhere that allows us to enter some waters"). The otter in the meadow's pool dives and brings them up; she holds them over her head (`gift` in `gear.js`), and from then on **light water** is a floor for her: she swims, up to her shoulders, the mask on her face, slower; the unicorn paddles along. Light water so far: the pool under the waterfall, the village pond, the flamingos' pond. The dark sea stays shut, so bridges and gates keep their meaning. (`S.water`, `S.gear`, `stepMask` in `paper.js`.) **Since 2026-12-04 light water needs no snorkel** (Oscar: "we need to snorkle right now to be able to enter the water in meadow island to reach the waterfall cave. lets not do that"): she swims in the pool, the pond and the cave's way in without it, and dives for the pond's secret; the mask shows only once she has the snorkel. The bathing bay has a sandy shelf (`S.water(..., shelf)`): she goes in deeper step by step, no jump or splash.
- **The cave behind the waterfall** (`set-grot.js`): swim under the fall and she is in it. Lilac stone, six crystals that each sing a note and glow, a chest. A tap on the chest: it opens, and **the hookshot** is hers.
- **The gap in the bridge to the beach** (`hookGap` in `gear.js`): the planks are gone in the middle; a post with a golden ring stands at each lip. A tap on a post without the hookshot shows what is wanted; with it she throws the hook to the far post and is pulled over in an arc, the unicorn flying after. Both ways, every time.
- So the adventure's chain of tools was: **watering can (brambles) -> snorkel (from the otter) -> hookshot (in the cave) -> the beach** (changed on 2026-11-29: see "The story without the hookshot").
- A start by a direct link (`?set=strand` and the others) has both tools and open brambles, but the gap stays a gap, so the hookshot can be tried at once: from the beach link walk north onto the bridge and tap the post.

**Oscar's round of 2026-11-27 (afternoon), built the same day** (each in its own commit on `paper`; tests in `tests/t-paper-play.mjs`):

- **Sound:** the background drone is off (`DRONE` in `paper.js`; the chord still moves silently for the musicians).
- **Village:** the duck pond has a pebble rim, a deeper middle, lily pads and ripples; grandma sits on the bench, not in it; the farm is one dug bed with seed rows, and a pulled carrot goes into her hand to give away; the seesaw stands on the sand and her sister comes running to ride the other end; the stall's fruit and the picnic's food are paper cards; **coins** (a row of paper coins at the top, no numbers; lying about, from a shaken tree, and as a reward the first time for a few story moments) and **the clothes shop** (a rack on the green by the square: the eleven things to wear with their prices in coins).
- **Every island its own companion**, who never leaves its island (`companion.js`): the dog in the village (it waits at the edge when she goes over a bridge), the lamb on the meadow, the fawn in the forest, the crab on the beach, the little dragon at the castle.
- **Shaking a tree** (any tree, any island): mostly fruit (apple or pinecone, to pick up and give), sometimes a caterpillar on a thread, now and then a sock, a boot or a coin, and very rarely a birdwatcher tumbles out.
- **Forest:** the witch has her own little house (lilac, crooked roof, pumpkins) south of the picnic's glade; the squirrels really climb; at the picnic she can eat apples and crack nuts; at the harp she sits and listens as long as she likes and the forest's animals come and listen too; **the treehouse** in the big oak (4 steps up; a rope ladder climbed with the camera low on the grass looking up; a telescope that shows the other islands) and **the zipline** from it back to the village; the egg's cave is four big rooms that each hide the next, and the stone rolls in two directions to a plate off its line.
- **Bedroom and dream:** drawn paper blankets fitted to each sleeper (face free); a round cloud like his picture, higher, its bubbles above the girls' heads; the egg in the dream (and on the meadow) cracks, confetti, and the baby is there.
- **Coins, all round** (his yes, the same evening): 21 coins lie about the village, forest, meadow, beach and castle, and a coin comes the first time for: the egg found, the hatching, the potion, each of the cave's three puzzles, the hookshot's chest, the otter's snorkel, the first zipline ride, the first somersault on the seesaw, the first carrot fed, everyone at the harp, everyone at the picnic (`S.coins.reward` with its own key). Still to do: a camera push-in for buying.

**The late round, 2026-11-27 (night):**

- **Riding looks like riding:** the big unicorn walks (legs going), with front and back views as the girls have, riding and flying; the ride and fly buttons are paper drawings (her head, a cut-paper wing).
- **Islands with a look of their own:** the meadow as a patchwork of fields with hay bales and umbrella trees; the castle on gravel with parterres; the rainbow island as candy land.
- **The boat is back** (as in the pixel game): no bridge to the rainbow island, a jetty on each side and a rowing boat (`boat.js`); she rows across with her unicorn; waiting on the far jetty, the boat comes to fetch her.
- **The castle is ringed by mountains** (null floors): only the flying unicorn gets her there.
- **A PlayStation controller** (as the pixel game): stick walks, ✕ does the nearest thing (so nothing needs a tap from afar), ○ hop / off a toy, △ the toy's second thing or hello to the unicorn, L1 the other sister, L2 on/off the unicorn, R2 fly, R1 sun/moon, Options the saves. Test part `pad`.
- **Treehouse:** coming near the oak the camera already sinks to the ground and looks up; she climbs from anywhere close, in front of the ladder.
- **A livelier sea:** little sailboats tacking round the islands, fish leaping, gulls gliding and dipping, a whale that surfaces and blows now and then (`buildSeaLife` in `paper.js`).

**The voyage round, 2026-11-27 (late night):**

- **Asleep in bed** the blanket and the pillow are part of the girls' own drawing (kids.js poses `bedL` / `bedR`): tucked in to the chin, no 3D pillow over the head.
- **The shop** is a real little shop on the village green with a shopkeeper behind her counter (people.js `winkelier`); at the counter a sheet opens with a mirror and a card per thing, prices in coins (shopui.js). New for sale: **the pink unicorn onesie** (hood, ears, golden horn, rainbow mane and tail). The washing line is gone; so is the home button to the pixel game.
- **The treehouse ladder** is climbed by hand: hold up (stick, arrow, finger above her), hold down to come down. A tree between the camera and her is taken away while it stands there (any island).
- **The voyage:** the candy island lies 50 steps out at sea (lands.js `VOYAGE`), bigger than before, and she steers the boat herself (stick, arrows, a tap or a held finger on the water); near a jetty it glides in. On the way (voyage.js): seven rings to row through (a coin for all seven), a whale that rises and blows, dolphins alongside, a bottle with a note, a bell buoy, a turtle. The castle's island is bigger too.
- **Game houses** on the candy island (games.js): memory (six pairs of paper animals), stamps (eight stamps, eight inks; her picture hangs on the house), and a xylophone with a parrot that plays a tune to play back, one note longer each time.
- **The farm:** four rows of paper vegetables (veg.js: carrots, tomatoes, cabbages, pumpkins), each plant grown on its own; a tap on her puts down what she holds, and the pig comes out of its mud to eat a vegetable on the ground. The well's water is paper. The scarecrow's birds only fly up when she rocks it.

**The rooms and the rising island round, 2026-11-27 (evening):**

- **Rooms you walk into** (rooms.js, a doll's-house box like her bedroom): the clothes shop (set-winkel.js: the shopkeeper behind her counter, a rail of dresses, a mirror to twirl in), the room up in the treehouse (set-boomhut.js: telescope, hammock, the hatch down, and an open doorway to the zipline: out of it she takes the bar), the log cabin's workshop (set-blokhut.js: a colouring easel, atelier.js, her pictures hang on the wall; a fire).
- **The shop** stands on open lawn north-east of the square now, a closed shopfront with a door. Prices are much higher (the onesie 30, the wings 25, a bow 2; since 2026-12-05 they follow the counted budget, see `PRICES` in props.js: about 80 coins in a first playthrough, about 20 a new round; a bow 2, a dress 10, the wings 35, the onesie 45, all 152); her coins and the prices show as **one coin and a number** (Oscar asked for numbers), the cheapest things first.
- **Coins** in the world are twice as big; **apples and pears** too. The well is a hollow stone ring. The duck pond has no white ripple rings any more.
- **Trees step aside only where a toy asks** (the treehouse ladder, camera low); elsewhere she may be a little hidden behind a tree.
- **The voyage:** the dolphins leap where they started, not swung round when she steers, slower and fewer; the whale and the sailing boats are paper cards (cards3.js). **The candy island lies under the sea** until she has rowed through all seven rings: then it rises, the camera far back; near its jetty the camera goes down low over the water. Risen is kept in the save (`gear.island`).
- **The candy island** is bigger and everything on it further apart; new on it: the candy floss lady, two alpacas, two children playing tag, a monkey on a giant lollipop (candy.js).
- **The beach** (beach2.js): a spade to dig holes with (a red cross in the sand hides a chest of five coins), a beach ball to kick to the seal (he catches it on his nose and heads it back), a fish kite, the ice cream man, a lifeguard on her tall chair, a sunbather; the palms drop paper coconuts to kick about; the lighthouse lights like a real lamp (a warm light, a halo, soft beams). The frisbee is bigger.
- **The musicians** all play on until she moves, and the island's animals come and sit in an arc round them (folk.js `audience`).
- **A trampoline** on the meadow (trampoline.js): push as she lands to go higher (a somersault when high), steer in the air to drift; the mat throws her back to the middle, too far out and she flies off onto the grass.
- Found on the way: lamps placed in the world's measure never lit (the cave's light too); fixed.

**The night round, 2026-11-28 (Oscar asleep):**

- **The castle's ending is in** (below): the three puzzles, the stars in the sky, the pop-up feast, dance mode, falling asleep, the flight home and the new dream. Played through end to end; the hall and tower are set-kasteelzaal.js and set-kasteeltoren.js.
- **Treehouse:** climbing keeps the oak's low camera, lifted as she goes up; the zipline starts wide with her in the picture; the hut outside matches the room (planks, window, door, a doorway to the zipline); the telescope is a paper card; the hammock is a hanging basket chair that swings left and right, pushed in time.
- **The forest** and **the meadow** have no beach: the ground goes to the water.
- **The beach's bathing lagoon** (lagoon.js, cards4.js): open water anyone may swim in (S.water(..., true)), a girl in a ring, a floating grandpa, a snorkeller, a seal pup, and a big rubber duck to ride.
- **The snow island** (set-sneeuw.js, snow.js, cards5.js), far north, reached by the flying unicorn: Santa at his workshop gives presents; his sleigh with three reindeer flies her home to the village; a big Christmas tree that lights up to Jingle Bells, We Wish You a Merry Christmas and O Tannenbaum; igloos and penguins that belly-slide on the ice; a frozen pond to glide on; a snowman to build; snowballs to throw (at the snowman's hat, the penguins, Santa).
- The drawing sheets for the new cards are game/cards4.html and game/cards5.html, for Oscar to look at.

### Order of work

Done: the paper things and forest animals; all sets at once; the brambles; the meadow; people; the beach; the first things with a little real mechanism in them (seesaw, aeroplane, kite, balloon, sandcastle).

1. More things to work with her fingers, Lumino City and Pok Pok style, one per place: a lift on a rope up the oak (and the zipline down), a crank, a marble run down the windy hill, shutters with somebody behind them.
2. The insides and the boat, see below (the rainbow island and the castle are built as first passes).
3. The insides: the cave, the cabin, the bakery.
4. The thread of the adventure (he said yes to it on 2026-11-27), and the hookshot as a try.
5. What a game needs round it: the start screen with the two sisters, saves, the on-screen stick and buttons, the controller, bedtime.
