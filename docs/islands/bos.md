# The forest (`bos`)

## How it feels

A place where you can feel lost without it being scary. Thick wood on all sides, a clearing you did not
expect, somebody living there, and then trees again. The signpost by the old beech is what guides you through: you really
need it, so it has to be right.

- **The picture runs ahead of her with her own steps**, so that the next place shows, and can be tapped, well before she is there (`leads: true` in the set, `ahead` on a shot, `paper.js`). She stops, it stops. In the rooms, except the beech's clearing and the witch's garden, only to either side (`leads: { near: 0 }`): the wood stands at each room's foot. Not in the cave's hollow, where the camera turns far round.
- **By day** it is wondering what is round the next tree. **By night**, later in the game, she walks it again with a lantern
  in her hand, and it is magical: fireflies, glowing toadstools, a fox's eyes, an owl calling from the dark.
- **Keep it so:** trees from shore to shore, no lawn left over, no drawn paths. Dark is cosy here, never threatening: whoever lives in
  the dark is friendly and a bit silly.
- A tree in front of her stays where it is; trees that vanish were turned down. No building stands between the camera and
  her. No invisible walls: where she cannot go stand more trees.

## The story here

Bubble = what is in the thought bubble.

1. **The forest asleep.** She comes into a closed glade. Two birches bend over the only way out, asleep. The harpist's harp has
   lost its strings. *Bubble, the harpist (when she comes to him or taps him): his harp whole again.* She plays the five
   coloured toadstools of the ring, each gives a string, and he plays *Behind the Beech* through the walk into the lane. His
   music opens the way but wakes no tree: the first two only stir. From there to the beech runs a **lane of thirteen sleeping pines**
   (`boslane.js`), left and right in turn like the teeth of a zip, each slumped right across the way with its top in the grass, so there is no way through to be seen. Each, the first too, sleeps until the girls are nearly at it, then stands up with
   the next notes of his tune and its bluebells, and the last one opens on the clearing. Her sister walks along and runs ahead
   to the beech at the end. While the lane sleeps it lies in the dark. Each pine
   that stands up is lit from within and little warm lights wind up out of the grass into its crown, so behind the girls it is lit and
   before them dark. At the last one a shiver runs down all the pines, the lights fly over the girls' heads into the beech, and the day
   comes back. It happens once; what stands stays up, saved tree by tree. The lane is one even, gentle curve, and the camera looks exactly along it from right behind her: low and
   close the first time, higher from the same side ever after, both ways, and never with a pine before her.
   **A tap on the lane is on or back**, whatever is under the finger (`steer`): three or four taps from the glade to the clearing, and from the clearing a tap on the lane's mouth takes her in. The wood beside
   it opens only once the whole lane stands, or she walks round the sleepers. The lane ends five steps before the
   clearing, and from outside it a standing pine lets a tap through to the ground behind: nearer, they stood before the ways to the cave and
   the treehouse. A tap on one of the
   signpost's boards sends her down that board's way, and a tap on a pine or bluebell beside a way also walks her on. Test: `tests/t-bos-taps.mjs`. Test: `tests/t-paper-lane.mjs`.
2. **The signpost** in the beech's clearing: pictures of the cave, the witch's house, the treehouse and the cabin, pointing the way as
   she sees it.
3. **The egg's cave.** Three rooms, one puzzle each: the picture on the stone, the ball that has to roll into its hollow, the
   stones that turn so the water reaches the flower. Then the egg in its nest. It hops along behind her from now on.
4. **The drawing on the cave wall.** Her sister beckons. The way from the cave to the mountain turns red,
   dash by dash, and fades away. Then her sister hops onto a stone, jumps and touches the egg on the mountain: it turns red, there
   it must go! Both are glad. Then the girl walks to the bridge on the drawing and points: it turns red. *Her bubble: the pumpkin on
   the bridge.* The joy is gone, her sister comes down to her. *Then "..." over each: they do not know what to do about it yet.*
5. **The witch** comes flying in on her broom, glad about the egg. *Bubbles, both girls: the pumpkin. The witch: "...", then aha,
   then three, one at a time, each with who has it:* the red mushroom (the piglets), the tiniest mitten (the pine marten in the
   treehouse, out of his chest of drawers: it ends up on the tip of his tail, and she sees it before he does), the smallest button (grandma, in [the village](dorp.md)). None of these can be found before she has asked.
