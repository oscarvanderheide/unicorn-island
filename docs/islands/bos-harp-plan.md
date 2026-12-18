# The forest asleep: the harpist plays it awake (plan, 2026-12-18)

A plan for Oscar to decide on. Nothing is built. The sketch is `bos-harp-layout.jpg`: the south of the forest from above,
with the island as it is today faded underneath.

Oscar asked for "some sort of way to make forest open up with music harp player". The rules from the `island-design` skill
apply: arrive somewhere closed, one memorable character to help by really searching, then a magical reveal; explore by
walking round; each island its own plants and props.

Ideas marked **(mine)** are Claude's. Everything else follows from his words or from what the forest already has.

## In one breath

She crosses the village's bridge on the morning she goes looking for the egg. The forest is asleep:

- low boughs folded down between the trunks all round the landing glade, like arms crossed;
- ferns curled up tight;
- three bellflowers hanging shut on the boughs over the trail;
- a morning mist lying in the wood behind.

In the fairy ring by the shore sits the harpist, the gnome with the golden harp. He plays the wood awake every morning,
but last night's wind plucked three strings off his harp. His tune has holes in it, so the wood sleeps on.

She finds the three strings hidden round the glade and brings them back to him. He plays "Vader Jacob" (Frère Jacques).
At "alle klokken luiden" she rings the three bells herself: bim, bam, bom. The boughs lift, the ferns unroll, the mist
rises, and a line of bluebells opens up the trail to the old beech, ringing one after another.

## Where it sits in the story, and in saves

- **In the chain.** It goes between "Morning: looking for the egg" (the village) and the egg's cave: dream → **the
  harpist wakes the forest** → egg cave → the witch → … Nothing else in the story moves.
