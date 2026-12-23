# The other islands: something of their own for everyone

After the village (`docs/islands/dorp-characters-plan.md`: its "Rules for all of them" count here too, and what was learned is
under its Built notes). Oscar, 2026-12-23, after the village: "what about other islands". The ideas are Claude's; he has the
same list in a document and may strike things out, so look at the thread's latest word before starting an island. One island at
a time, shipped each time. What does not come out nicely stays out, with a line here. **(U)**: also a version without a unicorn.

## 1. Beach (strand)

- **Jetty gull** (`meeuw-steiger`, steiger.js), who steals the fisherwoman's fish. Tapped after a theft: it looks the other way, all
  innocence, a fish tail sticking out of its beak. Tapped again it slurps the tail in. Tapped before a theft: it sidles along
  the rail towards her bucket, looks at you, sidles back.
- **Lifeguard** (`badmeester`, beach2.js). Tap: she turns her binoculars on you, right below her: two enormous eyes in the
  lenses. Next tap: she blows her whistle and everyone in the lagoon puts up a hand, one after the other: ring child, grandpa,
  and last the snorkeller, only a hand above the water.
- **Bay gull** (`meeuw`, critters2.js) and the whistle. After she has whistled, a tap on the gull: it flies by, takes the whistle to
  its post, and every tap on it blows it. The swimmers' hands go up, she looks at her empty cord. A tap on her: it brings it back.
- **Sunbather** (`zonnebader`). Tap: she turns over, and where her book lay there is a pale book shape on her pink front. She puts it back
  exactly there. Second: stand between her and the sea and she shuffles, towel and all, out of your shade.
- **Ring child** (`zwemkind`, lagoon.js). Tries to dive, but the ring holds: legs in the air, kicking, and back up with a plop. When
  the girl swims beside her, a tap and she holds on and is towed along until she lets go.
- **Turtle** (`schildpad`; the village has its own). A small crab climbs on its back and rides, claw up like a captain. If the turtle
  tucks in, the crab knocks on the shell until it comes out. Not the companion crab: one of its own.
- **Ice cream man**: asked again while she still holds one, he puts another scoop on top, up to five, wobbling more each time. The
  top one falls and lands on the unicorn's horn (U; without: on his own nose).
- Leave: crab fisher, fisherwoman, grandpa, snorkeller, seals, crab, dancers, guitarist, Ko, the father and his toddler, small crabs, sandpipers.

**Built** (2026-12-23), all seven. What differs from the ideas above, or is good to know:

- Jetty gull: there was no rail and no bucket, so its post is one of the row further along, and a yellow pail with a fish tail
  in it stands by the fisherwoman (a tap: the tail ducks and splashes). Tests: `t-strand-gull.mjs`.
- The gull with the whistle sits on the green parasol beside the lifeguard, not on its own post: there the bay is in the picture.
  Who has the whistle is never saved; she gets it back when the girl goes far off. The swimmers swim closer together (the
  ring child in the middle, the pup in the west), so that all hands are in one shot. `t-strand-whistle.mjs`.
- The sunbather sits up instead of turning over, so that her front is seen. She shuffles only by day, inside a lane of 2 m, and
  goes back when the girl has left. `t-strand-sun.mjs`.
- The ring child lets go when the girl leaves the water, sits on a toy or is far; the ring bobs out of the unicorn's way.
  `t-strand-kid.mjs`.
- The turtle's crab digs itself in when somebody takes the turtle or sits on it. The turtle's second spot moved off the companion
  crab's; it steps round the girl on the camera's side. `t-strand-turtle.mjs`.
- Ice cream: from the second time she asks; the fifth scoop falls by itself after two seconds. A second one while there is still one on
  the horn lands on his nose. The candy floss lady shares `vendor()` and is unchanged. `t-strand-ice.mjs`.
- `S.lens({ anchor: true })` (paper.js) is for a close look from a shot that follows her: without it the picture first swings the wrong way.
- Edges (leaving, worn things, the guitarist, no unicorn yet): `t-strand-edges.mjs`.

## 2. Candy island (regenboog)

