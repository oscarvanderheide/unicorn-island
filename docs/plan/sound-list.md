# Every sound to make

Belongs to [sound.md](sound.md): the feel, the style lines, loudness, file kinds and rounds are there. Read that first.

- **✓ `name`** in the last column: **already recorded and in the game**, as `game/sfx/name.m4a`. Do not make it again. One take is enough unless the row is heard
  all the time (`core`), then more takes of the same sound are welcome later. Rows without ✓ still have to be made.
- **File**: a new sound goes in `game/sfx/<group>/`, the group is the heading. More takes are numbered: `hop-1.m4a`, `hop-2.m4a`.
- **s**: length in seconds, about. **×**: how many different takes. **C**: loudness class, S soft, N normal, B big.
- **Now / Where**: the made-up sound it replaces (a name in `const sfx`, `game/paper.js`), or the file in `game/` where it happens.
- **Animals** come with the animal style line, **people** with the people line, all else with the effects line, unless a row says otherwise.
- **No row of its own?** Then the shared one: a person uses `people`, a monkey anywhere `monkey`, small birds `nestling`, crabs `crab`, horses `horse`.
  Butterflies, snails and caterpillars stay silent.
- **No tune for things.** What she pushes, throws, rolls or walks over sounds like its material: wood, straw, water, paper. Never a note, a scale or a jingle, and no
  musical planks. Notes belong to musicians, musical toys and the puzzles that already have them.
- Who the animals and people are and what they do: [characters.md](../characters.md). Look someone up there before making their sound.

- **✓ by code**: made by `game/paper-sound.js`, no recording needed.

## core: what is heard everywhere

These replace the general sounds, so they are worth the most time.

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `step-grass` | small bare foot on short grass | 0.2 | 6 | S | none |
| `step-wood` | small shoe on a plank, hollow | 0.2 | 6 | S | `step` ✓ by code |
| `step-sand` | foot in dry sand, a little shuffle | 0.25 | 6 | S | none ✓ by code |
| `step-snow` | small boot in fresh snow, soft creak | 0.3 | 6 | S | none ✓ by code |
| `step-stone` | soft shoe on cobbles | 0.2 | 6 | S | none |
| `step-leaves` | foot through dry leaves | 0.35 | 6 | S | `rustle` in `leafpile.js` ✓ by code |
| `step-water` | foot in ankle-deep water | 0.35 | 5 | S | `splash`, softly |
| `hop` | a light hop: a breath of cloth, soft landing on card | 0.25 | 6 | S | `hop` |
| `tap` | a finger on thick paper, small and round | 0.1 | 5 | S | `click` ✓ `switcher` |
| `tap-wood` | a small wooden block on a table, hollow | 0.12 | 3 | S | `woodTap` ✓ `woodtap` |
| `tap-stone` | two smooth pebbles, once | 0.12 | 3 | S | `stone` ✓ `stone` |
| `cloth` | a hand over thick cotton; a cloth pulled straight | 0.4 | 3 | S | `cloth` ✓ `cloth` |
| `tick` | a fingernail on wood, tiny | 0.05 | 4 | S | `tick` |
| `peep` | a tiny friendly wooden squeak, for small things that answer | 0.15 | 6 | S | `peep` |
| `reward` | four soft harp notes going up, warm and low, the last rings. No sparkle. Notes C4 E4 G4 C5 | 1.5 | 3 | N | `chime` |
| `reward-small` | two soft marimba notes up, G4 C5 | 0.6 | 3 | S | `chime` for small things |
| `ding` | one small brass bell, tapped with a felt hammer | 0.8 | 2 | S | `ding` |
| `coin` | one wooden coin laid on another | 0.3 | 4 | S | `chime` at a coin |
| `boing` | a wooden ruler plucked on the edge of a table, short, dry | 0.4 | 5 | N | `boing` |
| `thud` | a cushion falling on a wooden floor | 0.3 | 5 | N | `thud` ✓ `thud` |
| `thud-big` | a mattress falling on a wooden floor, round and deep | 0.6 | 3 | B | `rumble`, `thud` for big ones |
| `rumble` | heavy stone moving slowly, far beneath | 2 | 2 | B | `rumble` |
| `pop` | a finger out of a bottle, small | 0.12 | 6 | S | `pop` ✓ `puffpop` |
| `puff` | a puff of flour from a cloth | 0.4 | 4 | S | `puff` |
| `swish` | a sheet of paper through the air | 0.3 | 5 | S | `swish` ✓ `swish` |
| `whoosh` | a big sheet of card swung round, slow, no whistle | 0.7 | 4 | N | `whoosh` |
| `flutter` | paper flaps moving fast, like a small bird's wings | 0.5 | 5 | S | `flutter` ✓ `flutter` |
| `rustle` | a hand through a leafy branch | 0.5 | 6 | S | `rustle` ✓ `rustle` |
| `paper` | thick paper being folded | 0.5 | 4 | S | `page` ✓ `paper` |
| `confetti` | a handful of paper bits thrown up and coming down | 1.2 | 3 | S | none |
| `splash-small` | a pebble into a pond | 0.5 | 5 | N | `splash`, small ✓ `splash` |
| `splash-big` | somebody jumps in water, cheerful | 1 | 4 | N | `splash`, big |
| `drip` | one drop into still water | 0.3 | 5 | S | none |
| `bubble` | a few round bubbles under water | 0.5 | 5 | S | `blub` ✓ `blub` |
| `squeak` | a wet finger over a balloon, short | 0.25 | 5 | S | `squeak` ✓ `squeezetoy` |
| `creak` | an old wooden hinge, slowly | 0.8 | 4 | N | `creak` ✓ `hinge` |
| `door-open`, `door-close` | a small wooden door with a latch | 0.6 | 2 | N | `door` ✓ `open`, ✓ `close` |
| `knock` | knuckle on a wooden door, once | 0.15 | 5 | N | `knock` ✓ `knock` |
| `bonk` | a wooden spoon on an upturned tin bucket | 0.4 | 4 | N | `bonk` |
| `rattle` | wooden beads in a box | 0.6 | 3 | S | `rattle` |
| `whirr` | a wooden top spinning down | 1 | 3 | S | `whirr` |
| `clink` | two small glasses | 0.4 | 3 | S | `clink` ✓ `glass` |
| `clang` | a small copper pan, muffled with a cloth | 0.7 | 3 | N | `clang` ✓ `brass` |
| `jingle` | a small ring of keys | 0.6 | 3 | S | `jingle` |
| `whistle-down` | a slide whistle played softly, high to low | 1.2 | 2 | N | `whistle` |
| `munch` | three bites of a crisp apple | 0.7 | 4 | S | `munch` ✓ `munch` |
| `nibble` | very small quick teeth on a carrot | 0.4 | 4 | S | `nibble` |
| `gulp` | one swallow | 0.4 | 3 | S | `gulp` ✓ `gulp` |
| `lick` | one lick at a lolly | 0.3 | 3 | S | `lick` |
| `camera` | an old camera's shutter, soft | 0.25 | 2 | S | `shutter` ✓ `shutter` |
| `film-open` | a heavy page turned slowly: a story moment begins | 0.8 | 2 | S | none |
| `think` | a thought bubble appears: a soft breath in and one low kalimba note | 0.6 | 4 | S | `bubble.js` |
| `gift` | a paper parcel opens: ribbon, paper, lid | 1.2 | 2 | N | `potion.js`, `gear.js` |
| `sigh` | a small breath out, that was that. No voice in it | 0.8 | 3 | S | `sigh` |
| `lantern-on`, `lantern-off` | a match and a small flame; a flame blown out | 0.6 | 2 | S | `props.js` |

## unicorn: her baby, and mama

The baby is heard more than anyone, so a wrong voice is worse than none. **Two auditions were rejected: the whinny startles and the snorts are uncanny.** Begin again with the
quietest: `baby-snuffle` and `baby-sleep`, a tiny warm nuzzle and a sleepy breath. Only when those are liked, the rest, built from the same soft breath: no whinny
on top, no snort. Until then the game stays as it is, and silence is fine. Mama may sound like a mare. Animal line.

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `baby-hello` | a tiny warm breath through the nose, going up, almost no voice | 0.5 | 6 | S | `neigh` |
| `baby-happy` | three quick soft breaths, a very small hum in the last | 0.7 | 6 | S | `neigh`, `heehee` |
| `baby-ask` | a soft hum with the mouth shut, like a question | 0.5 | 4 | S | `neigh` |
| `baby-sad` | a long soft breath out through the nose, falling | 1 | 3 | N | `mamafly.js` |
| `baby-scared` | a breath held, and one small step back | 0.5 | 3 | S | `unipet.js` |
| `baby-snuffle` | sniffs at something with a soft nose | 0.6 | 4 | S | `sniff` |
| `baby-sneeze` | the tiniest sneeze | 0.5 | 3 | N | none |
| `baby-sleep` | slow breathing of a sleeping foal | 3 | 2 | S | none |
| `baby-laugh` | being scratched: lips flapping, contented | 0.8 | 3 | N | `unipet.js` |
| `hoof-grass` | one small hoof on grass | 0.15 | 6 | S | none |
| `hoof-hard` | one small hoof on wood or stone, hollow like half a coconut | 0.15 | 6 | S | none |
| `wing-beat` | one slow beat of paper wings, a soft push of air | 0.6 | 6 | S | `flutter` |
| `take-off` | three quick beats, then the ground lets go | 1.4 | 2 | N | `whoosh`, `neigh` |
| `landing` | a flutter, four small hooves | 0.9 | 3 | N | `thud` |
| `egg-knock` | a small beak-like knock from inside an egg | 0.2 | 4 | S | `hatchegg.js` |
| `egg-crack` | thick eggshell cracks, a small piece falls | 0.5 | 4 | N | `hatchegg.js` |
| `egg-hop` | the egg hops along: a smooth hollow "tok" | 0.2 | 4 | S | `hop` |
| `shell-leap` | she leaps up out of the open shell: it rocks, a soft landing on straw | 0.9 | 2 | N | `hatchegg.js` |
| `loose-board` | a loose board drops out of the broken bridge, and a splash below | 1.2 | 1 | N | `leapidea.js`, `brokenbridge.js` |
| `big-leap` | a run-up over planks, a long moment of nothing, four small hooves on wood | 1.8 | 1 | N | `leapidea.js` |
| `mama-call` | a grown mare, low and tender, from far off | 1.8 | 2 | N | `neigh` low |
| `mama-soft` | a mare's low nicker to her foal | 1 | 4 | N | `mamacare.js` |
| `mama-wing` | one beat of very big wings | 1 | 3 | N | none |

