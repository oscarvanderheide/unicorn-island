# Things to do all over the world

The games, characters and answers that are not tied to one island: memorable characters, gifts and who likes what, the birdwatcher, rain, hide and seek, the camera.

## A character to remember on the meadow, the beach and the candy island

The meadow, the beach and the candy island each have a memorable character to play with, none tied to the
story:

- **The meadow's sleeping giant** (`giant.js`), lying in the grass on the south shore: hat fallen off, white beard, a mossy
  jumper with flowers on his belly, a big toe out of a hole in his boot. He breathes; close by he snores and a Z floats up.
  Nose: a twitch, a twitch, ATCHOO, petals everywhere and everybody near jumps. Belly: it rumbles and a little blue bird pops
  out of his beard for a loop. Toes: his toe wiggles and he giggles. He never wakes (until the bell, 2026-12-01: "The giant's bell" in `docs/islands/wei.md`). (2026-11-30: a tap on his belly now
  has her climb up and bounce on it four times first, a tap while she bounces one more; he lies flat, no turning after the
  camera; moved in so his hat is on the grass. The bounce is a fixed little film, not the trampoline's timed bounce.)
- **Captain Ko** (`captain.js`) on his little ship stuck tilted in the sand north of the lighthouse path. A tap on him: his
  brass horn, a wave of his hat and a laugh, a look through his telescope. The wheel spins and the ship rocks; the cannon
  goes boom in confetti.
- **The giant gummy bear** (`gummy.js`) in a pond of lemonade in the candy island's south, lemon slices floating. A tap: he
  jiggles. The bowl of sweets beside the pond: she takes one, gives it to him, he gobbles it and turns its colour (red,
  green, yellow, rainbow). His head: she climbs up and slides down his tummy into the lemonade. (2026-11-30: moved to the
  south-east, out from in front of the new painting corner; the bowl is a paper card of paper gummies.)
  (The lemonade is a
  shallow bathing place, she wades in ankle-deep (`S.water(h, pts, true, wade)`); a tap on him or walking into him is a hug:
  he shuts his eyes, lifts her into his arms with his paws round her back, squishes, hearts. His old tap-jiggle is in the hug.)
- **The gumball machine** (`gumball.js`, `fair-play.js`): a small one beside the sweet shop on the fair's street. A tap turns its crank, and a gumball
  drops from the hatch and rolls over the square to her, a real little ball (`dog.js` ball: rolls, bounces, walking into it nudges
  it; six at most, a seventh puffs the oldest). A tap on a gumball: she chews it and blows a bubble of its colour that swells until it
  lifts her off her feet, POP, down she comes giggling. Test: `ONLY=gum node cdp.mjs tests/t-fair-townhall.mjs`.
- **The painting corner** on the candy island (2026-11-30, `wonders.js` paint): a sheet of paper taped to the ground, red,
  yellow and blue paint at one side, water at the other. Long trails; red, yellow and blue mix (blue over yellow: green);
  the water washes her feet clean.
- **Feet on the paper** (2026-11-30): figures stand on the flat card drawn under them (`topAt` in `paper.js`), so paths,
  planks and steps no longer swallow their feet. Only cards made with `slab()` count: logs or boxes used as a floor do not.
- Test: `tests/t-paper-characters.mjs` (`ONLY=giant|captain|gummy`). Not heard by ear: the snore, sneeze, foghorn, cannon.

## A tap on a sister: the floss

The girls do not jump when tapped but do the floss dance, for as long as she keeps tapping, with the arms rightly
in front and behind. A tap on her, or on her sister out
with her, turns her to us and does one swing to each side and back (pose `floss`, eight drawings, `kids.js`): both arms
straight and side by side out to one side, her hips and dress to the other; from the front the arm crossing her belly is
over her dress and the other behind her back, changing over each swing. Her feet stand apart and stay put, her knees give at each
side, her hips are a little ahead of her arms, her head tips along and her hair comes after: without those it is stiff. Taps pile up to three swings ahead, so tapping on
keeps her going; she always stops at the end of a swing. Walking off ends it. Posed for something else (sitting, on a
toy) a tap still gives the old hop. Test: `tests/t-paper-floss.mjs` (a sheet of every drawing).

## Every gift its own answer

What she holds or throws never cuts into characters, walls or trees. A first round (Claude's ideas; more islands to
come):

- **Kept and worn** (gifts.js `keeps`): grandma tucks a flower into her hair (the very flower she picked: cardfield.js
  `HOLDS` keeps each kind's drawing, props.js passes `S.shared.gave`); the pig wears a boot upside down on his head; the
  lamb wears a flower between her ears. Saved in `gear.worn`, worn again after a reload.
- **How worn things stay out of everything**: a worn thing is a little card glued onto the wearer's own card (`glued`), at
  a point of the wearer's drawing per frame, measured on a sheet with a grid; a hair in front of it. It moves, hops, flips
  and turns with the wearer, so it can never stick into a wall, a tree or anybody, and it hides in a drawing that has no
  point for it.
- **Little acts**: the dog grabs a sock, shakes it, chases her tail on the spot with it (not off through the flower beds)
  and flops on her back as it flies off (dog.js); the fisherman throws a boot back into the pond and has a fish at once
  (folk.js); the giant asleep finds bread or fruit with his mouth, chews and lets out an enormous burp (bubbles, everybody
  near hops, the blue bird pops out); awake he gobbles it and stomps for joy (giant.js; a tap on any of his boxes gives first).
- Test: `tests/t-paper-gifts.mjs` (`ONLY=dorp|reload|dog|wei`, `__p.gift(name, kind, gave)`). Checked at 750 × 313 (and
  cropped up close): grandma's flower in her hair, the pig's boot in the mud, the lamb's tulip, the dog with the sock, the
  giant's chew and burp, the boot kept after a reload. Not checked: the burp by ear; the flowers of every island in
  grandma's hair (daisy and tulip seen).

## The birdwatcher on every island

A running gag: one man in a green coat who tries to hide on every island, and does it badly.

- **Always the same man**, so that they know him again at once: the same drawing, his green coat and boots always in plain
  sight (`drawMan` in `watchercards.js`). He never dresses up so far that he looks like somebody else, and he has no other activity:
  a trick or a story of his own per island made him cheesy.
- **How he hides belongs to the island** and is plain at a glance: a pose and at most a thing or two from that very spot
  (`HIDES` in `watchercards.js`; where, `WATCH` in `paper.js`). He stands among what he pretends to be, never on a way or in the
  middle of ground she uses. He need not be seen whole: partly behind something is better. His face need not show: his green coat and boots are enough.
  - **Meadow**: in the thick of the corn, stalks all round him, beside the way through. Nobody sees him until she passes: the stalks before
    her bow down and he does not. Arms along his sides, as thin as he can, a cob on his hat.
  - **Forest**: in between the pines behind the beech's clearing, one of them partly in front of him, a tree, his hands together over his head for its top.
  - **Village**: one of the big flowers beside the greenhouse, on a real heap of earth in the back row, a whole
    flower head over his own, his green coat and boots below it, no taller than anywhere else. A tap, and he lifts it to peep. That heap is his: nothing
    can be planted in it.
  - **Beach**: a parasol beside the swimmers' green one, in the same stripes, pulled down over his head: only his green coat and his boots stick
    out. A tap, and he lifts it a little to peep. A towel lies in his shade.
  - **Snow**: a penguin among the penguins, arms flat along his sides, a white bib and a paper beak. He waddles after them, his
    whole body rocking left and right, stands beside one as if he belongs, and goes on to the next.
  - **Castle**: a clipped bush in a pot beside the one the rose keeper clips, a ball of box on his hat and one on each hand.
- **What he does**: he looks left and right whether anybody sees him. When she comes close he shuts his eyes, so nobody can. A
  tap: he peeps with one eye and shuts it again, the same everywhere. Nothing counts him, nothing is saved, the story does not need him.
- He is also the man who now and then tumbles out of a shaken tree. While he is out (dazed, waving, running off) his hiding place is
  empty, so there is only ever one of him.
- Test: `tests/t-paper-watcher.mjs` (`SETS=...`; in the village also the tree). Pictures: `tests/t-hideman-look.mjs`. All his
  drawings on one sheet: `tests/watchmansheet.html`.

### Who likes what

A gift is answered differently by each one who gets it. Three
layers on every gift (likes.js `TASTE`, all Claude's ideas):
- **A favourite**: a big answer of its own, clearly more than the plain hop: hearts and a little act. `twirl` (up high,
  turning round and round: the pig with an apple or a vegetable, squirrels with a pinecone, the rabbit, the monkey, the
  jester, the candy children), `peck` (bobbing at crumbs: hens, chicks, ducks, swans with bread), `gobble` (three big bites
  and a burp: the goat with a sock or a boot, the cow, sheep, alpaca, boar, gull, reindeer), `toast` (the little dragon
  breathes a puff of fire on a flower first), `play` (the harpist, flute, guitar and herald play for her and she sits
  down to listen), `hearts` (the rest). The accordion player tucks a flower into his cap's band and plays Happy Birthday
  (gifts.js `keeps`, saved).
- **A dislike**: a funny no. A head shake and "uh-uh"; green puffs waft from a sock in her hands (most people); the dog
  sniffs a flower and sneezes. The thing never leaves her hands (each offer has a `peek`, so `give` asks before anything
  is given), and she can try somebody else. Dislikes are few: socks for people, flowers for the dog, socks and boots
  for the alpaca.
- **Everything else**: the way their kind of one takes that kind of thing (likes.js `KIND`, `PLAIN`; the
  answers are Claude's). Six kinds of one (people, peckers, grazers, nibblers, seals, the dragon) times four kinds of
  thing (food, a flower, a sock or boot, the lolly):
  | | food | flower | sock, boot | lolly |
  |---|---|---|---|---|
  | people | three bites, crumbs, "mm-mm" | smell it, a sigh, hearts | turn it over twice, toss it away up | lick, lick, lick |
  | peckers | peck it smaller | peck | tug at it, flap off with it | peck |
  | grazers | gobble and burp | gobble | chew, spit it out: ptoo | lick |
  | nibblers | many tiny nibbles | nibble | toss it up and catch it, twice, then off | lick |
  | seals | toss it up and gulp | toss | toss | lick |
  | the dragon | toast, then eat | toast | toast | toast |
  While they answer the thing is a little card on their own card at their mouth (a point by kind, `MOUTH`, and by name
  for twenty whose mouth is elsewhere, `MOUTHS`, checked on a contact sheet: `__p.likesSheet(kind)`), and it goes: eaten
  bite by bite, or thrown up into the sky, never sideways into anything. Not on a card seen from the front or back, nor
  on a swimmer. One answer per gift: their very own (`onGift` says true: grandma's hair, the dog's sock, the fisherman's
  boot, the witch, the giant) wins over a favourite, a favourite over the plain answer. Who has no kind (the giant, the
  unicorns, the sea under the water, the scarecrow) answers as before.
- **Kept and worn, one at a time** (what she gave before disappears when she gives something else; wear.js). A flower, a sock or a boot that is not eaten ends on the head of whoever got it and
  stays (saved, gear.worn by figure name): it flies from their mouth up onto their head at the end of their answer (the
  people turn a boot over and put it on, grazers chew and toss it up, birds tug and flap, little ones toss it till it
  lands). A sock is a night cap and a boot a hat, upside down; a flower stuck in at a slant (Claude's). A new thing to
  wear takes the old one off with a puff; food leaves it on. Eaten, so not worn: food, the lolly, flowers for grazers,
  everything for the dragon, a goat's sock. The head is measured in every drawing (the topmost paper in a narrow band
  where the head is: `HEAD` by kind, `HEADS` by name), so it follows a walk, a bow, a deer grazing; contact sheet
  `__p.wearSheet(kind)`. Grandma's, the accordion player's and the lamb's flower and the pig's boot keep their
  hand-measured points (gifts.js `keeps`) and share the one slot. Not on the party's copies (`feest-`), nor from the
  front or back. Test: `tests/t-paper-wear.mjs` (`ONLY=candy|oma|animals`).
Most favourites are found on the same island (the castle and the rainbow island have no trees, so theirs are flowers
and the rainbow lolly). Nothing counts who liked what. Test: `tests/t-paper-likes.mjs` (`ONLY=sock|apple|flower|bos|kasteel`,
a real thing in her hands and a real tap; `__p.holdFlower()`, `__p.likes()`); `tests/t-paper-kinds.mjs` (`ONLY=<set>`, one
of each kind with each kind of thing via `__p.likesTry`, a close-up shot of each, and nothing left over afterwards).

## The clothes shop

Twenty-seven outfit pieces in five slots for sale (fifteen of them new on 2026-12-20: dresses with dots, daisies and stars; cat and bunny suits on the unicorn onesie's cut (`ONESIE` in kids.js); a dragon suit with pieces of its own, `game/dragon-suit.js`: the hood is a sleeping dragon's head with its snout over her forehead, soft plates run down to a fat curled tail, and its two small wings make way for wings or a cape from the shop; all suits on a sheet: `tests/t-suits.mjs`; a party hat, a woolly hat, cat ears, a witch's hat; a scarf; a teddy and a magic wand; butterfly wings and a cape. The shop's sheet (`shopui.js` `PAGES`) has three picture tabs beside the mirror: clothes, head, and things to hold or wear on neck and back. Prices in props.js `PRICES`, 165 coins for the new batch, not yet confirmed).

## Rain and puddles

There is rain because the girls love splashing in puddles. The sky button goes
day, evening, rain (a cloud with drops on it), day; the rain is saved with the game, and night ends it. In the rain (rain.js,
all Claude's from here on): the light goes grey and soft and the colours a little cooler, four grey paper clouds are let
down on their threads, paper drops fall in a box round her (snowflakes on the snow island; nothing on the moon, under the
sea or indoors), with a soft hiss under the island's chord. Three puddles fill on each island at open flat spots
(`PUDDLES`, found from the island's map by a script: on one card of path or lawn, a step from any edge, well away from
trees, walls, doors and people, and none with a tree between it and the camera; every one looked at in a shot), with rings
rippling where the drops land; on the candy island they are pink lemonade. She jumps in one and it splashes, bigger the
higher she came down from (a tap hop, the trampoline, a drop from her unicorn), and a big splash makes whoever stands
close hop; walking through, little splashes at her feet. Her unicorn and her sister splash too. The ducks hop and quack
now and then. When it stops a paper rainbow is let down behind the islands for about half a minute, and the puddles dry
up slowly (half a minute), so there is time to jump in them in the sun. Test: `tests/t-paper-rain.mjs`
(`ONLY=sky|cloud|weather|splash|look`; `look` with `SETS=` shoots every puddle); `__p.rain(on, now)`, `__p.rainStats()`.

Rain is weather now, not a sky. The sky button is day and evening again; a save from when it rained opens by day.
weather.js: when she comes onto an island that has puddles, by day, about one visit in six a shower starts by itself after
15 to 45 seconds (never two visits in a row, never in the evening, a film or the air); it lasts two minutes, then the
rainbow. About one visit in five instead, a little grey paper cloud is let down on its thread and drifts after her, over
her head and to her left (as low as it must be to stay in the picture). A tap on it and it shivers and lets the rain go:
the girls' own way to puddles when they want them. It goes up again after the shower or in the evening. Left alone it
stays 15 to 20 seconds, then drifts off to the left in six, smaller and up out of the picture (a tap on the way brings it
back); indoors or on another island it is simply not there; after one has gone, none comes for three minutes, so there is
not always a cloud overhead. The grey clouds and the rainbow now hang in front of the camera wherever she is (the theatre stands behind the
village only, so on the other islands they were never seen), a few steps behind her, at the height where they are in the
picture: the rainbow arches across its top, behind the things round her. `__p.weather(what)`: `rain` (seconds), `cloud`,
`tap`, `clear`, `auto` (off in a ?test page).

Wading: stepping into a puddle throws up a crown of real paper drops (white-edged discs that arc up and fall
back: a little ring where one lands on the water, a dark wet spot where it lands on the ground), every step in it a few
more and a ring running out from her foot; out of it, her feet leave dark wet prints for about seven steps (the unicorn's
round hooves ten), which dry by shrinking away. Flossing in a puddle splashes out to the side at every swing. A leaf
from the forest's piles that lands in a puddle floats there and bobs, and is pushed along by whoever wades past; it lies
down on the grass when the puddle dries. Her sister and the unicorn wade too. Test: `tests/t-paper-puddles.mjs`.

## Hide and seek all over an island

The sister hides somewhere on the island and peeks out. Find her, and she runs off to
hide again. Nobody may stand inside another object. The forest
keeps its own round at the beech (crossing.js); this is the village's, the meadow's, the candy island's and the castle's
(seek.js, spots in paper.js `HIDES`).
- **She is there before her**: when the girl has been on one of these islands 12 s, by day, free (no toy, not riding) and
  her sister is in bed and has rested (75 s after a round, 40 s after any other moment had her out), her sister is
  crouched behind one of three things of that island's own, one that is out of the picture, so nobody sees her come: a
  washing line with a striped and a dotted sheet (village), three corn sheaves leant together (meadow), a giant cupcake
  (candy island), an archery target on a straw bale (castle).
- **Clues** stay silent while she waits. The hiding place wobbles every 6 to 10 seconds, twice as often within 3.4 steps. Up close she
  peeks: her head and eyes come up over the top for a moment. After 30 s unfound a few little hearts drift from the girl
  the way she is.
- **Found**: a tap on her or on what she hides behind, or walking right up to it: she jumps out to the side (away from
  the girl, a side with nothing standing there), laughing, and they hop. A tap on the wrong one: a rustle, and somewhere
  she giggles. Then she runs to the next one, out of the picture if one is, and ducks. The third time: both hop, hearts,
  a chime, a coin the first time on each island (`verstop-<island>`), and she runs home to bed. Nothing counts rounds.
- **Nobody inside anything**: each thing is a solid; she crouches behind it as the camera sees it, sunk just so far that
  her head stays under its top from where the camera stands (worked out every frame); never lifted off the ground
  (paper.js resets that), which is why the things are a little lower than she is. Walking up to its back finds her, so the
  two girls never stand in one place. Her way between them now goes round everyone standing about as well as round
  solids (paper.js `standing`, only for her sister's way: running to hide she went through the meadow's balloon basket
  and the castle's peacock), and stretch by stretch (sister.js `run`: the way-finder looks only about 8 steps round her,
  and after that stretch she ran straight on through whatever stood there; this was so in every moment that called her
  from far). The candy floss and ice cream carts got a solid on their left too (beach2.js `vendor`): their solid sat to the
  right, and the left half of the card was walk-through.
- **The spots**: found by a script on each island's map (flat lawn a step round, away from trees, walls, doors, figures,
  puddles, the birdwatcher and the places toys stand her, nothing tall in front), then checked in the page for anything the
  map leaves out (a pinwheel, a flower bed's edge; nothing over 0.2 within reach, nothing tall in front up to 6 steps), and
  looked at hidden, peeking and found at 750 × 313. The village is crowded: its third spot stands on the raised lawn
  behind the clothes shop, which hides it from some places (and that is fine for hiding).
- While a toy plays she stays hidden and still (no clues, not found by walking past); when a film starts she is let go,
  in bed at once (a film that wants her takes her itself: the flight home sets her out without asking). In a test page
  she does not hide by herself (`__p.seekAuto(true)` turns it on), so tests that stay a while find her in bed.
- Her way also keeps a wider berth from thin solids (a pole, a flag), and when keeping off everyone closes the only gap in
  reach (the castle's gardener by his hedge) it takes the plain way round solids and walls instead of ending short. While
  she runs, someone walking into her way (a cow) makes her work it out again.
- Not yet: the beach (a striped windbreak) and the snow island (a snowman): too little open lawn on their maps for three.
- Test: `tests/t-paper-seek.mjs` (`SETS=`, `ONLY=look|near|spawn|pairs|play`): every spot hidden and peeking, nothing
  within reach, she hides by herself out of the picture, every way between two spots (on ground, in no solid or wall,
  into nobody's card), and three rounds with a check that on her way she cuts into nobody's card (two
  cards at about the same depth from the camera and overlapping side by side); `__p.seek(island, hide, peek)`.

## The picture never zooms for a joke

No zoom for interactions without a story or quest purpose. The view stays still when
a character or a toy only does something funny, also after a tap; what cannot be seen that way is made bigger or left out.
Films and quests keep their cameras, and so do the areas (`shots` in each set). `docs/characters.md`, "The bar".

## The camera

The camera is a present for finishing the story once. It is held in first person, not a picture of the current screen.
The photos go in a book on a small table in the house, at the bottom left, not on a board, and the present is already there when the unicorns bring the girls to bed. How it works (camera.js; the present,
the table and the book in set-huis.js):
- **How she gets it: after the story, once.** From the night her first whole round ends (`gear.cycle`, or `gear.herd` in an
  older save) a present with a mustard bow stands low on the left of her bedroom, between the rocking unicorn and the rug.
  It is in the picture while the unicorns bring the girls to bed: the front left corner is out of that close shot, so the
  present does not stand there. Chosen over a secret island because the story ends by coming home to this room. In the
  morning a tap: she walks up, the lid pops off, the camera flies up over her head (`gift`, gear.js), and it shows what it
  does by itself: the view glides into her eyes, click, and back out; then the button wiggles. A `?set=` link has the
  camera at once.
- **First person**: the button (round, bottom left, a little pink camera; □ on the controller) glides the view into her
  eyes in about half a second. It is the game's own camera, moved after the camera director has placed it
  (`makeEye().apply`), so every card turns to her eyes. The lens is wider (56° instead of 24°), the soft focus almost off,
  and she (and the unicorn she rides) are hidden. A 4 by 3 frame of paper corners shows what the photo will be; outside it
  is a little dimmed. A finger dragged anywhere turns her head: the world is held and pulled. The stick and arrows turn it
  too. A big round shutter on the right takes the photo: a click, a white flash, and the print slides up and flies off. The
  ✕ (or the camera button again, or ○) and the view glides back out. Standing, she is held still meanwhile (a toy of its
  own; ✕ on the controller is the shutter). On a toy, riding or flying her eyes go along and the rest goes on. A film, a
  door or the flight home shuts it. The other buttons are hidden while it is up.
- **The prints**: the frame, 320 × 240, a JPEG each. They are kept per save in the browser's database (IndexedDB
  `eh-paper-fotos`, store `prints`, by `slot`), up to 400 a save, the oldest going first after that. Never in the save:
  a full store can never stop the game from being saved. Prints of the first version (a localStorage key per save,
  `eh-paper-fotos-<save>`) are moved over the first time they are read. Wiping a save (the bin, `?new`, the story book's
  new game) wipes its prints. A `?set=` link keeps its photos only while the page is open.
- **The photo book**: a pink album standing on a little wooden table (folded card, four thin legs, a solid) in the front
  right corner. The cork board of the first version is gone. A tap: she walks up beside the table and the book opens over
  the game at its newest pages: two cream pages, one print a page, each a little tilted in four brown photo corners. Paper
  arrows beside the book (or a swipe, or the arrow keys) turn the pages: one folds to its edge, the next unfolds. A tap on
  a print shows it over the whole screen. The ✕, a tap beside the book or ○ closes it. No page numbers; nothing counts the
  photos.
- Story book point: "The morning after a round: a present (the camera)".
- Test: `tests/t-paper-camera.mjs` (`ONLY=get|book|bed|layout`):
  - the present after a round, unwrapped with a real tap, and the first picture from her eyes by itself;
  - the button with a real click: the camera exactly at her eyes, she hidden, the wider lens, the other buttons gone;
  - a mouse drag turns her head, and the shutter with a real click;
  - prints that are real pictures (their pixels differ), written to the database and read back after a reload;
  - the book from a real tap on it, opening at the newest pages, fitting 750 × 313, an arrow turning back, one print big;
  - the present in the room at bedtime, the buttons while riding with wings, and riding from her eyes.
- Checked by eye at 750 × 313: the present at bedtime and in the morning, the camera over her head, her eyes in the room
  (the rocking unicorn up close), in the village (her house from the terrace) and riding on the meadow, the flash, the room
  with the table and the book, the open book, a turned page, one print big.
- Not checked: the shutter by ear, a real phone (the drag by finger rather than a mouse), the pad's □, ✕ and stick, the
  viewfinder on the swing or while flying, a book with hundreds of prints, Safari's private mode (no database: the prints
  then live only while the page is open).
