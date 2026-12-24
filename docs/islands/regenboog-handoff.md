# Handoff: the candy island still feels random (2026-12-17)

For whoever takes this on next. The candy island (set `regenboog`, `game/set-regenboog.js`) has been redone six times and
still doesn't feel right to Oscar. This note says what he wants, what was tried and why it fell short, what must not
break, and how to check your work. Read the goals first. Everything else serves them.

## The goals, in Oscar's words

The game is for his two young daughters, who can't read. They play it on a phone lying down (750 × 313 points). It has no
words anywhere.

1. **Exploring, as a walk with discoveries.** "it really needs to feel like we are exploring the island, so we start at one
   point and must walk a bit and see/discover/explore things and then we go up the next level." And at the start: "a
   coherent island where we explore and then get our curiosity rewarded by finding things with cool interactions rather
   than just randomly clicking shit on our screen filled with many different things, some of which can be interacted
   with, some not."
2. **Going up, a few times.** "i was thinking more of using height. like we start low in some area with some things to do.
   and then we have to go up. and maybe with the camera rotating we see the island from another angle. and then we
   proceed like that a few times."
3. **Not random, not cramped.** "very messy and random. not nice to explore"; "it feels kinda cramped"; and on the latest
   version: "it still feels ... random".
4. **A camera that feels nice.** On the latest version: "we now sort of continously walk with camera changing position.
   its not a nice feel." He did suggest turning the camera ("we could leverage the thing that we do on the cake with the
   camera turning"), so turning is welcome. A camera that never stops moving is not.
5. **Keep every thing, give each one a purpose.** "we can make the levels bigger or add another level to make sure we can
   have place for all things we have on the island. but we must also carefully consider the interactions."
6. **Open-ended play.** "i like open ended play things. just walking through the leaves to make them go up in the forest is
   something thats nice. my girls like that." Nothing should look like it does something when it doesn't: "the sort of
   purple patch on the painters board is weird and misleading since it doesnt do anything" (that patch is gone now).
7. **Both sisters join the maypole.** "we have the may pole thing. would be nice if we could join, there's two ropes left so
   both sisters could join and do a nice dance."
8. **Keep the arrival.** "i kinda liked landing on the rainbow": after the seven rings the island rises out of the sea under
   the boat and throws her onto the rainbow (`voyage.js`, `wonders.js` `rainbow().land()`).

