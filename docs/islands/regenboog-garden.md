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

1. **Done:** the swing ride, the shore, the jetty, the rails, every ride's place, the pond, the ribbon, all camera pictures, the smaller teacups, and the boardwalk's floor and planks
   (`fair-boardwalk.js`; each plank runs on over the shore, so no water shows between it and the garden).
2. **Then side by side:**
   - **Done:** the ways (`fair-ways.js`), the rest of the boardwalk (`fair-boardwalk.js`), the shore (`fair-shore.js`), the planting and the tent (`fair-planting.js`).
   - *Build the roller coaster ride*: a look at the ride, the fireworks and the splash from the new places (last chapter).
3. **The ball bath's play is still open.** Its place is fixed, what there is to do in it comes later. Leave `fair-play.js` as it is.

## Where everything is

| What | Middle | Room round it |
| --- | --- | --- |
| Big wheel | -19.4, 7.0 | in the pond; planks to z 10.15 |
| Swing ride | -31, 5.0 | measures in `regenboog-swings.md` |
| Teacups | -41.6, 5.0 | saucer 2.85 from middle to edge, tent 4.4 |
| Ball bath | -31.6, 23.0 | open lawn south and west of it |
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

`fair-planting.js` has all of it, with the places in tables. A tap on a tree shakes petals or leaves out of it, and she walks on to the ground behind it. Trunks, tubs, poles and the
tent's cloth stop her; flowers, reeds and the willow's strips do not. The ball bath's corner is not in it: its hedge comes with the bath. The drawings for that are in `fair-hedge.js`
(hedge blocks, elephant with a trunk that turns by itself, giraffe, snail), which nothing loads yet. A hedge just south of the wide way stands before whoever walks there.

| Place | What |
| --- | --- |
| Swing ride | Three blossom trees on either side, pink and cream, trunks and sky visible between them; flowers at their feet, some petals on the grass. Nothing behind it but low rails and sea. No crown within 4.3 of its middle: there the chairs fly |
| Teacups | Only the striped tent, open to the south, and a clipped tree in a striped tub on either side of the way in |
| Big wheel | Open water with lilies, reeds at the back, one weeping willow west of it |
| Along the way | One slim poplar with flowers between the teacups and the swing ride, one between the swing ride and the wheel, at the edge of the rides' pictures. More of them close the rides in. One lamp at (-22.6, 15.3) |

**Goes out of the picture** (all of it, nothing half): the tent, the blossom trees, their flowers, the willow and the swing ride while she rides over the rails at the back, north of z 0.4;
the tent also while she is behind its cloth; the station's awning while she is at the teacups (`fair-station.js`).

White before the surprise, like everything else (`fair.twin`).

## The teacups

Cups and pot are about a quarter to a third smaller than they were, so that they fit the girls and the unicorn, and stand further from the pot on a slightly larger saucer.

Three cups are for the two sisters and the unicorn. In the fourth, the blue one, lives a **capybara** that takes the tea for a hot bath, an orange on its head. It is always there, so there is somebody
in the cups before anybody rides. A tap on it is its own joke and no ride; in a ride a tap on its cup does both. What it does: `docs/characters.md`. Drawings: `FOLK=bather node cdp.mjs tests/t-fair-cast.mjs`.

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

**The ride on the new rails:** after the third hill the boat dives while the camera turns a long way round, and what hangs on the garden's side ends up before the boat. So there the fireworks open on the
sea's side, and the last one is placed for where the camera will be (`burstAt` in `fair-ride.js`). The waves of the splash stay low before the boat, so she is always to be seen. The last hill takes some
12 seconds with calm tapping and 19 when nobody taps.
At the star nothing falls on top of anything else: the picture first (a tap counts after 2 seconds), then she holds the star and looks at it, then it goes round the unicorn's neck, a quiet while with only them
and mama, the fireworks, a breath, the drop. After the splash the fireworks wait till the water is calm.

**Along the big wheel** the camera looks down from high over it, so that no gondola comes before the boat.

**Where the star shows:** the garden's own pictures look down, so the star is in none of them. It has a picture of its own, once, past the bridge (`glimpse` in `fair-station.js`), and one at the end of the
unwrapping. Both look up from low, so that behind the star there is only sky.

**Not tried:** a phone, the sound, how smoothly it runs with all planting.
