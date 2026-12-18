# The forest asleep, woken area by area (plan, 2026-12-18)

A plan for Oscar to decide on. Nothing is built. The sketch is `bos-harp-layout.jpg`: the whole forest from above, with
the island as it is today faded underneath, the areas in colour, the borders, the gates and a camera for each area.

**What Oscar asked.**

- First: "some sort of way to make forest open up with music harp player".
- On the first version of this plan (the landing glade only): "i like your plan and recommendations, except i want the
  rest of the forest area to be part of the plan too. like the candy island, the forest should feel like it has separate
  areas. and then the signpost with the cave sign, witch house sign, treehouse sign etc actually makes sense. we oculd
  use camera angles to make areas feel more distinct. this latter technique is why many ppl still love final fantasy 7
  to this day".

The rules from the `island-design` skill apply: arrive somewhere closed, one memorable character to help by really
searching, then a magical reveal; areas open one at a time; explore by walking round; each island its own plants and
props.

Ideas marked **(mine)** are Claude's. Everything else follows from his words or from what the forest already has.

## Decided (Oscar, 2026-12-18)

Every recommendation of the first version stands, except that the rest of the forest is now in the plan too:

- The harpist moves into the fairy ring by the bridge, and his old glade stays as it is.
- The waking song is "Vader Jacob".
- She rings the bells herself.
- The forest sleeps once per save.
- The strings lie in fixed places in the first game, and in three of five places after that.
- There is a mist behind the border.
- The glade gets still cameras.
- Her sister runs in for the waking.
- The harpist plays his broken tune softly until she meets him.

The old question 8, "should the rest of the forest also open area by area?", was answered **yes**: this plan.

## In one breath

The forest becomes five areas round the old beech, one for each board on its signpost:

- **the landing glade** (the village's board), where the harpist sits;
- **the beech**, in the middle, with the signpost;
- **the cave's hollow** (the egg's board);
- **the witch's wood** (the witch's hat);
- **the oak's wood** (the treehouse).

Each area has its own camera, still while she is in it, with an angle of its own. Between the areas she walks short
trails through the wood, where the camera follows her as it does today. So going from area to area feels like going from
room to room.

At the start the whole forest is asleep:

- boughs folded down;
- ferns curled;
- bells shut;
- a mist among the trunks.

The harpist's song wakes it, one part at a time, in the order the story needs:

1. **The first morning:** she finds his three lost strings, and his song wakes the landing glade's border. The middle
   opens: the beech, the cave's hollow, the picnic and the fawn's glade.
2. **With the egg:** the west's sleeping bell hears his harp from afar. She rings it, and the witch's wood wakes.
3. **Once she has met the witch:** the same at the east's bell, and the oak's wood wakes.

Every board on the signpost now points to a place that is really somewhere else: a closed way, a mist, a bell. A tap on a
board sends her walking that way (mine).

## The areas

![](bos-harp-layout.jpg)

| Area | Its board | What is there (today's things, by place) | Open play | The thread | Opens | Its camera (still) |
|---|---|---|---|---|---|---|
| **The landing glade** (south) | the village | the bridge, both leaf piles, the fairy ring with its five singing toadstools, the harpist (moved here) | kick the leaves, shake the pines, the sleepy things (below) | his three lost strings | it is where she lands | level, looking north, close (span 9) |
| **The beech** (the middle) | (the signpost stands here) | the old beech, its ring and bushes, the signpost, her sister for hide and seek | hide and seek; the signpost's boards | which way? the boards | with the glade (the waking) | **looking down on the ring** (higher than today's): the beech and the mouths of its ways round it like a star |
| **The cave's hollow** (north) | the egg | the cave's rock and mouth, the owl asleep on her ledge, the birdwatcher | the owl's one eye at a tap; the birdwatcher | the egg's cave | with the glade | from the south-east, **tipped up the rock** to the owl's ledge |
| **The picnic** (a secret, north-east, off every trail) | (none) | the sunny glade with the cloth, apples and nuts | the picnic with her sister | (none: a find) | with the glade | **high, looking down into a sunny bowl** |
| **The fawn's glade** (on the way east) | (none) | the fawn, the woodpecker's orchard, the third squirrel's tree | befriend the fawn, the woodpecker | (none: a room on the way) | with the glade | from the south-west, the glade's south rim of trunks in front, **as if peeking** at the shy fawn |
| **The owl's nest** (a secret, north-west) | (none) | the hollow tree, the owlets | the owlets peep | the owl's feather (late, by night) | with the glade | **tight, low and soft at the edges** |
| **The witch's wood** (west) | the witch's hat | her house and pot, the hedgehog's nook, the bluebells, the boar piglets, the jetty | the bluebells, the hedgehog's heap, the piglets | meeting the witch, her potion | **with the egg** | her garden from the south-west, **turned** (her house at an angle, the pot in front) |
| **The oak's wood** (east) | the treehouse | the log cabin, the big oak and treehouse, the old harp glade by the shore | the treehouse, the cabin's workshop, the squirrel | the tiniest acorn for the witch | **once she has met the witch** | at the oak: **low on the grass looking up** (as today); at the cabin: turned from the south-east |

