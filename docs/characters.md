# Who lives here, and what each one does

Every character and animal in the game has an interaction of its own, funny, cute, meaningful or a mix; also two copies of
the same animal, and two interactions each where that makes sense. Only jumping up a little when tapped is not one. No interaction is better than a stupid one.

**Read this before you give anyone something to do, and change their row when you have.** Ideas are shown first, one island at a
time; the owner picks, then it is built.

## The bar

The rules for a new interaction are in the skill `characters-and-objects` (`.claude/skills/characters-and-objects/SKILL.md`, "What they do when touched"):
it comes from who they are, a hop does not count, no joke twice, also without the unicorn, no zoom. Gifts (`likes.js`) and worn flowers
and socks (`wear.js`) work on nearly everybody in the same way, so they do not count.

## How to read it

Taken from the code on 2026-12-22 (main `1419446`): every set was loaded and its figures listed, then each one's tap was read
in the source. It was not played through, so a row can be wrong in the detail.

- **own**: a real interaction of its own. Leave it, or add a second.
- **thin**: something happens, but it is one small thing or a trick it shares.
- **hop**: only hops, makes a sound or throws confetti.
- **flock**: small ones that move together.
- **job**: hands her something or runs a machine; that is its part.
- ⧉ does exactly what another one does.

## Her own unicorn (everywhere)

| Who | Now | Is |
| --- | --- | --- |
| her baby unicorn | the place decides (`unipet.js`). A tap: leans against her to be scratched, more with every tap, until she steps aside and it topples; by flowers: petals on its nose; at smooth water: a fright at its own reflection; beside somebody asleep: tiptoes, and freezes if tapped. On a toy, ridden or in the water: the old hop | own |
| the sisters | floss together | own |
| the birdwatcher (every island) | one man in a green coat who hides, badly (`watcher.js`). Meadow: thin among the corn, a cob on his hat. Forest: a tree among the pines, his hands for its top. Beach: a parasol beside the swimmers' green one. Castle: a clipped bush in a pot. Snow: waddles along with the penguins. Village: a big flower on one of the heaps by the greenhouse. Candy island: a candy cane in a row of them, one arm for the hook, a red ribbon round him. He looks left and right; close by he shuts his eyes; a tap, and he peeps with one | the same everywhere, on purpose |

## Village (dorp)

