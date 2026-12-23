# The meadow's east: gorge, waterfall, tall mountain (built 2026-12-22)

Oscar, 2026-12-22: "when we progress east from the farmland, there are mountains with like a very narrow path with water,
and we have to cross it with the stepping stones, and then we really get into the mountain area. And the camera should
really get sort of close and behind us, such that when we exit the narrow passage, we can look up and we see the very tall
mountain. And maybe we can add some fun things to climb it, because now it's maybe a little bit too easy ... maybe something
that we exit through the waterfall in the narrow passage ... There's enough room, but not too large that it feels like the
empty plot with nothing to do." Later that day: he doubted the waterfall could be made to work, and "we already have a
zipline ... if you have another fun alternative thats also fine". What the pieces are is Claude's.

Coordinates are the set's own (world = set + (44.15, 1.53)). It replaces the rock valley and the waterfall basin of
`wei-v2-plan.md`; the corn, the ewe's patch and the farm stay as they are there.

## The beats

| Place | What happens | Camera |
| --- | --- | --- |
| Gorge, x 32.6 to 45.9 (`gorge.js` hopWay) | Rock walls on both sides, a stream on its floor, fourteen stones. Each sings a note; walked in order they play "Twinkle, twinkle". Off the stones there is no floor. A push along the row keeps her to its middle (`S.guide`) | `kloof`: low, close behind her, looking east |
| Waterfall, x 45.9 (`gorge.js` curtain, waterWipe) | Running water off a rock arch. It parts round her; water falls over the whole picture, and behind it the camera changes sides | cut behind the water, both ways |
| First look | A few seconds from far back and low, the whole mountain over her, then in to her | `uitzicht`, widened by `S.lens` |
| Basin, x 46 to 62, z -5 to 10 | The painter, the otter's tarn, the sleeping giant on the south grass, dandelion clocks, poppies | `kom`; `reus` close at the giant |
| First ledge, 3.2 high | Climbing wall 1 up its west half; the rope bridge over the chasm to the east half, where the goat lives | `berg1` |
| The monkeys' rock (`monkeys.js`) | A family of four on the west half and over the chasm; the east half is the goat's. The mimic's shelf on the first face, east of wall 1; the mother and her little one at the foot of the second face; the swinger's old branch and vine behind the rope bridge | none of their own |
| The bell's cave (`flowercave.js`) | On the first ledge, west half, in the rock behind the monkeys' mother: long bellflowers from the rim down to the grass hide its mouth. Now and then they stir and a gold glint slips out, more often the longer she is there; they part when she is close, and a tap on them takes her in (`set-grot.js`, door `belgrot`) | `berg1` |
| Second ledge, 6.4 | Wall 2 up its east half; back west over two rock pillars; five coins there | `berg2` |
| Third ledge 9.4, top 12.2 | Walls 3 and 4; the nest | `berg2`, `top` |
| The way down (`peak.js` waterSlide) | From the spring on the top, a wooden flume with running water, round the mountain's east side, SPLASH into the tarn, her unicorn after her | the slide's own |

The crags with snow behind the ledges (`peak.js` crags) are what makes the four ledges one mountain. The old top was 8.2 high.

## What grows on the rocks (`alpine.js`, 2026-12-22)

Oscar: "the mountains look kinda bland. Could have some flowers or grassy things or other decorations". What and where is
Claude's; each kind stands in patches placed by hand (`set-wei.js`, "the mountain's own planting"):

- Grass hangs over every rim in uneven tongues, so a ledge is green from below too; only a stub at the climbing walls.
- Thin layers of other rock run round the faces.
- Bellflowers (lilac, pink, white) hang from rims, cushions of small flowers sit on little stone shelves, ferns stand at the
  water in the gorge. In the gorge they turn west, to her and the camera.
- Alpine roses on the first ledges and gentians higher up: both can be picked. Small umbrella trees in the ledges' back
  corners and on the ridge's skyline. Grass climbs the feet of the folded peaks.
- Kept clear: the climbing walls, the bridge's ends, the pillars, the goat's spots, the slide.

## The monkeys (2026-12-23)

Oscar: "several monkeys there, because they are good climbers and they can sort of also climb the mountain." Four, as one family;
who does what is Claude's (`docs/characters.md`). Kept clear of them: the climbing walls, the way from wall 1 to the bridge, the
bridge, the pillars, the coins, the flume, the goat's shelves, the top. On the rock a hand is always on a knob of stone and the card
stands square to the face (`climber` in `monkeys.js`): new holds go in the lists of knobs. All drawings: `game/monkeys.html`.
Test: `ONLY=mimic|climb|swing|mum|kid|place node cdp.mjs tests/t-wei-monkeys.mjs`.

## The bell's cave moved (2026-12-23)

It was in a niche in the gorge, just before the waterfall. Oscar: "looks weird when camera is behind ... too easy in fact, yet its
kinda awkard to reach and just feels wrong to have a treasure chest there". The new spot is Claude's: off the way from wall 1 to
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

## 2026-12-22, evening: both ways through the gorge

The camera looks the way she goes: west again when she turns back, with the stones ahead of her, and a tap at her own feet takes
her two stones back. The water curtain is not drawn while it hangs between her and the camera. The sleeping giant has routes
round him from every side, and a shot from behind him (`reusachter`).
