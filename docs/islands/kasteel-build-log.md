# The Sleeping Castle · build log

Built in the night of 2026-12-21 to 22 from [kasteel-plan.md](kasteel-plan.md). What is real, what still stands open as a stand-in, what was not checked, and the choices made on the way.

## What the plan asks and is not there

- Dressing up in the knight's armour (hall); pouring coins between containers, drawers, digging under the gold (treasury).
- What she builds in the impossible staircase is gone after a reload (the key she earned is not).
- A controller cannot play the puzzles in the hall and the tower.
- No canopy of rose arches over the whole maze: one arch over each planter (it hid her).
- The lantern for the scared cygnet is towed, not pushed; the boat stops at the tunnel's mouth.

## Land (game/castleland.js, game/lands.js `KK`, `kasteelLand`)

- Terraces: valley 0, gardens 0.5, maze 1.1, court and wings and inner court 3.1. World = set + (159.75, -0.57) (22 further east since 2026-12-22, `CASTLE_SEA` in `lands.js`: its west range had grown into the meadow's mountains).
- Marks in the save: `kk-bal`, `kk-boog`, `kk-hof`, `kk-oost`, `kk-west`, `kk-brug`; `castleStage` reads them. Whoever had been inside the old castle counts as over the bridge. A new dream forgets them.
- Landing: `mayLand` per stage; a save that stands on closed ground opens at the landing.
- Mist: real mist, the one thing in the game that is not cut from paper (`mist.js`, a sum in the picture's last pass; no meshes, about 70 KB of maps). It covers the whole island, its mountains and a little of the sea; only the spot where she lands and the castle's towers stand free. The same cloud is seen from the sea, the air, the meadow's mountain and the valley. `mistTop` in `castleland.js` says how high it lies where. It has four parts (gardens, maze, court with both wings, castle's bank), and each sinks into the ground when its part opens. The mill's valley clears on foot when she walks up to the dragon (`kk-dal`), and from the air it is covered again until the arch is open; until then she can land on the clear spot only. After that the mist stands round the valley behind the wall and the rocks; the gardens clear at her first steps past the gate, the maze when its roses open, and only the court and the castle stay in it, until her last steps up the maze's stairs lift it. It never lies between her and the eye. While the cliff stands for the rowing boat it keeps behind it. In the evening it is dim and bluish, so that it is no white wall behind the fair.

![the island as it is now, from above](kasteel-map-sleeping.jpg)

## Choices

- The mill lies upstream of the landing, past the plank bridge; the landing's picture already shows the dragon and the tub with his ball.
- The lake lies half a step above the valley, so its outflow can fall to the mill's stream.
- The castle is 1.45 times as big as it was.

## Real

- 1 · The dragon and the mill (game/drakenmolen.js, its water game/paperwater.js): the bucket wheel, the trough, the glass tub with its hole and cork, the ball that floats up; the paper boat, leaves, smoke rings, the mouse behind the falls. Hints: after 40 s the ball glints, after 80 s the wheel rocks and the cork swings. Nothing more.

## The swan gardens (beat 2): built

Real (`game/zwanenmeer.js`, test `t-paper-kasteel-meer.mjs`, parts look, sail, droom, blad, lamp):
- the swan boat: a tap and she steps in; stick, arrows, tap or a held finger steer it. It turns its bow first, glides on,
  bumps softly. A tap on land brings it to the closest jetty (north bank, picnic island) and lets her out.
- by the moon bridge the camera comes round to the side and the wooden neck bows, so she is seen going through under it.
- three lost cygnets, in any order, never needed for the way on: the dreamer (rings break its mirror), the castaway (push the
  leaf to any bank), the scared one (the lantern's line hooks on the swan's tail when bumped; near the tunnel it slips off
  and floats in). They follow the boat; near the two swans they are home; three home and the parents make their heart.

My choices: the lantern is towed instead of pushed (pushing something round with a boat was fiddly). The boat cannot go into the
tunnel itself: it stops at the mouth. The plan's words are "bring a floating lantern in": the lantern goes in, she stays out.
A tap on the big swans shows what they miss (three little ones in a thought).

## The living rose maze (beat 3): built

Real (`game/rozendoolhof.js`, test `t-paper-kasteel-doolhof.mjs`, parts rules, reach, look, walk, hand):
- three round planters with a hedge from corner to corner, each turned by a wooden handle with a rose of the same colour. The red
  handle stands at the fork beside its planter; the white one is in the secret garden, far from its own; the yellow one by the
  stone unicorn. The picture goes to the planter while it turns, and back to her.
- shortest way: five quarters (red, white, yellow, white, yellow). A program found the layout and tries all six arrangements
  she can come to: every one has a way out and a handle in reach. `reach` checks the same over the real ground.
- the peacock on the checkered lawn, the gardener asleep in the wheelbarrow (the second tap wakes them), the stone unicorn, a
  rabbit with two tiny doors, the bed of white roses with lights at night.
- the ramps' little gates could be walked round (a gap beside them): closed; they open once she has been up the stairs. A game
  that has been up there starts with the straight way open.

My choices: she turns a handle by walking round it, not by standing on the turning planter. If a hedge closes between her and
the unicorn, it flutters over. No canopy of rose arches over the whole maze (it hid her): an arch in its own colour over each planter.
The hedges inside are lower than she is, else nobody could tap the ways behind them; so the maze is easier to overlook than in the plan.
The picture is low there (`doolhof` in `set-kasteel.js`; no lower, or a hedge hides the lane behind it) and goes up high while a planter turns
(`HIGH` in `rozendoolhof.js`); under a dragging finger only once it lets go. A tap or a push brings it down sooner.
In the swan boat a finger on the maze or the sky says which way to sail; on the banks it still brings her ashore.

## Inside the castle (beats 8 to 10): built

- **The king's hall** (`game/orkest.js`, `game/set-kasteelzaal.js`, test `t-paper-orkest.mjs`): put the players where they can be
  heard, play the fanfare in order, the king wakes, the golden doors open. Mark `kk-koning`.
- **The treasury** (`game/weegschaal.js`, `game/set-schatkamer.js`, test `t-paper-weegschaal.mjs`): a stone unicorn weighs 12 on a
  balance that bars the stair; eight different sets of treasures bring it level. Mark `kk-schaal`.
- **The paintings** (`game/set-kasteelpuzzel1.js`, `paintings.js`, `paintcards.js`, test `t-paper-schilderij.mjs`): slide and turn
  paintings so that the unicorn inside them can walk on; a program tried every arrangement, none is a dead end.
- **The theatre of memories** (`game/set-kasteelpuzzel2.js`, `theaterplay.js`, `theaterart.js`, test `t-paper-theater.mjs`).
- **The impossible staircase** (`game/set-kasteelpuzzel3.js`, `stairphysics.js`, test `t-paper-kasteelbouw.mjs`): three ways up.

Left out for now: dressing up in the armour (hall); pouring coins, drawers and digging (treasury). What she built in the
staircase room does not survive a reload (the key does). A controller cannot play the hall's or the tower's puzzles yet.
Checked after the merge: one main way through each room, 0 CONTINUITY lines. Not checked: other ways again, sound, a fresh player.
The old test `t-paper-castlepuzzles.mjs` played the two rooms that were replaced; it is gone.

## The court, the lion and the drawbridge (beats 4 and 7), the two workshops (5 and 6): built

- **The chains** (`game/ophaalbrug.js`): from the bridge's tip to a wheel on each side and on over low posts into the wings. Slack they
  lie in bows in the grass, tight they are one line; plucked they rattle or ring. That difference is the clue.
- **The lion** (`game/leeuw.js`): his little door is carved with a ball between a lion's teeth. By him a tap on the dragon or the ball:
  the dragon hugs it, and hands it over. She carries it; a tap on the lion, a drag with a finger, or standing before him puts it in.
  One chain or none: a bite, the bridge trembles, he spits it out. Both: the jaws close, the bridge takes seven seconds, trumpeter,
  shutters, swans, and the ball rolls out through the little door. Afterwards he still takes it and gives it back.
- **The trumpeter over the water** (`herald()` in `set-kasteel.js`): fanfare, creak, a fitting falls in the moat, he ducks.
- **The gears** (`game/gearworks.js`) in the east wing and **the waterworks** (`game/waterworks.js`) in the west one, either first.
- **The dragon** goes along with her everywhere once he has his ball; far behind he comes down out of the sky beside her.

My choices: no clipped trees at the head of the stairs (they hid the dragon); the bridge's film has no black bars (the towers need the
height); the archery target for hide and seek moved to the east end of the court; the golden ball on its pedestal stands well away from
the lion, so nobody tries that one, across the round from him. The frog king's
fountain stands in the middle of the round (`frogfountain.js`, test `t-paper-frogking.mjs`), on the way from the stairs to the bridge: pushing
straight at it brings her round it, behind it the court's camera rises so that he does not hide her, and the camera at the castle's door stays
just over his crown. Clues after a minute: the slack chain creaks, or, both tight, the carved ball catches the light.

