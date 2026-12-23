# The village: something of their own for everyone

Read `docs/characters.md` first (Oscar's wish, the bar, who does what now). Oscar read these ideas on 2026-12-23: "Sounds
nice, nice ideas, but some of them really sound difficult to implement in a nice way. But perhaps you can pull it off. Make
sure that the ones that involve the unicorn will do something else when we don't have the unicorn yet."

So: one at a time, and looked at in motion before it ships. **What does not come out nicely stays out**, with a line here
saying why; do not put a simpler version in its place without telling him. The ideas are Claude's; the condition about the
unicorn is his.

## Rules for all of them

- Nothing starts by itself. She taps or strokes; one beat follows per tap, slow enough for a four-year-old, and it always
  settles back so it can be done again. A tap during a beat never breaks it.
- A held item is still given first (`offerGift`), and the worn things (`wear.js`, `keeps`) must keep fitting in new frames.
- New drawings follow `docs/STYLE.md` and go on their sheet. Flat paper, no two-part arms with elbows, no arrows.
- No hop, no hearts as the answer. No snoring or sneezing jokes: the castle, giant and hospital have those.
- **Without the unicorn** (before the egg hatches, in every new round of the story, or when `uni.away` or not visible) each
  one has its own complete version, below. Check both states of every idea marked (U).
- Leave the cart woman, the flower garden and the fortune teller alone: other work.

## Round 1: around grandma's bench

- **Cat** (`sillCat`, benchlife.js). Each tap sends it on: the sill, grandma's roof, the post office, the accordion man's. There it
  sees the baby birds in a thought bubble, tiptoes along the cornice, wiggles, leaps for the pink house, falls short (cartoon: it hangs
  there running, then drops flat), washes a paw, trots home past the doors and jumps up to its sill. Second: stroke it (drag) on its sill and it leans further and further until it slides off, scrambles back, washes a
  paw; on a roof it purrs. (It pushed a flower pot into grandma's lap for a day. Oscar, 2026-12-23: "dont like the cat
  interaction with her pushing the flower pot. get rid of that flower pot. i'd rather the cat gets on the roof. and when we
  interact again, she gets on anotheeer roof, and another, and back, etc. also dont like how camera zooms when we get close to
  cat dont do that". And the same day: "the cat interaction is really fun. the way she wiggles before jumping is awesome. but she
  gets partly into the house at some point. and for the second and further houses she is like at the front of the roof, should be
  more north on the rooftiles lets say. im also thinking that instead of going back .. she sees the birds (thinking bubble?) tries
  to jump to the house with the birds but falls (cartoon style) and then walks back and jumps to her starting point.")
- **Grandma** (`grandma`, folk.js) (U). Each tap: she knits like mad for a moment and the striped scarf (now part of her
  drawing: make the growing part a separate piece) grows off the bench and over the path. When it is long enough:
  - with the unicorn: wound round and round it until only eyes and horn stick out; a shake, and it wears a normal scarf;
  - without: wound round the girl instead, until only her eyes show; a shake, and it springs loose and rolls itself up in
    grandma's lap. She keeps nothing on (her own clothes come from the shop).
  Second: pull the scarf's end and it runs back row by row to the needles; grandma looks at the bare needles, at her, laughs.
- **Window lady** (`rugLady`, rug.js). Tap: she shakes the rug too hard, it slips, sails down and lands on the girl, who
  walks about as a rug with two feet; a tap on it and it floats back up. If the girl is not below, it lands on the path and
  waits there. Second: stand below while she waters and a small flower comes up on the girl's hair; hand to her mouth.

**Built 2026-12-23**, all three, both ways each. Not yet judged by Oscar. Claude's choices while building:

- **Nothing of the cat may be in or behind a house**, tail included (Oscar, 2026-12-23, after two rounds by eye: "cat still goes
  through part of the houses. even in her default sitting position the tail is in the blue house"). `tests/t-dorp-catclear.mjs`
  measures it over everything she does, seen from four places; run it after any change to her, her sill or the four houses. Her
  card is turned as the house is, and she keeps to the tiles on the right, the ridge, and just before the gables.
- The cat's window is in grandma's gable, straight above the bench (`gableSill`, `benchlife.js`). Its places on the roofs are on
  the tiles (`tiles()` works out their height and slope; the card tips along, or half of it is inside the roof) but low: the ridges
  stick out of a phone's picture. The camera never moves for it; only the sharp part of the picture
  reaches the roofs while it is out there. If the next roof is out of the picture or under a button, she walks to where she sees
  it first. It never reaches the pink house: the nest is there.
- No zoom for grandma either: the camera stays as it is while she knits, winds and is pulled undone (Oscar, 2026-12-23, asked
  whether the scarf's zoom should go as well as the cat's: "yes that zoom should go too"). The window lady's went for the same reason (Claude's pick, not yet his word).
- The scarf (`scarf.js`) is one strip along one way: needles, grass, round the wearer; growing, winding and undoing are its length
  going up or down. How wide it winds is measured on the wearer's own picture. The unicorn keeps its neck scarf in the save
  (`gear.scarf`) until the next round of the story. A tap on her no longer waves; sitting down beside her does.
- The window lady's taps take turns, rug and watering can, so the flower does not hang on her watering by chance (she still does
  that too). The rug (`rug.js`) is one cloth that hangs round whoever is under it. It floats home by itself when the girl
  starts on a toy, rides, flies, swims, goes far off, or when night falls; it is not in the save. The flower stays a minute.
- She is two cards with the wall between them (2026-12-23; Oscar, of one card before a shut window: "as if shes partly outside partly
  inside"): the window's two halves swing in, she comes up from below the sill inside the room, and her arms, rug and can come
  out over it (`raamvrouw`, `raamarmen`, people3.js; `windows()`, villagers.js; `opens`, village.js). Flowers in her box stay
  small, so they do not hide her face. Her poses close by: `t-dorp-windowlady` (`FROM=`).
- Tests that film them as contact sheets: `t-dorp-cat`, `t-dorp-scarf`, `t-dorp-rug` (`PART=`), and their `...edge` ones.

## Round 2: the pond

- **First duck** dives and comes up with a hat: water lily, leaf, paper boat, the fisher's float (he thinks he has a bite).
- **Second duck**: one quack, the ducklings race out of the reeds and climb on her back; with the fourth she sinks to her neck.
- **Last duckling**: tapped, it shoots past the row and its mother, looks round pleased; now everyone follows it.
- **Tortoise** (`turtle` in critters2.js is shared with the beach: give the village its own): tucks in, shell shuffles, the head
  comes out at the back, looks, goes in, comes out right. Tapped while walking: legs a blur, dust, no faster; then a sit-down.

**Built 2026-12-23**, all four. Not yet judged by Oscar. None of them needs the unicorn. Claude's choices while building:

- Everybody on the pond (`pondfolk.js`) swims at a speed towards a goal and is never put anywhere; one place (`brood`) owns the
  mother and the four ducklings. So any tap in the middle of anything only changes a goal, and all jokes can run at once.
- The leaf falls over the duck's eyes first and is shaken back. For the float it swims under water to the end of the fisher's own
  line (bubbles show where); is he busy, it waits below, or takes another hat. The old hat floats a moment and sinks. A gift it
  wears stays on, under the hat; a gift given while it has a hat on takes the hat's place
  (but she cannot reach a duck on the water to give it anything: she runs round the pond, as before).
- A drawing can say where the top of its head is, by frame (`heads`, read by `wear.js`): the tortoise pulls its hat in with its
  head, and it comes out at the back with it.
- The fourth duckling goes on the mother's head: four do not fit on her back. They go because the sunk ones are afloat anyway.
- The mother leads the row now (it was the ducklings alone). Any duckling may be tapped, not only the last: on a phone they
  are small. Whoever takes the lead gets an extra lap, and the wiggle is a function of the way, so each one repeats it in turn.
- The hat duck makes room for her: the middle while the row goes round, another spot when she needs his.
- The pond's camera keeps the far bank a little sharper than it did (`vijver`), for the fisher and the float.
- Tests: `t-dorp-tortoise`, `t-dorp-hatduck` (`HAT=`), `t-dorp-brood` (`PART=all ORDER=hrm3` taps everything at once),
  `t-dorp-pondedge` (`PART=dive|fisher|gift`), `t-dorp-pondsoak` (a minute of random taps, `SEED=`, `RAIN=1`).
- The watchdog takes two cards that belong to the same third one (`with`) as one group: ducklings on her back. So it does not see
  ducklings run into each other or into her; the films were looked at for that.

## Round 3: the square and the playground

- **Postman**, only after his letters are done (U). Once: one more letter at the bottom of his bag, for her. It opens into a
  drawing made by the village, and hangs on her house from then on:
  - with the unicorn: the girl, her sister and the unicorn;
  - without: the two sisters, with an open spot beside them. Once she has a unicorn, it has been drawn in there.
  After that each tap digs up something sillier: a fish, a boot, a sausage; the dog trots after him for the sausage. Save
  under a new field; never rename existing save keys.
- **Accordion man**: tapped while playing he speeds up, again and again, until the accordion wheezes and hangs open; he folds it
  and starts again slowly. If the dog is with her, it sits and howls along.
- **Sand girl**: digs down until only sand flies; her head pops up with a bone, a teapot, a surprised mole. The dog wants the bone.
- **Boy**: bucket over his head, walks as a robot; a tap on the bucket goes bonk; he ends by falling into the sand heap.
- **Old man with the pigeons** (built 2026-12-23, `pigeonman.js`). Oscar: "the town square feels a little bit empty on the left side of
  the fountain because we no longer have the dog there", and of three ideas "do A": crumbs, the pigeons fly in, in the end all on his head and
  arms. The steps between are Claude's (crumbs, one on his hat, all of them, the tickle), and so is his look. They are the square's own five birds
  (`flock` `call`): each still flies up at a tap or when she walks into it. If she stands right beside him, she steps aside before he spreads his arms.
- (Taken out 2026-12-23: Oscar did not like it, "all pidgeons should fly") **One fat pigeon** of the five stays when the rest fly up, looks left and right, and walks after them.

**Worked out 2026-12-23** (Claude's design, before building):

- **The dog** has one errand at a time (`errand` in `dog.js`): food (sausage, bone) ends a howl; of two foods the first one asked
  keeps it. What the girl does herself wins: kennel and sock always, a kicked ball over the howl but not over food. Nobody free: each
  joke has an ending without the dog. A dog that was never greeted goes back to its spot afterwards.
- **Postman**: tap once the cap is given. He dives into his bag, a letter comes up into her hand, opens into the drawing, big before her,
  folds up again and flies home over the roofs; she thinks of her own house. It hangs in the gable above her door: dry under the eave, and the first
  thing one sees on the way up. Saved in `gear.tekening` ({ uni: which coat is drawn in, or null }). The unicorn is drawn in while she is out of
  sight of the house, and stays in it in later rounds. After that: fish, boot, sausage by turns.
- **Accordion**: a song that can go on faster from the note it is at. Taps: faster, faster, faster, then the wheeze.
- **Sand girl**: digs herself in beside her heap; her card really goes down into the sand. Finds by turns: bone, teapot, mole.
  The dog carries the bone round and drops it in the hole again, so it is there to be found.
- **Boy**: a bucket stands by his spot. Bucket on, stiff steps to her heap, falls in. On the slide he comes down first.
- **Fat pigeon** (taken out 2026-12-23): the third of the five; its own drawing, opt-in in `flock` (crabs, sandpipers and rabbits use it too).

**Built 2026-12-23**, all five. Not yet judged by Oscar. What came out differently, or was chosen while building (Claude's):

- The drawing is seen big for about six seconds. It is in the save from the moment he starts to dig. The first unicorn stays on it.
  A game taken up again with a unicorn has it drawn in at once; else while she is more than 12 steps from the house.
- The boot is full of water; the fish leaps back into the bag. The sausages hang from his bag; he gives them once the dog has been close
  behind him for about three seconds. No dog free: back into the bag.
- The accordion wheezes at the fourth tap in one song. If she hurried him less than six seconds before the end, the song goes round again.
- The girl drops everything back in the hole. The mole sits on her head. The dog comes for the bone only when it is following her.
- The boy takes the nearest free way past whoever is about, before them or behind them. Is somebody on the heap, he waits two seconds and falls on the sand before it. The bucket bounces home.
- The postman, the pigeons and the two children still take no gifts (they are not in `likes.js` TYPE): as it was.
- All their sounds are heard from close by only (`heard`), but for the bonk she makes herself.
- Checks: `tests/t-dorp-accordion`, `-postbag`, `-tekening`, `-sandjokes`, `-pleinsoak` (everybody at random), `-pleingifts` (gifts go first; what they wear in the new drawings), `-pleinrest`, `-sandsound` (JOKES=1).

**Changed 2026-12-23** after Oscar saw it: "the brown kid in the playground now goes from the slide on repeat. i think i want to have him go
down the slide as an additional interaction instead. his franktenstein interaction with bucket on head is amazing except that we still
see part of his face and hair"; "how she shovels is kinda ... mechanic. her interaction is great"; of the father: "boring. i was
thinking maybe the newspaper should have eye holes and when we interact he raises it and you see him looking through the
holes". Not yet judged. Chosen while building (Claude's):

- **Boy, by himself**: fills his bucket by hand, turns it over, pats it, lifts it: a tower. It falls; he thinks; again. Every third stands
  longer. She can run or tap it down. It says why he has a bucket.
- **Boy, tapped**: the robot first, then the slide, by turns (a tap on the bucket is always the robot; also when she is at the
  slide's ladder herself). The bucket is bigger, on the sand too, his curls are flat under it, and his arms are longer to show past it.
- **Girl**: digs beside her, bent at the waist (`dig` in `kids.js`, a hinge), waits with the load, turns and throws it; every third
  load she pats the heap. Her hole is as it was.
- **Father**: a wide newspaper; the holes are there while he reads too. His eyes go left, right, then after her. A tap while he spies:
  caught. No camera; the sharp part of the picture reaches his bench. The upside-down paper is gone.
- Films: `t-dorp-playground` (`PART=tower|topple|slide|robot|dig|father|midtap|sheet`).

## Round 4: the foals in the pen (`pen.js`) (U)

They are only there after a finished round. The jumper (run-up, stops, crawls under), the tail chaser (dizzy, sits), the
hider (head behind a neighbour), the sleeper (tickle: one leg kicks, then two, then four), and the copycat: does what her own
unicorn does a moment later; **without a unicorn** (a new round) it copies the girl instead. The character belongs to the
foal, not to its spot, so it stays the same one when a new baby comes.

**Built 2026-12-23**, all five, with and without a unicorn. Not yet judged by Oscar. Chosen while building (Claude's):

- **Who is who** follows from the foal's round (`kindsOf`, `pen.js`): 0 copycat, 1 hider, 2 jumper, 3 tail chaser, 4 sleeper, and
  round again. Five in a row are always five different ones; the sixth is a copycat again and takes the first one's place. The
  place in the pen goes with the character (it was: the newest nearest the gate).
- **The pen** is half a step longer and stands nearly a step nearer, clear of the hill's edge, with a striped jump at the back,
  its own camera a little higher, and the two trees that stood before it moved to the end of the picket fence. In the old one they hid each other.
- **Copycat**: her walking, turning, hop and lean, 0.7 s later, half as big; the girl's floss as a sway. Only while she is within
  4.4 steps. Tapped, it sways, and her unicorn does that after it; without one the girl does her floss. When she rides, it copies
  the unicorn under her; when they fly it stops.
- **Hider**: behind the tail chaser, else the copycat; alone, behind the gate's post. Peeps once. A tap on it, a tap on the
  neighbour, or walking up to it: found.
- **Jumper**: from one end of its lane to the other, so the next time it goes back. Somebody in the way: it waits, or stops short.
- **Sleeper**: always asleep. Given something it stands up for it and lies down again.
- The girl walks round each foal, wherever it is. Worn things sit between the ears instead of on the horn when a head is down.
- Their hello to her own baby is a soft neigh from each, no hop. `f.taking` (`likes.js`) says that somebody is answering a gift.
- The postman waits a little way off while the dog howls at the accordion man's door, or leaves that door out.
- Drawings: `foals.js`; all poses in all coats: `tests/t-dorp-foalsheet`. Checks: `tests/t-dorp-foals` (PART=), `-foalsoak`,
  `-foalgifts`, `-foalkinds`, `-postdog`.

## Round 5: her own unicorn (U: it only exists with her)

Instead of the hop: leans against her to be scratched until she must step aside; by flowers: petals on its nose; by water:
starts at its own reflection; beside a sleeper: tiptoes. Baby and grown need drawings. Before it hatches there is nothing to
tap, and the egg keeps what it does now.

**Built 2026-12-23**, all four, on every island, in `unipet.js`. Not yet judged by Oscar. Chosen while building (Claude's):

- **Who has the tap first** (unchanged): what she holds is given; then `uni.onTap` (fallen off the cake, `mamafly.js`; the
  star, `set-kasteeltoren.js`); on a toy the tap goes to the toy, in flight it is where to fly. Only what was the plain hop is
  new, and only while nothing else has the unicorn (`busy`, `away`, `waits`, `stay`, strolling, leaping, swimming, ridden).
  Otherwise the hop is still there. `unipet.js` never sets `busy`; she walks, and it is over in that frame.
- **Order**: somebody asleep, then flowers, then smooth water, else it leans. Measured on 50 spots an island: it leans at
  about 47 of them, so the others are finds.
- **Leaning**: three steps, then she steps aside (0.6, only onto dry clear ground at her own height; else it stays leaning)
  and it topples, catches itself, giggle. Left alone it stands up again. A tap on her then counts for it
  too: its head lies against her.
- **Flowers**: any flower card in any island's `cardField` (`GROWN`); the petals take that flower's colour.
- **Water**: only smooth water less than 0.42 below the bank, seen from the camera, not behind reeds or a boat: the beach,
  the village pond, the castle's mill pond (looked at there; the same rule holds elsewhere). Not the sea round the islands: the picture was a smudge between the
  paper waves there. Tapped again while it looks: another fright. A look through a whole
  island per tap took over a second (Mac slowed four times): the blue pieces are listed once per set (`blueOf`, paper.js).
- **Asleep** is a drawing whose `does` says so, `f.asleep`, or `f.naps` (the pen's sleeper). No neigh there.
- Her own unicorn is always the baby (the grown one is mama, who has her own tap), so there are no grown drawings. It wears a
  crown, star, scarf and wings, never hats or socks.
- Drawings: `BABY_POSES` in `figures.js`, pose `scratch` in `kids.js`; all in all coats: `tests/t-paper-unisheet`. Checks:
  `tests/t-paper-unipet` (films one), `tests/t-paper-unipet-rules` (ONLY=walk|ride|swim|egg|sister|pen|aside).

## The baby birds in the nest (`nestbirds.js`)

Oscar, 2026-12-23: "when clicking, one of them should fly a little circle. second click, another bird, but it fails to fly and
falls then mother bird comes and puts it back in the nest".

**Built 2026-12-23**, not yet judged by Oscar. Chosen while building (Claude's):

- It falls into the flower box of the window straight below: soft, always the same spot, and nest and box fit one picture. Two
  feet stick out, then it comes up with a leaf on its head. With a bouquet in the box it comes down before the flowers.
- The mother is only there for the rescue: she flies in from outside the picture and off out of it again (Oscar, 2026-12-23: "i dont like
  the mama bird being visible by default. she should only fly by to save her baby bird and then fly off outside of the screen again").
- After the two it starts again; a tap while they are busy changes nothing. The same by night, and with or without the unicorn.
- No zoom (Oscar, 2026-12-23: "dont zoom. in general for these interactions that have no story/quest purpose i dont want to zoom"):
  the camera stays as it is, only the sharp part reaches the house. So the birds are a quarter bigger, and they start at once; only
  when she stands right before the flower box does she step aside first.
- Every bird is a card of its own (`nestcards.js`, on the sheet people3.html), the straw another: nothing is swapped or appears.
- Test: `t-dorp-nest` (`PART=circle|fall|back|far`, `FLOWERS=1`, `NIGHT=1`).