## people: voices without words

Also for everyone who has no row of their own. Three sorts, each as its own file: `-child`, `-woman`, `-man`.

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `hello-child`, `hello-woman`, `hello-man` | a friendly "mm-hm!", going up | 0.5 | 4 | N | `hello` |
| `hm-child`, `hm-woman`, `hm-man` | thinking: "hmm…" with the mouth shut | 0.9 | 3 | S | `hum` |
| `laugh-child`, `laugh-woman`, `laugh-man` | a short real chuckle, not at anybody | 0.9 | 4 | N | `giggle`, `hoho` |
| `giggle-big`, `giggle-small` | the two sisters, 7 and 4: a giggle held in | 0.8 | 5 | N | `giggle` |
| `effort-child` | "hup": pulling or climbing | 0.3 | 4 | S | none |
| `wow-child` | a breath in, full of wonder | 0.6 | 3 | S | none |
| `no-thanks` | "uh-uh", kindly | 0.5 | 3 | N | `nope` |
| `yum` | "mmm" | 0.7 | 4 | N | `yum` |
| `yawn-child`, `yawn-man` | a yawn | 1.4 | 2 | N | `yawn` |
| `sneeze-child`, `sneeze-man` | sniff, sniff, a soft atchoo | 1 | 2 | N | `sneeze` |
| `sniff` | two short sniffs | 0.4 | 3 | S | `sniff` |
| `snore` | a comfortable snore, breath in, breath out | 2.5 | 3 | S | `snore` |
| `burp` | a small satisfied burp, rather neat | 0.4 | 3 | N | `burp` |
| `spit` | "ptoo" | 0.2 | 2 | S | `ptoo` |
| `clap` | four or five people clap for a moment, indoors | 1.5 | 2 | N | `clap` ✓ `clap` |
| `cheer` | six people, wordless and glad, not a stadium | 1.5 | 3 | N | `cheer` |
| `ooh` | the same six are amazed | 1.2 | 2 | N | none |
| `shiver` | two children shiver: "brrr", teeth shut, cosy rather than sad | 0.9 | 2 | S | `shednight.js` |

## air: background sounds, looped

Background style line. Each is 30 to 45 s, stereo, one take. Where two hold at once, the nearest is loudest and there are never more than three.

| File | Sound | Where |
| --- | --- | --- |
| `village-day` | a soft morning, a few sparrows far off, a light breeze | village, castle court |
| `wood-day` | tall trees moving slowly, a wood pigeon and a tit very far away | forest |
| `wood-night` | a still wood by night, one cricket, a leaf falls | forest by night |
| `evening` | crickets in grass, soft and warm | every other island in the evening |
| `corn` | wind through tall dry corn, close on both sides | meadow, in the corn |
| `field` | open field in the sun, a lark far up, insects | meadow, farm |
| `height` | soft round wind high up, no howling | mountain, lighthouse, tower's top |
| `dune-wind` | a sea breeze through dune grass, the surf very far down | the dune's first top |
| `waves` | small waves running out on sand, slow, with rests | down by the water, everywhere. Now `startWash` |
| `planks-sea` | water lapping under a wooden jetty | jetties, the boat |
| `brook` | a shallow brook over pebbles | village brook, meadow stream |
| `pond` | nearly still water, a reed now and then | duck pond, swan lake, tarn |
| `waterfall` | a small waterfall, soft and low, not hissing | gorge, castle falls, waterworks |
| `fountain` | a small village fountain | village square, castle court |
| `garden` | walled garden in the mist, one blackbird far off | castle's gardens |
| `cave` | a dry quiet cave, a drop now and then | egg's cave, bell's cave, swans' tunnel |
| `room` | a quiet wooden room, almost nothing | her house, shop, cabins, hut |
| `hall` | a large stone hall, almost nothing | castle inside |
| `fire` | a small wood fire crackling | cabin, witch's pot, Santa's house, dragon's cave |
| `snow-air` | muffled winter quiet, a little powder snow falls | snow island |
| `under-water` | soft and dull beneath the surface, slow bubbles | diving |
| `deep` | deeper, darker, rounder, friendly | deep sea |
| `rain` | light rain on leaves and paper umbrellas | everywhere in the rain (not hiss) |
| `rain-roof` | steady soft rain on a wooden roof, heard from inside, warm and safe | the night in the pasture's shed |
| `straw-night` | large animals breathing slowly in hay, now and then a straw moves | the shed by night, `bedtime.js`, `shednight.js` |
| `snowfall` | the same place in falling snow: nearly nothing | the snow island's shower |
| `flight-wind` | wind past your ears on a warm day, gliding, no roar | flying |
| `open-sea` | small waves against a rowing boat, all round | the voyage |
| `fair` | wooden wheels and ropes turning gently, no voices | castle's east wing |
| `jungle` | a small warm jungle under a thick roof of leaves: a drop, a far soft bird, no shrill insects | the new Candy Island's jungle |
| `white-hush` | paper snow has fallen on a town: nearly nothing, a sheet of card ticks now and then | its white street, before the surprise |
| `town-evening` | a small street in the evening, wares and lamps swing a little, no voices | the same street in colour |
| `garden-evening` | reeds, still water, a wooden wheel turning slowly | its garden |
| `barn` | a large quiet wooden barn, a big sheet of paper sways | its workshop |
| `bar` | a quiet beach bar: ice in a glass, a straw mat in the wind, no voices | by the beach bar |
| `space` | almost nothing: one's own calm breath in a helmet, a faint low hum | the moon |

## weather

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `gust` | one gust of wind comes by and goes, through trees | 3 | 4 | S | `gust`; also the bank of mist, `boslane.js` |
| `cloud-shake` | a small paper cloud shivers and lets go of its rain | 1.2 | 2 | N | `weather.js` |
| `puddle-jump` | two feet in a puddle, delighted | 0.7 | 5 | N | `rain.js` |
| `storm-far` | thunder a very long way off, round and low, like a barrel rolled over a loft. No crack | 3 | 3 | N | `shednight.js` |
| `first-drops` | the first six drops, one by one, on rock and cloth | 2 | 2 | S | `shednight.js` |
| `rainbow` | a slow harp glide on C D E G A, very soft | 2.5 | 1 | S | none |

## notes: single notes for musicians and toys

See "Notes" in sound.md. Name: `<instrument>-<note>.m4a`, such as `harp-C4.m4a`. One take. Class N.

| Instrument | Notes | Sound | Now |
| --- | --- | --- | --- |
| `harp` | C3 to C6 on C, E and G | small harp, fingertips | `PLAY.harp`, `harp` |
| `flute` | C5, G5, C6 | wooden flute, a little breath, 3 s | `PLAY.flute`, `flute` |
| `trumpet` | G4, C5, G5 | soft trumpet, felt mute, 3 s | `PLAY.trumpet`, `horn` |
| `guitar` | A2, C3, G3, C4, G4, C5 | nylon strings, thumb | `PLAY.guitar`, `strum` |
| `musicbox` | C4 to C7 on C, E and G | old music box, close, soft mechanism | `PLAY.musicbox` |
| `accordion` | C4, G4, C5, G5 | small accordion, one reed, 3 s | `PLAY.accordion`, `squeeze` |
| `organ` | G3, C4, G4, C5, G5, C6 | small street barrel organ, wooden pipes, a little breath, no tremble, 3 s | `PLAY.organ`, the bear at the fair, `fair-organ.js` |
| `marimba` | C4, G4, C5, G5, C6 | soft mallets. Stands in for every toy that plays a note now | `note` |
| `bells` | C4, G4, C5, G5 | hand bells with a felt clapper | orchestra (music box now) |
| `drum` | C3, E3, G3 | hand drum, clearly tuned | orchestra (guitar now), the parade's drum roll |
| `toadstool` | E4, G4, A4, B4, D5, E5 | a hollow wooden "poom" with a soft tail, clearly tuned | the forest's ring, `boswake.js` |
| `stone` | C4, G4, C5, G5 | stone struck by a wooden mallet, rings | gorge, cave puzzles |
| `coral` | C5, G5, C6 | glass rim under water, soft | the deep sea |
| `moon-stone` | C4, E4, G4, A4, C5 | a flat stone step that answers softly, felt mallet | the five moon stones, `fortuneisle.js` |
| `ice` | C5, G5, C6 | an icicle, tapped, short and clear but soft | snow island |
| `star` | C5, G5, C6 | very soft celesta, slow start | mama in the stars, `set-kasteeltoren.js` |
| `gong-small` | G3, D4 | small gong, soft beater | the drawbridge's chains, `ophaalbrug.js` |