Checked (`t-paper-kasteel-hof.mjs`, parts look, gag, early, open, again; gears; two streams of water): all well, 0 CONTINUITY lines.

## The roof (beat 11): built

The first time up, she steps out with only sky over the battlements; then the picture draws back slowly, wisps of mist part, and the
bridge, carousel, maze, lake and mill lie below with the other islands beyond, while the sun goes down (`view` in
`game/set-kasteeltoren.js`, `S.sunset` in `paper.js`). The star game, mama, the feast and the flight home are as they were.
While she joins the stars, lamps go on one after another in
places on the horizon she knows: the mill, the carousel, the witch's house, the lighthouse, the cake, the mountain with the nest, the
village, and with the last star home. Checked: `t-paper-ending.mjs` view, tower and sleep, at normal
speed 0 CONTINUITY lines; eight old saves; landing at all four stages.

## The warm springs in the west wing: built

`game/warmebron.js`, `game/bronkaarten.js`: two pools of real water with an overflow, a warm bath she and her unicorn climb into, steam
to push about, a paper duck, enormous flowers (she is small here), and the dragon's cave with warm stones that ring. No marks in the
save, no puzzle: it is a playground on the way to the waterworks. All its parts played by touch, 0 CONTINUITY lines; one line (0.45 s)
where dragon and unicorn pass each other on the way to their places at the waterworks. Not checked: portrait beyond the bath, sound.

