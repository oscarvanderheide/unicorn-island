# The garden with the rides: every ride a place of its own

The garden is a small theme park. One wide way runs from the bridge to the sea, a short path leaves it for each ride, and each ride stands in a place of its own with planting that
no other ride has. For that the island is 18 steps longer to the west than it was. Set's measure. Where `regenboog-street.md`, `regenboog-townhall.md` or `regenboog-fair-plan.md` say
otherwise about the garden, this page holds.

![the map](regenboog-garden/map.jpg)
![how it was drawn up, with the ball bath](regenboog-garden/looks.jpg)
![the planting as it stands](regenboog-garden/planting.jpg)

**What makes it calm, and always holds:**

- **At a ride she sees that ride.** The camera looks north, so what stands north of a ride decides whether it looks crowded: there it is open to the sea, or there is a tent. No second ride behind it.
- **Not one kind of green wall.** Trees with air between them, flowers at their feet, the sea in view. Each ride has its own kind.
- **No fences round rides, no gates, no signs with pictures.** The entrance is where the path widens before the ride.
- **What stands south of her must not hide her.** What is tall stands beside the rides' pictures, not in them. No tree goes away because she walks behind it: a moment behind a trunk is fine.

## Who does what, in this order

1. **Done:** the swing ride, the shore, the jetty, the rails, every ride's place, the pond, all camera pictures, the smaller teacups, and the boardwalk's floor and planks
   (`fair-boardwalk.js`; each plank runs on over the shore, so no water shows between it and the garden).
2. **Then side by side:**
   - **Done:** the ways (`fair-ways.js`), the rest of the boardwalk (`fair-boardwalk.js`), the shore (`fair-shore.js`), the planting and the tent (`fair-planting.js`).
   - *Build the roller coaster ride*: a look at the ride, the fireworks and the splash from the new places (last chapter).
3. **Done:** the ball bath with its hedge (chapter below).

## Where everything is

| What | Middle | Room round it |
| --- | --- | --- |
| Big wheel | -19.4, 7.0 | in the pond; planks to z 10.15 |
| Swing ride | -31, 5.0 | measures in `regenboog-swings.md` |
| Teacups | -41.6, 5.0 | saucer 2.85 from middle to edge, tent 4.4 |
| Ball bath | -31.6, 23.0 | an oval pit in the land (`pitOutline`): 3.3 to each side and 2.5 to the front and back, and 0.5 more with its cushion (north edge at z 20.0); open lawn south and west of it. On its east side the path runs into the soft steps to jump from: middle about -27.7, 23.3. They are part of the ring: a piece of the cushion is left out there, and the highest step (0.82) stands in that gap, its front the pit's edge |
| Maypole | -18.6, 24.6 | south of the way |
| Station, and before its steps | -52.8, 4.4 and -52.2, 8.2 | `atStation(a, b)` in `fair-track.js`: along the rails, and towards us |
| Jetty | -55.2, 20, planks x -61.5..-56.1 | she stands at (-60, 20) after the ride |
| Boardwalk | x -58.4..-55.2, z 10.8..25.2 | look-out round (-57, 10.6), radius 2; between it and the station open lawn and the water the cart comes home over |
| Alpacas | (-22, 22.8) and (-17, 13) | |
| The bear's barrel organ | -25.3, 14.4 | the organ's middle, the bear at its west end; short grass round both; they waltz on the wide way before the organ |

**The ways** (`WAYS` and `ENDS` in `fair-ways.js`), all joined up as one surface: one wide way from the bridge to the boardwalk, and a narrower one to every ride, wider before the ride. The one to the swing ride goes there in a
lazy bend. Each has a print of its own that says where it goes: blossoms to the swings, dots to the teacups, waves to the wheel, balls to the ball bath, sleepers to the station. They lie flat; only the pink and cream half rounds stand up, a hand high and not all the same, like edging stones. They stand with gaps between, and only round the outside of the whole shape: none where ways join, inside a round end, or across the side where one steps on to a ride.

## The grass

Most of the lawn is grass to walk through, up to the girls' knees (`tallgrass.js`, the places in `fair-lawn.js`: `high`).