Also here, not tuned: `accordion-wheeze` (out of breath, long and sagging, 1.6 s, 2 takes, `wheeze`), `accordion-fold` (closed with a sigh, 0.8 s),
`trumpet-wrong` (a trumpeter's failed try, soft and funny, 0.8 s, 3 takes, `toot`), `harp-no-strings` (a finger along bare wood, 0.5 s, 2 takes).

## village

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `dog-bark` | a small friendly dog, one bark | 0.3 | 4 | N | `bark`, `dog.js` ✓ `village/dog` |
| `dog-yip` | happy little yelp | 0.25 | 4 | N | `yip` |
| `dog-howl` | sings along with the accordion, badly and with love | 1.8 | 3 | N | `howl` |
| `dog-shake` | shakes itself dry, ears flapping | 1 | 2 | N | `brookplay.js` |
| `dog-pant` | pants, contented | 1.5 | 2 | S | `dog.js` |
| `sheep` | a grown sheep, short and dry | 0.8 | 4 | N | `bleat` ✓ `village/sheep` |
| `sheep-wool` | wet wool springs out all at once: a soft "floomp" | 0.4 | 2 | N | `critters2.js` ✓ `wool` |
| `hen` | a relaxed cluck, two or three notes | 0.6 | 5 | N | `cluck` ✓ `village/hen` |
| `hen-cross` | tells the girl off | 1.2 | 2 | N | `brookplay.js` |
| `duck` | one or two low quacks | 0.5 | 5 | N | `quack` ✓ `village/duck` |
| `duckling` | a tiny peep on the water | 0.25 | 6 | S | `pondfolk.js` ✓ `village/duckling` |
| `duck-dive` | goes under, tail last; comes up with a plop | 0.8 | 2 | N | `pondfolk.js` |
| `frog` | a pond frog, one round croak | 0.4 | 2 | N | the duck pond, on her head ✓ `frog` |
| `pigeon` | cooing, low and round | 1 | 4 | S | `pigeonman.js` ✓ `village/pigeon` |
| `pigeons-up` | five pigeons fly up | 1.2 | 3 | N | `flutter`, `walkfx.js` |
| `foal` | a foal, older and rougher than the unicorn, one per foal | 0.7 | 5 | N | `pen.js` ✓ `village/foal` |
| `cat` | a short soft meow | 0.5 | 4 | N | `meow` ✓ `village/cat` |
| `cat-purr` | purring, close by | 2.5 | 1 | S | `benchlife.js`, `set-kat.js` |
| `nestling` | hungry, tiny, not shrill | 0.3 | 5 | S | `nestbirds.js` ✓ `village/nestling` |
| `tortoise` | shell scrapes over a stone, head in: "tk" | 0.6 | 3 | S | `tortoise.js` ✓ `village/tortoise` |
| `hedgehog` | snuffles in its sleep | 0.6 | 3 | S | `mudkitchen.js`; also forest ✓ `village/hedgehog` |
| `dolphin` | a breath through the blowhole and a short friendly click | 0.6 | 3 | N | bridge, sea ✓ `village/dolphin` |
| `knitting` | two wooden needles, fast | 1.5 | 2 | S | grandma, `scarf.js` |
| `scarf-burst` | a very long woollen scarf bursts into paper squares: "pfoof", and they come down | 1.4 | 1 | N | `scarf.js` |
| `newspaper` | a newspaper goes up; two holes are poked in it | 0.6 | 3 | S | father, `folk.js` ✓ by code |
| `crumbs` | a hand in a paper bag, crumbs on stone | 0.6 | 3 | S | `pigeonman.js` |
| `fishing` | reel, a tug, up it comes dripping | 1.2 | 3 | N | fisher, `folk.js` |
| `rug` | a rug slips from a sill, sails, lands on somebody | 1.6 | 2 | N | `rug.js` |
| `watering` | a little watering can over flowers | 1.4 | 2 | S | `rug.js`, `flowerplot.js` |
| `sand-dig`, `sand-pat` | spade in sand; a hand pats a heap | 0.4 | 4 | S | `sandkids.js`; also beach ✓ `sandtap` |
| `sand-fall` | a sand tower slumps | 0.8 | 3 | S | `sandkids.js` |
| `robot-step` | bucket on his head, a stiff step: tin and shoe | 0.3 | 3 | S | `bleep` |
| `letter` | an envelope through the air, caught; through a door | 0.6 | 3 | S | `postbag.js`, `villagers.js` ✓ by code |
| `swing` | two ropes creak on a branch, there and back, loops | 2.4 | 1 | S | `toys.js` |
| `slide` | down a wooden slide on a cotton dress | 0.9 | 3 | S | `toys.js` |
| `seesaw` | a plank on its hinge, up, bump | 0.7 | 3 | S | `toys.js` |
| `rocking-toy` | a wooden rocking unicorn on a floor, loops | 1.6 | 1 | S | `hobbel.js` |
| `ball` | a soft ball bounces once | 0.2 | 4 | S | ball, football |
| `laundry` | a wet sheet flaps on the line | 0.7 | 3 | S | `laundry.js` |
| `blanket` | a thick blanket thrown back, or pulled up to a chin | 0.7 | 3 | S | into and out of bed, `set-huis.js` |
| `hammock` | cloth and rope swinging; too wild, and it turns over: a flap and a soft fall. A file each | 1.4 | 2 | S | `hammock.js` |
| `flower-pick` | a stalk snaps, leaf rustles | 0.25 | 5 | S | `flowercards.js` ✓ `pluck` |
| `bouquet` | three stalks wrapped in paper, a ribbon | 1.2 | 2 | S | `flowerlady.js` |
| `pull-root` | a carrot comes out of the earth: "plup" | 0.4 | 4 | N | `flowerplot.js`, `turnipfield.js` |
| `mud-stir` | a wooden spoon through thick mud | 0.9 | 4 | S | `mudkitchen.js` |
| `mud-plop` | a lump of mud falls in a bowl | 0.3 | 5 | N | `mudkitchen.js` |
| `mud-kettle` | an old kettle on a pretend stove, a wobbling lid and a small puff. No whistle | 1.3 | 2 | S | `kettle`, `mudkitchen.js` |
| `pebble-pot` | pebbles stirred in an iron pot | 0.8 | 3 | S | `mudkitchen.js` |
| `brook-throw` | something thrown in the brook, by size: an apple, a bucket, a sheep. A file each | 0.8 | 3 | N | `brookplay.js` |
| `well` | the bucket goes down on its rope, touches water, comes up | 2 | 1 | N | `village.js` |
| `winch` | a big wooden wheel turns, a rope tightens, loops | 1.5 | 1 | N | `drawbridge.js` |
| `bridge-down` | the planks come to rest: heavy wood on earth, dust | 1.2 | 1 | B | `drawbridge.js` |
| `crystal-ball` | a wet finger round a wine glass, low | 2 | 2 | S | `set-kat.js` |
| `paper-stars` | paper stars on threads come down, dry and light | 1.8 | 1 | S | `fortuneisle.js` |
| `pumpkin-shrink` | a big pumpkin squeaks and shrinks, and hops aside: rubbing and creaking | 2.5 | 1 | N | `pumpkin.js` |
| `zipline` | a wheel over a rope, going by, a landing on a mat | 2.5 | 1 | N | `treehouse.js` |
| `cloth-on` | a dress over your head, quick | 0.5 | 4 | S | the shop, `shopui.js` |
| `shore-jump` | jumps down on dry sand; up on the grass again. A file each | 0.35 | 2 | S | the step round the village's lawn |
| `soap-bubble` | a soap bubble bursts, hardly there | 0.08 | 5 | S | `walkfx.js` ✓ `bubblepop` |

## forest

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `owl` | a tawny owl, two soft low calls | 1.6 | 4 | N | `hoot`, `owlseek.js` ✓ `owl` |
| `owlet` | a small hoarse peep | 0.4 | 4 | S | `owlseek.js` ✓ `owlet` |
| `deer` | a fawn's tiny bleat, breathy | 0.5 | 3 | S | `forest-jokes.js` ✓ `deer` |
| `deer-leap` | light hooves, a leap over fern, down again | 0.8 | 3 | S | `forest-jokes.js` ✓ `leap` |
| `squirrel` | quick little chatter, claws on bark | 0.6 | 4 | S | `critters.js` ✓ `squirrel` |
| `acorn` | an acorn falls on leaves; on wood | 0.3 | 4 | S | `critters.js` ✓ `acorn` |
| `boar` | a low contented grunt | 0.6 | 3 | N | `oink`, low ✓ `boar` |
| `piglet` | a small quick grunt. Also for the farm's piglets | 0.4 | 5 | N | `oink` |
| `boar-rub` | a rough back against a tree, leaves come down | 1.6 | 2 | N | `forest-jokes.js` ✓ `rub` |
| `fox` | a small sharp breath and a yip | 0.4 | 3 | S | `fox.js` ✓ `fox` |
| `mouse` | one tiny squeak. Also the mill's mouse and the field mouse | 0.15 | 5 | S | `fox.js` ✓ `mouse` |
| `woodpecker` | a drum roll on a hollow tree, not near | 0.8 | 3 | N | `woodland.js` ✓ `woodpecker` |
| `woodpecker-stuck` | the beak sticks, creaks, "plop", free | 1.2 | 1 | N | `woodland.js` ✓ `popfree` |
| `bug-buzz` | small round wings, short | 0.5 | 4 | S | `bosbugs.js` ✓ `bug-buzz` |
| `bug-tumble` | a little shell rolls over twice | 0.4 | 3 | S | `bosbugs.js` |
| `leaf-heap` | jumps in a big heap of dry leaves, all of it flies up | 1.1 | 4 | N | `leafpile.js`, `tidygnomes.js` |
| `rake` | two small wooden rakes through leaves, busy | 1.4 | 3 | S | `tidygnomes.js` |
| `gnome-hm` | a very small old man, cross for half a second: "hmpf!" | 0.4 | 4 | N | `tidygnomes.js`, `gnometower.js` |
| `gnome-laugh` | the same small voices, laughing | 0.7 | 3 | N | the same |
| `gnome-door` | a door as big as a hand opens; shuts | 0.3 | 3 | S | `gnometower.js` |
| `gnome-stack` | one climbs on another: felt boots on a felt hat, "hup" | 0.5 | 4 | S | `gnometower.js` |
| `gnome-tumble` | the tower wobbles and four gnomes tumble in the grass | 1.4 | 2 | N | `gnometower.js` |
| `berry` | a fat berry drops and is stepped on: a small wet "pt" | 0.3 | 5 | S | `crossing.js` |
| `count` | a hand pats a tree trunk, once for every number | 0.2 | 4 | S | hide and seek, `crossing.js` |
| `cocoon` | something small opens: thin dry paper | 0.6 | 2 | S | `bosbugs.js` |
| `puffball` | a puffball pressed: a dry "pf" | 0.35 | 4 | S | `walkfx.js` |
| `bluebell` | very soft glass bells no louder than a breath, C5 E5 G5 A5, one each | 0.8 | 4 | S | the bluebells |
| `fern` | a wet fern brushes your legs | 0.4 | 4 | S | `walkfx.js` |
| `birch-wake` | two old trees stretch and stand up: slow wood, a sigh of leaves | 4 | 1 | N | `boswake.js` |
| `pine-wake` | one slumped pine straightens: wood, a shake of needles. Under the harp's next notes, so soft | 1.4 | 4 | S | `boslane.js`, thirteen times |
| `pine-shiver` | a shiver runs down a whole row of pines, from far to near | 2.5 | 1 | S | `boslane.js` |
| `lights-fly` | many small warm lights lift out of the trees and fly over: air and paper, no sparkle | 2.5 | 1 | S | `boslane.js` |
| `string-back` | a string is stretched on the harp and gives its first note's breath, without a pitch | 0.7 | 3 | S | `boswake.js` |
| `witch-laugh` | an old woman, amused, kind | 1 | 3 | N | the witch |
| `witch-hm` | "hmmm… aha!" | 1.4 | 2 | N | the witch |
| `chimney-cough` | a crooked chimney hiccups and coughs out a cloud | 1.2 | 3 | N | `witchhut.js` |
| `broom` | a broom flies past, twigs and wind; then lands | 1.6 | 2 | N | `witchfly.js` |
| `pot-bubble` | a thick soup bubbles in an iron pot, loops | 4 | 1 | S | `potion.js` |
| `pot-drop` | something falls in the pot, it answers "blob" | 0.8 | 3 | N | `potion.js` |
| `potion-pour` | a slow pour out of a small bottle | 1.5 | 2 | S | `potion.js` |
| `puzzle-piece` | a piece of stone clicks into its place | 0.3 | 3 | N | `holpuzzle.js` |
| `stone-roll` | the round stone rolls over sand, loops | 1.5 | 1 | N | `set-hol.js` |
| `wheel-heave` | a heavy stone wheel on a wall is heaved a quarter round | 0.9 | 3 | N | `set-hol.js` |
| `stone-turn` | a round stone turns a quarter in the floor | 0.7 | 3 | N | `set-hol.js` |
| `vines-up` | vines pull up and the way is open | 1.6 | 1 | N | `set-hol.js` |
| `flower-drink` | a bud drinks and opens | 1.8 | 1 | S | `set-hol.js` |
| `stool-sit`, `picnic-cloth` | sits down on a log; a cloth and a basket | 0.6 | 2 | S | `seats.js`, `picnic.js` |

## meadow

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `cow` | a mild low moo, not long | 1.2 | 4 | N | `moo` ✓ `cow` |
| `cow-lick` | one long wet lick, hair goes up | 1 | 2 | N | `farm-jokes.js` |
| `calf-moo` | learns to moo, in three steps: a peep; half a moo; one so big it startles itself. A file each | 0.4 to 1.6 | 3 | N | `farm-jokes.js` The half one: ✓ `calf` |
| `calf-drink` | sucks at a bottle | 1.5 | 2 | S | `farm-jokes.js` |
| `bottle` | the calf's bottle: two swallows, a small glassy pop as it comes off. People drink from it too | 0.9 | 3 | S | `farmbits.js` |
| `pig` | a large lazy grunt | 0.7 | 3 | N | `oink` ✓ `pig` |
| `pig-mud` | rolls over in mud | 1.2 | 2 | N | `farm-jokes.js` |
| `mud-steps` | bare feet out of mud, "shlup", each one drier | 0.3 | 4 | S | the pigs' mud, `walkfx.js` |
| `donkey` | "ee-aw", once, hoarse and not loud; proud of itself | 1.3 | 3 | N | `heehaw`, `donkey.js` |
| `donkey-kick` | two hooves hit a straw bale: a deep dry "whump" | 0.4 | 3 | N | `donkey.js` |
| `donkey-sit` | misses, and sits down on its bottom in the grass | 0.7 | 2 | N | `donkey.js` |
| `donkey-foal` | the woolly foal: a very small hoarse "ee", no "aw" yet | 0.5 | 4 | N | `heehee`, `foal.js` |
| `gallop-small` | small hooves tearing round over grass, once round | 1.6 | 3 | S | `foal.js`, `pengames.js` |
| `kitten` | a kitten, one tiny mew. Three kittens, a file each | 0.35 | 3 | S | `shed.js` |
| `piglet-run` | tears round squealing with joy, soft | 1.4 | 2 | N | `farm-jokes.js` |
| `chick` | a chick under its mother | 0.2 | 6 | S | corn chicks |
| `egg-lay` | the hen strains a little, then an egg in straw | 1.4 | 2 | N | `farm-jokes.js` |
| `goat` | a dry cheeky bleat; from high up the last one, with a faint echo | 0.7 | 4 | N | `bleat` ✓ `goat` |
| `lamb` | a lamb, high and thin, a bit lost | 0.6 | 4 | N | `corn.js` ✓ `lamb` |
| `ewe-call` | its mother calls and waits | 1 | 3 | N | `corn.js` ✓ `ewe-call` |
| `peacock` | one soft honk, far less shrill than a real one. Also the castle's | 0.8 | 2 | N | `farm-jokes.js` ✓ `peacock` |
| `peacock-fan` | the fan opens and shivers: a hundred dry feathers | 1.2 | 3 | S | `farm-jokes.js` |
| `monkey` | a small "oo-oo", curious | 0.6 | 5 | N | `squawk`, `monkeys.js` ✓ `monkey` |
| `vine` | a vine creaks as it swings | 1.2 | 3 | S | `monkeys.js` |
| `otter` | knocks a pebble on a shell; a squeak | 0.6 | 3 | N | `monkeys.js`, `peak.js` ✓ `otter` |
| `otter-dive` | a small animal into the water and a few drops | 0.7 | 2 | N | the tarn ✓ `dive` |
| `otter-slide` | a squeak high up, and down a wet wooden slide on its belly | 2.2 | 1 | N | `critters2.js` |
| `rabbit` | quick soft paws; a thump with a hind foot. Also the castle's | 0.4 | 3 | S | `corn.js` ✓ `rabbit` |
| `birds-scarecrow` | three crows, mild and grumbling | 0.7 | 3 | N | the scarecrow ✓ `birds-scarecrow` |
| `corn-push` | walking through tall stalks | 0.6 | 6 | S | `corn.js` |
| `turnip` | four people pull, the earth creaks, out it comes, all sit down | 3 | 1 | N | `fieldfolk.js` |
| `hay` | jumps in hay | 0.6 | 4 | S | `farm.js` |
| `shed-doors` | two wide old doors swing open; shut. A file each | 1.2 | 2 | N | `shed.js`; also the barn |
| `lie-in-hay` | somebody lies down in deep hay and goes still | 1.3 | 3 | S | `shednight.js`, `bedtime.js` |
| `bale` | a round straw bale rolls; over the hill and back. No tune, only straw | 1.4 | 3 | N | `baleRoll`, `rolling.js`, `donkey.js` |
| `oven` | an iron oven door, a warm glow | 0.9 | 2 | N | `bakeui.js` |
| `dough` | a whisk through batter; a hand in dough | 0.9 | 3 | S | `bakeui.js` |
| `cake-hop` | a cake hops over the yard, stand and all: a plate, very careful | 0.4 | 4 | N | `cakefeast.js` |
| `cake-bite` | a soft bite of sponge and cream | 0.5 | 4 | S | the little cake table |
| `feast-bite` | a whole farm takes one bite at the same moment, and a breath after | 1 | 3 | N | `cakefeast.js` |
| `bun-juggle` | three soft buns, hand to hand | 0.9 | 2 | S | the baker, `folk.js` |
| `bun-land` | a bun comes down on a hat | 0.3 | 2 | N | the baker, `folk.js` |
| `brush-paint` | a brush over canvas. Also for the toymaker | 0.5 | 4 | S | `portrait.js`, `atelier.js` |
| `gate` | two sheep bump a wooden gate open | 0.9 | 1 | N | `corn.js` ✓ `gate` |
| `kite` | a paper kite tugs and flaps | 1.2 | 2 | S | the beach's kite |
| `trampoline` | canvas and springs, going down, letting go | 0.5 | 4 | N | `trampoline.js` |
| `bar-swing` | hands on a wooden bar, one turn round it: a creak and cloth through air | 0.7 | 4 | S | `tumblebar.js` |
| `straw-topple` | a stack of bales topples in loose hay, with somebody on top | 1.4 | 2 | N | `strawjump.js` |
| `football` | a foot against a soft leather ball | 0.25 | 4 | N | `farm.js`, the football boys |
| `catapult` | a big wooden spoon is pulled down, creaks, lets go | 1 | 3 | N | `catapult.js` |
| `veg-land` | a carrot, a pumpkin, a tomato lands in grass far off. A file each | 0.4 | 3 | N | `catapult.js` |
| `mower` | a hand-pushed reel mower without a motor: one light clack of the blades; one through long grass, a crisp snip | 0.15 | 4 | N | `mower.js` |
| `sprinkler` | a small garden sprinkler, tick tick tick and drops on leaves, loops | 2.4 | 1 | S | `sprinkler.js` |
| `climb` | a hand on rock, a little grit falls | 0.3 | 6 | S | `climbwall.js` |
| `rope-bridge` | an old rope bridge creaks | 1 | 3 | S | the mountain |
| `through-waterfall` | right through a waterfall and out the other side | 2 | 1 | N | `gorge.js` |
| `water-slide` | a long slide down in water, loops; and a splash at the end. A file each | 3 | 2 | N | `peak.js` |
| `sun-pull` | the sun on its thread is pulled down one step: a string over a wooden wheel | 0.7 | 3 | N | `mountain.js`, `hatch.js` |
| `light-to-sea` | the stars send a light: a long breath, then a far soft note | 3 | 1 | S | `lighthouse.js` |
| `giant-breath` | something very big sleeps: in, out. Warm, no monster | 4 | 2 | N | `snore`, `giant.js` |
| `giant-sneeze` | twitch, twitch, a huge soft atchoo with leaves | 2.4 | 1 | B | `giant.js` |
| `giant-laugh` | a deep belly laugh, very friendly | 1.6 | 3 | B | `hoho` |
| `giant-hm` | a deep "hm?" and a yawn, a file each | 1.2 | 2 | B | `giant.js` |
| `giant-stomp` | THUMP on a thick rug, cups rattle | 1 | 2 | B | `boom` |
| `giant-throw` | up you go, thirty steps high: a long whoosh getting thinner | 2.5 | 1 | N | `giant.js` |
| `parachute` | a cotton hanky opens in the air | 0.8 | 1 | N | `giant.js` |
| `giant-bell` | an old warm bronze hand bell | 1.8 | 2 | N | `ding` |

## beach

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `gull` | one gull, far off, not shrill | 0.9 | 5 | N | `squawk` ✓ `gull` |
| `gull-near` | mutters to itself, short | 0.4 | 4 | N | `gullgame.js` |
| `crab` | small claws on a board | 0.5 | 4 | S | `peep` for crabs ✓ `crab` |
| `crab-claw` | small claws shut, twice | 0.3 | 2 | S | crabs on the run, on the beach and below ✓ `shell` |
| `sandpiper` | quick feet, a thin "wheet" | 0.4 | 4 | S | `walkfx.js` ✓ `sandpiper` |
| `seal` | a round friendly bark, a wet clap of flippers | 0.7 | 4 | N | `bark` at the seals ✓ `seal` |
| `seal-leap` | a seal out of the water, a breath of nothing, in again, smooth | 1.2 | 4 | N | `sealplay.js`, `sealmoves.js` |
| `seal-pup` | the same, small | 0.4 | 3 | N | `lagoon.js` ✓ `seal-pup` |
| `turtle` | a slow puff through the nose | 0.6 | 2 | S | `critters2.js` ✓ `turtle` |
| `fish-jump` | a fish out of the water and in again | 0.6 | 4 | N | `pierplay.js` ✓ `fish-jump` |
| `puffer` | a balloon let go under water, whizzing round, funny | 1.8 | 2 | N | `mermaids.js` ✓ `puffer` |
| `octopus` | a wet arm lets go: "plock" | 0.3 | 4 | S | `mermaids.js`; also deep sea ✓ `octopus` |
| `shell-horn` | first only breath; then a low warm conch. A file each | 1.4 | 2 | N | `mermaids.js` |
| `mermaid-laugh` | a woman's laugh, light | 0.9 | 3 | N | `mermaids.js` |
| `loose-plank` | a loose plank clacks and splashes | 0.4 | 4 | N | `steiger.js` |
| `crab-line` | a line goes up, dripping, a bucket | 1 | 3 | N | `steiger.js` |
| `swim-stroke` | one calm crawl stroke | 0.8 | 5 | S | `lagoon.js` |
| `dive-in` | the board bends, silence, a clean splash | 1.8 | 3 | N | `divingboard.js` |
| `board-bounce` | two feet meet the springboard, it bends and throws her up, higher each time | 0.6 | 4 | N | `divingboard.js` |
| `sup-paddle` | one calm stroke of a hand through the water beside a board | 0.9 | 4 | S | `supboard.js` |
| `sup-wobble` | the board wobbles, water slaps under it, and over she goes. A file each | 1 | 2 | N | `supboard.js` |
| `beach-ball` | a light blown-up ball tapped on water | 0.35 | 4 | S | `lagoonballs.js` |
| `spout` | grandpa blows a fountain from his mouth | 0.9 | 2 | N | `lagoon.js` |
| `castle-jump` | a sand castle jumped flat | 0.6 | 3 | N | `beachkit.js` |
| `sand-heap` | hands heap sand over a sleeping man, and he comes out of it | 1.2 | 2 | S | the sunbather |
| `drink` | a glass with ice lifted, a sip through a straw, put back | 1.2 | 2 | S | the bar |
| `frisbee` | a disc by, a hand catches it; the unicorn catches it | 0.8 | 2 | S | `beach.js` |
| `whistle-guard` | a lifeguard's whistle, blown softly and far off | 0.6 | 2 | N | `whistle` |
| `ice-scoop` | a scoop on a cone | 0.4 | 4 | S | the ice cream man |
| `bucket-slide` | an upturned bucket over sand | 0.4 | 4 | S | `gullgame.js` |
| `chest-open` | an old sea chest: sand, hinge, lid | 1.6 | 1 | N | the treasure |
| `map-unroll` | an old map unrolls | 0.8 | 2 | S | `treasuremap.js` |
| `ko-laugh` | an old captain's "ho ho", a bit hoarse | 1 | 3 | N | `hoho` |
| `ko-horn` | a small ship's horn, low and soft | 1.4 | 2 | B | `foghorn` |
| `ko-cannon` | a dull "poof" and confetti, no bang | 1.2 | 2 | B | `boom` |
| `ship-wheel` | a big wooden wheel, the old ship creaks along | 1.6 | 2 | N | `captain.js` |
| `lighthouse-stair` | a step on an iron spiral stair, dull | 0.3 | 5 | S | `step`, `lighthouse.js` |
| `lamp-turn` | the great lamp turns on its bearing, loops | 2 | 1 | S | `creak`, `lighthouse.js` |
| `star-found` | the light finds the star and it slowly comes up: one long soft breath, one low celesta note. No sparkle | 2.5 | 1 | S | `seastar.js` |

**At the beach bar**, heard only near it, the island's music stepping back: **one** music, `bar-loop` (nylon guitar and shaker, lazily, 40 s, loops, white notes, music style line,
`game/sfx/beach/`, -20 LUFS). The dance with everybody goes faster and faster with each tap on the guitarist, so the guitarist's own song is played from single notes, as now,
with nothing beneath it. No second dance music: two at once was a mess.