Four of these are on the signpost, the four places one goes *to*. The picnic, the fawn's glade and the owl's nest are
rooms found by walking. The picnic and the nest lie off every trail, as they do today: "glimpsed between the trunks and
found by walking" (`bos.md`'s brief).

**Why the picnic and the fawn are in the middle, not in the east.** The picnic's glade and the fawn's touch: their
clearings meet with no trunk between them, so no border can run between them. The rock's east end in turn touches the
picnic's west rim. So the east's border runs east of the fawn (measured, see "The borders"). The east is then the
cabin, the oak and the old harp glade. The middle has more to explore before the cave, but it is several rooms, each with
a shot of its own, and none is seen whole from another.

## When each part opens, and saves

- **The level.** One saved number, `gear.forestOpen` (mine; it replaces the first version's yes/no flag `forestAwake`):
  - **0:** asleep;
  - **1:** the glade has woken: the glade, the beech, the cave's hollow, the picnic, the fawn's glade, the nest;
  - **2:** the west has woken as well;
  - **3:** the east has woken as well, so all of it is awake.

  It only ever goes up. A new round (`toBed`) does not lower it, so the forest sleeps **once per save** (decided).
- **A save made before this was built** (no `gear.forestOpen` in it at all) gets what its story has reached, once, at
  load, with no film (mine):
  - she has the egg (`ei` or later): 2;
  - she has met the witch (`gear.metWitch`, `gear.potion`) or the egg has hatched (`baby` or later): 3.

  So the girls' games, all past the egg, find the forest awake. **A save that has the level never gets it from the
  story**: in a new game the level only goes up at a waking. That way getting the egg does not open the west by itself,
  and the west's waking film plays. A second round starts back at `zoek`, but its level is saved and stays.
- **Every other way in wakes all of it at once**, with no film:
  - a save that loads her anywhere in an area that is still closed;
  - an arrival by the west jetty;
  - a landing from the air.

  The films play only for a walk in over the village's bridge, which is how the story comes in.
- **`?set=bos` links** find it awake. The story book gets four new points:
  - "The forest asleep: the harpist" (`zoek`, at `bos/start`);
  - "The forest awake: to the cave" (level 1);
  - "The west asleep, with the egg" (level 1, stage `ei`, at the beech);
  - "The east asleep, the witch met" (level 2, `metWitch`, at the beech).

## The borders (all three run from shore to shore)

She can walk between the forest's trunks anywhere: they stand about 1.6 to 3 steps apart (the map). So a border is a
**sleeping hedge** along a line:

- a low bough folded down between two trunks where two stand within about 2.6 of each other;
- **curled ferns** between trunks that stand further apart, or where there is no trunk at all;
- a solid all along it.

It crosses no clearing, except that the west gate stands on the west rim of the beech's clearing. It crosses a trail
only at a gate. Behind it, on the closed side, stand a few pale mist
cards (`fx = true`).

| Border | Runs (set coordinates) | Length | Trunks it can hang boughs on | Fern-only stretches | Crosses a trail |
|---|---|---|---|---|---|
| **The glade's edge** | west shore (0.3, 12.2) by the pines at (0.45, 11.4), (0.9, 9.4), (0.8, 8.2), (1.0, 6.7), (2.7, 6.5), (4.6, 6.7), the gate (6.2, 5.6), then pines (8.4, 5.4), (9.9, 5.3), (11.5, 3.8), (13.3, 3.9), (14.7, 4.0), (16.0, 4.1), (16.4, 5.6), (16.0, 7.1) to the east shore (16.9, 8.4) | 26 | 15 | about 2 steps | the main trail, at the glade's gate |
| **The west hedge** | north shore (−7.6, −12.6), (−7.6, −9.0), (−6.6, −6.0), (−6.0, −2.6), the west gate (−4.55, 0.45), (−4.6, 3.0), (−4.2, 6.0), south shore (about (−4.1, 12.9)) | about 26 | 8 | about 6 steps | the west trail, at the west gate, just east of where the bluebells' trail forks off |
| **The east hedge** | north shore (15.4, −11.8), (15.2, −7.0), (15.1, −4.2), (15.0, −1.6), the east gate (14.8, 1.2), and on to the glade's edge at the pine (16.0, 4.1) | 16 | 6 | about 7 steps | the east trail, at the east gate, just west of where the cabin's trail forks off |

- **At the waking** the glade's edge lifts from the west shore to the pine at (16.0, 4.1). Its last stretch, from there
  to the east shore, borders the east and is part of the east's hedge. It stays asleep until the east wakes.
- **What each leaves on which side** (checked against the map):
  - the owl's nest (−5.4, −9.7) is 2.2 inside the middle, and the owl's log (−5.0, −2.0) 0.8 inside it;
  - the bluebells' fork (−5.4, −0.2) is just behind the west gate;
  - the third squirrel's tree (16.3, −2.5) is in the east, and the fawn's clearing in the middle;
  - none of the three crosses a clearing; the west gate stands on the beech clearing's west rim, where the ring's lawn
    ends.
- **Where they meet the shore.** The ends were measured to about 1 to 1.5 steps from the shore (the west hedge's
  south end about 3). The builder carries each into the water's edge, the walkable shore strip included.

**The two new gates** (mine). The glade's gate hangs its bells between pines that stand there today. At the west and the
east no trunk stands near enough to the trail. So each gets **a pair of old crooked trees of a kind the forest does not
have yet**, leaning together over the trail with their low boughs crossed. I suggest silver birches: white bark with
black marks. A shut bell hangs where the boughs cross. The girls learn the sight once and know it again: two white trees
leaning together with a bell is a door that sleeps.

| Gate | The bell over the trail | The two gate trees | Clear of |
|---|---|---|---|
| West | (−4.55, 0.45), at the beech ring's west rim | about (−4.2, −0.4) and (−4.9, 1.3) | nearest trunk edge 1.33 and 0.88; the trail 0.72 and 1.12 |
| East | (14.8, 1.2) | about (14.7, 0.3) and (14.9, 2.1) | nearest trunk edge 2.09 and 0.70; the trail 0.89 and 0.91 |

These trees are planted after the dice are thrown for the pines (see Traps).

## The signpost: four boards that mean something now

- **A tap on a board** (mine): the board wobbles, as the whole post does today. She turns and walks that way along its
  trail by herself, and stops where it leads:
  - the village's: the glade, at the gate's inside;
  - the egg's: the cave's mouth;
  - the witch's hat: the witch's garden, or the west gate while it sleeps;
  - the treehouse: the oak's glade, or the east gate while it sleeps.

  Any tap on the ground stops her, as always. A child who cannot read follows the pictures. A three-year-old who taps
  everything goes on a walk.
- **A little twin of the board at each gate** (mine): the witch's hat nailed to a west gate tree, the treehouse to an east
  one, facing the beech. On the far side of each, a little board with the beech on it points back. So a picture seen at
  the signpost is found again where its way leads.
- **A sleeping way shows it is sleeping.** From the beech's shot, the west gate with its shut bell and its mist is in the
  picture (computed: at the left, about a fifth of it behind trunks). The east trail runs out of the picture on the right
  into the fawn's wood, and its gate is further on.

## The landing glade, closed

### The space and what closes it

The open lawn where the bridge lands: the two leaf piles, a few loose pines, the fairy ring in the east and a thicket by
the shore in the west. It is about 16 steps wide (x 0.5 to 16.5) and 6 to 8 deep (z 4 to 12.5). The glade's edge (above)
closes it.

**The gate** is where the main trail leaves the glade (6.2, 5.6), between the pines at (4.6, 6.7) and (8.4, 5.4). Two
boughs cross over the trail, and three bellflowers hang shut from where they cross, low enough for her to reach.

**The mist** stands behind the edge, from x 0 to 17 and z 1.5 to 4.5.

### The first shot

A nearly still camera, about span 9, looking at (7.4, 8.0), level (rise 0.3). It leans half after her, mostly by turning,
so she stays in the picture at the glade's sides (the cameras table). It shows the bridge, both leaf piles, the sleeping
edge and the gate with its shut bells.

- **Off screen:** the harpist, just out of the picture to the right. Of his ring, one toadstool peeks in at the right
  edge.
- **Hidden:** the beech and everything further north. Computed: they are in the picture's top third but wholly behind
  trunks, and the mist does the rest.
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
| W2, 11 to 17 s | "slaapt gij nog? slaapt gij nog?" | paper notes drift from the harp west over the glade to the gate; the boughs stir, the curls loosen, the mist breathes | still | the same |
| W3, 17 s on | "alle klokken luiden" ×2 | the gate's three bells open, swing in time and wait; the harp keeps the line going softly until she taps; after about 6 s, like the sun at the nest, the next bell sparkles | still | only the bells take taps |
| W4, her three taps | bim, bam, bom (C4, G3, C4; each tap rings the next note, whichever bell she taps) | **bim:** the gate's boughs lift halfway, and along the glade's edge the boughs lift a notch in a wave out from the gate. **bam:** the ferns unroll in a wave and the boughs go all the way up. **bom:** the mist rises and thins away, sun falls on the beech's ring, and the bluebells beside the main trail open one after another from the gate to the beech, each ringing a soft note | still until bom, then a slow glide over the gate and up the trail behind the opening bluebells | the same |
| W5, about 8 s | the last "bim bam bom" with all the bells | a flock of birds lifts from the treetops and settles; the camera holds 2 s on the beech in the sun, then glides back to her | out and back, no cut | the sister hugs her and runs home (`sister.js`) |

- **No cut anywhere.** Everything that moves walks, lifts or fades in plain view.
- **The east end stays asleep.** The edge lifts only from the west shore to the pine at (16.0, 4.1). Its last stretch to
  the east shore, behind the fairy ring, stays folded down: it is the east's.
- **A lifted bough** lies along its pine's crown, and is taken off the stage only where it already lies wholly inside the
  crown as the camera sees it.
- **The mist** fades out and is gone, here and behind the glade's edge only. The west's and the east's mists stay.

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
  - the west gate at the left with its shut bell and its mist;
  - the east trail out to the right.

  Computed: the cave itself is outside the picture.
- **Playground:** hide and seek with her sister (as today); the signpost's boards.
- **Thread:** the boards: where to? Only the cave's way and the east trail are open at first.

### The cave's hollow

- **What is there:** the egg's cave, the owl asleep on her ledge, the birdwatcher.
- **Its shot** comes from the south-east and tips up the rock (`ly` 0.9), so the rock looms and the owl's ledge is in the
  picture. It replaces today's `grot` shot, and its zone grows to cover the hollow from the birdwatcher to the mouth.
- **Thread:** the egg's cave (as today). Coming out with the egg is what the west waits for.

### The picnic, the fawn's glade and the owl's nest

Rooms off the ways, each with its own shot, as in the table. The fawn's shot looks through the glade's southern trunks at
the shy fawn. Its zone is the glade itself, not the east trail through its south, so the camera changes only when she
steps off the trail into the glade.

## The witch's wood: it wakes with the egg

- **Asleep:**
  - the west gate's two white trees lean together with their boughs crossed;
  - one big shut bell hangs over the trail (its twin board shows the witch's hat);
  - the west hedge runs from shore to shore;
  - the lilac-grey mist lies behind it;
  - the bluebells along the west trail are shut.

  A tap on the bell: it nods with a muffled *tok* and snores, as the glade's did.
- **When its time has come** (she has the egg):
  - the egg hops to the bell and peeps up at it (mine). That is the sign;
  - the bell hums softly and glints when she is near, as the strings did.
- **The waking**, a film of about 15 s (mine):
  1. A tap on the bell: film bars. The bell opens one eye and listens. The camera glides from the follow shot to a still
     on the gate.
  2. From far away in the south-east, faint, the harpist's "Vader Jacob, vader Jacob". A few paper notes drift in over
     the treetops to the bell. The bell sways in time and opens. The harpist is not on screen and the camera does not go
     to him: his song carries.
  3. She taps the bell three times: bim, bam, bom.
     - **bim:** the white trees lift their crossed boughs.
     - **bam:** the hedge lifts and its ferns unroll in a wave from the gate to both shores.
     - **bom:** the mist rises. The bluebells along the west trail open one after another, and the camera glides
       along them to the witch's garden (the house at an angle, the cold pot in front) and back to her. No cut.
- **Then:** the witch's meeting is as today (`folk.js` mode `meet`): her pot is cold until she comes near with the egg.

**Its rooms**, each with its own shot (the table at the end):

- the witch's garden, turned;
- the hedgehog's nook;
- the bluebells (`klokjes`, as today: from high above the flowers);
- the boar piglets.

The jetty's trail runs up the west shore through it.

## The oak's wood: it wakes once she has met the witch

- **The same kind of gate,** the east gate at (14.8, 1.2), with the treehouse on its twin board, and the same waking:
  - before she has met the witch, the bell snores;
  - after, it hums and glints when she is near.
- **The sign** (mine): at the end of the witch's meeting, her thought bubble shows what the potion wants (as today),
  among them the tiniest acorn. One more puff in that bubble shows the treehouse, so the acorn's place is seen once, not
  only its picture.
- **Its waking** glides along the east trail's opening bluebells to the oak's treehouse, and back.
- **Its rooms:**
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
  - **Turned:** the witch's garden and the cabin. The cave's hollow is turned and tipped up the rock.
  - **Peeking through trunks:** the fawn's glade.
- **The ways between the areas** keep the island's follow camera (`bos`). It is the one shot that moves with her, and
  only while she walks from one room to the next.
- **From shot to shot the camera glides**, never cuts. The waking films glide too.

How the numbers were found. A copy of the game's camera maths (`paper.js`, the camera director) in a script, checked
against the game: the harpist and the beech's ring fell within 2 px of where `__p.screenOf` put them. Then, for each area:

- the shot was computed from a few spots she will stand on;
- the result was checked for which of the island's 171 trunks (from the map) would stand in front of her;
- heights and turns were tried in steps, and kept where she and the area's main thing are clear.

These are **computed, not seen**. Every shot needs a picture at 750 × 313 once it exists.

`fx`/`fz` 0.2 to 0.5 keeps the camera nearly still: it leans a little after her, so she never walks out of the picture. Checked: at every corner of each zone, pushed out by the 0.8 she may walk past it before the shot lets go (`pad`), she is inside the picture. `min` 3 lets a shot under span 8.2 come as close as it says: without it the camera stops at 8 steps (`SHOT_DEF.min`).
`yaw` is the turn in radians; plus looks from the east.

| Area | Zone (set, x0 z0 x1 z1) | Shot | She is behind trunks (computed, at the spots tried) | It shows | Notes |
|---|---|---|---|---|---|
| Glade | 3.0 5.6 12.0 12.5 | ax 7.4, az 8.0, **fx 0.5, fz 0.3, lag 0.4**, span 9, rise 0.3 | free in the middle; mostly hidden at the two side spots (4.2, 7.9) and (10.5, 8.6), behind the shore's pines at (4.2, 9.7) and (10.5, 10.0) | the bridge, the gate | from where she lands the harpist is just out on the right (763 px); he comes in as she walks east. With `fx` 0 she walked about 80 px out of the picture at the zone's sides, so it leans after her by half, mostly by turning (`lag` 0.4). The two pines may be left out after the dice |
| Glade's corner | 0.4 7.0 3.0 12.4 | low, looking north-north-west into the thicket | not computed | | |
| Fairy ring | `elfenkring`, as today | | | | |
| Beech | `kruispunt`'s zone, as today | ax −0.3, az 1.4, fx 0.2, fz 0.2, span 8.5, **rise 0.7** | free, a little at the ring's west and east sides | the beech, the signpost, the west gate (at the left), the birdwatcher at the top | the cave outside. The signpost is 113 px tall (130 in today's `kruispunt`); at rise 0.9 it shrank to 70, since cards turn round upright only and shorten seen from above |
| Cave's hollow | 0.6 −7.0 6.0 −3.2 | ax 3.2, az −5.4, fx 0.3, fz 0.45, span 9, rise 0.3, **yaw 0.4**, ly 0.9 | free, except at the hollow's west side (1.8, −5.0), behind the owl's pine | the mouth, the owl's ledge | lower than rise 0.3, the trunks below the hollow hide her everywhere |
| Picnic | 6.2 −7.8 12.0 −3.6 | ax 8.8, az −5.0, fx 0.2, fz 0.2, span 10, **rise 0.8**, yaw −0.2 | free | the picnic, the fawn, the cave's mouth | all in the middle |
| Fawn's glade | 9.8 −3.5 14.6 −0.3 | ax 11.8, az −2.2, fx 0.3, fz 0.2, span 8.5, rise 0.5, yaw −0.2, ly 0.3 | free in the glade; a little at its east end | the fawn, the picnic, the squirrel's tree; **the cabin's door at the right edge** | the east's mist must hide the cabin from here, or the shot narrows |
| Owl's nest | −6.8 −10.6 −4.0 −7.6 | ax −5.4, az −9.0, fx 0.3, fz 0.3, **span 6.5, rise 0.15**, yaw 0.2, ly 0.6, dof 1.6, min 3 | free, a little at (−4.6, −7.8) | the nest | |
| Witch's garden | −19.3 −5.1 −12.5 −0.1 | ax −15.6, az −2.0, fx 0.25, fz 0.25, span 10.5, rise 0.45, **yaw −0.4** | free at all four spots, also where the trail comes in | the house, the pot, the boars at the top | yaw 0 or more puts two pines in front of her where she comes in |
| Hedgehog's nook | −18.7 0.9 −14.9 4.3 | ax −16.8, az 2.8, fx 0.3, fz 0.3, span 8, rise 0.3, min 3 | free | the nook; the witch's house behind | |
| Bluebells | `klokjes`, as today (from high over the flowers) | | free | | |
| Boar piglets | −12.8 −7.7 −8.0 −3.9 | ax −10.4, az −5.4, fx 0.3, fz 0.3, span 7.5, rise 0.5, yaw 0.2, ly 0.2, min 3 | free, except at its west end (−11.6, −5.2) | the piglets; the owl's nest at the top, a glimpse across the west hedge (once it is open) | a low shot was wanted; the pines south of it hide her at every spot below rise 0.5 |
| Cabin | 15.6 −7.2 22.4 −2.4 | ax 18.8, az −4.0, fx 0.3, fz 0.3, span 9, rise 0.5, **yaw −0.4** | free | the door, the squirrel's tree | |
| Oak | `eik`, as today (low, looking up, yaw −0.25) | | free | | |
| Old harp glade | 23.7 3.8 28.7 7.4 | ax 26.2, az 5.4, fx 0.2, fz 0.2, span 9, rise 0.2 | free | the glade, the oak | the camera stands over the sea |
| Between areas | (the rest) | `bos`, as today | often half hidden for a step; Oscar: "i want to feel a bit lost in the forest" | | |

- **Turns stay within ±0.4** (about 23 degrees). The game has shots this far round already (the village, 0.3; the oak,
  −0.25). The note on the shots warns that a wide turn bends her path on the stick while the shot changes, and
  `docs/PLAN.md` says "Never turned far from north". Bigger turns are open question 4.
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
| The west gate | the bell (−4.55, 0.45); trees about (−4.2, −0.4), (−4.9, 1.3) | the bell 1.43 from a trunk; the trees above |
| The east gate | the bell (14.8, 1.2); trees about (14.7, 0.3), (14.9, 2.1) | the bell 1.3; the trees above |
| The guests round the ring | the `musician` rim, middle (13.6, 6.3), half sizes 2.5 × 1.8 | its seats come to 0.3 from the pine at (16.0, 7.1), where `rimArc` tries a smaller ring by itself |

## Checked against the island-design skill

- **Is an area, or its goal, in its first shot?**
  - The glade: no; the beech and the cave are behind trunks and mist.
  - The beech: the cave is outside its shot (computed). The west's gate shows, shut: the thing to wonder about.
  - The cave's hollow: the mouth is the goal, and in the shot, but the girl walked a trail to get there.
  - The west and east: each first sight comes at the end of its own waking, as the reveal.
- **Could a three-year-old get through by tapping whatever is on screen, in order?**
  - The strings: no. One is in a pile, one round a corner, one under a toadstool, and the hints come only after a while.
  - The west and east: they can only open once the story is there. The gate is found by following a board or a trail.
    Only then does a tap do it.
- **Open play and a thread in every area?** Yes (the areas table). The picnic, the fawn's glade and the nest are rooms
  with play and no thread, which the skill allows for a room found by walking.
- **Seen from above, one island?** The three hedges each run from shore to shore along trunks that stand there today,
  with ferns between, and cross trails only at gates. The gates sit on trails that are there today.
- **Only moving the same things round?** No. The wood gets a state it never had (asleep and awake, in three parts), four
  signposts' boards that lead somewhere, and a camera per room.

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
  - the signpost's card and its wobble (crossing.js), and its boards' pictures for the twin boards (`icons` there).
- **Films and hints:**
  - thought bubbles (bubble.js);
  - film bars and taps inside a film (hatch.js `watch` with `lets`);
  - the owl's peek timers and hint stars (owlseek.js) as a pattern;
  - the egg's hop (`__p.eggHop`, the meadow's walls) for the egg peeping at the west bell.
- **Her hands and her sister:** `HOLDS`, giving (gifts.js, likes.js), `come` and `home` (sister.js).
- **Cameras:** the shot list and zones (paper.js director). Nothing new is needed for still shots: fixed `ax`/`az` with
  low `fx`/`fz` does it.
- **The village's first look** (`REVEAL`) as the pattern for a waking's glide along the bluebells and back.

**Not reused: the xylophone** (games.js `openXylophone`). It is a sheet laid over the world with eight bars. Here
everything happens on real things in the forest, after "each should be a small real action, not a menu". Only the idea of
one note per thing carries over, through `sfx.note`.

**New:**

- **One module, `game/boswake.js`:**
  - the three sleeping hedges: boughs, curled fern clumps (frames from curled to open, drawn like `FERNCARD`) and the
    solid along each;
  - the glade's gate with three bells, and the two new gates with their white trees and one bell each;
  - the mist cards;
  - the bluebells along the four trails (shut, open, glowing);
  - the three strings, their glints and the hiding places;
  - the films: his problem, the glade's waking, the west's and the east's;
  - `gear.forestOpen` and its rules.
- **His harp missing 0 to 3 strings:** one drawing with a `missing` count.
- **Sleeping toadstools:** eyes shut, one eye open.
- **Twin boards:** small cards with the signpost's pictures.
- **crossing.js:** a tap on a board walks her that way (each board its own tap target on the card).
- **set-bos.js:**
  - he moves into the ring, and the `harp` place moves to (13.6, 7.7);
  - the new shots and zones (the cameras table);
  - the gate trees, planted after the pines;
  - four story points.
- **A test, `tests/t-paper-boswake.mjs`.** It plays a new game at 750 × 313 with real taps where things show on the
  screen:
  1. she cannot pass the glade's edge;
  2. the problem film; each string found and given; the waking;
  3. to the beech; the board to the cave;
  4. the west bell snores;
  5. into the cave and out with the egg (or the story point after it);
  6. the west's waking;
  7. a jump to "the witch met", and the east's waking.

  It takes a shot at each beat and in each area's shot, and must print no CONTINUITY lines.

## Traps for whoever builds it

- **A new clearing, or a new trail or lawn laid with `lay()`, re-rolls every pine on the island.** `treeOk` reads
  `CLEARINGS`, `laid` and `KEEP`, and a pine that passes takes an extra `rng` draw. So:
  - keep the old harp glade's `CLEARINGS` and `KEEP` entries as they are;
  - plant the gate trees, and leave any pine out, *after* the dice are thrown, as `owlClear` does.

  The hedges add no clearing: they hang on what stands.
- **`deepWood` is one draw for about 100 pines and cannot move one tree.** The boughs are cards of their own, hung at the
  trunks, never part of a pine.
- **Turned shots and the pines.** The forest decided loose against deep pines, and where to keep pines out, for a camera
  that looks north:
  - "deep" pines "never stand between the camera and her" only from the south;
  - the owl's hops were measured to land just off screen from where the girl stands, with that camera;
  - every building has nothing she walks to north of it.

  The shots here turn at most 0.4 and were computed against all 171 trunks. But at a turned shot, a deep pine may now
  stand in front of her and does not shake at a tap. Shoot each turned shot and look.
- **The stick.** "Up" on the stick is away from the camera. Within ±0.4 the path bends a little while a shot changes. If
  that ever feels wrong, keep the stick in the old shot's frame until it is let go.
- **The owl's hide and seek** by night runs over the middle and the west. Its places are not moved. Its hops should be
  looked at again from the new shots, since the camera she finds the owl from is now a still shot in some areas.
- **The draw budget.** This is the heaviest set for the phone.
  - **Asleep:** about 45 cards at the glade, and about 30 at each of the west and east gates and hedges. The static ones
    go in a `cardField` per state; aim for no more than about 15 draws more than today at `start`.
  - **Awake:** all mist is gone. The lifted boughs and open ferns join the island's static cards, and the bluebells along
    four trails (about 30) add a few draws.

  Compare `__p.stats()` at `start`, the beech and the witch, before and after.
- **Tests that start in the forest** must set the level they need, or they meet a closed forest: the egg's way,
  `t-paper-play` `ONLY=egg`, `t-paper-cross`, `t-paper-sisters` (the picnic), the witch's tests, `t-paper-owlfind`.
- **Sound.** The bells and bluebells play through the soft harp and music-box voices, low (C4, G3), never a bright chime
  (Oscar: "the chimes make my brain think I need to pay attention to something").

## Open questions for Oscar (each with my recommendation)

1. **Close the west and the east as well, each waking in the story's order** (the west with the egg, the east once she
   has met the witch)? Or only the glade, with the other areas separate by their trails and cameras alone? *Close them.*
   Each gets a small reveal of its own, and the signpost's witch and treehouse boards then point at a real closed door.
   The story asks nothing new of her: she goes to the witch with the egg and to the treehouse for the acorn anyway.
   **Be warned: these two open with no search.** Once the story is there, she walks to the gate and taps four times (the
   bell, then bim, bam, bom). That is close to what he called "literally just clicking like 3 times without having to
   search at all". I think it is right here, because each is a reveal at the end of a search she has just done (the egg
   in the cave; the witch's meeting), and the area behind it has its own search (the potion's things, the acorn). If
   it should be a search too, the bell could be missing its clapper, hidden in the area before it, as the strings are
   in the glade. That makes the forest three searches long before the witch's potion.
