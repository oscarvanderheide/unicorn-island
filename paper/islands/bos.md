# The forest (`bos`): a wood to walk through

Map: `SETS=bos node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). `bos-map-wood.jpg` is the map as of 2026-12-02.
The map is in the world's measure; `set-bos.js` uses its own: world = set + (2.04, -34.25). Coordinates below are the
set's own.

## Why again

The first layout (2026-12-01, "a dark pine wood with sunny rooms") kept the trees away from every camera, so the middle
of the island became open lawn with trees round the edges. Oscar played it: "not too happy about the forest. there's a
lot of empty space. doesnt really feel like a forest. the idea is to discover things walking through the trees. the tree
with the road signs also isnt really in a central area. this needs a redesign".

## Brief

**Idea: a wood to walk through.** Trees from shore to shore. The trails wind between the trunks like tunnels. Everybody
who lives here has a small clearing of their own off a trail, glimpsed between the trunks and found by walking.

**The camera:** a tree between the camera and her is taken away while it stands there (`clearView: true` on every forest
shot, `hideTreesInFront` in paper.js, which the oak already used). So the trees may stand on the camera's side as well.
The one exception is the oak: its camera stands low on the grass, and the spot where it stands is kept open.

**Landmarks:** the old silver beech with its signpost in the middle, the cave's rock (north), the big oak with the
treehouse (east), the witch's lilac house (west), the log cabin (south-west, near the shore). The witch's house, the
cabin and the cave each have their own part of the wood (Oscar: "the witch house, wood cabin and cave are like too
close"). They are 14 (witch to cabin), 18 (cabin to cave) and 19 (witch to cave) steps apart, with trees all the way
between them; before they were 6.6 and 13 apart, nearly in a row.

**Trails** (trodden earth with a rim of moss; every one goes from somewhere to somewhere)

- **The main trail:** the bridge → north through the wood → the beech, in the middle where the trails meet.
- **To the cave:** the beech → north-east, bending back to the cave's mouth. Straight north she walked behind the
  beech's crown.
- **West:** the beech → west through the wood → the witch's garden.
- **The boars:** the boar piglets' own trail, north out of the west trail into the deep wood, a dead end where they root.
- **The bluebells:** a little trail south-west out of the west trail, a dead end in a glade of bluebells (and a butterfly).
- **The cabin:** the beech → south-west, winding down through the wood and round to the cabin's door, which faces the
  camera.
- **East:** the beech → east past the fawn's clearing → the glade under the oak. From there a little trail goes on to
  the harpist, tucked away by the shore.
- **The fairy ring:** a little trail east out of the main trail, a dead end at a ring of toadstools in the wood.
- **The jetty:** north past the hedgehog's nook → the witch's pot.
- **The landings:** the bridge and the jetty land in notches with two treads of their own wood, and the trail starts as
  wide as the planks (as on the meadow).

**Clearings** (`CLEARINGS`: no tree stands in one; the small ones are laid in a lighter green): the beech's ring and its
four bushes, the cave's mouth, the cabin, the witch's garden, the hedgehog's nook, the boar piglets, the picnic (off
every trail between the rock and the fawn, in a wide sunny glade with trees round its edge: Oscar wanted it "within the
forest in some area surrounded by trees not with paths", and then "in some sort of open spot"), the fawn's, the squirrel's round tree, the oak's glade, the harpist's, the bluebells, the fairy ring.

**Height:** three low mossy banks at the back, as before (the cave's rock sits in one); the tallest pines stand there.
The pines get smaller towards the south shore, the camera's side.

**Trees:** a jittered grid about 1.6 apart over the whole island. A tree stands wherever a spot is free: not on a trail
or within 0.6 of one, not in a clearing, not on a bank's edge, not in front of a door, not on the bridge's landing, not
on the spots the tests stand her on. That makes about 205 pines.

- **Cost:** on the forest itself a loose tree is a draw of its own. The forest from the bridge's start draws 490 times
  (before: 324; the village from her door: 410, the same as before, because there the forest's trees are glued).
- **If that is too heavy on the phone:** let the far loose trees of the set she stands on be glued too, in pieces by
  area (a change in paper.js's `standOn`/`glueTrees`, not done).

**Floor:** fern beds and leaf carpets among the trunks, fairy rings in the shade, bluebells in their own glade, by the
fairy ring and on the picnic's back rim. None stand in front of the witch.

**What stayed:** every toy, place name, camera, coin and test spot. They moved only with what they belong to: the beech's
places and camera, the cabin and its squirrel, the picnic, the boars' place.

## What is where (set coordinates)

| What                                       | Where                           | Hangs on it                                                                                 |
| ------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------- |
| The village's bridge                       | lands at (8.2, 11.7) in a notch | place `start`; `t-paper-cross`                                                              |
| Jetty of round logs                        | (-17.7, 10.2) in a notch        | the boat; play `boat`                                                                       |
| The old beech, ring, signpost, four bushes | (-0.5, 0.8)                     | hide and seek; places `crossing`, `clearing`; camera `kruispunt`; story `crossing`          |
| The cave's rock and its mouth              | (3.1, -7.9)                     | door to the egg's cave; the owl; camera `grot`; place `grot`; play `egg`; `t-paper-owlwalk` |
| The log cabin                              | (-6.0, 7.6)                     | the workshop; place `atelier`; play `cabin`                                                 |
| The witch's house and pot                  | (-15.6, -3.2)                   | potion, wings; place `witch`                                                                |
| The hedgehog's nook                        | (-16.8, 2.6)                    | place `nook`; play `animals`                                                                |
| The boar piglets                           | (-10.4, -6.6)                   | the red mushroom; place `zwijn`                                                             |
| The picnic                                 | (8.8, -5.6)                     | place `picnic`; `t-paper-sisters`, play `forest`                                            |
| The fawn's clearing                        | (12.2, -2.0)                    | places `orchard`, `hert`                                                                    |
| The big oak and treehouse                  | (24.0, -1.0)                    | camera `eik`; place `oak`; play `treehouse`                                                 |
| The harpist                                | (26.6, 5.4)                     | place `harp`; play `music`                                                                  |
| Bluebells glade, fairy ring                | (-12.2, 5.6), (13.6, 6.3)       | flowers to pick; a butterfly                                                                |