**The palm island** (`set-palm.js`): quiet and sunny, so little: `waves`, `chest-open`, `palm-coconut` (a coconut drops in sand, 0.4 s, 3 takes, N), `sail-flap` (an old sail in a breeze,
1.4 s, 2 takes, S), `wooden-leg` (a wooden leg on a plank, once, 0.2 s, 4 takes, S). The giant shell on the way uses `clam`.

## sea: the voyage, diving, the deep

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `oar` | one stroke of an oar: wood, pull, drops | 1.1 | 5 | S | `boat.js` |
| `ring-up` | a big ring comes up out of the sea | 1.2 | 2 | N | `voyage.js` |
| `ring-through` | rowed through: the ring turns gold. The game adds a note, one higher each time | 0.6 | 1 | S | `voyage.js` |
| `whale-blow` | a whale breathes out, a fountain | 1.8 | 2 | N | `voyage.js` |
| `whale-song` | a whale's song, short, warm and friendly, three different phrases | 2.5 | 3 | N | `whale` ✓ `whale-song` |
| `sea-bottle` | a bottle bobs, a cork, a rolled note | 1.4 | 1 | N | `voyage.js` |
| `eruption-rumble` | the sea growls, far off; three files, each nearer | 3 | 3 | B | `starchase.js` |
| `eruption` | a great soft "whoomp" of water, and up they go | 3 | 1 | B | `eruption.js` |
| `dive-under` | under water: the world goes dull | 1.2 | 1 | N | `set-duik.js` |
| `swim-under` | one kick of the flippers under water | 0.7 | 4 | S | `set-duik.js` |
| `fish-school` | forty small fish turn at once | 0.6 | 3 | S | `set-duik.js` ✓ `fish-school` |
| `jellyfish` | one soft watery pulse | 0.5 | 3 | S | the deep sea ✓ `jellyfish` |
| `oyster-snore` | a very big oyster snores: two slow bubbles, a small flap of the lid | 2 | 2 | S | `set-duik.js` |
| `garden-eels` | five thin eels shoot back into the sand, one after the other | 0.7 | 2 | S | `set-duik.js` |
| `clam` | a big shell opens like a mouth, slowly; a crab slides off it | 0.9 | 1 | N | `set-duik.js`, `islets.js` ✓ `clam` |
| `ray` | bursts up out of the sand and glides off | 1.3 | 1 | N | `set-duik.js` ✓ `ray` |
| `carp` | a fat fish is tickled and moves over | 0.9 | 2 | S | `set-vijverduik.js` ✓ `carp` |
| `sonar` | one round wooden "ponk" and its echo, no submarine film | 1.4 | 2 | N | `sonar` |
| `sub-motor` | a small wooden propeller, loops | 2 | 1 | S | `set-diepzee.js` |
| `sub-hatch` | a round hatch shuts and its wheel spins | 1.6 | 1 | N | `set-duikboot.js` |
| `claw` | a cable runs out; a claw shuts | 0.9 | 2 | N | `sub.js` |
| `ink` | an octopus puffs ink and is gone | 0.7 | 2 | N | `set-diepzee.js` |
| `angler` | a small light goes on: a tiny warm "oo?" | 0.7 | 2 | S | `set-diepzee.js` ✓ `angler` |
| `walrus` | a big friendly grunt | 0.8 | 3 | N | `hoho`, `set-duikboot.js` ✓ `walrus` |
| `walrus-drum` | drums on his belly, one beat | 0.25 | 4 | N | `set-duikboot.js` |

