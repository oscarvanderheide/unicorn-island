# The village (`dorp`): the starting island

## How it feels

Joyful, no pressure, fun to explore, plenty to do. This is home. Everybody lives here, everybody has
something funny up their sleeve, and nothing has to be done today. It is cosy but alive.

- **Its part in the game:** it teaches one thing, without saying so: whatever you touch answers. The story starts here, and
  she comes back here when she does not know what to do next (the fortune teller).
- **Keep it so:** open from the start; the drawbridge to the forest is the one closed way. No riddles: an errand here is clear at a glance. Nothing big, dark or witchy; the fortune teller's islet may be a little mysterious, in soft evening light.
- **She must see from her front door** that it is a nice place to walk into: houses in a loose cluster at angles, never a
  straight row of backs; nothing tall between the camera and her door.
- The view at her door is close and stays put. A few steps to the right it opens with her own steps (`opens` on the shot `thuis`), so the stair down to the square shows long before she is there. It never sets off by itself.
- The playground does the same: from the pond's lawn the picture opens with her steps up the stones (`speeltuin-in`), so the whole playground is in view, and can be tapped, before she is on the sand.
- **The next place shows well before she is there, everywhere on the island, whichever way she walks.** The picture runs ahead of her with her own steps (`ahead` on a shot, `leadOn` in `paper.js`): to either side, and towards the camera, where it rises a little too. She stops, it stops. A new shot here gets `ahead`, except the two bridges to the closed islands.

A ball at rest stays silent. Nearby bounces, doors and window activity are audible. Bubbles pop aloud on contact or a tap and expire quietly on their own.

## Animals by ear

On foot, a nearby pigeon, duck, dog, cat or hen can greet her. One call at most in 12 seconds across the village,
then 45 to 90 seconds of rest for that kind of animal. Standing still never starts another greeting. Taps take priority.
Ducklings, foals, nestlings, the tortoise, hedgehog and dolphin keep their sounds for their own actions.
The recordings and their prompts are in `game/sfx/`.

## The story here

Bubble = what is in the thought bubble.

1. **The dream.** Both sisters sleep. Above them, in a paper cloud, an egg hatches a baby unicorn. Morning. *What the girls
   want from now on: that egg.*
2. **Where is the egg?** A tap on or around the doormat of the bedroom takes her out. Out of the door the camera comes down from the whole village to her. She is free to play.
   - At the drawbridge to the forest it stands up. *Bubble, she: the egg. Bubble, the keeper: the purple hut.*
3. **The fortune teller's hut.** Tap the cat, the ball or the table. *One bubble over both sisters: the egg by night.* The
   ball shows the cave in the forest.
4. **The drawbridge.** *Bubble, she: the cave.* The keeper lets her turn the wheel: three turns and the planks are down. A tap on the winch turns it, a tap anywhere else lets go. On to
   [the forest](bos.md).
5. **The giant pumpkin** blocks the bridge to the meadow. A tap: she thinks. *Bubble before she knows the witch: only "..."
   and a hand under her chin. After: the potion.*
6. **Grandma's button** (`runwool.js`). The witch asked for three things; grandma has the smallest button. A tap on her: she holds it up on its thread, her cat jumps off its sill, lands on her ball
   of wool and rolls off on it, through the pigeons, once round the fountain, to the lantern beside the shop. The thread stays on the ground, and the girl follows it by her own steps. At its end sits the
   cat, tied up, the button on its nose. A tap on it, a ripple runs home along the thread, and grandma hauls it in, back the same way; it waits whenever she lags. At grandma's feet it sneezes: the
   wool flies off, the button is hers, and the cat goes back to its sill. No camera of its own; she may walk off at any moment and it all waits. A tap on grandma meanwhile sends a ripple along the thread: that way.
7. **The potion on the pumpkin.** It squeaks and shrinks, and hops to the side. The witch flies over on her broom to look.
   On to [the meadow](wei.md).

**When she is lost:** the fortune teller's ball. The first ask shows where to go, the next one what is there. Never how a puzzle
is solved. Nobody else gives this hint; the baby unicorn does not either: too easy.

