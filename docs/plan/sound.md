# Music and sound: the plan

## What is in play

- The village plays The Little Ferry, on trial on the test site; the recording before it is in git. The other six island recordings stay. Beach alternatives are listening tests only. Both flight auditions, Soar and Glide, were rejected. Keep the other music unchanged.
- 108 recordings are in the game: animals, shared actions and materials. Load new island effects on entry and suppress calls after travel. `game/sfx/CREDITS.md` has the complete
  inventory with every prompt. In the [sound list](sound-list.md) a row with ✓ has its recording; the other rows still have to be made.
- Use the shared warm click, pop and squeeze recordings for simple feedback. Match the material when it is visible or held. Wood, glass, brass, paper, stone, cloth, sand and leaves each have a distinct sound. Keep the pitches of musical toys and limit repeated mechanical sounds.
- Continue integrating warm effects on the test site with a separate listening board. Audition music before integration. Keep the kids’ release unchanged until explicitly approved.
- **Still missing altogether:** every new piece of music, people's voices, background sounds (sea, wind, birds, rain), footsteps, single notes for the musicians, and the voice
  of the baby unicorn.
- Four recordings belong to animals that leave with the old Candy Island: `gummy-bear`, `bear`, `bear-cub`, `candy-lamb`. Keep the files until that island is gone from main.
- Piglets, farm chicks, goslings, the donkey, its foal and the kittens still lack dedicated calls. Keep the existing shared cues or silence. The penguin chick has its own sound.
- Leave the two baby unicorn auditions out. The whinny sounds startling and the snorts feel uncanny. Try a tiny warm nuzzle or a sleepy breath in a future audition. Silence is fine.
- For the village cat use a short low greeting. The night owl gives two unmistakable hollow hoots. The gull gives a short, raspy laughing call. Avoid a long mewing cry.

First read [GAME.md](../GAME.md), and the page of an island ([islands/](../islands/)) before making that island's sounds.

## How it should feel

A calm world made by hand. The players are 4 and 7. A child can play for an hour, and a parent in the same room does not mind.

- **Calm, not sleepy.** Music has a pulse you could walk to, a memorable tune and flowing accompaniment. Only the lullaby may make
  somebody sleepy.
- **Real and close by.** Things sound like what they are: wood, paper, cloth, water, straw, breath, small acoustic instruments in a
  small room. Keep the effects natural and rounded. Avoid game beeps, cartoon stings, slot machines and trailer hits.
- **Small.** Paper people make small sounds. A giant's stomp is a big soft thump on a rug, not an explosion.
- **Funny by timing, not by volume.** A dry little "plop" at the right moment is funnier than a loud boing.
- **One focus in the mix.** The instruments play together as one ensemble. The whole score softens when a toy, musician or story sound needs attention.

| Yes | No |
| --- | --- |
| nylon guitar, harp, felt piano, clarinet, flute, viola, marimba, kalimba, accordion, soft hand drum, warm evolving synth harmony | static drones, electronic drums, big orchestra hits, bright plucks |
| a cow at the other side of a field | a cow in your ear |
| a wooden "tok", a paper rustle, a breath out | beeps, zaps, sparkles on everything, coin jingles |
| a warm "hm?" or a short laugh | spoken words, baby talk, screaming, evil laughs |
| a wrong try: a soft funny answer | a buzzer or a sad trombone |

Rules that already hold in this game:

- **No single bright chimes as a signal.** They make you think you must pay attention to something. A reward is a soft, low, wooden or harp
  figure, and it comes seldom.
- **Moving harmony.** A warm ambient synthesiser follows the chords in each island score. It fades with the music and leaves the quiet moments clear.
- **Musicians in the game play a real tune with a melody you remember**, not improvised chords: one everybody knows, or a short piece of their own (the accordion, the harp).
- **No music as the sound of a thing.** Planks, bales, balls and whatever else she pushes or walks over sound like their material, never like notes.
- **Waves are heard only down by the water**, not up on the grass.
- **The game must work with the sound off.** No sound carries something that cannot also be seen.
- **No words anywhere**, in any language, sung or spoken.

## What there is now

