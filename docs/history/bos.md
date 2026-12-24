# `bos`: how it was before

Moved here on 2026-12-24 from [the island's page](../islands/bos.md), which says how it is now. Layouts, briefs and inventories of earlier versions:
coordinates and "what must stay" lists here no longer hold.

Map: `SETS=bos node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). `bos-map-wood.jpg` is the map as of 2026-12-02.
The map is in the world's measure; `set-bos.js` uses its own: world = set + (2.04, -34.25). Coordinates below are the
set's own.

**2026-12-19: redone as rooms in a thick wood, with two coves: `bos-rooms-plan.md` (built; it says what changed from the plan). Later that day the island grew by a third, two sleeping birches bowed over the glade's way out took the place of the three sleepy trees (they stand up at the waking), and the harpist got his own place by the fairy ring where the animals come to listen (the plan's first section).**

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

## From the plan

From the old plan, moved here on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The forest (`bos`): built as a first pass

Bigger than the pixel game's. A log cabin (no inside yet), the cave's rock with a close shot at its mouth (no inside yet), the clearing with the picnic the animals come to, the orchard, the nook, the oak with a platform. Hedgehog, owl, squirrel. The crossing (2026-11-29): an old silver beech in a ring of trodden earth where every path starts, a picture signpost, and hide and seek with her sister in the bushes round it (`crossing.js`). To come: a fawn, a row of boar piglets, more squirrels (cards drawn); the inside of the cave and the cabin; the ride down the zipline from the oak to the village; hide and seek in the bushes; mushrooms.