## Just to play

- **Throwing things in the brook:** fruit, flowers, stones, the duck, even the raccoon, the hen and the dog, who climb out by
  themselves. The best example of open play on this island: one action, an answer at once.
  What floats drifts to the sea and washes up on the sandbank at the mouth, where she can take it again.
- Skipping flat stones over the sea from the south point; a fish throws the best ones back.
- Out on the broad rock past the stepping stones (`tickletoes.js`): she sits down with her feet in the sea, and coloured little fish come and tickle her
  toes. Sitting still brings a big one that gives them a kiss; a tap makes her kick, and off they go, and one more comes back each time.
- The mud kitchen of old planks: four parts, each answers by itself, in any order.
- The playground (swing, slide, seesaw, sand), the ball, the dog, the duck pond and its secret crown.
- **The swing:** every tap pushes her the way she is going, most at the bottom, a finger held down gently. The get-off button (`rideoff.js`)
  flings her off, further the higher she swings. The seesaw, the hammock and the bouncy ball have the same button; taps never tip her out of the hammock, wiggling it to and fro does.
- **What a good swing leads to** (`swingjokes.js`). A big jump off it ends flat in the sand: a wriggle, up she hops, and her own shape stays
  behind, arms and legs out, until the sand has run back in (some 50 seconds, four shapes at most). She always comes down where the
  whole shape can be seen, not behind the boy, the slide or the seesaw. Swinging really high her shoe flies off, somewhere else every time:
  onto the slide and down it, into the sand, onto the father's newspaper. She hops to it on one leg, in her sock. No goal, nothing to
  collect. Things to play with here lie on the playground itself: carrying animals to it is too much work.
  Test: `PART=flat|far|shoe|paper node cdp.mjs tests/t-dorp-swingjokes.mjs`.
- **The slide and the seesaw** (`toys.js`): what holds her is held. On the ladder every foot stands on a rung and every hand on a rail
  (`klim0`..`7` in `kids.js`, a drawing for each quarter of a rung); down the chute her legs lie along it. On the seesaw both hands are on
  the handle however the plank tips, and thrown up she stays sitting, arms in the air. Her sister pulls the high end down to get on, and
  comes down softly when she herself has got off.
- **The big bouncy ball with ears** (`hopball.js`) lies in the open front of the sand, between the girl's heap and the boy: a face, and two
  ears to hold on to. A tap and she sits on it; pushing on, every hop is higher than the last. She can go anywhere on the island on it, over the
  beach's step too. The get-off button and she is off it, and it bounces aside; a tap on her is a big hop; walked into, it bounces away. Water, a door, her unicorn's back or
  anything she picks up has her off it. **It is never in a film**: as one begins it flies up out of the picture, and afterwards it lies
  on the playground. Left far behind it is back there too. **On the slide with it**: she throws it up onto the platform, climbs after it,
  pushes it off, and it goes down ahead of her and off the end another way every time. **On the seesaw with it** the ball takes the other
  end instead of her sister: she sits down on hers and throws it over; it comes down and up she goes, down she comes and up it flies. A push
  in between makes the next one higher. Ridden in at a door, it waits beside the door however long she is in, clear of where she and her unicorn come out. On it she is as wide as the ball: it never sinks into a bank or a raised lawn. **In the sand**, of the playground and
  the shore, every hop leaves a print: a flat round spot with a ring pushed up round it, wider the harder it lands, also when it bounces by itself. Test:
  `PART=hop|film|edges|slide|seesaw|plain|other|wall|door node cdp.mjs tests/t-dorp-hopball.mjs`.
- **The push mower** (`mower.js`), in the shed: no motor, she pushes it by its bar. It is folded card in three dimensions (two wheels, a reel that turns with them, a handle up to
  her hands), because she turns it to every side: it swings round with her on our side of her. It takes a strip just as wide as
  itself, and behind it the lawn is quite bare; the cuttings fly, after some seconds short blades come up, and after some fifteen the grass is long again. No goal: stripes, circles, a letter. A tap on her
  puts it down, a tap on it takes it again, a tap on the shed puts it away. It goes along all over the village, down onto the sand too; at a door, on a
  toy, in the water or on her unicorn's back she lets go of it. Left near an edge it rolls back to open lawn, so that she can always walk up to it. Test: `node cdp.mjs tests/t-dorp-mower.mjs`.
