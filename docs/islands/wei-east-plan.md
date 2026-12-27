# The meadow's east: gorge, waterfall, tall mountain (built 2026-12-22)

East of the farm lie mountains with a very narrow passage with water, crossed on stepping stones, and then the real
mountain area begins. The camera is close behind her, so that when she leaves the passage she looks up at a very tall mountain. Fun and less easy things to climb. Perhaps she leaves the passage through a waterfall. Enough room, but no empty plot with nothing to do. As there is a zipline already, the way down is something else. What the pieces are is Claude's.

Coordinates are the set's own (world = set + (44.15, 1.53)). It replaces the rock valley and the waterfall basin of
`wei-v2-plan.md`; the corn, the ewe's patch and the farm stay as they are there.

## The beats

| Place | What happens | Camera |
| --- | --- | --- |
| Gorge, x 32.6 to 45.9 (`gorge.js` hopWay) | Rock walls on both sides, a stream on its floor, fourteen stones. Each sings a note; walked in order they play "Twinkle, twinkle". Off the stones there is no floor. A push along the row keeps her to its middle (`S.guide`) | `kloof`: close behind her on the gorge's middle line, see below |
| Waterfall, x 45.9 (`gorge.js` curtain) | Running water off a rock arch. It is drawn aside like a curtain as she comes, and stays open until the camera is through after her | no cut: it follows her through |
| First look | Out of the water the camera sinks low beside her and looks up along the mountain, then draws back as she walks on | `uitzicht`, by `eastcam.js` |
| Basin, x 46 to 62, z -5 to 10 | The otter's tarn, the sleeping giant on the south grass, dandelion clocks, poppies | `kom`: 12 steps off, a wide lens (42°), the mountain up to its top; `reus` close at the giant |
| First ledge, 3.2 high | Climbing wall 1 up its west half; the rope bridge over the chasm to the east half, where the goat lives | `berg1` |
| The monkeys' rock (`monkeys.js`) | A family of four on the west half and over the chasm; the east half is the goat's. The mimic's shelf on the first face, east of wall 1; the mother and her little one at the foot of the second face; the swinger's old branch and vine behind the rope bridge | none of their own |
| The bell's cave (`flowercave.js`) | On the first ledge, west half, in the rock behind the monkeys' mother: long bellflowers from the rim down to the grass hide its mouth. Now and then they stir and a gold glint slips out, more often the longer she is there; they part when she is close, and a tap on them takes her in (`set-grot.js`, door `belgrot`) | `berg1` |
| Second ledge, 6.4 | Wall 2 up its east half; back west over two needles of rock; five coins there; the painter at its west end | `berg2` |
| Third ledge 9.4, top 12.2 | Walls 3 and 4; the nest | `berg3`, `top` |
| The way down (`peak.js` waterSlide) | From the spring on the top, a wooden flume with running water, round the mountain's east side, SPLASH into the tarn, her unicorn after her | the slide's own |

The crags with snow behind the ledges (`peak.js` crags) are what makes the four ledges one mountain. The old top was 8.2 high.

## What grows on the rocks (`alpine.js`, 2026-12-22)

The mountains were bland and need flowers, grasses or other decoration. What and where is
Claude's; each kind stands in patches placed by hand (`set-wei.js`, "the mountain's own planting"):

- Grass hangs over every rim in uneven tongues, so a ledge is green from below too; only a stub at the climbing walls.
- Thin layers of other rock run round the faces.
- Bellflowers (lilac, pink, white) hang from rims, cushions of small flowers sit on little stone shelves, ferns stand at the
  water in the gorge. In the gorge they turn west, to her and the camera.
- Alpine roses on the first ledges and gentians higher up: both can be picked. Small umbrella trees in the ledges' back
  corners and on the ridge's skyline. Grass climbs the feet of the folded peaks.
- Kept clear: the climbing walls, the bridge's ends, the pillars, the goat's spots, the slide.

## The monkeys (2026-12-23)

Several monkeys, because they are good climbers. Four, as one family;
who does what is Claude's (`docs/characters.md`). Kept clear of them: the climbing walls, the way from wall 1 to the bridge, the
bridge, the pillars, the coins, the flume, the goat's shelves, the top. On the rock a hand is always on a knob of stone and the card
stands square to the face (`climber` in `monkeys.js`): new holds go in the lists of knobs. All drawings: `game/monkeys.html`.
The monkeys' places are numbers in `monkeys.js`: when the mountain is moved, they move with it (once they were left six steps behind, inside the rock).
Test: `ONLY=mimic|climb|swing|mum|kid|place node cdp.mjs tests/t-wei-monkeys.mjs`.

## The otter's and the goat's way (2026-12-25)

- The otter goes under and comes down the slide from the spring: the joke is that nobody sees how it got there. It never climbs up, no bubbles point the
  way, and the water lies still for about three seconds, long enough to wonder. While somebody is on the slide it stays under, and comes after them. Down it
  lies against the flume's near side, or the wood hides it from below. The camera stays where it is.
- The goat's shelves stand as far out as the rock behind its whole length does, its card is square to the rock up there, and it leaps
  outward round the rock's corner.
- Check: `PART=swing|goat|otter node cdp.mjs tests/t-wei-mountainlook.mjs`: strips, and how much of the animal is hidden in every frame.

## The tarn (`tarn.js`)

It has to read as water at one glance, and stay calm: three sheets of blue, darker to the middle, a few still slivers of light, a rim of flat grey stones.
Rocks and cotton grass stand only at the back, under the slope; one mat of water crowfoot floats in the east corner. Kept free: the slide's end, the spots where
the girls, the unicorn and the otter land, and the south side, where there are no stones either: that is the way out.