- **The flag.** `gear.forestAwake`, saved, works like `gear.metWitch`. The forest sleeps only while the flag is unset
  *and* the story is at `dream` or `zoek`. So:
  - every save already past the egg (the girls' games) finds the forest awake;
  - a save still looking for the egg finds it asleep and plays this part.
- **`?set=bos` links** find it awake, like everything else there.
- **Story book.** Two new points: "The forest asleep: the harpist" (stage `zoek`, at `bos/start`) and "The forest awake:
  to the cave" (the same, with the flag set).
- **Once per save** (open question 4). A second round in the same save keeps the forest awake. Then the boat at the west
  jetty and flying in never meet a sleeping forest, because both come long after the forest is woken. A new game sleeps
  again.

## The harpist, and why the forest is closed

- **The harpist** is the forest's musician: the bearded gnome in the green hat on his red toadstool, with a tall golden
  harp (`PEOPLE2.harpist`, `drawHarpist` in people2.js). He also plays at the castle's feast, so the figure stays as he
  is. His harp has six strings drawn, two of them red, as on a real harp.
- **He moves into the fairy ring by the bridge** (13.6, 6.3, set coordinates), into the middle of its five singing
  toadstools, a few steps east of where she lands. Today he sits at the far east end of the island, past the oak (26.6,
  5.4), about 20 steps from the bridge. A gnome harpist in a ring of singing toadstools belongs there, and the first
  area needs its character in it (open question 1).
- **Why the wood is closed** (mine): it is asleep, and only music wakes it. Every morning he plays it awake. Last night's
  wind took three strings (gusts already cross the islands), so his song comes out with gaps. Asleep, the wood keeps its
  low boughs folded down between the trunks, its ferns curled into fiddleheads, its bells shut, and a mist among the
  trunks. The girls will not know about the wind and don't need to. What they see is a harp with gaps in it and a gnome
  who looks sad when he plays.

## The way, area by area

### A. The landing glade (closed)

**The space.** The open lawn where the bridge lands: the two leaf piles, a few loose pines, the fairy ring in the east and
a thicket by the shore in the west. It is about 16 steps wide (x 0.5 to 16.5) and 6 to 8 deep (z 4 to 12.5).

**What closes it.** A ring of sleeping edge runs from shore to shore along trunks that already stand there:

- pines at (0.45, 11.4), (0.9, 9.4), (0.8, 8.2), (1.0, 6.7), (2.7, 6.5) and (4.6, 6.7);
- then the gate;
- then pines at (8.4, 5.4), (9.9, 5.3), (11.5, 3.8), (13.3, 3.9), (14.7, 4.0), (16.0, 4.1), (16.4, 5.6) and (16.0, 7.1),
  and down to the shore.

Between each pair of trunks a bough hangs down, and curled ferns fill the gaps under it. The wall is solid where it looks
solid.

**The gate** is where the main trail leaves the glade (6.2, 5.6), between the pines at (4.6, 6.7) and (8.4, 5.4). Two
boughs cross over the trail. Three bellflowers hang shut from where they cross, low enough for her to reach.

**Behind the wall** (mine): a band of morning mist stands among the trunks from x 0 to 17, z 1.5 to 4.5. It is a few
pale, see-through cards (`fx = true`), tall enough to veil the old beech. Measured from where she lands today, the beech's
ring is in the picture (top left), so without the mist the next area shows in the first shot.

**First shot** (a still camera, below):

- the bridge, both leaf piles, the sleeping edge and the gate with its shut bells;
- the fairy ring at the right edge, the harpist small in it;
- a soft broken tune from him: three notes, then a dull pluck where a string is missing, then a pause, then again;
- the beech hidden in the mist.

Nothing in the picture says where the egg is. The sound and the glimpse of the gnome pull her east.

**Playground** (needs no reason, leads nowhere):

- The leaf piles (they stay, Oscar: "just walking through the leaves to make them go up in the forest is something thats
  nice. my girls like that").
- The pines shake at a tap, as now.
- The sleeping things answer touch too (mine):
  - a tap on a sleeping toadstool in the ring: it wobbles, and a slow low hum like a snore comes out;
  - a tap on a bough: it stirs, creaks, and sinks back;
  - a tap on a shut bell: it nods with a muffled *tok* (shut bells don't ring).
- After the waking, the ring's toadstools sing and echo her rhythm (`woodland.js`, as today).

**The thread, step 1: his problem, shown without words.** Coming within about 2.5 steps of him, or tapping him, starts a
short film of about 12 s:

1. Film bars come in. The camera glides from the glade's shot to close on the ring. He looks up at her and nods.
2. He plays three notes. At the gap his finger plucks air: a dull *tunk*. He stops, looks at the harp and scratches his
   beard.
3. He turns to look at the gate. A thought bubble rises from his head: his harp with all six strings, notes flying out,
   and the gate's boughs lifting.
4. The bubble pops. He holds the harp out to her, gaps facing her, with a sad face.
5. Out in the glade, one hiding place glints and gives a soft *ting*: the one in the west leaf pile, in the picture
   (mine: the first find teaches what a hidden string looks like). The camera glides back to the glade's shot and the
   bars go.

Before this film no string can be found: the hiding places are empty. This follows the witch's rule (Oscar: "the things
to find for the witch should not be findable before we have encountered the witch").

**The thread, step 2: the search.** Three strings: a red one, a blue one and a golden one, each a little curl of paper
string. They lie in three of five hiding places, all inside the glade:

| | Where (set) | How it hides | How she gets it (one tap or one walk) |
|---|---|---|---|
| 1 | the west leaf pile (6.7, 8.7) | **inside**: a glint between the leaves now and then | walk through the pile or tap it: the leaves fly and the string twirls down onto the grass |
| 2 | a pine on the glade's west side (3.7, 8.2), loose (it shakes today) | **up high**: caught on a bough, glinting | tap the pine: it shakes and the string flutters down |
| 3 | the thicket by the shore, west of the bridge (1.5, 10.2) | **round a corner**: just outside the glade's shot (measured: at the screen's left edge from where she lands, and out of the picture from the middle of the glade) | walk in there: the camera glides to the corner's own shot, and the string is caught on a fallen twig by the water |
| 4 | under a sleeping toadstool in the ring, the purple one (14.6, 6.9) | **under**: it sits on it | tap the toadstool: it hops in its sleep, and the string is underneath |
| 5 | in the curled ferns of the wall between the pines at (8.4, 5.4) and (9.9, 5.3), at (9.1, 5.5) | **inside**: one fern is curled round it | tap the fern: it half unrolls, sleepily, and lets go |

- **Which three.** The first game uses 1, 2 and 3: one inside, one up high, one round a corner. A new game picks three of
  the five (mine; open question 5).
- **Giving itself away.** Each hidden string gives itself away to a child who looks, the way the owl peeks:
  - a small glint every 5 to 7 s, while its spot is in the picture, with a very soft high *ting*;
  - after about 25 s without a find (mine), the harpist plucks one of his strings and the nearest hidden string answers
    with the same note and a bigger glint;
  - after about 50 s, two or three notes drift from the harp towards it, like the owl's hint stars.
- **Wrong guesses** still answer: every pile flies, every pine shakes, every toadstool hums.

**The thread, step 3: bringing a string.**

- A tap on a found string: she walks over, picks it up with a hop, and holds it as she holds a flower (`HOLDS`, a new
  kind `snaar`).
- Walking up to the harpist with it, or tapping him, is a visible moment of about 6 to 8 s that holds her while it plays.
  Moving cuts the song short, but the string stays on:
  1. he reaches for it and ties it on, and the gap on his card fills;
  2. he plucks it: its own note and a few paper notes;
  3. he plays as much of the song as he now can, and the wood stirs and falls asleep again.
- **What the wood does after each string** (mine). It shows that the music is what wakes the wood, before it happens:
  - **first string**, "Vader Jacob, vader Jacob": the ring's toadstools each open one eye on a beat, yawn, and close
    again;
  - **second string**, "… slaapt gij nog? slaapt gij nog?": the gate's boughs stretch up a little with a creak and sag
    back, and its bells swing once, muffled;
  - **third string**: the waking.

### B. The waking (a film, about 35 to 40 s with her taps)

| Beat | Music | What happens | Camera | Who stands where |
|---|---|---|---|---|
| W0, 0 to 3 s | a glissando up all six strings | the strung harp sparkles; film bars come in; her sister comes running over the bridge to listen (mine) | glides out from close on the ring to a wide still shot: the ring on the right, the gate on the left (framed round (9.5, 7)) | she stands before him (13.6, 7.7); the sister beside her (12.6, 7.9), running in from the bridge |
| W1, 3 to 11 s | "Vader Jacob, vader Jacob" | the five ring toadstools open their eyes, one per beat, and sway; the second time they sing along, a fifth higher (their existing chorus) | still | the same |
| W2, 11 to 17 s | "slaapt gij nog? slaapt gij nog?" | paper notes drift from the harp west over the glade to the gate; the boughs stir, the ferns' curls loosen, the mist breathes | still | the same |
| W3, 17 s on | "alle klokken luiden" ×2 | the three bells on the gate open, swing in time and wait. The harp keeps the line going softly until she taps. After about 6 s, like the sun at the nest, the bells swing wider and the next one sparkles | still (the bells are on screen, she is on screen at the right) | the same; only the bells take taps |
| W4, her three taps | bim, bam, bom (C4, G3, C4: each tap rings the next note whichever bell she taps, so no tap is wrong) | **bim**: the gate's boughs lift halfway, and along the whole edge the boughs lift a notch in a wave out from the gate. **bam**: the curled ferns along the edge unroll in a wave, and the boughs go all the way up. **bom**: the mist rises off the ground and thins away, sun falls through onto the beech's ring, and the bluebells beside the trail open one after another from the gate to the beech, each ringing a soft note of the tune | still until bom; on bom a slow glide in over the gate and up the trail behind the opening bluebells | the same |
| W5, about 8 s | the harpist plays the last "bim bam bom" with all the bells | a little flock of birds lifts from the treetops and settles again; the camera holds 2 s on the old beech in the sun, then glides back down the trail to her | glide out and back, no cut | the sister hugs her and runs home (`sister.js`) |

- **No cut anywhere.** Everything that moves walks, lifts or fades in plain view.
- **The boughs.** Once all the way up, a lifted bough lies along its pine's crown. It can be taken off the stage only
  where it already lies wholly inside the crown as the camera sees it. Nothing that she can see goes away.
- **The mist** fades out and is gone.

### C. The trail through the woken wood to the beech

- **What she walks.** The main trail from the gate (6.2, 5.6) by (4.0, 3.6) to the beech's ring (1.3, 2.8), about 5 to
  6 steps. Six bluebells, open now, stand beside it on alternate sides about a step apart.
- **What answers her** (mine):
  - each bluebell rings softly when she passes, so the trail answers her steps;
  - the bells on the gate ring when she walks under them.
- **Camera.** The island's own follow camera (`bos`) as she leaves the glade, then the crossing's (`kruispunt`) at the
  beech. From there the signpost points to the cave as today.
- **The rest of the forest.** It opens all at once with the gate, since the boughs lift all round, and stays as it is
  (open question 8).

### Afterwards (every later visit)

- The forest is awake and the gate's boughs are up.
- The harpist sits in his ring. A tap and he plays, now "Vader Jacob", and the forest's animals come and sit round the
  ring's rim (`musician`'s `guests`, as today at his old glade).
- The toadstools sing and echo her.
- At night the bluebells along the trail glow faintly (mine): by night it is a path of lights. The waking itself also
  works at night, if she arrives then. The glints show better in the dark, and the bluebells glow as they open.

## Layout (set coordinates; world = set + (2.04, -34.25); checked against `tmp-shots/map-bos.json`)

| What | Where | Clear of |
|---|---|---|
| The harpist on his toadstool | (13.6, 6.4), in the ring's middle | nearest trunk 1.9; the ring's back toadstools 0.8 behind him (a deeper layer, not the same depth) |
| She, listening to him | (13.6, 7.7) | nearest trunk 1.95 |
| Her sister (the waking) | (12.6, 7.9) | nearest trunk 0.95 |
| The gate and its three bells | (6.2, 5.6), on the main trail, the bells hanging over it | trunks either side 1.5 and 2.0 from its middle; no trunk between it and the camera |
| Hiding places 1 to 5 | in the table above | each at least 0.7 from a trunk edge except the pine itself (2); 3 and 5 checked for trunks in front of them as the camera looks |
| Glade shot (new, still) | zone x 3.0 to 12.0, z 5.6 to 12.5; the camera south over the bridge, framed as the shot from where she lands today | |
| The corner's shot (new, still) | zone x 0.4 to 3.0, z 7.0 to 12.4; low, looking north-north-west into the thicket | |
| The ring's shot | `elfenkring` as it is: zone x 11.6 to 15.6, z 4.8 to 8.3 | |
| The guests round the ring | the `musician` rim (13.6, 6.3), half sizes 2.5 × 1.8, outside the toadstools | nearest seat to a trunk about 0.65 |

- **Measured from where she lands** (`__p.screenOf`, 750 × 313):
  - in the picture: the harpist (x 630 of 750), the gate (286), both piles, the high pine, the ring's toadstools, and
    the beech's ring (92, 78), which is why the mist is needed;
  - at the edge: the corner (x 2).
- **Measured from the middle of the glade**: the corner is out of the picture (x −120), as is everything east of the
  ring.

## Cameras, in short

Three still shots in the glade, so walking about in it does not keep moving the camera:

- the glade;
- the ring (exists);
- the corner by the shore.

They glide into one another when she crosses from one zone to the next. The two films glide and never cut. Past the gate,
the island's follow camera takes over, then the crossing's. This follows Oscar on the candy island: "we now sort of
continously walk with camera changing position. its not a nice feel".

## Checked against the island-design skill

- **Is the whole area, or its goal, in its first shot?** The glade, yes: it is small. The goal, no: the wood behind the
  gate and the beech are hidden by the mist and the boughs.
- **Could a three-year-old get through by tapping whatever is on screen, in order?**
  - They will find string 1 by kicking leaves, which is play they already love.
  - String 2 needs noticing a glint up in a pine.
  - String 3 needs walking out of the picture to the corner.
  - Five places hold three strings, so tapping everything in sight finds some but not all. The hints come only after a
    while.
- **Open play and a thread in every area?**
  - Glade: piles, pines and the sleepy things; the thread is the strings.
  - Trail: the ringing bluebells; the thread is the beech's signpost to the cave.
- **Seen from above, one island?** Nothing new crosses the island. The wall follows trunks that stand there today, and
  the gate sits on the trail that is there today.
- **Only moving the same things round?** No. The harpist moves, but the wood gets a state it never had (asleep and
  awake), and three things she does open it.

## What reuses what is there, and what is new

**Reused:**

- **The harpist:** `musician()` in folk.js: his frames, the floating notes, the guests round the rim, his reward.
  `PEOPLE2.harpist`, `drawHarpist`.
- **The music:** `sfx.song` and `SONGS.jacques` (already there: its "C4 G3 C4" is the bim bam bom); `PLAY.harp`;
  `sfx.note` for each bell and bluebell.
- **The singing toadstools:** the five in the fairy ring and their `echo` (woodland.js).
- **The pines:** their shake at a tap (woodland.js), for hiding place 2.
- **The leaf piles:** `leafPiles` and their `burst`, for hiding place 1.
- **Thought bubbles:** bubble.js, for his problem.
- **Film bars and taps that work inside a film:** the nest film (hatch.js `watch` with `lets`), for the bells.
- **Hints:** the owl's peek timers and hint stars (owlseek.js), as a pattern for the glints and the drifting notes.
- **Holding:** `HOLDS` (cardfield.js), giving to someone (gifts.js `onGift`, likes.js).
- **Her sister:** `come`, `home` (sister.js).
- **The rest:** the shots and zones in set-bos.js, story points (`STORY_POINTS`), the continuity watchdog.

**New:**

- **One module, `game/boswake.js`:**
  - the sleeping edge: the boughs, the curled fern clumps (frames from curled to open, drawn like `FERNCARD`) and the
    solid along them;
  - the gate with its three bells;
  - the mist cards;
  - the six trail bluebells (shut, open, glowing);
  - the three strings and their glints;
  - the hiding places and what each does at a tap;
  - the two films;
  - the flag.
- **His harp missing 0 to 3 strings:** one drawing function with a `missing` count, giving four versions of his card.
- **The toadstools asleep:** eyes shut, one eye open.
- **set-bos.js:**
  - he moves into the ring;
  - two new still shots;
  - the `harp` place moves to (13.6, 7.7);
  - two story points.
- **A test, `tests/t-paper-boswake.mjs`.** It plays the whole part on a new game at 750 × 313 with real taps where
  things show on the screen:
  1. she cannot walk past the edge;
  2. the problem film;
  3. each string found and given;
  4. the waking with three bell taps;
  5. she walks through the gate to the beech.

  It takes a shot at each beat and must print no CONTINUITY lines.

## Traps for whoever builds it

- **A new clearing, or a new trail or lawn laid with `lay()`, re-rolls every pine on the island.** `treeOk` reads
  `CLEARINGS`, `laid` and `KEEP`, and a pine that passes takes an extra `rng` draw. So:
  - keep the old harp glade's `CLEARINGS` and `KEEP` entries exactly as they are;
  - leave any pine out *after* the dice are thrown, as `owlClear` does.
- **`deepWood` is one draw for about 100 pines and cannot move one tree.** The boughs are cards of their own, hung at the
  trunks, never part of a pine. Check which wall trunks are loose and which are deep; it does not matter for the boughs,
  but it does for hiding place 2, which must be a loose pine.
- **This is the heaviest set for the phone.** About 15 boughs, 12 fern clumps, 6 mist cards, 3 bells, 6 bluebells and 3
  strings, roughly 45 cards. Static ones go in a `cardField`. Once awake, the mist is gone, so the awake forest costs
  about what it does now. Compare `__p.stats()` draw calls at `start` before and after; aim for no more than about 15
  more while asleep.
- **Keep clear of the owl.** Her hiding places (`OWL_HIDES`) and her nest are all north and west of the beech; nothing
  here comes near them.
- **The tests that start in the forest at stage `zoek`** (the egg's way, `t-paper-play` `ONLY=egg`, `t-paper-cross`)
  must set the flag, or they meet a closed forest.
- **Sound.** The bells and bluebells play through the soft harp and music-box voices, low (C4, G3), never a bright chime
  (Oscar: "the chimes make my brain think I need to pay attention to something").

## Open questions for Oscar (each with my recommendation)

1. **Move the harpist from his glade by the east shore into the fairy ring by the bridge?** *Yes.* The forest's first
   area needs its character in it, and a gnome harpist in a ring of singing toadstools fits there. His old glade stays a
   quiet sunny lawn with its coin for now: removing it would re-roll every pine on the island. Later it could get
   something of its own.
2. **The waking song: "Vader Jacob" (Frère Jacques) instead of his "Twinkle twinkle"?** *Yes, Vader Jacob.* It is a song
   about waking a sleeper with morning bells, the girls know it, and its "bim bam bom" is the part she plays herself.
   Twinkle stays the hatching's music-box tune, so each moment keeps a tune of its own.
3. **Does she ring the three bells herself during the waking, or does the music do it alone?** *She rings them.* It is
   the same idea as tapping the sun to bed in the nest film, which he asked for ("the player should manually press the
   sun a few times").
4. **Asleep once per save, or again at every new story round?** *Once per save; a new game sleeps again.* Searching the
   same strings every round is a chore. It also keeps the boat and flying away from a sleeping forest. Each round
   starting clean, like the pumpkin and the sun, is the alternative; then the strings should lie in new places each
   round.
5. **Strings in the same three places every new game, or three of the five at random?** *The first game fixed (the leaf
   pile, the high pine, the corner); later new games pick three of five.*
6. **The mist behind the wall?** *Yes.* Without it the old beech is in the first shot (measured), and its lifting is
   most of the "wow" of the reveal.
7. **Still cameras in the glade instead of one that follows her?** *Yes, three still shots that glide into one another*,
   after "continously walk with camera changing position. its not a nice feel".
8. **Should the rest of the forest also open area by area (the beech's five trails, each a closed part)?** *Not now.*
   Build the gate, play it, then decide. The crossing with its signpost already sends her to the cave, the witch only
   appears with the egg, and the owl only matters by night.
9. **Her sister running in for the waking (mine)?** *Yes, a short one.* He asked for more moments with both girls, and
   she runs home afterwards as she does elsewhere.
