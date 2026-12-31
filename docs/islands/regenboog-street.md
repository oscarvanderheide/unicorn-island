# The fair's square: a street

How the square of the fair (`regenboog-fair-plan.md`) is laid out. Where the two differ, this page holds. Set's measure: x east, z south. Built in
`game/fair-street.js` (houses, gates, paving, lights), `game/fair-townhall.js` (`regenboog-townhall.md`), `game/fair-play.js` and `game/gumball.js` (crank, ball bath). The pictures and code in
`regenboog-street/` are the drafts it was built after, not a module to load. Tests: `ONLY=white|gay|play node cdp.mjs tests/t-fair-square.mjs`,
`ONLY=white|gay` `tests/t-fair-walk.mjs` for the gates and walls, `ONLY=look|taps` `tests/t-fair-gardengate.mjs` for the garden's gate, `tests/t-fair-gate.mjs` for the workshop's.

## The idea

A lively street of tall, leaning houses that ends at one big thing. She comes in by the doors at the south end and sees it all at once: shops left and right, lights
overhead, an open square, and the town hall with its clock above it. Everybody is busy with somebody else, not lined up facing the camera.

- **Wide:** ten steps from shop to shop. The middle, x -7..1 and z 16..24, stays open: that is where she walks and where the party is.
- **One floor:** the same paving from wall to wall and under the houses. No strip, edge or ring between the street and the shops.
- **The shops spill out:** from every shop a striped mat in its awning's colours, and a crate, a tub of flowers or a sign beside it.
- **Flat paper:** houses are boxes with a drawn front and leaning gables.

## Where everything stands

Houses: middle of the front, turn (radians, plus looks east), floors, roof. 2.7 wide; an upper floor is 1.45 high and a little wider than the one below.

| West side | East side |
| --- | --- |
| (-10.0, 24.1) 1.05, 2, gable | (4.0, 24.1) -1.05, 3, stepped |
| (-9.75, 21.2) 1.05, 3, mansard | (3.75, 21.2) -1.05, 2, gable |
| **garden gate** (-9.4, 17.2) 0.62 | **workshop gate** (3.4, 17.2) -0.62 |
| (-9.0, 13.6) 0.98, 3, stepped | (3.0, 13.6) -0.98, 3, mansard |
| (-8.75, 10.7) 0.9, 2, gable | (2.75, 10.7) -0.9, 2, stepped |
| (-7.5, 7.9) 0.55, 3, mansard | (1.5, 7.9) -0.55, 3, gable |

- **Gates.** Each is a house with an arch she walks through, west an alley to the bridge (x -13.5, z 17), east the long thin alley to the workshop (below). Garden gate: blue bars,
  and **the garden has grown out through it**: green and roses thick round the arch, lawn and the garden's path out onto the paving, and behind it a hedge instead of a wall. As it opens the hedge lights up, with
  lamps on a string and among the roses: green and light between pink and brown houses, that is how one notices it. No sign, no arrow. White like the rest till the colours come. Workshop gate: two green barn doors on a rail, a big footprint in paint on each; they slide apart, and light falls out of the alley behind them. **In the white street they are blank too, shut and open. Only the round pink handle of the left door keeps its colour: the one coloured thing there is, small, so that it has to be found.** Nobody and nothing points at it, and no paper hangs in it. They open when bridge and workshop open. The garden's alley: its north wall (z 15.7) 2.6 high, **its south one (z 18.5)
  at most 0.55**, or it hides her.
- **Town hall** (-3, 6.6), `SPOTS.hall`: `regenboog-townhall.md`. Nothing stands on the middle before it for good: this is the town square, without rides. The teacups
  are in the garden.
- **Gumball machine** (1.62, 10.3): a small one with a crank, against the wall beside the sweet shop on the east side. The gumball rolls to her over the open middle.
- **Ice cream house** (4.0, 24.1), the first on the right: a machine in its window where she makes an ice cream of her own (`regenboog-icecream.md`).
- **The two covers** (-4.4, 10.4) and (-1.6, 10.4), `COVERS`: left and right of the foot of the town hall's steps, as statues stand that are still to be unveiled; the way up between them stays free. Until the surprise.
  The fairy is not there at first; after her film a folding screen of white card stands before each cover (four leaves, 1.62 high, x -4.52 and -1.48, z 11.06), the way up between
  them free, and she stays before the left one, at (-3.95, 12.15), with her empty tube.