| Who | Where | Now | Is |
| --- | --- | --- | --- |
| dog (hond) | beside its kennel, east of grandma's house | follows, fetches, rolls over, goes into its kennel, can be dropped in the brook by finger: loves it, shakes itself dry over her, sock dance; one errand at a time for the others (`errand`): sits quietly by the accordion, trots after the postman's sausages, takes the sand girl's bone and buries it | own |
| raccoon (wasbeer) | the lawn beside the mud kitchen | potters about round the kitchen and the crates by itself, and sits down at the water to wash its paws; thrown in the brook: comes out thin and dripping, sits down and wrings its tail out like a cloth, then the tail springs out enormous, paws in the air; walks home (`brookplay.js`, `raccooncard.js`) | own |
| hen (boomgaardkip) | by the fruit crates | goes a few steps, pecks in the grass, and on, never far from the crates; thrown in the brook: feathers fly, climbs out and tells the girl off, three hops and clucks; walks home | own |
| toe fish (teenvis0–5, teenvis-groot) | the sea before the broad rock, past the stepping stones | swim round there and leap now and then; nibble her toes when she sits with her feet in the water, flee when she kicks and come back with one more; when she sits still the big one comes up, kisses her toes, and all of them leap (`tickletoes.js`) | own |
| pigeons duif1–5 | square | all fly up when she walks in or taps, and land a few steps on; also off the old man's hat and arms | own |
| old man (duivenman) | square, west of the fountain | by himself: looks at the pigeons, now and then drops them a few crumbs. A tap: crumbs from his paper bag, all five fly in to eat; the next: one sits on his hat, he looks up at it; the next: crumbs on his sleeves, arms out, all five on him; then a tap tickles him, and after a while they fly off (`pigeonman.js`) | own |
| girl zandkind1, boy zandkind2 | sand heap, slide | play by themselves: she shovels a heap, he turns towers out of his bucket and looks on as they fall; she can help or flatten both; tap her: digs herself in, pops up with a bone, a teapot, a mole; tap him, by turns: a robot with the bucket over his whole head, bonk, falls into the heap, or down the slide onto his bottom; a tap on the bucket: always the robot | own |
| flower lady (plukster) | market garden, by the flower bed | holds an empty paper cone; a tap: thinks of a bouquet; ties three flowers into one that hops to the girl, then thinks of a house with a flower box filled | own |
| first duck (eend1) | pond | goes under tail last, comes up with a hat: water lily, leaf (over its eyes), paper boat, the fisher's float. Wears it until the next dive (`pondfolk.js`) | own |
| mother duck (eend2) | pond | one quack: the ducklings race out and climb on her back, the fourth on her head; she sinks to her neck, they float off | own |
| ducklings eendje0–3 | reeds | a tap on the reeds and they swim out in a row behind their mother. One tapped shoots past them all, looks round, and leads everybody round once more, wiggling | own |
| tortoise (schildpad) | cat's islet | tucks in, shuffles, the head comes out at the back, looks, in again, out right; then plods on. Tapped as it walks: legs a fan, dust, no faster, then it sits down (`tortoise.js`) | own |
| foals veulen0–4 | pen, after finished rounds | each its own, and it stays that foal's: one copies her unicorn (or the girl, without one) and is copied when tapped; one hides its head behind a neighbour; one gallops at the jump, brakes and crawls under; one chases its tail till it is dizzy; one sleeps on while it is tickled, one leg, two, four (2026-12-23) | own |
| grandma (oma) | bench by her side door | knits; dozes when alone. A tap: knits like mad, the scarf grows over the grass, the third winds round the unicorn (round the girl before there is one), who shakes free: all the extra knitting bursts into little paper squares and the scarf is as short as it was. Its end pulled: undone to bare needles, she laughs (`scarf.js`). Once the witch has asked: holds up her smallest button, and her cat makes off with it (`runwool.js`); she hauls the thread in hand over hand | own |
| father (vader) | playground bench | up goes his newspaper, and his eyes follow her through the two holes in it; tapped while he spies: caught, eyes shut tight, and another look; a shoe flown off the swing lands on top of it, and he holds it up until she has it back (`folk.js` father) | own |
| bouncy ball with ears (skippybal) | playground, the open front of the sand | a toy with a face: she hops about on it holding its ears, every hop higher than the last; walked into it bounces away; never in a film (`hopball.js`) | own |
| accordion man (muzikant) | corner of his house by his red door, on the square | he plays as soon as she stands there; she claps along until her sister has come running, and she and her sister dance to A Tip of the Cap on the cobbles before him, every move on its beat: hand clapping, a gallop with both hands joined, skipping round the unicorn, three stamps that she answers with her hind legs (without her: her sister does), a leap onto the last chord; he tips his cap (`squaredance.js`). Tap him or the dancers to hurry them all, until the bellows give out and everybody sits down laughing. Her dog sits and listens | own |
| fisher (visser) | pond | a small fish, a big orange fish, a boot; a lucky fish for the boot; holds on when the duck comes up under his float, and laughs | own |
| window lady (raamvrouw) | upstairs window | a tap: the rug slips, sails down onto the girl, who walks about as a rug; the next tap: she waters, a flower comes up on the girl's hair; a tap on the girl or the flower and it hops off (`rug.js`) | own |
| sill cat (dorpskat) | sill in grandma's gable, above her bench, and the roofs | each tap: on to the next roof (grandma's, the post office, the accordion man's) one at a time; from the last it sees the baby birds (thought bubble), leaps for the pink house, falls flat and trots home to its sill; stroked: on the sill it leans until it slides off, hangs, climbs up, on a roof it purrs (`benchlife.js`). For the witch's button: rolls off on grandma's wool, sits tied up in it, slides home on its bottom, sneezes itself free (`runwool.js`) | own |
| postman (postbode) | round of the houses | stands and looks on while the girls dance on his way; the lost letters and his cap; then the village's drawing for her house (once), and a fish, a boot, sausages (`postbag.js`) | own |
| nestlings nestvogel0–2 and their mother (moedervogel) | the pink house's sill | first tap: one flies a little circle and lands proudly; the next: another flaps, hangs, falls into the flower box below, feet up, a leaf on its head; its mother flies in from outside the picture, carries it back by its tuft and nudges it (`nestbirds.js`) | own |
| butterflies | flowers | land on her head when she stands still | own |
| dolphin (dolfijn) | bridge | leaps over it; tapped in the air it flips | own |
| fortune teller (waarzegster) | hut | tells what comes next from her ball; from the round window over her door she watches the bridge, and is down at her table by the time somebody is at the door | own |

## Forest (bos)