## castle

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `dragon` | the baby dragon: a small purr with a crackle in it | 0.7 | 5 | N | `castle.js` ✓ `dragon` |
| `dragon-sneeze` | tries to breathe fire: "a… a… pff" | 1.2 | 3 | N | `drakenmolen.js` |
| `dragon-fire` | a small warm flame, soft | 0.9 | 3 | N | `castle.js` |
| `mill-wheel` | a wooden water wheel turns, loops | 4 | 1 | N | `drakenmolen.js` |
| `mill-brake` | a big wooden lever, the wheel stops | 1 | 2 | N | `drakenmolen.js` |
| `sluice` | a wooden gate in a gutter goes up or down, the water changes its way | 1 | 3 | N | `drakenmolen.js`, `waterworks.js` |
| `flour` | falls in a sack of flour, a cloud | 0.8 | 2 | N | `castle-jokes.js` |
| `gate-lift` | a stone gate pulled up by a warm lantern, slow and light | 3 | 1 | N | `drakenmolen.js` |
| `swan` | a soft low trumpet, short | 0.7 | 3 | N | `zwanenmeer.js` ✓ `swan` |
| `swan-horn` | a swan opens its beak to sing and a ship's horn comes out | 1.4 | 1 | N | `castle-jokes.js` |
| `cygnet` | a small husky peep | 0.3 | 5 | S | `zwanenmeer.js` ✓ `cygnet` |
| `swan-boat` | wood glides through water; bumps softly on a bank | 1.2 | 3 | S | `zwanenmeer.js` |
| `hedge-turn` | a whole hedge turns on a wooden pivot | 1.6 | 2 | N | `rozendoolhof.js` |
| `shears` | clips a rose bush, three snips | 0.8 | 3 | S | the rose keeper |
| `gear` | wooden cogwheels turn into each other, loops | 2 | 1 | N | `gearworks.js` ✓ `gear` |
| `gear-place` | a wooden wheel on its peg; does not fit: a dull knock. A file each | 0.4 | 2 | N | `gearworks.js` |
| `gear-jam` | everything strains and rattles, then lets go | 1.2 | 2 | N | `gearworks.js` |
| `chain-tight` | a heavy chain is wound tight and drops into its catch | 2.2 | 1 | B | `gearworks.js`, `waterworks.js` |
| `automaton` | a wooden bird, a frog, a knight, each moves once. A file each | 0.5 | 3 | S | `gearworks.js` |
| `carousel-wind` | a big key winds a spring, one click | 0.2 | 4 | S | `draaimolen.js` |
| `carousel-ring` | a brass ring is caught | 0.5 | 2 | N | `draaimolen.js` |
| `bucket-fill` | water in a big wooden bucket, getting fuller, loops | 3 | 1 | N | `waterworks.js` |
| `ice-melt` | ice melts from a dragon's breath: hiss, crack, drip | 2 | 1 | N | `waterworks.js` |
| `spring-water` | a warm spring bubbles up, loops | 4 | 1 | S | `warmebron.js` |
| `lion-ball` | a stone lion takes the golden ball in its mouth and grumbles, contented | 2 | 1 | N | `leeuw.js` ✓ `lion` |
| `drawbridge` | the great bridge comes down on two chains, and lies still | 5 | 1 | B | `ophaalbrug.js` |
| `horse` | a grown horse: a mild snort; a short neigh | 0.9 | 4 | N | `neigh` in `stallen.js` ✓ `horse` |
| `comb` | a comb through a mane | 0.6 | 3 | S | `stallen.js` |
| `pan-wash` | a sooty pan under a waterfall gets clean, rings a little | 1.2 | 3 | N | `waterval.js` |
| `cuckoo` | an old wooden cuckoo clock, once | 0.7 | 1 | N | `castle-jokes.js` |
| `king-snore` | a king snores: grand, long, a small whistle at the end | 3 | 2 | N | `snore`, `set-kasteelzaal.js` ✓ `snore` |
| `king-awake` | "hm? hmm! ho!" | 1.6 | 1 | N | `set-kasteelzaal.js` |
| `armour` | a knight moves one arm, light tin | 0.5 | 4 | S | `clang` |
| `jester` | three small bells on a cap | 0.5 | 3 | S | `jingle` |
| `scale-tilt` | a huge wooden balance tips slowly | 1.4 | 3 | N | `weegschaal.js` |
| `scale-put` | something laid on a pan: a crown of feathers, a bar of gold, a cup. A file each | 0.5 | 3 | N | `weegschaal.js` |
| `stone-unicorn` | the stone unicorn on the scales wakes: shivers, sneezes dust, hops four times on her pan | 3.5 | 1 | B | `weegschaal.js` |
| `gold` | a hand through a heap of coins, soft | 0.9 | 3 | S | `set-schatkamer.js` |
| `painting-slide` | a picture frame along a wooden rail; turned on its hook | 0.6 | 3 | S | `set-kasteelpuzzel1.js` |
| `curtain` | a velvet curtain falls or rises | 1.4 | 2 | N | `set-kasteelpuzzel2.js` |
| `stage-crank` | a crank rolls painted scenery along, loops | 1.6 | 1 | S | `set-kasteelpuzzel2.js` |
| `block-put` | a wooden toy block put down; one pushed over a floor | 0.4 | 4 | N | `set-kasteelpuzzel3.js` |
| `lift` | a small lift on a rope goes up as the basket goes down | 1.6 | 2 | N | `set-kasteelpuzzel3.js` |
| `key` | an old key turns and a lock springs | 1 | 2 | N | `keyreward.js`, `castlekey.js` |
| `star-draw` | a line between two stars, chalk on slate, very soft | 0.7 | 4 | S | `set-kasteeltoren.js` |
| `star-home` | the last star flies up and drops into place, a breath of light over the whole sky | 3.5 | 1 | N | `set-kasteeltoren.js` |
| `hall-unfold` | a whole hall unfolds like a pop-up book | 3 | 1 | N | `set-kasteelzaal.js` |

