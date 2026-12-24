# Every sound to make

Belongs to [sound.md](sound.md): the feel, the style lines, loudness, file kinds and rounds are there. Read that first.

- **File**: put it in `game/sfx/<group>/`, the group is the heading. Takes are numbered: `hop-1.m4a`, `hop-2.m4a`.
- **s**: length in seconds, about. **×**: how many different takes. **C**: loudness class, S soft, N normal, B big.
- **Now**: the made-up sound it replaces (a name in `const sfx`, `game/paper.js`), or the file in `game/` where it happens.
- **Animals** come with the animal style line, **people** with the people line, all else with the effects line, unless a row says otherwise.
- **No row of its own?** Then the shared one: a person uses `people`, a monkey anywhere `monkey`, small birds `nestling`, crabs `crab`, horses `horse`.
  Butterflies, snails and caterpillars stay silent.
- Who the animals and people are and what they do: [characters.md](../characters.md). Look someone up there before making their sound.

## core: what is heard everywhere

These replace the general sounds, so they are worth the most time.

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `step-grass` | small bare foot on short grass | 0.2 | 6 | S | none |
| `step-wood` | small shoe on a plank, hollow | 0.2 | 6 | S | `step` |
| `step-sand` | foot in dry sand, a little shuffle | 0.25 | 6 | S | none |
| `step-snow` | small boot in fresh snow, soft creak | 0.3 | 6 | S | none |
| `step-stone` | soft shoe on cobbles | 0.2 | 6 | S | none |
| `step-leaves` | foot through dry leaves | 0.35 | 6 | S | `rustle` in `leafpile.js` |
| `step-water` | foot in ankle-deep water | 0.35 | 5 | S | `splash`, softly |
| `hop` | a light hop: a breath of cloth, soft landing on card | 0.25 | 6 | S | `hop` |
| `tap` | a finger on thick paper, small and round | 0.1 | 5 | S | `click` |
| `tick` | a fingernail on wood, tiny | 0.05 | 4 | S | `tick` |
| `peep` | a tiny friendly wooden squeak, for small things that answer | 0.15 | 6 | S | `peep` |
| `reward` | four soft harp notes going up, warm and low, the last rings. No sparkle. Notes C4 E4 G4 C5 | 1.5 | 3 | N | `chime` |
| `reward-small` | two soft marimba notes up, G4 C5 | 0.6 | 3 | S | `chime` for small things |
| `ding` | one small brass bell, tapped with a felt hammer | 0.8 | 2 | S | `ding` |
| `coin` | one wooden coin laid on another | 0.3 | 4 | S | `chime` at a coin |
| `boing` | a wooden ruler plucked on the edge of a table, short, dry | 0.4 | 5 | N | `boing` |
| `thud` | a cushion falling on a wooden floor | 0.3 | 5 | N | `thud` |
| `thud-big` | a mattress falling on a wooden floor, round and deep | 0.6 | 3 | B | `rumble`, `thud` for big ones |
| `rumble` | heavy stone moving slowly, far beneath | 2 | 2 | B | `rumble` |
| `pop` | a finger out of a bottle, small | 0.12 | 6 | S | `pop` |
| `puff` | a puff of flour from a cloth | 0.4 | 4 | S | `puff` |
| `swish` | a sheet of paper through the air | 0.3 | 5 | S | `swish` |
| `whoosh` | a big sheet of card swung round, slow, no whistle | 0.7 | 4 | N | `whoosh` |
| `flutter` | paper flaps moving fast, like a small bird's wings | 0.5 | 5 | S | `flutter` |
| `rustle` | a hand through a leafy branch | 0.5 | 6 | S | `rustle` |
| `paper` | thick paper being folded | 0.5 | 4 | S | none |
| `confetti` | a handful of paper bits thrown up and coming down | 1.2 | 3 | S | none |
| `splash-small` | a pebble into a pond | 0.5 | 5 | N | `splash`, small |
| `splash-big` | somebody jumps in water, cheerful | 1 | 4 | N | `splash`, big |
| `drip` | one drop into still water | 0.3 | 5 | S | none |
| `bubble` | a few round bubbles under water | 0.5 | 5 | S | `blub` |
| `squeak` | a wet finger over a balloon, short | 0.25 | 5 | S | `squeak` |
| `creak` | an old wooden hinge, slowly | 0.8 | 4 | N | `creak` |
| `door-open`, `door-close` | a small wooden door with a latch | 0.6 | 2 | N | `door` |
| `knock` | knuckle on a wooden door, once | 0.15 | 5 | N | `knock` |
| `bonk` | a wooden spoon on an upturned tin bucket | 0.4 | 4 | N | `bonk` |
| `rattle` | wooden beads in a box | 0.6 | 3 | S | `rattle` |
| `whirr` | a wooden top spinning down | 1 | 3 | S | `whirr` |
| `clink` | two small glasses | 0.4 | 3 | S | `clink` |
| `clang` | a small copper pan, muffled with a cloth | 0.7 | 3 | N | `clang` |
| `jingle` | a small ring of keys | 0.6 | 3 | S | `jingle` |
| `whistle-down` | a slide whistle played softly, high to low | 1.2 | 2 | N | `whistle` |
| `munch` | three bites of a crisp apple | 0.7 | 4 | S | `munch` |
| `nibble` | very small quick teeth on a carrot | 0.4 | 4 | S | `nibble` |
| `gulp` | one swallow | 0.4 | 3 | S | `gulp` |
| `lick` | one lick at a lolly | 0.3 | 3 | S | `lick` |
| `camera` | an old camera's shutter, soft | 0.25 | 2 | S | `shutter` |
| `film-open` | a heavy page turned slowly: a story moment begins | 0.8 | 2 | S | none |
| `think` | a thought bubble appears: a soft breath in and one low kalimba note | 0.6 | 4 | S | `bubble.js` |
| `gift` | a paper parcel opens: ribbon, paper, lid | 1.2 | 2 | N | `potion.js`, `gear.js` |
| `lantern-on`, `lantern-off` | a match and a small flame; a flame blown out | 0.6 | 2 | S | `props.js` |

