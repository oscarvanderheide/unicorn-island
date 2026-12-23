# Unicorn Island

A game for Oscar's two young daughters, Anna and Fenna, who cannot read: a paper diorama world (in the spirit of Lumino City) where two sisters find an egg, hatch a baby unicorn, and gather feathers so it can fly. No words in the game. Everything the game loads lives in `game/`; `task.sh ship` uploads a copy of that folder without notes or comments to the test address https://new.unicorn-island.pages.dev/ (`.claude/tools/deploy-site.sh`, Cloudflare Pages); the girls play branch `kids` at https://unicorn-island.pages.dev/ (see "Two games" below). Keep names out of the game: the build refuses a copy in which "Oscar" or "vanderheide" is left outside a comment. The notes live in `docs/` and never go online.

Before designing or rearranging an island, an area or a story beat, load the `island-design` skill (`.claude/skills/island-design/SKILL.md`): how Oscar wants a place to unfold, in his words, so he does not have to say it again. **Before adding or moving anything on an island, even one animal, tree, person, prop or toy, load the `placing-things` skill** (`.claude/skills/placing-things/SKILL.md`): what stands next to what, and why; islands turned into a bunch of random things one small addition at a time. Read `docs/PLAN.md` before you change anything: it holds what Oscar decided for the whole game and says which notes in `docs/plan/` and `docs/islands/` to read for what you are changing. Read `docs/STYLE.md` before drawing a figure. Oscar wants finished work committed and pushed without asking.

Until 2026-12-01 this game was branch `paper` of the repository `eenhoornland`, whose `main` is the older pixel-art game ("Eenhoornland 1.x"). Its history came along; that repository now only holds the pixel game, and its old address /eenhoornland/paper/ forwards here.

## What the game is inspired by

Oscar, 2026-12-22:

- **Zelda: Link's Awakening**: exploration and adventure.
- **Lumino City**: style.
- **Paper Mario**: style.
- **Pok Pok**: open-ended play.
- **Final Fantasy 7**: camera work that makes things really feel big or small.

## Designing and checking play

For Castle Island read `docs/islands/kasteel-plan.md` before proposing or changing anything there. It includes the mist and landing rules and takes precedence over older castle layouts and the general single-gate default. It is a plan for future assignments. Work only on the part Oscar requests.

Load the matching skills in `.claude/skills/<name>/SKILL.md` alongside island-design and paper-look.

- **placing-things** for where anything goes: which real place an area is, who keeps it, which group a thing belongs to.
- **puzzle-design** for challenges, difficulty and hints. Give time, then a subtle environmental clue. Never demonstrate even part of the solution.
- **physical-toy-design** for hands-on mechanisms. Prototype complex play before decorating it.
- **adventure-progression** for gates, flight, routes, quest objects and returning to a saved game.
- **independent-playtesting** for a fresh player to try a substantial new game or route without the answer before calling it ready. Keep the plan and solution away from the player.

Do not silently simplify an agreed interaction. Discuss limitations with Oscar before substituting a simpler design.

## One worktree per task

Several sessions work at once. Each takes a worktree of its own, so nobody shares an index, a HEAD or a server:

```sh
.claude/tools/task.sh start <short-name>   # new worktree .claude/worktrees/<name>, branch task/<name>, from the latest main
```

Then EnterWorktree with the path it prints (or work there with absolute paths). Tests need no server (see "Checking a change"); run the one it names, in the background, only to open the game yourself. `serve.py` stops by itself after 20 minutes without a request (Oscar: forgotten servers ate his battery); never use `python3 -m http.server`, which runs forever. `cdp.mjs` closes its headless Chrome and deletes its profile when it ends. Commit your own files by path, as often as you like. To publish:

```sh
.claude/tools/task.sh ship     # rebase on the latest main, check every game file parses, push to main, upload to new.unicorn-island.pages.dev
```