**What done looks like:** Oscar walks it on his phone from the jetty, and it feels like a calm walk where each bit of the
way shows something new worth tapping, then a way up, and so on to the cake. Before you rebuild, he wants a plan with
simple sketches to agree on. He asked for that last time ("lets have a plan with maybe some simple sketches first before
you redo the whole island").

## Read first

- `.claude/CLAUDE.md`: the project's working rules. Use one worktree per task (`task.sh start`, `ship`, `done`), check
  with headless Chrome (`cdp.mjs`), heed the continuity watchdog, and avoid the git traps. Follow it; other sessions
  work in the same repository at the same time.
- `docs/GAME.md`: what Oscar decided for the whole game. `docs/STYLE.md`: before drawing anything.
- `docs/islands/README.md`, then `docs/islands/regenboog.md`: the inventory, the earlier attempts, the diagnosis, and
  the plan for levels and open play.
- The memory notes on his taste are summed up in `.claude/CLAUDE.md` under "What Oscar wants from the game". In short:
  - A quiet world that answers touch, like Pok Pok and LEGO DUPLO, with Game Boy Zelda exploring.
  - Fewer things, each richer.
  - Every island has its own plants and props.
  - Ground cover is planted in patches, not scattered.
  - Every prop needs a reason to stand where it stands.
  - No completion counters.

## What was tried, and why each fell short

| When                | What                                                     | Oscar                                                                                                                     |
| ------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-01          | a candy fair round a rainbow, flat                       | (reworked)                                                                                                                |
| then                | a dense candy wood                                       | "for candy island it should have a different feel" (too like the forest)                                                  |
| 2026-12-02          | terraces, then smooth candy hills and a syrup river      | "it looks messy as fuck ... really too much visually with all the paper layers"                                           |
| 2026-12-02          | a flat, calm candy garden; later three low rises         | "very messy and random. not nice to explore" (2026-12-17)                                                                 |
| 2026-12-17, morning | three stacked levels facing the camera (never shipped)   | from the shore you already see every level, so nothing is left to find                                                    |
| 2026-12-17, now     | a hill walked round, a lap per level, camera turning with her (on `main`, `bcfdb87`) | "it feels kinda cramped", then, a quarter bigger: "it still feels ... random", and the camera that keeps moving is "not a nice feel" |

Pictures of the version on `main` now: `regenboog-hill-map.jpg` (from above, labelled) and `regenboog-hill-shots.jpg`
(one shot per place at 750 × 313). The plan's sketches are `regenboog-levels-sketch.jpg`, `regenboog-levels-side.jpg`
and `regenboog-spiral-sketch.jpg`.

**Why I think the walk-round version fails.** These are my views, not Oscar's; weigh them yourself.

- **The camera.** Its yaw is `atan2` of where she stands round the hill's middle (`step` in `set-regenboog.js`, `S.lens`).
  So every step she takes swings the camera a little, and on a lap that is a long ring, the camera is always moving. The
  cake's stair works because it is one short climb, a moment of its own. Other islands use still shots per area, set in
  `shots` zones, that glide from one to the next; the FF7/9-style cameras in `docs/GAME.md` are an example.
- **Random.** The rings were filled evenly, so things stand where there was room, not where they belong. The walk then
  became "thing, thing, thing" along a ring, with no areas, no landmark to aim for, and no reason why the rabbit is here
  and the xylophone there. Growing the island by a quarter spread things out but did not give them reasons.
- **No goal on the way.** Apart from the cake, nothing pulls her forward. The ways up are small gumdrop stones on a cliff
  with two canes beside them, and they are easy to miss.

## What is on the island and what hangs on it

The full list is in `regenboog.md` ("What is there now"). Its coordinates are for the old layout, so use `PLACES` in
`set-regenboog.js` for the current ones. Story and tests depend on these:

- **The jetty, the parrot on its perch, the drums.** The boat docks here (`boat.js`, `set-strand.js` reads
  `regenboogLand().bridge`). The parrot steals the oar (`parrotoar.js`). Tests: `t-paper-oarwater`, `t-paper-candylead`.
- **The rainbow.** It is the landing after the voyage (`voyage.js` calls `land()`; `S.shared.rainbow`) and a ride
  (`wonders.js`), with the spot `regenboog` in `spots`. Story point: "Candy island, after the blast".
- **The cake** (`macarons.js`, `HILL`). Its stair has its own turning camera. The first time she stands on top, the mama
  film plays (`mamafly.js`): the baby leaps and falls to the lawn at the cake's foot, a second film follows, and after
  that the parrot takes the oar. The slide comes off the cake.
- **The rainbow tree** (the fruit; story point `at: ['regenboog', 'tree']`) and **the drums** (story point
  `at: ['regenboog', 'drums']`).
- **The three game houses** (memory, stamps, xylophone; `games.js`).
- **Who lives there** (`candy.js`, `critters2.js`):
  - the candy floss lady: a tap and she spins one;
  - the alpacas: hop and hum, then trot after her;
  - the monkey on a lollipop: claps, swings, waves;
  - the maypole children: cheer when she's near, jump on a tap;
  - the flamingos in their pond;
  - the rabbit and its holes.
- **Other things:**
  - the gumball machine;
  - the gummy bear with its lemonade and coins;
  - the painter's palette (`paint`, a toy);
  - the mushrooms (the big one is the spot `paddenstoel`);
  - lollipops, candy canes, gumdrops, candy-floss trees, clouds and flower beds. Most of these do nothing yet, which goal
    6 asks to change.
- **Spots written out in the world's measure, outside the set:**
  - `WATCH.regenboog`, the birdwatcher, and `HIDES.regenboog`, the sister's hide-and-seek spots, both in `paper.js`;
  - the candy puddles in `rain.js`.

  These move if the island or its origin moves (`ORIGIN.regenboog` in `lands.js`; world = set + origin).

## What exists that you can reuse

All of this is on `main`:

- **Levels with cliffs:**
  - `H1`, `H2`;
  - the `LAWN` and `GARDEN` polygons, as floors and slabs;
  - `levelAt(x, z)`.
- **Climbing walls** (`climbwall.js`, as on the meadow `set-wei.js`). A tap on a spot on another level makes her walk to
  the nearest wall and climb, level by level. This works through the set's `S.levelWay` hook, which is new in `paper.js`
  `walkThen`, and through `S.groundTap`. All four climbs were tested up and down.
- **A per-set camera wish each frame:** `S.lens({ yaw, rise, span, ... })`. Set shots can also carry `yaw`.
- **The bigger island:** 27 × 19, with the west shore and the jetty where they were. You can grow it more; nothing else
  lies near it at sea.
- **The layout from before today,** flat with low rises: `git show bcfdb87^:game/set-regenboog.js`.

The layout and the camera on `main` are what Oscar rejected. The machinery under them works.

## How to check

- Start a worktree (`.claude/tools/task.sh start <name>`) and run its server, as `.claude/CLAUDE.md` says.
- `SETS=regenboog node cdp.mjs tests/t-paper-map.mjs`: the island from above, with a report of what runs into what.
- `SETS=regenboog node cdp.mjs tests/t-paper-placelook.mjs` (or `/paper-look regenboog`): a shot at every place at 750 × 313. Look at
  each one for crowding, for things in front of her, and for things that seem random.
- `ONLY="seven rings,after the blast,parrot and the drums" node cdp.mjs tests/t-paper-watch.mjs`: the rising, the landing
  and the parrot, with the continuity watchdog. The new scene is not finished while it prints CONTINUITY lines.
- Walk it yourself in a test: start at `start` by the jetty and tap your way round as a child would. If the camera never
  settles, or each view has nothing new, it fails goals 1 and 4, whatever the map shows.
- `sh tests/parse.sh` after every edit. Ship with `.claude/tools/task.sh ship` and tell Oscar plainly what you checked and
  what you didn't.

## Open for you to decide (with Oscar)

- Whether the hill walked round is worth saving with still cameras per area, or whether another shape serves goals 1–3
  better. Examples: a few distinct places strung on a way, each on its own level with a view of its own; or a valley that
  opens up. Sketch it first.
- How the way up is found, so that finding it is part of exploring, not a staircase in plain view.
- What open-ended play each thing gets. `regenboog.md` "Open play" has a list of ideas, such as the sprinkle heap to kick
  through, the clouds, the lollipops, the gumballs over the edge, and the rabbit across levels. They are ideas, not a
  spec.