| Who | Now | Is |
| --- | --- | --- |
| hedgehog (egel) | shy ball that rolls, picnic, leaf pile | own |
| owl (uil), owlets | hoots, hide and seek at night | own |
| deer (hert) | comes when she stands still, nuzzles, goes along. A tap in its glade: leaps the fern; then the hazel; then the fallen trunk; then back over all three. Along with her, away from the glade: bounds on the spot, stiff-legged | own |
| squirrel right of the oak's ladder (eekhoorn) | digs for its acorn: nothing; a leaf on its head; the acorn, and up into the oak with it; the fourth tap is the old one, up the tree and an acorn falls | own |
| squirrel left of the oak's ladder (eekhoorn3) | stuffs three of the acorns under the oak in its cheeks, which grow with each (a tap on an acorn: that one); then it climbs, heavy, to the bough under its hollow in the trunk and pops them in one by one, its cheeks thinner each time. They show over the hollow's lip, and new ones drop from the crown | own |
| travelling squirrel eekhoorn2 | buries seeds that grow into trees; a tap: one long leap towards her, and it follows | own |
| pine marten (marter), the treehouse | lives on and in a chest of drawers against the back wall, and is longer than it (`marten.js`). A tap: head first into the top drawer, socks fly, and his head looks out of the third while his behind still sticks out of the top; the next: head out of the top drawer, tail out of the bottom one; the next: sees that tail, chases it through every drawer, comes out on top with a sock on his head and shakes it off. For the witch the same search ends with the tiniest mitten on the tip of his tail: a tap, and it is hers. By himself he sits up, looks over the edge, naps | own |
| boar (zwijn) and two piglets | rubs its side on its tree: first leaves on the piglets; a long rub, and only two snouts stick out of the heap; they shake it off. For the witch they dig up the red mushroom (`pigdig.js`): the mother smells it, digs, a clod of turf lands on the piglet's head, it comes round to help, two heaves in vain, and at the third the piglet sits down on its bottom | own |
| fox (bosvos) and wood mouse (bosmuis), the signpost's clearing | mousing: a tap on it or on one of its three ferns: listens, gathers, a high leap, nose first into the fern, only legs and brush out; comes up with a frond on its head while the mouse looks on. The next: the mouse climbs up it and sits on its head, it looks left and right. The next: looks up, curls up, the mouse on its back. The next: one eye open, the mouse runs, it stretches. No unicorn in it (`fox.js`) | own |
| four gnomes (kabouters), the bluebells | out of their little doors and on top of each other, until the top one is as tall as she is and lifts his hat; they tumble and get up in each other's hats; big on small gives way at once. As small as they are, by the potion, she plays with all four: behind each door another thing to do (blue: a campfire they build, light and sit round; yellow: a dance in which each has a silly move of his own; red: jumping each other up with a plank over a stone, on to one tower; pink: a ride on his ladybird, all of them hanging on behind, through the air too) | own |
| three tidy gnomes (opruimkabouters), the landing glade | she runs through their neat heap of leaves: hands up, and they rake it back; the next time the smallest lies on top and flies up with the leaves; then they jump in themselves. A tap: pats the heap smooth | own |
| witch, harpist, woodpecker | their stories, Behind the Beech with the forest animals, the stuck beak | own |
| red ladybird (lieveheersbeestje0), the beech | a leap, twice head over heels; all of these creep about, do their trick where they are, and go on | own |
| yellow ladybird (1), the oak | plays dead: tips on its back, legs up, peeps left and right; paddles, rocks, pops upright | own |
| orange ladybird (2), the bluebells | spins like a top and staggers, giddy | own |
| black ladybird (3), the fawn's glade | flies a round and lands with a wing hanging out like a shirt tail; goes round after it, folds it away | own |
| pink ladybird (4), the landing glade | opens its wings and flies a hop further, as it always did (`ladybug.js`) | thin |
| blue caterpillar (rups0), the cabin | spins itself in; the cocoon shakes, a butterfly flies out of it and away, and another caterpillar looks out | own |
| brown caterpillar (rups1), the hedgehog's nook | stands up stiff and is a twig; peeps out of one eye; sways and falls flat | own |
| lilac caterpillar (rups2), the picnic | a leaf comes down before it; three bites, and it is gone | own |
| green caterpillar (rups3), the boars' glade | a golden leaf comes down on it; it sleeps rolled up in it, walks a way in it, and it springs open | own |
| orange caterpillar (rups4), the witch's garden | wriggles out of its coat and has another colour under it, five in turn; the empty coat lies there a while | own |

## Meadow (wei)