## The first blind playtest (from the landing) and what it changed

A fresh player at 750 × 313, told nothing, spent 240 moves in the valley and never got through the arch. The reasoning was all there
(wheel held, gutter dry, ball in reach), but the ball came loose only at a drag, and the player tapped it. Changed:

- A short tap on the ball is a pull, by the same rules as a drag: loose when held and dry, a hand's width and back under the water, and
  a free wheel rolls along with it. A tap on the wheel pushes it, or brings her there from the bridge.
- The mill's yellow round window looked like a place for the ball: it is dusky blue with a cross in it now.
- The dragon does not wait to be tapped: every so often he sneezes and dreams of his ball, till she has met him. It shows what is
  wrong, not what to do; the two levels of help are as they were.
- A tap on the gate or the lantern shakes them: the bars are heavy, the cold lantern sags on the same rope.
- Nobody walks behind the wheel or the house any more (small mountains stand there), nor into the lake's hedge.
- The water on a held wheel falls over its face, and the mist is soft on every side.

## The new carousel in the east wing: built

`game/draaimolen.js`: she picks any of eight mounts and may change over while it turns, winds it with the big key (the other way round it
goes backwards), pushes and brakes it by hand, catches rings, and the baby dragon goes green on his first round and loves it from the
second. It stands at (19.6, -7.6): the place its front needs. The camera swings round it when she walks behind, and looks over its roof
at the workshop. All seven parts of `t-paper-draaimolen.mjs` played, 0 CONTINUITY lines.

## The second blind playtest and what it changed

Another fresh player went from the landing through the mill (43 moves), pond, maze (40), both workshops, the lion and the bridge into
the throne hall, and ran out of moves before the king woke. Changed:

- Ball in her arms: a tap on the dragon, or on the ball, gives it to him (before, only walking up to him did).
- In the swan boat a tap on the dark stone arch goes there; a finger on the water's very edge no longer puts her ashore.
- The water wall: a tap tips a pipe or slides a dam over, as a drag does.
- The pictures before both workshops go along when she walks away.
- In the hall a note from an instrument that only lies there now sinks halfway to the king: too faint. He never counted those, but it
  looked as if he did.
- The loose fitting on the drawbridge sits on its iron band, one of a pair (it looked like a floating grey hexagon).
- The dragon does not walk into water; when something stands between them he flies over it (he used to turn up at her side).

Left as it is: she can stand out of sight behind the arch and the willow; the riding button covers a spot at the lower right of any
picture; flying out of the maze and back in keeps its turned hedges.

## The stables and the waterfall, on the far bank

`game/stallen.js`, `game/stalpaarden.js`, `game/waterval.js`, test `t-paper-stallen.mjs`. A big old horse who brings his head down
to her and leans into a rub behind the ear; a vain one whose twelve locks stay as she combs them; a foal who only comes when she stands
still; hay, a trough, a lantern and nightcaps by night. The waterfall parts round a finger; three sooty pans on a rope wash clean.

