# Eenhoornland in paper (2.0): the plan

The paper look tried on one island becomes the whole game. This file is the source of truth: it holds what Oscar decided, how the game is built, what exists, and what comes next. It was rewritten on 2026-11-26 (late) after a long day of Oscar playing each step and steering; the day's log is at the bottom.

Read this before any work under `paper/`. Then `paper/STYLE.md` if you draw a figure.

## Where the work lives

- **The repository `unicorn-island`** (since 2026-12-01; before that, branch `paper` of `eenhoornland`, whose `main` is the pixel game). One branch, `main`.
- **One worktree per task**: `.claude/tools/task.sh start <name>` makes one from the latest main and prints its server and test ports; `task.sh ship` publishes; `task.sh done` removes it. The how-to is `.claude/CLAUDE.md`.
- **A push to `main` publishes** `paper/` as the site's root at https://oscarvanderheide.github.io/unicorn-island/ (start in the village: `?set=dorp`; readout: `&fps`; dev mode: `?dev`; figure sheets: `figures.html`, `animals.html`, `people.html`). The workflow retries the deploy step once by itself.
- **Everything the game loads lives under `paper/`.** The site is only that folder.

## What Oscar wants (all said on 2026-11-26)

| What | Decision |
|---|---|
| The look | A handmade paper diorama, as on the first test island. He approved the sisters as paper dolls on the figure sheet |
| Sets | Every island is built by hand. **The pixel game's map says roughly where things are, never the shape of anything:** nothing lies on a grid, paths wind, squares are round, side paths are stepping stones |
| Straying | "Overall it's fine to stray from the pixel art game ... this new style is so much nicer and allows much nicer, calmer, yet more interesting interactions and feel of exploration. Be critical whether it would work and creative." The inventory at the bottom of this file is a memory aid, not a contract |
| Room | Things stand far apart: `SPREAD` in `paper/lands.js` is 1.7 (1.0 and 1.5 felt cramped, 1.8 a little too much). Islands lie well apart too; the bridge between two is long |
| Camera | He loves it: shots that glide into one another, close at a door or a cave, far back on a bridge. Never turned far from north. Cuts only at doors |
| Between islands | One world. A bridge is a real bridge and nothing happens on it. He found a sheet of paper sliding across "really intrusive" |
| A tap | The first island's way is the model for everything that answers a tap: a hop or a wobble in stop-motion steps, a few bits of confetti, one soft sound, always the same. "So much better than what we had in the pixel art version" |
| More to do | "Overall there could be more things to interact with in the world." Each should be a small real action, not a menu |
| Calm | The island has a sound of its own, and it must be **continuous**: one long soft chord that slowly changes, never single notes ("the chimes make my brain think I need to pay attention to something"). Waves are heard only on the sand by the water, and softly. Small touches of sound matter to him |
| Where to look for ideas | **Lumino City and Pok Pok** ("it has nice interactions"): handmade mechanisms to work with your fingers. Cranks, levers, wheels and gears, a lift on a rope, shutters and doors with somebody behind them, bells, switches, a marble run, a seesaw, blocks to stack. Each is one clear cause and effect, with its own sound |
| Nothing by itself | The toy windmills turn only when tapped ("don't auto-blow"). The fountain runs and gusts of wind cross, because he asked for those; when adding a new thing, it waits for her unless he said otherwise |
| Flowers | She picks one at a time and holds the very flower she picked. Gardens are flowers only, laid out as if somebody planted them; no bare brown soil |
| Night | Lanterns come on by themselves; she can also light and put out each one |
| Trees in the way | A tree can fold flat out of the camera's way (`fold: true` on a set), but not in open places: "we don't really get lost behind trees anyways". He sees it for secret areas |
| No sword | "Not sure I like the idea of a sword in this style of game any more." It is out. Nothing is cut or hit |
| People | Not only animals: grown-ups who sit on benches and do funny things |
| The step | A kick scooter instead of the pixel game's bike, later, for getting about faster |
| The pixel game's rules that still hold | No text (the girls cannot read), no fail states, no timers, no counters or collection books (coins only), the world waits for the child, a missing thing hints instead of saying no |
| How to work | Fast: no full test round before a publish, publish small and often, say plainly what was not checked. He reacts to what he sees, so show real things early and label stand-ins |

Claude's picks that he has seen working and not objected to, but never said yes to one by one: every island exists at once with the far ones asleep (see "How it is built"); a second flower picked puts the first in her hair; a toy takes her over and the finger then belongs to the toy; her front door is a cut to a room that stands beside the world.

**The three questions, answered by Oscar on 2026-11-27:**