| Who | Now | Is |
| --- | --- | --- |
| cow (koe) | a tap: a long wet lick, and her hair (or the hat on it) stands straight up for a while | own |
| kittens (hooikatjes) | in the hay in the pasture's shed: only their ears; each tap one more looks out, all three mew, and they dive back in; asleep at night | own |
| the pasture's sleepers (bedtime.js) | at night cow, calf, sheep, lamb and pigs sleep in one heap in their shed; a tap: it lifts its head and says something; a gift: it comes to the doorstep for it | shared |
| calf (kalf) | drinks from the bottle, eats from the pail, jumps for joy when brushed (every animal of the farm has its own answer to the brush and the pail: `glad` and `thanks` in `carebits.js`); learns to moo: a peep, half a moo, then one so big that it startles itself, and the cow answers | own |
| piglet (big) | rolls over in the mud and walks about brown; the next tap shakes it off | own |
| piglet (big2) | tears round the mud, its curly tail pulled straight, boing at the end; a round more with every tap, up to three | own |
| hen (erfkip) | goes to her nest by the hen house and lays an egg; with three she sits on them | own |
| hen (erfkip2) | a dust bath; comes out as a ball of fluff, then shakes it smooth | own |
| hen house chicks (hokkuiken1-3) | learn to fly, each at its own pace: every tap the next try, first upside down in the straw, a somersault, then round the room and onto the girl's head; a tap there: home to its perch | own |
| hen house hen (hokkip) | gets up off her nest and looks: a coin under her, after that an egg | own |
| goat (geit) | climbs the rock face, a ledge higher with every tap; bleats from the top, then comes down | own |
| mimic (naaap) | on its shelf on the mountain's lowest face; climbs beside her when she climbs the first wall, dances when she dances. A tap, by turns: the painter (thumb out, one eye shut, a leaf for a palette), the otter flat on its back, the girls' dance (`monkeys.js`) | own |
| swinger (slingeraap) | on a vine over the chasm, a real pendulum: a tap pushes it, most in the middle of the swing; high enough it lets go, rolls over in the air, lands on the goat's side, and jumps for the vine when it comes back | own |
| monkey mother (moederaap) | goes through her little one's fur. A tap when she is on that ledge: goes through the girl's hair and finds a leaf (eats it), a flower (behind her ear), a whole banana (home, half for the little one). The girl elsewhere: finds something in the fur and eats it | own |
| donkey (ezeltje) | kicks its round bale at the rabbits' hill: nearly up and back against its own bottom; over the top, and it fetches it; a miss, and it sits down (`donkey.js`) | own |
| its foal (ezelveulen) | kicks like its mother and lands flat on its chin; tears round her; drinks. With the baby unicorn: they kick the bale over the hill together, roll on their backs, and nose each other off the rabbits' hill (`foal.js`) | own |
| little monkey (aapkind) | wants up the rock: slips from the second knob onto its bottom, then from the fourth; the third time, and ever after, all the way up, waves, climbs down | own |
| peacock (erfpauw) | opens its fan; the next tap it rattles and turns right round, fluffy behind first | own |
| sheep schaap, schaap2 | wool flies off, shorn | own ⧉ |
| the little ones of the pasture (lam, kalf, big, big2) | play with the baby unicorn when she comes by: tag round the ewe, leaping over the big pig, hopping in turns (`pengames.js`). Piglet big2 gets no slice at the feast and has the last bite, up on the table | own |
| lamb (lam) | leaps, goes along; in the storm it comes for the girls and leads them to the shed (a tap then: it thinks of the shed); the morning after, it leaps into their arms in turns for a hug | own |
| its mother at the gate (schaap, while the lamb is lost) | calls; thinks of the lamb among the corn only when tapped, never by herself | job |
| pig (varken) | oinks, shakes off mud | thin |
| otter (sometimes called the beaver) | knocks with its pebble by itself; a tap: it dives, and that seems to be all; after a quiet moment it squeaks up at the spring and comes down the whole slide into its tarn, a little hop off the end, then a high jump, then a somersault with a splash that wets her. How it got up there nobody sees | own |
| farmer (boer) | tall and thin, a moustache, a stalk of straw in his mouth, his trousers in his boots; hoes his way along the turnip rows of the farm's field. A tap: the enormous turnip: he pulls, then she, her sister and the unicorn (or a field mouse) behind him, one more a tap; out it comes and all sit down | own |
| corn propper (steuner) | on the grass by the village's bridge, before the corn: holds up a stalk that does not need it. A tap: waves with one hand and it sinks down on him; the next: tiptoes off, it leans after him and he runs back; the next: the tassel makes him sneeze, he sits on his bottom, it stands by itself, and he goes and holds it up again (`cornprop.js`) | own |
| football boys (spits, keeper) | real football: they pass and wait for her. One tap on the ball and she goes after it until she has it, and the boy lets her come; a tap on a boy and she kicks it to him, with the same kick as every ball (`kickleg.js`) | own |
| baker (bakker) | by turns: a bun for her; juggles his three buns; throws them too high: one comes down on his hat, which goes over his eyes, one for the unicorn, one for her. At the feast he calls everybody to his table (`cakefeast.js`) | own |
| painter, flute player | the painter: her portrait, first a duck in her own hair and dress (then a nose, then all askew), the next tap a lovely one in what she wears, then a picture of the painter's own in three taps, all on one canvas that never changes size (2026-12-23); the flute player: walks round the farm playing, the piglets, the lamb and the sheep in a row behind him; a tap on the way, and a hop runs down the row | own |
| gardener (tuinman) | asleep in his wheelbarrow under the yard's big tree, and sleeps through every tap: turns over, his bottom with a patch on it up; slides right down, his hat for a lid that his snore lifts, two boot soles beside it; turns once more, and the barrow stands on its nose with him in it like a cupboard, then falls over him like a blanket; gets up on his two boots, the hat on its wheel, walks a few steps, stands there and snores, walks back and drops him in again. Only a full watering can wakes him: up he shoots, and waves sleepily (`folk.js` gardener) | own |
| scarecrow and its three birds | their own game | own |
| corn hen and her chicks (mais-kip, mais-kuiken1-3) | a tap on any of them: the chicks run in under her, she plumps down, heads pop out left, right and on her back; the next tap they tumble out | own |
| corn rabbit (mais-konijn) | flees twice, the third time it stays; a tap: leaps for joy over the corn, one more each time, up to three | own |
| rabbits konijn1–4 | run off in little hops when somebody comes near; now and then one goes down a hole and comes out of the other | own |
| **giant (reus)** | nose, belly, toes, the bell film, a toss, a stomp. The best in the game: measure the others by it | own |

