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
| Ball bath | -31.6, 23.0 | an oval pit in the land (`pitOutline`): 3.3 to each side and 2.5 to the front and back, and 0.5 more with its cushion (north edge at z 20.0); open lawn south and west of it. On its east side the path runs into the soft steps to jump from: middle about -27.1, 23.4, the highest (0.82) by the cushion |
| Maypole | -18.6, 24.6 | south of the way |
| Station, platform | -46, 14 and -44.4, 15.2 | |
| Jetty | -49, 20, planks x -55.3..-49.9 | she stands at (-53.8, 20) after the ride |
| Boardwalk | x -51.8..-48.9, z 4.2..25.2 | look-out round (-50.6, 4.0), radius 2 |
| Alpacas | (-22, 22.8) and (-17, 13) | |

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
| Teacups | Only the striped tent, open to the south, and a clipped tree in a striped tub on either side of the way in |
| Big wheel | Open water with lilies, reeds at the back, one weeping willow west of it |
| Ball bath | A knee-high hedge north and west of it, with an elephant, a giraffe and a snail clipped out of its top |
| Along the way | One lamp at (-22.6, 15.3); a few small stones; flowers of one kind to a stretch along the wall and the canal. No poplars: they stood before the teacups and closed the swings in |

**Goes out of the picture** (all of it, nothing half): the tent, the blossom trees, their flowers, the willow and the swing ride while she rides over the rails at the back, north of z 0.4;
the tent also while she is behind its cloth; the station's awning while she is at the teacups (`fair-station.js`);
the ball bath's hedge while she is behind it.

White before the surprise, like everything else (`fair.twin`).

## The ball bath

Something to come back to: she runs in, and every time something else happens. Nothing has to be done there and nothing can go wrong.

- **It is dug into the lawn**, full to the brim with balls of six soft pastels, mixed, with a soft cushion lying round it. She is in it, not on it: a pile on top of the grass felt like stacked balls. Under the
  loose balls lies a layer that never moves, so no floor ever shows.
- **Wading** (`fair-bath.js`). She hops over the cushion, sinks in up to her middle and goes slowly. The balls press against her and flow back behind her, as water does.
- **A tap in the balls** is a place to go, and each time she goes there another way (`fair-bath-moves.js`): hopping like a frog, swimming, on her back with her feet kicking balls up, head over heels, or head first
  under the balls, where only a wandering heap shows her, and up again with a ball on her head. Now and then she does not go at all: she digs up a ball and throws it to where the finger was, and if her sister is in there
  too, one comes back. Never the same way twice running, and all of them before any comes again. Towards us or away from us only what looks right from there. Her sister picks her own way when she comes after her.
  A new tap in the middle of it: she ends it and goes there. A finger held down, the stick, or a tap close by: she wades.
  With something in her hands she only hops. A tap on her sister brings her beside her, never on top of her, and her sister waits till she is there before she comes too: two at once ran through each other.
- **The jump** has a thing of its own: three soft steps, dusty rose and cream like the cushion. The path swings round and runs up into them from the east, so all three are seen from the side: they are as wide as the path and bent along the cushion's curve. A tap on them, or walking on against the lowest: she
  goes to their foot, hops up block by block, each gives a little under her feet, and off the highest she jumps. She goes right under, balls fly mostly straight up and come down round her, and up she comes. Her sister waits on the path till they are free, and comes up them and jumps after her. The blocks stop everybody else, the unicorn too (`S.wall`): they go round. No trampoline and no springboard: the meadow and the beach have those.
- **The balls are paper:** each a flat round of one plain colour with a cut edge, facing the camera. No stripe or lighter part. They move as real balls do.
- **Balls outside.** What lands on the cushion rolls in again; what lands on the lawn stays there, to be kicked about, and the elephant sucks it up first. Nothing goes back by itself while she can see it: that
  is done when she is far away. No net round it: the hedge and the cushion stop most balls, and a net would stand before her.
- **The elephant in the hedge** (`fair-elephant.js`) is a hedge until she taps it. Then it opens an eye, sucks up balls and sprays them over the bath. Tapped on while it is busy it takes more and blows
  harder; the third time is too much and it sneezes.
- **The horn.** While they wade, balls stick on the unicorn's horn. At three it shakes them off.
- **Sounds:** soft pops, a rustle, a sneeze, a giggle. No notes for what she pushes.

