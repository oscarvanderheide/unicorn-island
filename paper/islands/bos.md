# The forest (`bos`): inventory and brief

Map: `SETS=bos node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). Copies as of 2026-12-01 are next to this file:
`bos-map.jpg` and `bos-map-labels.jpg` (before), `bos-map-rebuilt.jpg` (after). The map is in the world's measure;
`set-bos.js` uses its own: world = set + (2.04, -34.25). Coordinates below are the set's own, as in the code.

## What is there now

| What                                                  | Where (set)                                                                                     | Hangs on it                                                                                                                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Land: a long oval and the east lobe                   | `bosLand()` in `lands.js`                                                                       | the sea's edge, the zipline's cable over the east lobe                                                                                        |
| The village's bridge                                  | lands at (8.2, 11.7), coming from the south; its planks are set-dorp.js's, deck -0.12, 1.3 wide | the way in; place `start`; `t-paper-cross`                                                                                                    |
| Jetty of round logs                                   | south-west (-17.7, 10.2), pointing south-west                                                   | the boat (`boat.js`, `jetty.js`); `t-paper-play` `boat`                                                                                       |
| The crossing: the old silver beech in a ring of earth | (-2.9, -1.7)                                                                                    | signpost, hide and seek in four bushes (`crossing.js`); places `crossing`, `clearing`; camera `kruispunt`; story `crossing`                   |
| The cave's rock and its dark mouth                    | (3.1, -7.9), mouth facing south                                                                 | the door to the egg's cave (`set-hol.js`); the owl asleep on its ledge; camera `grot`; place `grot`; play `egg`, `animals`; `t-paper-owlwalk` |
| The log cabin                                         | (-9.7, -6.1), door south                                                                        | the workshop (`set-blokhut.js`); the second squirrel's round tree; place `atelier`; play `cabin`                                              |
| The witch's lilac house and garden                    | (-15.6, -3.2)                                                                                   | the potion and the wings (`folk.js`); place `witch`; story `potion`, play `wings`                                                             |
| The hedgehog's nook                                   | (-16.8, 2.6), a pale patch                                                                      | the hedgehog; a coin; place `nook`; play `animals`                                                                                            |
| The picnic's glade                                    | (-9.2, 3.5), a ring of pines, off every path                                                    | the picnic (`picnic.js`); a coin; place `picnic`; `t-paper-sisters`                                                                           |
| The boar piglets                                      | rooting at (-11.6, 5.2)                                                                         | the red mushroom for the potion (`potion.js`); place `zwijn`                                                                                  |
| The "orchard"                                         | (12.2, -2.0), a pale patch, no fruit trees                                                      | the fawn grazes there; a coin; places `orchard`, `hert`; the owl's way at night                                                               |
| The big oak and its treehouse                         | (24.0, -1.0), with a glade at its foot                                                          | ladder, treehouse, zipline (`treehouse.js`); the squirrel; camera `eik`; place `oak`; play `treehouse`                                        |
| The harp's glade                                      | (26.6, 5.4), ring of pines, off every path                                                      | the harpist and the animals listening; a coin; place `harp`; play `music`                                                                     |
| Pines                                                 | 84 scattered evenly at random, kept out of the camera's way to each place                       |                                                                                                                                               |
| Forest floor                                          | 18 fern beds, 7 fairy rings, 12 leaf carpets, 3 plots of bluebells, each placed anywhere free   | the flowers to pick                                                                                                                           |

## What the map shows

![the forest from above, before](bos-map-labels.jpg)

- **Two long lines of stepping stones across open moss**, one west from the beech to the cabin and the witch, and one of
  21 stones east to the orchard and on to the oak. Nobody steps from stone to stone over dry ground. They are the
  island's paths, but they read as dotted lines.
- **The trees are sprinkled evenly** over the whole island, one here and one there, held off only where a camera needs
  to see. So it looks like a park with pines, not a forest. Nothing is a stand and nothing is a clearing, except the two rings
  round the picnic and the harp.
- **Pale patches float in the lawn**: the clearing round the crossing, the orchard, the nook, the oak's glade. With trees
  everywhere and nowhere they don't read as clearings. The clearing under the crossing lay partly under both trails (the
  report's 6 overlaps).
- **The bridge's planks stop at a straight shore** and the trail starts on the grass in front of them. **The jetty has no
  way to it at all.**
- **Flat everywhere** except the cave's rock.
- **The floor plants were scattered anywhere free**, so a fern bed or a fairy ring could sit in the middle of open lawn.

## Brief

**Idea: a dark pine wood with sunny rooms in it.** Each room is a clearing where somebody lives. Trodden trails join
them, and every trail starts at the ring round the old silver beech, the forest's heart.

**Landmarks:** the cave's rock in its mossy bank (north, middle), the old silver beech (the heart), the big oak with the
treehouse (east), the witch's lilac house (west), the log cabin (north-west).

**Zones**

- **The heart:** the beech, the signpost, the four bushes. Open lawn south of it all the way to the bridge, so the camera
  sees in (Oscar: no trees folding away).
- **The deep wood** along the north shore: the tallest pines, dense, on low mossy banks, behind the cabin, the rock and
  the north-east. The camera looks north, so tall goes at the back.
- **The west:** the cabin's door on the trail, the witch's garden at the trail's end, the hedgehog's nook by the jetty's
  trail, the picnic's glade and the boars in their own wood off every trail.
- **The east:** the fawn's clearing beside the trail, the east wood, the oak's glade, the harp's glade hidden beyond it.
- **The south side:** ferns only, no pines (one low stand on the shore south-west of the beech), so nothing stands
  between the camera and her.

**Paths** (all trodden earth with a rim of moss, `way(..., 'trail')`; no stepping stones anywhere)

- The main trail: the bridge → the ring (as before).
- The ring → the cave's mouth (as before).
- The ring → west, right past the cabin's door step → the witch's garden.
- The ring → east, along the foot of the fawn's clearing, through the east wood → the oak's glade.
- The jetty → north, past the hedgehog's nook → the witch's garden, where it ends at her pot. This is new: the jetty had
  no way.
- The bridge and the jetty each land in a notch in the shore with two treads of their own wood (the bridge's grey
  `#b4afa4`, the jetty's log brown `#a97a4e`). The trail starts as wide as the planks and narrows softly, as on the meadow.
