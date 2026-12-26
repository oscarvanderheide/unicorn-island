# The garden with the rides, wider and in order

The garden is a small theme park: one way in, one ring path past every ride, a gate with a picture for each. For that the island grows 6 steps to the west. Set's measure;
measured from `dc95b1aa`. Where `regenboog-street.md` and `regenboog-townhall.md` say otherwise about the garden, this page holds.

![from the bridge](regenboog-garden/from-the-bridge.jpg)

**Decided:** the wider garden with the swing ride. **Still open:** the promenade and the rest of the island's edge (last chapter). Until that is chosen nobody finishes the shore.

## Who does what, in this order

1. **First, alone, in one commit: land and rails.** `regenboog-garden/1-land-and-rails.patch` applies cleanly on `dc95b1aa` (`git apply --3way`). It holds all of the next chapter: shore,
   jetty, rails, camera along the ride, places of all rides, pond, ribbon, camera shots. *Build the new island's ground* applies it; the others merge it before they touch the garden.
   Land and rails cannot go apart: with only one of them the coaster runs through the sea.
2. **Then side by side:**
   - *Build the new island's ground*: the ring path and its branches.
   - *Build the roller coaster ride*: the gate at the station, and a look at the ride, the fireworks and the splash from the new places.
   - *Build the jungle and big doors*: the swing ride, the other gates, what stands along the path.

## 1. What moves

The rule behind it: **everything west of x -20 goes 6 to the west, all together.** So wheel, last hill, star, splash, station and jetty keep their places to each other, and each of those pictures stays
as it was. The new ground lies in the middle of the garden, not at its edge.

| What | Was | Is |
| --- | --- | --- |
| shore, west (`lands.js`) | x -31 | x -37; it turns in at z 25..31 to the jungle's old shore |
| jetty (`bridge` in `lands.js`) | x -35.3..-31.9 | x -43.3..-37.9 (2 longer, so that a promenade fits before it) |
| `SPOTS.carousel` | -19.8, 15.0 | -23.8, 15.2 |
| `SPOTS.bath` | -24.3, 21.4 | -29.0, 22.2 |
| `SPOTS.maypole` | -17.6, 21.4 | -15.9, 13.0 |
| `SPOTS.wheel` | -22, 7 | -28, 7 |
| `SPOTS.station`, `platform`, `jetty` | -28, 14 / -26.4, 15.2 / -31, 20 | -34, 14 / -32.4, 15.2 / -37, 20 |
| `STANDS.done` | -33.8, 20 | -41.8, 20 |
| wall `x0` | -31.9 | -33.6 |
| alpacas | by the bridge and the canal | (-17.4, 22.6) and (-20.6, 23.4), on the free lawn |

- **Pond:** the wheel's part moves along. To the canal it becomes a narrow arm, z 3.2 to 5, so that south of it there is room for the swing ride.
- **Maypole north of the path.** South of it the pole stands before the ribbon, and a tap meant for the ribbon starts a dance. The rule for the whole garden: nothing that answers a tap and is
  taller than she is stands south of the ribbon or before a ride's gate.
- **Rails** (`fair-track.js`), exactly these: `DIP_X` -20.4, `TOP_X` -32, `HILL_X` -9.4 (each 6 west, so the swing up the last hill feels the same); the five points from the station to the south-west corner and the four
  after the top 6 west; two new points, `[-26.6, 3.5, 27.0]` on the wall and `[-2.6, 4.9, NORTH]`, which fill the gap; all of `SEA` 6 west. The loop is 174 long.
- **Camera of the ride** (`VIEW` in `fair-ride.js`): the same points 6 west, one in the north 2 west. The post-free gap at the jetty and `sWest` too.
- **Tests** with places in them to move along: `t-fair-garden`, `t-fair-ride`, `t-fair-square` (bath), `t-fair-story` (ribbon and parcel).

## 2. The ring path

Paving as in the street (`#eeb09f`, pale edge 0.15 wide, a few stones), no higher than 0.04; the ribbon lies at 0.06.

- **Ring** round the cups, middle (-23.8, 15.2), from 3.35 to 5.25.
- **Branches**, 1.6 wide: from the bridge (-14.3, 17) to (-19.2, 16.8), 1.9 wide; to the swing ride (-20.4, 12.2) to (-19.6, 11.0); to the wheel's planks (-28, 12.6) to (-28, 10.5); to the station (-28.6, 15.2) to (-31.2, 15.2);
  to the bath (-26.8, 18.9) to (-27.6, 20.4); to the jetty from (-28, 17.6) in a bend over (-31.5, 19.4) to (-37.3, 20).