1. What opens the brambles on the bridge to the meadow? **The watering can, for now** ("for now it is").
2. The hookshot and the riding gates. **Try the hookshot** ("we could have the hookshot lol. we could try it it would be funny if it works out"). So: build it as a try, and judge it by playing. Nothing was said about riding; the castle bridge stays plain until he says.
3. Is the adventure still the spine? **Yes.** The world to play in is what the adventure runs through; the thread (dream, egg, warm thing, hatching, fruit, riding, the castle's flowers, the rainbow, home) is to be put back in.

**Built the same day, on his "go ahead with building":**

- **Flippers and a snorkel** (his idea: "flippers + snorkle somewhere that allows us to enter some waters"). The otter in the meadow's pool dives and brings them up; she holds them over her head (`gift` in `gear.js`), and from then on **light water** is a floor for her: she swims, up to her shoulders, the mask on her face, slower; the unicorn paddles along. Light water so far: the pool under the waterfall, the village pond, the flamingos' pond. The dark sea stays shut, so bridges and gates keep their meaning. (`S.water`, `S.gear`, `stepMask` in `paper.js`.) **Since 2026-12-04 light water needs no snorkel** (Oscar: "we need to snorkle right now to be able to enter the water in meadow island to reach the waterfall cave. lets not do that"): she swims in the pool, the pond and the cave's way in without it, and dives for the pond's secret; the mask shows only once she has the snorkel. The bathing bay has a sandy shelf (`S.water(..., shelf)`): she goes in deeper step by step, no jump or splash.
- **The cave behind the waterfall** (`set-grot.js`): swim under the fall and she is in it. Lilac stone, six crystals that each sing a note and glow, a chest. A tap on the chest: it opens, and **the hookshot** is hers.
- **The gap in the bridge to the beach** (`hookGap` in `gear.js`): the planks are gone in the middle; a post with a golden ring stands at each lip. A tap on a post without the hookshot shows what is wanted; with it she throws the hook to the far post and is pulled over in an arc, the unicorn flying after. Both ways, every time.
- So the adventure's chain of tools was: **watering can (brambles) -> snorkel (from the otter) -> hookshot (in the cave) -> the beach** (changed on 2026-11-29: see "The story without the hookshot").
- A start by a direct link (`?set=strand` and the others) has both tools and open brambles, but the gap stays a gap, so the hookshot can be tried at once: from the beach link walk north onto the bridge and tap the post.
**The story's first act, built 2026-11-27** (the thread put back in, from the start to the hatching; `tests/t-paper-play.mjs`, parts `egg`, `witch`, `hatch`):

- **It begins at the beginning** (`set-huis.js`, `dream` in `story.js`): night at home, both sisters asleep, the shared dream of an egg that hatches in a paper cloud, then morning. No unicorn yet. The sister button (her sister's face) swaps Anna and Fenna; the other one sleeps at home. The bare link starts here; `?set=...` still looks at one island with everything open.
- **The mirror in the bedroom** (2026-11-29, Oscar: "a mirror where we can change the hair style, hair color and also gender for the active character", so friends' children can play themselves): a standing mirror against the back wall beside Fenna's bed (the room is wider for it: 7.2 instead of 5.4, the beds a little closer to the lamp); she shows in its glass when she comes near; a tap opens a sheet like the shop's (`mirrorui.js`), pictures only: girl or boy (a T-shirt and blue shorts; a bought dress colours the shirt), five skins, six ways to wear her hair (ponytail, two bunches, short, long, curls, a bun), glasses, seven hair colours. Each sister keeps her own look, saved with the game. The look is colours and pieces on the doll's same joints (`kids.js` `setLook`), so every pose, ride, bed and dance follows; the default draws today's Anna and Fenna pixel for pixel. Sheet: `paper/looks.html`; test: `tests/t-paper-mirror.mjs`. **The rocking unicorn** (hobbel.js, Oscar: something for the free corner left of Anna's bed): a paper card on wooden rockers; a tap and she climbs on in her riding pose, pushing in time (stick, arrows, a finger beside her) rocks it high, it neighs at the top of a big rock, a tap on her hops her off; her unicorn waits beside it.
- **The sisters play together** (2026-11-29, Oscar: "more moments/interactions where both girls are doing something ... throughout the game"; besides the seesaw, the tower and the feast): her sister comes running by herself when the girl starts, and runs home to bed after (`sister.js`: one moment has her at a time; off the island she is in bed at once). **Snow:** her first snowball and her sister comes; she scoops her own, answers every throw with one back (walking on dodges it), plops down giggling when hit, now and then hops out of the way. **Meadow trampoline:** she climbs on from the other side and bounces too; whoever lands while the other is down in the mat throws her up extra high. **Forest picnic:** she sits across the cloth and eats an apple or a nut along with her. A tap on her sister while she is out: a hello. Test: `tests/t-paper-sisters.mjs`.
- **The egg's cave** (`set-hol.js`): in through the dark mouth in the forest's rock. Three things to work out (light three mushrooms and the vines lift; roll the stone onto its plate and the stone door sinks; lift the three stones out of the groove so the water runs to the wilted flower: it drinks, stands up and blooms, and the petal door opens (Oscar, 2026-11-29: the sunbeam on a crystal was too hard for the girls)), and the egg in its nest. From then on the egg hops along behind her (`quest.stage` `'ei'`).
- **The witch of the forest** (`folk.js`, in the clearing): before the egg only her pot stands there, cold and empty (Oscar: she should only appear once we have the egg); when she first comes near with the egg, the witch appears in a puff of stars and shows what her potion wants: a flower, an apple and water from the can. With all three in the pot it boils over in stars and the potion is hers. **The brambles on the bridge to the meadow now bloom for the potion, not for the can.**
- **The egg hatches** (`star` in `critters2.js`, on the meadow): a warm little star sleeps on the hill until the egg comes along; then it is shy and hops away twice (hill top, lower down, by the crossing). The third time it stays, flies to the egg and circles it; the egg cracks, opens, and the unicorn is there and follows her. The hatching is a moment to watch: she stands still facing the egg while the camera pushes in low and close (the meadow's span 15 to 6), and glides back a little after the unicorn is out.
- **Musicians**: a guitar girl on the beach, a harpist hidden in the forest, a flute boy on the meadow's east lawn by the sleeping giant, a trumpeter at the castle gate; each silent until tapped.
- So the chain is now: **dream -> egg cave -> witch's potion (brambles) -> the meadow: the star hatches the egg -> snorkel -> hookshot -> the beach.**
**Oscar's round of 2026-11-27 (afternoon), built the same day** (each in its own commit on `paper`; tests in `tests/t-paper-play.mjs`):

- **Sound:** the background drone is off (`DRONE` in `paper.js`; the chord still moves silently for the musicians).
- **Village:** the duck pond has a pebble rim, a deeper middle, lily pads and ripples; grandma sits on the bench, not in it; the farm is one dug bed with seed rows, and a pulled carrot goes into her hand to give away; the seesaw stands on the sand and her sister comes running to ride the other end; the stall's fruit and the picnic's food are paper cards; **coins** (a row of paper coins at the top, no numbers; lying about, from a shaken tree, and as a reward the first time for a few story moments) and **the clothes shop** (a rack on the green by the square: the eleven things to wear with their prices in coins).
- **Every island its own companion**, who never leaves its island (`companion.js`): the dog in the village (it waits at the edge when she goes over a bridge), the lamb on the meadow, the fawn in the forest, the crab on the beach, the little dragon at the castle.
- **Shaking a tree** (any tree, any island): mostly fruit (apple or pinecone, to pick up and give), sometimes a caterpillar on a thread, now and then a sock, a boot or a coin, and very rarely a birdwatcher tumbles out.
- **Forest:** the witch has her own little house (lilac, crooked roof, pumpkins) south of the picnic's glade; the squirrels really climb; at the picnic she can eat apples and crack nuts; at the harp she sits and listens as long as she likes and the forest's animals come and listen too; **the treehouse** in the big oak (4 steps up; a rope ladder climbed with the camera low on the grass looking up; a telescope that shows the other islands) and **the zipline** from it back to the village; the egg's cave is four big rooms that each hide the next, and the stone rolls in two directions to a plate off its line.
- **Bedroom and dream:** drawn paper blankets fitted to each sleeper (face free); a round cloud like his picture, higher, its bubbles above the girls' heads; the egg in the dream (and on the meadow) cracks, confetti, and the baby is there.
- **Coins, all round** (his yes, the same evening): 21 coins lie about the village, forest, meadow, beach and castle, and a coin comes the first time for: the egg found, the hatching, the potion, each of the cave's three puzzles, the hookshot's chest, the otter's snorkel, the first zipline ride, the first somersault on the seesaw, the first carrot fed, everyone at the harp, everyone at the picnic (`S.coins.reward` with its own key). Still to do: a camera push-in for buying.

**The story's second act, built 2026-11-27 (evening)** (Oscar: "once we have the grown unicorn, can we ride it? we need to add quest where we find wings for it and then we can fly it"; tests `ride`, `wings`, `fly`, `savewings`):

- **Growing:** the rainbow tree in the rainbow island's middle (pastel crown, rainbow fruit hanging under it; `rainbowTree` in `wonders.js`). Shaken, it drops a rainbow fruit; given to the baby unicorn she grows into the big unicorn (a moment with the camera close). The story stage stays `'baby'`; growing, wings and feathers live in `gear` (`grown`, `wings`, `feathers`), saved with the rest.
- **Riding:** with the big unicorn, a round button bottom right (her head) puts the girl on its back and takes her off again; riding is a way of walking (faster), not a toy; a toy or a door gets her off first.
- **The wings:** once grown, the owl (forest), the gull (beach) and the parrot (rainbow island; the castle is reached only by flying, so its feather could not be there) each let a feather drift down at a tap (again while it is still missing); feathers she has show after her coins; the witch, her potion done, wants all three and brews them into wings (`FIGS.groot` has no wing, `FIGS.grown` its folded wing).
- **Flying:** riding with wings, a second button (the wings) takes them up high with big paper wings beating, the camera wide; in the air a tap is only where to fly, over the water too, over the outdoor islands only, no doors; the same button lands on the nearest ground. While flying it is the only button.
- `?set=...` links start with a grown, winged unicorn, so flying can be tried at once.

- Still ideas: a lagoon at the beach out to the seal's rock; a spot of bubbles where she dives into a cut-paper sea seen from the side; more things for the hookshot to catch (he said it would be funny if it works out: tell me what it should grab).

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
- The drawing sheets for the new cards are paper/cards4.html and paper/cards5.html, for Oscar to look at.

## The castle: the end of the story (Oscar, 2026-11-28)

"for the castle ... its like the end of the game and right now we can sit on the throne in the castle and thats it? ... take
some inspiration from paper mario games ... some puzzles (appropriate for my daughters of course). and some sort of magical
interaction (dont rush it please). and then like a feast with all the characters from the entire world. and the girls dancing
... and then they get tired and fall asleep. and the unicorn flies them home and brings them to bed. and then a new cycle
starts where they dream about an egg."

How it goes (first version, 2026-11-28; each step is something she does, never something to read):

1. **The hall is asleep.** In through the castle's gate: the great hall is pale and quiet, the banners grey. At the back a tall
   golden door with three empty star-shaped sockets above it. Somewhere a little castle kitten.
2. **Three small puzzles, each a star for the door** (toddler-sized: no fail, no timer, everything answers a touch):
   - *The crooked paintings*: three portraits (her unicorn, the little dragon, the peacock) hang askew or upside down; a tap
     turns one a quarter; when all three hang straight their faces smile and a star flies to the door.
   - *The shapes*: a star, a heart and a moon, paper blocks lying about the hall; three stands with the same shapes on top.
     She carries a block (a tap) to a stand (a tap): the right one clicks in with a sparkle, a wrong one wobbles and waits.
   - *The kitten*: hides behind one of three things (a big vase, a chest, a curtain) with its tail peeking out; a tap there
     and out it pops; three times found and it brings her the last star.
3. **The magic.** With three stars in, the golden door swings open: up to the top of the tower, at night under a sky full of
   paper stars. Her unicorn's horn glows. One star shines brighter: she taps it, and a line of light runs to the next that
   lights up; star by star she draws a big unicorn in the sky. Then it comes alive: a shooting star, the picture glows, magic
   rains down, and the camera goes far up and back.
4. **The feast.** Back in the hall everything unfolds like a pop-up book: colour runs into the banners, a long table rises
   from the floor, and one by one everybody from the islands pops up round it (the baker, the painter, the musicians, the
   shopkeeper, the witch, the gardener, the fisherman, grandma, the ice cream man, the candy floss lady, animals...). Food
   on the table to tap and eat. Her sister is there too.
5. **Dance mode.** A tap on the music box: a happy dance tune, and everybody dances (hops, turns, sways); when the music
   stops, everybody freezes (a freeze dance); a tap and it plays again. After a few dances: yawns.
6. **Home to bed.** The candles go low; the girls sit by the fire and their eyes close. The picture dips to dark. Their
   unicorn flies them home through the night, slowly, over the sea and the islands (a wide, quiet shot), to the house and
   into bed. A dream cloud: a new egg. The story begins again (her clothes, coins and tools stay; the unicorn will hatch and
   grow again).

**Second version (Oscar, 2026-11-28):** "the castle when entering needs some sort of hall with some characters with
funny/cute interactions (like a knight, a jester, a lady). then a room that leads into the treasure room with some coins ...
and then a door to a stairway ... maybe circular stairs ... with a camera movement we should get a sense of scale that we are
really going to climb up some tower. then everytime we go up a part we need to do some puzzle. maybe it gives us a key to open
a gate ... right now we just have a room with three puzzles in there and its cramped and difficult to click on things because
the unicorn is in the way ... the dance should really be like all the characters forming an audience cheering for our main
characters (the girls, the witch, the unicorn) dancing in the middle". So the castle is now four rooms in a row:

1. **The great hall** (set-kasteelzaal.js): the knight, the jester and the lady, each with three funny things that come one
   tap after the other (the knight's visor clangs shut and he stumbles about blind; the jester cartwheels and walks on his
   hands; the lady blows a kiss and a heart floats over to her). The golden door at the back opens when she comes near.
2. **The treasure room** (set-schatkamer.js): heaps of gold that slide and jingle, three chests that fly open and give coins
   (full again every story round), a crown that floats onto her head, gems that ring. A little door at the back.
3. **The stair** (set-kasteeltrap.js): a round tower cut open at the front, a spiral of steps round an open well, four turns
   high. Coming in, the camera looks up the whole tower and back down to her. Her unicorn waits at the bottom, by the door.
   A portcullis at the start of turns 2, 3 and 4; a puzzle on each landing gives the key (the paintings, the kitten, the
   shapes, which go into the last gate's lock themselves); the key flies in, turns, the gate rattles up and the camera looks
   up the next turn. The steps over each other are floor only near her height (paper.js floorAt `band`), and the steps in
   front, higher than she is, fold out of the camera's way.
4. **The top** (set-kasteeltoren.js): the magic, as before. Then straight to the hall: the feast unfolds.
5. **The party** (2026-12-03, Oscar: "combining the feast and the dance"): the tables and the food stay, nobody eats; the
   music starts as soon as the hall has unfolded and everybody dances where they stand (placed so nobody is inside a table).
   In the middle the girls and the two unicorns, the witch by the table. Each of the girls and the witch gets a solo at the
   front and centre while everybody cheers (ours: two flips, a headspin, a twirl into the air and a cartwheel down). In the
   film all three in one dance; with the music box one a dance in turn, freeze when the music stops, three dances, then the
   sleepy end as before. Also that day: the last line of the stars waits for a tap on the first star; the girls hop on and
   off the unicorns in an arc instead of at once; at home the quiet room lasts a few seconds longer before the dream.

**Third version (Oscar, 2026-11-28, after playing it):** the courtyard "feels random"; the hall "small and besides the three
characters not much to do. maybe lift the camera"; "the gold piles ... should be paper style. and when we interact we get
coin"; the crown and the chests paper style too; on the stair "the stairs in front of the camera just disappear which makes
it look weird. the puzzles are cramped. we should have like separate puzzle rooms and we get rewarded a key that we drag to
the gate"; "at the top, we should have a nice view of the island. the outline ... does in no way resemble a unicorn"; both
girls dancing, then asleep lying down, the unicorn flying (wings) them home, standing by the bed and walking out, "only then
do they start the dream. make sure it doesnt feel rushed". So:

- **The garden** (set-kasteel.js): one plan mirrored on the gate's axis: a round court with the golden ball, a long avenue
  south, a cross avenue east-west, two box-hedged rose beds in rows, cones lining the avenue, the peacock's checkerboard lawn
  west and the carousel east, cypresses in pairs.
- **The hall**: a higher camera; the king on his throne (cards6.js `koning`, drawn sitting: a tap and he waves, laughs, dozes
  off); her own little chair beside the dais (she sits, a fanfare, the king waves, the castle's people bow); at the feast the
  throne stands at the head of the hall and he claps along and dozes off at the end; the chandelier swings at a tap.
- **The treasure room**: gold heaps of stepped gold card with paper coins, a coin a tap (five a heap each story round); paper
  chests; the shop's paper crown, worn as part of her drawing while she twirls. The unicorn waits by the door.
- **The stair**: a higher camera following her up, so no step folds away (one hanging right over her goes see-through). A
  door on each landing to a puzzle room of its own (set-kasteelpuzzel.js: the paintings, the kitten, the shape box; on 2026-11-29 Oscar swapped the last two for the story blocks, egg to baby in order, and a footstool pushed against a toy chest as a step up to a key on a high shelf; on 2026-12-04, "maybe a second object to push would be nice ... its the last puzzle", a stair of three: the blue toy block against the taller chest, then the stool against the block, and the shelf a little lower so her hands reach the key); the
  puzzle gives a key in the gate's colour (castlekey.js), she carries it out and it is dragged with a finger to the lock (a
  tap on the gate does it too). Keys are `sleutel-k` in the purse, so they survive the door.
- **The top**: the first time up each round, a slow look from the castle's top over the garden and the sea; the stars draw
  her whole body, from her own drawing.
- **The ending**: slower everywhere (the feast unfolds in about eleven seconds, three dances of nine, a round of applause,
  a sleepy part of sixteen seconds, a flight of twenty-four); the girls lie asleep on red cushions (kids.js napL/napR); the
  wings beat on the flight; at home the unicorn stands by her bed, bends to her, and walks out before the dream begins.

## The story, second take (Oscar, 2026-11-28; built the night of 28 to 29 November)

Oscar: "the more i think about it the weaker the story feels ... there's no real purpose in going to the castle. no real
problem to solve". A first draft (a mama made of stars, growing on each island's food, the companions as wrong mamas) and
a second agent's ideas were turned down. What he decided, and what was built that night (each a commit of its own):

- **The baby stays a baby the whole game** ("my girls like the baby unicorn"; the big one takes too much room in the rooms)
  and **carries one girl** ("the baby unicorn can definitly carry one girl"): the ride button is her head from the moment
  she hatches; the witch's wings are little wings on the baby (`figures.js` `babyWings`, `wingAt`, `seat`). No growing:
  the rainbow fruit is just a fruit. Old saves where she had grown come back as the baby.
- **The grown unicorn is her mama**: a figure of the stage (`paper.js` `mama`, `S.mama()`), shown only where a set says.
- **The start as built**: the dream of the egg and the unicorn hatching, the egg's cave.
- **The giant pumpkin** (his pick from the ideas): the witch's growing potion went wrong in the night and one of her
  pumpkins, as big as a house, sits on the bridge to the meadow (`pumpkin.js`; the brambles are gone). Her **shrinking
  potion** wants, as he asked, **the red mushroom with white dots** (the forest's boar piglets root it up; it first stood in the clearing), **something only in the
  treehouse** (the tiniest acorn, which the squirrel picks out of its store in the treehouse room) and grandma's smallest
  button (`potion.js`, three new cards). What she finds flies into her row by the coins (it survives doors and saves); a
  tap on the witch and in it goes. She brews, tastes, and her own hat shrinks to a thimble for a while (`story.js`, four
  more witch frames). Poured over the pumpkin: it shrinks with a squeak and hops to the side of the bridge.
- **The hatching: putting the sun to bed** (his pick): a nest on the meadow hill's top glows while the egg is still to be
  brought; the egg hops in; by day a big paper sun with a sleepy face hangs over the sea behind the hill and three taps put
  it to bed (the sky button works too); in the dark the egg glows, wobbles, cracks, and the baby is there (`hatch.js`).
- **The look up** (his idea): then the camera looks out east with them, low, at the stars and the castle far off with a warm
  light at the top of its keep; she wags, hops, tries to fly there and plops on her bottom. That is why the castle, and
  why wings. Then morning.
- **The feathers** (his yes to the episodes, `feathers.js`): on the beach the gull steals her ice cream and sits with it on
  the red parasol by the cart; scared, it drops it and its feather. On the candy island the parrot plays back what she
  drums on four candy drums; after three tunes its feather comes. The owl's is still a tap.
- **The end** (his words: "at the top of the castle tower in the end we make the mama grown unicorn appear. she lands next
  to us. then baby and moma take anna and fenna down for the feast and dancing"): when the stars' picture comes alive,
  mama steps out of it and glides down to the tower beside her baby; they nuzzle; the sister comes up the stair; one girl
  on each unicorn, they fly down to the feast. Mama stands beside the king and dances in the middle.
- **Falling asleep is new** ("i dont like how right now there appear like red beds all of a sudden and the fallping asleep
  is looking wierd ... we could even play with camera"): no cushions and no lying cards; the girls sit down at mama's
  feet, lean on each other and fall asleep under her bent head, the baby close by, the ring nods off, and the camera rises
  slowly from close and low up over the whole candle-lit hall. Then mama and the baby fly them home, one girl each; at home
  both stand by the bed and walk out, and the dream comes.

Tests: `tests/t-paper-story.mjs` (`ONLY=hatch|potion|feathers`, pressing things where they are on the 750 x 313 screen),
`tests/t-paper-ending.mjs` (`ONLY=tower|sleep`), `tests/t-paper-round.mjs` (an old save from when she grew; the falling-asleep
point; a second story round in the same sitting). The old `witch` and `hatch` parts of `t-paper-play.mjs` are gone (they
tested the brambles and the star). Every story point in the `?test` book loads.

Fixed after checking it as she meets it: the pumpkin is only small once the potion is poured (a reload no longer skips it);
a second round in one sitting starts clean (pumpkin, sun, the tower's stars, the parrot's count); night hatches the egg
only near the nest; if day comes back before it hatches, the sun comes up again; the witch takes the three things only when
all three are found (till then she shows what is missing); a tap on the gull while its feather is wanted shows an ice
cream above it, a tap on the parrot makes the drums play a little by themselves; every tune the parrot copies counts.

The full `t-paper-play.mjs` run: 415 ok. What fails also fails on the code from before that night (the swing's flings, the
hen and the ducks; the house's doorstep lands in the same place on both) or is by design (the trumpeter at the castle can
only be flown to); the treasure-room coins were not compared.

**Redone on 2026-11-29 after Oscar played it** ("theres no kind of indication that its related to the potion at all";
"the sun appears blurred"; "the hatching is way too fast and doesnt feel magical"; "when looking up the sky its not
clear at all what we are looking for/at"; "shes too far in front and her legs need to go down a bit"):

- **Thought bubbles** (`bubble.js`): a paper cloud card with a picture in it, over somebody's head, as sharp as she is.
- **The pumpkin** is a paper honeycomb pumpkin, big and small (card slices round its middle). Tapped without the potion she
  walks up, bonk, and thinks of the potion. With it, the camera comes close, the bottle floats out of her hands up over the
  pumpkin and tips, pink drops fall on it, it sparkles, and then it shrinks.
- **The witch shows what the potion does**: the camera comes close; she takes off her hat and puts it on the ground, tips
  the bottle over it, and it shrinks to a thimble; then she thinks of the big pumpkin (a bubble); then she pops the little
  hat on and gives the potion (`story.js` four hatless witch frames and her hat as a card).
- **The sun** hangs close behind the hill's top, sharp, with a face: the first tap it yawns, the second its eyes close,
  the third a paper cloud tucks it in and down it goes.
- **The hatching** takes about twelve seconds: fireflies circle the nest, a music box, the egg glows in heartbeats, rocks
  three times, cracks with light shining out, the horn and ears peep out, then a flash and the baby.
- **The look up**: she wags and a bubble over her shows the castle; a whoosh and a cut to the real castle from the sea, its
  window glowing warm; a cut back; she tries to fly, plops down, and a bubble shows wings. (The castle says where its keep
  is: `S.shared.keepAt`.)
- **Riding** has its own pose (`kids.js` 'ride'): astride, the near leg hanging down the unicorn's side, sitting further
  back.

**And again on 2026-11-29** ("make it smoothly fall down from above ... no need to show the castle yet ... add like a mountain
thing we can climb ... a constellation lighting up one star at a time ... the unicorn shown the thinking bubble with the
wings ... the wings are not cute"):

- The sun is lowered in from above on its thread when the egg is in the nest, and sinks at an even pace, a little per tap.
- After the hatching no castle: the baby hops, a heart, and the morning comes.
- **The mountain** (`set-wei.js`, `mountain.js`): the waterfall's cliff can be climbed, stone steps up its east side, ledge
  by ledge (its old invisible wall is gone). At the top, evening comes, she and her unicorn stand with their backs to us, the
  camera low behind them, and star by star (a note each) her mama's unicorn lights up in the sky; then the day comes back.
- **No see-through figures** (Oscar, 2026-12-01: "since when do we get transparancy when character is behind something? i
  never asked for it"). A pale copy of her showing through rocks and walls was added for his "the character dissapears behind
  stairs and mountain parts" and is gone again: where she is hidden, fix the camera or the set. The climb's three shots look
  up a little less steeply for it; `tests/t-paper-mountain-hidden.mjs` measures how much of her the mountain hides, up and down.
- **The star picture** (`constellation.js`, his: "the constellation self intersects and doenst look like a unicorn at all"):
  16 stars round mama's own outline in order (horn, nose, chin, chest, front leg, belly, hind leg, tail, back, ear), so
  the lines never cross; when the last one is lit her drawing glows in faintly inside. The same picture on the castle's tower.
- ~~**At the meadow's east end**, while she has no wings, the baby looks east and thinks of wings (a bubble).~~ Gone, with
  its lookout of planks (Oscar, 2026-12-01: "it looks like a jetty but it doesnt behave as such. get rid of that lookout. its
  no longer part of the storyline"). The meadow's one jetty is the rustic one in the south-east.
- **Round wings** everywhere (`wing.js`): the folded ones on the drawings, the beating ones, the fly button, the bubble.

**Meeting the witch, 2026-11-29** (Oscar: "the mushroom in the forest after getting the egg is way too easy to find ... paths
meet but nothings there. when having picked up the mushroom and getting close to witch it is automatically given to her and
things just happen so fast its difficult to understand. i think the things to find for the witch should not be findable
before we have encountered the witch. and encountering her should have some special cinematic elements to it ... then she
should have thinking bubbles for the items we need one by one. and when we come back to her later, the missing items could
be shown like they are now"):

- **Nothing for the potion before she has met the witch** (`gear.metWitch`, saved first, cleared each new round; an old save
  with a find or the potion counts as met). Before that, the piglets only squeal, the squirrel only hops, grandma only waves,
  and a bonk on the pumpkin makes her think of the witch (her card in a bubble), not of a potion she has never seen.
- **The first meeting is a little film** (`folk.js` witch, mode `meet`, about 14 seconds): dark film bars slide in and the
  buttons step aside (any toy with `cinema: true`, `paper.js` `filmBars`); she walks to the front of the pot; the house's
  window glows and the chimney puffs lilac; the cold pot lights itself, bubbles, and six notes rise; pop, the witch jumps out
  of the pot and lands beside it, glad to see the egg; the camera steps back and she thinks of the three things one bubble at
  a time, **each thing beside who has it** (`potion.js` WISH: the mushroom and a piglet, the acorn and the squirrel, the
  button and grandma).
- **The mushroom** is rooted up by the boar piglets (a tap on them: snouts in the earth, earth flies, pop, the red mushroom,
  and it flies to her row). The clearing where the paths meet is empty again: something for it is still to be picked.
- **Coming back** she hops and shows what is still missing as cards over the pot, as before. With all three in her row she
  beckons; a tap and she walks to the front of the pot, the film bars come, and each thing flies from her up into the pot one
  by one (a splash, a new colour) before the brewing; the whole potion-making is in film bars.
- Story points: "The witch, with the egg (meeting her)" and "The witch met: nothing found yet". Test: `t-paper-story.mjs`
  `ONLY=potion`.

**The forest's crossing, 2026-11-29** (Oscar: "a signpost would be nice but it needs more. its just a weird place. you can
redesign some paths and whatnot"): the bridge path used to end at a bare lawn, the cave path began again beside it, and the
stones east began in the trees. Now (`crossing.js`, `set-bos.js`):

- **The old silver beech** stands in the middle of a round clearing in a ring of trodden earth, and every path starts at the
  ring: from the bridge, up to the cave, stones west to the cabin and **on to the witch's corner** (her place had no way to
  it), and stones east to the orchard (and on to the oak as before). No trees in front of it on the camera's side, and a shot
  of its own that comes a little closer.
- **A signpost** at its foot, one paper card: four boards with pictures, no words: the egg (the cave), the witch's hat, the
  treehouse, a little house (the village).
- **Hide and seek** (the forest's "hide and seek in the bushes", whose bushes stood there as grey balls): a tap on the beech
  and she turns her back, leans on the trunk and counts ten notes, the camera close on her, while her sister runs in and
  crouches behind one of the four bushes round the clearing. Near the right bush it rustles and the top of her head peeks
  over. A tap on a bush: she walks over and looks; the wrong one, a little bird flutters out and her sister giggles and
  peeks; the right one, her sister jumps up laughing (a coin the first time). She waits by the beech for another round, and
  runs home when the girl walks off. Test: `t-paper-story.mjs` `ONLY=crossing`.

**Not done yet, or to look at:**

- The storyboard page from the evening shows the old star story; it is stale.
- New cards were drawn in code that night (mushroom, acorn, button, the witch's tiny hat, the baby's folded wings, the sun's
  face): worth a look on the sheets, and helpers may redraw them per STYLE.md.
- The sky look's camera was tuned on the 750 x 313 phone picture: the castle sits at the left, partly behind a tree.
- The dream is as built (Oscar: keep it); nothing in it points to the hill yet, only the nest's glow does.
- Whether mama should stay somewhere in the world after the first round (now she is only at the castle's end).

## The story without the hookshot (Oscar, 2026-11-29)

Oscar: "the part on the meadow with the hookshot is fucked. no hint at all for the kids they need to enter the waterfall.
also, we get two items really close after one another. the hookshot is only used once ... every island has something
memorable. and every item is memorable." Of the proposed story line he kept everything but the hookshot ("i dont like the
hookshot i guess. but the snorkle at the red cross yeah"), wanted "something else to be able to use the boat", found the
proposed secrets for the waterfall cave lame, and asked for a side view when diving. Built that day:

- **The gap in the beach bridge**: red and white tape at each lip; a tap and she climbs on her baby, who leaps it with her
  in a big arc (`leapGap` in `gear.js`). Before the hatching she looks at the gap and thinks of the baby.
- **The snorkel** lies in the red cross's treasure on the beach (`beach2.js`), not with the otter any more.
- **The boat has no oars** (`boat.js`): a tap and she walks out and thinks of them under the waves (a bubble).
- **The dive** (`set-duik.js`, a room seen from the side): with the snorkel she swims onto the ring of bubbles by the
  pier's head in the bathing bay. Under the pier: cut-paper water in layers, light from the surface, the pier's posts
  with weed and mussels, seaweed that sways harder at a tap, a school of fish that darts apart, a clam with a pearl (a
  coin, once). She swims with the stick, the arrows or a finger beside her, lying along the water, mask on; the baby
  paddles after her. A crab sits on one oar and a ray lies on the other until tapped; she takes both, and swims up at
  the surface to be back at the beach. Now the boat goes.
- **The owl's feather** comes at night (`owlHoots` in `feathers.js`): by day she thinks of the moon and the sky button
  wiggles; at night the girl hoots back to her three times.
- **What is next** (changed 2026-11-30, Oscar: the baby's hint at every tap was "too easy"): the fortune-teller cat in her
  purple hut in the village (`fortune.js`, `set-kat.js`) shows it in her crystal ball: the egg, the night, the treasure, the
  oars, the boat, the missing bird, the witch, the castle (`houseHint` in `paper.js`). A tap on the baby gives no hint.
- **The waterfall cave** keeps its crystals; its chest gives coins. Its secret (2026-12-01): the giant's bell, see below.
- So the chain is now: **dream -> egg cave -> witch's potion (pumpkin) -> the meadow: the sun to bed, the hatching -> the
  baby leaps the gap -> the beach: the treasure (snorkel) -> the dive (oars) -> the boat and the rings -> the candy island
  -> three feathers (gull, parrot, owl at night) -> wings -> the castle.**
- Not done yet: the snorkel's other dives (the village pond: the fisherman's lost boot), the otter showing the way under
  the waterfall, the cave's secret. Test: `tests/t-paper-dive.mjs` (`ONLY=gap|snorkel|dive|owl|hint`).

## The parrot takes the oar (Oscar, 2026-11-30)

He did not like the feather quest: all three feathers could be found at once after the hatching, nothing kept her on the
candy island, and the witch only came in at the end. The plan he liked: something starts on the candy island and she
cannot leave till she has it; the feather there makes her think of the witch; the witch tries it, shows one feather is not
enough, and sends her for the gull's and the owl's. Built so far, as a prototype he approved ("the stealing the oar part
is awesome"):
- **The boat is cut from card and has one oar** (`boat.js`): painted card sides with white cut edges, the bow swept up, a
  floor and two seats; she rows with one oar on her side. Under the pier there is one oar too, under the crab (`set-duik.js`).
- **The grab** (`parrotoar.js`): when she comes near the boat at the candy island's jetty while the parrot's feather is
  wanted, the camera goes to the boat: the parrot tugs the oar out, tumbles over backwards, and drags it (it is twice its
  size) walking backwards to the candy drums, now by the jetty.
- **The drums**: it plays them with the oar held by its end, swung up over its head and slammed on the drum two along. She
  plays a tune, it bonks it back; after the third it drags the oar to the boat, shoves it in, and its feather drifts down.
  Till then a tap on the boat makes her think of the parrot (`gear.parrotOar`, cleared each round).
- **The parrot's feather points to the witch** (`paper.js` featherFloat): picked up, her baby sniffs it and floats up off
  the ground, wobbling, plops down, and thinks of the witch. The drum game alone no longer gives the feather: only the oar.
- **The witch tries it** (`folk.js`, mode `try`, a film of about 15 s): coming near her with it starts it. In goes the
  feather, the pot boils red, and the baby gets ONE little wing: it flaps, goes round in circles a little off the ground,
  and plops on its bottom. The wing goes poof, she laughs, the feather hops back out to her, and in the steam she shows
  the two still missing, each with its bird over it: the owl and the gull (`gear.wingTry`, cleared each round).
- **Only then** are the gull's and the owl's feathers wanted (an old save with two feathers already goes on). The next
  thing (the cat's crystal ball): the parrot, the witch, the gull or the owl, the witch, the castle.
- So the chain is now: **... the boat and the rings -> the candy island: the parrot takes the oar, drums, gives it back
  with its feather -> the baby floats, thinks of the witch -> the witch's try: one wing -> the gull's and the owl's
  feathers -> the witch's wings -> the castle.**
- Tests: `tests/t-paper-parrotoar.mjs` and `tests/t-paper-witchtry.mjs` (`ONLY=float|try`), each records its videos.

## The story's thread, refined (Oscar, 2026-11-30; agreed, not built yet)

Oscar played it through: the start up to the hatching works, but after it things get unclear or weird. The rule from now
on: **first the problem is seen, then somebody thinks a cloud, and only then the answer.** Nobody gets a thing before they
know why they want it. And one wish carries the game after the hatching: **the baby wants to get to her mama** (her
stars, and at the end the castle's tower).

- **The witch's first meeting** (Oscar: she "doesnt even know what the problem is"): she **comes flying in on her
  broom** (not out of the pot), a loop, and lands by the pot, glad about the egg; then **both girls** each think of the
  giant pumpkin on the bridge (a cloud each); she looks at their clouds, gasps, hand over her mouth (her pumpkin!),
  scratches her chin under a "..." cloud, humming (was a swirl till 2026-12-04); **aha**: a star pings over her hat and the hat springs up; only then her three
  clouds, one by one, each beside who has it.
- **The pumpkin shrinks, and the witch comes to see**: on her broom, a happy loop over the bridge, and home again. So the
  kids know she can fly before they need flying.
- **The meadow: the hatching on top of the mountain** (Oscar's idea). The mountain is much higher, and the climb is a
  piece of its own with camera play (low under the cliff looking up, side-on on a ledge, wide over the meadow near the
  top). The nest is up there (its glow seen from below is the invitation; it leaves the hill). At the top: the egg in the
  nest, the sun lowered in on its thread and put to bed, evening, the hatching. Then **both girls hug the baby** (hearts,
  she nuzzles each). Then, from right there with the view, her mama's stars light up one by one. The last star comes
  loose as a shooting star and falls south, over the gap towards the beach: that is where to go, and why the baby dares
  the leap. Then morning.
- **The beach:** coming near the boat shows the cloud of the missing oar under the waves by itself (once). The 3D logs
  go. The spade is a big paper spade stuck upright by the sandcastle, red handle, one sparkle. She holds it by its grip
  in both hands, the blade out ahead of her above the sand (2026-12-01: "its just randomly floating next to her").
  Digging is one tap, one whole hole (Oscar: "when i had to dig three times for the treasure chest i was getting quite
  frustrated"): three scoops in a row, each the blade stamped in, levered up with a clump on it and the clump flung onto
  the heap; anywhere it can turn up a little surprise (a crab, a lost sock, a coin) and the tide fills the holes later.
  A tap on the red cross (without the spade she fetches it first) is a little film: the paper chest's lid shows on the
  second scoop, it pops out after the third, she sticks the spade in the sand, the lid lifts and opens on gold, and the
  snorkel flies to her. The stick and arrows walk without digging. A tap on her or the spade in her hands (a wide target) sticks it upright in the sand where she stands;
  taken off the beach, it is back by the sandcastle next time.
- **The dive:** the dive spot is cut-paper bubbles rising and popping in a ring. Taking the oar ends the dive by itself:
  she kicks up through a beam of light, splashes out and holds the oar over her head (the gift pose). She carries it on
  her shoulder, where it can be seen, to the boat and lays it in: clunk, the boat bobs, a sparkle.
- **The candy island: why wings.** When the island rises and throws them onto the rainbow's top, **mama flies by**:
  the big starlit unicorn glides across the sky, and the camera follows her all the way to the castle, high up where no
  boat can come, where she lands on top of the tower. Then back to the baby: she wants to go too. **She has no wings**, so
  no flapping: she rears up, stretches her neck after mama, kicks her front legs in the air, hops, and plops on her bottom.
  Both girls think of the witch on her broom.
- **The parrot** (Oscar: simpler than the drum game for the feather): it still takes the oar; when it is done it drops
  the oar in the boat, flies back over their heads and lets a feather go. The feather is big and falls like a real one,
  rocking left, right, left, right on its way down; it is hers by itself (in her row), and does nothing yet: no floating.
- **The witch's try**: she sees them and the sad baby; the girls' clouds (mama on the tower, the baby plopping); she
  thinks, **aha** with the feather, a spell, and the parrot's feather becomes little wings on the baby. She tries to fly,
  lifts a little, wobbles, and bops down. The witch shows they need more: the gull's and the owl's feathers.
- **The witch's steam shows each bird doing its trick**, so the kids know who to visit: the gull gliding on the wind
  by the lighthouse, the owl flying through the dark forest by night.
- **The gull: a chick that won't fly** (Oscar's pick, replacing the stolen ice cream). On the lighthouse's gallery a gull
  chick sits at the edge while its mama circles and calls. She climbs the lighthouse stair (a reason for that climb). The
  chick hops, flaps and drops onto a ledge just below; the girls lift it back. The trick is a gust: the wind flutters the
  flags and the lantern's pennant, and a chick lifted up into a gust soars off (a small timing skill, like the swing).
  The baby watches it glide and wags; mama gull lets a big feather rock down as thanks.
- **The owl: follow her by night** (Oscar's pick, replacing the three hoots). At night she has a lantern that lights a
  small round of the dark forest. The owl flies a little ahead, waits on a branch and hoots; she hoots back and the owl
  answers from the dark, then flies on (the hoots kept as the way to find her). On the way the lantern finds things:
  fireflies, glowing toadstools, a fox's eyes. The owl leads them to her nest of owlets, and a feather lies in it.
  The day hint stays: by day she sleeps and thinks of the moon, and the sky button wiggles.
  The lantern is simply in her hand when it is night in the forest while the owl's feather is wanted.
- **The castle stays as it is** (Oscar). With this the story's thread is complete; next is building it.
- **Built the same day** (each a commit of its own; stills in tests/tmp): the witch's meeting film with the broom, the girls'
  clouds, her gasp, thinking and aha (`folk.js`, `witchfly.js`, `t-paper-meet.mjs`), and her flight over the shrunk pumpkin
  (`pumpkin.js`); the higher mountain, the climb's shots, the hatching on top, the hug, mama's stars and the shooting star
  (`set-wei.js`, `hatch.js`, `mountain.js`, `t-paper-mountain.mjs`); the spade and the digging, the boat's own oar cloud, no
  logs (`beach2.js`, `boat.js`, `t-paper-dig.mjs`); paper bubbles, the way up out of the dive, the oar carried to the boat
  (`set-duik.js`, `oarcarry.js`, `t-paper-oarhome.mjs`); mama flying to the tower and the baby's plop (`mamafly.js`,
  `t-paper-mama.mjs`); the parrot's feather over her head (`parrotoar.js`, `t-paper-parrotfeather.mjs`); the witch's try
  (`folk.js`); the gull's chick (`gullchick.js`, `t-paper-gullchick.mjs`) and the owl's lantern walk (`feathers.js`,
  `t-paper-owlwalk.mjs`). Thought bubbles now end their last puff on the thinker's head, whatever their size.
- Not done yet: the witch's steam shows the gull and the owl standing over their feathers, not yet doing their tricks. The
  older `t-paper-story.mjs` parts (hatch on the hill, the meeting's old timings, the ice cream theft) are out of date.
- So the chain would be: **dream -> egg cave -> the pumpkin, the witch's aha, the potion -> the mountain: the sun to bed,
  the hatching, the hug, mama's stars, the shooting star -> the gap -> the beach: the boat's cloud, the treasure (snorkel)
  -> the dive (oar) -> the rings -> the rainbow's top -> mama flies to the tower -> the baby
  plops, the girls think of the witch -> the parrot, the oar, the falling feather -> the witch's try -> the gull chick on the
  lighthouse -> the owl through the dark forest -> the witch's wings -> the castle ...**

## A character to remember on the meadow, the beach and the candy island (Oscar, 2026-11-30)

Oscar: "i think meadow needs a memorable characters to interact with. so do beach and cnady island ... not necessarily for
story but jsut in general". Of the proposals, the three picks were built (none tied to the story):

- **The meadow's sleeping giant** (`giant.js`), lying in the grass on the south shore: hat fallen off, white beard, a mossy
  jumper with flowers on his belly, a big toe out of a hole in his boot. He breathes; close by he snores and a Z floats up.
  Nose: a twitch, a twitch, ATCHOO, petals everywhere and everybody near jumps. Belly: it rumbles and a little blue bird pops
  out of his beard for a loop. Toes: his toe wiggles and he giggles. He never wakes (until the bell, 2026-12-01: below). (2026-11-30: a tap on his belly now
  has her climb up and bounce on it four times first, a tap while she bounces one more; he lies flat, no turning after the
  camera; moved in so his hat is on the grass. The bounce is a fixed little film, not the trampoline's timed bounce.)
- **Captain Ko** (`captain.js`) on his little ship stuck tilted in the sand north of the lighthouse path. A tap on him: his
  brass horn, a wave of his hat and a laugh, a look through his telescope. The wheel spins and the ship rocks; the cannon
  goes boom in confetti.
- **The giant gummy bear** (`gummy.js`) in a pond of lemonade in the candy island's south, lemon slices floating. A tap: he
  jiggles. The bowl of sweets beside the pond: she takes one, gives it to him, he gobbles it and turns its colour (red,
  green, yellow, rainbow). His head: she climbs up and slides down his tummy into the lemonade. (2026-11-30: moved to the
  south-east, out from in front of the new painting corner; the bowl is a paper card of paper gummies.)
  (2026-11-30, Oscar: "i can not enter the yellow patch ... i want to be able to hug the large gummy": the lemonade is a
  shallow bathing place, she wades in ankle-deep (`S.water(h, pts, true, wade)`); a tap on him or walking into him is a hug:
  he shuts his eyes, lifts her into his arms with his paws round her back, squishes, hearts. His old tap-jiggle is in the hug.)
- **The gumball machine** (`gumball.js`, 2026-11-30, Oscar: the round white place in front of the rainbow "feels kinda empty"):
  a red machine with a glass globe of gumballs at the back of the place, off the line to the rainbow. A tap or walking into
  its front: she turns the crank and a gumball rolls out across the place, a real little ball (`dog.js` ball: rolls, bounces,
  walking into it nudges it; six at most, a seventh puffs the oldest). A tap on a gumball: she chews it and blows a bubble of
  its colour that swells until it lifts her off her feet, POP, down she comes giggling. Test: `ONLY=gumball`.
- **The painting corner** on the candy island (2026-11-30, `wonders.js` paint): a sheet of paper taped to the ground, red,
  yellow and blue paint at one side, water at the other. Long trails; red, yellow and blue mix (blue over yellow: green);
  the water washes her feet clean.
- **Feet on the paper** (2026-11-30): figures stand on the flat card drawn under them (`topAt` in `paper.js`), so paths,
  planks and steps no longer swallow their feet. Only cards made with `slab()` count: logs or boxes used as a floor do not.
- Test: `tests/t-paper-characters.mjs` (`ONLY=giant|captain|gummy`). Not heard by ear: the snore, sneeze, foghorn, cannon.

## The giant's bell (Oscar, 2026-12-01)

Oscar: "there is the waterfall. and there is a hidden cave in it. in it we should find a special bell. we should have the
fanfare when picking it up and bell icon in top left next to the number of coins ... with the bell we should be able to wake
up the giant. and then we should have some insane, magical interaction with it ... like being thrown really high up in the
air and coming down with a parachute ... this is not something part of the story but just a special hidden reward."

- **The bell** lies in the waterfall cave's chest (`set-grot.js`; Oscar, the same evening: "the bell should be in the
  treasure chest. get rid of the crystals that can be tapped"): a gold light leaks round the lid and now and then a silent
  sparkle. A tap: the lid flies open and the bell rises out of it in the acorn's gift film (`giftFilm` in potion.js, with
  `spec`, `scale`, `shot`, `hold`, `done`; wider here, he felt it cut off at the sides), the fanfare; then five coins once.
  `gear.bell`, saved; it stays through a new round. Her row shows it right after the coin count (`showCoins`); a tap on it
  there rings it anywhere, and near the giant wakes him. The crystals are gone.
- **Waking** (`giant.js`, his second round: "clicking on the giant somewhere, we should get like a movie where we walk to
  a fixed spot, the bell flies a bit into the air near/above giants face, it then wiggles left right and rings. then the
  giant should awake. but awake giant should not remain lying down. he should get up ... we can just make him sort of
  dissapear and appear with smoke"): with the bell any tap on him is the film. She walks to her spot in front of him and
  holds up her hands; the bell flies up over his face, wiggles and rings, and flies back into her row. He twitches, yawns
  (a foghorn), opens his eyes, and in a big puff of paper smoke (`PUFF`) he is up: `GIANT_UP`, a front view 6.2 tall,
  his hat back on his head, his arms paper arms on brass pins at his shoulders (`GIANT_ARM`, `SHOULDERS`), and waves.
  Lying, he wears his hat (Oscar: "make it look like the giant is actually wearing the hat"): the beanie pulled over the
  crown of his head (to the west, as he lies looking up), its turned-up brim across his forehead, the pompom out past his
  head. (The card is still `PAD` wider than he is, from when the hat lay beside him.) The bell's card is wider than the bell, so it is not cut off when it swings.
- **Standing:** his head or a hand: **the toss** ("more fierce"). His right hand comes down beside her and she hops into
  his palm; two flicks pop her up out of it and he catches her, the second higher; he crouches, his hand right down, and
  springs up onto his toes as his arm swings up past his side and lets go at the top (Oscar, the third round: swinging her
  back and forth over his head "looks weird ... we need upwards motion"). Up she shoots 30 steps, spinning, a trail of
  stars, the camera shaking a little; at the top his red spotted hanky opens (`THINGS.zakdoek`) and she floats down,
  steered left and right (stick, arrows, a finger beside her; only over the grass in front of him) through eight turning
  paper coins, each one hers and a note of a scale (Oscar: coins, not stars: "i cant seem to collect all stars in one go,
  so with coins thats nice because then we have incentive to go multiple times"); she lands, he laughs and waves.
  His belly or feet: **a stomp**: he jumps, lands with a THUMP and everybody near him hops. Near him the camera steps back
  so all of him is in the picture. Left 40 seconds without her (sooner when she is far) he yawns and, in a puff, lies
  down asleep again. Asleep without the bell he is as before (sneeze, belly bounce, toes).
  Claude's picks: the hanky as the parachute, the two pops before the throw, the stomp, the wave, the bell in the row.
- Test: `tests/t-paper-bell.mjs` (`ONLY=cave|giant`).

## The candy island, set right (Oscar, 2026-12-01)

"the recently added cake in candy island is buggy ... i cannot for the life of me climb the stairs ... we should instead zoom
in and have almost like a side view where we spiral around the cake"; the mat at the drums and the gummy bear's lemonade
"floating" over the island's edge; "the candy island [does not need] a coast line"; the paint "feels kinda flat ... maybe more
arranged like a painters palette around the paper"; the hug "as if the gummy bear gets an extra pair of arms".

- **The cake's stair** (macarons.js) is fifteen wedge wafers with no gaps, once round the cake, and a rail (`S.guide` in
  paper.js): any push on it is up or down along it. A tap on the cake: up by herself; up there a tap on the lawn: down and
  over to it. The camera while she climbs is close, low and beside her, out from the cake, going round with her (`S.lens`);
  tall things in its way are hidden while they are. The camera's turn always takes the short way round. The cake stands a
  step further in from the shore.
- **No sand round the candy island**: the candy ground goes to the sea. The drums, her mat and the parrot's perch a step and
  a half further from the jetty; the gummy bear's pond further in (its wading floor had stayed at the old place).
- **The painting corner** lies on a big wooden palette a step up from the lawn, the paper on it, the three paints in a curve
  round its west end, the water by the thumb hole (mine: the palette's shape, the thumb hole).
- **The hug**: his arms are one card from his shoulders round her back (gummy.js ARMS), no arms on his own drawing.
- **The strawberry on the cake** (macarons.js; Oscar: "add the bite", my idea): up on the top a tap on it and she goes to its
  side and takes a big bite: a bitten card, pale inside, crumbs, a munch, a giggle, her baby hops. About eight seconds later it
  is whole again with a little pop. From below, a tap on it is a tap on the cake (up she goes first).

## The cake, the strawberry and why wings, once more (Oscar, 2026-12-01)

"the cake in the candy land can use another layer so it becomes higher. going up the stairs still feels buggy. the starting
point of the stairs is also like behind the slide ... i want it to spiral upwards in the other direction ... we should be able
to eat the entire strawberry. after we ate it, the movie with mama unicorn should start ... the baby tries to fly i think but
its not really visible because she's behind our character ... the baby unicorn should first get visibly excited ... then she
tries to fly ... she gets sad/dissapointed. then the girls think ... and think ... aha moment and think of the witch. the timing
needs to feel right and not rushed".

- **The cake** (macarons.js) has four tiers. Its stair (eighteen wafers) starts at the front on the right and winds up round
  the back to the front of the top. The slide leaves the top's west edge, passes well over the wafers, and comes round the
  west side to the lawn at the front left. It stays where it is while she climbs (2026-12-03: it used to step aside on the
  west side; Oscar: "that's not necessary").
- **The climb**: her baby comes a wafer behind her (it walked between her and the camera); a push held one way keeps her going
  where the stair turns under it (held right she stood stuck on the last wafer); on the top a held key stops her a moment only.
- **The strawberry** is eaten in three bites, one out of each side and the rest; its leaves are left lying. The camera comes
  close for a bite and her baby takes its other side (mine: they share it). While her baby waits on the top it looks at the
  strawberry, hops and calls, and the strawberry sparkles (mine: the girls cannot read). Eaten up during the story, it starts
  mama's film (`hill.onEaten`) and stays eaten till the film is over; otherwise it grows whole again after a while.
- **The film** (mamafly.js, beats in `B`): mama glides to the tower as before; then back on the cake the three stand across its
  top side-on, her baby nearest the castle and nearest the camera. Excited (hops, turning about, neighs, little stars, about
  3.5 s); she looks up after her mama; up on her hind legs kicking, a big hop, plop; a run-up of little hops, up, plop again;
  sad (head down, three falling notes, two tears, the camera slowly in, about 4 s); the girls think, a hand under each chin and a "..." cloud over each (about
  4.5 s); aha, a star; both think of the witch on her broom while her baby looks up at their clouds. About 41 s in all. (2026-12-02: about 45 s, with her wish bubble and her crying: see below.)
- Tests: `t-paper-cakeclimb.mjs` and `t-paper-mama.mjs` eat the strawberry to start the film.
- **Paper berries** round the ledges (Oscar: "the decorations on the sides of the layers of the cake should be paper style"):
  round cards with a white cut edge facing out, a pale spot and a leaf card, no more round balls.
- Also: held right from the lawn left of the stair's foot now takes her onto it; if she slides down while her baby waits on
  the top, her baby comes down and leads her up again; the slide is glued inside its own group (it can step aside and is
  still a few draws: 191 near the cake, it was 671 unglued); `__p.screenOf(x, y, z)` for tests that tap the real screen.

## The wish to fly, the witch's feather films, the owl by night (Oscar, 2026-12-02)

Oscar played from the cake to the owl: the baby's cry after her tries "not really obvious"; at the witch's try the baby
"partly behind ... a tree"; the owl should "sit on the right side of the cave", her bubble was "partly inside of the cave"
and showed something like a sun ("show the moon instead"); and "I don't know where to find the owl babies". Then, about the
witch: "kinda weird ... the girls hand her the feather as if they knew what was going on". Built that day:

- **The cake film** (mamafly.js): when the baby looks up after her mama she thinks a bubble: blue sky, her mama with her
  wings out and she herself flying up after her (no wings of her own: mine, the wings are the witch's answer). Then the two
  tries and plops. Then she cries plainly: two fat tears fall in turn from her eye, her shoulders shake, little sobs, and the
  wish comes back over her head until the girls start to think. About 45 s. Test `t-paper-mama.mjs`. (Told again the same day: see "The fall off the cake" below; the wish bubble and the crying are gone.)
- **The feathers are worn in her hair** (paper.js `stepHairFeathers`, Oscar: "the feather after getting it from the parrot
  should be worn by the character in hair"): every feather she has stands up behind her head in a little fan till the wings
  are made. `S.feathers.inHair(bird, on)` hides one while a film flies it to the pot; `hairAt(bird)` is where it is.
- **The witch's try, retold** (folk.js mode `try`, beats in `TRY`): the girls' clouds (mama on the tower, the baby plopping),
  her "..." cloud, aha; then she thinks of the feather (a bubble of it) and holds her open hand out to the girl while the feather in
  her hair twinkles; it flies from her hair into the pot; she stirs and red, blue and yellow steam billows up (paper puffs,
  `steamOf`); two little red wings rise out of the steam and fly onto the baby (`wingsCard`, `flyWings`); the flap, the
  wobble, the plop; the wings go poof and the feather hops back into her hair; she thinks again, the owl with her feather on
  a bit of night sky, then the gull with his on blue (`birdFeather`), one after the other. About 36 s.
- **A tap on her later** while those feathers are missing: the same two bubbles, one after the other (mode `birds`), only
  the birds still missing. (The old row of feathers in the steam is no longer shown for the wings.)
- **The good wings** (mode `wings`, beats in `WINGS_T`, Oscar: "the good wings arise from the colored smoke ... and they go
  on the unicorn. and then we girl steps on unicorn and she starts flying. and we go back to the game already on the unicorn
  in flying mode"): coming near her with all three feathers starts it (a tap too). One by one they fly from her hair into
  the pot, she stirs, pearly steam, the wings rise out of it and settle on the baby (`S.giveWings`), a flap up and round, the
  witch cheers, the girl hops on, and the film ends with them taking off (`S.remount`, `S.takeOff`): she is in the air. About
  15 s.
- In both films the baby stands **on the witch's left, past her broom**, in the open (`BABY_AT`); on the girls' right a pine
  stood between her and the camera.
- Test `t-paper-witchfilms.mjs` (`ONLY=try|birds|wings`; the wings from the story point "Three feathers: to the witch").
- **The owl** (set-bos.js, feathers.js `owlHoots`): her ledge is on the cave's right (`rx + 1.6`), so her bubble floats out
  over the grass; the pine in front of it is left out after the tree dice are thrown (a new clearing would have moved every
  pine on the island). By day her bubble is the night (`THOUGHTS.nacht`, a crescent moon on dark sky like the sky button's
  moon). By night she no longer vanishes from her ledge to the beech: her ledge is her first stop, she waits there awake and
  calls every few seconds (wings out, a hoot, pale stars), and after each hoot back flies a short way on to the next of eight
  low branches beside the trails (they were three, high up, and south of her: above the top of the picture), a trail of
  little stars behind her, while the camera glides with her to where she lands (mine), and so on to her nest of owlets by
  the oak. While she thinks of the night near the rock the camera stands back a little (`S.lens`), so the bubble is clear
  of the buttons in the close shot at the cave's mouth. Riding, the glide takes her off her unicorn's back as every toy does,
  and puts her on again after. Test `t-paper-owlfind.mjs` (a shot from where the girl stands at each stop; `RIDE=1`).
  Out of date since: `t-paper-owlwalk.mjs` (three stops) and `t-paper-witchtry.mjs` (the old try's timings).
- Not checked: the sounds by ear; the moment the parrot's feather lands in her hair on the candy island. Seen, not changed:
  standing right at the cave's mouth she is hidden behind the pine in front of it. Her sister does not come to the wings
  film.

## The fall off the cake, the helicopter, one bubble for two (Oscar, 2026-12-02)

"after seeing mama fly the baby unicorn just jumps and in air tries to flap and then she's still midair and like how they
did it in old cartoons (tom jerry, road runner) she then falls down. then we have to slide down and interact with unicorn.
she should have a thinking balloon about a helicoptr ... then the girls think. and they get aha moment. and a single thining
bubble with dots connected to both girls showing the witch on the broom. only then should we be able to do the oar retrieval
scene / game with the parrot." Built that day (mamafly.js, beats `B` and `C2`):

- **The first film** (on the cake's top, as before, about 28 s): mama to the tower; back on the top her girl and she stand
  side-on, the camera square to the way she will leap (`FALL_A`: towards the lawn at the cake's front right, clear of the
  wafers, the slide and the stair's foot). She is excited, looks up after her mama; then, mine: she wiggles her bottom, dashes
  to the edge and leaps; in the air she paddles her legs and bobs, a flutter and a happy neigh (for a moment it works); her
  legs stop; she hangs; looks down; turns and looks at us; a shiver; and drops out of the bottom of the picture with a slide
  whistle (`sfx.whistle`), the camera cuts to the lawn and she lands with a thud, a boing and a puff of dust, little stars
  round her head. Her girl runs to the edge to look down. The film ends there.
- **Dropped**: the wish bubble of her flying beside her mama, the two tries and plops, the crying with tears: they told the
  old version. The excitement and the look up after her mama stay. Her sister no longer comes to the first film.
- **Between the films** (`gear.babyFell`, saved; a reload finds her where she fell): she sits on the lawn and waits (`uni.waits`:
  no riding her), looking up at her girl and calling while she is on the cake, her head down while she is not. While her girl
  is up there a wider camera has both (`waitShot`, mine). She does not go down the slide with her girl (macarons.js). Her girl
  comes down by the slide or the stair; coming within a step and a half of her on the lawn, or a tap on her (`uni.onTap`, a
  new hook in paper.js `tapFigure`), and her girl walks to her side: the second film.
- **The second film** (about 21 s, from the island's own camera, so nothing cuts): she looks at her girl and sniffs, looks up
  at the sky, and thinks a bubble of a candy pink helicopter (`HELI`, its rotor kept inside the cloud's top lobes), the rotor
  fluttering, two hopeful hops; it pops, her head goes down. Her sister has come running. The girls think, a hand under each chin and a "..." cloud over each;
  aha; then one bubble over both (`bubbleOverTwo` in bubble.js: a cloud without puffs between and over their heads, and two
  trails of three puff cards, placed every frame, the smallest just over each head, as `bubbleOver` does for one): the witch on
  her broom. Her baby looks up at it, hops and neighs. Then `gear.sawMama`, and the parrot takes the oar.
- Tests: `t-paper-mama.mjs` (the whole chain: the top, the fall, the slide, the parrot not coming, near her, the second
  film, the parrot coming; a tap on her and then elsewhere does not block it; `TAP=1` for the tap, `STAIR=1` down the stair
  instead of the slide), `t-paper-cakeclimb.mjs` (up the cake to mama), `t-paper-cakestair.mjs`.
- Seen, not changed: while she hangs in the air the camera looks out from the cake's side, so below her there is only sea
  until the cut to the lawn (a camera that also had the lawn below her made her too small).
- Story book (paper.js): two new points after the witch's try, "The gull: on the beach" (by the lighthouse) and "The owl: in
  the forest" (a new place `owl` on the grass right of the cave, below her ledge: at the cave's mouth the pine hides her).
- Not checked: the sounds by ear (the whistle, the boing, the rotor); a girl who rides off the island before the second film
  (she cannot: the oar is in the water until then).

### All three on the top (Oscar, 2026-12-03)

"when walking up the stairs of the cake ... near the top the slide disappears. that's not necessary. when we get to the top,
the scene starts but the candles on top of the cake have disappeared ... also the slide. and the mama unicorn already flies
past when its only the main character on top without the unicorn. we should see the unicorn and the other character there
as well."
- The slide and the top's candles stay, on the climb and in the film (`hold()` is gone from macarons.js).
- The film opens on a cut with her girl, her sister and the baby side by side on the near half of the top, looking out the
  way mama goes (the baby used to be a wafer behind her on the stair, out of the picture). Her sister is back in the first
  film: beside her girl in the side-on shot too, hopping with her. The three stand on the leap's half of the top now
  (baby 0.62, girl 0.05, sister -0.5 along `J`), so the candle ring stands behind them and its nearest front candle left of
  her sister.
- After the film her sister walks down the wafer stair herself to her spot by the fallen baby and keeps her company; the
  second film finds her there. Leaving the island sends her home as before; after a reload she comes running as before.
- Checked: the climb, the film's shots (opening, side-on, the leap, the fall), the sister going down, `t-paper-mama.mjs`
  all ok. Not checked: the sister still on the stair when the second film begins (she would run on from there).

## The gull's bucket game (Oscar, 2026-12-03)

The lighthouse chick (above, "The gull: a chick that won't fly") is gone. Oscar: "i click on the lighthouse ... then all of
a sudden im standing on top and its actually way to small for our character. then i jut randomly click and the bird starts
flying and i get a feather. its not fun, its not cute, its not well-implemented and in the end just straight up
confusing" and wanted "a little a puzzle". Of the ideas offered he picked "B", the gull's cup-and-ball game. Built that day
(`gullgame.js`, `meeuwspel`):

- On the open sand west of the sandcastle (set (-6.05, 1.8)) stand three upturned sand buckets in a row, the gull beside
  them on the right with a little fish in its beak. While its feather is wanted it hops and squawks when she is near.
- Walking up to them (while the feather is wanted), or a tap on a bucket or the gull, starts it: she stands at the row's
  left, the camera close and low (a film's bars). A bucket lifts, the gull drops the fish under it, it comes down; the
  buckets swap two at a time in little arcs (2, then 3, then 4 swaps, a little faster each round); the gull looks at her.
- Her tap on a bucket lifts it. The fish: the gull flaps, squawks, takes it back in its beak, and the next round begins.
  Wrong (mine): a crab under it waves its claws, the fish's bucket lifts too so she sees where it went, and the same round
  again. No fail state.
- After three right picks the gull flaps up over her head and lets its feather go (only while it is wanted); it rocks down
  into her hands and her hair, as the others do. Otherwise it only flies its round. The game stays on the beach as a toy.
- Leaving: the stick, the arrows, a finger pushing away from the row, or a tap on her. A toy's `touch` now also gets the
  finger's screen position (paper.js), so the game can tell which bucket was meant.
- The lighthouse is only a lighthouse again (a tap: its light). The story point "The gull: on the beach" stands her at the
  new place `gull`.
- Set right the same day (Oscar: "sometimes the buckets glitch or get on top of each other ... the gull also warps to the
  middle bucket ... make him walk like gulls do"): a swap was only finished on a frame just before its end, so a long frame
  skipped it and the next swap moved a bucket from where it no longer stood; now each swap finishes before the next. The
  gull no longer jumps anywhere: it waddles (quick steps, rocking from foot to foot, a tiny hop now and then) to the middle
  bucket and back, and after the feather flies down to its place beside the row.
- Test `t-paper-gullgame.mjs` (walk up, one wrong pick, three right ones by real taps, the feather). It also checks that the buckets stand in a row whenever it waits and that the gull never jumps; `SLOW=4` runs it on a slowed CPU. Checked at 750 x 313:
  the arrival, the hiding, a swap, the crab, the fish, the prize, after. Not checked: the sounds by ear; riding up to it.

## The owl: hide and seek by night (Oscar, 2026-12-03)

"the owl game in the night to get its feather is weird as fuck. it should be like hide and seek. we interact with the owl
and it flies off outside of the screen (but not to far) and then it hides somewhere s.t. we can only see part of its body.
then we click it and it flies off again. should be like 4 times maybe. each time it should go to a new place slightly
outside of the screen. and eventually it goes to its nest with the baby owls. and then we get the feather. but the
location of the nest right now is also kinda weird so out in the open near the harp. it needs to be a more secret-like
spot." Built that day (`owlseek.js`, replacing `owlHoots` in feathers.js; placed in set-bos.js `OWL_HIDES`, `NEST`):

- **By day** as before: she sleeps on the cave's ledge; a tap while her feather is wanted and she thinks of the moon.
- **At night** the girl has her lantern and the owl calls from her ledge. A tap on her: found! She pops up, wings out, and
  hoots; the girl hoots back; she flies off in a long arc, a trail of pale stars behind her, and lands out of the
  picture. The camera does not follow her any more (the glide showed where she went).
- **Four hiding places**, each with something of the forest's own to hide behind (new props, cut like the rest): a mossy
  stone behind the picnic (ear tufts and eyes over its top), an old broken stump below the cave (half of her round its
  side), a fallen log west of the beech's ring (head over it), a fern clump towards the hedgehog's nook (ears and eyes
  over the fronds). She sits behind it as seen from wherever the camera is, so the right part shows from any side.
- **Slightly out of the picture**: every hop goes sideways (east, then west three times), since the camera sees far to
  the north and a place north of her stayed in the picture. Each place was picked by measuring, at 750 × 313 from where
  the girl stands when she finds her, which spots land just past the edge: the landings are 50 to 175 px out. A first try
  had two hops of about 15 steps (two screens away); one spot north of the witch's house was hidden by the house, and one
  by the boars' trail behind a wall of pines.
- While hidden she peeks up a little, blinks and hoots softly every few seconds, more often when the girl is near (the fern
  rustles). A tap on her, or on what she hides behind, finds her. Coming near alone does not (Oscar: "we click it").
- Mine: if she is not found for 16 s, a few pale stars drift from the girl the way she went; also on the long last
  flight home, which goes north to a nest off every trail.
- **Her nest**: an old hollow tree (thick folded trunk, a round hole with a lip of bark, a branch stub, a dark round crown)
  in a nook of pines at the back of the wood between the cave and the boar piglets, off every trail. Two owlets peep over
  the hole's lip; by day they sleep there, a secret to find any time. From the last hiding place she flies home and sits
  on the stub; the girl walks into the nook (or taps the tree, the owl or the owlets): the owlets hop and her feather rocks
  down. The nest by the oak is gone.
- The pines: none on a hiding place or in a widening wedge between it and the camera, none in the nook or in front of the
  tree; left out after the tree dice are thrown, as below her ledge, so no other pine moved. Two pines added to close the
  nook's west side and back. 193 tree spots, 99 deep cards (was 106).
- Sights on the new way: the fireflies by the picnic, the glowing toadstools by the log, the fox's eyes behind the nest.
- Test `t-paper-owlfind.mjs`: the whole round on his phone's size, tapping the real screen where her head shows at every
  stop, checking each landing is just out of the picture (no more than half a picture past the edge), a shot at each. `t-paper-dive.mjs` owl part: a tap at night sends
  her off.
- Checked: `t-paper-owlfind.mjs` (all ok, also `RIDE=1`), `t-paper-dive.mjs ONLY=owl`, shots at every hiding place and
  the nest by night and by day, the nest from the west trail, the beech and the boars (only a blurred trunk far back),
  the island's map (nothing runs into each other). Not checked: the sounds by ear; the companion fawn or the baby
  standing in front of a hiding place (they follow her and can; a tap on them then does what it always does).

### Harder, and the owlets a surprise (Oscar, same day)

"the weird tree log with spikes in front of the cave is ugly and serves no purpose. the hide and seek game is a little bit
too easy. the baby owls are already visible before strating the game. they should only become visible after the owl is
on its final position (the branch of the tree in which the baby owls are). and only after clicking on the owl there do
the baby owls reveal themselves. and then we get the feather."

- **The stump is gone.** Below the cave she now hides behind one of the wood's own pines (the nearest loose pine is moved
  onto the spot, so the wood keeps its count): she peeks round its trunk, and a tap on the pine rustles it.
- **Harder:** while hidden nothing of her shows. Every 5.5 to 7 s (3.2 to 4.7 when the girl is near) she peeks out for
  under two seconds (up, a blink, down) and hoots on every other peek. The hint stars wait 25 s (was 16) and come again
  every 13 s.
- **The owlets:** the hole is dark and empty until she sits on her branch. She hoots there now and then; walking up does
  nothing. A tap on her (or the tree): she hops and hoots, the owlets come up out of the hole one by one and peep, a
  chime, everyone hops, and her feather rocks down. After the feather they stay, also by day.
- Their rise showed through the trunk below the hole (Oscar: "during that movement they are already visible through the
  tree"): while they come up they are cut off below the height they stand on (a clipping plane on their own material,
  cleared when a figure's material goes back to the pool; `renderer.localClippingEnabled` in paper.js).
- Checked: `t-paper-owlfind.mjs` (all ok: no owlets before, a shot of every hiding place hidden and peeking at 750 × 313,
  the nest empty, the owlets after the tap, the feather). Not checked: the sounds by ear, the day nest after the feather.

## One pair of wings, and the first flight (Oscar, 2026-12-03)

Oscar: "the true wings come out of the pot. and they go on the unicorn. but then when she starts flying (and that part
feels rushed anyways), she gets like additional wings that are used in the flying animation. that looks weird ... since
this is our first time flying, cant we do something cool with the camera to give it a special feel."

- **One pair of wings.** The baby's drawing has her folded wing painted on; the beating paper wings came on top of it. Now
  a spec can say `bare` (figures.js): her drawings without the folded wing, used while the paper wings are out
  (`fig.spread`, cached apart and warmed up ahead). The paper wings open out of the folded one (from its size, laid back
  along her side) in under half a second and fold back into it; each is lilac with a smaller pearl wing on it, like the
  folded wing and the wings out of the pot; from the side the near one is in front of her body, behind her rider. Mama
  (`grown`, `grownRide`) gets the same.
- **Not rushed.** After the try-out flap the witch's film keeps a glad moment, then the girl walks over to her unicorn and
  hops on (about two seconds more).
- **The first flight is a film of its own** (`takeOff(true)`, `FIRST` in paper.js, about eleven seconds; the camera ideas
  are mine): on the ground the wings open and beat big and slow, close and low, the dust blowing; up they go slowly while
  the camera stays down, looking up at them against the sky and the sun; above the pines it climbs up behind them, the beats
  quicken, a trail of sparkles and a rising run of notes, and the camera swings once all the way round them as it pulls
  back over the whole island; then they glide down to flying height and the girls fly on their own. They fly towards the
  island's middle. No tap or stick and no wing button meanwhile. Only the witch's film starts it; the wing button's
  take-offs are as before.
- Test: `tests/t-paper-firstflight.mjs` (stills of the film's end and every 0.7 s of the flight).

## The first step outside (Oscar, 2026-12-07)

"when exiting the house for the first time, i think we need some camera movement where we maybe see the world (not fully)
zoomed out a bit and in a smooth glide we zoom in to the normal zoom level. not sure if it should be straight line glide or
curved"

- Once a save (`purse.seen` 'buiten'), coming out of her front door: the dark lifts slowly on the village seen wide and
  from high up (the house, the square, the playground, the bridges and the forest across the water), it holds still a
  moment, then the camera comes in to her in one glide of about five seconds and ends on the shot she is in (`REVEAL`,
  `revealShot` in paper.js). About seven seconds all told.
- **Curved, my pick:** the distance closes first and the height follows a little later, so the camera comes in along its
  view and then settles down level behind her, as a crane does. No turn sideways. She can walk the whole time (no film
  bars); a toy's own shot, flying or another door ends it.
- Every story point but the very start counts as having been out; an old save sees it once, on its next way out.
- Test: `tests/t-paper-reveal.mjs` (a new game, out of the door, stills every 0.5 s, and no second glide).

## Every round its own baby, the old ones in the pen (Oscar, 2026-12-03)

"yes please. not sure how you would implement a shy unicorn. but if its just different colors and things like that thats
already fine. and the pen outside should have the baby unicorns. not grown versions."

- **Six coats** (figures.js `COATS`): coat 0 is the first baby as she always was; then peach with stars, sky blue with a
  moon, mint with a heart, lilac with spots, butter yellow with a flower (the mark on her flank, small on her bottom from
  behind). Mane, horn and hooves change with the coat. The egg's spots, and its peeping baby, are in the coat of the baby
  inside (quest.js `EGG`). All mine.
- `gear.coat` is this round's coat, `gear.herd` the coats of earlier rounds' babies, both saved. At the end of a round
  (paper.js `toBed`) her baby, still in her own coat, stands by the bed and walks out; then `wearCoat()` puts the next coat
  on every drawing of the baby and the egg (hers, the dream's, the thought bubbles marked `coat`), and on the ride button.
  An old save keeps its white baby until its round is over. `babySpec(n, wings)` is the baby in coat n.
- **The pen** in the village (pen.js) is where the babies of rounds gone by live, as babies: the newest five, a back row
  and a front row in turn so none stands in front of another. They wait: they look at her when she comes close; a tap on
  one and she hops and neighs in a voice of her own with hearts in her colours, and the others answer one by one; when
  she brings her own baby up to the pen they all hop hello. The coin that lay in the pen's middle lies in front of it now.
- Test: `tests/t-paper-babies.mjs` (`ONLY=pen|coats|round`). Checked at 750 × 313: the pen from the west and the south,
  each coat beside her on the meadow, the bed scene of a round's end. Not checked: the neighs by ear, the dream's cloud
  showing the new coat (it is drawn by `wearCoat` like the rest, not looked at).

## Every gift its own answer (Oscar, 2026-12-03)

"yeah that sounds great. there's a lot of things to do here. make sure the objects dont glitch into the characters in a
weird way or in things like walls or trees." A first round (all mine; more islands to come):

- **Kept and worn** (gifts.js `keeps`): grandma tucks a flower into her hair (the very flower she picked: cardfield.js
  `HOLDS` keeps each kind's drawing, props.js passes `S.shared.gave`); the pig wears a boot upside down on his head; the
  lamb wears a flower between her ears. Saved in `gear.worn`, worn again after a reload.
- **How worn things stay out of everything**: a worn thing is a little card glued onto the wearer's own card (`glued`), at
  a point of the wearer's drawing per frame, measured on a sheet with a grid; a hair in front of it. It moves, hops, flips
  and turns with the wearer, so it can never stick into a wall, a tree or anybody, and it hides in a drawing that has no
  point for it.
- **Little acts**: the dog grabs a sock, shakes it, chases her tail on the spot with it (not off through the flower beds)
  and flops on her back as it flies off (dog.js); the fisherman throws a boot back into the pond and has a fish at once
  (folk.js); the giant asleep finds bread or fruit with his mouth, chews and lets out an enormous burp (bubbles, everybody
  near hops, the blue bird pops out); awake he gobbles it and stomps for joy (giant.js; a tap on any of his boxes gives first).
- Test: `tests/t-paper-gifts.mjs` (`ONLY=dorp|reload|dog|wei`, `__p.gift(name, kind, gave)`). Checked at 750 × 313 (and
  cropped up close): grandma's flower in her hair, the pig's boot in the mud, the lamb's tulip, the dog with the sock, the
  giant's chew and burp, the boot kept after a reload. Not checked: the burp by ear; the flowers of every island in
  grandma's hair (daisy and tulip seen).

## The birdwatcher on every island (Oscar, 2026-12-03)

"birdwatcher as a running gag is also nice." Besides tumbling out of a shaken tree now and then, the birdwatcher hides on
every island (watcher.js; where, `WATCH` in paper.js): crouched behind a little heap of that island's own stuff (a bush in
the village, ferns and leaves in the forest, hay on the meadow, sand with a spade on the beach, candy floss on the rainbow
island, a clipped hedge ball at the castle, a snowdrift on the snow island), only his hat and his binoculars over it, a
little way off the island's birds he is watching (ducks, owl, lamb, gull, flamingos, peacock, penguins). A tap on him or
the heap: up he pops, startled, then waves, then ducks down again peeking. Always the same; nothing counts him. While
he is out of a tree (dazed, waving, running off) his heap stands empty, so there is only ever one of him. His spots were
found by a script: at least 1.6 from any figure (people, animals, figure props) and with ground 1.3 to every side; the
shots were checked by eye for walls, ponds, trees and igloos. Test: `tests/t-paper-watcher.mjs` (`SETS=...`; on the first
island also the tree tumble). The heaps, the spots and the peek drawing are mine.

### Who likes what (Oscar, 2026-12-03)

"when i give flower to grandma it goes into her hair but when i give it to dog or the accordeanplayer its the same as
before", then "yes, build it". Three layers on every gift (likes.js `TASTE`, all Claude's ideas):
- **A favourite**: a big answer of its own, clearly more than the plain hop: hearts and a little act. `twirl` (up high,
  turning round and round: the pig with an apple or a vegetable, squirrels with a pinecone, the rabbit, the monkey, the
  jester, the candy children), `peck` (bobbing at crumbs: hens, chicks, ducks, swans with bread), `gobble` (three big bites
  and a burp: the goat with a sock or a boot, the cow, sheep, alpaca, boar, gull, reindeer), `toast` (the little dragon
  breathes a puff of fire on a flower first), `play` (the harpist, flute, guitar and herald play for her and she sits
  down to listen), `hearts` (the rest). The accordion player tucks a flower into his cap's band and plays Happy Birthday
  (gifts.js `keeps`, saved).
- **A dislike**: a funny no. A head shake and "uh-uh"; green puffs waft from a sock in her hands (most people); the dog
  sniffs a flower and sneezes. The thing never leaves her hands (each offer has a `peek`, so `give` asks before anything
  is given), and she can try somebody else. Dislikes are few: socks for people, flowers for the dog, socks and boots
  for the alpaca.
- **Everything else** (Oscar: "it would be nice if every character had a unique interaction for each type of object",
  the first round of it, 2026-12-03): the way their kind of one takes that kind of thing (likes.js `KIND`, `PLAIN`; the
  answers are Claude's). Six kinds of one (people, peckers, grazers, nibblers, seals, the dragon) times four kinds of
  thing (food, a flower, a sock or boot, the lolly):
  | | food | flower | sock, boot | lolly |
  |---|---|---|---|---|
  | people | three bites, crumbs, "mm-mm" | smell it, a sigh, hearts | turn it over twice, toss it away up | lick, lick, lick |
  | peckers | peck it smaller | peck | tug at it, flap off with it | peck |
  | grazers | gobble and burp | gobble | chew, spit it out: ptoo | lick |
  | nibblers | many tiny nibbles | nibble | toss it up and catch it, twice, then off | lick |
  | seals | toss it up and gulp | toss | toss | lick |
  | the dragon | toast, then eat | toast | toast | toast |
  While they answer the thing is a little card on their own card at their mouth (a point by kind, `MOUTH`, and by name
  for twenty whose mouth is elsewhere, `MOUTHS`, checked on a contact sheet: `__p.likesSheet(kind)`), and it goes: eaten
  bite by bite, or thrown up into the sky, never sideways into anything. Not on a card seen from the front or back, nor
  on a swimmer. One answer per gift: their very own (`onGift` says true: grandma's hair, the dog's sock, the fisherman's
  boot, the witch, the giant) wins over a favourite, a favourite over the plain answer. Who has no kind (the giant, the
  unicorns, the sea under the water, the scarecrow) answers as before.
- **Kept and worn, one at a time** (Oscar: "yeah do that. and when i give them something else, the first item
  dissapears", 2026-12-03; wear.js). A flower, a sock or a boot that is not eaten ends on the head of whoever got it and
  stays (saved, gear.worn by figure name): it flies from their mouth up onto their head at the end of their answer (the
  people turn a boot over and put it on, grazers chew and toss it up, birds tug and flap, little ones toss it till it
  lands). A sock is a night cap and a boot a hat, upside down; a flower stuck in at a slant (Claude's). A new thing to
  wear takes the old one off with a puff; food leaves it on. Eaten, so not worn: food, the lolly, flowers for grazers,
  everything for the dragon, a goat's sock. The head is measured in every drawing (the topmost paper in a narrow band
  where the head is: `HEAD` by kind, `HEADS` by name), so it follows a walk, a bow, a deer grazing; contact sheet
  `__p.wearSheet(kind)`. Grandma's, the accordion player's and the lamb's flower and the pig's boot keep their
  hand-measured points (gifts.js `keeps`) and share the one slot. Not on the party's copies (`feest-`), nor from the
  front or back. Test: `tests/t-paper-wear.mjs` (`ONLY=candy|oma|animals`).
Most favourites are found on the same island (the castle and the rainbow island have no trees, so theirs are flowers
and the rainbow lolly). Nothing counts who liked what. Test: `tests/t-paper-likes.mjs` (`ONLY=sock|apple|flower|bos|kasteel`,
a real thing in her hands and a real tap; `__p.holdFlower()`, `__p.likes()`); `tests/t-paper-kinds.mjs` (`ONLY=<set>`, one
of each kind with each kind of thing via `__p.likesTry`, a close-up shot of each, and nothing left over afterwards).

## Rain and puddles (Oscar, 2026-12-03)

"the girls love splashing in puddles in real life so a rain mode would be nice", then "do rain". The sky button goes
day, evening, rain (a cloud with drops on it), day; the rain is saved with the game, and night ends it. In the rain (rain.js,
all Claude's from here on): the light goes grey and soft and the colours a little cooler, four grey paper clouds are let
down on their threads, paper drops fall in a box round her (snowflakes on the snow island; nothing on the moon, under the
sea or indoors), with a soft hiss under the island's chord. Three puddles fill on each island at open flat spots
(`PUDDLES`, found from the island's map by a script: on one card of path or lawn, a step from any edge, well away from
trees, walls, doors and people, and none with a tree between it and the camera; every one looked at in a shot), with rings
rippling where the drops land; on the candy island they are pink lemonade. She jumps in one and it splashes, bigger the
higher she came down from (a tap hop, the trampoline, a drop from her unicorn), and a big splash makes whoever stands
close hop; walking through, little splashes at her feet. Her unicorn and her sister splash too. The ducks hop and quack
now and then. When it stops a paper rainbow is let down behind the islands for about half a minute, and the puddles dry
up slowly (half a minute), so there is time to jump in them in the sun. Test: `tests/t-paper-rain.mjs`
(`ONLY=sky|cloud|weather|splash|look`; `look` with `SETS=` shoots every puddle); `__p.rain(on, now)`, `__p.rainStats()`.

Rain is weather now, not a sky (Oscar, 2026-12-04: "it serves no story purpose. its more like a nice gimmick"; the shape is
Claude's, and he said "do 1 to 3"). The sky button is day and evening again; a save from when it rained opens by day.
weather.js: when she comes onto an island that has puddles, by day, about one visit in six a shower starts by itself after
15 to 45 seconds (never two visits in a row, never in the evening, a film or the air); it lasts two minutes, then the
rainbow. About one visit in five instead, a little grey paper cloud is let down on its thread and drifts after her, over
her head and to her left (as low as it must be to stay in the picture). A tap on it and it shivers and lets the rain go:
the girls' own way to puddles when they want them. It goes up again after the shower, in the evening, or when she leaves
the island. The grey clouds and the rainbow now hang in front of the camera wherever she is (the theatre stands behind the
village only, so on the other islands they were never seen), a few steps behind her, at the height where they are in the
picture: the rainbow arches across its top, behind the things round her. `__p.weather(what)`: `rain` (seconds), `cloud`,
`tap`, `clear`, `auto` (off in a ?test page).

## Hide and seek all over an island (Oscar, 2026-12-03)

"do rain. then hide and seek. make sure characters dont get into other objects. spent a lot of time fixing those kind of
visual bugs". The game is Claude's idea from the list he picked it from ("the sister hides somewhere on the island, and a
giggle or a bit of her dress peeks out. Find her, and she runs off to hide again"); all of it below is Claude's. The forest
keeps its own round at the beech (crossing.js); this is the village's, the meadow's, the candy island's and the castle's
(seek.js, spots in paper.js `HIDES`).
- **She is there before her**: when the girl has been on one of these islands 12 s, by day, free (no toy, not riding) and
  her sister is in bed and has rested (75 s after a round, 40 s after any other moment had her out), her sister is
  crouched behind one of three things of that island's own, one that is out of the picture, so nobody sees her come: a
  washing line with a striped and a dotted sheet (village), three corn sheaves leant together (meadow), a giant cupcake
  (candy island), an archery target on a straw bale (castle).
- **Clues**: every 6 to 10 s the thing rustles and she giggles (twice as often when the girl is within 3.4); near, she
  peeks: her head and eyes come up over the top for a moment. After 30 s unfound a few little hearts drift from the girl
  the way she is.
- **Found**: a tap on her or on what she hides behind, or walking right up to it: she jumps out to the side (away from
  the girl, a side with nothing standing there), laughing, and they hop. A tap on the wrong one: a rustle, and somewhere
  she giggles. Then she runs to the next one, out of the picture if one is, and ducks. The third time: both hop, hearts,
  a chime, a coin the first time on each island (`verstop-<island>`), and she runs home to bed. Nothing counts rounds.
- **Nobody inside anything**: each thing is a solid; she crouches behind it as the camera sees it, sunk just so far that
  her head stays under its top from where the camera stands (worked out every frame); never lifted off the ground
  (paper.js resets that), which is why the things are a little lower than she is. Walking up to its back finds her, so the
  two girls never stand in one place. Her way between them now goes round everyone standing about as well as round
  solids (paper.js `standing`, only for her sister's way: running to hide she went through the meadow's balloon basket
  and the castle's peacock), and stretch by stretch (sister.js `run`: the way-finder looks only about 8 steps round her,
  and after that stretch she ran straight on through whatever stood there; this was so in every moment that called her
  from far). The candy floss and ice cream carts got a solid on their left too (beach2.js `vendor`): their solid sat to the
  right, and the left half of the card was walk-through.
- **The spots**: found by a script on each island's map (flat lawn a step round, away from trees, walls, doors, figures,
  puddles, the birdwatcher and the places toys stand her, nothing tall in front), then checked in the page for anything the
  map leaves out (a pinwheel, a flower bed's edge; nothing over 0.2 within reach, nothing tall in front up to 6 steps), and
  looked at hidden, peeking and found at 750 × 313. The village is crowded: its third spot stands on the raised lawn
  behind the clothes shop, which hides it from some places (and that is fine for hiding).
- While a toy plays she stays hidden and still (no clues, not found by walking past); when a film starts she is let go,
  in bed at once (a film that wants her takes her itself: the flight home sets her out without asking). In a test page
  she does not hide by herself (`__p.seekAuto(true)` turns it on), so tests that stay a while find her in bed.
- Her way also keeps a wider berth from thin solids (a pole, a flag), and when keeping off everyone closes the only gap in
  reach (the castle's gardener by his hedge) it takes the plain way round solids and walls instead of ending short. While
  she runs, someone walking into her way (a cow) makes her work it out again.
- Not yet: the beach (a striped windbreak) and the snow island (a snowman): too little open lawn on their maps for three.
- Test: `tests/t-paper-seek.mjs` (`SETS=`, `ONLY=look|near|spawn|pairs|play`): every spot hidden and peeking, nothing
  within reach, she hides by herself out of the picture, every way between two spots (on ground, in no solid or wall,
  into nobody's card), and three rounds with a check that on her way she cuts into nobody's card (two
  cards at about the same depth from the camera and overlapping side by side); `__p.seek(island, hide, peek)`.

## The camera (Oscar, 2026-12-03 and 2026-12-04)

"the camera also sounds nice. should be some item we get from a secret island or maybe after finishing the story once."
Then, after the first version: "cant we have like first person view for the camera? now it just takes picture of current
screen. and we should have a poto book in the house instead of the pictures on the corkboard thing because we will quickly
have too many. the present should already be visible when the unicorns are bringing the kids to bed. and it should be in
like the bottom left corner i think. make a small table for the photo book". The rest is Claude's (camera.js; the present,
the table and the book in set-huis.js):
- **How she gets it: after the story, once.** From the night her first whole round ends (`gear.cycle`, or `gear.herd` in an
  older save) a present with a mustard bow stands low on the left of her bedroom, between the rocking unicorn and the rug.
  It is in the picture while the unicorns bring the girls to bed: the front left corner is out of that close shot, so the
  present does not stand there. Chosen over a secret island because the story ends by coming home to this room. In the
  morning a tap: she walks up, the lid pops off, the camera flies up over her head (`gift`, gear.js), and it shows what it
  does by itself: the view glides into her eyes, click, and back out; then the button wiggles. A `?set=` link has the
  camera at once.
- **First person**: the button (round, bottom left, a little pink camera; □ on the controller) glides the view into her
  eyes in about half a second. It is the game's own camera, moved after the camera director has placed it
  (`makeEye().apply`), so every card turns to her eyes. The lens is wider (56° instead of 24°), the soft focus almost off,
  and she (and the unicorn she rides) are hidden. A 4 by 3 frame of paper corners shows what the photo will be; outside it
  is a little dimmed. A finger dragged anywhere turns her head: the world is held and pulled. The stick and arrows turn it
  too. A big round shutter on the right takes the photo: a click, a white flash, and the print slides up and flies off. The
  ✕ (or the camera button again, or ○) and the view glides back out. Standing, she is held still meanwhile (a toy of its
  own; ✕ on the controller is the shutter). On a toy, riding or flying her eyes go along and the rest goes on. A film, a
  door or the flight home shuts it. The other buttons are hidden while it is up.
- **The prints**: the frame, 320 × 240, a JPEG each. They are kept per save in the browser's database (IndexedDB
  `eh-paper-fotos`, store `prints`, by `slot`), up to 400 a save, the oldest going first after that. Never in the save:
  a full store can never stop the game from being saved. Prints of the first version (a localStorage key per save,
  `eh-paper-fotos-<save>`) are moved over the first time they are read. Wiping a save (the bin, `?new`, the story book's
  new game) wipes its prints. A `?set=` link keeps its photos only while the page is open.
- **The photo book**: a pink album standing on a little wooden table (folded card, four thin legs, a solid) in the front
  right corner. The cork board of the first version is gone. A tap: she walks up beside the table and the book opens over
  the game at its newest pages: two cream pages, one print a page, each a little tilted in four brown photo corners. Paper
  arrows beside the book (or a swipe, or the arrow keys) turn the pages: one folds to its edge, the next unfolds. A tap on
  a print shows it over the whole screen. The ✕, a tap beside the book or ○ closes it. No page numbers; nothing counts the
  photos.
- Story book point: "The morning after a round: a present (the camera)".
- Test: `tests/t-paper-camera.mjs` (`ONLY=get|book|bed|layout`):
  - the present after a round, unwrapped with a real tap, and the first picture from her eyes by itself;
  - the button with a real click: the camera exactly at her eyes, she hidden, the wider lens, the other buttons gone;
  - a mouse drag turns her head, and the shutter with a real click;
  - prints that are real pictures (their pixels differ), written to the database and read back after a reload;
  - the book from a real tap on it, opening at the newest pages, fitting 750 × 313, an arrow turning back, one print big;
  - the present in the room at bedtime, the buttons while riding with wings, and riding from her eyes.
- Checked by eye at 750 × 313: the present at bedtime and in the morning, the camera over her head, her eyes in the room
  (the rocking unicorn up close), in the village (her house from the terrace) and riding on the meadow, the flash, the room
  with the table and the book, the open book, a turned page, one print big.
- Not checked: the shutter by ear, a real phone (the drag by finger rather than a mouse), the pad's □, ✕ and stick, the
  viewfinder on the swing or while flying, a book with hundreds of prints, Safari's private mode (no database: the prints
  then live only while the page is open).

## The submarine and the mermaid tail (Oscar, 2026-12-01; built 2026-12-02)

A bonus after flying: "an island where we can enter a submarine thats at a jetty in the water. when we enter we go down in
some sort of 2d sideview"; the reward "a mermaid tail that should allow us to swim in the open sea".
- **The islet** (`set-duikboot.js`, brief `islands/duikboot.md`): reached only by flying. A walrus captain, his hut, a
  harbour light, a jetty with a round yellow paper submarine (`sub.js`). A tap on it: her sister comes, the walrus opens
  the tower's door, in they go, down it goes.
- **The deep sea** (`set-diepzee.js`, a room seen from the side): sunlit, twilight and deep bands; everyone at a porthole;
  the ping, the claw on a swinging cable, sea stars, bubble vents, the shy octopus in the wreck (three frights and it
  comes out), the whale's duet, the anglerfish, the singing coral. Its figures are on `zee.html`.
- **The tail:** the octopus was sitting on a chest. The claw lifts it, the walrus opens it on the jetty, and the tail is
  hers (`gear.tail`). Then the open sea is a floor for her and her unicorn (`seaAt` in paper.js; everyone else's
  floors are as before). Kept off the castle's shore, so the castle stays for flying. Its fin flicks up behind her.
- Still open: her sister does not swim along (she goes home when they leave the islet, as from every island); a far tap from the sea onto land walks only as far as the way-finder
  reaches (a tap is rarely far).

## The island rises under the boat (Oscar, 2026-11-28)

"how about this. it doesnt rise next to us but underneath us. and we get sort of blasted upwards and then we land on the
rainbow and slide down ... and then our boat gets destroyed. but with the unicorn grown it can be our boat? and then all other
islands (except the castle of course and maybe the snow island) should be reachable too so we need add the wooden structures
to enter land or depart to see with the unicorn".

- **The last ring** (voyage.js) waits down in the water right over the sunk island, and comes up only when the other six are
  gold. Through it: the water boils, the island rises fast right under the boat, and they are thrown high into the sky. She
  does a somersault and comes down on the very top of the rainbow and slides down it; her unicorn lands beside it; the boat
  tumbles over and splashes down by the island's jetty, where it lies for her (boat.js). (Only with her unicorn along;
  without it the island rises beside the boat as before.)
- **The rainbow** (wonders.js): no more being carried up one side. Little clouds rest on its left half; a tap and she hops up
  them to the top, and slides down the other side.
- **Jetties everywhere** (jetty.js; Oscar, after trying the swimming unicorn: "kinda dumb ... keep the jetties at the other
  islands we can then travel by boat"): every island but the castle's and the snow island has a jetty of its own look (the
  village: white with blue posts and a lantern; the meadow: rustic, a box of flowers; the forest: round logs, moss on the
  posts; the beach and the rainbow island: the jetties they had). The boat comes in at any of them; standing at the end of one
  where the boat is not, it rows off and comes in to fetch her. Where it lies is kept in the save. The bridges close the sea
  between the islands into parts: from the rainbow island to the village it goes round the south of the beach.
  Running into a jetty or the shore beside it (within about six steps of where the boat lies) also brings it in (Oscar:
  "cant seem to enter the jetty from boat at meadow island": from the side it stopped against the planks). The low camera at
  the candy island is only for coming in: setting out, the usual shot, so left is west and the rings are ahead (it looked
  from the south-west, and left sent the boat north-west off the screen's edge).
- **A new story round** (paper.js goHome) puts the boat back at the beach and the island back under the sea, to rise under her once more.
- **The palette's own shot and the maypole** (Oscar, 2026-12-01: "the normal camera angle is kinda shitty for this"; "the two
  kids with curly hair running in circles ... they arent running around anything"): on the painting palette the camera
  glides up high and nearly still (shot `palet`), so the whole sheet and her prints read; it glides back down when she steps
  off. The two children dance round a candy-striped maypole south of the palette (candy.js children), each holding a ribbon
  from its top; two more ribbons hang loose and sway. A tap on the pole or on them and they jump. (The maypole is Claude's idea.)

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

## How it is built

No build step: ES modules, three.js r160 from a CDN.

| File | What it is |
|---|---|
| `paper/kit.js` | Paper, card slabs with a cut edge, hand-cut outlines (`blob`, `ribbon` for a winding path), `paper()` shared materials, `sheetOf` |
| `paper/paper.js` | The stage: light, lens and film pass, the theatre behind (sky, hills, clouds on threads), she and her unicorn, walking, way-finding, taps, the camera director, toys, doors, sound, the readout |
| `paper/lands.js` | Where each set stands in the world (`ORIGIN`), which sets are awake together (`NEAR`), `SPREAD`, the islands' outlines |
| `paper/set-*.js` | One file per place: `eiland` (the first test island, kept as the reference picture), `dorp` (village), `bos` (forest), `huis` (the room inside her house). `{ name, build(S) }` |
| `paper/props.js` | Things for more than one set: her house, flower beds, the flower in her hand, tufts and wild flowers, windmills, fountain, bench, lantern, log cabin |
| `paper/toys.js`, `farm.js`, `picnic.js`, `dog.js`, `critters.js` | The swing and slide; the farm; the picnic; the dog and her ball; the smaller animals |
| `paper/cut.js`, `kids.js`, `figures.js`, `animals.js`, `things.js`, `people.js` | Figures: the shapes and the backing card, the sisters as paper dolls, the unicorns, animals, held things, people. Sheets: `figures.html`, `animals.html`, `people.html` |

The seams, each one place in `paper.js`:

- **A set** builds everything under its own group with the toolbox `S`: `floor`, `floorBox` (a floor of height `null` is a hole), `wall`, `solid`, `tap`, `figure`, `lollipop`, `pine`, `sea`, `lamp`, `door`, `play`/`stopPlay`/`walkThen`, `free`, `heightAt`, `move`, `hand`, `head`, `offer`, `glue`, `at`. A set thinks in its own measure; the stage moves what it registers to its place in the world.
- **Gluing.** Everything that stands still is glued into one mesh per kind of paper with its colour in its corners; a thing that moves as a whole (a tree's crown, a windmill's sails) is glued inside its own group (`S.glue`). `paper()` materials are shared and never changed. Whatever moves sits in a group marked `userData.live`.
- **Two real lights, many lamps.** A set describes lamps; the stage gives its two lights to the lit lamps nearest her. Never add or remove a light or throw a material away while playing: the graphics chip rebuilds programs and the game hitches.
- **The camera director.** A set lists shots: a zone on the floor and how to look. Numbers glide. On a bridge the camera looks straight along it. A close, low shot needs a clear way to the camera: plant nothing there.
- **A toy** (`S.play(toy)`) takes her over: the finger belongs to the toy, the camera looks at the toy. One rule for every input: sideways pushes, touching her gets off. `toy.rest` makes the island's tune come closer.
- **A door** (`S.door`) is a cut between two doors of the same name. Nothing is built at a door.
- **Way-finding.** A tap is a place to go; she takes the straight line if it is free, else a way round. A held finger steers directly. She can never stay stuck: standing where she cannot walk, she steps clear.
- **Figures** are cards with frames. `f.act(tick)` picks the frame in stop-motion steps; `f.lift` and `f.lean` are smooth.
- **A pixel budget** of three million caps what is drawn on big screens.

Traps that have bitten more than once: a `// comment` at the end of a dense one-line statement swallows the rest of the line (put comments on their own line); a test hook's field called `on` is overwritten by `__p.toy()`; `placeAt` in a test puts the unicorn just north of her, on top of whatever is there.

## The world

One world. `?set=dorp` starts her at her own front door.

### The village (`dorp`): built

Her house on a terrace with a flower garden and two windmills; the room inside (beds she hops onto, a lamp); the fountain square with the dog and her ball; the playground (a real swing, a slide); the pond with ducks and benches; the unicorns' meadow; the farm in the south (well, watering can, carrots that grow and are pulled for the pig, a scarecrow and its birds, the hen and chicks); lanterns; butterflies; wild flowers to pick.

People live here now (`folk.js`): grandma knitting on the square's bench (sit on the free half and she waves), the accordion player on the square (silent until tapped), the gardener asleep in his wheelbarrow by the carrots (a tap, or a full watering can), the fisherman at the pond (a fish, a fish, a boot). The brambles on the east bridge bloom open when watered; the fountain fills the can as well as the well.

Also new: a seesaw on the playground for her and the unicorn (kick off just as she lands and the unicorn is thrown higher each time, until it turns a somersault); a paper aeroplane on the terrace that really glides; a dolphin that leaps over the long east bridge once on every crossing; the stall is a real fruit stall (an apple to give away). No grey stand-ins are left: the race arch, the zipline's pole and the bike were taken away until there is a race, a zipline and a step.

### The forest (`bos`): built as a first pass

Bigger than the pixel game's. A log cabin (no inside yet), the cave's rock with a close shot at its mouth (no inside yet), the clearing with the picnic the animals come to, the orchard, the nook, the oak with a platform. Hedgehog, owl, squirrel. The crossing (2026-11-29): an old silver beech in a ring of trodden earth where every path starts, a picture signpost, and hide and seek with her sister in the bushes round it (`crossing.js`). To come: a fawn, a row of boar piglets, more squirrels (cards drawn); the inside of the cave and the cabin; the ride down the zipline from the oak to the village; hide and seek in the bushes; mushrooms.

### The meadow (`wei`): built as a first pass

Not a port. East over the long bridge the brambles shut. A wide meadow of flowers with a windy hill on two levels (**the kite** lies on its top: run and it climbs, on the hill the wind holds it), **the balloon on a rope** at the back (up she goes and the camera pulls far back until the islands lie below like models), the waterfall with its pool and five stepping stones that each sing a note (she hops from stone to stone), the otter in the pool, dandelion clocks to blow, the sheep's pasture (puff, then the wool flies) with a lamb, the bakery with the baker outside (he hands her a bun to give away), the painter at her easel by the pool (tap by tap: strokes, a rainbow, a unicorn). To come: the inside of the bakery, the cave behind the waterfall, bees, a bridge south to the beach (the path already ends there).

### The beach (`strand`): built as a first pass

South of the meadow over a long bridge (the beach's own). Not a port. A wide island of sand with a green dune. **The sandcastle**: every tap she builds a piece more (tower, tower, wall and gate, big tower, flag); it stays; a tap on the finished castle and she jumps on it. **The lighthouse** on its rock: a tap lights it and two beams turn over the sea; at night it is on by itself. The pier, with the gull on its posts (it flies from post to post, every other time with a fish) and the seal on a rock (claps; a tap on the clapping seal: a ball on its nose). The crab (dances; a tap on the dancing crab, or running at it: it digs in and comes up elsewhere). The turtle (tucks in, then walks on). Palms (a tap shakes one; the first time a coconut drops), parasols, benches, shells. To come: the boat to the rainbow island, shells to hold to her ear, something to dig up, the dolphin for this bridge (the dolphin code only knows bridges that run east-west).

### The rainbow island (`regenboog`): built as a first pass

East of the beach over a long bridge (its own). (`eiland` is still the name of the first test island, a world of its own.) **A real rainbow** at the back, big enough to walk under: a tap and she is carried up one side, goes slowly over the top and fast down the other, the camera far back. **Paint**: three puddles; walking through one colours her feet and her next thirty-odd steps leave prints of that colour, which stay (the newest 140). **Mushrooms**: four springy ones; walking onto one bounces her, the big one highest. Two flamingos in a pink pond (tap one, the other does the same a moment later), the parrot on its perch (squawks), the rabbit and its three holes (a tap: down one, and it peeks out of the next; a tap on the peeking rabbit: found). Trees in the rainbow's six colours. To come: the rainbow tree and its fruit if the adventure wants them, the boat from the beach.

### The castle (`kasteel`): built as a first pass

East of the meadow's waterfall over a long bridge (its own), so the world is a web and not one long line: village, forest north; meadow east; from the meadow the beach south and the castle east; from the beach the rainbow island east. **The castle** stands at the back: a wall with a gate, a keep, two towers. Three windows with shutters: a tap on one and it opens and somebody looks out (an owl, a chick, a squirrel: always the same one in the same window). **The carousel**: she and the unicorn ride across from each other; pushing turns it and it keeps turning; a touch on her stops it. The peacock (its tail opens into a fan; a tap on the fan and it shimmers), the baby dragon asleep by its rock (smoke ring, smoke ring, then a flame and fireworks). A fountain in the court, two flower beds. To come: the hall inside (the gate is a picture so far), the garden behind, somebody funny at the gate, the treasure.

### How many islands exist at once

All of them, built once at the start (`WORLDS` in `lands.js`: the first test island is a world of its own, everything else is one world). Every set is stepped all the time. A set the camera cannot see is not drawn (its root is hidden: `view.intersectsBox` in the frame loop); without that the far islands cost about 200k triangles at her door. The sea is glued in pieces of 44 by 22 steps, and a piece the camera cannot see is not drawn either. `?set=wei` starts on the meadow with every gate open. A set well outside the picture also keeps its pieces' places instead of having three.js work them all out again every frame (`matrixWorldAutoUpdate` on its root, the scene itself never moves); it wakes 10 steps before it comes into view.

**Where a frame's time goes** (2026-12-03, Oscar's M2 Air, headless at his window's size, `tests/t-paper-perf.mjs`; `FLAGS="--disable-gpu-vsync --disable-frame-rate-limit"` unlocks the frame rate to see the headroom): about 10 ms a frame, and it follows the number of pixels, not the triangles or the game's own code: 1 million pixels 5 ms, 3 million 9.6, 5.3 million 17. Of the lens pass, the 4x multisampling costs 2.7 ms, the half-float picture 1.5, the soft focus's 24 taps 1.6, the mipmaps for the glow 0.8 (`?msaa=`, `?hdr=0`, `?mip=0`, `?dof=0`, `?post=0` to measure). Sharp pixels now skip the taps. The pixel budget (3 million) shrinks by itself when frames keep coming late and grows back after a smooth while (`fitPixels`; the readout says "fitted to the machine"; `?px=3` fixes it). No version since 2026-11-29 was slower than another in headless, standing or walking (`tests/t-paper-perfwalk.mjs`).

## Order of work

Done: the paper things and forest animals; all sets at once; the brambles; the meadow; people; the beach; the first things with a little real mechanism in them (seesaw, aeroplane, kite, balloon, sandcastle).

1. More things to work with her fingers, Lumino City and Pok Pok style, one per place: a lift on a rope up the oak (and the zipline down), a crank, a marble run down the windy hill, shutters with somebody behind them.
2. The insides and the boat, see below (the rainbow island and the castle are built as first passes).
3. The insides: the cave, the cabin, the bakery.
4. The thread of the adventure (he said yes to it on 2026-11-27), and the hookshot as a try.
5. What a game needs round it: the start screen with the two sisters, saves, the on-screen stick and buttons, the controller, bedtime.

## How to work

- **Tests.** `tests/t-paper-smoke.mjs` is the half-minute look (loads, every named place can be walked to, pictures of a few places: `AT=fountain,swing SET=bos`). `tests/t-paper-play.mjs` has one part per thing to play with (`ONLY=swing|slide|house|dog|animals|farm|forest|flowers|meadow|people|seesaw|plane|beach|rainbow|castle|swim|hook`). `tests/t-paper-look.mjs` guards the first island's picture: run it when the stage's light, lens or gluing changes. `t-paper.mjs` (first island), `t-paper-dorp.mjs`, `t-paper-cross.mjs` are older and longer; the last two still carry places from before the spreading out.
- **Never a full round before a publish.** Check what changed, look at a picture, push.
- **Helpers** draw figures well from `STYLE.md` and a precise brief: new files only, their own browser port (`PORT=9555`), no commits. Their sheets go to Oscar.
- **Phone.** He holds it lying down: 750 by 313 points. He has not yet read the frame rate on the phone with the big world; on his laptop it was 60 after the pixel budget. Watch draws (about 180 at her door now).

## History

The log of 2026-11-26, the log of the night of 26 to 27 November and the appendix on what the pixel game had are in `PLAN-history.md`. Read them only when a question goes back that far.

## Figures to draw

Each girl and unicorn needs a side, front and back view.

- **Anna and Fenna:** stand, walk, sit, arms up (a tool is hers), carrying overhead, riding, swimming, asleep, climbing. Eleven outfit pieces in five slots.
- **Unicorns:** the egg (per kind), the baby, the friend she rides (with wings), the mama, the old unicorns.
- **Animals, by island:** dog, chicken and chick, ducks, pig; hedgehog, owl, squirrel; sheep, deer, cricket, otter; crab, gull, turtle and babies; rabbit, parrot, flamingo; peacock, dragon; whale, dolphins, jellyfish.

## Thinking you can see (Oscar, 2026-12-04)

Oscar: "in the cutscenes sometimes the witch or the sisters think and its indicated with a purple spiral but its not clear to
others at all this indicates thinking". The spiral is gone. A first try put a picture of the problem in the cloud (the
pumpkin, the baby who fell, mama on the tower), rocking; Oscar: "rocking sway and humm can be fine. but the content of the
thinking balloon not so much ... some sort of facial expression with hand under chin and like "..." with the dots appearing
and dissapearing would perhaps be better". So now somebody who does not know yet (`bubbleOver(S, name, THOUGHTS.dots, 0,
size, true)` in `bubble.js`) gets a cloud in which three dots come one by one and go again; she puts her hand under her chin
and looks up, with a small closed "hmm" mouth (a sister's pose `think` in `kids.js`, the witch's drawing 13 in `story.js`),
sways her head from side to side and hums "hmm-mm" (`sfx.hum`). Then the aha, as before.

## Pacing and the climbs (Oscar, 2026-12-05)

- **The witch's first meeting** (`folk.js`, `LAND`): she landed and began stirring at once ("weird and rushed"). Now, off her
  broom, she stands a moment, laughs at the egg (a hop, arms up), holds her hand out over her cold pot for a breath, and only
  then snaps it alight and stirs; every later beat is 3 s later (the film is about 36 s). Her broom is drawn against her
  on purpose (`b.with`, witchfly.js). Test: `t-paper-meet.mjs`.
- **Candy island**: the baby no longer leads her to the cake ("stop that. just make him behave as normal"): no sniffing,
  neighing or trotting off; it follows her as everywhere. Nothing points her at the cake now; the film still comes the
  first time she stands on its top.
- **On the cake's top** ("the sister is there immediately in the scene. it feels too abrupt"; she was put there on a cut):
  a few wafers up the stair her sister comes running from off the picture and up the wafers behind the baby
  (`mamafly.js` `stepZusUp`, the stair as a rail: `hill.rail`). On the top the film starts without a cut: the girl walks to
  her place, the baby comes round behind her to its own, her sister up the last wafers to hers; once all three stand
  there, a breath, then mama (`stepGather`; after 9 s anyone still on the way is put there behind a cut). On the stair the
  baby now walks to the stair's foot round the cake instead of being put on it. Test: `t-paper-cakeclimb.mjs`.
- **Down the meadow's mountain** ("buggy jittery"): on each wall the baby was put at the foot a tier below the moment she
  started down, fell there, and was put a step aside when she arrived. Now it walks to the wall's edge on her tier and
  watches her climb, and once she is off the wall it bounds after her in one arc you can see (`climbwall.js`,
  `uni.wallLeap`); her own step over the lip slides instead of jumping. Test: `t-paper-descend.mjs` (`UP=1` the way up).

## The traffic island (Oscar, 2026-12-05)

"my kids like games where they can like drive around a bit in a car or scooter and wait for traffic lights and there's
other characters in cars n bikes n whatnot ... it can be quite a large island no problem. feel free to be creative"; and
then "we should also be able to ride a scooter, maybe a skateboard. let there be a train going around on tracks that we
have to wait for every now and then". Built the same day (`set-verkeer.js`, brief `islands/verkeer.md`); what goes beyond
his words is Claude's own.

- **Where:** a bonus south-west of the village (`ORIGIN.verkeer`), reached by the flying unicorn like the rocket and the
  submarine islets (`?set=verkeer` starts there). A paper toy town like a play mat: a ring road, a main street east to
  west, a street north to south; a row of Dutch gabled houses on the main street; a red bike path round the outside.
- **The roads are data** (`verkeer.js`): lanes on the right, turns through the junctions, the drivers. Everybody brakes
  for whoever is ahead, her on foot, her unicorn and the geese included; nobody bumps into anybody. The crossroads in the
  middle has lights (a tap on a pole's yellow button turns them sooner); the other four junctions are give-way, one at a
  time, and nobody goes in unless the way out is free.
- **Her car:** pink, with a lilac trailer for her unicorn, parked by the landing. A tap and she climbs in, the unicorn
  hops into the trailer. It drives freely (Oscar, the same day: "why not let us drive freely"; it kept its lane at
  first): where the stick points, towards a finger held on the ground, to where a tap was, over the roads and the grass,
  as the boat steers. It turns as a car does, a little even standing still, and backs up by itself when she points away
  from a wall. Houses, fences, trees, the others and whoever walks stop it; along a road it stops by itself for a red
  light, a shut crossing and the geese (steering away always works), a shut barrier is solid, and everybody brakes for
  it, the train too. The camera comes closer and lower while she waits. A tap on the car: its horn (drivers near by
  wave). A tap on her: on a road she pulls in at the kerb, elsewhere she stops (never on the rails, the bike path or a
  road) and hops out. Her car is a lane's only for the way to the garage after a tap on it, the visit itself and
  pulling in at the kerb; her next push frees it.
- **The others:** a fox (red car), a pig (mint car), a mouse (a little mustard car), a bear (a yellow truck of potted
  flowers); a rabbit on her bicycle and a hedgehog on a kick scooter on the bike path. A tap: a horn and a wave, or the
  bell. Figures on `verkeer.html`.
- **The train:** a blue engine with a frog driving and two wagons (logs, milk cans) on an oval through the east of the
  town; it crosses the main street twice. The barriers come down, the lamps blink, the bell rings, everybody waits. It
  stops at its little station a while and toots before it goes.
- **The geese:** a mother goose and three goslings waddle from their pond over the zebra crossing to the shore and back;
  she waits at the kerb till no car is near, and everybody stops for them.
- **The boards:** a kick scooter and a skateboard on a rack by the landing. A tap and she rides it (stick, arrows, a
  finger), a kick now and then and gliding in between, no faster than her unicorn can trot; a tap on her and she steps
  off, and it waits where she left it.
- **Behind the houses:** the gables are tall, so the strip right behind them is the houses' own back gardens (a low
  white picket fence, washing on the line in two), and on the north road behind them the camera stands higher and looks
  over the roofs (the shot `achter`, and the car's own high shot there).
- Test: `tests/t-paper-verkeer.mjs` (`ONLY=look|drive|wall|light|rails|tap|lay|garage|gtap|gfoot|ride|wait|board|soak`; soak: three minutes of traffic,
  nobody stuck for good).
- **The garage** (Oscar: "well why dont you build those things"; Claude's pitch): a lay-by on the south road's westbound
  lane under the train's oval, a red pump at its east end and a car wash at its west end. Driving west along the south
  road she steers onto the lay-by, or a tap on the pump or the wash from anywhere takes her there, and her car slides onto
  the lay-by (the kerb's own sideways move, deeper: it never leaves its lane, the others pass it by). At the pump she hops
  out, holds the nozzle in the filler cap on the car's back deck, glug glug, the dial's needle once round, ding, and in
  again. At the wash a blue frame on rails rolls over car and trailer three times: foam (bubbles pile up on the car, on
  her head, on the unicorn), water, the dryer blowing them off; the car twinkles, waits for a gap and pulls out. While the
  frame waits, its two standing brushes hang folded up under the beam (behind them she was hidden). On foot: a tap on the
  pump dings, on the wash its brushes spin. Test parts `ONLY=garage` (by the test's hook), `lay` (steering onto the lay-by),
  `gtap` (a real tap on the pump), `gfoot` (on foot right by the pump and the wash).
- **Riding the train** (Claude's pitch): a little open red coach right behind the engine, a bench at each end; the
  train now stops with the coach at the platform. A tap on the train: she goes to the platform and waits; when it stands
  there she climbs onto the front bench and her unicorn onto the back one, it waits a moment and goes. Round the town,
  the crossings shutting for her too; at the station a short stop and round again. A tap on her: off at the next stop
  (at once if it stands there). A tap on the engine while she rides: the frog toots and waves. Test part `ONLY=ride`.
- **Her sister along** (Claude's pitch): when the girl takes a board her sister comes running, puts the other one down
  half a step nearer and rides behind her along the way the girl went (2.5 back, behind the unicorn), rolls up and steps
  off when the girl does, and runs home; her board stays where she left it. When the girl goes to the platform her
  sister comes running too, the train waits for both, and she sits beside her on the front bench (on the side away from
  the camera, sliding over along the bench at the oval's ends); off they get together. Cars stop for her as for the girl.
- Not yet: her sister in the car (the trailer is the unicorn's); other drivers at the garage; the traffic only moves
  while she is on the island.

## The hospital island and the MRI scanner (Oscar, 2026-12-07)

"How about creating a secret island with a hospital and inside it, there should be a way of going inside an MRI scanner
and then operator will see something funny inside the character going inside the scanner. Could be a cutscene. Make sure
there's enough other things to do see and interact with just like on other islands." (For a talk to MRI researchers,
demoing what Claude Code can make.) Built the same day (`set-ziekenhuis.js` outside, `set-mri.js` inside, the toys in
`hospitaltoys.js`, the scan pictures in `scan.js`, figures on `ziekenhuis.html`, brief `islands/ziekenhuis.md`); what
goes beyond his words is Claude's own.

- **Where:** a secret out at sea north-west beyond the forest (`ORIGIN.ziekenhuis`), reached only by the flying unicorn
  (`?set=ziekenhuis` starts there). A white hospital with a pink heart-and-plus sign (not a red cross), glass doors that
  slide open as she comes, birches and chamomile in patches.
- **The scan (a film):** a tap on the scanner, its table or the nurse. She lies down on the table, the nurse lays the head
  coil over her head, the table slides her in head first; the camera goes behind the glass to the operator while the
  scanner knocks and buzzes and her head comes in line by line on the monitor, a grey sagittal slice. Then the funny
  part, in turn: her brain's activity lighting up red and yellow in the shape of a unicorn (with a colour bar), a unicorn
  running in a wheel in her head, the sweets she ate. The operator leans in, stares over her glasses and laughs till she
  cries. Back out, a coin the first time.
- **Inside, the check-up corner (Claude's):** the doctor listens to her heart with the stethoscope (ba-dum, paper hearts
  float up), every other time her unicorn's, quicker and higher; a scale whose needle swings on a real spring, round and
  round when her unicorn hops on; a light box with X-rays in turn: a cat that swallowed a fish, a dog with a rubber duck in
  its tummy, a unicorn whose horn is a bone too.
- **Outside (Claude's):** an ambulance whose blue lamps flash and sing two notes (it wakes the grandpa); a pink helicopter
  on its pad: each tap gives the rotor a push, it slows by itself, and pushed fast enough it lifts off, hovers rocking and
  settles again (a coin the first lift-off); a grandpa in a wheelchair with his leg in plaster under the birches, asleep,
  who waves his crutch and wiggles his toes; three coins lying about.