## snow

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `santa` | a warm chuckle, "ho ho", not a shop's Santa | 1.2 | 3 | N | `snow.js` |
| `reindeer` | a soft low grunt and a click of its hoof | 0.6 | 4 | N | `snow-jokes.js` ✓ `reindeer` |
| `reindeer-slip` | four legs slide apart on ice, slowly | 1.3 | 2 | N | `snow-jokes.js` ✓ `skid` |
| `penguin` | a small honk, a bit indignant | 0.5 | 5 | N | `peep` for penguins ✓ `penguin` |
| `penguin-chick` | the same as a whistle | 0.3 | 4 | S | `snow-jokes.js` ✓ `penguin-chick` |
| `penguin-slide` | a belly over ice | 1.2 | 3 | S | `snow.js` ✓ `slide` |
| `skittles` | penguins fall over like skittles, soft | 1 | 2 | N | `snow-jokes.js` ✓ `skittles` |
| `snowball-make`, `snowball-hit` | snow pressed in two mittens; a snowball lands | 0.4 | 4 | S | `snow.js` ✓ `pack`, ✓ `snowhit` |
| `snow-off-fir` | a branch lets go of its snow | 0.8 | 3 | S | `snow.js` ✓ `snowfall` |
| `skate` | gliding over a frozen pond | 1.2 | 3 | S | `snow.js` |
| `sleigh` | runners over snow, leather bells, loops | 4 | 1 | N | `snow.js` |
| `toy-out` | a teddy, a tin train, a drum pops out of the paper. A file each | 0.6 | 3 | N | `snow.js` |
| `flush` | Santa's toilet: a small bell, an old cistern, some snow | 2.5 | 1 | N | `set-kersthuis.js` |

## bonus: the small islands

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `car-hum` | a wooden toy car rolls, no engine noise, loops | 2 | 1 | S | `set-verkeer.js` |
| `car-horn` | an old rubber bulb horn, soft: "meep". One per driver: fox, pig, mouse, bear | 0.4 | 4 | N | `beep` |
| `bike-bell` | a bicycle bell, one turn. One for the rabbit, one for the hedgehog | 0.6 | 2 | N | `bell` |
| `train-roll` | a small wooden train over rails, loops | 2.4 | 1 | S | `chug` |
| `train-toot` | a wooden train whistle, two notes | 0.8 | 2 | N | `toot` |
| `crossing-bell` | a small calm bell, tock-ding, loops | 1.6 | 1 | S | `set-verkeer.js` |
| `barrier` | a barrier goes down | 0.9 | 1 | S | `set-verkeer.js` |
| `goose` | a mild honk; the goslings' peep. A file each | 0.5 | 2 | S | `set-verkeer.js` ✓ `goose` |
| `petrol` | glug glug glug, ding | 2 | 1 | N | `set-verkeer.js` |
| `car-wash` | brushes, foam, warm air. A file each | 2.5 | 3 | N | `set-verkeer.js` |
| `skateboard` | little wheels over a road, loops | 1.6 | 1 | S | `scooter.js` |
| `heart-girl`, `heart-unicorn` | a heartbeat through a stethoscope; the unicorn's quicker | 0.9 | 2 | N | `heart` |
| `ambulance` | the two notes played on a clarinet, sweetly | 1.6 | 1 | S | `siren` |
| `helicopter` | paper blades turn, faster, slower, loops | 1.5 | 1 | S | `hospitaltoys.js` |
| `scanner-knock` | an MRI scanner knocks behind a thick door: a slow, dull rhythm, loops | 4 | 1 | S | `knock`, `buzz` in `set-mri.js` |
| `scanner-table` | the table slides in | 1.6 | 1 | S | `whirr` in `set-mri.js` |
| `scan-picture` | the picture appears line by line: a pencil over paper | 1.5 | 1 | S | `set-mri.js` |
| `rocket-lamp` | countdown: a wood block, three times, each lower | 0.3 | 3 | N | `set-raket.js` |
| `rocket-go` | a big soft rush like a blanket shaken out, growing, no roar | 5 | 1 | B | `set-raket.js` |
| `moon-hop` | a hop on the moon: slow, dusty, with a long hang | 0.8 | 5 | S | `set-maan.js` |
| `moon-pebble` | a pebble goes round the moon and bonks her on the head | 0.4 | 3 | N | `set-maan.js` |
| `moon-dust` | a hand through very fine sand | 0.9 | 2 | S | `set-maan.js` |

