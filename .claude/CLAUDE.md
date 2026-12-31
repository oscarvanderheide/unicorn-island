# Unicorn Island

A game for two sisters, 4 and 7: a wordless paper world where two sisters find an egg, hatch a baby unicorn and help it fly to its mama. It is an adventure and a playground at once. `docs/GAME.md` says what the game is and what always holds: **read it first**, then the page of the island you work on.

## Before you change something

Load the skill that fits (`.claude/skills/<name>/SKILL.md`). They hold the taste this game is made to, so nobody has to say it again.

| You are going to | Read |
| --- | --- |
| do anything on an island | `docs/islands/<island>.md`: how it should feel, its story, what stands where (`dorp` village, `bos` forest, `wei` meadow, `strand` beach, `regenboog` candy island, `kasteel` castle, `sneeuw` snow) |
| design or rebuild an island or an area | `island-design`, with `placing-things` |
| add or move anything, even one animal or tree | `placing-things` |
| make or change a character, animal, plant or object: its look or what it does when touched | `characters-and-objects`, and `docs/STYLE.md` before drawing |
| make something just to play with | `open-ended-play`; if it has working parts also `physical-toy-design` |
| make or tune a puzzle or a hint | `puzzle-design` |
| change the story, a film or a thought bubble | `story-beats` |
| change gates, routes, landing, quest objects or saves | `adventure-progression` |
| test a change | `testing`: how much, and with what |
| test thoroughly, when asked | `paper-look` for how it looks, `independent-playtesting` for how it plays |

- The owner's examples show a principle: extend them with ideas of your own, and say which are yours.
- Never quietly build something simpler than what was agreed. Say what is hard and talk about it first.
- When you change an island, a character or a story beat, update its page in the same commit: as it is now, short. When a correction holds for more than this one spot, put it in the skill it belongs to.

## The repository

- Everything the game loads is in `game/`, plain ES modules without a build step (`docs/plan/build.md`). Notes are in `docs/` and never go online.
- **In every markdown file: rules, not who said them.** Never the owner's name, no quotes of what they said, no "asked on <date>". Write what holds, as a plain sentence, with the reason if it helps.
- Keep names out of the game too: the build refuses a copy with the owner's name left outside a comment.
- Finished work is committed and pushed without asking.

## One worktree per task

Several sessions work at once. Each takes a worktree of its own, so nobody shares an index, a HEAD or a server:

```sh
.claude/tools/task.sh start <short-name>   # new worktree .claude/worktrees/<name>, branch task/<name>, from the latest main
```

Then EnterWorktree with the path it prints (or work there with absolute paths). Tests need no server (see "Checking a change"); run the one it names, in the background, only to open the game yourself. `serve.py` stops by itself after 20 minutes without a request (forgotten servers run the battery down); never use `python3 -m http.server`, which runs forever. `cdp.mjs` closes its headless Chrome and deletes its profile when it ends. Commit your own files by path, as often as you like. To publish:

```sh
.claude/tools/task.sh ship     # rebase on the latest main, check every game file parses, push to main, upload to new.unicorn-island.pages.dev
```

Ship as often as there is something worth showing. When the task is finished, after the last ship: `.claude/tools/task.sh done` removes the worktree and its branch; it refuses while anything is not on main or not committed. `start` also sweeps away finished worktrees that someone forgot (on main, clean, idle 12 hours). `task.sh list` shows them all. Never delete another session's worktree by hand, and don't edit in the main folder itself: `ship` moves it forward.

## Two games: main and kids

- **`main`** is where all work goes. `task.sh ship` uploads it to the test address https://new.unicorn-island.pages.dev/, where it is looked at.
- **`kids`** is what the girls play, at https://unicorn-island.pages.dev/: the game as it was on 2026-12-17. Only when the owner asks: put a fix on `kids` by hand (a worktree on `kids`, `git cherry-pick` or an edit, `git push origin kids`), then `.claude/tools/deploy-site.sh kids`.
- Each address keeps its own saves. When main is good enough for the girls, the owner decides; then `deploy-site.sh` sends main to their address and `kids` is retired.

## Checking a change

**Change it, look once at the phone lying down (750 × 313), put it on the test address, say so.** Nothing else. The owner tests it by playing, and a small bug found that way is fine.

- **One look:** one run with a few pictures of what changed. If the change could lock her in or stop the story, let that same run walk through that spot. Fix what is wrong and ship; a plain fix needs no second look.
- **A run is stopped after two minutes** (`cdp.mjs`). `LONG=1` lifts that, only when the owner asked for a thorough test in so many words; never on your own judgment, and never by splitting a long test into many runs.
- **`task.sh ship` runs no tests** beyond whether the files parse. Don't run the routine checks (`tests/solid.sh`, `tests/feet.sh`) beside it, and don't report them as missing.
- Never upright, never measure for its own sake, never repeat a run that passed.

- **Run a test** from the worktree root: `ONLY=<part> node cdp.mjs tests/<test>.mjs`, in the background, never a second copy of one that is waiting. It goes to the machine roodnoot by itself and falls back to the Mac. Go there only through `cdp.mjs`, no ssh, scp or rsync of your own: it holds patient data. Never copy Claude, keys or logins there.
- **Small pictures.** They come back 600 wide in `tmp-shots/`; `PICS=400` when less will do. Full ones cost the tunnel's monthly limit: fetch only the one you need (`node .claude/tools/roodnoot.mjs full tmp-shots/<picture>.png`).
- **`CONTINUITY` lines** at the end of a run are jumps, overlaps and people inside things: fix each, or mark it as meant.
- **Whatever she holds or pushes has its grip in her hand, never across her face.** Look at it close up in every direction, with both girls, before it ships.
- **What is drawn is solid by itself.** What she walks through gets `userData.walkIn = true`. A creature on a card with `thing: true` needs `critter: true`.
- **Never shove a figure out of somebody's way**: she walks round them.
- **Plan a scene before writing it:** for each beat the shot, who stands where, and how each gets there. Walk or glide; cut only in the dark.
- Tests run at three times the speed. If one fails only then, try `SPEED=1` before blaming the game.
- Servers: only `serve.py`, never `python3 -m http.server` (it runs forever and drains the battery).
- `?dev` on the game's address opens the story book (jump to any part) and a readout. If a message holds a pasted readout, its `?dev&load=...` link opens exactly that game.

## Traps (each has cost a debugging round)

- **A `//` comment patched into the middle of a line swallows the code after it.** Put comments on their own line. A hook checks this and formats the file after every edit of `game/*.js`, so read the file again before the next edit. When a patch "does nothing", look for a swallowed line first.
- `node --check` passes anything here. Use `sh tests/parse.sh`, and trust only a page that loads.
- `__p.toy(name)` overwrites a field named `on` in a toy's state: call it something else.
- While a toy plays (`S.play`) a tap never reaches `S.tap`: the toy reads a short push or `act` itself.
- A test's tap hits whatever card stands in front of the spot (`__p.placeAt` puts the unicorn just north of her). Place her to the side.
- A figure nobody has placed stands at the world's zero, by the village fountain, and a set's `step` may return before its pieces run (an island still under the sea, a story step that moves nobody): place or hide a figure where it is made.
- Never rename the save keys `eh-paper-save-<n>`: the girls' games are in them.
- Git: never reset, amend, `add -A`, bare `stash` or force-push; `.claude/hooks/guard-git.py` blocks them. They have undone other sessions' work.
