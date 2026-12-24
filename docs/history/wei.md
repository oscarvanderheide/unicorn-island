# `wei`: how it was before

Moved here on 2026-12-24 from [the island's page](../islands/wei.md), which says how it is now. Layouts, briefs and inventories of earlier versions:
coordinates and "what must stay" lists here no longer hold.

**East of the farm rebuilt on 2026-12-22 (gorge, waterfall, tall mountain): `wei-east-plan.md`.** **Rebuilt on 2026-12-20 as a route (corn, the ewe's patch, the farm, a rock valley, the mountain): read `wei-v2-plan.md`
first; `wei-farm-plan.md` holds the farm's first rounds before that.** What follows is the island
before that (the windy hill and the quilts of fields are gone; the valley's part still holds).

Map: `SETS=wei node cdp.mjs tests/t-paper-map.mjs` (see `README.md`). A copy as of 2026-12-01 is next to this file
(`wei-map.jpg`, `wei-map-labels.jpg`). The map is in the world's measure. `set-wei.js` uses its own: world = set + (44.15, 1.53).
Coordinates below are the set's own, as in the code.

## What is there now

| What | Where (set) | Hangs on it |
| --- | --- | --- |
| Land: two lobes, west and east, joined in the middle | `weiLand()` in `lands.js` | the bridges of the village, the beach and the castle side; the sea's edge |
| Bridge from the village | west end, `W` | the way in; place `start` |
| Bridge to the beach | south, (-0.5, 10.5), with two stepping stones over the sand | the south lane; place `south`; coin (-1.2, 8.6) |
| Rustic jetty | south-east (8.6, 8.6) | the boat (`boat.js`, `jetty.js`) |
| Where the lanes meet | (-1.5, 2.2), a round of trodden earth | place `cross`; lantern |
| The windy hill | north-west, two tiers (0.48, 0.96), steps on its south side | the kite on top (-6.4, -6.5); flute player (-8.2, -3.5) and his audience; the goat; a bench; coin (-6, -5.2); camera `heuvel`; places `hill`, `goat` |
| The bakery | (3.2, -5.7), baker at (4.75, -4.35) | the cake game (`bakeui.js`); stepping stones up from the lane; place `bakery`; `t-paper-bakery` |
| The balloon | (13.0, 8.5), beside the trampoline (Oscar, 2026-12-22) | the ride; place `balloon`. It floats 9 up on its rope while she is north of it (it would hang before the camera) and sinks to the grass as she comes near |
| Cow and calf | wandering round (9, -2) | place `cows` |
| The waterfall and its pool | (23.5, -3.1), five singing stones | the otter; the snorkel water; camera `waterval`; places `pool`, `fall` |
| The painter | (15.9, -3.3), "painting the waterfall" | her easel |
| The mountain | north-east, five tiers up to (23.8, -10.75), steps up its east side | the nest and the hatching (`hatch.js`, `mountain.js`); the sun put to bed; cameras `top`, `klim1`–`klim3`; places `top`, `climb`; `t-paper-mountain*`, `t-paper-story` |
| The giant | asleep on the south shore (18.9, 5.3) | the bell, the wake-up film, the toss (`giant.js`, `t-paper-bell`) |
| Sheep pasture | pale patch (5.8, 5.3), two sheep and the lamb | the lamb is the meadow's companion; coin (8, 6.6); place `sheep` |
| Trampoline | (-5.4, 5.0) | the sister bounces too (`t-paper-sisters`); place `trampoline` |
| Dandelion corners | (-3.4, 6.9) and (13.4, -2.2) | blowing clocks |
| Eight fields | lavender ×2, wheat ×3, poppy ×3, `FIELDS` | flowers to pick; hay bales at the wheat fields' ends |
| Six umbrella trees | mostly in a row along the north edge, `LONE` | shaking a tree |
| Stepping stones east of the pool | (28, -3) to (29.3, -2.1) | nothing: "on towards the east shore". Coin (28, -2), place `far` |

## What the map shows

![the meadow from above](../islands/wei-map.jpg)

- **The fields are islands in a lawn, not a patchwork.** Eight oblongs of nearly one size, at small random slants, each
  alone with lawn all round, spread evenly over both lobes. That even spread is what reads as random. The plan (2026-11-26)
  asked for "a patchwork of fields with hay bales and umbrella trees", and the code calls the look "the patchwork hills",
  but there is no quilt and there are no hills.
- **Paths:** the main lane (village → crossing → pool) is right. Then:
  - The two lines of stepping stones north to the bakery and the balloon run side by side like the teeth of a comb.
  - The east stones point at the mountain's steps (`climb`) and stop halfway. That is screenshot 1.
- **The east lobe has no middle.** The pool and the mountain are squeezed into its north. The south is two fields and
  the giant's shadow.
- **Things jammed against the mountain:** a wheat field at its foot (15.8, -5.7), a bale between field and rock, and an
  umbrella tree in its face (18.6, -7.4; the report flags it). The painter stands in front of that wheat, facing us, with
  the waterfall behind her. That is screenshot 3.
- **The sheep's pasture lies partly over the lavender field south of it** (report: #77 and #99, round (4.3, 6.4)). That is
  screenshot 2.
- **Flat everywhere** except the hill and the mountain.
- **The trees stand in a line** along the north edge, one each, instead of in groves.

## Brief (a proposal for Oscar to change)

**Idea: a farm valley between two heights.** The windy hill in the west and the waterfall mountain in the east hold a
little valley of fields between them. The fields are a real quilt: they touch along their hedgerows, and they lie on low
rises that climb towards the two heights. The lane runs along the valley floor.

**Landmarks:** the windy hill with its kite (west), the waterfall mountain with the nest (east), the bakery as the farm's
house (middle north), the balloon (on an open green), the sleeping giant (south shore, lying like a hill in the grass).

**Zones**
- **The farmyard round the bakery.** Wheat right by it (wheat makes the bread), a haystack and bales there, not at the
  mountain. The cows graze its edge.
- **The quilt.** Wheat, poppy and lavender in strips on a low rise between the hill and the bakery, and on a second rise
  south of the lane. Each strip touches the next along a hedgerow, at one shared slant, like a field system seen from a hill.
- **The pasture on the hill's south slope,** fenced, with the sheep and the lamb. It borders the quilt and does not overlap it.
- **The green for the balloon**: an open, round lawn in the east lobe's middle, the space the lobe lacks now.
- **The waterfall corner:** the pool, the otter, and the painter. She stands on the pool's west bank, side-on to us,
  facing the waterfall, the easel between her and the water.
- **The giant's shore:** he lies in the open south-east, with the bell's spot in front of him and nothing crowding him.

**Paths**

Since 2026-12-02 the ways are the grass trodden paler, flush with it (`trailmock.js` worn), and only three are drawn: the
lane village bridge → crossing → past the farmyard and the green → the pool, and the crossing → south → the beach's
bridge. Oscar, choosing from the forest's mock-ups: "i do like the lightgreen path ... maybe we can use the light green
for meadow ... overall i think we can also use less paths there". The rest below is found across the grass.

- The lane: village bridge → crossing → past the farmyard → the balloon green → the pool.
- A fork from the crossing up the hill (as now), and a fork south to the beach bridge (as now).
- From the pool, stepping stones over the stream and on round the pool to the mountain's steps. That is where the east
  stones were going.
- The bakery and the balloon are reached from the lane itself, not by stepping stones beside each other.
- A trodden track to the jetty.

**Height**
- Two or three low rises (0.15–0.3, no stairs needed) under the quilt fields, stepping up towards the hill and towards
  the mountain. The valley floor stays at 0.
- The green and the giant's shore stay flat. That is where things happen.

**Trees:** groves of two or three umbrella trees at the hill's back, behind the farmyard, and one pair on the east lobe's
south-east corner. None in a line, none at the rock.

**What must stay:**
- The bridges and the jetty, where they are. Moving them means moving other islands.
- The mountain and the pool, where they are.
- The giant, the nest, the kite and the trampoline. They may move, with their places, cameras and tests.
- The four coins. They may move to the new landmarks.
- The tests that know the meadow: bakery, bell, characters, dorp, mountain, mountain-hidden, round, play, sisters, story.

**Oscar's answers (2026-12-01)**
- The farm valley between two heights: "yeah sounds great".
- The trampoline may go to the green by the balloon: "no problem its just for entertainment".
- The bakery becomes a farmhouse (with the cake game at its door): "farmhouse is fine".

## The layout (drawn 2026-12-01, for Oscar to scribble on)

![the meadow's new layout](../islands/wei-layout.jpg)

Drawn by `tests/islands/wei-layout.py` (coordinates are the world's, as on the map). In short:
- The lane runs from the village bridge through the crossing, past the farmyard and the green, and ends at the pool.
  From there it goes round the pool's south bank to the mountain's steps. The singing stones are the other way, and
  three more stones join them to the steps.
- The north quilt: three strips at the hill's foot on a 0.25 rise. The farm's wheat goes beside the farmhouse, with the
  bales there. The south quilt: three strips on a 0.2 rise. The fenced sheep pasture is in the south-west, with no field
  under it.
- The green between the halves holds the balloon (north) and the trampoline (south-west).
- Cows drink at the pool. The painter stands on the west bank, facing the fall.
- The east half is left open for the giant and its own dandelions.
- Trees go in groves: the hill's back, behind the farmhouse, the south-west and south-east corners.
- Gone: the tree and the bale against the mountain, and the three fields in the east half.

## Rebuilt (2026-12-01)

![the meadow from above, rebuilt](../islands/wei-map-rebuilt.jpg)

Built as drawn, with these changes:
- **The pen** moved in from the shore. Oscar: "the sheep pen is partly outside the island".
- **The ways and the bridges:** every way meets its bridge or the jetty at a landing of trodden earth as wide as the
  planks, cut along the shore. Oscar: "either they should touch or not, but now one doesnt and the other overlaps the bridge".
- **No groves along the south shore** (south-west, south-east). From the camera they stood in front of her.
- **The pasture's fence** is cut from card: low pointed posts and two rails. It is solid, with a gate on the north side facing the lane.

Not changed: the mountain, the pool, the hill, the giant, the nest, the kite, the bridges' own planks.

## Later the same day

- **The mountain** has three tiers instead of five, and no stairs.
  - The first tier is as tall as the waterfall, so the water comes over its lip and runs down the whole face into the pool.
  - She climbs small stones stuck to the rock (`climbwall.js`), three walls zigzagging up to the nest: a tap and she
    climbs by herself, and holding up or down steers her.
  - From up there, a tap on anything lower takes her down wall by wall.
  - Oscar: "the stairs up to the mountain are annoying and we flicker through them"; "the first climb can also be like
    the entire height of the waterfall".
- **The bridges and the jetty** run into notches cut out of the island's edge, with two steps of the bridge's own wood up to the grass; each way begins there as wide as the planks and narrows to its own width.
  Oscar: "cut out some part from the land".
- **The flute player** moved off the hill to the open lawn in the east, by the sleeping giant. There is room there for
  her and the animals to sit round him. Oscar: "im sure there's a better spot on the island for him and us to sit".
- **The balloon** is two flat paper cards: the envelope with its ropes, and the basket's front, which she stands behind.

## From the plan

From the old plan, moved here on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The meadow (`wei`): built as a first pass

Not a port. East over the long bridge the brambles shut. A wide meadow of flowers with a windy hill on two levels (**the kite** lies on its top: run and it climbs, on the hill the wind holds it), **the balloon on a rope** at the back (up she goes and the camera pulls far back until the islands lie below like models), the waterfall with its pool and five stepping stones that each sing a note (she hops from stone to stone), the otter in the pool, dandelion clocks to blow, the sheep's pasture (puff, then the wool flies) with a lamb, the bakery with the baker outside (he hands her a bun to give away), the painter at her easel by the pool (tap by tap: strokes, a rainbow, a unicorn). To come: the inside of the bakery, the cave behind the waterfall, bees, a bridge south to the beach (the path already ends there).
