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

- **Flippers and a snorkel** (his idea: "flippers + snorkle somewhere that allows us to enter some waters"). The otter in the meadow's pool dives and brings them up; she holds them over her head (`gift` in `gear.js`), and from then on **light water** is a floor for her: she swims, up to her shoulders, the mask on her face, slower; the unicorn paddles along. Light water so far: the pool under the waterfall, the village pond, the flamingos' pond. The dark sea stays shut, so bridges and gates keep their meaning. (`S.water`, `S.gear`, `stepMask` in `paper.js`.)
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
- **The shop** stands on open lawn north-east of the square now, a closed shopfront with a door. Prices are much higher (the onesie 30, the wings 25, a bow 2); her coins and the prices show as **one coin and a number** (Oscar asked for numbers), the cheapest things first.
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
5. **The dance**: the table folds away, everybody (the castle's people too) makes a ring round the middle in two rows, open
   to the camera, and cheers and claps on the beat; in the middle the girls, the witch and the unicorn dance. Freeze when the
   music stops, three dances, then the sleepy end as before.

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
  door on each landing to a puzzle room of its own (set-kasteelpuzzel.js: the paintings, the kitten, the shape box; on 2026-11-29 Oscar swapped the last two for the story blocks, egg to baby in order, and a footstool pushed against a toy chest as a step up to a key on a high shelf); the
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
  scratches her chin under a swirly cloud; **aha**: a star pings over her hat and the hat springs up; only then her three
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
  west side to the lawn at the front left; while she climbs the west side it steps aside like the lollipops.
- **The climb**: her baby comes a wafer behind her (it walked between her and the camera); a push held one way keeps her going
  where the stair turns under it (held right she stood stuck on the last wafer); on the top a held key stops her a moment only.
- **The strawberry** is eaten in three bites, one out of each side and the rest; its leaves are left lying. The camera comes
  close for a bite and her baby takes its other side (mine: they share it). While her baby waits on the top it looks at the
  strawberry, hops and calls, and the strawberry sparkles (mine: the girls cannot read). Eaten up during the story, it starts
  mama's film (`hill.onEaten`) and stays eaten till the film is over; otherwise it grows whole again after a while.
- **The film** (mamafly.js, beats in `B`): mama glides to the tower as before; then back on the cake the three stand across its
  top side-on, her baby nearest the castle and nearest the camera. Excited (hops, turning about, neighs, little stars, about
  3.5 s); she looks up after her mama; up on her hind legs kicking, a big hop, plop; a run-up of little hops, up, plop again;
  sad (head down, three falling notes, two tears, the camera slowly in, about 4 s); the girls think, a swirl over each (about
  4.5 s); aha, a star; both think of the witch on her broom while her baby looks up at their clouds. About 41 s in all. (2026-12-02: about 45 s, with her wish bubble and her crying: see below.)
- Tests: `t-paper-candylead.mjs` and `t-paper-mama.mjs` eat the strawberry to start the film.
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
  wish comes back over her head until the girls start to think. About 45 s. Test `t-paper-mama.mjs`.
- **The feathers are worn in her hair** (paper.js `stepHairFeathers`, Oscar: "the feather after getting it from the parrot
  should be worn by the character in hair"): every feather she has stands up behind her head in a little fan till the wings
  are made. `S.feathers.inHair(bird, on)` hides one while a film flies it to the pot; `hairAt(bird)` is where it is.
- **The witch's try, retold** (folk.js mode `try`, beats in `TRY`): the girls' clouds (mama on the tower, the baby plopping),
  her swirl, aha; then she thinks of the feather (a bubble of it) and holds her open hand out to the girl while the feather in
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

All of them, built once at the start (`WORLDS` in `lands.js`: the first test island is a world of its own, everything else is one world). Every set is stepped all the time. A set the camera cannot see is not drawn (its root is hidden: `view.intersectsBox` in the frame loop); without that the far islands cost about 200k triangles at her door. The sea is glued in pieces of 44 by 22 steps, and a piece the camera cannot see is not drawn either. `?set=wei` starts on the meadow with every gate open.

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

## Log of 2026-11-26 (as it happened; the sections above are the summary)

- 2026-11-26: plan written, and the list checked against every `js/world-*.js`, `js/act-*.js` and the named places in `js/map.js`; Oscar agreed to the list.
- 2026-11-26: step 2 (figures with outfit layers) built, **approved by Oscar on the figure sheet** (2026-11-26), with the four choices made along the way (carrying in front, the dotted bow, the balloon on its thread, blinking).
  - The sisters are paper dolls (`paper/kids.js`): poses stand, walk, sit, hold, up; eyes that shut and blink; all eleven things the stall sells in five slots, in side, front and back view. Plain, they are pixel for pixel what Oscar approved (checked against the old drawing code, all 13 frames of all three views).
  - Points on her card (`kidPoints`: hand, between her hands, top of her head, seat) for things she holds or sits on.
  - On the island: `?who=fenna`, `?wear=kroon,ketting,jurkregenboog,vleugels,ballon`; in the console `__p.wear([...])`, `__p.pose('sit')`.
  - Shared shapes and the backing card moved to `paper/cut.js`.
  - Seen at phone size on the island: dresses, wings, hat, crown, bow, wreath and balloon read; the necklace does not and the rabbit barely does. That is risk 3 above, left for the test piece.
  - Still to draw for later steps: riding, swimming, climbing, asleep in bed (lying down), and every unicorn pose. The test island and figure sheet exist (`paper/index.html`, `paper/figures.html`; `node cdp.mjs tests/t-paper.mjs`).
- 2026-11-26: step 3 (the test piece) started in the main session. Sorted by which risk each part answers. Done so far:
  1. **A readout for the phone** (`/paper/?fps`, also with `?set=dorp`): frames a second and the slowest frame, how tall she is in points and which shot is on, draws and triangles; switches `?shadows=0`, `?dof=0`, `?post=0`, `?dpr=1`, `?bake=0` to see what costs what.
  2. **Oscar's phone, the test island, 2026-11-26** (before the gluing of item 3 went further): everything on 53 frames a second (slowest 45), 202 draws, 45k triangles, she is 58 points tall; without shadows and soft focus 60 (slowest wobbling round 30), 116 draws. What that says: 60 is the cap, so the full look had no room to spare on the smallest set; the pair cannot tell shadows from soft focus apart. **Asked for, not yet in:** the village with everything on, with `shadows=0` alone and with `dof=0` alone. Do not pick what to trim before those are in.
  3. **He holds the phone lying down: 750 by 313 points at x2.** Every phone test uses that shape first (upright is second). 750 and not the full width means the page does not draw under the notch; look at that when the on-screen buttons come.
  4. **Pieces are glued** (`bake` in `paper/paper.js`): everything outside a group marked `userData.live` becomes one mesh per kind of paper, each piece's colour kept in its corners (`sheetOf` in `paper/kit.js`); a thing that moves as a whole (a tree's crown, a cloud on its thread) is glued the same way inside its own group; the sea is one mesh, rocked on the graphics chip. The island went from 757 draws to 69, the village blockout draws about 120. The picture is unchanged.
  5. **The look is guarded** (`tests/t-paper-look.mjs`): six still shots of the island (day and evening; desktop, phone lying down, phone upright) against reference shots, passing only under 0.02% of the picture (two untouched runs differ in 0.001%). `PRE=ref` takes new references; run it around every change to the stage.
  6. **A set can be built and thrown away.** `paper/kit.js` is the kit (paper, card, outlines), `paper/paper.js` the stage (light, lens, theatre, she and her unicorn, walking and tapping), `paper/props.js` things that stand on more than one set (her house), `paper/set-*.js` one file per set: `{ name, build(S) }`, where `S` is the stage's toolbox (`floor`, `floorBox`, `wall`, `solid`, `tap`, `figure`, `lollipop`, `pine`, `sea`, `lamp`). `?set=dorp` picks one; `__p.load(name)` swaps it. Rules this sets, to keep when the kit is frozen:
     - `paper()` materials are shared and never changed after making. A material a set changes (a glowing pane) is made once at the top of its file and kept.
     - Whatever moves sits in a group marked `live`. Taps still find the hidden glued pieces.
     - The stage owns exactly two lamps (`S.lamp(0 | 1, ...)`), dark when unused. Adding or removing a light, or throwing a material away, makes the graphics chip build programs again: a hitch at every gate. Figure and sea materials are therefore kept and handed to the next set. `tests/t-paper-dorp.mjs` goes island, village, island six times and fails if anything piles up or any program is built twice.
     - A floor with height `null` is a hole (the pond). The first floor that holds a spot counts.
     - The village builds in about 65 ms on the Mac; the phone's time is the last thing on the readout's third line ("built in ... ms"); it counts the building and gluing, not the first frame's upload to the graphics chip.
  7. **The village blockout** (`paper/set-dorp.js`, live at `/paper/?set=dorp`): everything where `js/map.js` has it, by `T(x, z) = ((x - 31) * .6, (z - 42) * .6)`, on three levels (beach, green, and a terrace in the north with her house and two stairs). Real ground paper, her real house, 30 real trees, sea and shadows at village size; fountain, stall, benches, lanterns, swing, slide, pond, pen, arch, sword stone, pole, mud and the two bridges in grey card. 16 named places of the old map can all be walked to (a flood over the floor, `__p.reach()`). **That settles the tile-coordinate question for now: yes**, a set can sit on the old map through one linear map, so `MAP.*` spots keep their meaning; at 0.6 the village is about 25 by 20 steps and does not feel empty or crowded in the blockout. The south lobe and the west lobe are the thin parts. Oscar saw the first shot and found the grey house bland beside the island's; told it was a stand-in he said "ahh ok". The real house and real ground are in because they cost nothing.
  8. **The camera director** (top of the set section in `paper/paper.js`; the shots themselves in each set file). A shot is a zone on the floor plus how to look: span (how wide the picture is, so how small she is), rise, a small yaw, how far it follows her, soft focus. All numbers glide from one shot to the next; a new set is a cut. The stick is turned by the camera's yaw, so 'up' is always away from the camera; her left/right and front/back drawings follow the screen too. A shot's zone has a wider way out than in (`pad`). Tested on the village by walking her over every border both ways with a key held (that proves one change per crossing; that she keeps her heading is true by construction there), and with a finger held still on the glass onto the east bridge and into the playground, where the camera turns (`tests/t-paper-dorp.mjs`). The island's one shot is its old camera exactly.
     - **On a bridge the camera looks straight along it.** With a yaw, 'up' walks her into the railing. Yaw only where she has room.
     - **How tall she is, at the size of Oscar's phone (points; measured in the test browser at 750 by 313, not read off his phone):** at her door 76, pond 65, mud 64, playground 59, pen 58, the village's wide default 51, the two bridges 26 and 27. The floor the test holds: 40 wherever there are things to tap, 22 where she only walks through (`play: false`).
     - **A finger that just misses still counts** (`nearTap`): anything that answers a tap is at least 48 points across on the screen, however far back the camera stands.
     - Confetti is cut from the shared paper and never thrown away, and one bit is drawn out of sight at the start, so the first tap on an animal builds nothing while she watches.
  9. **Oscar's laptop, the village, 2026-11-26:** 45 frames a second at her door, 40 on the east bridge, built in 82 ms. A laptop window at x2 is five to seven million pixels against the phone's one, and soft focus, shadows and the film pass are paid per pixel. With the budget below he reads 60 at both spots. So the picture now has a **budget of three million pixels** (`BUDGET` in `paper/paper.js`; `?px=0` switches it off, `?px=4` sets another): over it, the picture is drawn coarser and stretched. The phone is under it and unchanged. The test browser could not show his 40 (it reads 54 to 60 at the same size, `tests/t-paper-cost.mjs`); his own reading settled it. He says the phone tends to run better than the laptop.
  10. **The village's paths are cut by hand** after Oscar saw the first blockout's tile rectangles: `ribbon()` in the kit for a winding path, blobs for the square, the sand and the patch, stepping stones for side paths; lanterns stand beside paths, not on the old grid.
  11. **A sheet of paper between sets, built and taken out again the same day.** The first gate swapped the village for the forest mid-bridge behind a sliding sheet. Oscar: it gets in the way, and the islands feel very close. It is gone (the commit before this one has it, `stepGate`, should a door ever want it).
  12. **One world** (`loadWorld` in `paper/paper.js`; `tests/t-paper-cross.mjs`). Each set file still thinks in its own measure; the stage puts it at `ORIGIN[name]` and moves whatever it registers (floors, walls, solids, shots' zones, places, lamps). `?set=dorp` builds the village and its `NEAR` neighbour the forest, about 110 ms together on the Mac. The stage asks every set that exists for floor, walls, taps and shots; which set she stands on (`set`) decides only the shot for "everywhere else", and whose trees are drawn loose. Rules this sets:
      - **A shared thing has one owner.** The north bridge, its floor and its far shot are the village's, all the way to the forest's shore. The forest builds no bridge.
      - **One sea** for everything that exists (`buildSea`): each set says what water it wants, the stage makes the rows once.
      - **Two real lights, many lamps.** A set makes lamp descriptions (`S.lamp`); the stage gives its two lights to the two lit lamps nearest her.
      - **The shadow sheet follows the camera** on these sets (`shadow: { follow: 20 }`), moved in whole stitches so shadows do not crawl. The island keeps its own still sheet.
      - **The trees of a set she is not on are one glued piece** (`glueTrees`), swapped for the loose, tappable trees when she steps onto it; a test holds her mid-bridge and checks the picture is the same either way (0.005%). From her door, with the forest in view: about 85 draws and 160k triangles on the phone's shape.
      - **The bridge's length is one number**, `NORTH_GAP` in `paper/lands.js`, now 13 steps (it was 6): about six seconds of walking, in the far shot. Oscar has not seen this length yet.
      - Who lives on a set (`S.figure`) stands in the world's measure: use `S.at(x, z)` for where.
  13. **The forest blockout** (`paper/set-bos.js`, `/paper/?set=bos` starts her there): real ground, 46 real trees, the cave's rock with a dark mouth, the clearing, orchard and nook, winding paths, and in grey the atelier, the seven bushes and the oak with the treehouse. At the cave's mouth the camera comes close and low (she is 84 points tall there on the phone's shape). **A close, low shot needs a clear way to the camera:** no tree is planted between the mouth and where the camera stands, or she is hidden behind it. The cave is not a room yet: the mouth is a dark card.
  14. **A tree is one draw** (two with its shadow): trunk and crown share shadow flags and paper side. Trunks now take the shadow of their own crown, which changed 0.05% of the island's picture; the reference shots were taken again on purpose (2026-11-26).
  15. Walking the whole bridge both ways: two changes of shot each way, the longest frame 17 ms on the Mac, no program built, nothing left behind after three more crossings.
  16. **Making the two islands rich before adding a third** (Oscar, 2026-11-26: animals, interactions, the slide and swing, going into the house; "with this new style we can have much more meaningful interactions"). In three slices, each published for him to react to:
      - **Done: the swing and the slide** (`paper/toys.js`; `tests/t-paper-play.mjs`). A toy takes her over through one seam in the stage (`S.play(toy)`, `toy.step(dt, inp)`): while she plays the finger belongs to the toy, and the camera looks at the toy so the picture holds still. One rule for every input: sideways pushes (the stick, or a finger held left or right of her), touching her (or the jump key) gets off. The swing is a real pendulum: a finger held one way for six seconds leaves her under half height, pushing in time takes her to the top. Letting go throws her as the swing moves (a good bit harder than a real swing would); thrown into the pond or the sea she lands there with a splash and hops back out. A close shot with a toy in it needs a clear way to the camera, like the cave's mouth.
      - **Done: walking into her house** (`paper/set-huis.js`; doors in `paper/paper.js`). The girls' bedroom is a set of its own, built like a doll's house with the front off, standing far beside the world where no camera of the world reaches (and the world's cameras do not reach it: 18 draws inside). `S.door(name, zone, stand, dir)`: two doors of the same name on two sets are one doorway; walking into one in its direction is a cut to the other, with a short dip to dark, and nothing is built. Her front door opens by itself when she comes close; walking along the house does not take her in; inside, walking down off the front of the room anywhere is the way out. A bed is a toy: she hops on and shuts her eyes, a push and she is up. The lamp answers a tap. `reach()` goes through doors.
      - **She finds her way round things** (`wayTo` in `paper/paper.js`). A tap used to send her in a straight line, and she stuck behind the flower pots on the way to her own door. Now: the straight line if it is free; otherwise a flood over the floor from where she stands (a few steps beyond the goal at most) and the corners cut. A finger held down still steers her directly.
      - Then: the animals. Eight are drawn on a sheet of their own (`paper/animals.js`, `/paper/animals.html`, `tests/t-animals.mjs`; made by a helper from the rules in `paper/STYLE.md`): dog, hen, chick, pig, pond duck, hedgehog, owl, squirrel, each with its frames. **Waiting for Oscar's yes on the sheet.** The helper's own doubts: the duck's dive is the weakest drawing, the walks are subtle at phone size, the hen's nest pose has no nest. The dog gets its part first, and with depth.
      - **Done: the animals have parts** (`paper/dog.js`, `paper/critters.js`). The dog waits on the square, says hello, comes along (over the bridge, into the house), sits when she stops, rolls over, and fetches the ball she kicks (a ball that really rolls and bounces). The hen lays an egg, chicks hop, the pig gets up out of its mud, ducks dive and swim on, the hedgehog curls up when she comes close and rolls when tapped, the owl sleeps by day and hoots when woken, the squirrel runs up the oak for an acorn. Oscar has the sheet's link; no word on the drawings yet.
      - **A tree between the camera and her can fold down flat**, like a page of a pop-up book, and stand up again when she has passed. **Switched off for now:** Oscar liked how it is made but found it odd on the open starting island ("we don't really get lost behind trees anyways"); he sees it for secret areas. A set turns it on with `fold: true`. So views are kept clear by not planting trees in them.
      - **She can never be stuck:** if she ever stands where she could not walk (the slide once let her off inside a tree: Oscar's bug), the stage steps her to the nearest spot where she can.
  17. **Oscar's steer, 2026-11-26, after playing the above:**
      - **Everything felt cramped.** Both islands are now spread out by one number (`SPREAD` in `paper/lands.js`): 1.5 at first, 1.8 after his second look ("spacing can be even more"); things keep their size. The pond moved to the middle of the west lobe, away from the playground. **Paths start inside the square's outline** so they are joined to it, and benches and lanterns stand beside paths, never on them (he saw a path stop short of the square with a bench on it). The dog stands on the square in the open. The camera's spans are unchanged, so there is simply more ground between things.
      - **The path to the mud floated on over the sand** where the green ends. A path now lies at the level of what it crosses: the green part ends at the edge, a second piece lies on the sand.
      - **Sound:** a soft wash of waves that grows as she comes near the sea or the pond and is gone indoors (`startWash`, `stepWater`). More sound to come: he asked for calm, small touches like this.
      - **A flower garden by her house** (his idea): two beds on the terrace (`flowerBed` in `paper/props.js`), on lighter grass thick with tufts: the first version stood in brown soil, which he found not cosy.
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
      - **The farm** (`paper/farm.js`; the `farm` part of `tests/t-paper-play.mjs`): the south of the village is green now and holds the well, the watering can, three rows of carrots, the scarecrow with three birds, the pig's mud and the hen. The loop: tap the can (she carries it in front of her), tap the well (the bucket goes down, the can is full, good for two rows), tap a row (she pours, the carrots grow in two steps), tap grown carrots (she pulls one and it flies to the pig, who eats it); an emptied row is seedlings again after a while. With empty hands or an empty can the can gives a hop: no wrong. The birds fly up when she comes close and settle when she has gone.
      - **Spacing 1.7** (1.8 was a little too much).
      - **On the swing she tilts with the ropes** (she leaned the other way): a toy's lean now turns her about the point she sits on.
      - **The ball is cut from paper** like the figures: a round card with a white band that turns as it rolls.
      - **The unicorns' meadow stands wholly on the green** (a corner of its fence hung over the sand).
      - **The fountain** has a basin, a pillar and a bowl of pale stone and water leaping in paper drops (three cut-outs shown in turn); a tap is a big splash.
      - **Benches** are painted wood and can be sat on: a tap, she walks round, hops on; a push and she is up.
      - **Lanterns** are a post with a paper lamp: a tap lights one, a tap puts it out; lit ones near her give real light (the stage's two lights go to the nearest lit lamps).
      - **The flower garden is flowers only**, of five kinds and many sizes (daisy, tulip, tall sunflower, rose, a stalk of bells). **The big ones can be picked:** up to five make a bunch in her hand, and whoever she taps next is given it (`S.offer`). A picked flower grows back.
      - Draws at her door went from about 110 to about 175 with all this (pickable flowers, lamps, birds, drops are loose pieces). Still unknown on the phone; if it costs frames, the birds and the flowers are the first to glue further.
      - **The forest is bigger** (its land about a fifth wider and a quarter deeper than the pixel game's, 84 trees) and has **a cabin of logs** where the atelier stood (`cabin` in `paper/props.js`; a tap knocks and the chimney puffs; no inside yet).
      - **The picnic** (`paper/picnic.js`) in the clearing: a tap on the checked cloth and she sits; the hedgehog and the squirrel come over and sit with her (they are asked through `guest` in `paper/critters.js`), a little cheer when both are there; a push and she is up, and they go home.
      - **Butterflies** (`butterfly` in `paper/critters.js`): five, by the garden, the farm and the forest's flowers. When she stands still near one for a moment it comes and sits on her head, and flies off when she walks on.
      - **Gusts of wind** (`stepWind` in `paper/paper.js`): now and then dark curls of paper cross the picture from the left; trees they pass sway, and a set's `wind(x, z)` spins its windmills. Out of doors only. `__p.wind(true)` sends one now.
      - Still open from his list: the ride down the zipline from the treehouse, the coins for the well, the unicorn onesie, the step, and what opens the brambles now that the sword is gone.
  20. **From his next looks, 2026-11-26:**
      - **Sound.** The island has a tune of its own, slow and calm (`stepTune`): soft notes far apart over a low hum; resting on a bench or the picnic cloth it comes closer (a second voice, `toy.rest`); lower and slower in the evening; only the hum indoors. **The wash of waves plays only down on the sand or on planks over the water**, not on the grass.
      - **Benches:** a tap sits her down, and so does walking into one from the front (he could not sit).
      - **Lanterns come on by themselves at night** and go off in the morning; a tap still does either.
      - **The day and night button** shows one picture: an svg does not hide by the `hidden` attribute alone, so the moon hung under the sun.
      - **The ball** is a beach ball in six wedges of colour and turns about its middle (turned about its foot it was under the ground half the time).
      - **No darker card under the islands** on the big sets: out in the water it showed as brown ledges between the waves.
      - **Flat cards that overlap lie at slightly different heights** (`lay` in the set files): at the same height they flickered where a path crossed a clearing.
      - **His question: should what lives or is held be paper too?** Claude's answer, adopted as a rule: **everything that lives, and everything she holds or kicks, is a flat cut-paper card on a white backing card** (figures, the ball, the can, the scarecrow, birds, a carrot, an egg); **the world she walks in is folded and stacked card in three dimensions** (land, houses, furniture, trees, toys she sits on). The can, the scarecrow, its birds and the small things are being redrawn as cards, with a fawn and a boar piglet for the forest (a helper, on `paper/animals.html`).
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

## Figures to draw

Each girl and unicorn needs a side, front and back view.

- **Anna and Fenna:** stand, walk, sit, arms up (a tool is hers), carrying overhead, riding, swimming, asleep, climbing. Eleven outfit pieces in five slots.
- **Unicorns:** the egg (per kind), the baby, the friend she rides (with wings), the mama, the old unicorns.
- **Animals, by island:** dog, chicken and chick, ducks, pig; hedgehog, owl, squirrel; sheep, deer, cricket, otter; crab, gull, turtle and babies; rabbit, parrot, flamingo; peacock, dragon; whale, dolphins, jellyfish.
