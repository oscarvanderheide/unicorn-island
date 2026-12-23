# The forest (`bos`): a wood to walk through

Map: `SETS=bos node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). `bos-map-wood.jpg` is the map as of 2026-12-02.
The map is in the world's measure; `set-bos.js` uses its own: world = set + (2.04, -34.25). Coordinates below are the
set's own.

**2026-12-19: redone as rooms in a thick wood, with two coves: `bos-rooms-plan.md` (built; it says what changed from the plan). Later that day the island grew by a third, two sleeping birches bowed over the glade's way out took the place of the three sleepy trees (they stand up at the waking), and the harpist got his own place by the fairy ring where the animals come to listen (the plan's first section).**

## Areas now

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The old beech's clearing | A meeting of ways in a wood | the beech: the signpost and its ring of earth; round the clearing the hide-and-seek bushes; one of the pines on its east edge is the owl's first hiding place; the birdwatcher, dressed as a fir, on the grass at the east side between two ways; the fox's ferns at the back rim, two at the hazel's foot beside the beech and one beyond the signpost: a wood mouse lives in them | hide and seek, and finding the way |
| The landing glade | A clearing where a gnome plays the harp for the animals | **Harpist**, grass, north-east: his toadstool seat, the ring of coloured toadstools before him. **Leaf piles**: two side by side on the open grass, west of the ring. **Way out**, north: two sleeping birches bowed over it | the concert: the animals come and sit; jumping in the leaves |
| The cave's hollow | A rock with a cave in it, where the egg was. The owl keeps watch | **Rock**, grass: the dark mouth, the owl asleep on the ledge, pines close round it. Nothing at the door | the owl's hunt and the walk in |
| The picnic glade | A picnic by the water. Whoever laid it is not there | **Cloth**, grass: basket and bowl | sitting down to eat |
| The fawn's glade | The fawn's clearing, until the fawn goes along with her. After that **no keeper** | **Tree**, grass, north-east: the squirrel at its foot, its hole beside it. **What the fawn leaps over**, grass, the glade's back rim: a fern, a hazel, a fallen trunk. One puffball at the south edge. It lies open to the picnic glade and the cabin | meeting the fawn |
| The cabin | A log cabin. Nobody seen; a woodpecker and a squirrel live round it | **Cabin**, grass: the squirrel at the door, the woodpecker on its tree. No woodpile, bench or trodden way | going in |
| The oak's glade | A treehouse, and the zipline to the village | **Oak**, grass: ladder, platform, the zipline's start, a squirrel at the foot, a berry bush at the east edge | climbing up and the ride down; the lawn by the tree, where the squirrel digs |
| The witch's garden | The witch's cottage and yard. The witch keeps it | **Pot**, dark green ground: the fire, the witch, the potion's things. **House**: pumpkins at the door. The broom stands at the yard's west edge | the potion |
| The hedgehog's nook | A sheltered corner where leaves blow together. The hedgehog's | **Leaf heap**, grass: the hedgehog, a fern, fallen leaves among the trunks | the jump that wakes the hedgehog |
| The bluebells | A flowery bend in the wood. No keeper | **Bluebells**, grass: the butterfly, a berry bush | picking |
| The boars' glade | A boar family's clearing. The piglets', no mother seen | **Piglets**, grass: the red toadstool. **Golden tree**: the boar rubs its side on it and its leaves come down on the piglets. No mud | the leaves |
| The owl's nest | A hollow tree. The owl's, kept as a secret | **Tree**, grass: the hollow with its rim, the branch to sit on | finding it |
| The south-west jetty | A landing of round logs | **Jetty**, bare shore grass: mossy posts | the boat |

**One bug in each clearing** (2026-12-23, `bosbugs.js`), on open grass off its ways, with the plant it uses: beech, a stalk of grass; oak, bare lawn;
bluebells, a tall bellflower; fawn, bare lawn; landing glade, a flower with greenflies; cabin, a forked twig; nook, two twigs; picnic, a big
leaf beside the cloth; boars, a leaf from their golden tree; witch, bare ground. No second one in any of them: finding the next is the fun.

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **The fawn's glade**: squirrel, puffball and coin have nothing to do with each other or the fawn. Swap test: its squirrel and the oak's, or its puffball and the boars' toadstool, could trade places.
- Berry bushes stand in three clearings (beech, bluebells, oak). (The squirrels each do their own thing since 2026-12-23.)
- **Leaves under pines**: the leaf piles in the glade and the nook, and no leafy tree near either. In the nook they are the hedgehog's bed; in the glade they are nobody's.
- **The boars** have no mud or mother, **the cabin** nothing that says who lives there: nothing is wrong there, but either could be any clearing.

## Why again

The first layout (2026-12-01, "a dark pine wood with sunny rooms") kept the trees away from every camera, so the middle
of the island became open lawn with trees round the edges. Oscar played it: "not too happy about the forest. there's a
lot of empty space. doesnt really feel like a forest. the idea is to discover things walking through the trees. the tree
with the road signs also isnt really in a central area. this needs a redesign".

## Brief

**Idea: a wood to walk through.** Trees from shore to shore. The trails wind between the trunks like tunnels. Everybody
who lives here has a small clearing of their own off a trail, glimpsed between the trunks and found by walking.

**The camera:** a tree between the camera and her stays where it stands; she is hidden behind it a moment (Oscar,
2026-12-02: trees disappearing, "dont fucking do that"; the rule that took them away is gone from the game). So plant
the camera's side with care: thin there, so she is found again a step later. At the oak the camera stands low on the
grass, and the spot where it stands is kept open.

**Landmarks:** the old silver beech with its signpost in the middle, the cave's rock (north), the big oak with the
treehouse (east), the witch's lilac house (west), the log cabin (deep in the east wood). The witch's house, the cabin
and the cave each have their own part of the wood (Oscar: "the witch house, wood cabin and cave are like too close").
They are 34 (witch to cabin), 16 (cabin to cave) and 19 (witch to cave) steps apart, with trees all the way between
them; before they were 6.6 and 13 apart, nearly in a row.

**No building between the camera and her:** a tree in front of her is taken away, a house is not. So every building
stands with nothing she walks to north of it: the cabin north of the east trail with its door onto its own side trail
(in the south-west it stood between the camera and the west trail), the witch's house at the west trail's end, the rock
at the back, the oak at the east end.

**Trails**: since 2026-12-02 none is drawn. Oscar, choosing from the mock-ups in `trailmock.js`: "no paths for the
forest. it will help to make it feel more like they have to explore. and it will give the signposts more purpose". The
trees still keep off these lines, so they are gaps through the wood that the signpost by the beech points along
(`?trail=now` shows the old trodden earth with its mossy rim, `?trail=<kind>` the other mock-ups). Every one goes from
somewhere to somewhere:

- **The main trail:** the bridge → north through the wood → the beech, in the middle where the trails meet.
- **To the cave:** the beech → north-east, bending back to the cave's mouth. Straight north she walked behind the
  beech's crown.
- **West:** the beech → west through the wood → the witch's garden.
- **The boars:** the boar piglets' own trail, north out of the west trail into the deep wood, a dead end where they root.
- **The bluebells:** a little trail south-west out of the west trail, a dead end in a glade of bluebells (and a butterfly).
- **The cabin:** a short trail north out of the east trail, up to the cabin's door.
- **East:** the beech → east past the fawn's clearing → the glade under the oak. From there a little trail goes on to
  the harpist, tucked away by the shore.
- **The fairy ring:** a little trail east out of the main trail, a dead end at a ring of toadstools in the wood.
- **The jetty:** north past the hedgehog's nook → the witch's pot.
- **The landings:** the bridge and the jetty land in notches with two treads of their own wood, and the trail starts as
  wide as the planks (as on the meadow).

**Clearings** (`CLEARINGS`: no tree stands in one; the small ones are laid in a lighter green): the beech's ring and its
two bushes, the cave's mouth, the cabin, the witch's garden, the hedgehog's nook, the boar piglets, the picnic (off
every trail between the rock and the fawn, in a wide sunny glade with trees round its edge: Oscar wanted it "within the
forest in some area surrounded by trees not with paths", and then "in some sort of open spot"), the fawn's, the squirrel's round tree, the oak's glade, the harpist's, the bluebells, the fairy ring.

**Height:** three low mossy banks at the back, as before (the cave's rock sits in one); the tallest pines stand there.
The pines get smaller towards the south shore, the camera's side.

**Trees:** a jittered grid about 1.6 apart over the whole island. A tree stands wherever a spot is free: not on a trail
or within 0.6 of one, not in a clearing, not on a bank's edge, not in front of a door, not on the bridge's landing, not
on the spots the tests stand her on. That makes about 190 pines.

- **Two kinds of pine, for the phone.**
  - Only a pine standing just south of a spot where she walks or stands is a tree of its own: within 3.8 south of a
    trail's or a clearing's outline and 1.2 to either side. That is about 85 of them; a shot takes one away while it
    stands in front of her, and a tap shakes it.
  - All the others (about 105) are plain cards in one piece (`deepWood`, cardfield.js, one draw). They never stand
    between the camera and her.
- **Draw calls** (`__p.stats()`):

  | Where                     | Before the wood (main) | All pines loose | Now |
  | ------------------------- | ---------------------- | --------------- | --- |
  | Start                     | 338                    | 490             | 368 |
  | Crossing                  | 323                    | about 360       | 336 |
  | Picnic                    | 308                    | about 330       | 310 |
  | The village from her door | 406                    | 394–410         | 394 |

**Floor:** fern beds and leaf carpets among the trunks, fairy rings in the shade, bluebells in their own glade, by the
fairy ring and on the picnic's back rim. None stand in front of the witch.

**What stayed:** every toy, place name, camera, coin and test spot. They moved only with what they belong to: the beech's
places and camera, the cabin and its squirrel (now in the east wood), the picnic, the boars' place.

## Forest walk, 2026-12-20

The crossing has two hiding bushes. The other berry bushes grow by the bluebells and the oak. Each bush has seven berries in rainbow colours.
Ferns grow in small groups among dense pines, clear of the paths and lawns.
The five coloured toadstools are solid and play by tap. The little bluebells still ring as she passes.
The fallen log doubles as a seat outside the owl game. The woodpecker drums on the cabin tree.
The fawn, hedgehog and two squirrels follow the paths to the picnic.

## What is where (set coordinates)

| What                                       | Where                           | Hangs on it                                                                                 |
| ------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------- |
| The village's bridge                       | lands at (8.2, 11.7) in a notch | place `start`; `t-paper-cross`                                                              |
| Jetty of round logs                        | (-17.7, 10.2) in a notch        | the boat; play `boat`                                                                       |
| The old beech, ring, signpost, two bushes | (-0.5, 0.8)                     | hide and seek; places `crossing`, `clearing`; camera `kruispunt`; story `crossing`          |
| The cave's rock and its mouth              | (3.1, -7.9)                     | door to the egg's cave; the owl; camera `grot`; place `grot`; play `egg`; `t-paper-owlfind` |
| The log cabin                              | (18.6, -5.4)                    | the workshop; place `atelier`; play `cabin`                                                 |
| The witch's house and pot                  | (-15.6, -3.2)                   | potion, wings; place `witch`                                                                |
| The hedgehog's nook                        | (-16.8, 2.6)                    | place `nook`; play `animals`                                                                |
| The boar piglets                           | (-10.4, -6.6)                   | the red mushroom; place `zwijn`                                                             |
| The picnic                                 | (8.8, -5.6)                     | place `picnic`; `t-paper-sisters`, play `forest`                                            |
| The fawn's clearing                        | (12.2, -2.0)                    | places `orchard`, `hert`                                                                    |
| The big oak and treehouse                  | (24.0, -1.0)                    | camera `eik`; place `oak`; play `treehouse`                                                 |
| The harpist                                | (26.6, 5.4)                     | place `harp`; play `music`                                                                  |
| Bluebells glade, fairy ring                | (-12.2, 5.6), (13.6, 6.3)       | flowers to pick; a butterfly                                                                |
| The owl's hiding places                    | a pine at (-0.3, -3.6), a log beside the west way, a pine by the witch's garden, a fern by the way to the nook | `OWL_HIDES`; hide and seek by night (`owlseek.js`); `t-paper-owlfind` |
| The owl's nest: an old hollow tree         | (-5.4, -9.7) in a nook of pines | `NEST`; owlets; the owl's feather                                                           |

## 2026-12-17: taken out, fixed

- **The gathering basket and the three stones are gone** (Oscar: the basket "way too large for the girls", its flowers placed oddly, "not at all clear what i can do with it"; the stones "random and weird", floating beside her as she walks). `play-table.js` keeps their old save slots (the first seven of `arranged`) empty, so saves still load; a flower that sat in the basket lies on the grass. Flowers, and animals on her head or on one another, stay.
- **A tree grown from a pinecone or an apple is the forest's own pine** (`forest-life.js`, `pineTree` from flowercards.js, the same greens), not a separate drawing with baubles.
- **The hedgehog's heap lies in the middle of its lawn** (`HEAP` in set-bos.js; before, at the rim) and the hedgehog under it sinks into it (critters.js had the sign the wrong way: hidden, it floated up).
- **Jetty posts end inside their moss caps** (jetty.js): both tops at one height flickered.

## 2026-12-20: the cave, bigger and easier on a phone

Oscar, after playing: "with the east view near the cave ... i think the cave should be a bit larger to (what is then the right but actually north because of the east view)"; "changing rooms and walking out of the cave is kinda tricky for my kids on phone"; "the nest design in the cave is kinda shitty. the one on the mountain is better. use the same design there".

- **The rock** reaches about a step further north (`ROCK` in `set-bos.js`; its south face and mouth stay where they were). The wood was laid round the old rock (`ROCK0`), so no pine changed its place or looks; the few that stood where the rock grew are gone, and those between the cave's camera and the rock's north half are kept below the camera's line to it, so the grown part is seen. The cave's shot aims half a step further north.
- **Inside** (`set-hol.js`): a pale chevron on the sandy trail points out, and tapping the trail walks her out. The door covers the full trail (it was a strip at the floor's edge that a walk often stopped short of). Each open gate has a pool of light in its gap, and a tap there walks her through into the next room, either way, the camera going with her. Test: `tests/t-paper-holways.mjs`.
- **The nest** is the mountain's (`nestModel()` in `hatch.js`), a quarter bigger.
- Not changed: the three puzzles. Another session redesigns them next.

## 2026-12-20: the cave's three puzzles, new

Oscar: "the puzzles in the cave are also ... well ... too stupid. we can be more creative. maybe an actual puzzle they need to make on some pedestal (like a 2d screen appears then). dont make the ball 3d. but make it a paper style. that part of pushing it on a button is fine. for the clicking of the three mushrooms in the first room we need something new cuz we already touched mushrooms with the harp player."

- **Room 1, the picture on the stone** (`holpuzzle.js`): a stone stand at the room's back, a slab on top with an old picture worn faint on it. A tap: she walks up beside it and a paper sheet opens over the game (as the mirror's): the stone's face on the left with the picture faint and each piece's outline pressed in, the four jigsaw pieces of the picture lying about on the right (the egg in its nest on a hill under the moon: what lies at the cave's end). Drag a piece near its own place and it clicks in; anywhere else it stays where let go. A piece in shows on the slab in the room too. All four in: the picture glows, three notes, the sheet closes by itself, the vines lift. Closing: the green tick (what is in stays in), a tap beside the sheet, Escape. A loose piece wiggles now and then as a hint.
- **Room 2, the ball**: a flat paper disc standing up to the camera, turning as it rolls. Not a wall any more (the stone was one, and she slid round it, so neither walking into it nor a tap ever pushed it; the egg test's known failure): walking into it shoves it the way from her middle to its middle, it rolls on and slows, bounces softly a little short of the walls, and the plate is a hollow that catches it when it rolls near. A tap on it: she walks into it on the line from where she stands, so a finger aims it by where she stands. Real physics (my choice): aiming is the skill.
- **Room 3, turning stones** (my choice; the three stones to lift aside were three taps in any order, the mushrooms again): the groove from the spring to the bud is cut in three places, and in each gap lies a round stone set in the floor with its own bit of groove, bent or straight. A tap turns one a quarter round. The water runs as far as the bits join up: where they do not it stops at the edge and pools, and that stone jiggles; a stone that takes it in but leads nowhere fills and spills over its edge. All three right: the water reaches the bud, it drinks and opens. Solved by watching the water, in at most six taps from the start.
- A save from after the egg finds all three solved, as before (`openAll`). The coins are still `hol0` to `hol2`.
- Tests: `t-paper-play.mjs` `ONLY=egg` (real drags on the sheet, keys and taps on the ball, taps on the stones), `t-paper-holways.mjs`.

## 2026-12-22: Oscar's notes from a playthrough

- **Harp:** with no string on it the harpist keeps his hands off it (in his lap, or a shrug) and sounds no harp notes.
- **Hide and seek:** she stands clear of the beech's roots facing us, hands over her eyes, and paper numbers 1 to 10 float up, cut like the sleepers' Z's ("counting in letters from 1 to 10").
- **The witch's wishes:** who has it, a red arrow, the thing ("we don't need to find the grandma, but we need to get something from her").
- **Cave:** the rock reaches further north (to the right in the east view); the mouth is higher than the big sister.
- **Water puzzle:** the wheels half the size; no leaks or puddles; the water runs back off a stone before it turns; at the bud the earth darkens and rings run out (mine) instead of a swelling blob.
- **Picnic:** the animals come one at a time once both girls sit; on leaving the girls get up and go first, then the animals one by one. A guest out of the picture hurries (mine).
- **Woodpecker:** a tap: a drum roll, its beak sticks, it pops loose in a loop and hangs dizzy with stars (the gag is mine). It replaces the knock-back rhythm.
- **Planting:** nothing grows before a door or where something is done (a squirrel's tree stood before the cabin's door).
- **Films and potion:** the gift film no longer lurches the camera on its first frame; the potion pours from the open bottle's mouth at the hat and the pumpkin; a potion shows beside the coins until the pumpkin has shrunk.

## From the plan

Moved here from `docs/PLAN.md` on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The owl: hide and seek by night (Oscar, 2026-12-03)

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

#### Harder, and the owlets a surprise (Oscar, same day)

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

### The forest (`bos`): built as a first pass

Bigger than the pixel game's. A log cabin (no inside yet), the cave's rock with a close shot at its mouth (no inside yet), the clearing with the picnic the animals come to, the orchard, the nook, the oak with a platform. Hedgehog, owl, squirrel. The crossing (2026-11-29): an old silver beech in a ring of trodden earth where every path starts, a picture signpost, and hide and seek with her sister in the bushes round it (`crossing.js`). To come: a fawn, a row of boar piglets, more squirrels (cards drawn); the inside of the cave and the cabin; the ride down the zipline from the oak to the village; hide and seek in the bushes; mushrooms.

## 2026-12-22, evening: Oscar's second play-through

- **Berry footsteps** last three times as long. **The hiding bushes** are young firs in the pines' own paper.
- **The cave's way out** is in the left wall of the first room, seen through its opening. No arrows anywhere (Oscar).
- **The cave's camera** turns softly (`soft: true` on a shot, paper.js).
- **Caterpillars** (mine to draw, his to ask); since 2026-12-23 one bug to a clearing, each with its own trick (`bosbugs.js`).
- **Picnic:** the girls sit further apart, eating is slower, the animals walk round the cloth.
- **Potion:** flat paper drops, a slower pour at the hat; the bottle goes round the pumpkin in an arc.

**2026-12-23, hide and seek:** the beech's clearing has five hiding bushes (leafy shrubs, `crossing.js`): the two at the back and three more round its edge (`FAR` in `set-bos.js`), south-east, south-west and west.