- The flower bed, the greenhouse table ([inside the glass house](dorp-flowertable-plan.md)), bouquets for the houses. Apples and pears.
- Window boxes on the square: one bouquet fills one box, and the first bouquet in each box pays two coins.
- The postman's letters: an errand with colours, for whoever likes to finish something. His cap is the thanks.
- Pigeons, soap bubbles, the washing line, the window lady's rug, grandma's scarf, the cat over the roofs.
- **A tap always brings her there** (`comes` in `set-dorp.js`): to a house's door or under the window that was tapped, and then it answers; to anything else that only answers where it stands (a pigeon, a lantern, a ladybird) she walks up while it does. A tap behind the hedges brings her as near as she can get.
- The shop with clothes, the mirror in her bedroom, the zipline coming in from the forest.

- The fortune teller's islet: a little mysterious, never dark or scary. Evening falls over the footbridge and stays behind on the way back. The village's own shore stays in daylight, also where it reaches as far west.
  The five moon stones light up under her feet with a note each; all five alight: a chime, and paper stars come down.

Who does what when touched: [characters.md](../characters.md).

Older layouts and inventories: [history/dorp.md](../history/dorp.md).

## Areas now

How each area stands today, kept by whoever adds or moves something there (`placing-things` skill). An area not listed has not
been written down yet.

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The market garden, south of the brook (2026-12-22, [plan and what was built](dorp-market-garden-plan.md)) | A market garden. The flower lady keeps it | **The brook's pool** (2026-12-24, [plan and what was built](dorp-mudkitchen-plan.md)), where the brook widens before the orchard: along the bend of its south bank, on trodden earth, each set down a little turned and not in one line, from west to east the sisters' little mud kitchen of old planks, the crate of flowers, the crate of stones, duck and ball, a gap to walk through, and the crates of apples and pears. All of it can go in the water. A raccoon, who washes whatever it finds and so lives by the water and the mud, potters about round the kitchen and the crates and washes its paws at the water (no sheep or lamb here: those belong to the meadow), and one hen has wandered over from the farm and pecks round the fruit crates. Neither goes further than that. Five fruit trees down the west side; the lawn before it stays open. **Nap corner**, lawn, east of the lane: the hammock between two old trees: she lies in it on her back, and nothing of her goes through the cloth; rocked or wiggled too wildly it turns over, she lands on her tummy, rolls out over the grass and gets up again. **Greenhouse and big flowers**, south of the low clipped hedge, west of the lane (laid out anew 2026-12-23): the greenhouse in the far west with the flower table in its open door, beside it nine heaps of earth in three loose rows with her own odd flowers in four of them and the birdwatcher, as a flower, on the middle one at the back, a stone way along their front to the door. **Flower bed**, dug earth, east of the lane: sunflowers, spikes and roses to pick, the flower lady in front of it with her paper cone (her thought is the bouquet of three; a flower given shrinks on its way into the paper; the tied bouquet hops into the girl's hands), the shed with the push mower at its east end, its doors towards the high grass behind the garden | the lane with its one opening in the hedge; the lawn south of the crates. The camera has one view for all of it, that walks along with her and never turns or zooms by itself: it changes only where she crosses the brook |
| Her garden, on the shelf | The front garden of her own house. She keeps it | **Door**, lawn: two flower pots, the edged flower bed at the east wall, the stones to the stair; once the postman has brought it, the village's drawing in the gable above the door. **On the house** (`housedress.js`): a white scalloped edge along the roof with a heart at the top; two windows with dotted curtains and a white box of flowers, one pink and one lilac, a sister each. Calm, parts a house really has: no figures or toys on the wall. Nothing on the door: letters and bouquets come there. **Washing**, lawn, west: the line and its basket. **Front edge**: tulips curling round the west corner, daisies at the bend, the low picket fence, the pinwheel; round trees behind the house | the lawn between door and tulips: the start of the game, and the view down on the village |
| The babies' pen, on the shelf's east side | A small paddock beside her house, for the baby unicorns of earlier rounds. Empty of foals in a first game | **Pen**, the same lawn: rails, a gate in the south, and at the back a low striped jump, there for the foals to practise on (it is what the jumper crawls under); the jump is only there once the first foal is, so not in the first round. Each foal has its own place: copycat and sleeper on either side of the gate, hider and tail chaser behind them, the jumper's lane along the back rail. The two round trees stand off to the south-east, at the picket fence's end, so that the pen is seen. No trough or shelter, and no way to the gate | the middle of the pen, inside the gate: she walks in, the hider crosses it |
| The square | A village square, kept by the people who live on it | **Fountain**, cobbles, middle, its water three layers of cut paper with wavy edges, deep along the stone and pale round the pillar, with pale rings that slowly widen, and the same layers without rings in the bowl on top: pigeons, soap bubbles (walk into one or tap it: it pops). **The old man who feeds the pigeons** (2026-12-23), cobbles west of the fountain, between the shop and the pink house, clear of the lane from her stairs: two of the five pigeons keep near him. **Houses** round the north side, doorsteps on the cobbles: clothes shop (its lilac roof is plump like a bonnet, three rows of scalloped paper with a ribbon and a bow at the eaves; drapes in the window, a stitched hem along the foot; no sign on the roof and no clothes on the outside wall: those in the window say what it is), the lady at her window, the accordion player by his red door, on its right, clear of the fountain (the village music fades out, he plays A Tip of the Cap once, and both girls dance to it with the unicorn on the cobbles to his left, `squaredance.js`: keep about two steps free there. Her dog listens quietly. A tap elsewhere and she goes there), the post office with the postman's round, grandma's. Lanterns on the south edge and one at the shop's west corner. The cobbles run in under the shop's whole front and end there broad and round | the cobbles south of the fountain: running, the pigeons |
| The neighbours' back gardens | Lawn and two pines behind the houses on the square. The neighbours keep it, and nobody comes there | **A hedge of wild roses** (`hedge.js`: a row of cut-paper bushes, leaves in layers), from house to house, along the lane to the drawbridge and round behind by the beach: from the square she would be out of sight behind the houses, and there is nothing there for her. The ground inside is closed from the air too | nothing: it is shut. Open beside it: the stair, the lane, the lawn round the winch, the beach |
| Grandma's corner | The bench at her side door. Grandma keeps it | **Bench**, grass at her gable: grandma, the sunflowers, the cat and its flower pot on the sill in the gable above; her ball of wool on the grass at the bench's left end; her scarf grows over the grass in front | a sit beside her |
| The shore lawn, east of grandma's | **No shape and no keeper**: the ways from the forest's bridge, the meadow's bridge and the jetty cross here | None. Along the stone lane: the zipline's post and landing mat (fixed: the cable from the oak ends here), a rose bush, the dog's kennel and bowl with the dog beside it until she greets it, two lanterns, grass tufts. At the shore the white jetty; on the meadow's bridge the giant pumpkin, until the story takes it away | coming down the zipline; sending the dog into the kennel; hide and seek behind both |
| The park's entrance | The gate of a village park. No keeper seen | **Arch**, on the stone way: a hedge of wild roses either side from the hill to the brook, on the square's side of each a full bed of small red and yellow tulips along the bushes, clear of them and no flower covering the next, a lantern before and one behind | walking through |
| The forest bridge's landing | A drawbridge with its keeper, on the shore behind grandma's | **Winch**, lawn left of the landing: the big wheel, its rope up to the two tall posts on the bridge, the keeper in yellow oilskins between winch and lane | the lane to the planks; the spot left of the wheel where she turns it |
| The playground | A playground. A father on the bench minds two children | **Toys**, sand: seesaw, swing, slide side by side. **Digging**, the sand's open front: the girl with her heap and spade, the boy with his bucket and its towers beside him, the ball in front, and between the two children the big bouncy ball with ears. Footprints stay a while in the sand, as on the beach. **Benches**, grass at the back, looking at the toys. A wooded ridge closes it off from the pond | the front of the sand: the ball |
| The duck pond | A park pond. The fisher's place | **Pond**, stone rim: the hat duck, the mother duck and her four ducklings (`pondfolk.js`), lilies, reeds, the fisher on the north-east bank, the ring she dives from. **Lip**, where the brook leaves: the paper boat. **South bank**, high grass: white and pink daisies standing in the grass itself, no bed under them; pinwheel | walking round it; the paper aeroplane on the north lawn |
| The sandbank (`cove.js`, `brookplay.js`) | A hook of sand off the shore south of the brook's mouth, thrown up by the stream. **No keeper** | **Mouth**: the brook spreads out into the crook in three rounded sheets, each lower and nearer the sea's colour. **Bank**, bare sand with a wet rim: whatever was thrown in the brook washes up in its crook, seven spots, the oldest floats off when an eighth comes; a duck and a yellow flower lie there from the start, to say what it is. A bleached branch at the tip, two pebbles. Stones sink and never come | the crook itself: she takes a thing off the sand and throws it in again |
| The south point (`skipstones.js`) | A point of sand past the high grass behind the flower garden, as far south as the village goes (`DORP_SOUTH` in `lands.js`: lawn, shore and what lies on it move with that one number). **No keeper** | **Five flat stones** near the water. A tap: she throws one, three to five skips. A finger flicks one itself: harder is further, too slow goes plop. Seven skips or more wake a fish, which throws the stone back. Sunk stones lie there again after a while | the sand, for the swing of a throw |
| The cove (`cove.js`) | The corner where the gardens' shore meets the pond's, out of the wind. **No keeper; it lies wild** | **Lawn** above it, right down to a strip of sand as narrow as everywhere on this shore: a grove of three low leafy trees beside the orchard, high grass at their feet. **Sand**, in one hollow curve with a darker wet edge below it; a heap of boulders at both ends and a few pebbles, all of each stone on the sand. **Rock**: three flat stones in the water lead out to a broad one, and everybody leaps from the middle of one to the next; no sailing boat's round goes through it. **Step** (`tickletoes.js`): the broad rock has a low ledge on its sea side, where she sits with her feet in the water and small fish nibble her toes. Fish and feet are just behind one paper wave, which hides their lower half. The fish swim close by the rock, two more beside the stepping stones where they are seen from the shore, and they leap when she comes near. A rough tap on a stone, the rock, a fish or the water round it takes her there; once she is out on the stones, a tap on a stone is a step back, and one tap on the shore gets her up and walks her off | the short lawn before the stepping stones; standing on the rock, looking at the sea |
| The brook and its north bank | A brook from the pond to the sea. **No keeper; the bank grows wild** | **Water**: the paper boat's lane to the sea; the pool at the orchard, where things are thrown in and drift off under the footbridge, the garden footbridge with its lantern. **It shows which way it runs** (`brookflow.js`): thin paper ripples a shade lighter than the water drift a little way downstream and go again, as far as the mouth, and now and then a leaf comes down from a tree and floats along, past the sandbank, until it is lost between the waves. As quiet as that: no white rings, nothing to tap. At the little fall onto the beach the lawn ends on both banks in one line with the falling water, no green points along it. On the north bank low high-grass with buttercups, and a second lantern | following the boat along the water |
| The fortune teller's islet | The cat's hut on its own small island where it is always early evening. She keeps it (`fortune.js`, `fortuneisle.js`) | **Hut**, lawn of a cooler green: lavender walls, a night-blue hat of a roof with its star, paper stars on threads from the eaves, the cat's face in the round window over the door until somebody is close. **Moon stones**: five from the long arched footbridge to the door, a sickle first and a full moon last. **Grove**, darker moss: blue pines round the hut's back, low ones on the left. No moon with a face over them: it did not belong. A few strips of mist on the water | the lawn in front: the tortoise, and walking the stones |

**High grass** (`game/wildgrass.js`, how it bends: `tallgrass.js`): patches she can run through, no higher than her shoes' tops, and clearly darker than the lawn, so that one sees where it stands. The blades and flowers she brushes past swing aside and softly back: no footprints, no flat trail, no wave running after her, and what is mown stands still; with short lawn between
them: behind the flower garden all the way down to the south shore (the biggest patch of the village, open and without anything standing in it: it is there for the mower), south of the pond and on along the brook to the fruit trees (free before the mud kitchen), all round the hammock up to the brook and under it (lower there, clear of the cloth), west and south-west of the greenhouse (lower round the coin; the doors and stepping stones free), between the brook and the jetty, at the foot of her hill, under the
fruit trees, in the corner above the stepping stones, on the brook's north bank, along the east beach, behind the playground, on the pines' ridge, either side of the park's arch and in a sweep round her front garden. In those last three tulips stand in the grass itself, no bed under them, and bend with it. Fresh green with buttercups, of thin blades that stand by themselves, close together (`fine`, `loose`, as in the forest): the fair garden's broad fans read as
little crowns on this plain lawn. Lower where something
has to show over it (fruit, the brook, the playground). It bends for the dog, raccoon, hen, egg and fallen fruit too. Kept short: the rest of her front garden, the
flower garden, the mud kitchen's bank, the landing mat and drawbridge, the fortune teller's islet. Map: [grass-maps/dorp.jpg](grass-maps/dorp.jpg).
Test: `ONLY=dorp node cdp.mjs tests/t-wildgrass.mjs`.

**The shore**: a ribbon of sand round the whole island, a step lower than the grass; footprints stay in it a while, all the way round, over the pale dry sand too (`prints` in `walkfx.js`; whatever is laid over the sand later, the prints lie on top of it). Test: `PART=shore|ball node cdp.mjs tests/t-dorp-prints.mjs`. The cove, the sandbank, the south point and the beach below the playground have a shape of their own.
The sand is wide only where something is done on it.
The sand is pale and dry at the bank, damp lower down, and has a dark wet rim. Along the tide line lie stones, seashells and a wisp of weed, in thirteen
drifts with bare sand between (`DRIFTS` in `shoredress.js`), only to look at; none near the skipping stones, so those stay easy to tell. There is enough to do on this
shore: what comes here now is decoration, not another toy. (The fish at the broad rock are the exception: stepping stones must lead to something, or they have no reason to lie there.) Between the places to play lies only what belongs to a neighbour (`shoredress.js`), to look at, not to touch: the dog's hole with a bone and its paw prints behind the kennel, the bridge keeper's mooring post with a life ring, sea thrift on the sand
below the greenhouse, clear of the bank. Left quiet: behind her house, and the sand by the fortune teller's bridge. Test: `node cdp.mjs tests/t-dorp-shore.mjs`.

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **Shore lawn**: the dog waits beside its kennel since 2026-12-23, but nothing else around it says why it stands here. (The apple crates went to the orchard on 2026-12-22 and stand by the brook's pool now; a rose bush of grandma's is the second hiding place.)
- **North bank**: the lantern at (3.5, 6.5) stood between two footbridges, and one is gone. (Both water wheels are gone: they had no purpose any more.)
- **Pinwheels**: three on the island (her garden, the playground's way, the pond). Only the first has a reason.
- **The park's arch** leads from one lawn to another: the ground is the same on both sides.
- Behind or before a fence wrongly: nothing. The field's picket fence closes one side only. (The pen's trees hid its gate until 2026-12-23; they stand aside now.)

Map: `SETS=dorp node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). A copy as of 2026-12-01 is next to this file
(`dorp-map.jpg`, `dorp-map-labels.jpg`). The village stands at the world's origin, so the map's numbers are the set's own.
`set-dorp.js` still writes many places at the old cramped measure times `K` (1.7); the table gives them worked out.

## Notes from playing (2026-12-21)

- No rain until her unicorn flies; after that it belongs to exploring and secrets.
- The washing line is in a good place where it is: what mattered was that no flowers stand behind it in the view she
  gets coming out of the house. The west flower bed went, grass by the trees.
  When a thing is hard to see, clear what is behind it before moving it.
- Along her shelf a low picket fence, not a hedge. The doghouse is east of grandma's house, big enough that the dog keeps its size.
- Flowers on both sides of the rose arch. No lamp post inside the fruit stall.
- She eats what she holds that is food (a tap on her), and puts the paper boat in the brook herself.
- Playground: the girl builds her sand castle with a spade, cheers, pats it, jumps it flat; the two children no longer
  trade places. Jumping into the pond stays.

- The hammock's trees are half as big again as the rest of the orchard (they were too tiny for it).
- The shed: a tap opens it (the door folds flat against the front, nothing to walk through), a second tap on the
  push mower takes it.
- An empty can and a seed or the gardener: a thought bubble with the well.
- The cart's pyramid is five apples, three and two (three rows looked unnatural).

## Notes from playing (2026-12-22)

Built from their walk round the village:

- The pond is not for swimming in . A tap on the bubbling ring:
  without the snorkel she thinks of it; with it she walks to the west bank, puts it on, waits a moment, leaps in and dives. First a dive seen from the side
  (`set-vijverduik.js`, `t-paper-pondcrown`): push the weeds aside, tickle the sleeping carp twice, and under it lies a
  golden crown, which the baby unicorn wears from then on: tilted on her mane, behind the horn, never over it. Later leaps bring up the small finds.
- The washing line pays a coin, and nobody hides behind it. The paper airplane lies north of the pond; the paper boat is
  flat paper.
- Grandma knits to the right of her house before a patch of sunflowers; no lamp post squeezed against the houses; the
  bird's nest is a flat paper card on a window sill.
- The apples are a loose heap on the fruit cart (moved north, where a tree stood); an apple comes off the heap or the
  crate by the hiding place. The picker only receives, and a thought bubble shows what they would like.
- Every carrot and cabbage in the gardens can be pulled; the shed has wide double doors.
- A parent reads on the playground's bench (a tap: they spy through two small holes in the newspaper); the boy makes sand towers, and goes down the slide when tapped.
- The beach round the lawn lies a step lower: whoever walks jumps up just before the edge and down just after it, a high clear arc with a sound for hers, so nobody stands half inside the land.
- A tortoise lives on the fortune teller's islet; the camera stays with her over the bridge there.

- **The postman's letters** (it must be clear at a glance where each letter goes, by its
  colour):
  - Each envelope has the colour of the walls of the house it goes to (`HOUSE_WALLS` in `people3.js`), a
    stronger shade of it (`LETTER_COLORS`), as the pale wall colour itself looked white on a small envelope. Nothing is added to the houses: tried the same day and turned down were letterboxes before the houses and
    doors in bold colours with a picture: each house already has a colour of its own.
  - Picking a letter up, a wrong door, or carrying it for long: she thinks of the very house. Here clear goes before
    "never show the match" (`puzzle-design`): it is an errand, not a puzzle. A tap on the postman: a letter still out.
  - They blow off one after the other with a trail of their colour, and lie on open ground beside a way: before the
    footbridge, before the rose arch, on the square's west side, past the footbridge, at the foot of her stair. Never up
    on something, in the water or behind a thing. When the village changes, look at the five again (`t-dorp-letters`).
  - A game taken up again with letters still out had lost them for good: mended (`t-dorp-postload`).

The nest can cheep once when she walks within 3.5 steps. It waits until she leaves and at least 45 seconds pass before calling again. Tapping still plays the full scene.

## Sound effects

The pond frog croaks when it hops on her head. Underwater, the carp reacts to tickling. The raccoon chatters softly, and its wrung-out tail springs back with a boing.

The three hanging pans share one brass tap at three pitches. Shutters and oven hinges creak. Fruit taps the wood and lands softly on grass within five steps. The album has a lighter flick. The postman's letters and father's newspaper have paper sounds made by code (`game/paper-sound.js`).

Hide-and-seek hints are silent until she guesses or finds her sister.
