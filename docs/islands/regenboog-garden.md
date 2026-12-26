# The garden with the rides: every ride a place of its own

The garden is a small theme park. One wide way runs from the bridge to the sea, a short path leaves it for each ride, and each ride stands in a place of its own with planting that
no other ride has. For that the island is 18 steps longer to the west than it was. Set's measure. Where `regenboog-street.md`, `regenboog-townhall.md` or `regenboog-fair-plan.md` say
otherwise about the garden, this page holds.

![the map](regenboog-garden/map.jpg)
![how it looks](regenboog-garden/looks.jpg)

**What makes it calm, and always holds:**

- **At a ride she sees that ride.** The camera looks north, so what stands north of a ride decides whether it looks crowded: there it is open to the sea, or there is a tent. No second ride behind it.
- **Not one kind of green wall.** Trees with air between them, flowers at their feet, the sea in view. Each ride has its own kind.
- **No fences round rides, no gates, no signs with pictures.** The entrance is where the path widens before the ride.
- **What stands south of her must not hide her.** Planting there goes out of the picture while she is north of it, as the wall does (`folds` in the draft).

## Who does what, in this order

1. **Done:** the swing ride, the shore, the jetty, the rails, every ride's place, the pond, the ribbon, all camera pictures, the smaller teacups, and the boardwalk's floor and planks
   (`fair-boardwalk.js`; each plank runs on over the shore, so no water shows between it and the garden).
2. **Then side by side:**
   - **Done:** the ways (`fair-ways.js`), the rest of the boardwalk (`fair-boardwalk.js`) and the shore (`fair-shore.js`).
   - *Build the jungle and big doors*: the planting and the tent, not the hedge at the ball bath.
   - *Build the roller coaster ride*: a look at the ride, the fireworks and the splash from the new places (last chapter).
3. **Done:** the ball bath with its hedge (chapter below).

## Where everything is

| What | Middle | Room round it |
| --- | --- | --- |
| Big wheel | -19.4, 7.0 | in the pond; planks to z 10.15 |
| Swing ride | -31, 5.0 | measures in `regenboog-swings.md` |
| Teacups | -41.6, 5.0 | saucer 2.85 from middle to edge, tent 4.4 |
| Ball bath | -31.6, 23.0 | an oval: 3.3 to each side and 2.5 to the front and back, and 0.46 more with its rim (north edge at z 20.0); open lawn south and west of it |
| Maypole | -18.6, 24.6 | south of the way, away from the ribbon |
| Station, platform | -46, 14 and -44.4, 15.2 | |
| Jetty | -49, 20, planks x -55.3..-49.9 | she stands at (-53.8, 20) after the ride |
| Boardwalk | x -51.8..-48.9, z 4.2..25.2 | look-out round (-50.6, 4.0), radius 2 |
| Alpacas | (-22, 22.8) and (-17, 13) | |

**The ways** (`ways` in the draft; colours `PATH`, `PEDGE`), all joined up as one surface, the ribbon on top:

- the wide one, 2 wide: (-14.4, 17), (-18.5, 16.6), (-24, 16.9), (-30, 16.3), (-36, 16.6), (-43, 17.6), (-49.2, 20);
- 1.6 wide, to the wheel: (-17.2, 16.9), (-18.3, 14.4), (-19.4, 11.2); to the swing ride: (-29.8, 16.4), (-30.8, 12.8), (-31, 9.6); to the teacups: (-40.2, 17), (-40.8, 14), (-41.2, 11.6), (-41.6, 9.6);
  to the station: (-43.4, 17.6), (-44.3, 16.8); 1.5 wide, to the bath: (-25, 16.9), (-25.4, 19.2), (-27, 21.6), (-28.4, 22.6);
- they widen before the ride: radius 1.4 at (-19.4, 11.6), 1.7 at (-31, 9.2), 1.7 at (-41.6, 9.7).

## Planting

Shapes and exact places: `R2` in `regenboog-garden/draft-planting.js`. It is a draft: every shape there is a mesh of its own. In the game, repeat or merge what stands still, and make the trunks solid.

| Place | What | In the draft |
| --- | --- | --- |
| Swing ride | Blossom trees on both sides, pink and cream, trunks and sky visible between them; flowers at their feet, some petals on the grass. Nothing behind it but low rails and sea | `blossom`, `tuft` |
| Teacups | Only the striped tent, open to the south, and a clipped tree in a striped tub on either side of the way in | `bigTent`, `potTree` |
| Big wheel | Open water with lilies, reeds at the back, one weeping willow west of it | `willow`, `lily`, `reeds` |
| Ball bath | A knee-high hedge north and west of it, with an elephant, a giraffe and a snail clipped out of its top. In the game: `fair-elephant.js` | |
| Along the way | Two slim poplars at (-27.6, 13.3), three at (-37.2, 13.0), with flowers; they stand where one ride would show behind another. One lamp at (-22.6, 15.3) | `poplar` |