- **Alpaca 1**: every tap a new hairdo from its own fluff: a quiff, a mohawk, all of it over its eyes; it shakes, back to normal.
- **Alpaca 2**: chews, and blows a gum bubble, bigger with each tap, until its feet leave the ground; pop, and it sits down, gum on its nose.
- **Marshmallow sheep 1**: goes flat as a pancake under your finger and springs up taller than it was, wobbling.
- **Marshmallow sheep 2**: sticky. It sticks to the first sheep and they trot on as one long sheep with eight legs until they plop apart.
- **Maypole child 1** runs the wrong way round: the ribbons knot into a huge bow at the pole; everybody turns back and it undoes itself.
- **Maypole child 2** has very full cheeks: tries to say hello and cannot; a gumball rolls out, and another.
- **Flamingo 1** changes legs, changes back, then lifts both at once: splash.
- **Flamingo 2** ties its neck in a loose loop to look at you upside down, and has to think how it goes back.
- **Snail 1** shuts a tiny door in its lollipop house, and a light goes on inside; knock and the light goes out.
- **Snail 2** draws with its sugar trail: a heart, slowly, while you watch.
- **Floss man**: a tap while she already has floss: it sticks to his lip as a splendid moustache, and he twirls it.
- Leave: monkey, parrot, rabbit, birds, bears.

**Built** (2026-12-23), all eleven. Most of it is in `game/candy-jokes.js`; a wanderer or a snail takes one as its `joke`. While one
plays. (Until 2026-12-23 `closer()` brought the camera nearer; Oscar: no zoom. It is gone, and the lambs, the snails and the
gumballs are bigger instead.) What differs from the ideas above, or is good to know:

- Alpaca 1 keeps its hairdo on while it trots after her, about eight seconds after the last tap. A sugar errand waits for the
  joke and goes on after it; the sack goes up with the bubble. No new errand starts while an alpaca is busy with a joke.
- Alpaca 2: the third tap lifts it; it comes down by itself after four seconds, or at a tap. The gum lands over its whole face and
  it licks it off (gum on the nose was too close to the beach's scoop on the ice cream man's nose).
- Marshmallow sheep 2 calls and the first one comes to it, so it happens where she is. When the first cannot come (carried, over
  10 m away, blocked, no room to trot) its own front foot sticks to the ground. Its grazing spots moved a step from the edge.
- Maypole: they start from wherever they are in their round. When she or the unicorn stands in their way they only cheer. The
  dance waits until the knot is undone.
- Flamingos: they stand in jelly, so the splash is a wave in it (`candysteps.js` `fall`). The second one does the legs along with the
  first but keeps one down; after the neck both flap their wings.
- Snails: the west bend's has the house, the bay's draws, a heart and the next time a flower. No free ground: it hides, as before.
- Floss seller: the vendor's `again` hook, as for the ice cream.
- The alpacas and lambs walk round her and the unicorn on their rounds (`inFront` in candy.js). When she stands right in the
  sugar lane they still pass through after four seconds, or the sugar would never arrive.