2. **What wakes the west and east bells?** The harp heard from afar once the story is there (the egg peeps at the west
   bell; the witch's bubble shows the treehouse), or the harpist walking along to each gate to play? *The harp from
   afar.* He keeps his ring, and the girl does the ringing, as at the glade.
3. **A tap on a signpost board walks her that way?** *Yes.* It is what makes the boards mean something to girls who
   cannot read. Any tap on the ground stops her.
4. **Turn some cameras further than ±0.4?** FF7 turns as far as it likes: an area seen from behind, the way she came in
   facing the camera. *Not in the first version.* Each further turn costs:
   - a look at which pines then stand in front, and maybe replanting there, which re-rolls the island;
   - the stick (up is away from the camera);
   - the owl's hops looked at again.

   The shots above already differ in height, turn, closeness and softness. Try them on the phone first, then pick one
   area, perhaps the witch's garden, for a bold turn.
5. **The picnic and the fawn in the middle**, open from the start, with the east only the cabin, the oak and the old harp
   glade? *Yes.* Their clearings touch, so no border can run between them. The fawn's shot then sees the east's hedge and
   mist at its right edge, which is a good glimpse of what is still closed.
6. **White birches for the two new gates**, a tree the forest does not have yet? *Yes*, so a door that sleeps is
   recognised at a glance. The glade's gate keeps its pines, since the girls meet it first, close up, with its story.
7. **A mist behind each closed hedge?** *Yes*, as at the glade. It hides what lies behind (the cabin from the fawn's
   glade, the witch's roof from the beech) and its rising is the reveal.

## Not checked

- **No hedge, bough, fern clump, bell, gate tree, mist card, bluebell or string exists yet.** Whether the mist reads as
  mist and the hedges as a closed way is untested. A first card at 750 × 313 is needed before the rest is drawn.
- **Every shot is computed, not seen.**
  - The trunks were taken as cards about 2.6 to 3.8 tall and about 40% as wide, all of a trunk's card counted as
    covering. The real pines differ in size and are cut, so the "hidden" shares are rough.
  - Figures were taken as 1.15 tall.
  - Ground height was taken as flat; the banks at the back rise to about 0.3.
- **The glade's corner shot** was not computed.
- **Where each hedge meets the shore**, and whether she could slip round an end along the shore strip.
- **The two new gates' trees** stand 0.7 to 2.1 from the nearest trunk's edge on the map, but their crowns against the
  pines behind them are unseen.
- **Walking far on a board's tap:** whether the walk finds its way through the wood to the end of each trail
  (`canReach`).
- **The green toadstool behind the harpist** (layout table).
- **The sounds by ear:** the broken tune, the strings' notes, the bells, the bluebells, the harp heard from afar.
- **The draw-call cost:** the budget is a target, not a measurement.