## unicorn: her baby, and mama

The baby is heard more than anyone. Tiny, soft, breathy; a very young foal, but smaller. Never a grown horse's neigh. Animal line.

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `baby-hello` | a small high whinny, almost only breath, going up | 0.7 | 6 | N | `neigh` |
| `baby-happy` | two quick little snorts and a tiny whinny | 0.8 | 6 | N | `neigh` |
| `baby-ask` | a short nicker with the mouth shut, like a question | 0.5 | 4 | N | `neigh` |
| `baby-sad` | a long soft breath out through the nose, falling | 1 | 3 | N | `mamafly.js` |
| `baby-scared` | a small snort and a step back | 0.5 | 3 | N | `unipet.js` |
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
| `clap` | four or five people clap for a moment, indoors | 1.5 | 2 | N | `clap` |
| `cheer` | six people, wordless and glad, not a stadium | 1.5 | 3 | N | `cheer` |
| `ooh` | the same six are amazed | 1.2 | 2 | N | none |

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
| `snowfall` | the same place in falling snow: nearly nothing | the snow island's shower |
| `flight-wind` | wind past your ears on a warm day, gliding, no roar | flying |
| `open-sea` | small waves against a rowing boat, all round | the voyage |
| `fair` | wooden wheels and ropes turning gently, no voices | castle's east wing |
| `candy-air` | a warm still day, a paper flag flaps now and then (provisional) | candy island |
| `bar` | a quiet beach bar: ice in a glass, a straw mat in the wind, no voices | by the beach bar |
| `space` | almost nothing: one's own calm breath in a helmet, a faint low hum | the moon |

## weather

| File | Sound | s | × | C | Now |
| --- | --- | --- | --- | --- | --- |
| `gust` | one gust of wind comes by and goes, through trees | 3 | 4 | S | `gust` |
| `cloud-shake` | a small paper cloud shivers and lets go of its rain | 1.2 | 2 | N | `weather.js` |
| `puddle-jump` | two feet in a puddle, delighted | 0.7 | 5 | N | `rain.js` |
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
| `marimba` | C4, G4, C5, G5, C6 | soft mallets. Stands in for every toy that plays a note now | `note` |
| `bells` | C4, G4, C5, G5 | hand bells with a felt clapper | orchestra (music box now) |
| `drum` | C3, E3, G3 | hand drum, clearly tuned | orchestra (guitar now) |
| `candy-drum` | C5, E5, G5, C6 | small tight drum, like a sweet tin, clearly tuned | the parrot's drums, `feathers.js` |
| `toadstool` | E4, G4, A4, B4, D5, E5 | a hollow wooden "poom" with a soft tail, clearly tuned | the forest's ring, `boswake.js` |
| `stone` | C4, G4, C5, G5 | stone struck by a wooden mallet, rings | gorge, cave puzzles |
| `coral` | C5, G5, C6 | glass rim under water, soft | the deep sea |
| `ice` | C5, G5, C6 | an icicle, tapped, short and clear but soft | snow island |
| `star` | C5, G5, C6 | very soft celesta, slow start | mama in the stars, `set-kasteeltoren.js` |
| `gong-small` | G3, D4 | small gong, soft beater | the drawbridge's chains, `ophaalbrug.js` |