6. **The potion.** All three in the pot. Off to the pumpkin.

Later, with the baby unicorn:

7. **One feather is not enough.** With the parrot's feather to the witch. *Bubbles, the girls: mama, and the baby plopping down.*
   She tries, the baby gets two tiny wings, wobbles, plops. *Bubbles, the witch: the owl with its feather by night, then the gull.*
8. **The owl, hide and seek by night.** By day she sleeps. *Bubble, she: the moon.* By night the girl has her lantern; the owl hides
   four times, just out of the picture, and peeks and hoots; then home to a hollow tree where the owlets come out. Her
   feather rocks down.
9. **The wings.** With all three feathers to the witch: coloured steam, wings, and the first flight straight from there. After that:
   *bubble, the baby: the castle's tower with the stars over it.* On to [the castle](kasteel.md).

## Just to play

- **A tap brings her there** (`comes: 'level'` in `set-bos.js`): what only answers where it stands, she walks up to while it does. Not to what is on the water or on another ledge.
- Leaf piles to jump in, puffballs, ferns that swish, bluebells that ring, six berry plants whose berries colour her footsteps (yellow then blue makes green).
- She can sit down to hear *Behind the Beech* again with the animals. If he is still playing, she joins him partway through. The picnic, where they come one by one.
- The tidy gnomes in the landing glade: she runs through their heap, up go their hands, and they rake every leaf back in about six seconds. The next time the smallest lies on top and flies up with the leaves; after that they rake it once more and jump in themselves, and it starts again. They wait only while somebody stands in the leaves. A tap on one: he pats the heap smooth. Test: `tests/t-bos-tidygnomes.mjs`.
- The gnomes by the bluebells: a tap at a door, and its gnome climbs on top of the others. The doors are small, the place to tap is the wood and grass round each. Small on big holds; a much bigger one on a small one brings it down at once. With all four up the top one lifts his hat to her, they tumble, and get up in each other's hats. A flower more by the doors each time, up to three. A tap on the tower makes it wobble, two make it fall. The whole tower is one flat picture with a fixed order: each gnome, his hat, then whoever stands on that hat; they climb up along the front. Tests: `tests/t-bos-gnomes.mjs`, from close by `tests/t-bos-towerclose.mjs`.
- **As small as the gnomes** (`gnomesize.js`): as soon as she has the potion, also after the pumpkin, its button blinks while she is in the gnomes' yard. One tap, wherever she stands in it: the bottle tips over her and her unicorn, and they shrink in one smooth go; her sister comes running and shrinks on her way. They walk about at gnome size, sister and unicorn behind her; the picture comes only a little closer, so that they stay tiny. Before the unicorn has hatched the egg shrinks and hops along. A few steps out of the yard everybody grows back as smoothly, and her sister runs home.
- **Behind each gnome's door is another thing to do** (`gnomeplay.js`) while she is small (big, the doors make the tower, as ever), always with all four gnomes; what lies by the doorstep while she is small says which. A tap at the door or on that thing starts it. She is never held: she can walk off in the middle, and out by the yard's edge they pack up.
  - Blue, a bundle of twigs: **the campfire**. Each gnome brings a twig, it gets dusk (`S.twilight(k, 'fire')`), the big one strikes his stones, a puff of smoke first and then the fire, and everybody sits round it. A tap on the fire throws another twig on, and its sparks draw something in the air: star, heart, fish, moon, gnome, unicorn.
  - Yellow, a box with a bluebell for a horn: **the dance**. They sway in two rows to its music. A tap on anybody, gnome, girl or unicorn: that one shows its own silly move and then all do it, one after the other like a wave (red stands on his head, yellow spins, blue shakes, pink jumps, the girls flap and hop on one leg, the unicorn rears, the egg rolls). The same one again: madder, and the third time they drop down dizzy. Nobody tapped: a gnome shows one by himself.
  - Red, a plank over a stone: **the acrobats**. She stands on the low end. A tap on a gnome: he jumps on the other end, she flies up, the bigger he is the higher, and coming down she throws him on to the others' heads. With all four up there her unicorn (or whoever else she taps) throws her right on top, and they all tumble down. The smallest shows it first.
  - Pink, his pony, a red ladybird with a saddle that sleeps at his door: **the ride**. She climbs on and rides wherever she taps, faster than on foot, her sister and unicorn hanging on behind; each gnome she comes to (or taps) grabs hold of the last one. With all four on it opens its wings and pulls the whole string through the air, once round the yard. A tap up there is a loop; the first one comes by itself. Landing, the gnomes shoot over its head and sit laughing in a row.
  - Test: `tests/t-bos-gnomesize.mjs` (`PART=shrink|fire|dance|plank|ride|grow`, `EGG=1` with the egg).