- **It stays where it stands**, bends away from whoever walks through, and the trail behind them slowly closes. A soft rustle, nothing that flies up: that is for leaves and hay. No wind.
- **Short round every ride and along the paths**, so that each ride stands in a clearing. No stripes. A tapir with a push mower is never done.
- **Light and shade in it are wide soft patches**, with daisies together here and there: no lines, no even sprinkling.
- **It is one drawing on the screen**, however many tufts. Too slow somewhere: `apart` larger, so fewer tufts.
- Flat land. A hill under the swing ride was tried, high and low, and looked like a hill for its own sake.

**White wooden fences**, low and solid (nobody walks through them), each from something to something: round the alpaca's little meadow by the bridge, along the outside of the bend to the swings, before the bellflowers near the teacups. They stand behind the path or beside it, never
between us and her, and never round a ride.

## Planting

`fair-planting.js` has all of it, with the places in tables. A tap on a tree shakes petals or leaves out of it, and she walks on to the ground behind it. Trunks, tubs, poles and the
tent's cloth stop her; flowers, reeds and the willow's strips do not. The ball bath's hedge comes with the bath
(`fair-elephant.js`).

| Place | What |
| --- | --- |
| Swing ride | Four blossom trees, two on either side, pink and cream, with air and sky between them; flowers at their feet, some petals on the grass. Nothing behind it but low rails and sea. No crown within 4.3 of its middle: there the chairs fly |
| Teacups | Only the striped tent, open to the south, and a clipped tree in a striped tub on the right of the way in (on its left the rails go by) |
| Big wheel | Open water with lilies, reeds at the back, one weeping willow west of it |
| Ball bath | A knee-high hedge of separate paper leaves close round its back and both its sides, with an elephant, a giraffe and a snail clipped out of its top, evenly along it |
| Along the way | One lantern at (-22.6, 15.3), the village's own; a few small stones; flowers of one kind to a stretch along the wall and the canal. No poplars: they stood before the teacups and closed the swings in |

**Goes out of the picture** (all of it, nothing half): the tent while she is behind its cloth. The ball bath's hedge does not.

White before the surprise, like everything else (`fair.twin`).

## The ball bath

Something to come back to: she runs in, and every time something else happens. Nothing has to be done there and nothing can go wrong.

- **It is dug into the lawn**, full to the brim with balls of six soft pastels, mixed, with a soft cushion lying round it. She is in it, not on it: a pile on top of the grass felt like stacked balls. Under the
  loose balls lies a layer that never moves, so no floor ever shows.
- **Wading** (`fair-bath.js`). She hops over the cushion, sinks in up to her middle and goes slowly. The balls press against her and flow back behind her, as water does.
- **A tap in the balls** is a place to go, and she goes there one of two ways, as it comes (`fair-bath-moves.js`): hopping like a frog, one hop higher than the other, or diving, head first under the balls, where only a wandering
  heap shows her, and up again with a ball on her head. Never three times running the same. The dive only sideways: towards us or away from us nobody sees that it is one, so there she hops. Swimming, floating on her back, rolling and
  throwing a ball were tried and taken out: they did not look good among the balls. Her sister picks her own way when she comes after her.
  A new tap in the middle of it: she ends it and goes there. A finger held down, the stick, or a tap close by: she wades.
  With something in her hands she only hops. A tap on her sister brings her beside her, never on top of her, and her sister waits till she is there before she comes too: two at once ran through each other.
- **The jump** has a thing of its own: three soft steps, dusty rose and cream like the cushion. The path swings round and runs up into them from the east, so all three are seen from the side: they are as wide as the path and bent along the cushion's curve. The cushion stops at their sides; steps standing outside a whole ring looked like a separate thing. A tap on them, or walking on against the lowest: she
  goes to their foot, hops up block by block, each gives a little under her feet, and off the highest she jumps. She goes right under, balls fly mostly straight up and come down round her, and up she comes. Her sister waits on the path till they are free, and comes up them and jumps after her. The blocks stop everybody else, the unicorn too (`S.wall`): they go round. No trampoline and no springboard: the meadow and the beach have those.
- **The balls are paper:** each a flat round of one plain colour with a cut edge, facing the camera. No stripe or lighter part. They move as real balls do.
  A ball in the air is held by nothing but its weight: where it may come down is decided in the push it gets (`aim`), never by pulling it back on its way. Hops, dives and the elephant aim into the pit; the jump off the steps may throw them on to the lawn.