## candy: the new Candy Island

The island that erupts from the sea is new from beginning to end. **It is not on main yet**, so its files have no name here; the pages that describe it come with it
(`docs/islands/regenboog*.md`). Its order of feeling is what the sounds follow:

1. alone in a small jungle, a little lonely, never scary;
2. wonder, at doors far too big for anybody;
3. a white paper street that holds its breath: awkward and a bit odd, not frightening;
4. the reveal: dark, eyes, and lights that come on one by one up to a climax;
5. a lively street in the evening, with a parade that has its own tune;
6. play: the barn full of paint and paper, the garden with its rides, a theatre in the town hall;
7. the ride: fireworks, the star, the sea, and mama seen over a cliff.

**The contrast is the whole trick.** From the landing to the reveal there is no music at all, and hardly any sound. What comes after is only as magical as it was quiet before.

**Rows marked (provisional) are still being changed**: the reveal, the paint, the fireworks and the garden with its rides. Make those last, look at them in the game first, and make
nothing longer than one try before the piece is finished. The other rows can be made once the island is on main.

Not on this island any more, so make nothing for them: the gummy bear, the honey bear and her cubs, the marshmallow sheep, the biscuit doors, the rainbow slide, the
folding cake, the parrot's drums, the party train, the merry-go-round.

### The jungle

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `into-the-sea` | she falls into the sea from high up: a big round splash, and then dull under water | 1.8 | 1 | N | she lands (`splash`) |
| `washed-up` | a wave takes her along, runs out over the sand and draws back | 4 | 1 | N | `fair-ashore.js` (`gust`, `splash`) |
| `sand-hole` | a hole in wet sand sighs, small and round, a little water in it | 0.8 | 4 | S | the three holes, by turns (`blub`) |
| `sand-jet` | water comes up out of the sand, higher and higher, and falls back | 1.2 | 3 | N | standing on a hole (`puff`, `whoosh`) |
| `red-flyby` | something flies by behind the trunks, quick wings, gone | 0.8 | 2 | S | the parrot, not seen yet |
| `parrot` | a cheeky low squawk, not shrill | 0.5 | 5 | N | he calls her on ✓ `parrot` |
| `parrot-giggle` | a parrot doing a child's giggle: nearly right, a little croaky at the end | 0.9 | 2 | N | the joke in the jungle |
| `parrot-peck` | a beak on brass; on wood. A file each | 0.2 | 2 | S | he sits on the bell |
| `snake-knot` | a small snake ties itself in a bow and slides loose: a dry soft slither, a tiny "pt" | 1.2 | 2 | S | the snake |
| `outfit-on` | a big soft flower is pulled over a head: a rustle and a plop | 0.9 | 2 | S | three times, a piece of the lion's outfit |
| `tongue-shot` | a chameleon's tongue shoots out, picks a berry and puts it on her nose: a stretchy zip and a small pop | 0.7 | 1 | S | the chameleon and the berry |
| `leaf-bounce` | a small person bounces on a huge thick leaf: a soft rubbery flop | 0.4 | 3 | N | the round leaves |
| `coat-change` | a chameleon changes colour: a tiny soft pop with a shimmer | 0.6 | 2 | N | the chameleon |
| `lion-yawn` | a small lion yawns, enormous and lazy | 1.4 | 1 | N | the lion, first tap |
| `lion-mew` | a big breath in, and then only "mew" | 1.3 | 1 | N | the lion, second tap |
| `lion-roar` | at last a real roar, warm and round, leaves shake, and he is surprised himself | 1.8 | 1 | B | the lion, third tap |
| `leaves-part` | huge leaves are pushed apart and bend away, slowly | 2 | 1 | N | the first sight of the doors |

### The doors

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `gate-bell` | a big old bell on a post, warm bronze, rings out over the trees | 3 | 2 | N | she pulls the rope |
| `hatch` | a wooden hatch slides open high up; shut | 0.4 | 2 | N | the eyes |
| `eyes-blink` | two paper eyelids: "tk tk" | 0.2 | 3 | S | here, at the reveal, at the town hall's letter flap |
| `big-doors` | both enormous doors slide apart, slow and grand | 3.5 | 1 | B | after the bell |

### The white street

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `card-turn` | somebody of cardboard turns a little, when you are not looking | 0.35 | 4 | S | the white people |
| `card-giggle` | a giggle held in behind cardboard, from somewhere | 0.7 | 4 | S | somebody, nobody moves |
| `fairy-hiccup` | a small silly hiccup, polite, surprised by itself | 0.3 | 6 | N | the fairy, all the time |
| `wand-pop` | after a hiccup her wand coughs up a puff of confetti | 0.6 | 4 | S | the fairy |
| `roll-empty` | the last short piece of paper pulled off a roll, plop, a hollow cardboard tube | 1.2 | 3 | N | the fairy's film |
| `tube-toot` | three silly notes blown through a cardboard tube | 1.4 | 3 | N | the fairy, by herself |
| `sheet-wriggle` | something under a sheet wriggles | 0.7 | 3 | S | the giggling lump |
| `fairy-hush` | a quick "shh" and an innocent little hum | 0.9 | 2 | N | the fairy in front of it |
| `clock-doze` | an old clock mumbles in its sleep: slow wheels, a small snore | 2 | 2 | S | the town hall, white |

The clock's three slow notes, and those of the teacups in white, come from `harp` and `marimba`.

### The barn: paint, stamps, scissors

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `paint-tip` | a tin of paint tips over and runs out, thick and slow (provisional) | 1.4 | 3 | N | the paint |
| `paint-step` | a shoe in thick paint, "shlup" (provisional) | 0.3 | 6 | S | her feet; the pogo stick in a puddle |
| `print` | a painted shoe set down on paper | 0.2 | 5 | S | every print |
| `roll-pick` | a roll of coloured paper slides out of its hole and drops open (provisional) | 0.9 | 2 | N | choosing the colour |
| `pogo` | a wooden pogo stick: a spring, and its foot stamps on paper | 0.4 | 6 | N | each hop |
| `glitter` | a big shaker, dry grains falling on paper. Sand, not sparkle | 0.8 | 4 | S | the shaker |
| `snapper` | a wooden crocodile bites: jaw up, SNAP, dry and funny | 0.6 | 4 | N | the paper cutter |
| `snapper-call` | it snaps at the air twice, hungry | 0.7 | 2 | S | it asks for a jump |
| `chain-fall` | a paper chain of hearts sways down | 0.9 | 2 | S | the next snaps |
| `sheet-roll` | a very big sheet curls up and rolls into a giant roll | 2 | 1 | N | the paper is ready |
| `roll-push` | that giant roll is pushed over boards, loops | 1.6 | 1 | N | to the little door |
| `roll-stuck` | it sticks in a doorway, "pfff" | 0.8 | 2 | N | twice |
| `roll-shrink` | a drop, and it pops one size smaller; three files, each smaller | 0.5 | 3 | N | the potion |
| `wrap-whirl` | paper whirls round somebody twice and is tied with a bow | 1.6 | 3 | N | after the story: wrapping anybody |
| `wrap-hop` | somebody wrapped up hops about blindly | 0.4 | 3 | S | the same |
| `wrap-off` | the paper flies off; the sneeze before it is `sneeze-child` | 0.8 | 3 | N | the same |

### Candy Island: the reveal

All of it **provisional**, and the most important seconds of the island. In this order:

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `wand-fizzle` | first wave: the wand hiccups, "ffft", and only two boots change colour (provisional) | 0.9 | 1 | N | |
| `lights-out` | second wave: every sound in the world is folded away at once (provisional) | 0.6 | 1 | N | then two seconds of real silence |
| `lamp-on` | one paper lantern lights: a soft click, a breath of warm air. Twelve takes, each a little brighter and closer, so that they can run along the street faster and faster (provisional) | 0.4 | 12 | S | eyes before, lamps now |
| `street-turns` | a whole street of card swings round to its coloured side, in a wave from the middle outwards (provisional) | 1.8 | 1 | N | the climax |
| `clock-wakes` | the sleeping clock starts up, its moustache springs up, and it strikes, warm and glad (provisional) | 2.4 | 1 | N | on top of it |
| `surprise` | everybody at once: glad voices, no words, a few hands clapping (provisional) | 2 | 1 | N | with `confetti` |
| `streamer` | a paper streamer flies and unrolls (provisional) | 0.7 | 4 | S | the party round the parcels |
| `parcel-carry` | two big wriggling parcels are carried in on soft feet (provisional) | 1.6 | 1 | S | everybody brings them |
| `parcel-tear` | thick painted paper tears, one long strip (provisional) | 0.5 | 6 | N | three times each parcel |
| `parcel-out` | the last paper bursts open and there she is (provisional) | 0.9 | 2 | N | sister, unicorn |