- **The witch's room and her wand** (`set-heksenkamer.js`, `wandcards.js`): once she has met the witch, a tap on the hut's door takes her in, and her sister comes along. The wand flies off its hook into her hand and gets everything a bit wrong: a tap on a thing, a spark, and it is an animal that still looks like that thing (teapot an elephant, stool a tortoise, book a bird, clock an owl, the pumpkin in the roof a pig that is stuck there). Her sister becomes a frog in her own hair and dress; in the mirror the spark bounces back and she is a frog herself. Another tap and all is as it was. The wand stays in the room; walking out puts everything right. Nothing is counted or saved. No second pot in here: the pot is outside. The room's camera has a `min` of its own, so that the mat, the way out, is in the picture. Tests: `tests/t-heks-wand.mjs`, and `tests/t-heks-uit.mjs` for the way out.
- The swing under the beech's bough (`boughswing.js`) goes towards the camera and away from it, a little aslant so that one sees it move: never left and right. She sits towards us with a fist round each rope; board, ropes and girl tilt as one. As on the lion's tail at the fair every push counts whenever it comes: a tap anywhere takes her a bit higher, up to a safe height, and left alone it calms down. The get-off button (`rideoff.js`), or just waiting, and she hops off onto the grass in front. The unicorn stands beside it and looks on, out of the arc. Test: `tests/t-bos-swing.mjs`. The picnic and the treehouse's hanging chair have the same button.
- Hide and seek with her sister round the beech. The treehouse and the zipline to the village.
- The treehouse room (`set-boomhut.js`) is wide and airy. Along the back wall, from the left: the open lookout with the telescope,
  the pine marten's chest of four coloured drawers with its back flat against the planks (`marten.js`), the zipline's doorway. The left
  front belongs to the hanging chair and its whole swing, with the rug under it; the beam is high enough that the marten shows below
  it. The floor before the chest and the doorway stays open, for the drawers and for walking. Furniture stands with its back to a
  wall and faces the room.
- One bug in every clearing, each with its own trick; the fox and the mouse; the boars; the fawn that comes along.

Who does what when touched: [characters.md](../characters.md). How the rooms were made:
[bos-rooms-plan.md](bos-rooms-plan.md) (built, newest layout), [bos-harp-plan.md](bos-harp-plan.md) (the waking; older).
Planned, not built: [bos-clearing-plan.md](bos-clearing-plan.md) (a lane of sleeping trees, a larger clearing, hide and seek; its first five steps, up to hide and seek, are built).

Older layouts and inventories: [history/bos.md](../history/bos.md).