- **Parcels** (-3.1, 20.1), `SPOTS.parcels`: open paving until the surprise brings them down the street. The fairy waits for the roll at (-1.9, 18.4), in sight from the workshop's gate; after the hug she
  stands at (0.35, 18.5), in sight between the zebra and the man on stilts, on the way to neither gate, whistling.
- **Lanterns** (-7.3, 19.9), (2.35, 20.9), (-7.5, 14.9), (1.5, 14.9): one thin post each, a warm patch on the paving under it.
- **Overhead:** two strings from house to house, 6 to 6.3 high: lights at z 23.4, flags at z 21.4 (further north they hang across the clock, or before her as she stands on the steps). The one at z 23.4 is loose
  (`rope` in `fair-street.js`): the sloth hangs on it, it sags where he hangs, and its lamps go on and off.
- **The ball bath leaves the square:** see below.

| Before the party | Where | Busy with |
| --- | --- | --- |
| panda with the popcorn cart | (-5.9, 16.5), by the elephant | rolls to the giraffe and to the kangaroo (behind the elephant, not before her) now and then, and home again; waits when somebody stands in the way, and then goes round |
| sloth | on the nearest string of lights, z 23.4 | lights the lamps one by one, very slowly |
| mole | in the first-floor window of the balloon house, over the gate | lets a basket down to the cart, eats what comes up |
| elephant | (-3.9, 16.7), looks west | eats from the bucket |
| giraffe | (1.7, 14.3), against its shop | eats the popcorn the cart brings |
| hippo | (-6.3, 12.2) | practises her steps before the cake shop, on her toes to the east and back |
| woman on stilts | (-0.6, 17.2) | strolls round before the town hall and lifts her hat to the clock, which winks |
| kangaroo and joey | (-7.2, 22.3) | look at the elephant |
| zebra | (0.1, 21.9) | trots to the flower tub by the lantern, the only one without a colour, and comes up with a petal on its nose |

**By themselves, all day** (`fair-life.js`, `ONLY=wide|stelten|zebra|nijlpaard node cdp.mjs tests/t-fair-life.mjs`): the woman on stilts, the zebra and the hippo do what the table says, in turns, never more
than two at a time. It is never what a tap brings, only what leads up to it. They walk with drawn steps as long as the way they go, so that no foot slides, go round whoever stands in their way, and a tap halfway is
their own joke on the spot. The popcorn cart and the walk on stilts wait for each other, the parade waits till all are home. The elephant, the giraffe and the kangaroo have nothing of their own yet.

**The surprise**, from the dark to the parcels: `regenboog-surprise.md`.

**At the unwrapping** everybody stands close together in a half circle behind the parcels, open to the camera, all of them happy, the tall ones at the back with
a string of flags between them (`PARTY` in `fair-guests.js`). The girl on the left, the fairy on the right. The panda with the cart stands in the
middle at the back, and from the jungle come the lion and the parrot, who sits on his head (`fair-keepers.js` borrows both; after the hug the
parrot flies off and the lion trots out by the doors, and they are back at their own spots). Every parcel that opens: popcorn over everybody, and
the lion cheers, first with a mew, then with a roar. Confetti, streamers. A welcome, not a birthday: no candles, no numbers.

**The little parade** (`fair-parade.js`), by itself, every two minutes or so while she is on the street: a drum roll, everybody gets in line, the woman on stilts
in front and the popcorn cart at the end, and they march one and a half times round the open middle to a tune of their own, while the island's music is
soft. They bend round whoever stands in the way. If she walks along (beside one of them for two seconds, and a step further meanwhile: she is much faster than they are, so she walks and stands in turn), her sister and the unicorn hop on the beat and confetti falls on them. A tap on one of
them is a leap with confetti. Whoever is wrapped marches as a parcel. Not before the step `ribbon`, not in a film.

**Lent out:** `fair.parts.square.lend(true)` takes the six guests and the panda with the cart off the street (not drawn, nothing to tap, whatever they did is over, no parade or
popcorn round begins), `lend(false)` puts them back at their own places. Nothing asks for it now. Not saved; white paper or another step of the story ends it by
itself. Sloth, mole and lamps go on.