- **On the cushion** she stands on it: it is ground (a ring nobody sees, `fair-bath.js`). She hops from before it over it, and sinks in only where her whole card is clear of it.
- **Balls outside.** What lands on the cushion, on the steps or on top of the hedge rolls in again; what lands on the lawn stays there, close by (`LAWN`), to be kicked about, and the elephant sucks it up first. Nothing goes back by itself while she can see it: that
  is done when she is far away. No net round it: the hedge and the cushion stop most balls, and a net would stand before her. No room between hedge and cushion, or balls lie stuck there. A ball that lies on others falls when those go.
- **The three in the hedge** look at her from the beginning, one calm dark eye each (the snail one on each stalk): without eyes nobody saw that they do anything. Each plays with the balls in a way that comes from how it is built. A tap on one leaves her where she is, so that she sees it.
  - **The elephant** (`fair-elephant.js`) sucks up balls and sprays them over the bath. Tapped on while it is busy it takes more and blows harder; the third time is too much and it sneezes.
  - **The giraffe's neck is a slide** (`fair-hedgepals.js`): head down into the bath, up with a ball on it, and it rolls down her neck and along her back and flies off her tail. Tapped on: three, then a pile of nine.
  - **The snail's house is a wheel**: its head goes in, balls hop on to the rim, round it goes, and off they fly one by one. Tapped on: more and faster, and the third time all at once. Then it looks out with a ball on each eye, dizzy after the wildest turn.
- **The horn.** While they wade, balls stick on the unicorn's horn. At three it shakes them off.
- **Sounds:** soft pops, a rustle, a sneeze, a giggle. No notes for what she pushes.

The hedge follows the pit's edge (`HEDGE`, `pitAt` in `fair-bath.js`): its middle 0.9 out from the pit's inside, 0.72 high, from beside the soft steps in the east round the north to the west. South of the pit it stays open, so that nothing stands before her. It stays standing while she is behind it.
Its leaves are small (about a hand of hers) folded pieces in four deep, calm greens, darker than the lawn: large light ones looked wrong. They are one drawing for each piece of hedge or animal (`fair-leaves.js`); each animal has a white card edge round it.
All balls are one drawing; a ball that lies still costs nothing until something touches it.

**Not tried:** a real phone, the sound.

## The maypole

Two children run round it with a ribbon each; two more hang loose, for the sisters. A tap on the pole and the four of them dance (`candy.js` `children`), and the ribbons braid down the pole as they do in the real dance (`maypole.js`).

- **The braid is what the dancers do.** The sisters go round one way, the children the other, in and out past each other. Whoever passes on the outside has the upper ribbon at that crossing. One number, how far round they are, says where everybody is and how long the braid is, so running it back undoes it.
- **The order:** two rounds on the tune's first two lines, and the braid is there; on the third line they stand still and hop before it; then the same way back, and on the last note it is undone. Once past somebody every four beats.
- **She may go at any moment.** Then the two children run the braid undone by themselves.
- **Big enough to see:** a pole of 3.05, as wide as a hand and more, wide ribbons with a white edge, and the braid above everybody's head. Four dancers give a good pattern.
- **Hands:** a ribbon ends in the hand on the pole's side. They pass each other straight before the pole, straight behind it and beside it: anywhere else a ribbon hangs before a face for longer than a moment.
- The children run round the outside of whoever stands in their way.

The test is `t-maypole.mjs`.

## The big wheel

Every ride goes differently, so there is a reason to get in again (`fair-wheel.js`).

- **It stops at the tap.** A tap on the wheel or on a seat: at once it slows down and stands still within about three seconds, never faster than it went, with a seat at the bottom. A long wait, or a wheel that first
  speeds up, loses her.
- **All three get in at once.** She stands at the end of the planks, her sister and the unicorn a step behind her on either side. She hops into the seat at the bottom, they into the two beside it, so that no two
  cross. Then it chimes and off it goes: well under ten seconds after the tap, because getting in one by one with everybody was too long a wait. She gets the seat she tapped only if that one is just coming down when
  the wheel stops: turning on to it is the long wait again.
- **The guests do not hold it up.** Three of the square come running: the elephant, the hippo and the giraffe (`fair-wheel-guests.js`). They are the same three (`borrow` in `fair-square.js`), never a second one. They
  stand at the planks' end, and each hops into an empty seat as it swings by the bottom.