## Areas now

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |
| The old beech's clearing (12 by 9 steps, the largest open place in the wood) | A meeting of ways in a wood | **Swing beech**: a silver trunk leaning left, a crown all in autumn colours, brown below, orange in the middle, yellow on top. Its wood and its crown stand still, two flat cards one before the other, so that the knots stay on the bough. Her sister hides in the low right cluster. A wooden swing hangs from two knots in the long bough. Tap to hop on, tap anywhere to go higher, wait or tap the lawn to get off. While seeking, the tree is for finding her sister. Loose leaves curl from the golden tip into the playable heap. Toadstools by the roots and hollow stump at the south-west rim, a big fern at the south-east rim. **Signpost**, east, on a ring of trodden earth where three of the four ways meet. **The fox's ferns**, three at the back rim between the two: a wood mouse lives in them. Six berry plants, a colour each, in two close groups of three, their leaves almost touching, with a little lawn between the groups, in the shade at the rim: red, yellow and blue (the colours that mix) left of the swing, clear of its whole arc, orange, teal and purple at the wood's edge north of the way west; none east, where the signpost and the pines hid them; the middle stays open. **The fallen log**, by the way to the cave: a seat, and a place to hide in. Hide and seek in the heap, the beech, three pines at the edge and the log | running through the leaves, hide and seek, finding the way. Still to come: a log to jump from (bos-clearing-plan.md) |
| The landing glade | A clearing where a gnome plays the harp for the animals | **Harpist**, grass, north-east: his toadstool seat, the ring of coloured toadstools before him. **The tidy gnomes' heap** (`tidygnomes.js`), west of the way up from the bridge: one neat heap of leaves, three gnomes round it, two with rakes that they really hold: gnome and rake are one drawing for each pose. **Way out**, north: two sleeping birches bowed over it | the concert: the animals come and sit; jumping in the leaves |
| The cave's hollow | A rock with a cave in it, where the egg was. The owl keeps watch | **Rock**, grass: the dark mouth, the owl asleep on the ledge, pines close round it. Nothing at the door | the owl's hunt and the walk in |
| The picnic glade | A picnic by the water. Whoever laid it is not there | **Cloth**, grass: basket and bowl | sitting down to eat |
| The fawn's glade | The fawn's clearing, until the fawn goes along with her. After that **no keeper** | **Tree**, grass, north-east: a round one. **What the fawn leaps over**, grass, the glade's back rim: a fern, a hazel, a fallen trunk. One puffball at the south edge. It lies open to the picnic glade and the cabin | meeting the fawn |
| The cabin | A log cabin. Nobody seen; a woodpecker and a squirrel live round it | **Cabin**, grass: the squirrel at the door, the woodpecker on its tree. No woodpile, bench or trodden way | going in |
| The oak's glade | A treehouse, and the zipline to the village | **Oak**, grass: ladder, platform, the zipline's start. Left of the ladder a hollow in the trunk with a broken-off bough under it, the storeroom of the squirrel that gathers the acorns lying there (never a hole in the ground); right of the ladder the squirrel that digs | climbing up and the ride down; left the acorns, right the lawn where the other squirrel digs |
| The witch's garden | The witch's hut and yard, a little green and dim under the pines. The witch keeps it, badly (`witchhut.js`) | **Pot**, dark green ground: the fire, the witch, the potion's things. **Hut**, darker moss, its door the way in to her room: crooked lilac boards, plum shingles with moss and pale glowing toadstools, a cloth patch, always lit windows. On its east corner the mishap, to be read at a glance: a bottle of growing potion fell over, a vine shot up out of the puddle, and a pumpkin went through the roof. The broom stands at the yard's west edge | the potion; nothing of the hut stands west or south of the door, where the films are |
| The hedgehog's nook | A sheltered corner where leaves blow together. The hedgehog's | **Leaf heap**, grass: the hedgehog, a fern, fallen leaves among the trunks | the jump that wakes the hedgehog |
| The bluebells | The gnomes' doorsteps, in a flowery bend in the wood. Four gnomes live here (`gnometower.js`) | **Their home**: four living pines in a bend of the forest edge, each with a round lit window, mossy roots and a little door the colour of its gnome's hat. All four stand at the closed end; the mouth of the way to the nook, north-west, stays open, with no crown before it. Blue is on the left, yellow furthest back, red with shelf fungi, pink nearest us on the right. Open grass between them for the tower and the campfire. **Bluebells** and their butterfly just outside the pink doorstep | the gnomes' tower, east of the middle; picking |
| The boars' glade | A boar family's clearing, and the forest's outfit shop on its west side. The piglets', no mother seen; the shop is the inchworm's | **Piglets**, grass: the red toadstool, dug up to the right of the mother's snout (`pigdig.js`): that patch stays free, the hole and its heap lie there from then on. **Golden tree**: the boar rubs its side on it and its leaves come down on the piglets. No mud. **The shop** (`forestshop.js`): a log cabin under a roof of great fallen leaves, an acorn for a chimney, its front turned to the piglets and the way she comes by | the leaves, and room to walk between the shop and the piglets |
| The owl's nest | A hollow tree. The owl's, kept as a secret | **Tree**, grass: the hollow with its rim, the branch to sit on | finding it |
| The south-west jetty | A landing of round logs | **Jetty**, bare shore grass: mossy posts | the boat |