- The lawn between bath, wall and canal, x -25..-15 and z 20..26, stays **open** for running about.

## 3. The gates

Two striped posts, a bow with small lights, and on top a round sign 1.2 across with a picture. She walks under it. The post's colours differ from gate to gate. In the draft: `port` and `ICON`.

| Ride | Middle | Turned | Wide, high | Picture |
| --- | --- | --- | --- | --- |
| swing ride | -19.55, 11.1 | 0.45 | 1.7, 1.7 | little chairs under a roof |
| big wheel | -28.0, 10.75 | 0 | 1.9, 2.0 | wheel |
| roller coaster | -31.3, 15.1 | 1.0 | 1.9, 2.0 | cart on a slope |
| ball bath | -27.5, 20.15 | -0.4 | 1.8, 1.7 | coloured balls |
| teacups | -21.6, 17.3 | 0.5 | 1.5, 1.6 | cup |
| boat | -40.15, 20.0 | 0.85 | 1.7, 1.9 | boat with a sail |

- **A tap on a gate is a tap on its ride.** She walks through it and gets on. Not while the ribbon lies there: then the ribbon goes first.
- Round the cups a low white fence (0.5 high, radius 2.98) with its one opening at the gate. The other rides need no fence.
- White before the surprise, like everything else (`fair.twin`).

## 4. The swing ride

Middle (-18.7, 8.8). A round floor 2.35 in radius and 0.2 high, a striped tower to 3.7, a round striped roof 1.95 in radius with a scalloped rim and lights, on top a gold ball at 5.1. Eight chairs on strings 2 long. In the draft: `swings`.

- **A tap:** she, her sister and the unicorn each hop onto a chair, and it starts to turn. Animals of the fair already sit in some of the others.
- **Every tap a push:** faster, and the chairs fly out wider and higher. That is what she does it for, so it must be large: strings from hanging straight to nearly flat.
- **Something to find out:** at full speed their shoes come off one by one and sail over the garden; the alpaca brings them back, wearing them. *(An idea of its own, to be tried.)*
- Left alone it slows down and lets them out at the gate. A tap on herself does that sooner, as at the wheel.
- The chairs fly over the pond's arm and the lawn, never over the path. The camera stays where it is.

## 5. Along the path

What stands there makes it a park, too much of it makes it a mess. At one glance a child must see the ride.

- **Lamps:** four, (-30.9, 17.0), (-31.0, 11.9), (-24.7, 8.8) and one at the bridge that covers neither maypole nor her. One string of flags, from the second to the third.
- **Flower tubs:** two at the wheel's gate, one at the bridge.
- **People:** the popcorn cart with a guest at (-23.2, 8.9), the elephant at the station. Nobody stands on the path.
- When it gets busy: first the tubs go, then the flags, never the gates.

## Tried in the draft

- **The ride**, once round: station, wall, street, barn, the north, the last hill by tapping, star, splash, floating to the jetty. All pictures good; the swing ride and the garden now show from the wall and the second hill.

![the ride from the new rails](regenboog-garden/ride.jpg)

- **The ribbon**, by taps on the ground from the bridge to the parcel: five taps, each lands where it should, and it is wound up at the platform.
- **Not tried:** the way she walks by herself after a tap on the parcel from afar, getting on the wheel and cups in their new places, the swing ride's hold on the frame rate, a phone.

## The island's edge: a proposal, not chosen yet

![now and could be](regenboog-garden/promenade.jpg)
![which edge is where](regenboog-garden/map.jpg)

- **Promenade** along the west: planks over the water, x -39.8..-37, z 4.4..25.2, with a round look-out at (-38.6, 4.0), radius 2, and a telescope that shows the castle. Railing on the water's side, open at the jetty; lamps at z 7.2, 12.4, 17.6 and 23.4,
  two benches at (-37.5, 10.4) and (-37.5, 16.2). `2-promenade-floor.patch` (after the first one) has its floor and its camera.
- **The same railing** right on the edge round the rest of the fair, 0.45 in from the shore, behind the rails. Nobody walks there.
- **Reeds and rocks** in clumps round the jungle, low in the south, where she stands behind them.
- In the draft: `Edge`, `railing`, `bench`, `scope`, `reeds`, `rock`. Railing and reeds as merged or repeated shapes: there are hundreds.