**White:** the same street as blank card: windows dark blue-grey, no lights, no wares, everybody frozen in the middle of what they do. Odd and
empty, not frightening. Behind the houses stand sheets of white card, cut like clouds and hills (`behind`), so that no green, sea or blossom of the garden shows over the roofs or
between them. They sink into the ground as the colour comes down the street.

## The ball bath, in the garden

At (-24.3, 21.4), about 2.3 across the balls from the middle, with a rim to climb over: much larger than it was (1.55), and lawn on every side for balls that roll out. South of
the wide way, west of the maypole, between station and jetty. White until the party like the rest. The alpaca at (-17.6, 22.6) can stay.

## Camera

`plein` (set's measure): `ax -3, az 16.5, fx 0.45, fz 0.55, lag 0.7, span 17, rise 0.25, ly 2.9, near -1, side 2.5, dof 0.4, range 5`. Lower and looking up a little more than
before, so that roofs and the clock are in the picture.

Zones: `plein` x -9.75..3.75, `tuin` west of it, `steeg-poort` and `steeg-werk` the alley to the workshop, `werkplaats` behind its wall, and the garden's alley its own: `steeg-tuin`, turned 0.42 (from the garden's side),
because from straight before it the front houses stand between. The border lies just behind the gates: before a shut one the picture stays the street's.

**Taps:** one in a gate, or on the house it stands in, takes her right through, either way; from the garden also one on the alley's high wall or on the backs of the houses.
From the garden's gate to the boat's parcel is four taps along the wide way, or one on the parcel as soon as it shows.

## Checked in the draft, at 750 × 313

- She is seen everywhere she needs to be: at the doors, in the middle, at all shops, in both gates and the garden's alley, on the town hall's steps. Hidden only for about a step in each gate's doorway.
- From the middle (-3, 20.6) both gates, the town hall, the crank, every guest and the shops are in the picture and clear of the buttons, except the front shop on the east
  side: the unicorn button covers its keeper. It is free again from the doors, and when she walks to it.
- The rails run along z 27 (over the wall) and z -0.6: all houses stand between z 7 and 25.5, so nothing touches them.
- In the game: both gates walked there and back, no way through houses and walls, Passing through a gate she is out of
  sight for about a second.
- Not checked: the ride's view of the roofs, a real phone.

## To make

- Somebody behind the counters: not there yet.

- (Made.) The drafts' house sides are bare. From the doors and from the garden they are seen: give them windows, and let the wall close the gaps between houses.
- (Made.) The backs of the west houses are the garden's view east: a row of coloured backs with a few lit windows. From the workshop the backs of the east houses stay bare card with
  struts.
- What she can touch: every shop and guest answers in its own way; a tap on a shop makes the keeper do something with their wares.

## The workshop as a paper barn

`fair-barn.js` (floor, walls, what stands along them, lamp) and `fair-snapper.js` (the giant roll). A place of its own: dark walls, warm lamplight, everything about paper and
paint. The draft it was made from: `Wb` in `draft-scenes.js`. What she plays with: buckets of paint, sheet, snapper, pogo stick with five shapes, glitter (`fair-workshop.js`).

- **The alley** (`LANE` in `fair.js`, `alley()` in `fair-barn.js`): from behind the gate up between the backs of the houses and the workshop's long wall, 1.4 wide and eleven steps
  long, to a little door at its far end. Thin and long on purpose: a short wide strip there was only leftover ground. **The picture stands close behind her, low and with a wide lens**
  (`steeg-werk`), so that one walks into it with her. On the way back she comes towards us, from the same side. A string of lamps along the houses, lit windows, painted footprints to the door, and nothing else. The
  gaps between the houses are closed by walls high enough that one never sees the square over them: look at that on a wide phone and in a tall window whenever something changes here.
  Behind the little door, under the open sky, she turns the corner to the workshop's own doorway: both look at us, so left and right stay what they were.
- **She is never out of sight on the way, not for a second.** That is why the workshop's wall along the far half of the alley is only waist-high, the little door has no wall right of it, and the doorway is
  an arch by itself: the picture looks over and through them the whole way, and glides over the low wall. **At the gate** the picture first comes round behind her over the open square and looks in through
  the arch (`plein-poort`), and once she is through it cuts to the alley, as at every door. Nothing high may come between z 7 and 14 there, and nothing hangs across.
- **Taps there:** one in the gate takes her all the way in, one on the workshop's door (or on the wall along the alley) all the way out. In the alley itself the door at its end leads in, the ground towards us
  leads out, and what lies between is ground to walk on.