Also here, not tuned: `accordion-wheeze` (out of breath, long and sagging, 1.6 s, 2 takes, `wheeze`), `accordion-fold` (closed with a sigh, 0.8 s),
`trumpet-wrong` (a trumpeter's failed try, soft and funny, 0.8 s, 3 takes, `toot`), `harp-no-strings` (a finger along bare wood, 0.5 s, 2 takes).

## village

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `dog-bark` | a small friendly dog, one bark | 0.3 | 4 | N | `bark`, `dog.js` |
| `dog-yip` | happy little yelp | 0.25 | 4 | N | `yip` |
| `dog-howl` | sings along with the accordion, badly and with love | 1.8 | 3 | N | `howl` |
| `dog-shake` | shakes itself dry, ears flapping | 1 | 2 | N | `brookplay.js` |
| `dog-pant` | pants, contented | 1.5 | 2 | S | `dog.js` |
| `sheep` | a grown sheep, short and dry | 0.8 | 4 | N | `bleat` |
| `sheep-wool` | wet wool springs out all at once: a soft "floomp" | 0.4 | 2 | N | `brookplay.js` |
| `hen` | a relaxed cluck, two or three notes | 0.6 | 5 | N | `cluck` |
| `hen-cross` | tells the girl off | 1.2 | 2 | N | `brookplay.js` |
| `duck` | one or two low quacks | 0.5 | 5 | N | `quack` |
| `duckling` | a tiny peep on the water | 0.25 | 6 | S | `pondfolk.js` |
| `duck-dive` | goes under, tail last; comes up with a plop | 0.8 | 2 | N | `pondfolk.js` |
| `pigeon` | cooing, low and round | 1 | 4 | S | `pigeonman.js` |
| `pigeons-up` | five pigeons fly up | 1.2 | 3 | N | `flutter`, `walkfx.js` |
| `foal` | a foal, older and rougher than the unicorn, one per foal | 0.7 | 5 | N | `pen.js` |
| `cat` | a short soft meow | 0.5 | 4 | N | `meow` |
| `cat-purr` | purring, close by | 2.5 | 1 | S | `benchlife.js`, `set-kat.js` |
| `nestling` | hungry, tiny, not shrill | 0.3 | 5 | S | `nestbirds.js` |
| `tortoise` | shell scrapes over a stone, head in: "tk" | 0.6 | 3 | S | `tortoise.js` |
| `hedgehog` | snuffles in its sleep | 0.6 | 3 | S | `mudkitchen.js`; also forest |
| `dolphin` | a breath through the blowhole and a short friendly click | 0.6 | 3 | N | bridge, sea |
| `knitting` | two wooden needles, fast | 1.5 | 2 | S | grandma, `scarf.js` |
| `newspaper` | a newspaper goes up; two holes are poked in it | 0.6 | 3 | S | father, `folk.js` |
| `crumbs` | a hand in a paper bag, crumbs on stone | 0.6 | 3 | S | `pigeonman.js` |
| `fishing` | reel, a tug, up it comes dripping | 1.2 | 3 | N | fisher, `folk.js` |
| `rug` | a rug slips from a sill, sails, lands on somebody | 1.6 | 2 | N | `rug.js` |
| `watering` | a little watering can over flowers | 1.4 | 2 | S | `rug.js`, `flowerplot.js` |
| `sand-dig`, `sand-pat` | spade in sand; a hand pats a heap | 0.4 | 4 | S | `sandkids.js`; also beach |
| `sand-fall` | a sand tower slumps | 0.8 | 3 | S | `sandkids.js` |
| `robot-step` | bucket on his head, a stiff step: tin and shoe | 0.3 | 3 | S | `bleep` |
| `letter` | an envelope through the air, caught; through a door | 0.6 | 3 | S | `postbag.js`, `villagers.js` |
| `swing` | two ropes creak on a branch, there and back, loops | 2.4 | 1 | S | `toys.js` |
| `slide` | down a wooden slide on a cotton dress | 0.9 | 3 | S | `toys.js` |
| `seesaw` | a plank on its hinge, up, bump | 0.7 | 3 | S | `toys.js` |
| `rocking-toy` | a wooden rocking unicorn on a floor, loops | 1.6 | 1 | S | `hobbel.js` |
| `ball` | a soft ball bounces once | 0.2 | 4 | S | ball, football |
| `laundry` | a wet sheet flaps on the line | 0.7 | 3 | S | `laundry.js` |
| `hammock` | cloth and rope, a sigh | 1.4 | 2 | S | `hammock.js` |
| `flower-pick` | a stalk snaps, leaf rustles | 0.25 | 5 | S | `flowercards.js` |
| `bouquet` | three stalks wrapped in paper, a ribbon | 1.2 | 2 | S | `flowerlady.js` |
| `pull-root` | a carrot comes out of the earth: "plup" | 0.4 | 4 | N | `flowerplot.js`, `turnipfield.js` |
| `mud-stir` | a wooden spoon through thick mud | 0.9 | 4 | S | `mudkitchen.js` |
| `mud-plop` | a lump of mud falls in a bowl | 0.3 | 5 | N | `mudkitchen.js` |
| `well` | the bucket goes down on its rope, touches water, comes up | 2 | 1 | N | `village.js` |
| `winch` | a big wooden wheel turns, a rope tightens, loops | 1.5 | 1 | N | `drawbridge.js` |
| `bridge-down` | the planks come to rest: heavy wood on earth, dust | 1.2 | 1 | B | `drawbridge.js` |
| `crystal-ball` | a wet finger round a wine glass, low | 2 | 2 | S | `set-kat.js` |
| `pumpkin-shrink` | a big pumpkin squeaks and shrinks, and hops aside: rubbing and creaking | 2.5 | 1 | N | `pumpkin.js` |
| `zipline` | a wheel over a rope, going by, a landing on a mat | 2.5 | 1 | N | `treehouse.js` |
| `cloth-on` | a dress over your head, quick | 0.5 | 4 | S | the shop, `shopui.js` |
| `soap-bubble` | a soap bubble bursts, hardly there | 0.08 | 5 | S | `walkfx.js` |

## forest

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `owl` | a tawny owl, two soft low calls | 1.6 | 4 | N | `hoot`, `owlseek.js` |
| `owlet` | a small hoarse peep | 0.4 | 4 | S | `owlseek.js` |
| `deer` | a fawn's tiny bleat, breathy | 0.5 | 3 | S | `forest-jokes.js` |
| `deer-leap` | light hooves, a leap over fern, down again | 0.8 | 3 | S | `forest-jokes.js` |
| `squirrel` | quick little chatter, claws on bark | 0.6 | 4 | S | `critters.js` |
| `acorn` | an acorn falls on leaves; on wood | 0.3 | 4 | S | `critters.js` |
| `boar` | a low contented grunt | 0.6 | 3 | N | `oink`, low |
| `piglet` | a small quick grunt. Also for the farm's piglets | 0.4 | 5 | N | `oink` |
| `boar-rub` | a rough back against a tree, leaves come down | 1.6 | 2 | N | `forest-jokes.js` |
| `fox` | a small sharp breath and a yip | 0.4 | 3 | S | `fox.js` |
| `mouse` | one tiny squeak. Also the mill's mouse and the field mouse | 0.15 | 5 | S | `fox.js` |
| `woodpecker` | a drum roll on a hollow tree, not near | 0.8 | 3 | N | `woodland.js` |
| `woodpecker-stuck` | the beak sticks, creaks, "plop", free | 1.2 | 1 | N | `woodland.js` |
| `bug-buzz` | small round wings, short | 0.5 | 4 | S | `bosbugs.js` |
| `bug-tumble` | a little shell rolls over twice | 0.4 | 3 | S | `bosbugs.js` |
| `cocoon` | something small opens: thin dry paper | 0.6 | 2 | S | `bosbugs.js` |
| `puffball` | a puffball pressed: a dry "pf" | 0.35 | 4 | S | `walkfx.js` |
| `bluebell` | very soft glass bells no louder than a breath, C5 E5 G5 A5, one each | 0.8 | 4 | S | the bluebells |
| `fern` | a wet fern brushes your legs | 0.4 | 4 | S | `walkfx.js` |
| `birch-wake` | two old trees stretch and stand up: slow wood, a sigh of leaves | 4 | 1 | N | `boswake.js` |
| `string-back` | a string is stretched on the harp and gives its first note's breath, without a pitch | 0.7 | 3 | S | `boswake.js` |
| `witch-laugh` | an old woman, amused, kind | 1 | 3 | N | the witch |
| `witch-hm` | "hmmm… aha!" | 1.4 | 2 | N | the witch |
| `broom` | a broom flies past, twigs and wind; then lands | 1.6 | 2 | N | `witchfly.js` |
| `pot-bubble` | a thick soup bubbles in an iron pot, loops | 4 | 1 | S | `potion.js` |
| `pot-drop` | something falls in the pot, it answers "blob" | 0.8 | 3 | N | `potion.js` |
| `potion-pour` | a slow pour out of a small bottle | 1.5 | 2 | S | `potion.js` |
| `puzzle-piece` | a piece of stone clicks into its place | 0.3 | 3 | N | `holpuzzle.js` |
| `stone-roll` | the round stone rolls over sand, loops | 1.5 | 1 | N | `set-hol.js` |
| `stone-turn` | a round stone turns a quarter in the floor | 0.7 | 3 | N | `set-hol.js` |
| `vines-up` | vines pull up and the way is open | 1.6 | 1 | N | `set-hol.js` |
| `flower-drink` | a bud drinks and opens | 1.8 | 1 | S | `set-hol.js` |
| `stool-sit`, `picnic-cloth` | sits down on a log; a cloth and a basket | 0.6 | 2 | S | `seats.js`, `picnic.js` |

## meadow

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `cow` | a mild low moo, not long | 1.2 | 4 | N | `moo` |
| `cow-lick` | one long wet lick, hair goes up | 1 | 2 | N | `farm-jokes.js` |
| `calf-moo` | learns to moo, in three steps: a peep; half a moo; one so big it startles itself. A file each | 0.4 to 1.6 | 3 | N | `farm-jokes.js` |
| `calf-drink` | sucks at a bottle | 1.5 | 2 | S | `farm-jokes.js` |
| `milk` | milk in a tin pail: two squirts | 0.9 | 3 | S | `farm.js` |
| `pig` | a large lazy grunt | 0.7 | 3 | N | `oink` |
| `pig-mud` | rolls over in mud | 1.2 | 2 | N | `farm-jokes.js` |
| `piglet-run` | tears round squealing with joy, soft | 1.4 | 2 | N | `farm-jokes.js` |
| `chick` | a chick under its mother | 0.2 | 6 | S | corn chicks |
| `egg-lay` | the hen strains a little, then an egg in straw | 1.4 | 2 | N | `farm-jokes.js` |
| `goat` | a dry cheeky bleat; from high up the last one, with a faint echo | 0.7 | 4 | N | `bleat` |
| `lamb` | a lamb, high and thin, a bit lost | 0.6 | 4 | N | `corn.js` |
| `ewe-call` | its mother calls and waits | 1 | 3 | N | `corn.js` |
| `shear` | two snips and wool falls | 0.8 | 3 | S | `farm.js` |
| `peacock` | one soft honk, far less shrill than a real one. Also the castle's | 0.8 | 2 | N | `farm-jokes.js` |
| `peacock-fan` | the fan opens and shivers: a hundred dry feathers | 1.2 | 3 | S | `farm-jokes.js` |
| `monkey` | a small "oo-oo", curious | 0.6 | 5 | N | `squawk`, `monkeys.js` |
| `vine` | a vine creaks as it swings | 1.2 | 3 | S | `monkeys.js` |
| `otter` | knocks a pebble on a shell; a squeak | 0.6 | 3 | N | `monkeys.js`, `peak.js` |
| `rabbit` | quick soft paws; a thump with a hind foot. Also the castle's | 0.4 | 3 | S | `corn.js` |
| `birds-scarecrow` | three crows, mild and grumbling | 0.7 | 3 | N | the scarecrow |
| `corn-push` | walking through tall stalks | 0.6 | 6 | S | `corn.js` |
| `turnip` | four people pull, the earth creaks, out it comes, all sit down | 3 | 1 | N | `fieldfolk.js` |
| `hay` | jumps in hay | 0.6 | 4 | S | `farm.js` |
| `bale` | a round straw bale rolls | 1.4 | 2 | N | `rolling.js` |
| `oven` | an iron oven door, a warm glow | 0.9 | 2 | N | `bakeui.js` |
| `dough` | a whisk through batter; a hand in dough | 0.9 | 3 | S | `bakeui.js` |
| `brush-paint` | a brush over canvas. Also for the toymaker | 0.5 | 4 | S | `portrait.js`, `atelier.js` |
| `gate` | two sheep bump a wooden gate open | 0.9 | 1 | N | `corn.js` |
| `kite` | a paper kite tugs and flaps | 1.2 | 2 | S | kite, meadow and beach |
| `balloon-basket` | a warm breath of fire and creaking wicker, soft | 2 | 2 | N | the balloon |
| `trampoline` | canvas and springs, going down, letting go | 0.5 | 4 | N | `trampoline.js` |
| `climb` | a hand on rock, a little grit falls | 0.3 | 6 | S | `climbwall.js` |
| `rope-bridge` | an old rope bridge creaks | 1 | 3 | S | the mountain |
| `through-waterfall` | right through a waterfall and out the other side | 2 | 1 | N | `gorge.js` |
| `water-slide` | a long slide down in water, loops; and a splash at the end | 3 | 1 | N | `peak.js` |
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
| `gull` | one gull, far off, not shrill | 0.9 | 5 | N | `squawk` |
| `gull-near` | mutters to itself, short | 0.4 | 4 | N | `gullgame.js` |
| `crab` | small claws on a board | 0.5 | 4 | S | `peep` for crabs |
| `sandpiper` | quick feet, a thin "wheet" | 0.4 | 4 | S | `walkfx.js` |
| `seal` | a round friendly bark, a wet clap of flippers | 0.7 | 4 | N | `bark` at the seals |
| `seal-pup` | the same, small | 0.4 | 3 | N | `lagoon.js` |
| `turtle` | a slow puff through the nose | 0.6 | 2 | S | `critters2.js` |
| `fish-jump` | a fish out of the water and in again | 0.6 | 4 | N | `pierplay.js` |
| `puffer` | a balloon let go under water, whizzing round, funny | 1.8 | 2 | N | `mermaids.js` |
| `octopus` | a wet arm lets go: "plock" | 0.3 | 4 | S | `mermaids.js`; also deep sea |
| `shell-horn` | first only breath; then a low warm conch. A file each | 1.4 | 2 | N | `mermaids.js` |
| `mermaid-laugh` | a woman's laugh, light | 0.9 | 3 | N | `mermaids.js` |
| `loose-plank` | a loose plank clacks and splashes | 0.4 | 4 | N | `steiger.js` |
| `crab-line` | a line goes up, dripping, a bucket | 1 | 3 | N | `steiger.js` |
| `swim-stroke` | one calm crawl stroke | 0.8 | 5 | S | `lagoon.js` |
| `dive-in` | the board bends, silence, a clean splash | 1.8 | 3 | N | `divingboard.js` |
| `spout` | grandpa blows a fountain from his mouth | 0.9 | 2 | N | `lagoon.js` |
| `raft` | logs rub together, water between | 1.2 | 3 | S | `raft.js` |
| `castle-jump` | a sand castle jumped flat | 0.6 | 3 | N | `beachkit.js` |
| `frisbee` | a disc by, a hand catches it | 0.8 | 2 | S | `beach.js` |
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
| `star-found` | the light finds the star: one soft celesta note and a breath | 1.6 | 1 | N | `seastar.js` |

**At the beach bar**, heard only near it, the island's music stepping back: `bar-loop` (nylon guitar and shaker, lazily, 40 s, loops). A tap on the dancers: `bar-salsa` (guitar, claves, soft
congas, 100 bpm, 40 s, ends) and `bar-rumba` (slower, warmer, 88 bpm, 40 s, ends). White notes, music style line, `game/sfx/beach/`, -20 LUFS. The guitarist still plays Old MacDonald from single notes, with neither of these beneath it.