The music `onthulling` runs under `lamp-on` to the climax: one instrument more with each lamp. No drum roll, no crescendo of noise, no fanfare.

### The street

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `clock-strike` | the moustache whirls round once, and one round bell | 1.6 | 2 | N | a tap on the clock |
| `clock-parade` | two little doors fly open, paper figures click along a rail, loops | 2.4 | 1 | S | the balcony |
| `clock-bump` | they bump into one another: five small wooden knocks | 0.7 | 2 | N | something goes wrong |
| `letter-flap` | a brass letter flap opens; shuts | 0.3 | 2 | S | the blue door |
| `popcorn` | popcorn in a pan: one, a few, far too many, a file each | 1.6 | 3 | N | the panda's cart |
| `cart-roll` | a small wooden cart over paving, loops | 1.8 | 1 | S | the panda |
| `basket-down` | a basket on a string comes down, and goes up full | 1.4 | 2 | S | the mole's window |
| `sloth-lamp` | a very slow hand turns a lamp on | 0.6 | 3 | S | the sloth |
| `sloth-yawn` | the slowest yawn there is | 2.4 | 1 | S | the sloth |
| `elephant` | a small friendly trumpet through a trunk, soft, a bit wet at the end | 0.8 | 3 | N | the elephant |
| `giraffe` | long lips take something from a branch; a low hum | 0.7 | 2 | S | the giraffe |
| `hippo` | a wide wet yawn and a satisfied "mwah" | 1 | 2 | N | the hippo |
| `hippo-dance` | very heavy feet, very light steps | 1.2 | 2 | S | before the steps |
| `kangaroo` | two big soft hops, a small voice from the pouch | 0.7 | 3 | S | kangaroo and joey |
| `zebra` | a short bark, like a horse with a cold | 0.5 | 3 | N | the zebra |
| `stilts` | wooden stilts on paving, two steps | 0.6 | 4 | S | the woman on stilts |
| `gumball-crank` | a crank turns, a ball drops through a small machine and rolls out | 1.8 | 2 | N | by the sweet shop |
| `gum-bubble` | gum chewed, a bubble grows, lifts her, bursts softly | 1.8 | 2 | N | the gumball |

The parade plays the tune the game already has for it, from single notes: `trumpet`, `accordion`, `drum`. While it marches the island's music is soft.

### The garden

The whole garden is **provisional**: where the rides stand may still change. The animals can be made.

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `bridge-fold` | a small wooden bridge folds down over a canal (provisional) | 1.4 | 1 | N | the way in |
| `alpaca` | a soft hum, like a question | 0.7 | 4 | N | the alpacas ✓ `alpaca` |
| `flamingo` | a dry, elegant click | 0.4 | 3 | S | the flamingos ✓ `flamingo` |
| `cups-turn` | a big wooden saucer turns with four cups on it, loops, can go faster (provisional) | 2.4 | 1 | N | the teacups |
| `cup-spin` | one cup is spun, porcelain on wood, a giddy little whirr (provisional) | 1 | 3 | N | the teacups |
| `pot-lid` | the teapot's lid rattles; flies off on a fountain of bubbles (provisional) | 1 | 2 | N | the teacups |
| `wheel-creak` | a big wooden water wheel with gondolas, slowly, loops (provisional) | 3 | 1 | S | the big wheel |
| `gondola-slap` | a gondola slaps the water in passing (provisional) | 0.5 | 3 | N | the big wheel |
| `balls-in` | jumps in a bath of hundreds of light wooden and rubber balls (provisional) | 1.1 | 3 | N | the ball bath |
| `balls-wade` | wades through them (provisional) | 0.6 | 4 | S | the ball bath |
| `maypole` | six ribbons are braided round a pole, small feet in grass, loops (provisional) | 2 | 1 | S | the maypole |

### The theatre in the town hall

Being built. The animals of the street play the girls' own adventure, very seriously and very badly. Everything sounds like cardboard and string.

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `stage-busy` | feet run to and fro behind a curtain, something falls, "sst" (provisional) | 1.6 | 3 | S | before each scene |
| `stage-curtain` | a heavy curtain opens; falls. A file each (provisional) | 1.2 | 2 | N | each scene |
| `stage-egg` | a big cardboard egg cracks, and half of it stays on (provisional) | 1.2 | 1 | N | the egg |
| `stage-waves` | cardboard waves slide past each other; a trunk sneezes; the boat spins (provisional) | 2.4 | 1 | N | the boat |
| `stage-bang` | thunder from a sheet of tin, small; a wooden mountain falls over (provisional) | 2 | 1 | N | the eruption |
| `stage-crash` | something breaks behind the scenery; one wheel rolls back on, turns round and falls over (provisional) | 3 | 1 | N | the star |
| `stage-bow` | seven animals clap for themselves, one too late (provisional) | 1.6 | 1 | N | the bow |
| `carrot-roll` | a carrot rolls down three steps, and somebody eats it (provisional) | 1.6 | 1 | S | the last joke |

### Candy Island: the roller coaster

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `boat-unwrap` | an enormous parcel falls open round a wooden boat | 1.8 | 1 | N | at the station |
| `coaster-roll` | small iron-bound wheels over wooden rails, loops, can go faster and slower | 2.4 | 1 | N | the ride, and the cart later |
| `coaster-climb` | a wooden ratchet pulls it up, one click | 0.15 | 4 | S | uphill |
| `coaster-swing` | the boat swings up one side of a dip and back, wind and wood | 1.4 | 3 | N | the last hill |
| `firework-up` | a rocket goes up: a soft long breath, no whistle (provisional) | 0.9 | 3 | N | over the fair |
| `firework-open` | it opens: a round far "poof" and dry paper rain. No bang, no crackle (provisional) | 1.6 | 6 | N | over the fair |
| `star-take` | the star comes into her hands: everything else goes still, one warm low chord of harp and breath | 2.5 | 1 | N | the top |
| `coaster-drop` | the drop: air and a long glad "aaah" of two children, no scream | 2 | 1 | N | the last hill, down |
| `coaster-splash` | a boat lands in the sea, big and round, and comes to rest; the wheels float off | 2.4 | 1 | B | the end |

### By boat to the cliff

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `boat-bump` | the boat's nose bumps softly against rock | 0.6 | 2 | N | the cliff's foot |
| `stack-up` | climbs on somebody's back, then on somebody's shoulders, cloth and "hup" | 0.7 | 3 | S | the first try |
| `stack-fall` | wobble, wobble, and three in a heap in a boat | 1.6 | 1 | N | the first try |
| `whale-breath` | a whale breathes in, very, very deeply | 2.4 | 1 | N | the second try |
| `whale-lift` | a fountain lifts the boat, higher and higher, loops; splutters and stops. A file each | 2.5 | 2 | N | the second try |
| `feather` | one feather rocks down through the air, nearly nothing | 1.6 | 1 | S | the parrot |


## The birdwatcher, on every island

A man in a green coat who tries to hide, and does it badly. He makes hardly a sound, and that is the joke: `watcher-peep` (one held breath, let go through the nose, 0.6 s, 3 takes, S, group
`people`) when he peeps with one eye. Where he stands gives the rest: `corn-push`, `rustle`, `cloth`, and with the penguins `step-snow`. No "hmm!", no sneeze, no tiptoeing.

## Story moments

Effects in time with a film. Make them with the island they belong to; look at the film first, with `?dev` on the game's address.

| Moment | What is heard |
| --- | --- |
| The dream, the morning | `wiegelied`; it fades with the last star, then `village-day` and one sparrow |
| The forest wakes | the five notes she chose, played by the harp; `birch-wake`. Along the lane a `pine-wake` with every next few notes; at the last one `pine-shiver`, `lights-fly`, and only then `bos` begins, for the first time |
| The egg found | music gone, `cave`, one held harp note; the first `egg-knock` |
| The storm | the music fades over the last stones; the mountain in the sun with only `height`. `first-drops`, `storm-far`, then `rain`; `shiver`; the lamb |
| The night in the shed | `shed-doors`, `lie-in-hay` three times, `rain-roof` with `straw-night`; the first half of `wiegelied`, very soft. Dark, nothing for a moment. Then `field`, one bird, and `wei` begins again |
| The feast of the cakes | the flute plays; it stops; `feast-bite` three times, `burp`; then the flute, fast, and everybody dances. From single notes |
| The potion | `pot-drop` three times, `pot-bubble` faster, `puff` |
| The hatching | silence, `egg-knock`, silence, `egg-crack`, `shell-leap`, `baby-hello` for the first time. Twinkle on the music box only after that |
| The dune | see sound.md: nothing but wind, sea and a gull |
| The broken bridge | the baby looks over the edge, `loose-board`, a moment of nothing, `big-leap` |
| The eruption | three `eruption-rumble`, a second of nothing, `eruption` |
| Alone in the jungle | after the eruption no music at all. `jungle`, her own steps, a giggle that turns out to be the parrot |
| The doors | the leaves part: a few low harp notes, then nothing. The bell, the hatch, and the hush of the white street |
| The surprise (provisional) | see "Candy Island: the reveal" |
| The ride (provisional) | see "Candy Island: the roller coaster" |
| The cliff | three tries of climbing with `effort-child`, a heap and giggles; the whale breathes in, `whale-lift`; over the edge nothing but wind and the first notes of `mama`; down again, `splash-big` |
| The baby falls | `whistle-down`, and a soft landing. Not a sound of pain; then `baby-sad` |
| The wings, the first flight | `pot-bubble`, `wing-beat` hesitating, `take-off`, and `vlucht` begins |
| Mama comes | `star-home`, two seconds of nothing, `mama-call` from far, `mama` |
| Home and to bed | `feest` ends, `mama-soft`, `wiegelied`, the breathing of two children, off |