## Beach (strand)

| Who | Now | Is |
| --- | --- | --- |
| crab fisher (krabber) | a step further each tap (`steiger.js`): one crab on his line, into the bucket; a heavy pull and three come up holding on to each other; a bare line, they have him by the big toes and he kicks and laughs; while he hums they climb out of the bucket as a row down to the water, the last one waves, and he turns the bucket over: one drop (2026-12-24) | own |
| fish woman (visvrouw) | the gull steals her fish | own |
| mermaid with the boots (zeemeermin1) | on a rock north of the jetty (`mermaids.js`; all three 2026-12-24, one step a tap, back to sitting after 9 s): shows two yellow boots on her fin; stands up in them, wobbling; two proud steps and head first into the sea, only the boots show, and up she comes with one on her head | own |
| mermaid with the shell horn (zeemeermin2) | blows and nothing sounds, looks into it; out flies the octopus who lives there, onto her head; now it sounds and the octopus dances, goes home and waves an arm | own |
| mermaid with the puffer fish (zeemeermin3, kogelvis) | tickles it into a ball; keeps it up with her tail; a poke, and it whizzes round like a balloon let go and lands in her lap, giddy | own |
| that gull (meeuw-steiger) | sidles to the pail and thinks better of it; after a theft all innocence with a fish tail in its beak, then slurps it in | own |
| swimming child (zwemkind) | tries to dive but the ring holds: legs in the air; beside her in the water it holds on and is towed | own |
| floating grandpa (drijver) | a fountain from his mouth, wiggles his toes | own |
| snorkeller | goes under, only the snorkel shows | own |
| seals (zeehondje), seal (zeehond) | the three on the lagoon's rock, a big slate one, a silver-brown one and a dark young one: a tap and one slides in and swims with her; a tap in the water and it dives and leaps over her (the big one high with the others after it, the second like a corkscrew, the young one flat on its tummy) or through the hoop; a tap in the air: head over heels. Seal at the pier: catches the ball she kicks on his nose, keeps it up and tosses that same ball back; tapped, he claps, and tapped again he holds his nose up and calls for it | own |
| crab (krab) | dances, digs in, goes along | own |
| whale (walvis, kliffwalvis; `whale.js`) | by the rings: a tap and he blows; at the castle's cliff he stands up out of the water, looks how high it is and waves; a tap and he lifts the boat on his fountain | own |
| turtle (schildpad) | tucks in; its own little crab (kapiteinkrab) in a paper hat climbs on, knocks until it comes out, and rides along as captain. Given a drink from the beach bar: two slow sips, and it shoots round over the sand on its own bubbles, the crab holding on to its hat; a calm drink: a bubble at every step | own |
| gull (meeuw) | after the lifeguard's whistle: takes it to the green parasol and blows it; brings it back | own |
| crabs ×3, sandpipers ×4 | run | flock |
| ice cream man | a scoop on top each time she asks, up to five; the top one lands on the unicorn's horn, or his own nose | own |
| lifeguard (badmeester) | two enormous eyes in the binoculars; whistles, and hands go up all over the bay | own |
| sunbather (zonnebader) | asleep, her book over her face like a little roof that goes up and down as she snores. Each tap the girl kneels at her feet and throws a load of sand on her: her legs, her tummy, then one big hill with only her head and ten wiggling toes out of it. The fourth tap tickles the toes: she comes up laughing, shakes the sand off like a dog, waves and lies down with her book again | own |
| guitarist, dancers (`beachclub.js`; on the sheet people2.html) | guitarist tapped: a party, both sisters floss, the two dance, the unicorn hops; again: faster. Her concert is a tap on the towel beside her. Salsa and rumba: they sway to her, laugh, sip. Salsa tapped: she twirls faster and faster, stands dizzy with stars round her head, her sunglasses slid down. Rumba tapped: he throws his hat up, it lands over his eyes, he gropes about until it is back | own |
| captain Ko | horn, hat, telescope, wheel, cannon, waving his map, taking it out of his coat and unrolling it; with two pirates before his ship (the outfit from the palm island) the dance of the wooden legs, till his goes through the deck and she pushes it back (`pegjig.js`). Given a drink from the beach bar: a sip, a nod, the rest into his cannon, and out comes a cloud of bubbles in its colours; a calm drink: one very large bubble, watched through his telescope, plop | own |
| father, toddler | dozes until she brings his sock; pours sand and claps for the castle and for the little boat when it sails (`beachkit.js`, `sandchannel.js`). The toddler, given a drink from the beach bar: up on two feet and flings it over the sandcastle, which keeps its colours until it is jumped flat | own |

