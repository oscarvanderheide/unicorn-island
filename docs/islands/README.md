# The islands

Each island has one page. It says how the place should feel, what the girls do there for the story, what there is just to play, and what
stands where now. **Read it before you change anything there, and keep it as it is now, not as a diary.**

| Set | Island | Page | Reached by |
| --- | --- | --- | --- |
| `dorp` | the village, where it starts | [dorp.md](dorp.md) | home |
| `bos` | the forest | [bos.md](bos.md) | the drawbridge from the village |
| `wei` | the meadow | [wei.md](wei.md) | the bridge with the giant pumpkin |
| `strand` | the beach | [strand.md](strand.md) | the bridge with the gap, with the baby unicorn |
| `regenboog` | the fair | [regenboog.md](regenboog.md) | the boat and the seven rings |
| `kasteel` | the castle | [kasteel.md](kasteel.md) | only by air |
| `sneeuw` | the snow island, a bonus | [sneeuw.md](sneeuw.md) | only by air |
| `palm` | the palm island, a bonus | [palm.md](palm.md) | the boat, after the fair |
| `duikboot` | the submarine, a bonus | [duikboot.md](duikboot.md) | only by air |
| `verkeer` | the traffic town, a bonus | [verkeer.md](verkeer.md) | only by air |
| `ziekenhuis` | the hospital with the scanner, a secret | [ziekenhuis.md](ziekenhuis.md) | only by air |
| `raket` | the rocket to the moon, a bonus | no page; the top of `game/set-raket.js` and `set-maan.js` | only by air |

The files ending in `-plan.md` tell how a part was designed and built. The island's page names the ones that still hold.
Earlier layouts are in [history](../history/).