## sea: the voyage, diving, the deep

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `oar` | one stroke of an oar: wood, pull, drops | 1.1 | 5 | S | `boat.js` |
| `ring-up` | a big ring comes up out of the sea | 1.2 | 2 | N | `voyage.js` |
| `ring-through` | rowed through: the ring turns gold. The game adds a note, one higher each time | 0.6 | 1 | S | `voyage.js` |
| `whale-blow` | a whale breathes out, a fountain | 1.8 | 2 | N | `voyage.js` |
| `whale-song` | a whale's song, short, warm and friendly, three different phrases | 2.5 | 3 | N | `whale` |
| `bottle` | a bottle bobs, a cork, a rolled note | 1.4 | 1 | N | `voyage.js` |
| `eruption-rumble` | the sea growls, far off; three files, each nearer | 3 | 3 | B | `starchase.js` |
| `eruption` | a great soft "whoomp" of water, and up they go | 3 | 1 | B | `starchase.js`, `boat.js` |
| `dive-under` | under water: the world goes dull | 1.2 | 1 | N | `set-duik.js` |
| `swim-under` | one kick of the flippers under water | 0.7 | 4 | S | `set-duik.js` |
| `fish-school` | forty small fish turn at once | 0.6 | 3 | S | `set-duik.js` |
| `clam` | a big shell opens, slowly | 0.9 | 1 | N | `set-duik.js` |
| `ray` | bursts up out of the sand and glides off | 1.3 | 1 | N | `set-duik.js` |
| `carp` | a fat fish is tickled and moves over | 0.9 | 2 | S | `set-vijverduik.js` |
| `sonar` | one round wooden "ponk" and its echo, no submarine film | 1.4 | 2 | N | `sonar` |
| `sub-motor` | a small wooden propeller, loops | 2 | 1 | S | `set-diepzee.js` |
| `sub-hatch` | a round hatch shuts and its wheel spins | 1.6 | 1 | N | `set-duikboot.js` |
| `claw` | a cable runs out; a claw shuts | 0.9 | 2 | N | `sub.js` |
| `ink` | an octopus puffs ink and is gone | 0.7 | 2 | N | `set-diepzee.js` |
| `angler` | a small light goes on: a tiny warm "oo?" | 0.7 | 2 | S | `set-diepzee.js` |
| `walrus` | a big friendly grunt | 0.8 | 3 | N | `hoho`, `set-duikboot.js` |
| `walrus-drum` | drums on his belly, one beat | 0.25 | 4 | N | `set-duikboot.js` |