- The horses are big beside the girls, which is impressive, so their stable is big too: every bay longer and higher than who stands in it, with
  air over their ears also when they lift their heads, and nobody through a wall or a roof (`air` in the state of `stallen`, checked in the
  test's `look`). The old one's back is just over the elder sister's head. All of it is drawn larger and stands in one group made smaller
  (`K` in `stallen.js`).
- The stables stand at x 15.2, the waterfall at x -9: between the water wall and the castle's left tower. It was built for x -19, but
  there the back of the water wall stands before it. Now it belongs to the picture of the court.
- Over the bridge the picture comes close and low (`poort`, `stalpad`): the walls stand over her.
- The east chain has its last post close to the workshop and comes out low, under the picture of the stables.
- Marks saved: none. The foal's own door stands ajar and does nothing.

## The third blind playtest: the king never woke

A fresh player started at the bridge and spent 290 moves on the king. They had played the right five shapes in the right order, five
times, with everybody on the lowest step. The heights count as well, and nothing told them so; worse, the row of what counted hung
above his crown, where on a phone the buttons in the corner cover the last two. Changed (nobody plays it for her, still):

- The row hangs beside his crown, clear of the buttons.
- The right shape at another height joins the row, too high or too low. Playing it again at another height replaces it.
- All five shapes and not all the heights: he sneezes awake, blinks, and is gone again. Her row flies to the curtain and the trumpeter
  blows his own over it: what is alike lies in his shape, what is not hangs above or below it.
- The sheet of music stands clear of the right-hand musician; from the podium she steps down after 7 idle seconds (was 14).
- The bolted golden doors rattle visibly; the music box shows its music by day; the trumpeter is not on the lawn while he is on stage.

Companions (dragon, lamb, fawn, crab) walk round her unicorn and step aside for it instead of standing in it.

## The look review, and what it changed

Somebody who had not built it looked at 48 pictures (every place, the rooms as well).

- Rain: the painted sky goes grey with the rest (its edge was a hard line in the court's sky), and at the castle the clouds hang
  behind the towers and the mountains (`beyond` in the set) instead of across them. The sky is shared by every island.
- Just past the arch the picture is from high up: before, the arch stood over her.
- Two hiding places of hide and seek moved: the urn out of the landing's foreground, the tent away from the swan boat.
- The workshop's path runs up to it; no rose on the landing's path; two dark corners no longer stick through the grotto's steps.
- The hall's picture stays further inside the room at its right-hand end; the chandelier goes up by itself when the king wakes (let
  down, it hung before the golden doors).

Left: in the maze the dragon and she can be hidden to the waist by the hedge in front of her (the maze needs its hedges); the two posts
of the drawbridge stand before the castle's windows when she is at the door.

## The fourth blind playtest: the hall, the treasure room and the tower

A fresh player who began in the hall woke the king in about 120 moves. They found the rule of the heights from the two rows on the
curtain, by themselves. The scales took 17 moves, the paintings 58. Then they were stuck for 50 moves with the key in hand: they could
not find the way out of the gallery. Changed:

- In the gallery, the puppet theatre and the stair hall the front edge and its mat were just outside the picture. Now they are in it.
- A tap on the mat leads out, in every room that has one (`rooms.js`), and in the stair hall.
- The apple tree in the painting shakes visibly at a tap (it did, for half a second and hardly).

- They went on to the theatre (144 moves, a lot of them watching), the impossible staircase (34) and the roof. There the last haze
  went away in one frame, and the wisps lay over the gardens like flat snow. Now the air clears slowly, the wisps are soft, and a warm
  haze stays over the far sea.
- The stars can be drawn in one stroke, a thread of light running along with the finger; a tap on each still works.
- The conductor: a finger may take hold of the girl herself and swing. Only the get-off button steps down, in a little arc.
- The witch's pot slid out of the theatre and hung on the wall beside it: gone past the posts.
- Hide and seek: between the valley and the court her sister always stops at the tent (the whole way was more than she can find in
  one run, and she ran straight through the air). The trumpeter is back on the lawn once the king is awake.

Left as they said it: near the scales the picture moves and she can vanish behind the statue; the raised gates' spikes hang close over
her head; a tap on a lock from far below lands on the steps; the unicorn stays below and is on the roof before her.

`t-paper-schilderij.mjs`, part `odd`, only passes at normal speed (`SPEED=1`): three of its checks fail at 3x, before this change too.

## 2026-12-22, evening: after the fresh look

After the review, built: the swan lake opens after the arch at eye level instead of over the arch's roof;
the stairs' camera starts close above her and ends low, so the towers rise over her; closer before the bridge; carousel and
workshop on one ground with the toymaker (`toymaker.js`); the maze's back hedge runs on to the stairs, so she cannot vanish
behind it; lower posts and flower where they stood before her; a shot of its own west of the gate (`poortwest`).
