# The forest asleep, woken area by area (plan, 2026-12-18)

**2026-12-20 (Oscar after playing it):** "cutscene with the harp player already starts when entering forest island. it should only start when talking to harp player"; "the two sleeping trees sometimes flicker. i think their design can be made a little bit better. cant they be curved a bit?"; "we need to touch all four mushrooms instead of 3. makes it feel less random". Now: arriving, she walks the glade freely; every 9 s or so he tries his tune (three notes, a dull pluck, his head hung with his cap in his hand). A tap on him, or walking within about 2 steps of him, walks her into the middle of the ring and starts his film. Four strings (HARP_LOST: red, blue, gold, green; the harpist's card has 20 drawings), one from each of the four toadstools; an old save's melody is kept and cleaned (each of 1 to 4 once), so a game that had three needs the fourth. The sleeping pines are the wood's pine bent along its spine (trunk leaning, crown drooping, the top nodding, a snore), and both cards face due south instead of each turning after the camera: two wide cards turning by their own bearings cut through each other where the crowns overlap, which was the flicker.

**2026-12-19, later:** no fetch quest any more (Oscar: "cant we have something more joyful than a fucking fetch quest"; "i dont like how there is a cutscene every time we give one string"). The harp starts empty and the harpist sits on the red singing toadstool, the top of the fairy ring; the other four colours make up the ring. Three different toadstools she taps each fly a string onto his harp, no film per string; a tap on him only hints. The opening film (empty harp, sleeping pines) and the finale (he plays, the camera follows the music, the pines stand up, the bluebells open) stay. The sleeping trees are pines drawn like the wood's others, no birches and no hollow trunk. Listeners sit all round the ring, outside its toadstools. What follows below about strings hidden in places is history.

**2026-12-19:** Oscar: the wood must be laid anew as separate areas, the bridge must not show an overview, and the strings sit oddly. `bos-rooms-plan.md` replaces what here hangs on the trunks as they stood (the edge, the string spots, the shots' numbers); the film, the song, the bells and the waking stay.

A plan for Oscar to decide on, now built (below, "Built"). The sketch is `bos-harp-layout.jpg`: the whole forest from
above, with the island as it was faded underneath, the areas in colour, the glade's sleeping edge and a camera for each
area.

## Built (2026-12-19, overnight, while Oscar slept: "continue. im gonna sleep. so you can do the entire forest ok?")

- **The areas' cameras** (`set-bos.js` shots), as in the cameras table; the cave from the east holds the stick's 'up'
  while it stays pushed (`hold`, paper.js). The harpist sits in the fairy ring. Shipped first, on its own.
- **The glade asleep and its waking** (`game/boswake.js`, made last in `set-bos.js` so no pine moved: `TREES 194 100` as
  before):
  - asleep only while the story is at its start (`dream`, `zoek`), there is no `?set=`, and `gear.forestAwake` is not set.
    She anywhere in the forest outside the glade (the jetty, a save, a landing) wakes it quietly;
  - the edge: a solid all along it; folded boughs between trunks closer than 2.7 steps; curled ferns along the rest; the
    gate's two crossed boughs with three shut bells. The edge's corners are snapped to the trunks standing nearest the
    planned ones;
  - his broken tune now and then from the east until she has come near him (within 3.2 steps) or tapped him; then his
    film, about 14 s: nod, three notes and a dull pluck, the dream of his whole harp and the gate lifting, the gust,
    holding the harp out;
  - the strings: the first game on a phone 1, 3, 4; each later new game the next three of five (how often the forest
    has woken in this browser, `localStorage` `eh-paper-bos-wakker`; the pick is kept in the save as `gear.forestPick`).
    Saved in `gear.forestFound`, `gear.forestStrings`, `gear.forestHeard`. A string in her hand when the game is left
    lies where it was found; one carried off the island goes back there too. A found string lying about glints like a
    hidden one (the west pile may well be kicked before she has heard him);
  - giving: her tap on him with a string (the stage's offer, `S.offer`), or walking up to him with it. He ties it on (his
    card has 16 drawings now: pose × strings tied, people2.js), plucks its note and plays a little more of the song; after
    the first the ring's toadstools hop on the beat, after the second the gate stretches and its bells swing muffled;
  - the waking (W0 to W5): her sister runs in; "Vader Jacob" twice with the toadstools hopping and then singing along;
    "slaapt gij nog" with notes drifting to the gate; the bells open and wait for her (a sparkle after 6 s, the line again
    after 12 s); bim: the boughs lift halfway; bam: up all the way and the ferns unroll; bom: the gate folds up into the
    trees and the camera glides up the trail behind the bluebells opening one by one to the beech, and back. A coin
    (`bos-wakker`). All three strings tied but the game left during the waking: it plays again when she comes to him.
- **Two story points:** "The forest asleep: the harpist" and "The forest awake: to the cave".
- **Not built from the plan:** the corner's own camera (the corner's string shows when she walks within 1.6 steps of it,
  inside the glade's shot); the sleeping toadstool's snore and a bough that stirs at a tap (a shut bell does nod, with a
  muffled *tok*); the toadstools opening an eye (they hop); the flock of birds and the sun falling through at the end;
  the sister's hug.
- **The bells** take taps on themselves or anywhere on the gate (one big target, gone once the gate has folded).
- **The gate folds away** at the third bell, bells and all, like a page of a pop-up book; the plan had its bells still
  hanging there to ring as she walks under. The bluebells along the trail do ring softly as she walks by.
- **An old `zoek` save** (a game made before this, between the dream and the egg) meets the closed glade when she next
  walks over the bridge. One that has her in the forest past the glade wakes it quietly.
- **Test:** `tests/t-paper-boswake.mjs` (real taps at 750 × 313; `SAVE=1` with reloads; `STEP=edge`: from the glade
  asleep she reaches none of crossing, witch, grot, oak, picnic, hert, orchard, awake all). Checked besides, by hand:
  a walk from "Morning: looking for the egg" over the bridge finds it asleep, also after a reload; a later game's
  pine and fern give their strings.

**What Oscar asked.**

- First: "some sort of way to make forest open up with music harp player".
- On the first version of this plan (the landing glade only): "i like your plan and recommendations, except i want the
  rest of the forest area to be part of the plan too. like the candy island, the forest should feel like it has separate
  areas. and then the signpost with the cave sign, witch house sign, treehouse sign etc actually makes sense. we oculd
  use camera angles to make areas feel more distinct. this latter technique is why many ppl still love final fantasy 7
  to this day".
- On the second version (all areas closed, waking one by one): see "Decided" below.

The rules from the `island-design` skill apply: arrive somewhere closed, one memorable character to help by really
searching, then a magical reveal; explore by walking round; each island its own plants and
props.

Ideas marked **(mine)** are Claude's. Everything else follows from his words or from what the forest already has.

## Decided (Oscar, 2026-12-18)

**On the first version** every recommendation stood:

- The harpist moves into the fairy ring by the bridge, and his old glade stays as it is.
- The waking song is "Vader Jacob".
- She rings the bells herself.
- The forest sleeps once per save.
- The strings lie in fixed places in the first game, and in three of five places after that.
- (A mist behind the glade's edge: since taken out, below.)
- The glade gets still cameras.
- Her sister runs in for the waking.
- The harpist plays his broken tune softly until she meets him.

He also asked for the rest of the forest to be in the plan, as separate areas.

**On the second version:**

- **Only the glade is closed.** No hedges, gates or wakings for the west and east ("no" to closing them; "no gates for
  east and west"). After the glade's waking the whole forest is open. The areas are separate by their trails through
  the wood and by their cameras.
- **No walking on a signpost tap.** The signpost stays as it is: one card, it wobbles at a tap.
- **The picnic and the fawn belong to the middle** ("sure").
- **Turning cameras further than about 23°**: "i dunno i find it difficult to picture in my head". Still open: pictures
  of the angles come next (open question).

**Later the same day:** no mist ("dont do the mist btw i hate it in the candy island"). The glade's sleeping edge and
the trunks hide what lies beyond on their own. The camera pictures below show they do: from the glade's planned shot the
beech is not in sight.

**After the camera pictures:** the cave from the east ("Yes, cave from east"). The rest stay as planned.

## In one breath

The forest becomes areas round the old beech, four of them the places its signpost points to:

- **the landing glade** (the village's board), where the harpist sits;
- **the beech**, in the middle, with the signpost;
- **the cave's hollow** (the egg's board);
- **the witch's wood** (the witch's hat);
- **the oak's wood** (the treehouse);
- and three rooms found by walking: the picnic, the fawn's glade and the owl's nest.

Each area has its own camera, nearly still while she is in it, with an angle of its own. Between the areas she walks
the trails through the wood, where the camera follows her as it does today. So going from area to area feels like going
from room to room, and from the beech no area beyond is in sight: only the mouths of the trails the boards point down.

At the start only the landing glade is closed. Its edge is asleep: boughs folded down between the trunks, ferns curled,
bells shut. She finds the harpist's three lost strings, his song wakes the edge, and from
then on the whole forest is open.

## The areas

![](bos-harp-layout.jpg)

| Area | Its board | What is there (today's things, by place) | Open play | The thread | Its camera |
|---|---|---|---|---|---|
| **The landing glade** (south) | the village | the bridge, both leaf piles, the fairy ring with its five singing toadstools, the harpist (moved here) | kick the leaves, shake the pines, the sleepy things (below) | his three lost strings | level, looking north, close (span 9) |
| **The beech** (the middle) | (the signpost stands here) | the old beech, its ring and bushes, the signpost, her sister for hide and seek | hide and seek; the signpost | which way? the boards | **looking down on the ring** (higher than today's): the beech and the mouths of its ways round it like a star |
| **The cave's hollow** (north) | the egg | the cave's rock and mouth, the owl asleep on her ledge, the birdwatcher | the owl's one eye at a tap; the birdwatcher | the egg's cave | **from the east, side on** (about 75° round): the rock's flank, the owl in profile on her ledge, the mouth at the left |
| **The picnic** (north-east, off every trail) | (none) | the sunny glade with the cloth, apples and nuts | the picnic with her sister | (none: a find) | **high, looking down into a sunny bowl** |
| **The fawn's glade** (on the way east) | (none) | the fawn, the woodpecker's orchard, the third squirrel's tree | befriend the fawn, the woodpecker | (none: a room on the way) | from the south-west, the glade's south rim of trunks in front, **as if peeking** at the shy fawn |
| **The owl's nest** (north-west, off every trail) | (none) | the hollow tree, the owlets | the owlets peep | the owl's feather (late, by night) | **tight, low and soft at the edges** |
| **The witch's wood** (west) | the witch's hat | her house and pot, the hedgehog's nook, the bluebells, the boar piglets, the jetty | the bluebells, the hedgehog's heap, the piglets | meeting the witch, her potion (as today) | her garden from the south-west, **turned** (her house at an angle, the pot in front) |
| **The oak's wood** (east) | the treehouse | the log cabin, the big oak and treehouse, the old harp glade by the shore | the treehouse, the cabin's workshop, the squirrel | the tiniest acorn for the witch (as today) | at the oak: **low on the grass looking up** (as today); at the cabin: turned from the south-east |

The picnic, the fawn's glade and the owl's nest are rooms found by walking. The picnic and the nest lie off every trail,
as they do today: "glimpsed between the trunks and found by walking" (`bos.md`'s brief). The picnic and the fawn count as
the middle (decided): their clearings touch, and the east begins past the fawn, where the trail forks to the cabin.

## Where it sits in the story, and in saves

- **In the chain.** Between "Morning: looking for the egg" (the village) and the egg's cave: dream → **the harpist wakes
  the forest** → egg cave → the witch → … Nothing else in the story moves.
- **The flag.** `gear.forestAwake`, saved, like `gear.metWitch`. The forest sleeps only while the flag is unset *and* the
  story is at `dream` or `zoek`. So every save already past the egg (the girls' games) finds it awake.
- **Once per save** (decided). A new round (`toBed`) does not clear the flag. A new game sleeps again.
- **Every other way in wakes it at once**, with no film: a save that loads her anywhere in the forest outside the glade
  or in the egg's cave; an arrival by the west jetty; a landing from the air. The film plays only for a walk in over the
  village's bridge.
- **`?set=bos` links** find it awake. The story book gets two points: "The forest asleep: the harpist" (`zoek`, at
  `bos/start`) and "The forest awake: to the cave".

## The signpost

It stays as it is (decided): one card with four boards, the egg's cave, the witch, the treehouse and the village, and a
wobble at a tap. What changes is round it. From the beech's shot no area beyond the ring is in sight (computed: the cave
is outside the picture, the rest behind trunks), only the mouths of the trails its boards point down. Each trail leads
through the wood, under the follow camera, into a room with a camera of its own. So the boards are the way to find a
place, not a label on something already in view.

## The landing glade, closed

### The space and what closes it

The open lawn where the bridge lands: the two leaf piles, a few loose pines, the fairy ring in the east and a thicket by
the shore in the west. It is about 16 steps wide (x 0.5 to 16.5) and 6 to 8 deep (z 4 to 12.5).

**What closes it.** She can walk between the forest's trunks anywhere: they stand about 1.6 to 3 steps apart (the map).
So the edge is a **sleeping hedge** from shore to shore: a low bough folded down between two trunks where they stand
close, **curled ferns** where they stand further apart, and a solid all along it. It runs from the west shore (0.3,
12.2) by the pines at (0.45, 11.4), (0.9, 9.4), (0.8, 8.2), (1.0, 6.7), (2.7, 6.5), (4.6, 6.7), the gate (6.2, 5.6),
then pines (8.4, 5.4), (9.9, 5.3), (11.5, 3.8), (13.3, 3.9), (14.7, 4.0), (16.0, 4.1), (16.4, 5.6), (16.0, 7.1) to the
east shore (16.9, 8.4): 26 steps, 15 trunks to hang boughs on, about 2 steps of ferns only. It crosses no clearing and
only the main trail, at the gate. Its ends were measured to about 1.5 steps from the shore; the builder carries each to
the water's edge, the walkable shore strip included.

**The gate** is where the main trail leaves the glade (6.2, 5.6), between the pines at (4.6, 6.7) and (8.4, 5.4). Two
boughs cross over the trail, and three bellflowers hang shut from where they cross, low enough for her to reach.

### The first shot

A nearly still camera, about span 9, looking at (7.4, 8.0), level (rise 0.3). It leans half after her, mostly by turning,
so she stays in the picture at the glade's sides (the cameras table). It shows both leaf piles big in front of her, the
sleeping edge and the gate with its shut bells. Seen in the game: from where she lands the bridge is below the picture,
behind her (today's shot shows it).

- **Off screen:** the harpist, just out of the picture to the right. Of his ring, one toadstool peeks in at the right
  edge.
- **Hidden:** the beech and everything further north. Computed: they are in the picture's top third but wholly behind
  trunks. Seen in the game (the camera pictures): from where she lands, no part of the beech shows; today's shot
  shows the top of its crown.
- **What pulls her east:** his broken tune comes from there: three notes, a dull pluck where a string is missing, a
  pause, again (decided). With it, the peeking toadstool.

### Playground

Needs no reason, leads nowhere:

- the leaf piles (Oscar: "just walking through the leaves to make them go up in the forest is something thats nice. my
  girls like that");
- the pines shake at a tap, as now;
- the sleepy things answer touch too (mine):
  - a sleeping toadstool in the ring wobbles and snores, a slow low hum;
  - a bough stirs, creaks and sinks back;
  - a shut bell nods with a muffled *tok*.

After the waking the toadstools sing and echo her rhythm (`woodland.js`, as today).

### The thread, step 1: his problem, shown without words

Coming within about 2.5 steps of him, or tapping him, starts a short film of about 12 s:

1. Film bars come in. The camera glides from the glade's shot to close on the ring. He looks up at her and nods.
2. He plays three notes. At the gap his finger plucks air: a dull *tunk*. He stops, looks at the harp and scratches his
   beard.
3. He turns to look at the gate. A thought bubble rises from his head: his harp with all six strings, notes flying out,
   and the gate's boughs lifting.
4. The bubble changes: a gust blows three little curls of string off the harp, and they flutter away out of the cloud.
5. The bubble pops. He holds the harp out to her, gaps facing her, with a sad face. The camera glides back and the bars
   go. Nothing points at a hiding place.

Before this film the hiding places are empty. This follows the witch's rule: "the things to find for the witch should not
be findable before we have encountered the witch".

### The thread, step 2: the search

Three strings, one red, one blue and one golden, each a little curl of paper string. They lie in three of five hiding
places, all inside the glade:

| | Where (set) | How it hides | How she gets it (one tap or one walk) |
|---|---|---|---|
| 1 | the west leaf pile (6.7, 8.7) | **inside**: a glint between the leaves now and then, when she is near | walk through the pile or tap it: the leaves fly and the string twirls down onto the grass |
| 2 | a loose pine on the glade's west side (3.7, 8.2) | **up high**: caught on a bough, glinting when she is near | tap the pine: it shakes and the string flutters down |
| 3 | the thicket by the shore, west of the bridge (2.5, 10.6) | **round a corner**: outside the glade's shot, inside the corner's own | walk in there: the camera glides to the corner's shot, and the string is caught on a fallen twig |
| 4 | under the purple toadstool in the ring (14.6, 6.9) | **under**: the toadstool sits on it, out of the glade's shot | tap the toadstool: it hops in its sleep, and the string is underneath |
| 5 | in the curled ferns of the edge, at (9.1, 5.5) | **inside**: one fern is curled round it | tap the fern: it half unrolls, sleepily, and lets go |

- **Which three:** the first game uses 1, 3 and 4, so none is in sight from where she lands. Later new games pick three
  of the five (decided).
- **Giving itself away**, never from afar:
  - only when she is within about 3 steps: a small glint now and then, and its own low note plucked very softly;
  - after about 25 s without a find, the harpist plucks a string and the nearest hidden one answers with the same note;
  - after about 50 s, two or three notes drift from the harp towards it, like the owl's hint stars.
- **Wrong guesses still answer:** every pile flies, every pine shakes, every toadstool hums.

### The thread, step 3: bringing a string

- **Picking it up:** a tap on a found string and she walks over, picks it up with a hop, and holds it as she holds a
  flower (`HOLDS`, a new kind `snaar`).
- **Giving it:** walking up to the harpist with it, or tapping him, starts a moment of about 6 to 8 s:
  1. he ties it on, and the gap on his card fills;
  2. he plucks it: its own note;
  3. he plays as much of the song as he now can.
- **What the wood does after each string** (mine):
  - after the first ("Vader Jacob, vader Jacob"), the ring's toadstools each open one eye on a beat and close it again;
  - after the second ("… slaapt gij nog?"), the gate's boughs stretch up with a creak and sag back, and its bells swing
    once, muffled;
  - the third brings the waking.

## The waking of the glade (a film, about 35 to 40 s with her taps)

| Beat | Music | What happens | Camera | Who stands where |
|---|---|---|---|---|
| W0, 0 to 3 s | a glissando up all six strings | the strung harp sparkles; film bars; her sister runs in over the bridge to listen | glides out from close on the ring to a wide still shot, the ring on the right and the gate on the left (round (9.5, 7)) | she stands before him (13.6, 7.7); the sister (12.6, 7.9) |
| W1, 3 to 11 s | "Vader Jacob, vader Jacob" | the five ring toadstools open their eyes, one per beat, and sway; the second time they sing along | still | the same |
| W2, 11 to 17 s | "slaapt gij nog? slaapt gij nog?" | paper notes drift from the harp west over the glade to the gate; the boughs stir, the curls loosen | still | the same |
| W3, 17 s on | "alle klokken luiden" ×2 | the gate's three bells open, swing in time and wait; the harp keeps the line going softly until she taps; after about 6 s, like the sun at the nest, the next bell sparkles | still | only the bells take taps |
| W4, her three taps | bim, bam, bom (C4, G3, C4; each tap rings the next note, whichever bell she taps) | **bim:** the gate's boughs lift halfway, and along the glade's edge the boughs lift a notch in a wave out from the gate. **bam:** the ferns unroll in a wave and the boughs go all the way up. **bom:** sun falls through the opened edge onto the trail and the beech's ring, and the bluebells beside the main trail open one after another from the gate to the beech, each ringing a soft note | still until bom, then a slow glide over the gate and up the trail behind the opening bluebells | the same |
| W5, about 8 s | the last "bim bam bom" with all the bells | a flock of birds lifts from the treetops and settles; the camera holds 2 s on the beech in the sun, then glides back to her | out and back, no cut | the sister hugs her and runs home (`sister.js`) |

- **No cut anywhere.** Everything that moves walks, lifts or fades in plain view.
- **A lifted bough** lies along its pine's crown, and is taken off the stage only where it already lies wholly inside the
  crown as the camera sees it.
- **From then on** the whole forest is open.

## The middle

### The trail to the beech

- **The walk:** the main trail from the gate (6.2, 5.6) by (4.0, 3.6) to the beech's ring, about 5 to 6 steps.
- **The bluebells:** six of them, open now, stand beside it on alternate sides about a step apart. Each rings softly as
  she passes (mine).
- **The bells on the gate** ring when she walks under them.
- **The camera:** the island's follow camera (`bos`, as today), the shot for every way between areas.

### The beech

- **First sight** (looking down on the ring): the beech in the middle of its round ring, the bushes, the signpost in
  front, and the mouths of its ways round the ring:
  - the village's way behind her, with its bluebells;
  - the cave's way up and to the right (the birdwatcher at the top edge);
  - the west trail at the left, to the witch;
  - the east trail out to the right.

  Computed: the cave itself is outside the picture.
- **Playground:** hide and seek with her sister (as today); the signpost's wobble.
- **Thread:** the boards: where to? The bluebells of the waking end here; the egg's board points up to the cave.

### The cave's hollow

- **What is there:** the egg's cave, the owl asleep on her ledge, the birdwatcher.
- **Its shot** comes from the east, side on (decided), and tips up the rock (`ly` 0.9): the rock's flank fills the
  right, the owl sits in profile on her ledge, the mouth is at its left end and the birdwatcher's bush across the
  hollow. It is the forest's one bold turn, a side of the cave nobody has seen. It replaces today's `grot` shot, and
  its zone grows to cover the hollow from the birdwatcher to the mouth.
- **Thread:** the egg's cave (as today).

### The picnic, the fawn's glade and the owl's nest

Rooms off the ways, each with its own shot, as in the table. The fawn's shot looks through the glade's southern trunks at
the shy fawn. Its zone is the glade itself, not the east trail through its south, so the camera changes only when she
steps off the trail into the glade.

## The witch's wood (west)

Open from the waking on, as the whole forest is. Its thread is today's: the witch's pot stands cold until she comes near
with the egg (`folk.js` mode `meet`), then her potion. Its rooms, each with its own shot (the cameras table):

- the witch's garden, turned;
- the hedgehog's nook;
- the bluebells (`klokjes`, as today: from high above the flowers);
- the boar piglets.

The west trail leads in from the beech; the jetty's trail runs up the west shore through it.

## The oak's wood (east)

Open from the waking on. Its thread is today's: the tiniest acorn in the treehouse, once the witch wants it. The east
trail leads in from the beech past the fawn's glade; where it forks to the cabin, the east begins. Its rooms:

- the cabin's clearing, turned from the south-east;
- the oak's glade, low on the grass looking up (`eik`, as today);
- the old harp glade by the shore, low, from over the sea. It is a quiet sunny lawn with its coin now that the harpist
  sits in the ring (decided: it stays, since taking it away re-rolls the pines).

## Cameras: still in an area, following between

This is the FF7 idea Oscar names:

- **Each area is a room with a composed shot** that stands still while she walks round in it. Shots differ in height,
  turn, closeness and softness:
  - **High:** the beech (looking down on the ring and its ways) and the picnic (a sunny bowl).
  - **Level:** the glade and the nook.
  - **Low:** the oak (looking up at the treehouse), the old harp glade (from over the sea) and the nest (tight, soft
    edges).
  - **Turned:** the witch's garden and the cabin, a little. The cave's hollow, a lot: from the east, side on, tipped
    up the rock.
  - **Peeking through trunks:** the fawn's glade.
- **The ways between the areas** keep the island's follow camera (`bos`). It is the one shot that moves with her, and
  only while she walks from one room to the next.
- **From shot to shot the camera glides**, never cuts. The films glide too.

How the numbers were found. A copy of the game's camera maths (`paper.js`, the camera director) in a script, checked
against the game: the harpist and the beech's ring fell within 2 px of where `__p.screenOf` put them. Then, for each area:

- the shot was computed from a few spots she will stand on;
- the result was checked for which of the island's 171 trunks (from the map) would stand in front of her;
- heights and turns were tried in steps, and kept where she and the area's main thing are clear.

These were computed first and then **seen in the game** (below). The pictures need the real shots again once they are
built, since the edge, bells and the harpist in his ring are not there yet.

### The camera pictures (2026-12-18)

![](bos-cameras-areas.jpg)

Each area's shot as planned (right) against today's camera at the same spot (left), at 750 × 313, taken from the game
with the planned shot put on the camera by hand (a copy of the game outside `game/`, with a hook to force a shot; nothing
in `game/` changed). One spot per area, so one picture each, not her walk through it.

- **Every planned shot is closer and calmer than today's,** and in all but the glade and the cave no trunk stands
  between the camera and her. Today she is half behind trunks at the beech, the boars and the cabin.
- **The glade:** the beech is out of sight without a mist; the ring's red toadstool peeks in at the right.
- **The beech:** looking down, the beech, the bushes and the signpost are clear and big; no other area shows. (She was
  put against the signpost; that is the spot, not the shot.)
- **The cave:** the rock and the owl's ledge are clear, but a dark curl stands in front of the lens at the lower left.
  It turned up again in a later picture, in another place on the rock, from another camera, so it moves: something
  passing, not a prop. Not identified; the builder looks for it in the cave's shot.
- **The picnic** reads as a sunny bowl; **the fawn's** shows the fawn, the picnic and the cabin's roof in the corner.
- **The nest** is close and soft, the hollow tree over her; **the witch's garden**, turned, puts the house at an angle
  with the witch and her pot in front; **the nook**, **the boars**, **the cabin**: clear.
- **The old harp glade** still has the harpist in it: he has not moved yet.

**Bolder turns** (decided: the cave from the east):

![](bos-cameras-turns.jpg)

- **The cave from the east** (yaw 1.2, about 70°): the rock side on, the owl in profile on her ledge, the birdwatcher's
  bush on the left, nothing in front of her. The one that works best: a different place from today's. Chosen, then
  tuned so she stays in the picture across the whole hollow (the cameras table), and seen again from four spots:

  ![](bos-cameras-cave.jpg)

  At the mouth, where the trail comes in, at the hollow's east side and by the birdwatcher: she is clear and in the
  picture at each. (By the birdwatcher she was put against his bush; that is the spot.)
- **The witch's garden from the west** (yaw −1.3): the house big in front, the witch against its wall, the trail she came
  by at the top. It works, but the witch and the house run into each other.
- **The witch's garden from the east** (yaw 1.3): it looks out over the sea, and a pine stands in front of her. No.
- **The beech from the north** (yaw π, looking back towards the glade): the beech's trunk hides her wholly and the
  signpost shows its back. No.

`fx`/`fz` 0.2 to 0.5 keeps the camera nearly still: it leans a little after her, so she never walks out of the picture. Checked: at every corner of each zone, pushed out by the 0.8 she may walk past it before the shot lets go (`pad`), she is inside the picture. `min` 3 lets a shot under span 8.2 come as close as it says: without it the camera stops at 8 steps (`SHOT_DEF.min`).
`yaw` is the turn in radians; plus looks from the east.

| Area | Zone (set, x0 z0 x1 z1) | Shot | She is behind trunks (computed, at the spots tried) | It shows | Notes |
|---|---|---|---|---|---|
| Glade | 3.0 5.6 12.0 12.5 | ax 7.4, az 8.0, **fx 0.5, fz 0.3, lag 0.4**, span 9, rise 0.3 | free in the middle; mostly hidden at the two side spots (4.2, 7.9) and (10.5, 8.6), behind the shore's pines at (4.2, 9.7) and (10.5, 10.0) | the bridge, the gate | from where she lands the harpist is just out on the right (763 px); he comes in as she walks east. With `fx` 0 she walked about 80 px out of the picture at the zone's sides, so it leans after her by half, mostly by turning (`lag` 0.4). The two pines may be left out after the dice |
| Glade's corner | 0.4 7.0 3.0 12.4 | low, looking north-north-west into the thicket | not computed | | |
| Fairy ring | `elfenkring`, as today | | | | |
| Beech | `kruispunt`'s zone, as today | ax −0.3, az 1.4, fx 0.2, fz 0.2, span 8.5, **rise 0.7** | free, a little at the ring's west and east sides | the beech, the signpost, the west trail's mouth (at the left), the birdwatcher at the top | the cave outside. The signpost is 113 px tall (130 in today's `kruispunt`); at rise 0.9 it shrank to 70, since cards turn round upright only and shorten seen from above |
| Cave's hollow | 0.6 −7.0 6.0 −3.2 | ax 4.0, az −5.4, fx 0.7, fz 0.3, lag 0.7, span 10, rise 0.35, **yaw 1.3**, ly 0.9 | free at the mouth, where the trail comes in (4.6, −2.6), and at the hollow's east and west sides (seen in the game) | the rock side on, the mouth, the owl's ledge, the birdwatcher | decided after the pictures. The first try at yaw 1.2 (`ax` 3.2, `fx` 0.3) lost her off the bottom of the picture at the zone's east side and behind a trunk where the trail comes in; this one leans more after her sideways (`fx` 0.7) and stands further east. The yaw 0.4 shot it replaces is in the first contact sheet |
| Picnic | 6.2 −7.8 12.0 −3.6 | ax 8.8, az −5.0, fx 0.2, fz 0.2, span 10, **rise 0.8**, yaw −0.2 | free | the picnic, the fawn, the cave's mouth | all in the middle |
| Fawn's glade | 9.8 −3.5 14.6 −0.3 | ax 11.8, az −2.2, fx 0.3, fz 0.2, span 8.5, rise 0.5, yaw −0.2, ly 0.3 | free in the glade; a little at its east end | the fawn, the picnic, the squirrel's tree; the cabin's door at the right edge | a glimpse of the next room, between the trunks |
| Owl's nest | −6.8 −10.6 −4.0 −7.6 | ax −5.4, az −9.0, fx 0.3, fz 0.3, **span 6.5, rise 0.15**, yaw 0.2, ly 0.6, dof 1.6, min 3 | free, a little at (−4.6, −7.8) | the nest | |
| Witch's garden | −19.3 −5.1 −12.5 −0.1 | ax −15.6, az −2.0, fx 0.25, fz 0.25, span 10.5, rise 0.45, **yaw −0.4** | free at all four spots, also where the trail comes in | the house, the pot, the boars at the top | yaw 0 or more puts two pines in front of her where she comes in |
| Hedgehog's nook | −18.7 0.9 −14.9 4.3 | ax −16.8, az 2.8, fx 0.3, fz 0.3, span 8, rise 0.3, min 3 | free | the nook; the witch's house behind | |
| Bluebells | `klokjes`, as today (from high over the flowers) | | free | | |
| Boar piglets | −12.8 −7.7 −8.0 −3.9 | ax −10.4, az −5.4, fx 0.3, fz 0.3, span 7.5, rise 0.5, yaw 0.2, ly 0.2, min 3 | free, except at its west end (−11.6, −5.2) | the piglets; the owl's nest at the top, a glimpse between the trunks | a low shot was wanted; the pines south of it hide her at every spot below rise 0.5 |
| Cabin | 15.6 −7.2 22.4 −2.4 | ax 18.8, az −4.0, fx 0.3, fz 0.3, span 9, rise 0.5, **yaw −0.4** | free | the door, the squirrel's tree | |
| Oak | `eik`, as today (low, looking up, yaw −0.25) | | free | | |
| Old harp glade | 23.7 3.8 28.7 7.4 | ax 26.2, az 5.4, fx 0.2, fz 0.2, span 9, rise 0.2 | free | the glade, the oak | the camera stands over the sea |
| Between areas | (the rest) | `bos`, as today | often half hidden for a step; Oscar: "i want to feel a bit lost in the forest" | | |

- **Turns stay within ±0.4** (about 23 degrees), **except the cave** (1.3, about 75°, decided after the pictures). The
  game has shots up to 0.4 round already (the village, 0.3; the oak, −0.25). `docs/GAME.md` says "Never turned far
  from north": the cave is the one place that goes against it, on purpose. Its cost is the stick (Traps).
- **What made the low shots high.** The forest was planted for a camera that looks north. The loose pines are the ones
  just south of where she walks, and those stand between a low camera and her. So the boars' and the cave's shots, meant
  to be low, came out at rise 0.5 and 0.3. The oak's is low because its camera's spot was cleared for it
  (`CLEARINGS`, "where the oak's low camera stands"). A truly low shot elsewhere needs the same: a cleared spot. Those
  pines would be left out after the dice (see Traps).

## Layout (set coordinates; world = set + (2.04, −34.25); checked against `tmp-shots/map-bos.json`)

Distances are to the nearest trunk's edge. "In front" means a trunk between the spot and the camera.

| What | Where | Clear of |
|---|---|---|
| The harpist on his toadstool | (13.6, 6.4), in the ring (its middle is (13.6, 6.3)) | nearest trunk edge 2.0. The ring's green toadstool stands 1.0 straight behind him (13.6, 5.4) and may be hidden by him and his harp: the builder shoots it and, if so, spreads the ring's toadstools a little (their angles in woodland.js) |
| She, listening to him | (13.6, 7.7) | 1.95 |
| Her sister (the waking) | (12.6, 7.9) | 0.95 |
| The glade's gate and its three bells | (6.2, 5.6), on the main trail | 1.66 and 1.85 either side; no trunk in front |
| 1, the west leaf pile | (6.7, 8.7) | 0.87; no trunk in front |
| 2, the high pine | (3.7, 8.2), it is the trunk | two trunks in front, at (4.2, 9.7) and (3.6, 11.4): the string hangs high in the crown, above them |
| 3, the corner | (2.5, 10.6) | 0.73; no trunk in front |
| 4, under the purple toadstool | (14.6, 6.9) | 1.11; no trunk in front |
| 5, the curled fern | (9.1, 5.5), in the edge | 0.43 (it is part of the edge) |
| The guests round the ring | the `musician` rim, middle (13.6, 6.3), half sizes 2.5 × 1.8 | its seats come to 0.3 from the pine at (16.0, 7.1), where `rimArc` tries a smaller ring by itself |

## Checked against the island-design skill

- **Is an area, or its goal, in its first shot?**
  - The glade: no; the beech and the cave are behind trunks.
  - The beech: the cave is outside its shot (computed), and the other areas behind trunks; only the trails' mouths show.
  - The cave's hollow: the mouth is the goal, and in the shot, but she walked a trail to get there.
- **Could a three-year-old get through by tapping whatever is on screen, in order?** The strings: no. One is in a pile,
  one round a corner, one under a toadstool, and the hints come only after a while.
- **Open play and a thread in every area?** Yes (the areas table). The picnic, the fawn's glade and the nest are rooms
  with play and no thread, which the skill allows for a room found by walking.
- **Areas open one at a time?** Only the glade is closed; after it the forest is open (Oscar's choice). The areas are
  still not seen whole from one another: each lies down its own trail, in its own shot.
- **Seen from above, one island?** The glade's edge runs from shore to shore along trunks that stand there today and
  crosses the main trail at its gate. Nothing else is added to the ground.
- **Only moving the same things round?** No. The wood gets a state it never had (asleep and awake), and each area a
  camera of its own.

## What reuses what is there, and what is new

**Reused:**

- **The harpist:** `musician()` in folk.js (frames, floating notes, guests round the rim, reward), `PEOPLE2.harpist`,
  `drawHarpist`.
- **The music:** `sfx.song` and `SONGS.jacques` (its "C4 G3 C4" is the bim bam bom), `PLAY.harp`, and `sfx.note` for
  each bell and bluebell.
- **The forest's own things:**
  - the five singing toadstools and their `echo` (woodland.js);
  - the pines' shake;
  - `leafPiles` and their `burst`;
- **Films and hints:**
  - thought bubbles (bubble.js);
  - film bars and taps inside a film (hatch.js `watch` with `lets`);
  - the owl's peek timers and hint stars (owlseek.js) as a pattern.
- **Her hands and her sister:** `HOLDS`, giving (gifts.js, likes.js), `come` and `home` (sister.js).
- **Cameras:** the shot list and zones (paper.js director). Nothing new is needed for still shots: fixed `ax`/`az` with
  low `fx`/`fz` does it.
- **The village's first look** (`REVEAL`) as the pattern for the waking's glide along the bluebells and back.

**Not reused: the xylophone** (games.js `openXylophone`). It is a sheet laid over the world with eight bars. Here
everything happens on real things in the forest, after "each should be a small real action, not a menu". Only the idea of
one note per thing carries over, through `sfx.note`.

**New:**

- **One module, `game/boswake.js`:**
  - the glade's sleeping edge: boughs, curled fern clumps (frames from curled to open, drawn like `FERNCARD`) and the
    solid along it;
  - the gate with its three bells;
  - the six bluebells along the main trail (shut, open, glowing);
  - the three strings, their glints and the hiding places;
  - the two films: his problem and the waking;
  - `gear.forestAwake` and its rules.
- **His harp missing 0 to 3 strings:** one drawing with a `missing` count.
- **Sleeping toadstools:** eyes shut, one eye open.
- **set-bos.js:**
  - he moves into the ring, and the `harp` place moves to (13.6, 7.7);
  - the new shots and zones (the cameras table);
  - two story points.
- **A test, `tests/t-paper-boswake.mjs`.** It plays a new game at 750 × 313 with real taps where things show on the
  screen:
  1. she cannot pass the glade's edge;
  2. the problem film; each string found and given; the waking;
  3. through the gate to the beech, and on to the cave;
  4. a walk through every area's zone.

  It takes a shot at each beat and in each area's shot, and must print no CONTINUITY lines.

## Traps for whoever builds it

- **A new clearing, or a new trail or lawn laid with `lay()`, re-rolls every pine on the island.** `treeOk` reads
  `CLEARINGS`, `laid` and `KEEP`, and a pine that passes takes an extra `rng` draw. So:
  - keep the old harp glade's `CLEARINGS` and `KEEP` entries as they are;
  - leave any pine out *after* the dice are thrown, as `owlClear` does.

  The edge adds no clearing: it hangs on what stands.
- **`deepWood` is one draw for about 100 pines and cannot move one tree.** The boughs are cards of their own, hung at the
  trunks, never part of a pine.
- **Turned shots and the pines.** The forest decided loose against deep pines, and where to keep pines out, for a camera
  that looks north:
  - "deep" pines "never stand between the camera and her" only from the south;
  - the owl's hops were measured to land just off screen from where the girl stands, with that camera;
  - every building has nothing she walks to north of it.

  The shots here turn at most 0.4, the cave's 1.3, and were computed against all 171 trunks. But at a turned shot, a deep pine may now
  stand in front of her and does not shake at a tap. Shoot each turned shot and look.
- **The stick, at the cave.** "Up" on the stick is away from the camera, read live from the camera's turn
  (`toFloor`, `camYaw`). Within ±0.4 the path bends a little while a shot changes. Walking up the cave's trail into the
  hollow, the camera turns about 75° while she holds the stick up: without help her path would swing round from north
  to west under her thumb. So the cave's shot needs the stick held in the old shot's frame until it is let go (the
  game does not do this yet). Check it by walking in with the stick held, at 750 × 313.
- **The owl's hide and seek** by night runs over the middle and the west. Its places are not moved. Its hops should be
  looked at again from the new shots, since the camera she finds the owl from is now a still shot in some areas.
- **The draw budget.** This is the heaviest set for the phone.
  - **Asleep:** about 45 cards at the glade. The static ones go in a `cardField` per state; aim for no more than about
    15 draws more than today at `start`.
  - **Awake:** the lifted boughs, open ferns and six bluebells join the island's static cards.

  Compare `__p.stats()` at `start`, the beech and the witch, before and after.
- **Tests that start in the forest at stage `zoek`** must set the flag, or they meet a closed glade: the egg's way,
  `t-paper-play` `ONLY=egg`, `t-paper-cross`.
- **Sound.** The bells and bluebells play through the soft harp and music-box voices, low (C4, G3), never a bright chime
  (Oscar: "the chimes make my brain think I need to pay attention to something").

## Open questions for Oscar

None left. The last one (turning cameras further) was answered with the pictures: the cave from the east, the rest as
planned.

## Not checked

- **Built since; still not checked (2026-12-19):** whether the girls read the boughs as a closed way (in the pictures
  they look like a low hedge of hanging leaves); the sounds by ear; swimming round an end of the edge (it would wake
  the forest quietly, not get her stuck); a swap of sisters while she carries a string (read in the code only: the
  swap redraws the same figure, so what she holds stays in her hands); the draw cost on the phone.
- **The shots were seen from one spot each, not walked through.** The computed numbers behind them:
  - The trunks were taken as cards about 2.6 to 3.8 tall and about 40% as wide, all of a trunk's card counted as
    covering. The real pines differ in size and are cut, so the "hidden" shares are rough.
  - Figures were taken as 1.15 tall.
  - Ground height was taken as flat; the banks at the back rise to about 0.3.
- **The glade's corner shot** was not computed.
- **Where the edge meets the shore**, and whether she could slip round an end along the shore strip.
- **The green toadstool behind the harpist** (layout table).
- **The sounds by ear:** the broken tune, the strings' notes, the bells, the bluebells.
- **The draw-call cost:** the budget is a target, not a measurement.