## castle

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `dragon` | the baby dragon: a small purr with a crackle in it | 0.7 | 5 | N | `castle.js` |
| `dragon-sneeze` | tries to breathe fire: "a… a… pff" | 1.2 | 3 | N | `drakenmolen.js` |
| `dragon-fire` | a small warm flame, soft | 0.9 | 3 | N | `castle.js` |
| `mill-wheel` | a wooden water wheel turns, loops | 4 | 1 | N | `drakenmolen.js` |
| `mill-brake` | a big wooden lever, the wheel stops | 1 | 2 | N | `drakenmolen.js` |
| `sluice` | a wooden gate in a gutter goes up or down, the water changes its way | 1 | 3 | N | `drakenmolen.js`, `waterworks.js` |
| `flour` | falls in a sack of flour, a cloud | 0.8 | 2 | N | `castle-jokes.js` |
| `gate-lift` | a stone gate pulled up by a warm lantern, slow and light | 3 | 1 | N | `drakenmolen.js` |
| `swan` | a soft low trumpet, short | 0.7 | 3 | N | `zwanenmeer.js` |
| `swan-horn` | a swan opens its beak to sing and a ship's horn comes out | 1.4 | 1 | N | `castle-jokes.js` |
| `cygnet` | a small husky peep | 0.3 | 5 | S | `zwanenmeer.js` |
| `swan-boat` | wood glides through water; bumps softly on a bank | 1.2 | 3 | S | `zwanenmeer.js` |
| `hedge-turn` | a whole hedge turns on a wooden pivot | 1.6 | 2 | N | `rozendoolhof.js` |
| `shears` | clips a rose bush, three snips | 0.8 | 3 | S | the rose keeper |
| `gear` | wooden cogwheels turn into each other, loops | 2 | 1 | N | `gearworks.js` |
| `gear-place` | a wooden wheel on its peg; does not fit: a dull knock. A file each | 0.4 | 2 | N | `gearworks.js` |
| `gear-jam` | everything strains and rattles, then lets go | 1.2 | 2 | N | `gearworks.js` |
| `chain-tight` | a heavy chain is wound tight and drops into its catch | 2.2 | 1 | B | `gearworks.js`, `waterworks.js` |
| `automaton` | a wooden bird, a frog, a knight, each moves once. A file each | 0.5 | 3 | S | `gearworks.js` |
| `carousel-wind` | a big key winds a spring, one click | 0.2 | 4 | S | `draaimolen.js` |
| `carousel-ring` | a brass ring is caught | 0.5 | 2 | N | `draaimolen.js` |
| `bucket-fill` | water in a big wooden bucket, getting fuller, loops | 3 | 1 | N | `waterworks.js` |
| `ice-melt` | ice melts from a dragon's breath: hiss, crack, drip | 2 | 1 | N | `waterworks.js` |
| `spring-water` | a warm spring bubbles up, loops | 4 | 1 | S | `warmebron.js` |
| `lion-ball` | a stone lion takes the golden ball in its mouth and grumbles, contented | 2 | 1 | N | `leeuw.js` |
| `drawbridge` | the great bridge comes down on two chains, and lies still | 5 | 1 | B | `ophaalbrug.js` |
| `horse` | a grown horse: a mild snort; a short neigh | 0.9 | 4 | N | `neigh` in `stallen.js` |
| `comb` | a comb through a mane | 0.6 | 3 | S | `stallen.js` |
| `pan-wash` | a sooty pan under a waterfall gets clean, rings a little | 1.2 | 3 | N | `waterval.js` |
| `cuckoo` | an old wooden cuckoo clock, once | 0.7 | 1 | N | `castle-jokes.js` |
| `king-snore` | a king snores: grand, long, a small whistle at the end | 3 | 2 | N | `snore`, `set-kasteelzaal.js` |
| `king-awake` | "hm? hmm! ho!" | 1.6 | 1 | N | `set-kasteelzaal.js` |
| `armour` | a knight moves one arm, light tin | 0.5 | 4 | S | `clang` |
| `jester` | three small bells on a cap | 0.5 | 3 | S | `jingle` |
| `scale-tilt` | a huge wooden balance tips slowly | 1.4 | 3 | N | `weegschaal.js` |
| `scale-put` | something laid on a pan: a crown of feathers, a bar of gold, a cup. A file each | 0.5 | 3 | N | `weegschaal.js` |
| `floor-open` | the scales sink into the floor and the stair is free | 3.5 | 1 | B | `weegschaal.js` |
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
| `reindeer` | a soft low grunt and a click of its hoof | 0.6 | 4 | N | `snow-jokes.js` |
| `reindeer-slip` | four legs slide apart on ice, slowly | 1.3 | 2 | N | `snow-jokes.js` |
| `penguin` | a small honk, a bit indignant | 0.5 | 5 | N | `peep` for penguins |
| `penguin-chick` | the same as a whistle | 0.3 | 4 | S | `snow-jokes.js` |
| `penguin-slide` | a belly over ice | 1.2 | 3 | S | `snow.js` |
| `skittles` | penguins fall over like skittles, soft | 1 | 2 | N | `snow-jokes.js` |
| `snowball-make`, `snowball-hit` | snow pressed in two mittens; a snowball lands | 0.4 | 4 | S | `snow.js` |
| `snow-off-fir` | a branch lets go of its snow | 0.8 | 3 | S | `snow.js` |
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
| `goose` | a mild honk; the goslings' peep. A file each | 0.5 | 2 | S | `set-verkeer.js` |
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