- **Walls**, dark green boards with brown posts, no roof (`LINES.barn`): back 5.6 high at z 8.6, from x 9.4 to 22.4; in its left corner the doorway, turned a little towards us; west side waist-high along the
  alley as far as z 14.2, 4.6 high from there to the front; east side from the back to z 17.6, a step inside the rails. Nobody can walk behind them or under the hanging paper. She stops 0.45
  inside the side walls: nearer she stands in the card, half hidden.
- **The door** (`BARNDOOR` in `fair.js`) is the one way in and out: a wide arch, always open, with the two footprints of the street's gate on its beam.
- **The big roll** comes at that door broadside, as it rolls: 4 long, and the doorway is 2 wide. That is how one sees at once that it does not fit. **The potion**: its button at the top left blinks softly;
  a tap on it (or on the bottle over the roll) is a drop, and the roll takes a second and a half to shrink a size. Nothing else starts it, and it does not start by itself.
- **The giant roll** hangs on the back wall, (16.3, 3.55, 9.85), 6 wide, over the sheet (`SPOTS.sheet`). The paper comes down from it into the snapper's mouth and out as her sheet: she sees where paper comes from.
- **Left of it** the paint: eight buckets, four on the fairy's bench (`SPOTS.bench`) and four on the shelf over it, low enough to be in a phone's picture from anywhere on the sheet. On the shelf above
  those the fairy's three badly wrapped parcels.
- **A tap on a bucket:** it comes down off its shelf, tips over above the one big puddle between the shelves and the sheet (`fair-puddles.js`), the new colour runs out over the old one, and it flies back full.
  Then she walks, runs or hops through the puddle, and that is the colour of her prints. She may tap from anywhere, also from the saddle, and if she stands in the puddle her shoes have it at once.
  **Nothing mixes:** mixing by walking from puddle to puddle was too hard and too much work. Eight ready colours, one tap each, one puddle, always with paint in it (yellow to begin with).
  Every few seconds one of the buckets hops: there is something to be had from them. The pogo stick splashes blots round about, and from then on stamps in that colour.
- **The shapes** (`fair-stamps.js`): five blocks in a bow along the front of the sheet: heart, fish, flower, star, moon. The one the pogo stick lands on is what it stamps from then
  on. A tap on one while nobody rides: it goes there by itself, and home again. **Buckets give the colour, blocks the shape: both are things that stand there, never a menu.**
  They must be in the picture wherever she is on the sheet, and on no way from the puddle to the sheet.
- **The pogo stick prints one colour at a time**, and wears it on its foot (folded card, `fair-pogo.js`: a plank she stands on, a spring that gives, a bar that turns to her hand): orange to begin with, and after the puddle that colour. Nothing else changes it. When she steps off, it hops back to its
  own place.
- **The pogo stick shows it all once by itself**, a little after she has come in: the blue bucket pours, and it hops through the puddle, over the paper, onto the heart, and hearts on the paper.
- **The glitter** (`fair-glitter.js`): a finger takes the jar along, and where it is let go it pours out a heap; a tap on it, and she carries it over the sheet and shakes out a heap before her feet. What falls, falls straight down out of its mouth, and it stays tipped until it is empty. Walking,
  running or hopping through a heap makes it fly up and spread, as the leaves in the forest and the hay in the meadow (`leafpile.js`, the same thing). On the boards it can be
  kicked again; on the paper it sticks, and is rolled up with it. Five heaps at most, then the oldest goes; it is drawn into the paper only when nothing falls any more (phones).
- **Only the red cushion on the snapper's nose cuts** (`fair-snapper.js`): cutting ends her painting, so it must be meant. A finger has some room round it, up and to the left over
  the floor, never over the paper. A tap on the rest of him or on the paper in his mouth tickles him: eye shut, a giggle, some snippets, nothing cut.
- **Between the puddle and the snapper's red cushion** two steps of bare floor: a finger for the one must not hit the other.
- **No paper lies ready.** The floor is bare, only a tube hangs on the back wall, the snapper's mouth is empty: she chooses first (`fair.chosen()`). **Right of him**, close by his
  head and well before the back wall, a rack with six big rolls (`PAPERS` in `fair.js`: pink, mint, night blue, lilac, brown, sea green; no white, for with little on it nobody
  sees that it is hers). As long as she has none they peep out one after the other, each with the end of its paper out. Nobody points at them. Till then the picture stands a step
  back, so that the rack is in it from the door on.
