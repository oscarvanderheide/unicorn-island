# Designing an island

Oscar, 2026-12-01: "the paths sometimes feel random. The placement of the patches of grass or flower beds feels random.
Some areas perhaps could benefit from like little hills to make it feel less flat ... how to get a better, more coherent
and unique feel for each island."

The islands grew one wish at a time: each new thing was put where there was room and checked in a shot of its own spot.
Nobody looked at an island whole. From now on an island is laid out **on its map first**, against a brief, and only then
built.

This page is for laying out a whole island. For adding or moving things on one, and for what belongs next to what, load the
`placing-things` skill (`.claude/skills/placing-things/SKILL.md`). It keeps a short table, "Areas now", near the top of each
island's note.

## The map

```sh
SERVE=<port> PORT=<cdp port> SETS=wei node cdp.mjs tests/t-paper-map.mjs
```

For each set it keeps, in `tmp-shots/`:

- `map-<set>.png`: the island from straight above, north up, with a grid in the world's measure (every 5 steps). This is
  the one to scribble on.
- `map-<set>-labels.png`: the same with floors (dashed: where she walks; blue dotted: water she swims in), named places
  (blue), figures (pink), trees (green), round props (brown rings), camera zones (purple), doors (orange). The pieces of
  flat card the report names are outlined in red with their number, and things standing against higher ground have a red ring.
- `map-<set>.json`: all of it as data.

It also prints what runs into each other: flat card on one level partly over other flat card (a pasture over a bed; a
piece lying wholly inside another, a bed in its field, is fine), and trees, figures and props standing against higher
ground (a tree in the mountain). In the page, `__p.map()` turns the camera to look down; `__p.map(false)` gives it back.

Trees and figures are cards that turn to the game's camera, so from above you mostly see their shadows. The labels show
where they stand.

## The brief, one per island (`<set>.md` here)

Write it before moving anything:

1. **One idea** in one sentence. Everything on the island serves it or goes.
2. **Landmarks**: three to five things you can see from far away. They give the island its shape.
3. **Zones**: which part is for what. Things that belong together stand together.
4. **Paths**: one main way from the arrival to the main landmark; branches each end *at* something. Stepping stones only
   where you would really step: over water, through a garden, up to a door.
5. **Height**: where the land rises and why. It rises towards the back and the landmarks and frames the camera's view.
6. **What must stay**: what the story, the coins, the toys and the tests depend on, and where it may move to.

## Rules of layout

- **Every path goes from somewhere to somewhere.** None ends at bare lawn or at the shore without a jetty or a bridge.
- **A patch belongs to something:**
  - fields by the farm, in a quilt that touches along its hedgerows;
  - flowers by a house or a bench;
  - wild flowers on slopes and edges.
  
  Patches never partly overlap. They share an edge, or have lawn between them.
- **Margins:** nothing stands against a cliff, the water's edge or a house wall unless it leans there on purpose. Keep
  about one step free.
- **Tall at the back, low in front.** The camera looks north, so trees, bales and houses go north of what she does there.
  A figure stands beside what it works at, turned to it. Nobody stands with their back to their own thing.
- **Rooms of lawn.** Open lawn between the groups is part of the design, not space left over.
- **Height:** she steps up anything up to 0.34 by herself (`paper.js`, the walk's step test), so low rises (about 0.15–0.3)
  need no stairs and can be walked over anywhere. Higher tiers need card steps. Use rises at the edges and the back, not in
  the middle of a walking lane.
- **Bridges and jetties:** where one meets the land, cut a notch out of the island's edge as wide as the planks, about
  a step deep. The deck runs into it at its own height, with two treads of the bridge's own wood up to the grass. The way
  starts there as wide as the planks and narrows softly to its own width. The meadow does this (`NOTCHES` in
  `set-wei.js`). Not loose planks lying on the grass, not a bare rectangle cut, not a path narrower than the bridge (Oscar
  turned down each).
- **Heights are climbed, not stair-stepped,** where it is a mountain or a cliff: stones on the rock (`climbwall.js`). A
  waterfall runs down a face it touches.
- **Things are flat paper:** a new prop is cut from card (`cut.js` drawings as figures, `card()` pieces), not a 3D solid.
- **Check from both sides:** the map for the layout, and the place shots at 750 × 313 (`tests/t-paper-placelook.mjs`,
  `/paper-look`) for what the camera sees.

## How an island is redone

1. Make the map and an inventory (`<set>.md`: what is there, what must stay).
2. Write the brief, and draw one or two layouts on the map.
3. Oscar picks one or scribbles on it.
4. Rebuild the layout. Toys and story spots are moved, never dropped. Their cameras, places and tests move with them.
5. Make the map again (the report should be quiet), take the place shots, run `/paper-look`, then ship.

The meadow (`wei.md`) is the first.