## candy: provisional

The island is being rebuilt as a surprise party to welcome the girls and the unicorn (no birthday song, no candles). **Make nothing here before that is
finished**, and read the plan again first. What goes in the rebuild gets no sound: the maze of small games, the cake's slide, the gumball machine, the xylophone.

Sure to stay:

| File | Sound | s | × | C | Where |
| --- | --- | --- | --- | --- | --- |
| `parrot` | a cheeky low squawk, not shrill | 0.5 | 5 | N | `squawk`, `parrotoar.js` |
| `gummy-bear` | a huge soft creature: a rubbery wobble and a deep "mm!" | 0.9 | 5 | N | `gummy.js` |
| `bear-cub` | a small honey bear's grumble | 0.5 | 4 | N | `cub-hunt.js` |
| `alpaca` | a soft hum, like a question | 0.7 | 4 | N | `sugar.js` |
| `gum-bubble` | gum chewed, a bubble grows, bursts | 1.6 | 2 | N | `candy-jokes.js` |
| `candy-lamb` | the marshmallow sheep: a bleat through a cushion | 0.6 | 3 | N | `candy-critters.js` |
| `flamingo` | a dry, elegant click | 0.4 | 3 | S | `candy-jokes.js` |
| `floss` | sugar threads round a stick | 1 | 2 | S | the floss seller |
| `rainbow-slide` | down the rainbow, long and smooth | 3 | 1 | N | `boat.js` |
| `biscuit-door` | a big biscuit door opens, crumbs fall | 1.6 | 1 | N | `biscuit-gate.js` |

