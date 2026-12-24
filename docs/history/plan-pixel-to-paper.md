# The old plan: from the pixel game to the paper world

This was `docs/PLAN.md` until 2026-12-24. What still holds is in [GAME.md](../GAME.md) and the skills; this copy keeps Oscar's words and what was decided when.

The game in one breath: two sisters dream of an egg, find it in a cave in the forest, and with the witch's help carry it to a nest on the meadow's mountain, where it hatches. The little unicorn follows them over the beach, the dive under the pier, the boat and its seven rings, and the candy island that rises from the sea; the gull, the owl and the parrot each give a feather, the witch turns three feathers into wings, and they fly. On the castle island the sisters climb the tower, solve its puzzles and call the stars, mama unicorn comes, a feast unfolds, they fall asleep and fly home, and the dream starts again. (The game's own story book, `STORY_POINTS` in `game/paper.js`, is the exact order.)

This file holds what Oscar decided for the whole game. The rest of his decisions live next to what they are about, so a session reads only what its change touches:

| File | What is in it | Read it when |
|---|---|---|
| `docs/plan/story.md` | The story's thread (the newest: "The lost star", 2026-12-22, at its end), every film and climb, the wings, the castle's ending, pacing, how thinking is shown | you change the story, a film or a character's part in it |
| `docs/plan/play.md` | What is played all over the world: memorable characters, gifts and who likes what, the birdwatcher, rain, hide and seek, the camera | you change one of those |
| `docs/plan/look.md` | Every island its own, how things are planted, card or folded card, figures still to draw | you place, plant or draw anything (with `docs/STYLE.md`) |
| `docs/plan/build.md` | How the code is built and where its seams are, how many islands run at once, what a frame costs, tests | you touch the stage, a seam or performance |
| `docs/islands/<island>.md` | Each island's brief and inventory, and under "From the plan" Oscar's decisions about it | you change anything on that island |
| `docs/characters.md` | Everyone who lives in the game, what each does when touched, who only hops, and the bar for a new interaction. Ideas per island: `docs/characters-plan.md` | you add a person or an animal, or give one something to do |
| `docs/history/first-days.md` | The first days' logs, the pixel game's inventory, the build rounds of 27 and 28 November, the old order of work | a question goes back that far |

When notes disagree, the newer one holds: a dated section over an older dated one, an island brief over its "From the plan" part.

[Castle Island](../islands/kasteel-plan.md) was rebuilt from that brief in the night of 2026-12-21 to 22: mist, landing, gated gardens, tower games. [The build log](../islands/kasteel-build-log.md) says what is real, what was left out and what was checked; the older castle notes describe the island before it.

## Where the work lives

- **The repository `unicorn-island`** (since 2026-12-01; before that, branch `paper` of `eenhoornland`, whose `main` is the pixel game). Two branches since 2026-12-19: `main`, where all work goes (with the new candy island and forest), and `kids`, the game from before that redesign, which the girls play (`.claude/CLAUDE.md`, "Two games").
- **One worktree per task**: `.claude/tools/task.sh start <name>` makes one from the latest main and prints its server and test ports; `task.sh ship` publishes; `task.sh done` removes it. The how-to is `.claude/CLAUDE.md`.
- **`task.sh ship` publishes** `game/` (without notes and comments) as the site's root at the test address https://new.unicorn-island.pages.dev/; the girls' address https://unicorn-island.pages.dev/ has branch `kids` (`.claude/tools/deploy-site.sh kids`) (start in the village: `?set=dorp`; readout: `&fps`; dev mode: `?dev`; figure sheets: `figures.html`, `animals.html`, `people.html`). The workflow retries the deploy step once by itself.
- **Everything the game loads lives under `game/`.** The site is only that folder.

## What Oscar wants (all said on 2026-11-26)

| What | Decision |
|---|---|
| The look | A handmade paper diorama, as on the first test island. He approved the sisters as paper dolls on the figure sheet |
| Sets | Every island is built by hand. **The pixel game's map says roughly where things are, never the shape of anything:** nothing lies on a grid, paths wind, squares are round, side paths are stepping stones |
| Straying | "Overall it's fine to stray from the pixel art game ... this new style is so much nicer and allows much nicer, calmer, yet more interesting interactions and feel of exploration. Be critical whether it would work and creative." The inventory in `docs/history/first-days.md` is a memory aid, not a contract |
| Room | Things stand far apart: `SPREAD` in `game/lands.js` is 1.7 (1.0 and 1.5 felt cramped, 1.8 a little too much). Islands lie well apart too; the bridge between two is long |
| Camera | He loves it: shots that glide into one another, close at a door or a cave, far back on a bridge. Never turned far from north. Cuts only at doors |
| Between islands | One world. A bridge is a real bridge and nothing happens on it. He found a sheet of paper sliding across "really intrusive" |
| A tap | The first island's way is the model for everything that answers a tap: a hop or a wobble in stop-motion steps, a few bits of confetti, one soft sound, always the same. "So much better than what we had in the pixel art version" |
| More to do | "Overall there could be more things to interact with in the world." Each should be a small real action, not a menu |
| Calm | The island has a sound of its own, and it must be **continuous**: one long soft chord that slowly changes, never single notes ("the chimes make my brain think I need to pay attention to something"). Waves are heard only on the sand by the water, and softly. Small touches of sound matter to him |
| Where to look for ideas | **Lumino City and Pok Pok** ("it has nice interactions"): handmade mechanisms to work with your fingers. Cranks, levers, wheels and gears, a lift on a rope, shutters and doors with somebody behind them, bells, switches, a marble run, a seesaw, blocks to stack. Each is one clear cause and effect, with its own sound |
| Nothing by itself | The toy windmills turn only when tapped ("don't auto-blow"). The fountain runs and gusts of wind cross, because he asked for those; when adding a new thing, it waits for her unless he said otherwise |
| Flowers | She picks one at a time and holds the very flower she picked. Gardens are flowers only, laid out as if somebody planted them; no bare brown soil |
| Night | Lanterns come on by themselves; she can also light and put out each one |
| Trees in the way | A tree can fold flat out of the camera's way (`fold: true` on a set), but not in open places: "we don't really get lost behind trees anyways". He sees it for secret areas |
| No sword | "Not sure I like the idea of a sword in this style of game any more." It is out. Nothing is cut or hit |
| People | Not only animals: grown-ups who sit on benches and do funny things |
| The step | A kick scooter instead of the pixel game's bike, later, for getting about faster |
| The pixel game's rules that still hold | No text (the girls cannot read), no fail states, no timers, no counters or collection books (coins only), the world waits for the child, a missing thing hints instead of saying no |
| How to work | Fast: no full test round before a publish, publish small and often, say plainly what was not checked. He reacts to what he sees, so show real things early and label stand-ins |

Claude's picks that he has seen working and not objected to, but never said yes to one by one: every island exists at once with the far ones asleep (see "How it is built" in `docs/plan/build.md`); a second flower picked sends the first off to plant itself (2026-12-21, Oscar: nothing goes into her hair, she has enough to wear); a toy takes her over and the finger then belongs to the toy; her front door is a cut to a room that stands beside the world.

**The three questions, answered by Oscar on 2026-11-27:**

1. What opens the brambles on the bridge to the meadow? **The watering can, for now** ("for now it is").
2. The hookshot and the riding gates. **Try the hookshot** ("we could have the hookshot lol. we could try it it would be funny if it works out"). So: build it as a try, and judge it by playing. Nothing was said about riding; the castle bridge stays plain until he says.
3. Is the adventure still the spine? **Yes.** The world to play in is what the adventure runs through; the thread (dream, egg, warm thing, hatching, fruit, riding, the castle's flowers, the rainbow, home) is to be put back in.