## Candy island (regenboog)

| Who | Now | Is |
| --- | --- | --- |
| candyfloss man | sells; asked again while she has floss: a moustache of floss, twirled | own |
| alpacas alpaca, alpaca2 | carry sugar sacks; a tap: 1 a new hairdo each time, 2 a gum bubble that lifts it off its feet; then follow | own |
| marshmallow sheep spekschaap1, 2 | 1 goes flat as a pancake and springs up; 2 is sticky, they trot on as one long sheep | own |
| maypole children kind, kind2 (after the party) | she and her sister can join in: the four of them braid the ribbons down the pole and undo it again; 1 runs the wrong way and knots the ribbons, 2 has cheeks full of gumballs | own |
| hopscotch child (hinkelkind) | hops along on her spot when somebody goes; tries it herself now and then and never gets past the pair; a tap: falls on her bottom, the marshmallow sticks to it, she turns round and round after it (a tap: round again) and sits it back into the hole | own |
| flamingos flamingo, flamingo2 | 1 changes legs and lifts both, 2 loops its neck; each joins in the other's | own |
| parrot (papegaai) | squawks; the oar and drum story | own |
| the fair's parrot (kermispapegaai) | flies by, red behind the trunks, while she is alone; giggles just like her sister, so that she looks round, and only then shows himself; flies ahead to the leaves and the doors, and pecks at the bell | own |
| the fair's small fish, on the shore | she spits it out when she has washed up, and it hops back into the sea; later it comes along in every third jet out of a hole in the sand | own |
| the fair's flatfish, on the shore (platvis) | two eyes in the sand, that he shuts when she stands beside him; glides round the shore with her on his back, faster, leaps with a twirl, is blown up by the holes in the sand, and digs himself in somewhere else (`fair-flatfish.js`) | own |
| the fair's small snake (kermisslang) | a tap: ties himself in a bow, looks at it, is proud of it, and pulls himself loose | own |
| the fair's zebra (after the surprise) | trots to the flowers by himself and comes up with a petal on his nose. A tap: his stripes come out in colours; then they are dots; then they slide down and lie round his feet like socks, till they are black and in place again | own |
| the fair's bear with his barrel organ (orgelbeer) | in the garden, by the lantern on the wide way (`fair-organ.js`). A tap: he turns the wheel and plays a waltz, the sisters and the unicorn dance a waltz for three, hand in hand and hand in hoof, in figures. A tap in between: he stops dead and everybody freezes in the middle of a step; first he holds his breath, then he sways on one leg, then he falls on his bottom and all of them laugh. At the end he lifts his hat | own |
| the fair's two alpacas, in the garden | the hairdos and the gum bubble of the two above | |
| the elephant in the ball bath's hedge (olifant) | sucks up balls and sprays them over the bath; more and harder; holds its breath and sneezes (`fair-elephant.js`) | own |
| the small ray beside the fair's boardwalk | goes by with light behind it when she comes, and swims after every line a finger draws in the sea (`fair-sealight.js`) | own |
| three small fish there | one leaps out of a round drawn in the sea, all three out of a big one | own |
| the giraffe in the ball bath's hedge (heggiraf) | her neck is a slide: a ball on her head rolls down it, along her back and off her tail; three; a pile of nine (`fair-hedgepals.js`) | own |
| the snail in the ball bath's hedge (hegslak) | its house is a wheel: balls ride round on the rim and fly off, faster each tap, at last all at once; then it looks out with a ball on each eye | own |
| the fair's capybara (kermiscapibara), in the fourth teacup | lives there, up to its chest in the tea as in a hot bath, an orange on its head, eyes shut (`fair-bather.js`, `fair-cups.js`). However hard its cup spins it stays calm; only the orange lifts off and turns above it. A tap: it ducks and the orange floats, up it comes with full cheeks and blows, the orange dances on the jet, higher with every tap, and drops back on its head | own |
| the town hall's clock (stadhuis) | white: a tap, and one eye opens, three slow notes, asleep again. In colour: his moustache is the two hands; a tap spins it, and the square's animals march over the balcony in small, each time with another mishap: the elephant is too fat for the door, one comes late, one goes the wrong way, the last one waves. A knock at the door: two eyes in the letter flap | own |
| the fair's giraffe | a tap: an apple goes down her long neck as a bump; then three at once; then a whole melon, and a burp | own |
| the fair's elephant | blows soap bubbles: small ones; one big one; one as big as herself, which bursts over her head | own |
| the fair's kangaroo | a tap: popcorn flies out of her pouch; the pouch is empty and the little one looks out of it; it throws everything up in the air | own |
| the fair's hippo | practises her steps by herself. A tap: a turn on her toes; she is giddy; a great leap, and when she lands everybody round her hops | own |
| the fair's woman on stilts | strolls round and lifts her hat to the town hall's clock, which winks. A tap: she sways and just stays up; sinks down to the girls' height and waves; and goes up again | own |
| the fair's elephant, hippo and giraffe in the big wheel | they join the line when the girls want to ride, and get in after them. His seat sinks and the wheel goes slowly up and fast down; hers rocks, and over the top the seats beside her hop; the giraffe stands up and knocks on the seat above | own |
| the fair's panda (popcornpanda) | pushes the popcorn cart from guest to guest. A tap: pop, up it flies; pop, pop, far too much; all of it lands on the panda, who shakes it off | own |
| the fair's sloth (luiaard) | hangs on a string of lights and lights the lamps, very slowly. A tap: a slow wave; a yawn that makes the whole string sag, and up it jumps; falls asleep and the lamps go out behind him one by one, wakes with a start and for once is quick | own |
| the fair's mole (mol) | upstairs at a window. A tap: lets a basket down on a string, the panda fills it, up it goes, cheeks full; when the cart is out he calls down for it | own |
| the fair's chameleon (kameleon) | big and shy, green among the leaves beside the great doors, berries hanging over him. A tap: an eye opens; again: out he comes, in her pink with a bow; again: his tongue shoots at a berry and puts it on her nose (a piece of her lion's outfit). Before and after that every tap is another coat, which runs over him from his nose to his tail (the great doors with a hatch and two eyes in it, the parrot, blank paper, her dress, leaves) | own |
| the fair's lion (kermisleeuw) | sleeps in the sun at the last bend of the jungle path. A tap: opens his eyes and yawns; the next: sits up, takes a big breath and says a tiny "mew", and looks as if it was not him; the next: a very deep breath and a real roar, the plants shake, leaves fly and his mane blows over his face; he shakes it back, is proud, and lies down again. When she finds the great doors he strolls past her and may go in; he is back after the surprise | own |
| the theatre in the fair's town hall (toneel) | the fair's guests play what the two sisters did: the hippo with a carrot is the unicorn, the kangaroo and the zebra in wigs are the sisters. Each tap the next scene, one thing goes wrong in each; at the bow the carrot rolls off and the real unicorn eats it ([the scenes](islands/regenboog-theatre.md)) | own |
| the swing ride's three (zweefmolen: ostrich, guinea pig, bat) | always sit in the fair's swing ride. The ostrich has her eyes shut and, flat out, spreads her wings: a bird that cannot fly, flies. The guinea pig is a heap of hair until the wind blows it back and there is a face. The bat hangs asleep under its chair, then opens its wings. A tap twirls their chair round its strings | own |
| birds baaivogel1–2, suikervogel1–3 | fly to another perch | flock |
| snails baaislak, lollyslak | baaislak draws with sugar, lollyslak shuts its door and puts a light on | own |
| honey bear and cubs | their story; a hug; after the party the big one pours lemonade | own |
| gummy bear | hides behind his lollipop, thinks of what is missing, wraps, gives the present | own |
| lamb on the cloud (wolkenlam) | comes down with her on nine balloons, gives its own to the party | own |
| bears in the bakery | pour chocolate, shake sprinkles over the sweet | own |