**Goes out of the picture** (all of it, nothing half): the tent, the blossom trees, their flowers, the willow and the swing ride while she is north of z 0.4, so on the rails at the back;
the poplars while she is north of z 12.6 beside them; the hedge at the bath while she is north of z 19; the station's awning while she is at the teacups (done, `fair-station.js`).

White before the surprise, like everything else (`fair.twin`).

## The ball bath

Something to come back to: she runs in, and every time something else happens. Nothing has to be done there and nothing can go wrong.

- **Wading** (`fair-bath.js`). The balls come up to her waist. They pile up before her, close behind her, and show the sun on the floor for a moment. She hops over the rim; a tap is a run and a jump, and her sister
  jumps after her. What she pushes stays in, only what is thrown lands on the lawn, and hops back by itself after a while.
- **The rainbow.** Left alone the balls lie in rings of colour. Playing stirs them; when everybody has been out for some seconds, each hops back to its own ring.
- **The elephant in the hedge** (`fair-elephant.js`) is a hedge until she taps it. Then it opens an eye, sucks up balls and sprays them over the bath. Tapped on while it is busy it takes more and blows
  harder; the third time is too much and it sneezes.
- **The armadillo** (`fair-armadillo.js`) lies rolled up among the balls, a little larger, with bands. Now and then it peeps. Touched, it pops up, looks at her, and bounces off to hide in another corner.
- **The horn.** While they wade, balls stick on the unicorn's horn. At three it shakes them off.
- **Sounds:** soft pops, a rustle, a sneeze, a giggle. No notes for what she pushes.

The hedge runs (-36.2, 22.8), (-35.7, 20.7), (-34.3, 19.4), (-28.2, 19.4), 0.72 high; the elephant stands at x -33, the giraffe at -30.55, the snail at -28.9. While she is behind it it sinks away, unless the elephant is busy.
All balls are one drawing; a ball that lies still costs nothing until something touches it.

**Not tried:** a phone, the sound.

## The teacups

Cups and pot are about a quarter to a third smaller than they were, so that they fit the girls and the unicorn, and stand further from the pot on a slightly larger saucer.

## The boardwalk

![the boardwalk](regenboog-garden/boardwalk.jpg)

`Edge2` in the draft, 12 to the west of the numbers there (`R1w`). Planks over the water on posts, a low rope on the sea's side only, open at the jetty; a round look-out with a telescope at the north end,
one bench, two lamps. Along the rest of the shore stones and low green, and reeds round the jungle. No railing and no other posts.

A tap on the telescope: she looks through it at the beach, the meadow and the village, a few seconds each, as in the treehouse (`spyglass.js`). A tap goes on to the next.

## The sea round it

- The voyage's rings, whale and turtle lie west and south of the boardwalk (`voyage.js`). Its places are measured from the beach, so they have to be looked at when the island grows.
- **To the castle:** the boat's first look ahead shows the castle with the last hill out of the picture. She rows north past the coaster's end in the water; there the picture turns to the east, or she would row
  into the meadow (`fair-cliff.js`: `NORTH`, `CASTLE`, `view`).

## What was tried

- **The ribbon**, by taps on the ground from the bridge to the parcel: every tap lands where it should, and the ball is full at the platform.
- **The first ride, whole:** station, round, last hill by tapping, star, sea, jetty; and an ordinary round past the planting up to the last hill. Nothing stands in the way, and at the star no other island is in the picture.
- **The last hill swings in its own way** (`BEHIND` in `fair-track.js`). The rails run low behind the rides for a long way, and the boat rolled back as far as the big wheel. Now it swings as if a hill stood
  behind it too, and with steady tapping it is at the top after some 12 seconds.

**For the coaster's builder to look at:** the picture just after the splash, in which the rails stand large and she is not to be seen for a moment; whether the fireworks open well over the longer
back stretch; the big wheel's and swing ride's tops low in the picture during the swinging (the swing ride goes away with the planting).

**Not tried:** a phone, the sound, how smoothly it runs with all planting, getting on the rides by walking up to them, the other tests with old places in them (`t-fair-garden`, `t-fair-ride`, `t-fair-story`, `t-fair-square`).