The hedge runs (-36.2, 22.8), (-35.7, 20.7), (-34.3, 19.4), (-28.2, 19.4), 0.72 high; the elephant stands at x -33, the giraffe at -30.55, the snail at -28.9. While she is behind it it sinks away, unless the elephant is busy.
All balls are one drawing; a ball that lies still costs nothing until something touches it.

**Not tried:** a real phone, the sound.

## The big wheel

Every ride goes differently, so there is a reason to get in again (`fair-wheel.js`).

- **First they stand in line.** A tap on the wheel or on a seat, and she stands before it on the planks, her sister and the unicorn after her. Three of the square come running and join the end of the line, side by side along the
  bank: the elephant, the hippo and the giraffe (`fair-wheel-guests.js`). They are the same three (`borrow` in `fair-square.js`), never a second one.
- **Then it stops, and they get in one by one.** The first hops into the seat that hangs there, it brings the next empty one and stops again, till everybody sits. She gets the seat she tapped. Then it chimes and off it goes.
- **Only then there is something to play with.** Before that a tap makes somebody in the line hop.
- **Eight seats, no two alike** (`fair-wheel-seats.js`): a bath full of foam, a teapot that bows and pours, a nest with a chick that flies a round, a cloud that rains, a basket whose balloons pull it up while two slip off, a shell that
  shuts over whoever is in it, a rocket that makes the whole wheel race, a drum that makes every seat hop. A tap on a seat, also on somebody else's, and it does its own thing. Over the top for the first time each shows it by itself.
- **The guests have a joke each.** The elephant makes his seat sink and the wheel heavy: slowly up, fast down. The hippo rocks hers. The giraffe stands, and knocks on the seat above her.
- **A tap anywhere else** is a shove. Left alone for a while, or a tap on the planks, and it stops for each of them in turn, first the girls, then the guests. The picture stays low while she is low, or the planks are out of sight on a phone.
- No paint balloons over the pond: things that drop out of the wheel by themselves were too confusing with all the rest.

## The teacups

Cups and pot are about a quarter to a third smaller than they were, so that they fit the girls and the unicorn, and stand further from the pot on a slightly larger saucer.

A tap, and they stand in line before the saucer. It never goes faster for a tap: it slows down and stops, cups and all. Then she walks to the cup she tapped and gets in, her sister into the next, the unicorn into the third,
and only then it chimes and starts. Out goes the same way: it slows down, stops, and they get out. It stops where no cup is hidden behind the pot.

Three cups are for the two sisters and the unicorn. In the fourth, the blue one, lives a **capybara** that takes the tea for a hot bath, an orange on its head. It is always there, so there is somebody
in the cups before anybody rides. A tap on it is its own joke and no ride; in a ride a tap on its cup does both. What it does: `docs/characters.md`. Drawings: `FOLK=bather node cdp.mjs tests/t-fair-cast.mjs`.

## The boardwalk

![the boardwalk](regenboog-garden/boardwalk.jpg)

`Edge2` in the draft, 12 to the west of the numbers there (`R1w`). Planks over the water on posts, a low rope on the sea's side only, open at the jetty; an empty round look-out at the north end,
one bench, two lamps. Along the rest of the shore stones and low green, and reeds round the jungle. No railing and no other posts.

No telescope on it: that belongs to the treehouse. What comes in its place is something the game has nowhere yet.

**Ideas for the look-out, none chosen, none built** ([rough pictures](regenboog-garden/boardwalk-ideas.jpg), drawn by `tests/islands/boardwalk-ideas.js`):

1. *Water balls.* She steps into a big see-through ball and runs over the sea in it, wherever the water is tapped. Too fast, or a bump: she goes round in it head over heels. Her sister and the unicorn each have a ball
   too. Comes closest to: the beach's paddle board, which only glides. Shut while the boat comes down from the rails: that way runs through the same water.
2. *Crooked mirrors.* Three tall glasses at the back: long and thin, short and wide, an enormous head. They only walk or hop before them. In one the reflection stays behind when she walks off, and waves. Comes closest to: the mirror in her
   bedroom, which is for changing her looks.
3. *The hammer.* She hits a cushion, a weight flies up a post, and a gull sits asleep on top of it. The next hit goes higher; with the two of them it goes all the way up, and off flies the gull. Comes closest to: nothing with a hammer yet, but it is tapping and watching.

## The sea round it

- The voyage's rings, whale and turtle lie west and south of the boardwalk (`voyage.js`). Its places are measured from the beach, so they have to be looked at when the island grows.
- **To the castle:** the boat's first look ahead shows the castle with the last hill out of the picture. She rows north past the coaster's end in the water; there the picture turns to the east, or she would row
  into the meadow (`fair-cliff.js`: `NORTH`, `CASTLE`, `view`).