## Castle (kasteel, kasteelzaal)

| Who | Now | Is |
| --- | --- | --- |
| little dragon | sits by the mill's glass tub and dreams of his ball, sneezes at a tap; with the ball out he flies to her, then smoke rings, his ball, his fire, and goes along | own |
| mill mouse (molenmuis) | falls into the flour sack, comes out white, frightens itself in the mill's window, is washed clean by the falls | own |
| moat swans grachtzwaan0–1 | 0 draws itself up to sing and a ship's horn comes out; 1 lifts its wings as sails and goes faster than it meant | own |
| swans zwaan0–1 | bow into a heart, look for their chicks | own |
| cygnets zwaankuiken0–2 | each has its own rescue; a tap afterwards: dives and comes home with a paper crown, a petal or a feather | own |
| peacock | fan that shimmers | own |
| rabbit | tiny doors | thin |
| wheelbarrow gardener | snorts, wakes the second time | own |
| rose keeper (tuinier) | clips his own bush: ball, heart, unicorn, one leaf; waters it and it grows back | own |
| trumpeter, toymaker, the stable's horses, dipper | their own things | own |
| window animals raam0–2 | owl in its nightcap draws the curtain; the chick is a cuckoo from a clock, shut out; the squirrel's nut rings the bell by the door | own |
| king, knight, jester, lady | three acts each, and the orchestra | own |
| 18 feast guests (feest-*) | dance; a tap: a piece of their own joke (dog and accordion man, alpaca, duck, candyfloss lady, peacock, little dragon, guitar, harp, flute, trumpet); the boy dances one turn with her; baker, shopkeeper, painter, ice cream man, witch and lamb say hello | own, six hop |