Ship as often as there is something worth showing Oscar. When the task is finished, after the last ship: `.claude/tools/task.sh done` removes the worktree and its branch; it refuses while anything is not on main or not committed. `start` also sweeps away finished worktrees that someone forgot (on main, clean, idle 12 hours). `task.sh list` shows them all. Never delete another session's worktree by hand, and don't edit in the main folder itself: `ship` moves it forward.

## Two games: main (new islands) and kids (what the girls play)

Since 2026-12-19 (Oscar: "i want this new island style on a separate branch s.t. my kids can continue playing the old one"):

- **`main`** carries the redesign of the candy island and the forest (from `bcfdb87`, the candy hill, on). Every task ships there as before, and `task.sh ship` uploads it to the **test address https://new.unicorn-island.pages.dev/**. That is where Oscar looks at new work.
- **`kids`** is the game as it was on 2026-12-17 22:34 (`cd66830`, the meadow's egg hop), before the redesign. It is what the girls play at **https://unicorn-island.pages.dev/**. Nothing ships there by itself: a fix the girls need goes on `kids` by hand (a worktree on `kids`, `git cherry-pick` or an edit, `git push origin kids`), then `.claude/tools/deploy-site.sh kids` puts it online. Only do that when Oscar asks for it.
- The two addresses are different sites to the browser, so each keeps its own saves: playing the test address never touches the girls' games.
- When the new islands are ready, Oscar decides; then `deploy-site.sh` goes back to sending main to the girls' address and `kids` is retired.

## Checking a change

- **Pictures from roodnoot come back small, and the full ones cost Oscar's tunnel** (2026-12-23: the tunnel to roodnoot passes 5 GB a month and no more; a day of tests used it up and took Oscar's own ssh down with it). A test's pictures arrive 600 pixels wide (a watchdog pair: each half that wide), at the names the test gave them; the run's last line says so and what the run cost. `PICS=400` or `PICS=900` (any width) when less will do or more is needed: judge for yourself how much detail a check needs, and take the smallest that shows it. For the one picture you must see closely: `node .claude/tools/roodnoot.mjs full tmp-shots/<picture>.png ...` fetches the full one (kept there a day, about 1 MB each). `PICS=full` brings a whole run back full: only when most of its pictures need it. A run now costs about 30 KB up and 25 KB a picture down; keep it that way (no ssh, scp or rsync to roodnoot of your own for game work). A worktree cut before this change does not go to roodnoot at all until it has main's `.claude/tools/roodnoot.mjs` and `roodnoot-run.py` (rebase on main).
- **Tests run on roodnoot, not on Oscar's Mac** (Oscar, 2026-12-23: they drained his battery and heated the laptop; he said yes to roodnoot as the default for all game tests, so this is a standing exception to "only when I ask" for these runs). Nothing to do for it: `ONLY=... node cdp.mjs tests/<test>.mjs` from the worktree root uploads this worktree's game and tests, runs there on the graphics card, and brings the pictures back to `tmp-shots/` and `tests/tmp/` here. The first line says where it ran. No server and no `SERVE`/`PORT` needed. It goes back to the Mac by itself (and starts the server it needs) when roodnoot is out of reach or busy with Oscar's own work, or when a test uses programs of the Mac (`sips`, `ffmpeg`). Then two games at a time run on the Mac, over all worktrees; the others print that they wait for a turn, so give the command time (run it in the background) and never start a second copy of a waiting test. `ROOD=0` runs on the Mac: only when a test fails there and you suspect the machine; `ROOD=1` never does. Five tests fit side by side; more wait their turn. The world takes about 6 seconds to build there (4 on the Mac), so give a film point at least 15 (`SECS=`). Start tests there only through `cdp.mjs`: it seals each one off from the rest of roodnoot (which holds patient data) and leaves nothing running (`.claude/tools/roodnoot.mjs`, `roodnoot-run.py`). Never copy Claude, keys or logins there.
- Headless Chrome, not the app's browser pane (that one crawls at 1 fps when hidden): `node cdp.mjs <script.mjs>` from the worktree root. A script is `export default async function (t)`; `t.go`, `t.ev`, `t.click`, `t.shot`. Locally the game is at `http://127.0.0.1:<port>/game/`. Screenshots go to `tmp-shots/` and can be Read. A run ends by itself after 15 minutes (`LIMIT=<seconds>` for a longer one) or when the page leaves a call unanswered for a minute (it prints `STUCK ...`); the next run sweeps up any Chrome a killed run left behind.
- **Tests run the game three times as fast** and `t.sleep` is a third as long (`cdp.mjs`), so write pauses in seconds of game time. A test that holds a finger or key down, calls `__p.speed`, reads the clock or measures speed stays at normal speed by itself (the run prints which); `SPEED=1` or `SPEED=3` decides by hand. If a test fails only at 3x, run it at 1 before blaming the game.
- `tests/t-paper-smoke.mjs`: the half-minute look. `tests/t-paper-play.mjs` with `ONLY=<part>`: one toy. `tests/t-paper-placelook.mjs` (`SETS=wei PLACES=a,b`): a shot at every named place, for how things are placed. The window `__p` in the page is the test API (`__p.places(set)`, `__p.placeAt(x, z)`, `__p.story(name)`, `__p.info()`, `__p.stats()`). Known noise: the smoke run reports the Christmas house and the cat's house as unreachable from some islands, and the swing test's fling checks fail now and then; both happen on unchanged code too.
- **No full test rounds before a ship** (Oscar: they cost minutes each). Check what you changed, look at a picture at 750 × 313 (his phone, lying down), ship, and say plainly what was and was not checked.
- Look at every shot for things running into each other from the camera (a prop through a bed, a tree in front of her, a thought bubble's puffs not ending at the thinker's head) before you ship. `/paper-look <island>` gets a second pair of eyes on it.
- **The continuity watchdog** (`game/watch.js`, Oscar 2026-12-04: he was spending his time pointing out camera jumps and things running into each other). On every `?test` page it watches each frame for: a cut in plain view (`S.cut()` with the picture not dark), the camera jumping without a cut or going into the ground, someone moving a long way in one frame (put down instead of walking there), two drawings overlapping at the same depth from the camera, someone standing inside a solid or wall, and her hidden behind something for more than a second. At the end of every `cdp.mjs` run it prints `CONTINUITY` lines, each with a before|after picture in `tmp-shots/watch/` (a red ring marks the spot). **A new or changed scene is not finished while its test prints CONTINUITY lines**: look at each picture, then fix it or make it meant (a dip to dark instead of a cut, or `S.cut('why')` for a cut Oscar asked for; walking instead of setting `x, z`; `f.with = other` on a card that belongs against another one standing still; `of: [name]` on a solid someone may stand in; `fx = true` on steam and smoke). `task.sh ship` repeats what the last watched run here found, and says when the game changed after it. `tests/t-paper-watch.mjs` plays story points by themselves and then walks (`ONLY=witch`, `FROM=0 TO=12`; on the Mac at most two runs side by side, three overload it); `tests/t-paper-watchself.mjs` checks the watchdog itself still catches each kind. A test that moves things by hand calls `__p.watch('excuse', secs)` first (`placeAt` and story points already do).
- **What is drawn is solid** (`game/footing.js`, Oscar 2026-12-23: "fix this once and for all everywhere ... how do we prevent it for future things"): she and the unicorn she rides stop at every drawing that stands between 0.3 and 0.85 above its floor. Nothing to type for a new thing. Meant to be walked through: `userData.walkIn = true` on it or its group. A set seen flat from the side returns `sideOn: true`. `S.solid` and `S.wall` are only for what is not drawn or must be wider than it looks. Not covered: figures' own cards (`S.figure`, `thing`) and instanced meshes, which still need a solid; and who lives here, cars, balls (`S.free`) and whatever a toy or film moves go by the old rule (solids and walls). `sh tests/solid.sh` (about a minute) walks her and the ridden unicorn over every island and room: `into` lines are spots where she stands in something, `FAIL` lines are places or doors no longer in reach, or a set with more `into` spots than were left on 2026-12-23 (`KNOWN` in the test); `figure` lines are big lifeless figure cards she can walk through, to look at by eye. `ONLY=walk node cdp.mjs tests/t-paper-solidplay.mjs` pushes her into things with the keys, on foot and riding. `task.sh ship` runs it when `game/` changed and stops at a FAIL.
- **Animals step aside** (`game/aside.js`, 2026-12-23): nobody walks through an animal and no animal through another; an animal that is free to walk (its card's `does` has 'walk' or 'hop') steps aside, the smaller one first. Everybody else keeps their place, people always (grandma was pushed off her bench once), and she walks round them (`roundThem` in paper.js; pushing on for half a second she gets past). Nothing to type for a new animal; a person whose card has 'walk' in `does` says `person: true`. A creature on a card with `thing: true` needs `critter: true` too; `f.noAside = true` keeps one out of it (a ball); two that belong against each other: `f.with = other`. Only the drawing moves, `f.x`/`f.z` stay the animal's own. `SETS=bos node cdp.mjs tests/t-paper-herd.mjs` walks her at each of them (`OFF=1`: without the rule).
- **Plan a scene before writing it**: for each beat, the shot, who stands where, and how each gets there (walking, gliding, or behind a dip). Lay those spots on the island's map first: a figure's spot must be clear of solids and of other figures' drawings as the camera sees them.
- `tests/t-paper-map.mjs` (`SETS=wei`): an island from straight above with a grid, labels and a report of what runs into each other. Lay an island out on its map, against its brief in `docs/islands/` (start with `docs/islands/README.md`), before placing things on it.
- `?dev` on the game's address (also `?test`) opens the story book (jump to any part of the story) and a readout of where she is. Oscar may paste a readout into his message: its `?dev&load=...` link opens exactly his game.

## Traps (each has cost a debugging round)

- **A `//` comment patched into the middle of a line swallows the code after it.** Put comments on a line of their own. After every edit to a `game/*.js` file, a hook (`.claude/hooks/check-js.sh`) checks that the file parses and that no comment swallowed code, then formats it with prettier (`.prettierrc.json`) when prettier is installed, so read the file again after editing it. Git checks the same two things on every committed `game/*.js` file (`.claude/hooks/pre-commit.sh`), including edits made with sed or scripts. A swallowed line can still parse: when a patch "does nothing", look at what a comment ate first.
- `node --check file.js` passes anything here. Use `sh tests/parse.sh` (feeds each file in as a module), and trust only a page that loads.
- `__p.toy(name)` adds a field `on` to a toy, overwriting a field of that name. Call toy state something else.
- While a toy plays (`S.play`), a tap never reaches `S.tap` handlers: paper.js turns it into a short push or `act`. A toy that should answer a tap reads that push itself.
- A test's tap on a spot hits whatever card stands in front of it (`__p.placeAt` puts the unicorn just north of her). Place her to the side and aim at a part nothing covers.
- Saves live in the browser under `eh-paper-save-<n>` (and `-test` for dev mode). Never rename these keys: the girls' games are in them.
- Git: never reset, amend, `add -A`, bare `stash` or force-push; `.claude/hooks/guard-git.py` blocks them. They have undone other sessions' work.
- If `git push` over ssh fails, `task.sh ship` falls back to HTTPS with the gh login by itself.

## What Oscar wants from the game

The memory notes carry his taste in his own words. In short: a quiet world that answers touch (Pok Pok, LEGO DUPLO), Game Boy Zelda exploring, fewer things each richer, every island its own plants and props, ground cover planted in patches, no completion counters (coins as a number are the one thing counted), small real physics toys, films that take their time. His examples illustrate a principle: extend them with your own ideas and say which are yours.