**Jetties and the boat** (`boat.js`, `jetty.js`): the village, the forest, the meadow, the beach and the fair have a jetty for the boat, and so has the palm island; the
castle and the other bonus islands have none (the submarine's jetty is only for the submarine). If she stands on any of these jetties, anywhere on
the planks, the boat rows in from the sea to fetch her. She has to know it is coming from the first moment: the brass bell on its bow rings, and there it is
at the edge of the picture, coming in unhurried. Her sister and her unicorn step in with her, at every jetty (only while the fair rises and is
played are they not there). It comes to the beach as soon as it has its oar, to the other islands only
once she has been on the fair, so it never turns up before the story has given it. A jetty's planks need a floor that comes
before any floor that says "no ground here" (a stream, the sea beside the farm), or she cannot walk out to the boat.

**The sea map in the boat** (`seamap.js`): once the star is hers, while she sails, a map in the bottom left corner. It must be hardly there: no frame, no
colours, no marks, only pale shapes in a thin mist on the sea itself (`FAINT` makes it fainter still, 0 takes it away). Mist lies over everything but the
islands she has stood on; the five of the story are always clear, the others once she has been there (`gear.been`). It never shows where to go: an island she
has not been to is not drawn at all. A tiny boat is where she is. It is gone in films and when the camera shows something.

**What floats in the sea** (`afloat.js`): the boat never goes through anything, and nothing stops it dead: she is led round it, and glides along its
side. Whatever is put in the water where the boat can come (a boat, a whale, a sandbank, a buoy) adds itself to `S.shared.afloat`. What moves by
itself waits while she is close. Nothing goes round before a jetty: there the boat comes in by itself.

**Sitting in the boat** (`SEATS` in `boat.js`): one behind the other. A bench cuts through a card that stands in its middle: from behind their legs are
not drawn, from the front they sit on its front edge with their shins before it.

## What an island's page looks like

1. **How it feels**, in a few lines. What to keep, and what would spoil it.
2. **The story here**, in short numbered beats: what she sees, what she does, what changes. In italics who thinks what in a thought bubble.
   No bubble is also worth writing down.
3. **Just to play:** what there is with no reason at all.
4. **Areas now**, the table that `placing-things` asks for: the real place, who keeps it, its groups, what is left open.
5. What came out of playing it, as long as it still holds, written as plain rules.

Where it says that something is Claude's, it has not been decided, and it is easy to change.

## The map

```sh
SETS=wei node cdp.mjs tests/t-paper-map.mjs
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
ground (a tree in the mountain). The map is in the world's measure; a set's own measure starts at its `ORIGIN` in `game/lands.js`. In the page, `__p.map()` turns the camera to look down; `__p.map(false)` gives it back.

Trees and figures are cards that turn to the game's camera, so from above you mostly see their shadows. The labels show
where they stand.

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
- **Higher than she flies:** in the air she is 4.2 over the ground, clear of ordinary trees. Whatever stands higher than that, and is not too high to go over, says so where it
  is built with `S.peak(outline or [x, z, radius], top)` (`game/peaks.js`): she rises over it by herself and sinks again after it, the camera with
  her. A roof she can stand under (the big tent, the treehouse) gets `true` as a third: from there she goes out first, just off the ground, and then up.
  Leave out what ducks away while she flies. `tests/tools/tall-things.mjs` lists what she would still fly through, `SET=<island> node cdp.mjs tests/t-flyover.mjs`
  flies over it. The roller coaster alone is far too high: it slides into the sea as she comes near.
- **Bridges and jetties:** where one meets the land, cut a notch out of the island's edge as wide as the planks, about
  a step deep. The deck runs into it at its own height, with two treads of the bridge's own wood up to the grass. The way
  starts there as wide as the planks and narrows softly to its own width. The meadow does this (`NOTCHES` in
  `set-wei.js`). Not loose planks lying on the grass, not a bare rectangle cut, not a path narrower than the bridge (each of these was tried and turned down).
- **Heights are climbed, not stair-stepped,** where it is a mountain or a cliff: stones on the rock (`climbwall.js`). A
  waterfall runs down a face it touches.
- **Things are flat paper:** a new prop is cut from card (`cut.js` drawings as figures, `card()` pieces), not a 3D solid.
- **The camera sets off early** (`shotAhead` in `game/paper.js`): a shot begins 1.2 seconds before she walks into its zone, so draw a zone where the place really begins, not wider to
  make up for a late camera. Shots with `soft` or `hold` wait until she is there.
- **A tap brings her there** where the set says `comes: true` (or `'level'` on an island with ledges and water). Ground where she would be out of sight and has nothing to do is closed by a hedge or a fence, and by `shut(S, outline)` from the air.
- **Check from both sides:** the map for the layout, and the place shots at 750 × 313 (`tests/t-paper-placelook.mjs`) for what the camera sees.

## How an island is laid out anew

1. The feeling first, in a sentence or two. Then **landmarks** (three to five things you see from far away), **zones** (what belongs together
   stands together), **ways** (each from somewhere to somewhere), **height** (rising towards the back and the landmarks), and what must stay for the
   story, the toys and the tests. The skills `island-design` and `placing-things` say how.
2. Draw one or two layouts on the map. The owner picks one or scribbles on it.
3. Build it. Toys and story spots are moved, never dropped; their cameras, places and tests move with them.
4. Make the map again (its report should be quiet), take the place shots, look at them once, then ship (skill `testing`).
5. Write the island's page anew, and move what no longer holds to `docs/history/`.

## Sound effects

Shared interaction sounds live in `game/recordings.js`. The stage loads them on first audio use. The original cues cover loading and browsers without AAC. Volume follows the existing movement and distance cues. An identical recording already playing cannot start again until it ends.

Shared clicks, pops and squeaks use quiet recordings once decoded. For a recognisable material, use the matching cue in
`touches` in `game/recordings.js`. Real paper (a letter, a newspaper, a map, a parcel) and footsteps come from
`game/paper-sound.js`, made by code: a floor sounds under her feet when it has a `tread` (`S.floor(...).tread = 'wood'`, `'sand'`),
and wherever `prints` leaves footprints. For example, turning an album page uses `page`, pulling up a flower uses `pluck`,
and a soap bubble uses `bubblePop`. Keep the timing and pitches of puzzle notes.