- Tests: `t-snoep-look.mjs` (films each), `t-snoep-edges.mjs` (broken off halfway), `t-snoep-wear.mjs` (a boot on in every drawing),
  `t-snoep-rest.mjs` (no unicorn, a rider on the back, the bay's clouds).

## 3. Snow (sneeuw)

- **Reindeer 1**: its nose is a lamp. A tap turns it on; tapped again it blinks; it lights up the snow round it in the evening.
- **Reindeer 2**: its antlers are tangled in a string of fairy lights; every tap lights the next colour, each with a note.
- **Reindeer 3** goes onto the ice, proud: four legs slide four ways; it gets up very carefully.
- **Penguin 1** slides on its belly into the others: they go over like skittles and stand up again in a row.
- **Penguin 2** brings her a pebble, its prettiest, and waits. Take it and it stands taller. The next one is a bigger pebble.
- **Penguin 3** walks right behind her in her step, and stops when she stops, looking at the sky.
- **Mother and chick**: the chick climbs on her feet and is walked along on them; tapped, it tries the same with the girl's feet.
- Leave: Santa.

**Built** (2026-12-23), all seven, in `game/snow-jokes.js`. The reindeer are wanderers and take one as their `joke`; the penguins keep
their own ways in `snow.js` and are left alone while they have a `joke`. What differs from the ideas above, or is good to know:

- The lamp nose is Santa's lost red nose. Before she has found it the reindeer pushes and pushes and only a spark comes; from then
  on it always wears the red one and a tap turns it on, by day too, for about twelve seconds.
- The fairy lights: six, on a scale that sounds well in any order; all six on they play a tune, then go out one by one. They sit on
  the head through walking and turning, and burn in the sleigh's flight.
- The four sliding legs happen on a frozen puddle under a leaking trough in Santa's yard (new), not on the pond: that is far off and the
  penguins'. A tap while it lies there spins it once more. When she stands on the puddle, or it cannot get there: the old hop.
- While we look closely at one reindeer or penguin, the others stand still, and whoever is in front steps aside.
- Skittles: only penguins near and free join in, the mother and chick too; nobody is put down, everybody waddles to its place. The lane is
  looked for where she and the unicorn do not stand in it or in front of it.
- The pebble: three sizes, the last rolled along. She holds it like anything else in her hands; a tap on it or on her puts it down, a
  tap on a penguin gives it. With her hands full it stays where it lies.
- The one in her step walks behind the unicorn when that is with her. Caught twice, further than 13 m from the camp, on a ride or after
  50 seconds it goes home by itself.
- A tap on a penguin that is just sliding is kept: it does its own thing as soon as it is up. A snowball at the lamp nose makes it blink.
- During Santa's search all penguins only flap, as before: the chick has the nose.
- Snowballs, ducking, the pond slide, picking up: as they were. The mother used to stand still in the igloo's doorway (just inside its wall);
  she walks out now, and idle penguins no longer stop in front of each other.
- Tests: `t-sneeuw-look.mjs` (films each), `t-sneeuw-break.mjs` (broken off halfway, the pebble, the present, the sleigh in mid-joke, riding, no unicorn).

## 4. Castle (kasteel, kasteelzaal)

- **Mill mouse**: falls into the flour sack and comes out white, only two eyes; it frightens itself in the mill's window.
- **Moat swan 1** lifts its wings as sails and the wind takes it round the moat, faster than it meant.
- **Moat swan 2** draws itself up to sing, very graciously, and out comes a horn like a ferry's. The trumpeter answers.
- **Rose keeper** clips a bush into a shape with every tap: a ball, a heart, a unicorn; one snip too many and there is one leaf left. It grows back.
- **Window animals**: the chick pops out like a cuckoo from a clock; the owl appears in a nightcap and draws the curtain; the squirrel
  drops a nut that goes ding below.
- **18 feast guests**: people and animals she knows from the islands. Each does a small piece of its own joke at the feast, as far as
  its drawings allow (the dog howls to the accordion, the alpaca's bubble). A guest without one asks her for a dance: one turn, hand in hand.
- **Cygnets**, once home: tapped, the one who strays leaves the row and comes back proudly with something: a petal, a feather, a paper crown.
- Leave: dragon, king, knight, jester, lady, peacock, swans, the stable, toymaker, trumpeter, rabbit.

**Built** (2026-12-23), all seven, mostly in `game/castle-jokes.js` (drawings in `castlecards.js`). What differs from the ideas above, or is
good to know:

- Rose keeper: the bush is his own, in a pot beside him, no part of the hedge. The fourth tap is the snip too many; he waters it and
  it is whole again.
- Moat swan 1 does not go round the moat (the drawbridge and its chains are in the way): it sails along its own stretch and brakes
  with its feet. Both keep to their side of the bridge, and the bridge may come down in the middle of a joke.
- Window animals: a bell hangs by the castle door (new), so that the nut has something to ring; it lands by the wall, never on her.
  The camera does not go closer: the gate posts would stand before the windows.
- Mill mouse: a flour sack on a trestle and a little shelf under the mill's round window (both new). It touches neither wheel, brake
  nor water; the puzzle's test (`t-paper-kasteel-molen.mjs`) gives the same lines as before.
- Cygnets: the crown first. It shows its find before its parent's beak, never on the reeds' side. Cygnets she had brought home were lost
  again after a reload (the lake was made before the save was read): mended.
- Feast: eleven guests do a piece of their joke, and only the boy asks for a dance (`dance` in `feastGuests`): one couple has room on that
  floor, and only he has drawings with his hands held out. Baker, shopkeeper, painter, witch and lamb say hello as before; so does the
  ice cream man, whose scoop on the nose nobody could see behind the harp. No jokes during the music box's dance, a film or the king's
  acts; when one of those starts, a joke is over and everybody is back in place.
- Tests: `t-kasteel-look.mjs` (films), `t-kasteel-feest.mjs`, `t-kasteel-break.mjs`.

## 5. Meadow (wei)

- **Farmer** (`boer`): the enormous turnip. He pulls, it does not move; she helps; her sister helps; the unicorn helps (U; without: the
  goat pulls): pop, and all sit on the ground with a turnip as big as the barrow.
- **Cow**: licks her, and her hair (or hat) stands straight up for a while.
- **Calf** practises: a squeak, a bit of a moo, then one so big that it falls on its bottom.
- **Piglet 1** gets stuck under the fence, its behind wiggling; pull the tail: pop. **Piglet 2**'s tail pulls straight and springs back
  into a curl, boing, and it goes round once with it.
- **Hen 1** sits, strains, and looks astonished at the egg under her. **Hen 2** takes a dust bath and comes out as a round ball of fluff.
- **Goat** eats what it should not: the farmer's hat, a tin can; after that every step goes clank until it spits it out.
- **Farm peacock**: its fan makes so much wind that the hens roll over; they come back for more.
- **Sheep 2**: its wool grows back in a poodle's cut, and it is very pleased with it. **Corn rabbit**: the third time it breaks its corn cob in
  two and holds out the bigger half.
- Leave: football boys (rebuilt 2026-12-22), lamb, otter, baker, painter, flute player, gardener, scarecrow, chicks, giant.

**Built** (2026-12-23), in `game/farm-jokes.js` (drawings in `farmcards.js`). Oscar, the same day, about the village's cat: rather what the
animal really does, a step further with the next tap, than a prank with a prop; and no camera that zooms when she comes close. So:

- None starts by itself, and none moves the camera (the two hens are drawn bigger for it: their corner is far
  off).
- Changed for it: piglet 1 rolls in its own mud (not stuck under the fence); hen 1 lays in a nest by the hen house; the goat climbs its rock
  face (no hat, no tin can); the peacock turns round and shows its behind (no hens blown over); the corn rabbit leaps for joy (a cob it
  gnawed was drawn and taken out: nobody could see it between the stalks). The sheep's poodle cut stays out: the alpaca does hairdos.
- Cow: `wear.lik` in `kids.js`, for both sisters, every hat and outfit; flat again after 22 s. While she is milked or the bottle is out she does not
  lick. The calf startles itself instead of falling on its bottom.
- Turnip: at the south end of the turnip rows in the farm's field, `TURNIP_AT` in `fieldfolk.js` (from the corn's edge to the farm on
  2026-12-23, Oscar: "it should be more on the farm area itself. like he's working the field"; the same day into one field with the
  strawberries, west of the kitchen garden). It stops by itself when she walks off, after 12 s without a tap, or
  when a film starts. Out of the ground it lies there until she has been far away for a while; a new one takes two and a half minutes to grow
  (his answer meanwhile is a wave). Without a unicorn the last one to pull is a field mouse from between the rows: the goat lives on the mountain.
- **Corn propper** (`steuner`, `cornprop.js`, 2026-12-23), Claude's answer to Oscar's "doing something completely useless but funny" at the
  start of the corn: see his row in `characters.md`. Test: `t-wei-cornfolk.mjs`.
- Tests: `t-wei-grap.mjs` (strips of pictures), `t-wei-break.mjs` (broken off halfway, `NOUNI=1`).
- The same day the characters of beach, candy island, snow, castle and village were checked for close looks that start without a tap. Two did:
  the sunbather's shuffle (it starts because she stands in the sun) and the alpaca shaking its hairdo loose. Both are gone. What still moves the
  picture by itself is about places, not characters (stairs, paths, looking up at a mountain), plus the strawberry bed and the giant awake.

## 6. Forest (bos)

- **Deer**: birds land on its antlers, one per tap, until it is as full as a tree and dares not move; then it breathes out and they fly.
- **Squirrel 1** forgot where its acorn is: digs up a sock, a stone, a spoon, and finds it in its own cheek.
- **Squirrel 2** stuffs one acorn in its cheeks per tap until its head does not fit through its hole.
- **Treehouse squirrel** juggles acorns, one more per tap, until they all come down on its head.
- **Boar** rubs its behind against a tree: the whole tree shakes and the piglets vanish under leaves; two snouts come out.
- Leave: hedgehog, owls, witch, harpist, woodpecker, travelling squirrel.

**Built** (2026-12-23), in `game/forest-jokes.js`. After Oscar's word about the village's cat: what the animal really does, a step further
a tap, no prank with a prop, and the camera never moves. So all five differ from the list:

- Deer: no birds on its antlers (it is a fawn): it leaps over fern, hazel and trunk on its glade's back rim. Away from the glade it bounds on the spot.
- Squirrel 1: no sock or spoon: nothing, a leaf, the acorn. Squirrel 2: it is not stuck: it empties its cheeks into its hole. Both pick a digging
  spot with nobody in front (`clearSpot`). Their old forage is the fourth tap. The travelling squirrel's hop became a leap.
- Treehouse squirrel: no juggling. The lookout has no branches, so it goes chair, bough, zipline grip, home.
- Boar: a golden tree of its own to rub on (new); running a circle is gone.
- Picnic, harp, tower of animals and films go first: a joke whose animal is asked away ends there (`take`).
- **Ladybirds and caterpillars** (2026-12-23, `bosbugs.js`). Oscar: "they should all do something unique. that way it feels fun to find a new
  one". Still ten, now one in each clearing (beech and bluebells had two, cabin and boars none), each doing what such a bug really does,
  at the size they always had (drawn larger at first; Oscar: "i never asked you to make them bigger"). The first one, on the landing glade,
  only hops and flies off, as before: his wish. They stood by plants of their own at first: "dont make them stick to plants. i like them walkin
  around a bit". So each creeps about, one tap is one trick where it stands, and what it needs for it is gone afterwards. Rows in `characters.md`. Tests: `t-bos-bugs.mjs` (films each tap), `t-bos-bugsheet.mjs` (every drawing).
- Tests: `t-bos-grap.mjs`, `t-bos-sheet.mjs` (pictures), `t-bos-break.mjs` (broken off, `NOUNI=1`), `t-bos-treehouse.mjs`.

## 7. The rest

- **Walrus** (diepzee) drums on his belly; the fish bounce to it.
- **Scan operator** (mri) waves, and on her screen her hand waves back in bones.
- Leave the traffic islands: Oscar wants no effects there.

**Built** (2026-12-23): the walrus in `set-duikboot.js` (one fish more a tap, up to three; his cap no longer tips at a tap); the operator in `set-mri.js`
(`scanHand` in `scan.js`; also a thumb and a dog; not while somebody is scanned). Tests: `t-walrus-drum.mjs`, `t-mri-hand.mjs`.

**Second round without the camera** (2026-12-23): the ring child, grandpa and the snorkel boy swim where they show from the lifeguard's
chair; the moat's singing swan sits in the middle of the water, its head free above the chain; the carousel no longer pulls the camera closer
when she comes near (nothing in story or quest needed it).

## 8. The last ones that only hopped

**Built** (2026-12-23; the ideas are Claude's, on Oscar's word that an animal does what it really does, a step further a tap, without
the camera). Test with pictures: `t-paper-lasthop.mjs` (`ONLY=mama,kuiken,schildpad,veulen`).

- **Mother unicorn** at the feast (`mamacare.js`, her poses in `figures.js` GROWN_POSES): strokes her baby's mane with her nose; the next tap
  she takes it under her wing, the next it hops out. Without the baby near, or with the girl on it, she bows her head. The dance ends it.
- **Corn chicks** (`farmbits.js`, `brood`): in under the hen, three heads out, never one chick by itself.
- **Sea turtle** (`voyage.js`, `stepTurtle`): dives, bubbles show her way, comes up beside the boat and swims along, longer each tap. From
  the boat a tap never reached her (it steered): `ferry.friends` lists who may be tapped out there, her and the whale while it is up.
- **Tame foal** (`stallen.js`, `rear`): up on its hind legs, higher each of three taps; the old horse answers.
- Left: the six feast guests that only hop.

## 9. The painter's portrait

**Built** (2026-12-23; Claude's idea, Oscar liked it and pointed at the painter who was there already). `painter` in `folk.js`, the
portraits in `portrait.js`: a big canvas on the easel (1.14 high, or it cannot be read from the ordinary camera), painted in the
colours, hair, look and clothes of the girl who plays (`dollLook`, `drawKid`). Her own three pictures stay, after the portrait.
Test with pictures: `t-paper-portrait.mjs` (`WHO=fenna WEAR=kroon,jurkstip`).

**After Oscar played it** (2026-12-23): "The canvas grows in size for the parts where she's drawing me. That looks very strange."
Now one canvas, always there and always as big; the painter's own pictures are on it too. Measuring, the painter holds the brush upright
instead of a thumb (it looked like another finger). Oscar doubts the spot ("It doesn't really feel like she belongs here"): asked
where to, not moved. The otter ("the beaver ... He's just waving at us") slides down the mountain's water slide into its tarn.