**One bug in each clearing** (2026-12-23, `bosbugs.js`; the landing glade's `ladybug.js`), creeping about on open grass on a small round, with nothing
of its own standing there. No second one in any of them: finding the next is the fun.

**Toadstools** (`rings` and `BYWAYS` in `set-bos.js`), small and orange-brown, only to look at: a few fairy rings in the wood's edge, and five little uneven
groups of two to four by the ways (east from the beech, to the cabin, to the oak, from the witch down to the hedgehog, up from the jetty). Each stands at the foot of a pine
on the side away from the camera, just off where she walks, with no grass before it. The whole ring west of the clearing is open: the owl's fern stands to the left of it.

**High grass** (`game/wildgrass.js`): thin blades, clearly darker than the lawn, lower than the village's, no flowers. It grows in the gaps between the trees that shut her
out, along every room and way; never where no tree stands, for there it would look like a way in. Every blade stands by itself, with lawn between it and the next (`loose`).
Whoever walks through it brushes the blades aside, and they swing back: no footsteps, no flat trail, no wave running after her.
It covers no tree: round a stem it is short and reaches only its foot, so that no bare ring lies there, and nowhere does it reach the lowest branches, seen from that
place's camera (`room`). Where she walks the lawn
stays short, with one exception: the lane of sleeping pines, filled from pine to pine along the lane's own bends, which its camera follows. There it is
low, so that the egg and the lights show. It bends for the animals, the bugs and the egg too. Kept free: the ferns and toadstools, the gnomes' doors, the
owl's log and fern, the bluebells, and the spot where the red toadstool comes up. Test: `ONLY=bos node cdp.mjs tests/t-wildgrass.mjs` (`lane` and `asleep`: the lane).

**Loose there now** (2026-12-22, from the map, the code and a stranger's look at the shots; take a line out when it is solved):

- **The fawn's glade**: puffball and coin have nothing to do with each other or the fawn. Swap test: its puffball and the boars' toadstool could trade places.
- **Leaves under pines**: the heaps in the glade and the nook, and no leafy tree near either (the wide one in the clearing is the beech's). In the nook they are the hedgehog's bed; in the glade the tidy gnomes raked them together.
- **The boars** have no mud or mother, **the cabin** nothing that says who lives there: nothing is wrong there, but either could be any clearing.

## Forest walk, 2026-12-20

Ferns grow in small groups among dense pines, clear of the paths and lawns.

**The witch at her pot:** every film at her hut looks from the south-west, turned to the east like the garden's own camera
(yaw -0.4), high enough to see over the pines in front and into the pot. The pot stands beside her, full of green brew, and turns with
her card, so the spoon always goes into the brew and she never stands in the pot. The bottle hangs above the hat (and above the
pumpkin in the village) before it tips; its drops are pastel pink.

**The witch's hut** is clumsy, not scary: a tap beside the door, and its chimney hiccups and coughs out a cloud in the wrong shape (a fish, a duck, a boot). From far
off she walks up to it first.

**The birdwatcher plays a tree** beside the way from the beech's clearing east to the fawn, in the front row of the pines on its north side (`WATCHER` in set-bos.js, `WATCH` in paper.js: the same spot). Nothing tall stands before him: his arms, held up as a treetop, are the joke. Not in an open clearing.
The five coloured toadstools are solid and play by tap. The little bluebells still ring as she passes.
The fallen log doubles as a seat outside the owl game. The woodpecker drums on the cabin tree.
The fawn, hedgehog and two squirrels follow the paths to the picnic.

## 2026-12-17: taken out, fixed

- **The gathering basket and the three stones are gone** (the basket was too large for the girls and unclear in use, the stones random and floating beside her). `play-table.js` keeps their old save slots (the first seven of `arranged`) empty, so saves still load; a flower that sat in the basket lies on the grass. Flowers, and animals on her head or on one another, stay.
- **A tree grown from a pinecone or an apple is the forest's own pine** (`forest-life.js`, `pineTree` from flowercards.js, the same greens), not a separate drawing with baubles.
- **The hedgehog's heap lies in the middle of its lawn** (`HEAP` in set-bos.js; before, at the rim) and the hedgehog under it sinks into it (critters.js had the sign the wrong way: hidden, it floated up).
- **Jetty posts end inside their moss caps** (jetty.js): both tops at one height flickered.

## 2026-12-20: the cave, bigger and easier on a phone

After playing: the cave is larger to the north (right in the picture, because of the view from the east); changing rooms and walking out of it must be easy on a phone; its nest has the same design as the one on the mountain.

- **The rock** reaches about a step further north (`ROCK` in `set-bos.js`; its south face and mouth stay where they were). The wood was laid round the old rock (`ROCK0`), so no pine changed its place or looks; the few that stood where the rock grew are gone, and those between the cave's camera and the rock's north half are kept below the camera's line to it, so the grown part is seen. The cave's shot aims half a step further north.
- **Inside** (`set-hol.js`): a pale chevron on the sandy trail points out, and tapping the trail walks her out. The door covers the full trail (it was a strip at the floor's edge that a walk often stopped short of). Each open gate has a pool of light in its gap, and a tap there walks her through into the next room, either way, the camera going with her. Test: `tests/t-paper-holways.mjs`.
- **The nest** is the mountain's (`nestModel()` in `hatch.js`), a quarter bigger.
- Not changed: the three puzzles. Another session redesigns them next.

## 2026-12-20: the cave's three puzzles, new

The cave's puzzles were too easy. The first is a real puzzle on a pedestal, seen as a flat sheet; not toadstools again, as those belong to the harpist. The ball is paper, not 3D; rolling it onto a button is fine.

- **Room 1, the picture on the stone** (`holpuzzle.js`): a stone stand at the room's back, a slab on top with an old picture worn faint on it. A tap: she walks up beside it and a paper sheet opens over the game (as the mirror's): the stone's face on the left with the picture faint and each piece's outline pressed in, the four jigsaw pieces of the picture lying about on the right (the egg in its nest on a hill under the moon: what lies at the cave's end). Drag a piece near its own place and it clicks in; anywhere else it stays where let go. A piece in shows on the slab in the room too. All four in: the picture glows, three notes, the sheet closes by itself, the vines lift. Closing: the green tick (what is in stays in), a tap beside the sheet, Escape. A loose piece wiggles now and then as a hint.
- **Room 2, the ball**: a flat paper disc standing up to the camera, turning as it rolls. Not a wall any more (the stone was one, and she slid round it, so neither walking into it nor a tap ever pushed it; the egg test's known failure): walking into it shoves it the way from her middle to its middle, it rolls on and slows, bounces softly a little short of the walls, and the plate is a hollow that catches it when it rolls near. A tap on it: she walks into it on the line from where she stands, so a finger aims it by where she stands. Real physics (my choice): aiming is the skill.
- **Room 3, turning stones** (my choice; the three stones to lift aside were three taps in any order, the mushrooms again): the groove from the spring to the bud is cut in three places, and in each gap lies a round stone set in the floor with its own bit of groove, bent or straight. A tap on the wheel of its colour on the back wall turns one a quarter round: she walks right up beside the wheel, gets her hands up to it and heaves it round. The water runs as far as the bits join up: where they do not it stops at the edge and pools, and that stone jiggles; a stone that takes it in but leads nowhere fills and spills over its edge. All three right: the water reaches the bud, it drinks and opens. Solved by watching the water, in at most six taps from the start.
- **The last room's wall** (2026-12-24): behind the nest the old drawing of the islands, with the way to the mountain, and under the mountain two flat boulders to stand on (`mural.js`; `docs/plan/story.md`, "The drawing in the cave").
- In every room the floor ends a step short of the tall left wall's far end: it is seen slantwise there and close to it she looks to stand in the rock. The egg counts as taken only when she has reached the nest.
- A save from after the egg finds all three solved, as before (`openAll`). The coins are still `hol0` to `hol2`.
- Tests: `t-paper-play.mjs` `ONLY=egg` (real drags on the sheet, keys and taps on the ball, taps on the stones), `t-paper-holways.mjs`.

## 2026-12-22: notes from a playthrough

- **Harp:** with no string on it the harpist keeps his hands off it (in his lap, or a shrug) and sounds no harp notes.
- **Hide and seek:** she stands clear of the beech's roots facing us, hands over her eyes, and paper numbers 1 to 10 float up, cut like the sleepers' Z's.
- **The witch's wishes:** who has it, a red arrow, the thing.
- **Cave:** the rock reaches further north (to the right in the east view); the mouth is higher than the big sister.
- **Water puzzle:** the wheels half the size; no leaks or puddles; the water runs back off a stone before it turns; at the bud the earth darkens and rings run out (mine) instead of a swelling blob.
- **Picnic:** the animals come one at a time once both girls sit; on leaving the girls get up and go first, then the animals one by one. A guest out of the picture hurries (mine).
- **Woodpecker:** a tap: a drum roll, its beak sticks, it pops loose in a loop and hangs dizzy with stars (the gag is mine). It replaces the knock-back rhythm.
- **Planting:** nothing grows before a door or where something is done (a squirrel's tree stood before the cabin's door).
- **Films and potion:** the gift film no longer lurches the camera on its first frame; the potion pours from the open bottle's mouth at the hat and the pumpkin; a potion shows beside the coins until the pumpkin has shrunk.

## 2026-12-22, evening: the second play-through

- **Berry footsteps** last three times as long.
- **The cave's way out** is in the left wall of the first room, seen through its opening. No arrows anywhere.
- **The cave's camera** turns softly (`soft: true` on a shot, paper.js).
- **Caterpillars**; since 2026-12-23 one bug to a clearing, each with its own trick (`bosbugs.js`).
- **Picnic:** the girls sit further apart, eating is slower, the animals walk round the cloth.
- **Potion:** flat paper drops, a slower pour at the hat; the bottle goes round the pumpkin in an arc.

**Berry plants** (`crossing.js`; places in `set-bos.js`, `PLANTS`): each plant is a stalk of nine berries of one colour, make-believe and never eaten; a tap drops one, stepping on it colours her steps (each print stays about twenty seconds, then fades over thirteen), and it grows back. Their berries roll south, out of the row, not against the beech's roots. There are no bushes. Test: `tests/t-paper-berries.mjs`.

**Hide and seek** (`crossing.js`): a tap on the beech and her sister comes running; she counts at the trunk, seen whole, with every number from 1 to 10 fully in the picture over her head and slow enough to count along; her sister runs off towards the place she has in mind, so the side she leaves by is the first clue. It is easy on purpose, a four-year-old has to win it. Ten places of seven kinds: in the left or the right half of the beech's wide leaf heap, up in its crown, behind one of three pines, in the fallen log (not by night while the owl uses it), behind the hollow stump, behind the big fern, and behind the signpost's thin post, which hides next to nothing of her (the joke). Never the same kind twice running. While the girl seeks, the camera stands back with the whole clearing and every place in one picture. The first sign comes at once, then one of about two seconds every few seconds: a tuft of hair out of the trembling heap, feet under the crown and a falling leaf, she leans out beside the pine, her shoes out of the log, her eyes over the stump or the fern. After sixteen seconds she stays half out. A wrong place answers with leaves, a bird, a beetle or paper petals, and then she shows herself again. Walking through her heap finds her too; a heap that was kicked flat fills up again while they count. Test: `tests/t-paper-hide.mjs` (`AT=<places>`, `SWAP=1`).

**The outfit shop** (`forestshop.js`, its room `set-bladwinkel.js`): inside, a tap on the inchworm (`inchworm.js`): he loops his back and stretches up along a wooden figure, to its knee, waist, shoulder and crown, and
where he has measured a piece of a dress of leaves is pinned on. Then he lets go like a tape does, rolled up on the floor, and the bump shakes the leaves off. For sale (`forest-suits.js`): a dress of leaves with an acorn hat, a gnome's dress and pointed hat, a ladybird, a bear, a fox; all of them plain. Three hang in the window, all five on the branch inside.
For it the island's north-west corner lies 4 further west and 3 further north (`bosPush`) and the boars' glade is twice as wide, to the west; the piglets, their tree and the way to the nest stand where they stood. The wood is still laid from the island's old corner
(`OLD` in `set-bos.js`), or every pine would move. Test: `ROOD=0 SHOP=forest ONLY=out|in node cdp.mjs tests/shops/shop.mjs`.

**The large clearing's land** (2026-12-24): the shore is pushed 5 steps west and 3 north (`bosPush` in `lands.js`); the clearing, the witch's garden, the boars and the owl's nest moved out with everything in them (`SHIFT`, `SIZE` in `set-bos.js`). The south shore, bridge, jetty and everything east of the cave stay. The old drawing in the cave shows the new shore (`mural.js`). The fallen trunk in the fawn's glade is close to the way to the clearing: keep that way south of it, or the animals cannot get to the concert. The owl's night places (`OWL_HIDES`): a pine by the way from the glade, a log at the clearing's south edge, a pine where the way west leaves it, a fern by the way to the witch's garden, left of the ring of toadstools.

## The owl: hide and seek by night

The owl's feather is won by hide and seek at night. She flies off just out of the picture and hides so that only part of
her shows; a tap, and she is off again, about four times, each time to a new place. In the end she goes home to her nest with the owlets, and there is the feather. The nest is a secret spot, not out in the open by the harp. Built that day (`owlseek.js`, replacing `owlHoots` in feathers.js; placed in set-bos.js `OWL_HIDES`, `NEST`):

- **By day** as before: she sleeps on the cave's ledge; a tap while her feather is wanted and she thinks of the moon.
- **At night** the girl has her lantern and the owl calls from her ledge. A tap on her: found! She pops up, wings out, and
  hoots; the girl hoots back; she flies off in a long arc, a trail of pale stars behind her, and lands out of the
  picture. The camera does not follow her any more (the glide showed where she went).
- **Four hiding places**, each with something of the forest's own to hide behind (new props, cut like the rest): up
  in a pine behind the way east, a fallen log at the clearing's back rim (head over it), up in a pine left of the beech, a
  fern clump by the way west to the witch (ears and eyes over the fronds). None by the lane of sleeping pines: its camera
  looks along the way, so the next place would be in the picture. She sits behind it as seen from wherever the camera is, so the right part shows from any side.
- **Slightly out of the picture**: every hop goes sideways (east, then west three times), since the camera sees far to
  the north and a place north of her stayed in the picture. Each place was picked by measuring, at 750 × 313 from where
  the girl stands when she finds her, which spots land just past the edge: the landings are 50 to 175 px out. A first try
  had two hops of about 15 steps (two screens away); one spot north of the witch's house was hidden by the house, and one
  by the boars' trail behind a wall of pines.
- While hidden she peeks up a little, blinks and hoots softly every few seconds, more often when the girl is near (the fern
  rustles). A tap on her, or on what she hides behind, finds her. Coming near alone does not.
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
- Test `t-paper-owlfind.mjs`: the whole round at a phone's size, tapping the real screen where her head shows at every
  stop, checking each landing is just out of the picture (no more than half a picture past the edge), a shot at each. `t-paper-dive.mjs` owl part: a tap at night sends
  her off.
- Checked: `t-paper-owlfind.mjs` (all ok, also `RIDE=1`), `t-paper-dive.mjs ONLY=owl`, shots at every hiding place and
  the nest by night and by day, the nest from the west trail, the beech and the boars (only a blurred trunk far back),
  the island's map (nothing runs into each other). Not checked: the sounds by ear; the companion fawn or the baby
  standing in front of a hiding place (they follow her and can; a tap on them then does what it always does).

### Harder, and the owlets a surprise

No spiked log before the cave: it had no purpose. The hide and seek is a little harder. The owlets are not seen before or
during the game: only when the owl is at her last place, on the branch of their tree, and has been tapped, do they show themselves, and then comes the feather.

- **The stump is gone.** Below the cave she now hides behind one of the wood's own pines (the nearest loose pine is moved
  onto the spot, so the wood keeps its count): she peeks round its trunk, and a tap on the pine rustles it.
- **Harder:** while hidden nothing of her shows. Every 5.5 to 7 s (3.2 to 4.7 when the girl is near) she peeks out for
  under two seconds (up, a blink, down) and hoots on every other peek. The hint stars wait 25 s (was 16) and come again
  every 13 s.
- **The owlets:** the hole is dark and empty until she sits on her branch. She hoots there now and then; walking up does
  nothing. A tap on her (or the tree): she hops and hoots, the owlets come up out of the hole one by one and peep, a
  chime, everyone hops, and her feather rocks down. After the feather they stay, also by day.
- Their rise showed through the trunk below the hole: while they come up they are cut off below the height they stand on (a clipping plane on their own material,
  cleared when a figure's material goes back to the pool; `renderer.localClippingEnabled` in paper.js).
- Checked: `t-paper-owlfind.mjs` (all ok: no owlets before, a shot of every hiding place hidden and peeking at 750 × 313,
  the nest empty, the owlets after the tap, the feather). Not checked: the sounds by ear, the day nest after the feather.

## Sound effects

The owl gives a low double hoot. The wild boar has its own grunt during the tree joke.

The squirrel chatters and the acorns tap as they land. The fawn calls before leaping and lands on leaves. The woodpecker drums once per sequence and pops free. The fox, mouse, owlets, hedgehog, beetles and rubbing boar have separate cues.

The cave puzzle pieces click against stone. In the log cabin the paint pots clink and the colouring page rustles.