## Snow (sneeuw)

| Who | Now | Is |
| --- | --- | --- |
| Santa | quest, present, laughs | own |
| reindeer 1–3 | the nose is a lamp (once found); six fairy lights in the antlers, a note each; four legs slide apart on the frozen puddle | own |
| penguins 1–4 and chick | skittles; brings a pebble; walks in her step and looks at the sky; the chick rides on its mother's or the girl's feet; all duck for snowballs | own |

## Under water (duik, vijverduik, diepzee)

| Who | Now | Is |
| --- | --- | --- |
| oyster, its crab, ray | asleep, snoring bubbles; opens like a mouth on the oar, on a later dive on its pearl, and shuts with a big bubble; the crab on its lid slides down it; bursts from the sand | own |
| garden eels ×5 (tuinalen) | stare at her; a tap, or swimming close, and they shoot into the sand: the smallest looks first; the tall one comes up tail first; it goes on and on up to the surface | own |
| child in the ring, from below (ringbenen) | a tap tickles her legs; the next, she looks under water upside down | own |
| octopus, whale, anglerfish | changes colour and inks; sings back; lights up | own |
| jellyfish ×3, fish | pulse; scatter | flock |
| walrus (the submarine's jetty) | drums on his belly and fish leap to the beat: one, two, three with a roll; laughs. Then the submarine | own |
| ducks from below, fat fish, carp | kick their feet; school; sits on the crown | own |

## Hospital, shop, traffic

| Who | Now | Is |
| --- | --- | --- |
| patient, doctor | waves a crutch and wiggles toes; listens to her and the unicorn | own |
| the ewe in the meadow's outfit shop (breischaap, `ewe.js`) | the shop; her basket of wool: she knits from her own coat until it is nearly gone, winds the scarf round her own neck, and is woolly again | own |
| the ostrich in the fair's outfit shop (struisvogel, `ostrich.js`) | the shop; his box of bow ties: he dives in with his whole neck and has one more on, till they fly off as butterflies | own |
| the inchworm in the forest's outfit shop (meetrups, `inchworm.js`) | measures a wooden figure with his own back, higher at every tap, and a dress of leaves is pinned on; at the top he lets go like a tape, and the bump shakes it off | own |
| the hermit crab in the beach's outfit shop (heremiet, `hermit.js`) | four houses in a row and always likes the next one better: dashes over in his bathing trunks; caught on the long way back, he hides his eyes | own |
| scan nurse (zuster), shopkeeper | run the scan; the shop | job |
| scan operator (laborant) | holds a hand behind the screen and there are its bones: waves, a thumb up, a dog that barks | own |
| drivers (fox, pig, mouse, bear), cyclists (rabbit, hedgehog) | horn or bell, each its own pitch | thin |
| frog, goose and goslings | nothing: no effects on the traffic islands | leave |

## Order

The village is built (all five rounds, `docs/islands/dorp-characters-plan.md`), and so are all the others (`docs/characters-plan.md`), 2026-12-23.

## Who still only hops, or does nothing of their own

From the running game, 2026-12-23 (every figure's tap read):

- **Only hop**: at the castle's feast the baker, the shopkeeper, the painter, the ice cream man, the witch and the lamb (all but the
  shopkeeper do more at home; the hall is full enough). Done on 2026-12-23: the corn chicks, the sea turtle, the stable's foal and the
  mother unicorn (`characters-plan.md`, section 8). The sheep and mama of `set-eiland.js` stand on a test page only, not in the game.
- **Thin** (one small thing): the pig, the corn hen, the castle's rabbit, the drivers and cyclists; the egg's island's duck dives.
- **Nothing, on purpose**: frog, goose and goslings by the road; gulls, dolphins and the whale far out at sea.

## Recorded sounds

Use a species cue for the action that already makes the animal react. A seal calls with `sfx.seal()` even on the fishing line.
The village alone adds occasional greetings in passing. The king uses `kingSnore` for a reaction and `snore` for ordinary sleep.
Eating, swallowing and clapping follow the character's existing animation beats.

Island recordings load on entry after audio is unlocked. Register each local cue and the places where it plays in
`game/recordings.js`. A delayed cue from an island she has left stays silent. Quiet animals use the sound of their
movement, such as sandpiper feet or a crab snapping its claws. Keep puzzle pitches separate from animal recordings.

During hide and seek, the sister gives silent visual clues while she waits. She laughs in response to a guess or discovery.