- **A tap on a roll:** it flies up onto the tube and grows as wide as the sheet, the paper comes down into the snapper's mouth and out over the floor, over whatever was dropped
  there. Its place in the rack is empty as long as her sheet is of it. **Another one later:** the new colour runs down over the sheet, her prints stay. The colour goes along with
  the paper: rolled up, small after the potion, round her sister, the unicorn and everybody she wraps. Once it is rolled up it can no longer change. After the story she takes a
  roll again for every sheet. The big scissors hang on the wall behind.
- **The small roll** is really small: 0.7 long, 0.12 thick, the same in the fairy's arms. She carries it out through the door herself; no film takes her there. `fair.parts.holdsRoll()`
  says whether she has it.
  - Every roll must be free to tap from anywhere at that end of the sheet: not behind the snapper's head, not under the picture's buttons. That is why the rack stands forward.
  - Every bucket's colour must show on every paper: no paper as bright as a bucket.
- **Floor:** long boards that run away from us, to z 21.7, with old splashes of paint. Long paper tubes lie along the open front and the east side: there it stops. Further to us
  the island's outer wall would hide her. No higher than 0.0175, or it covers her prints.
- **Light:** one big yellow lamp over the sheet. Its light on the floor gets stronger as evening falls. It and its beam throw no shadow: that would lie right across the paper.
- **From the white street** the barn is blank card too (walls, floor, no roll, no snapper): in its own colours it would stand over the roofs. The alley is white too. The colours come
  all at once, with a chime and some confetti, as she steps through the little door at the alley's end, and go again as she steps out of it.
- **Camera** `werkplaats` (`fair-workshop.js`): `ax 15.1, az 14.5, fx 0.35, fz 0.3, span 14, rise 0.42, ly 0.6, near 3, side 4.6` (the last two: at the front and the sides it goes along with her): the back wall in the picture as she comes in, the puddle on
  the left and the near end of the sheet; the rest of the sheet as she walks on.

## From one place to the next

Each place has its own floor, light and edge, and she goes from one to the next through something she can see from afar.

| From, to | What she goes through | What changes |
| --- | --- | --- |
| jungle, street | the big doors | earth to paving, green dusk to lamplight; the tower at the end of the street is the first thing she sees |
| street, workshop | coloured barn doors, a long thin alley, a little door at its end | the wide square to a narrow way between high walls, and then a big lamplit barn |
| street, garden | gate with flowers, short alley, bridge over the canal | paving to grass, noise and lamps to water, reeds and quiet |

- The gates are the brightest spots in their rows of houses, so that they can be told from shop doors at a glance.
- From each place at most one thing of another is seen on purpose: the tower's ball over the roofs, the big wheel over the roofs from the street.
- **The garden** gets only a light touch: paper lanterns floating on pond and canal, reeds along the canal, a few fireflies (`Gd`).

## The outfit shop

The first house on the left (`fairshop.js`; `HOUSES[0]` only keeps its place in the list) is dressed up for the party itself: a striped party hat for a roof, a ruff of round flaps, a bow tie, gold buttons, a yellow door.
It is blank card with the rest of the street and gets its colour with its row. While it is white it is shut: a tap knocks and somebody laughs. After that the door opens when she comes near. The sloth's string of lights is tied to the hat's tip.

- **Inside** (`set-feestwinkel.js`): the rail, a mirror with lamps round it, and the ostrich (`ostrich.js`). A tap on the box of bow ties: he dives in with his whole neck and comes up with one more on. When there is
  no neck left the ties turn into butterflies, flutter through the room, and three of them come back to him.
- **For sale** (`fair-suits.js`): a cake to wear as a hat, a dress of the girls' own wrapping paper, a lion onesie. No clown, no cake dress, no popcorn suit, also not in the window.
- **The paper dress** shows the sheet they printed in the workshop, its colour and its prints (`ownPaper.hers`, from the save). A new print is on the dress, in the window and in the sheet a moment later. Without a sheet it has plain stars.
- The lion she makes in the jungle, of petals and grass (`lion-suit.js`), is another one: the onesie is soft, with round locks and ears.
- Test: `ROOD=0 SHOP=fair ONLY=white|out|in|paper node cdp.mjs tests/shops/shop.mjs`.