In the new plan:

| File | Sound | s | × | C | What |
| --- | --- | --- | --- | --- | --- |
| `cake-fwoop` | a cake shoots up like a paper lantern: "fwoop". The island's joke, so it must be perfect | 0.8 | 3 | N | the square |
| `cake-sigh` | and sinks back with a sigh | 1.2 | 3 | N | the square |
| `behind-lolly` | somebody very big holds in a giggle behind something very small | 0.8 | 4 | S | the bear |
| `ball-roll` | a ball of dough rolls over wood, loops; drops a step | 1.2 | 2 | S | sweet works |
| `works-machine` | rolling pin, bellows, chocolate fall, sprinkle drum, colour tap, oven. A file each | 1 | 6 | N | sweet works |
| `crunch-loud` | such a crunch that everybody looks round | 0.7 | 2 | N | sweet works |
| `balloon-blow`, `balloon-pop` | a balloon swells; bursts into confetti, soft | 1.2 | 3 | N | cloud wood |
| `float-up` | feet leave the ground | 1.4 | 2 | S | cloud wood |
| `wrap` | the machine wraps something in paper, a bow; bursts open | 1.8 | 2 | N | paper works |
| `star-loose` | the star comes off the icing: threads stretch, pop | 1.4 | 3 | N | the top |
| `lights-out` | lamps go out ring by ring, then nothing | 2.5 | 1 | S | the dark |
| `lights-on` | light runs down over the cake and across the island | 3 | 1 | N | the surprise |
| `surprise` | everybody jumps out: glad voices, no words, paper horns | 2 | 1 | N | the surprise |
| `party-blower` | a paper party horn unrolls | 0.6 | 3 | N | the party |
| `party-train` | three biscuit carriages on rails of streamers, loops | 2.4 | 1 | N | the train |
| `cream-land` | lands in a bowl of whipped cream | 0.9 | 2 | N | the fall |