- **Out** (a tap on the planks, or left alone): it stops within the same three seconds, and whoever is at the bottom then gets out, after that the girls, then the guests. To the next one it starts softly after a breath and goes only a little faster than a ride: a stop followed at once by a dash read as not stopping at all.
- **Only then there is something to play with.** Before that a tap makes somebody in the line hop.
- **Eight seats, no two alike** (`fair-wheel-seats.js`): a bath full of foam, a teapot that bows and pours, a nest with a chick that flies a round, a cloud that rains, a basket whose balloons pull it up while two slip off, a shell that
  shuts over whoever is in it, a rocket that makes the whole wheel race, a drum that makes every seat hop. A tap on a seat, also on somebody else's, and it does its own thing. Over the top for the first time each shows it by itself.
- **The guests have a joke each.** The elephant makes his seat sink and the wheel heavy: slowly up, fast down. The hippo rocks hers. The giraffe stands, and knocks on the seat above her.
- **A tap anywhere else** is a shove. The picture stays low while she is low, or the planks are out of sight on a phone.
- No paint balloons over the pond: things that drop out of the wheel by themselves were too confusing with all the rest.

## The teacups

Cups and pot are about a quarter to a third smaller than they were, so that they fit the girls and the unicorn, and stand further from the pot on a slightly larger saucer.

A tap, and at once the saucer slows down and stands still within about three seconds, cups and all, never faster than it went. She, her sister and the unicorn walk to their cups (hers is the one she tapped) and hop in
all together, and only then it chimes and starts: getting in one by one was a long wait for nothing. Their cups go round the rim in the same order as they stand, so that nobody walks through anybody. Out goes: it slows
down, stops, and they get out one after another. It stops with no cup right behind the pot, or as near to that as three seconds allow.

Three cups are for the two sisters and the unicorn. In the fourth, the blue one, lives a **capybara** that takes the tea for a hot bath, an orange on its head. It is always there, so there is somebody
in the cups before anybody rides. A tap on it is its own joke and no ride; in a ride a tap on its cup does both. What it does: `docs/characters.md`. Drawings: `FOLK=bather node cdp.mjs tests/t-fair-cast.mjs`.

## The bear with his barrel organ

The island's one musician (`fair-organ.js`). An organ grinder stands where people come past: on the grass beside the wide way, by the lantern, between the paths to the swings and to the wheel. In no ride's own picture, and away
from the maypole, which has a tune of its own.

- **Silent until he is tapped.** He turns the wheel, her sister comes, and there is a waltz for three on the wide way before the organ (`fair-waltz.js`), in figures that follow the parts of the tune: the unicorn on her hind legs with her front hooves in a girl's hands; the sisters hand in hand, rocking, along the path and a twirl, the unicorn galloping round them; the sisters as a chain behind her, up the path and down; the unicorn with the one while the other twirls and curtsies, then the other way about; all three in a row with a jump on every fourth bar; at the end a curtsy, and the unicorn bows. **Hands really hold:** one height for all hands and hooves, each arm its own length (`GRIP`, `GRIP_X` in `kids.js`). Who hold hands stay in one plane towards us and never turn round one another; turning is done alone, on the spot. No floss dance here.
  The island's own music is still meanwhile.
- **Musical statues.** A tap while he plays: he stops dead, and everybody stays exactly as they are, in the middle of a step. A tap, or a little while, and the waltz goes on from that very note. The first time he only holds his breath, the second time he
  sways on one leg, the third time he sways too far, sits down on his bottom, and everybody laughs.
- **A tap away from them** and she goes there. After the tune he lifts his hat and she is free.
- **The organ is the big thing, the bear is about as tall as the girls.** It is folded card (`fair-organ-case.js`), a painted case on four wheels with a small stage on it: gold pipes that go up and down, a mouse that conducts, a hedgehog that drums, a rabbit with
  bells. They move with the beat and stop dead with everybody else.