## The two needles (2026-12-25)

Two straight, bare poles in the chasm looked strange and dull. The mountain has split there, and the needles (`needles` in `peak.js`) are what
is left standing: broad feet that run into one another, a thin waist, a wider head with the ledges' own grass, layers and flowers. The west one
is 0.2 lower than the ledges and the east one 0.22 higher, a step apart in depth too, so she hops down and up (`up` of `hopWay`). A rock does
not dip under her. They stand behind the swinger's vine: nothing of them comes further south than z -10.6 above the first ledge.

**The unicorn on both rows.** It hops from stone to stone as she does, beside her and with her on its back (`S.hops`, set by
`hopWay`), and she keeps her seat. When she stops, it waits on the nearest free stone or on the bank, never over the drop or on
the water. Test: `tests/t-wei-unistones.mjs`.

## The bell's cave moved (2026-12-23)

It was in a niche in the gorge, just before the waterfall. That looked strange with the camera behind her, and was too easy to
find yet awkward to reach. The new spot is Claude's: off the way from wall 1 to
the bridge, in a face the camera always sees from the front. The gorge's niche is gone. Test: `ONLY=cave` of `tests/t-paper-bell.mjs`.

## Good to know

- The order of the floors matters (the first that holds a spot counts): stones, then the gorge's water (a floor that
  is nowhere), bridge and pillars (only near their own height), then rock.
- A tap on a wall or a ledge above sends her up by herself, over the bridge and the pillars (`upTo`, `across` in `set-wei.js`).
- The land has a bay south of the gorge's end (`lands.js`), so the camera that looks up stands over water, not in rock.
- `S.routes` lists the island's ways, for a tap further off than her own way-finding reaches.
- `kit.js` now guards every paper material against a pixel without a number: the glow smeared one into a white block.
- Test: `SPEED=1 node cdp.mjs tests/t-paper-east.mjs` (`ONLY=gorge,climb,slide`). At the usual test speed on a slow machine she
  steps past her goal and stands there; that is the test, not the game.

## Round the giant

The sleeping giant has routes round him from every side, and a shot from behind him (`reusachter`).

## The camera, stretch by stretch (2026-12-24)

Past the stone in the waterfall the camera was wrong, and in the mountains it was very low and showed the island's side. The camera
here is planned ahead and checked frame by frame. What went wrong: a
shot's distance came from the width of the picture, so in a squarer window it stood 1.7 times as far back, in the rock and under the
sea. Now it is a number of steps from her (`dist`), the same in every window. `eastcam.js`: her place on the way says where the
camera is, one table for each direction, and between two marks everything glides.

| Stretch | Going east | Coming back |
| --- | --- | --- |
| Farm to the mouth, x 22 to 32 | From the farm's picture down to right behind her, over the heads of the boys at their football | Behind her until the camera itself is out of the rocks, then up to the farm's picture |
| The stones, x 32 to 44 | 5 steps behind her, 2.5 high: the stones ahead, the waterfall at the end | The same, the farm at the end |
| Through the water, x 44 to 48 | Straight after her, through the opened water | The same |
| Out in the open, x 48 to 54 | Down to 0.9 high beside her, looking as far up the mountain as it can with her feet in the picture | From the basin's picture down behind her |
| Basin, from x 55 | `kom`: 12 steps back, the whole mountain over her | |

- She turns back in the open: it swings round her. She turns back within four steps of the waterfall or at the gorge's mouth: no room
  between the rocks, so a short dip to dark and it stands on her other side
  (not where both directions have nearly the same picture). Put down somewhere by a landing or a save, it is there at once. On her way
  from the water to the first wall it keeps east of the rock south of the arch.
- On each ledge (`berg1`, `berg1oost`, `berg2`, `berg2w`, `berg3`, `top`) it stands 10 steps off, between her and the next way up (coming
  up over the pillars, `berg2w` goes on to the third ledge and the top: its zone holds theirs).
- Check: `t-wei-eastfilm.mjs` (a filmstrip and every frame measured), `t-wei-ledges.mjs`; both in a 1150 x 820 window and at 750 x 313.

## Clicks and taps (2026-12-24)

On a laptop it was hard to get onto the stones, and on a ledge she often went back down. `S.screenTap` in
`set-wei.js` reads a tap by what it is roughly near, before the usual way-finding does:

- In the gorge: near a stone, that stone; the rock ahead, onwards; the waterfall or anything beyond it, right through to the first look.
- On a ledge: the ledge itself, walk there; a higher ledge or the direction of the next way on, that way; down only for a tap well
  below her feet on ground that is really lower. While climbing, one tap below her does not turn her round, holding it there does.
- Check with real mouse clicks: `PART=gorge|ledges node cdp.mjs tests/t-wei-clicks.mjs`.

## The stream (2026-12-24)

The water that ran south to the sea looked wrong, land turning into water at once. Now it comes from somewhere and goes
somewhere. A spring at the foot of the ridge's highest crag, a brook over the ridge's grass, a step down onto the arch, and over its
edge: the waterfall. From the pool under it through the gorge, out of the mouth in a bend round the rock's foot, over a sill into the
sea in a small cove (`weiLand` in `lands.js`). It lies in a bed cut 0.15 into the land (`BED`, `STREAM` in `set-wei.js`), with a dry strip of
gravel, some boulders and golden grass on the west bank. No floor on it but the stones.

The rope bridge: its outer planks lie on the rock and the posts stand on it; `ropeBridge` finds the ledges' edges itself (`o.ledges`).