- **Seven music tracks** in `game/music/` (free recordings, chosen by ear; the village's was made for the game), one an island, played by `game/music.js`. They set the mood quite
  well, so listen to them first. Each stays until its new one is liked better in a side-by-side comparison.
- **108 recordings**, played by `game/recordings.js`, and in the village also by `game/village-audio.js` (greetings in passing).
- **Some 80 effects made by code** (`const sfx` in `game/paper.js`): short electronic tones and hisses, used where there is no recording yet and as a fallback.
  `peep`, `hop`, `chime` and `boing` still stand for a hundred different things, and that is what sounds fake now.
- **The square’s accordion and the forest harp** each play one recording while the island track is silent. Other musicians and musical toys play note by note (`SONGS`, `PLAY` in `game/paper.js`).
- **Water** is one made-up hiss that grows by the water (`startWash`). There are no birds, wind, crickets or any other background sound but
  a hiss for a gust of wind.
- **A listening page with animals** done by people, toys and paper (`game/animal-sounds.html`), not used in the game.
- The submarine, traffic, rocket and hospital islands have no music of their own: the last island's plays on, softer.

## Producing an audition

Use Sound for new recordings. Give every prompt a self-contained description of the source, timing, distance, musical role and mix.
For a short effect request one clear event at normal recording level near the start, followed by quiet. Shape miniature scale during editing.
Listen to the complete recording. Discard noise-only and clipped takes. A blocked request leaves a gap in the list.
Keep the source WAV, prompt and continuation file together outside the deployed game. Log the chosen prompt in the credits.
Compare at matched loudness with the current game. Check attacks and tails through the actual game decoder and audition loops across three joins.

## The style lines

Use these as direction. Put the defining sound first, especially in very short clips.

**Effects:** `Close, dry, natural foley recording in a small quiet room. Handmade paper-and-wood toy theatre. Rounded attack, warm body, subdued treble,
no reverb tail, no music, no voice, no synthetic or electronic sound, no background noise. One single event, then silence.`

**Animals:** `Natural recording of one real, relaxed animal a few steps away, outdoors on a quiet day. Gentle, short, friendly, never
alarmed. No other animals, no music, no background.`

**People:** `One friendly person, wordless, mouth nearly closed, relaxed and quiet. No words, no language, no acting for the stage.`

**Background sound:** `Very quiet, even, natural outdoor recording. Nothing stands out, nothing repeats noticeably, no music, no people,
no traffic.`

**Music:** `Quiet instrumental for a handmade paper world. Acoustic instruments playing together in the foreground. A quiet, warm synthesiser layer sits
well behind them at a steady level. Sustain shared notes across chord changes and overlap the moving voices smoothly. No swells,
pulsing or fresh attacks at chord changes. Rounded attacks, rich low mids,
soft treble and the gentle warmth of tape.
An instantly singable opening melody over flowing accompaniment, moving bass and gentle harmonic changes. Repeat the hook with a
small variation, explore a contrasting phrase, then return clearly to the opening melody. Warm, unhurried, a little playful. No drum kit, no lo-fi beat, no crackle, no hiss, no static drone, no vocals, no build-up, no big ending.`

A take that breaks a "no" is thrown away, not repaired. Laughter or a voice that sounds even slightly unreal is thrown away too: then
a breath, a hum or nothing is better.

## The music

### Listening test for island music

Start with a short audition. After one listen, can you hum the refrain? Does the accompaniment hold together under the melody
when the music is turned down and someone taps a toy? Compare with the current track at equal loudness before extending it.
Keep the music calm through touch, dynamics and blend. Keep the ensemble playing together when the melody breathes.
Avoid arranging a sequence of solo demonstrations. A child should recognize the refrain when it returns.
Borrow only the softness of lo-fi production. Avoid beat loops, crackle, hiss, wobble and dark muffled mixes.
Give the village and beach a relaxed walking pace. In flight, lift immediately with the melody and a supple pulse.
At every chord change listen for a surge in the pad. Hold shared notes and keep its level even and well below the melody.
Listen at phone volume with effects on, then listen through a quiet stretch for fatigue.

### One tune that belongs to the baby unicorn

A short tune is hidden in several pieces, and heard whole only when it matters: at the first flight, when mama comes, and in bed. A child
of 7 will recognise it; nobody needs to. Proposed, in the game's own notation (`C4:2` is two beats):

```
G4 C5 D5 E5:2 G5 E5 D5:2 C5 A4 C5 G4:3
```

Supply the motif to Sound and verify the result by ear. A requested motif, key or tempo is a target until checked.

### One family of keys

**All music uses only the white notes** (C major, A minor, F, G or D minor without sharps or flats), tuned to A = 440 Hz. The reason:
nearly all musical toys in the game play C, D, E, G and A, and the musicians play in C. So whatever a child taps fits
the music that is playing. Check it with a tuner after making it, and shift the piece if it is off.

### How it plays

- A piece is **2 to 2½ minutes**, without a clear beginning or end. If the tool makes shorter pieces, make two or three parts in the same
  key, tempo and instruments and join them at a bar line.
- **After each round (not when flying) 15 to 30 seconds without music.** The background sound carries on, so it is never dead silent. This is what keeps
  it from getting on your nerves after an hour.
- Tapping, animals and toys are louder than the music. The music steps back (to about a third) for a musician, a musical toy or a story moment,
  and comes back slowly.
- In the evening the same piece sounds a little darker and softer (a filter in the game, no new file) and crickets come in.
- Indoors: the same piece, half as loud, as now.

### The pieces

"First" is made first, "then" after that, "last" when the rest is good. File names are those `game/music.js` uses.

| File | Where | When | Description (after the style line) |
| --- | --- | --- | --- |
| `dorp` | the village, her house, the shop | first | Morning in a small village where everybody knows you. A lilting nylon guitar refrain over rolling fingerpicking and soft plucked double bass, with melodica doubling the tune and shaker keeping a light pulse. C major, around 64 bpm. Cheerful, nothing has to be done today. |
| `bos` | the forest by day, witch, cabin, treehouse | first | Wondering what is behind the next tree. A winding low clarinet tune over flowing nylon guitar, with kalimba woven into the pulse and an occasional wooden knock. D minor on white notes, 72 bpm. Curious and cosy, slightly mysterious, never threatening. |
| `bos-nacht` | the forest by night with the lantern | then | The same wood by night, and it is magical. Soft celesta melody over a flowing low viola line with kalimba woven into the accompaniment. A minor, 60 bpm. Tiptoeing, eyes wide open, safe. |
| `wei` | the meadow: corn and farm | first | Pottering about on a friendly farm in the sun. Two acoustic guitars, a soft fiddle, a little harmonium, foot tapping on a wooden floor. G on white notes, 88 bpm. Loose and good-humoured. |
| `berg` | the gorge and the mountain | then | Climbing, and the world gets bigger. Low flute, warm horn far away, guitar in slow steps, a few strings. C major, 66 bpm. Wide, brave and quiet. Holds the first five notes of the unicorn's tune. |
| `strand` | the beach, the palm island | first | A long day by the sea. A long singing woodwind melody over gently rolling nylon guitar and ukulele, supported by soft marimba and brushed hand drum. F on white notes, around 56 bpm. Lazy and sunny, a little swing. No steel drums, no party. |
| `onthulling` | the new Candy Island: the reveal (provisional) | last | Out of complete silence, lamps come on one by one. One toy piano note, then a second, then plucked strings, clarinet, accordion, hand claps: one instrument more with each step, always the same small rising tune, faster and fuller, up to one glad bright chord, and straight on into the piece below. C major, from 60 to 112 bpm, 25 seconds. Wonder that turns into joy. No drum roll, no cymbal, no film trailer. |
| `regenboog` | its street, barn and garden, from the reveal on | last | A small town in the evening where everybody is glad you have come. Accordion, clarinet, plucked strings, toy piano, brushed hand drum. C major, a light waltz, 112 bpm. Handmade, warm, a little crooked, festive but not loud. Room for the parade and the musical toys over it. |
| `achtbaan` | its roller coaster, up to the star (provisional) | last | Up over a lit town by night, higher and higher. The same tune as the street's on fiddle, low strings and rolling harp, hand drums like wheels over rails. C major, 126 bpm, 25 seconds and it can go round again, then a held soft chord for the star. Magical first, fast second. No siren, no fairground organ, no screaming. |
| `kasteel` | the castle's gardens and rooms | first | Gardens asleep in the mist. Harp, viola, wooden recorder, a hint of an old court dance. A minor moving to C major, 66 bpm. Old, beautiful, a bit solemn, patient. It must leave room to think. |
| `feest` | the feast in the castle's great hall | then | Everybody dances. Fiddle, accordion, clarinet, hand drum, claps. C major, 112 bpm. A village dance, not a ball. Ends clearly after 60 to 75 seconds. |
| `sneeuw` | the snow island, Santa's house | then | Snow has fallen and the whole day is free. Celesta, clarinet, warm low strings, one soft sleigh bell. F on white notes, 70 bpm. Snug. Not an existing Christmas song. |
| `vlucht` | flying on the unicorn, over every island and the sea | on hold: both auditions (Soar, Glide) were rejected; try again as a listening test only | Up in the air you are strong and can do anything you want. An uplifting tune that lifts you from its first bar: driving strummed guitars and rolling harp, warm low strings pushing forward, big soft hand drums like a heartbeat, and the whole unicorn's tune sung out by horn and fiddle together. C major, 108 bpm. Brave, proud and joyful, with wide leaps upward. Powerful through its melody and rhythm, not through volume; no film trailer, no march, no choir. |
| `zee` | rowing, the seven rings | then | A small boat on a big calm sea. Concertina and guitar rocking in 6/8. A minor to C major, 60 dotted beats a minute. Expectant. |
| `onderwater` | diving and the deep sea | then | Floating. Bowed vibraphone, harp harmonics, slow soft marimba. F on white notes, 56 bpm. Weightless, friendly, few notes. |
| `maan` | the rocket and the moon | last | Walking on the moon in slow hops. Musical saw played very gently, celesta, plucked bass. C major, 60 bpm. Quiet, a bit silly, wide. |
| `verkeer` | the traffic town | last | A toy town on wheels. Clarinet, pizzicato, wood block, muted trumpet. G on white notes, 100 bpm. Neat and funny. |
| `wiegelied` | the dream, the sisters in bed, the flight home | first | A lullaby: the whole unicorn's tune. Felt piano and music box, later one cello. C major, 3/4, 63 bpm. Ends clearly after about 60 seconds. |
| `mama` | the top of the tower: mama comes down | then | The whole tune, the big moment of the story. Begins with one harp, viola and cello join, then all strings, warm horn; back to one harp. C major, 63 bpm, about 75 seconds. Moving, not sad, never pompous. |

- **Flying has one piece of its own, the same everywhere.** It does not change with the island below. It takes over as she leaves the ground, and the island's music comes back only
  when she has landed. A flight is often short, so it is strong at once, without an introduction, and the next flight goes on where the last one stopped instead of always
  playing the same first bars. For this piece leave "quiet", "unhurried" and "no build-up" out of the style line. It is the one piece without the pause after each round.
- **The new Candy Island is silent until the reveal.** No music from the moment she lands: in the jungle only `jungle`, in the white street only `white-hush`. One exception: a few
  low harp notes as the leaves part and the doors stand there. The parade plays its own tune from single notes while `regenboog` steps back.
- **The storm on the mountain** has no music either: `wei` or `berg` fades with the first drops. In the shed the first half of `wiegelied`, very soft, under the rain on the roof.
  In the morning `wei` begins from its first bar.
- **The lane of sleeping pines** in the forest wakes to the harpist's own notes. `bos` begins only when the last tree stands.
- **The hospital** gets no piece of its own: the village's, softer. **The submarine's islet**: `zee`.
- **The dune:** on the way up the music fades, and at the first top there is only wind, far waves and a gull. The beach's music begins
  at the second top. This is the most important silence in the game.
- **The hatching:** no island music. Twinkle Twinkle on the music box stays, as now, with a much nicer music box.
- **Silent on purpose**, a second or two: just before the egg cracks, before the eruption, when the wand turns everything dark, as the star comes into her hands, before mama appears.

## The sounds

Keep the texture of the real object or animal. Soften sharp attacks and piercing upper frequencies by ear for each sound.
Compare at matched loudness with the original, alone and over the island music. Use the Warm versions of the foal, grass step, hop and harp reward as references for treble and attack. The difference should be clear on repeated taps
while the material, movement or animal remains easy to recognise.

All effects, animals, people, background sounds and notes are in **[sound-list.md](sound-list.md)**, by island, with a file name, a length and how many
takes. What holds for all:

- **Takes.** What is heard often has 3 to 6 slightly different takes and the game never plays the same one twice in a row. This does more
  against "fake" than anything else. Footsteps, hops, taps and the baby unicorn have the most.
- **How many.** The list holds about 590 sounds, of which 104 have a recording. One take each is enough to begin with. More takes come later, and only for `core`, `people` and
  the footsteps.
- **Short.** Most effects are under a second. An animal: one call, not a concert.
- **Own voices.** Two of the same animal differ (the lamb and the ewe, the five pigeons, the five foals, the donkey and its foal), and an animal keeps its voice
  on every island.
- **Passing calls.** Choose only animals that naturally call out. The village uses dog, cat, pigeon, hen and duck.
  Trigger on walking into range, once per group. Use a four-unit entry radius and five-unit exit radius, 12 seconds between
  greetings across the area and 45 to 90 seconds per species. Soften with distance. Refreshing a frame never triggers a call by itself.
- **Interaction sounds.** Keep movements such as shell taps, rabbit thumps, wings and splashes for the visible action.
  Keep butterflies, snails and caterpillars silent. The tap belongs to the existing joke. A deliberate action interrupts a passing call.
  No greetings during a film, flight, doorway transition or toy. Preserve local story hints such as the lost lamb.
- **Where sound carries.** A simulation can run much farther away than its sounds should travel. Check the active island and distance
  to the actual source for automatic sounds. At the castle the waterfall pans, duck and spring flowers are heard only within seven world units of their own attraction. A still ball makes no impact. A bubble that expires on its own disappears quietly.
  Check a minute standing still, including slow frames. Trace unexpected calls, then test the source up close and again after walking away.
- **Loud things are made small:** cannon, foghorn, thunder of the eruption, giant, rocket. Round and low, no crack, no shock. Nothing may
  frighten a child of 4 with the volume up.

### Warm treatment

Use natural animal performances. Keep a little texture and soften the attack. For the Warm animal board the starting point was
a high shelf around 1.45 kHz at −8 dB, a gentle low-pass around 3.25 kHz and an 18 ms fade into the lead-in.
Adjust by ear for each source. Compare against the original at matched loudness. A small reduction at the very top alone was barely audible.
Preserve clarity and keep the tap responsive. These are effect settings, not a filter for the full soundtrack.

## Notes

Several puzzles depend on pitch and shape. Keep those tunes playable note by note. The village accordion uses a whole recording and changes playback rate when hurried.
Codex makes single notes, and the game plays the tunes with them, as it does now.

- For each instrument in the list: **C and G in every octave it uses**, plus E for the harp and the music box. The game shifts them at most a few steps.
- One note, played softly, let ring until it is gone (bowed and blown instruments: 3 seconds held). No vibrato at the start, no room.
- **Exactly in tune**: measure each one and correct it. A note that is off by more than 5 cents is wrong.
- The tunes stay: A Tip of the Cap (accordion), Behind the Beech (harp), Twinkle Twinkle (music box), Frère Jacques (flute), Old MacDonald (guitar), Ode to Joy
  and the fanfare (trumpet), and the new Candy Island's parade (trumpet, accordion).
- The forest's toadstools and harp and the royal orchestra are puzzles: do not change their pitches or their order.

## Files

| | Music | Background sound | Effects, animals, people, notes |
| --- | --- | --- | --- |
| Folder | `game/music/` | `game/sfx/air/` | `game/sfx/<group>/`; what is there now stays where it is |
| Name | `strand.m4a` | `waves.m4a` | `cow-1.m4a`, `cow-2.m4a` … |
| Kind | AAC in m4a, stereo, 44.1 kHz, about 80 kb/s | the same, stereo, about 64 kb/s | AAC in m4a, mono, 44.1 kHz, about 64 kb/s |
| Loudness | -20 LUFS | -30 LUFS | by the class in the list, below |
| Length | 2 to 2½ min | 30 to 45 s, loops | as in the list |
| Size | under 1.6 MB | under 400 kB | an island's effects together under 1.5 MB |

- **Loudness by class.** *Soft* (footsteps, rustle, taps): peak -18 dBFS. *Normal* (animals, people, toys): -12. *Big* (cannon, giant, eruption): -8.
  Nothing louder.
- **Start and end.** The sound starts within 10 ms of the file's start (else a tap feels late); a fade of at least 30 ms at the end. Check it on the finished m4a, because AAC may add silence in front.
- **Loops:** the game overlaps the end with the beginning by 0.4 s, so the end must sound like the beginning. Listen to the seam three times in a
  row. Nothing in the loop that you recognise when it comes round: no single bird that always calls at second 12.
- **For a phone's speaker:** nothing important below 150 Hz, nothing sharp above 8 kHz. Listen on a phone, with the volume at half.
- **Write down how it was made.** `game/sfx/CREDITS.md` and `game/music/CREDITS.md`: file, date, the full description used. Without it nobody can make a second
  take that fits. Uncompressed originals stay out of git.

## In rounds

Listen after every round. Do not make the next one before that.

1. **Listening references.** Revisit only the sounds that still need a decision.
   - Music: `dorp` and `strand`, two versions each. Also try how long a piece can be and whether a loop works.
   - Baby unicorn voice on hold pending a gentler direction.
   - The four most heard: `step-grass`, `hop`, `tap`, `reward`.
   - The sea: `air/waves`.
   - Natural animal calls with Warm processing, beginning with cow, duck and sheep.
   - The recorded solo on the square, with the island track silent.
   - Flying: leave both music auditions out. Evaluate wing and wind effects independently.
2. **Everywhere:** what has no ✓ in `core`, `people`, `air`, `weather` and `notes`, and the music marked "first". After this the game already sounds different on every
   island. Keep the existing fallback wherever a replacement is still under review.
3. **The village and the forest**, then **the meadow and the beach**: their own animals, people and toys.
4. **The castle, the sea, the snow** and the story moments. In rounds 3 and 4 the rows without ✓.
5. **The small islands**, and the music marked "last".
6. **The new Candy Island**, once it is on main. First what is settled: the jungle, the doors, the white street, the people of the street, the paper cutter and the pogo stick, the boat to the
   cliff. **Last of all the rows and pieces marked (provisional)**: the reveal, the paint, the fireworks, the garden with its rides, the theatre. They are still being changed, so ask before starting on them.

**How to hand in a round:** one standalone local page outside the game, in the manner of `game/animal-sounds.html`: a block per group, a big button per take, its name, a heart to
choose, the old sound beside the new one, and a switch that plays the island's music and background sound under it. A sound that is fine by itself can be far too
much over music. The hearts make a list that can be copied.

## Into the game

Making sounds and building them in are two jobs. Building in comes after each round has been approved. For whoever does it:

- `sfx.<name>()` stays as it is called now; inside, it plays a recording if there is one and the old tone if not. **To add one:** put the file in `game/sfx/`, name it in the right table of
  `game/recordings.js` (`voices`, `actions`, `touches`, or `localCues` with its island in `islandCues`) and write its prompt in `CREDITS.md`.
- The rules for which animal calls when are in [characters.md](../characters.md), "Recorded sounds".
- Next, the places that still use a general sound for something particular get their own (`sfx.peep` for a caterpillar, `sfx.neigh` for the baby, `sfx.boing` for a springboard).
- `step`, `yawn`, `creak`, `clink` and `squeal` are asked for in the game but do not exist; they work as soon as they are added.
- Several takes: `recordings.js` knows one file for each name now. It has to learn to choose among `-1`, `-2` … before a second take is of any use.
- One place where all sound comes together, with four volumes: music, background, effects, notes. Now music and effects each have their own (`AudioContext` in
  `music.js` and in `paper.js`), so one cannot step back for the other.
- Load per island, on arrival, and let go of music that is no longer needed: a piece of 2½ minutes takes about 50 MB of memory once unpacked, and now every island visited stays.
- Sounds in the world get softer with distance and come a little from the left or right.
- At most eight effects at once, and the same one not twice within 80 ms.
- `music.js` has no idea yet of flying (it only follows the island), evening, the mountain, the dune or a film; those need a way to ask.
- Proposed: a button to switch the sound off. There is none now.