- The picnic and the harp stay off every trail (Oscar: "within the forest in some area surrounded by trees not with paths").

**Height:** three low mossy banks at the back. The tall stands grow on them, and she can walk onto them anywhere.

- the cave's bank, 0.25: round the rock's back and sides, not in front of its mouth;
- behind the cabin, 0.2;
- the north-east, 0.3.

No banks across a trail or under a toy. The middle and the south stay flat: that is where things happen.

**Trees:** 11 stands of pines (`STANDS`; three more on the south side hold ferns only), each dense, tallest in its middle
and back, plus the rings round the picnic and the harp. Fewer than before (76 in all), because this is the heaviest set for the phone. All the old rules
for keeping the camera's view clear still hold. The spots the tests and toys stand her on are kept free of trunks.

**Floor:** fern beds and leaf carpets at the stands' feet, fairy rings in their shade, bluebells on the back rims of the
clearings where somebody lives (the picnic's, the oak's), never in front of her.

**What must stay:** the bridge and the jetty where they are (other sets own them). The rock, the beech's ring with its
spokes (the signpost's boards point along them), every toy, every place name, and every camera. The coins stay where
they were.

## Rebuilt (2026-12-01)

![the forest from above, rebuilt](bos-map-rebuilt.jpg)

Built as the brief says:

- **Paths:** the stone lines became trails, plus the jetty's trail.
- **Notches:** both landings have a notch, treads and a flare.
- **Trees:** the trees stand in 11 stands.
- **Banks:** three banks at the back.
- **Patches:** the crossing's pale clearing patch is gone (the ring and the open lawn are the clearing). The other
  clearings, the gardens and the glades are laid first, before the trails, so they lie flat on the floor.
- **The east squirrel's round tree** stood on the new trail to the oak. It moved to the fawn's clearing's east edge.
- **Bluebells:** none by the nook. There they stood between her and the witch.

The map's report still names six joins. In each, a trail's mossy rim runs under the earth of the round it leads into:

- four at the beech's ring (before, the same kind);
- one where each trail leaves its bridge's or jetty's flare.

Those are a path's own joins, not things lying over each other.

Then, from the review of the place shots:

- **Nothing on the camera's side.** The stands south of the east trail (in front of the fawn's clearing), in the south-east
  and by the jetty's trail stood between the camera and her: they are ferns only now, and the trees went to the stands at
  the back.
- **The picnic's glade moved** from south-west of the beech (where its pines stood big and blurred at the foot of the
  pictures at the cabin's door and at the beech) to the north-east, between the cave's rock and the fawn's clearing, at
  (9.2, -5.2). Pines stand behind it and down both sides, it is open only towards the camera, and nothing lies north of
  it but the deep wood, so its trees stand in front of nobody else. Its bluebells are on its back rim; the fawn's third
  grazing spot moved off it to the clearing's south-west.
- **The trails' rim of moss** has a mossy cut edge, not a white one, which read as a grey seam along the trail.
