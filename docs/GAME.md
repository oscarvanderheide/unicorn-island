# Unicorn Island: the whole game

The game in one breath: two sisters dream of an egg, find it in a cave in the forest, and carry it up a mountain, where a baby unicorn
hatches. She misses her mama. Over the beach, the sea and the fair the girls bring back the star that is missing from
mama's picture in the sky, earn the baby her wings, and fly to the castle, where mama comes down, everybody dances, and they are
flown home to bed. Then the dream begins again, with another egg.

This page holds what counts everywhere. What counts in one place is on that island's page.

## Who it is for

Two sisters, 4 and 7. Neither can be left out: **both need to get something out of every place.** The four-year-old taps, and
something lovely happens at once. The seven-year-old finds out how it works, what it is for, and what is hidden. Neither
reads the game: there are no words, letters or numbers to understand.

It is two things at once, and every area needs both:

- **An adventure** with a thread to follow: puzzles, gates, things to find. See the skills `story-beats`, `puzzle-design` and
  `adventure-progression`.
- **A playground**, where curiosity is rewarded with something funny or pretty, for no reason at all. See `open-ended-play`.

## The islands, each with its own feeling

| Island | In a few words | Page |
| --- | --- | --- |
| Village (start) | joyful, no pressure, everything answers | [dorp.md](islands/dorp.md) |
| Forest | lost without it being scary; the signpost guides you; by night with a lantern, magical | [bos.md](islands/bos.md) |
| Meadow | small and lost in the corn, a friendly farm, then an adventurous climb until you see it all | [wei.md](islands/wei.md) |
| Beach | over the dune: the ocean, a deep breath. Then fun, and swimming | [strand.md](islands/strand.md) |
| The fair | white, silent and a little lonely, then the most cheerful evening of the game | [regenboog.md](islands/regenboog.md) |
| Castle | the big puzzle adventure, and at its end the reward | [kasteel.md](islands/kasteel.md) |
| Snow, and small islands out at sea | bonuses for whoever can fly | [the list](islands/README.md) |

The feeling comes first. Something may be lovely and still not belong: it has to make its island more like itself.

## The story, island by island

The beats with their thought bubbles are on each island's page. Together:

1. **Village:** the dream; the fortune teller shows the cave; the drawbridge goes down.
2. **Forest:** wake the forest for the harpist; the cave; the egg; the witch asks for three things.
3. **Village:** the potion shrinks the giant pumpkin on the bridge.
4. **Meadow:** corn, farm, gorge; a storm at the mountain and a night in the shed; the climb; the hatching; mama in the stars, one star missing; a light to the lighthouse.
5. **Beach:** the ocean; the star seen from the lighthouse; the snorkel, the oar, the boat, the seven rings.
6. **The fair:** thrown up by the eruption, she is alone; a white, frozen fair; her own wrapping paper; the surprise, her sister and the unicorn back; the ride up to the star; by boat to the castle, a cliff, and the idea to fly; the parrot's feather.
7. **Forest and beach:** the witch's first try; the gull's feather; the owl's feather, by night; the wings; the first flight.
8. **Castle:** the gardens, the halls, the tower, the star back in its place, mama, the feast, home to bed.

The game's own story book (`STORY_POINTS` in `game/paper.js`, open it with `?dev`) is the exact order and jumps to any part.

## What always holds

| | |
| --- | --- |
| No losing | No fail states, timers, scores, completion counters or collection books. Coins are the one thing counted. No sword; nothing is cut or hit |
| A wrong try | is answered kindly or funnily, and teaches something. Never a "no" |
| She starts it | Things wait until she touches them. Films start when she chooses, and take their time |
| Nobody is pushed | No animal or person steps aside because she comes near. She walks round them |
| Camera | One settled picture per area that glides into the next. No zoom or change of blur for a joke or a toy. Turns and close-ups are for the story and for moments that are earned |
| Calm | Few things, each richer. One thing to look at in each picture, never a busy cartoon. Sound is soft and continuous; waves are heard only by the water |
| Paper | Everything is a handmade paper diorama, flat by default (skill `characters-and-objects`) |
| Each island its own | plants, props, companion, jokes. Nothing is copied from one island to another, except what is a running joke (the birdwatcher) |
| One world | From the air it is one place: shores, walls and paths run on. Real bridges, nothing happens on them unless the story puts it there |
| Room | Things stand far apart (`SPREAD` 1.7 in `game/lands.js`); a new thing never costs the open ground its place needs |
| Evening | Lanterns come on by themselves; she can light and put out each one |

Ideas come from Zelda: Link's Awakening (exploring), Lumino City and Paper Mario (style), Pok Pok (open-ended play) and Final
Fantasy 7 (cameras that make things feel big or small).

## Where everything is written down

| Page | What is in it |
| --- | --- |
| `docs/islands/<island>.md` | that island: its feeling, its story, what there is to play, what stands where now |
| `docs/islands/README.md` | the list of islands, how one is laid out, the map tool |
| `docs/islands/*-plan.md` | how a part was designed and built, in detail. Read the one the island's page names for the part you change |
| `docs/characters.md` | everybody who lives here and what they do when touched. Update the row of whoever you change |
| `docs/STYLE.md` | how a figure is drawn |
| `docs/plan/look.md` | each island's own plants and props, how things are planted, what is flat and what is folded |
| `docs/plan/play.md` | what is played on every island: gifts, clothes, rain, hide and seek, the birdwatcher, the photo camera |
| `docs/plan/story.md` | every story decision and film in the order they were made. Long: look up the film you change |
| `docs/plan/sound.md` | the plan for music and sounds: how they should feel, the music of every island; the list of all effects is in `sound-list.md` |
| `docs/plan/build.md` | how the code is built and what a frame costs |
| `.claude/skills/testing/` | how much to test a change, and with what |
| `docs/history/` | how it was before, back to the pixel game this one grew out of. Nothing in it is a task |

When notes disagree: what the owner says now, then the island's page, then the newer dated section.
