# The beach: one wide lagoon, and the sand above it (a plan, 2026-12-22)

**Not built. Claude's plan, second version, after Oscar's answer to the first.** Mocked up in a throwaway copy; the picture shows
that copy. What is Oscar's and what is Claude's is listed below.

![the plan on the map, with pictures from the mock-up](strand-sand-plan.jpg)

![the crawl, tried out](strand-swim-try.gif)

## Oscar's words (2026-12-22)

- "the wet sand only makes sense when its sort of close to the lagoon. the lagoon i think should be much wider. the swimming should be
  a fun activity now its too constrained."
- "the jetty left of the lagoon could be removed. the jetty where the boat is east of the island could be extended and perhaps branch
  and we can have the seal with the ball there. then the lagoon can cover like (almost?) the entire south coast line."
- "to go from sand into water there's a few layers now but maybe we can have it smootth like the hill in meadow. we also need swimming
  motion in the water"
- "the paths on the island itself also feel too straight, not natural"

## The water

- **One lagoon along the whole south coast**, from the big dune's foot to just below the boat's jetty, about 36 steps wide (19 now). The
  floats go all the way round, from sand to sand. The shore is one gentle bay. A few stones close off each end.
- **One smooth slope** instead of three layers: the sand runs down under the water and she sinks in step by step. It darkens only there,
  at the water's edge. The shells lie along its top.
- **Swimming:** sideways she lies along the water and does the crawl, arms going round, a little splash behind her; towards us and
  away from us she stays upright and her arms go round. Nearly as fast as walking (now much slower). Only in the lagoon: the meadow's
  pool, the mermaid tail at sea and the dive stay as they are.
- **Something to do in each part:** west, the shallow end: the child in her ring, and out from her a **raft** to climb on that tips
  under her weight, to jump off. Middle: the big duck to ride, and the seal pup. East: the diving board, grandpa, the snorkel
  boy, and the dive.

## The jetty in the east

The pier goes. The boat's jetty is six steps longer, with a branch to the north and a platform: **Captain Ko's landing**. Ko keeps it, and
feeds the seal from there (a fish bucket and a coil of rope by the posts). The seal's rock, the ball, the gull's posts and the coin
move there. The gull comes over to the sand only for its bucket game.

## The paths

No straight runs and no square crossing. The long way swings south round the green dune in one lazy bend, passes the bar, and curls
round the lighthouse rock to the jetty. The side ways (green dune, bar, water) leave it at a slant. The way to the water bends
between the sandcastle and the ice cream cart and ends at the slope.

## The sand

**Place and keeper.** A family beach on a warm day. A father and his toddler on the west side, the lifeguard and the swimmers on the
east side, the dancers and the guitarist at the bar, Ko at his landing.

| Group | Anchor, and what is with it | What happens there |
| --- | --- | --- |
| 1. Family camp, at the dune's foot | the red parasol and the bench; new: a striped towel with the **father** dozing on it, one foot bare, a cool box, small shoes | A tap: he wakes, waves, dozes off. After Candy Island the gull has pinched **his three buckets** and a fish from his lunch: the bucket game is beside his towel |
| 2. Digging place, just above the slope | castle, spade and red cross stay; turtle and crab; new: the **toddler** with a bucket at the water's edge | Digging, building. The castle starts with one small tower standing. The toddler claps when it is finished |
| 3. Music at the bar, on a plank floor | the bar and the two dancers; the **guitarist** under the palm to its left | One music instead of two: a tap on her or a dancer starts her song and they dance |
| 4. Swimmers' towels | the green parasol, two towels, flippers and shoes (of the child in the ring and the snorkel boy); the sunbather joins them, away from the diving board's foot | The frisbee, on the open sand beside them |
| 5. Ko's landing | see above | The seal's ball |

**The thread:** the lost sock she can already dig up is the father's. Carried to his towel, it goes on his bare foot, and a little
crab shoots out of it.

**Left open, for:** the frisbee (between the way to the water and the towels); the sandpipers (west shore). The **birdwatcher**
moves from the bench to the dune's foot beside them. The shell heap by the bench goes.

## Claude's own, for Oscar to strike

The raft, Ko as keeper of the landing, the stones at the ends, the father and the toddler, whose sock it is, the plank floor, one shared
song, the sunbather's move. The first version's tide pool and gully are gone: the wet sand is at the lagoon now.

## For whoever builds it

- The mock-up is `strand-sand-mock.patch` (`git apply docs/islands/strand-sand-mock.patch`, on d064e2f). It has every spot. It is a sketch:
  rewrite its code, do not ship it. Set's measure: world = set + (63.65, 33.53).
- The slope is one height grid, drawn and walked on (`fn` on a floor, as the candy island's hills). The stroke is a new pose `swim` in
  `kids.js`, and a lean in `paper.js`.
- Not in the mock-up: the raft, the birdwatcher's move, Ko's things, the first tower, the shared song, the shell heap taken away, and every new figure (on
  the sheet for Oscar first, `docs/STYLE.md`).
- The captain's chart (`beachchart.js`) still has the old pier, seal, lagoon and green parasol to be moved.
- Tests that know these spots: `t-paper-play` (`beach`, `frisbee`, `boat`, `hook`), `-dig`, `-gullgame`, `-dive`, `-board`, `-dune`, `-oarhome`,
  `-oarwater`, `-characters`, `-wear`, `-kinds`.

## Checked, and not

- Checked at 750 × 313: the shore's height at four places and her walk down it (no step bigger than 0.02), both ends of the lagoon, the
  crawl in three directions, the paths, the jetty. No errors, nothing from the continuity watchdog. The map report's new lines were
  boards on boards and path pieces.
- Not checked: getting into the boat and the trip from the longer jetty, the oars, the dive, the diving board, digging, the gull's game,
  what her sister does in the water, the beach at night. No fresh pair of eyes on this version yet.