- **Bear and big wheel are one drawing** (`fair-organ-card.js`), so his paw is on the wheel in every one. He stands close to it: his arms stay as short as a bear's. The wheel goes round once a bar. Nothing is drawn on the organ behind it, because that shows beside the wheel from the camera.
- In the white fair he and the organ are blank and silent.
- No hurrying him with taps: that is the accordion man's joke.
- **The tune is a recording** (`music/organ.m4a`, about a minute): a small street organ's waltz, quick and sweet, with wooden pipes. All that moves follows its bars (`BARS` in `fair-organ.js`); another recording needs its own.

**Not tried:** a real phone.

## The boardwalk

![the boardwalk](regenboog-garden/boardwalk.jpg)

`Edge2` in the draft, 18 to the west of the numbers there (`R1w`). Planks over the water on posts, a low rope on the sea's side only, open at the jetty; a round look-out at the north end,
one bench at the back of the look-out, straight along its rope and facing us (askew and half in the grass it was no bench at a glance), and small lanterns on some of the rope's posts, the village's lamp without its post. They are lit only in the evening, as all the garden's lanterns are. No tall lamps: they stood before her, and before the cart that comes home behind the look-out. The pictures here are from before the west side was widened. Along the rest of the shore stones and low green, and reeds round the jungle. No railing and no other posts.

No telescope on it: that belongs to the treehouse. What comes in its place is something the game has nowhere yet.

**The sea beside it** is there to draw in. Nothing of it stands on the planks but one low box. It is for the evening the fair is in; by day the light is pale foam.

![the hand, a line, a round, the lanterns](regenboog-garden/boardwalk-sea.jpg)

- **Light in the sea** (`fair-sealight.js`). A finger over the water leaves glowing flecks that go out one by one; a tap is a splash of them, so nothing she tries is wrong. A small ray swims after the line. A line that closes into a round makes a
  fish leap out of it, three out of a big one. She herself stays where she is.
- **That one can draw there** shows without words, twice: each time she comes onto the planks the ray goes by first with light behind it; then a small paper hand, a child's with the sleeve of her own dress, draws a line. It is no larger than she is: it shows, it does not cover the water. Three times, after that now and then, and never again once
  somebody has drawn (`gear.seaDrew`).
- **Lanterns on the water** (`fair-floats.js`). The low box of folded paper by the rope. A tap: she unfolds one and sets it on the sea, each time the next of five shapes (house, duck, tulip, moon, fish), and it lights up and drifts off with light
  behind it. Her sister does the same when she is near. A finger through the water pushes them along, and there they stay. Ten at most, then the oldest goes out; all go out when she has left.

**Idea, not built:** *moths round the lanterns.* Furry moths circle a lantern that is lit. A tap puts it out, and they fly to the next one that burns; with all of them out they settle on the girls, the unicorn and the bench and sleep there
([picture 2](regenboog-garden/boardwalk-calm.jpg), drawn by `tests/islands/boardwalk-calm.js`).

What is added here stays clear of the jetty, of the water where the cart comes home, and of the bench, which is for doing nothing. Earlier ideas for the look-out (balls to run over the sea in, crooked mirrors, a hammer; [pictures](regenboog-garden/boardwalk-ideas.jpg)) are not calm, or
would stand where the bench is.

## The sea round it

- The voyage's rings, whale and turtle lie west and south of the boardwalk (`voyage.js`). Its places are measured from the beach, so they have to be looked at when the island grows: about six steps of open water are left before the third ring.
- **To the castle:** the boat's first look ahead shows the castle with the last hill out of the picture. She rows north past the end of the coaster's ramp (its mast stands at x -59, z -10); there the picture turns to the east, or she would row
  into the meadow (`fair-cliff.js`: `NORTH`, `CASTLE`, `view`).

## What was tried

- **The first ride, whole:** station, round, last hill by tapping, star, sea, jetty; and an ordinary round past the planting up to the last hill. Nothing stands in the way, and at the star no other island is in the picture.
- **The ride round the island was turned down:** flat, along the edges, a last hill by swinging that took all speed out of it, and a star taken standing still. How it is now: `regenboog-fair-plan.md`, "The ride".

**Where the star shows:** the garden's own pictures look down, so the star is in none of them. It has a picture of its own, once, past the bridge (`glimpse` in `fair-station.js`), and one at the end of the
unwrapping. Both look up from low, so that behind the star there is only sky.

**Not tried:** a real phone, the sound. A pretend one: the end of `regenboog-fair-playtest.md`.