## The birdwatcher, on every island

Group `people`. The running joke of the game, so he has sounds of his own: `watcher-hm` (peers through binoculars, "hmm!", 0.6 s, 3 takes, N), `watcher-tiptoe` (tiptoes in big
boots, 1 s, 2 takes, S), `watcher-surprised` (a breath in and a small "oh", 0.5 s, 2 takes, N). His sneeze is `sneeze-man`.

## Story moments

Effects in time with a film. Make them with the island they belong to; look at the film first, with `?dev` on the game's address.

| Moment | What is heard |
| --- | --- |
| The dream, the morning | `wiegelied`; it fades with the last star, then `village-day` and one sparrow |
| The forest wakes | the five notes she chose, played by the harp; `birch-wake`; then `bos` begins for the first time |
| The egg found | music gone, `cave`, one held harp note; the first `egg-knock` |
| The potion | `pot-drop` three times, `pot-bubble` faster, `puff` |
| The hatching | silence, `egg-knock`, silence, `egg-crack`, `baby-sleep` stops, `baby-hello` for the first time. Twinkle on the music box only after that |
| The dune | see sound.md: nothing but wind, sea and a gull |
| The eruption | three `eruption-rumble`, a second of nothing, `eruption` |
| The baby falls | `whistle-down`, and a soft landing. Not a sound of pain; then `baby-sad` |
| The wings, the first flight | `pot-bubble`, `wing-beat` hesitating, `take-off`, and `vlucht` begins |
| Mama comes | `star-home`, two seconds of nothing, `mama-call` from far, `mama` |
| Home and to bed | `feest` ends, `mama-soft`, `wiegelied`, the breathing of two children, off |