## What was tried

- **The first ride, whole:** station, round, last hill by tapping, star, sea, jetty; and an ordinary round past the planting up to the last hill. Nothing stands in the way, and at the star no other island is in the picture.
- **The last hill swings in its own way** (`BEHIND` in `fair-track.js`). The rails run low behind the rides for a long way, and the boat rolled back as far as the big wheel. Now it swings as if a hill stood
  behind it too, and with steady tapping it is at the top after some 12 seconds.

**The ride on the new rails:** after the third hill the boat dives while the camera turns a long way round, and what hangs on the garden's side ends up before the boat. So there the fireworks open on the
sea's side, and the last one is placed for where the camera will be (`burstAt` in `fair-ride.js`). The waves of the splash stay low before the boat, so she is always to be seen. The last hill takes some
12 seconds with calm tapping and 19 when nobody taps.
At the star nothing falls on top of anything else: the picture first (a tap counts after 2 seconds), then she holds the star and looks at it, then it goes round the unicorn's neck, a quiet while with only them
and mama, the fireworks, a breath, the drop. After the splash the fireworks wait till the water is calm.

**Along the big wheel** the camera looks down from high over it, so that no gondola comes before the boat.

**Where the star shows:** the garden's own pictures look down, so the star is in none of them. It has a picture of its own, once, past the bridge (`glimpse` in `fair-station.js`), and one at the end of the
unwrapping. Both look up from low, so that behind the star there is only sky.

**Not tried:** a real phone, the sound. A pretend one: the end of `regenboog-fair-playtest.md`.

## The coaster thought through again: proposed; star A turned down, the rest not chosen, nothing built

Pictures drawn by `tests/islands/ride-ideas.js` (`ONLY=boat,ride,fire,star node cdp.mjs tests/t-ride-ideas.mjs`): [boat](regenboog-garden/ride-ideas-boat.jpg), [ride](regenboog-garden/ride-ideas-ride.jpg),
[fireworks](regenboog-garden/ride-ideas-fire.jpg), [star](regenboog-garden/ride-ideas-star.jpg). What is wrong with the first version: a box is no boat and it stands on dry land; the rails are nearly flat along the
south and the camera holds the boat still in the picture, so speed never shows; the bursts are all of one kind; nobody sees the star arrive.

- **The boat** lies wrapped in its own shape, oar and all, on a slip beside the jetty. Who put it there: the fairy, where a boat belongs. The paper flies off, it slides into the sea, they hop in, and
  the rails come up out of the water with a little wagon that takes it. So nobody has to understand wheels on a boat, and the splash at the end brings it back to the same jetty. The ordinary cart keeps the station.
- **The ride, about 50 seconds, four moments.** (1) The climb, clack by clack, to right over the big doors, and two seconds of quiet with the whole fair below. (2) The dive, behind the workshop, through three sheets of
  her painted paper that hang there to dry; each keeps a hole. (3) Once round over the sea behind the town hall, on its side, the low side through the water. (4) Over the last hill, and the
  rails end in the air: the boat leaves its wagon, floats for some seconds, and splashes down off the jetty. With star B or C the rails run on over the last hill instead. The camera
  hangs back on the climb, falls behind them in the dive and catches up, and leans along in the turn.
- **The fireworks** show how they are folded: fans at each clack of the climb, accordion streamers along the dive, flowers that open ring after ring as they float with the star, and last, in the calm water, a curtain of
  gold that parts before mama.
- **The star**, last seen flying off over their heads at the eruption. How it gets there and how they get it are one small story; swinging up to a star that hangs at the top is gone in A and C.
  - (A, turned down) After the hug it comes floating down at last, slow as a leaf, over the street and out over the sea. They leap off the end of the rails, all goes slow, and a finger on the boat steers it to
    the star. Missed: it floats down after them into the boat.
  - (B) It has been there all along, white like the rest of the frozen fair, and stays white when the colour comes back. At the top the boat stops by itself; each touch gives one point its gold, and the fifth sets it free.
  - (C) It fell into the little cart, which rolls off with it. The ride is a chase: taps make the boat go faster, and it always gets there; at the bump the star tumbles over into the boat.
- **Hard:** the climb and the turn must not stand in the pictures of the garden and the square; the hill over the big doors is close to the camera there and has to be tried first.
