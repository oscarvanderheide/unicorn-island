# Unicorn Island

A game for Oscar's two young daughters, Anna and Fenna, who cannot read: a paper diorama world (in the spirit of Lumino City) where two sisters find an egg, hatch a baby unicorn, and gather feathers so it can fly. No words in the game. Everything the game loads lives in `paper/`; a push to `main` publishes that folder at https://oscarvanderheide.github.io/unicorn-island/ (`.github/workflows/pages.yml`).

Read `paper/PLAN.md` before you change anything, and `paper/STYLE.md` before drawing a figure. Oscar wants finished work committed and pushed without asking.

Until 2026-12-01 this game was branch `paper` of the repository `eenhoornland`, whose `main` is the older pixel-art game ("Eenhoornland 1.x"). Its history came along; that repository now only holds the pixel game, and its old address /eenhoornland/paper/ forwards here.

## One worktree per task

Several sessions work at once. Each takes a worktree of its own, so nobody shares an index, a HEAD or a server:

```sh
.claude/tools/task.sh start <short-name>   # new worktree .claude/worktrees/<name>, branch task/<name>, from the latest main
```

Then EnterWorktree with the path it prints (or work there with absolute paths), and run the server it names in the background. `serve.py` stops by itself after 20 minutes without a request (Oscar: forgotten servers ate his battery), so start it again when a test cannot connect; never use `python3 -m http.server`, which runs forever. `cdp.mjs` closes its headless Chrome and deletes its profile when it ends. Commit your own files by path, as often as you like. To publish:

```sh
.claude/tools/task.sh ship     # rebase on the latest main, check every game file parses, push to main (= live in about a minute)
```

Ship as often as there is something worth showing Oscar. When the task is finished, after the last ship: `.claude/tools/task.sh done` removes the worktree and its branch; it refuses while anything is not on main or not committed. `start` also sweeps away finished worktrees that someone forgot (on main, clean, idle 12 hours). `task.sh list` shows them all. Never delete another session's worktree by hand, and don't edit in the main folder itself: `ship` moves it forward.

## In a cloud session (claude.ai/code)

The container runs Linux with no GPU. `cdp.mjs` then uses the Chromium at `/opt/pw-browsers/chromium` with the software renderer (on the Mac it stays Google Chrome on Metal). The game draws correctly, but at about 1 frame a second, so a smoke run takes about 2½ minutes and its `fps > 5` check fails. Pictures are trustworthy; timing, physics and fling checks are not. The cloud environment `unicorn-island` allows `cdn.jsdelivr.net` (three.js); without it the page stays empty. The container is already a clean checkout of its own: skip `task.sh start`, work on the session's branch, and push only to that branch unless Oscar says to put it on main. Oscar's memory notes stay on his Mac and are not here.

## Checking a change

- Headless Chrome, not the app's browser pane (that one crawls at 1 fps when hidden): the server `start` printed, then `SERVE=<port> PORT=<cdp port> node cdp.mjs <script.mjs>` from the worktree root. A script is `export default async function (t)`; `t.go`, `t.ev`, `t.click`, `t.shot`. Locally the game is at `http://127.0.0.1:<port>/paper/`. Screenshots go to `tmp-shots/` and can be Read. A run ends by itself after 15 minutes (`LIMIT=<seconds>` for a longer one) or when the page leaves a call unanswered for a minute (it prints `STUCK ...`); the next run sweeps up any Chrome a killed run left behind.
- `tests/t-paper-smoke.mjs`: the half-minute look. `tests/t-paper-play.mjs` with `ONLY=<part>`: one toy. `tests/t-paper-placelook.mjs` (`SETS=wei PLACES=a,b`): a shot at every named place, for how things are placed. The window `__p` in the page is the test API (`__p.places(set)`, `__p.placeAt(x, z)`, `__p.story(name)`, `__p.info()`, `__p.stats()`). Known noise: the smoke run reports the Christmas house and the cat's house as unreachable from some islands, and the swing test's fling checks fail now and then; both happen on unchanged code too.
- **No full test rounds before a ship** (Oscar: they cost minutes each). Check what you changed, look at a picture at 750 × 313 (his phone, lying down), ship, and say plainly what was and was not checked.
- Look at every shot for things running into each other from the camera (a prop through a bed, a tree in front of her, a thought bubble's puffs not ending at the thinker's head) before you ship. `/paper-look <island>` gets a second pair of eyes on it.
- **The continuity watchdog** (`paper/watch.js`, Oscar 2026-12-04: he was spending his time pointing out camera jumps and things running into each other). On every `?test` page it watches each frame for: a cut in plain view (`S.cut()` with the picture not dark), the camera jumping without a cut or going into the ground, someone moving a long way in one frame (put down instead of walking there), two drawings overlapping at the same depth from the camera, someone standing inside a solid or wall, and her hidden behind something for more than a second. At the end of every `cdp.mjs` run it prints `CONTINUITY` lines, each with a before|after picture in `tmp-shots/watch/` (a red ring marks the spot). **A new or changed scene is not finished while its test prints CONTINUITY lines**: look at each picture, then fix it or make it meant (a dip to dark instead of a cut, or `S.cut('why')` for a cut Oscar asked for; walking instead of setting `x, z`; `f.with = other` on a card that belongs against another one standing still; `of: [name]` on a solid someone may stand in; `fx = true` on steam and smoke). `task.sh ship` repeats what the last watched run here found, and says when the game changed after it. `tests/t-paper-watch.mjs` plays story points by themselves and then walks (`ONLY=witch`, `FROM=0 TO=12`; at most two runs side by side, three overload the Mac); `tests/t-paper-watchself.mjs` checks the watchdog itself still catches each kind. A test that moves things by hand calls `__p.watch('excuse', secs)` first (`placeAt` and story points already do).
- **Plan a scene before writing it**: for each beat, the shot, who stands where, and how each gets there (walking, gliding, or behind a dip). Lay those spots on the island's map first: a figure's spot must be clear of solids and of other figures' drawings as the camera sees them.
- `tests/t-paper-map.mjs` (`SETS=wei`): an island from straight above with a grid, labels and a report of what runs into each other. Lay an island out on its map, against its brief in `paper/islands/` (start with `paper/islands/README.md`), before placing things on it.
- `?dev` on the game's address (also `?test`) opens the story book (jump to any part of the story) and a readout of where she is. Oscar may paste a readout into his message: its `?dev&load=...` link opens exactly his game.

## Traps (each has cost a debugging round)

- **A `//` comment patched into the middle of a line swallows the code after it.** It happened five times while the files were written in long lines; since 2026-12-01 they are formatted by prettier (`.prettierrc.json`, and the edit hook formats every file you edit, so read a file again after editing it). Put comments on a line of their own. A hook checks every edit (`.claude/hooks/check-js.sh`) and git checks every commit (`.claude/hooks/pre-commit.sh`), but a swallowed line can still parse: when a patch "does nothing", look at what a comment ate first.
- `node --check file.js` passes anything here. Use `sh tests/parse.sh` (feeds each file in as a module), and trust only a page that loads.
- `__p.toy(name)` adds a field `on` to a toy, overwriting a field of that name. Call toy state something else.
- While a toy plays (`S.play`), a tap never reaches `S.tap` handlers: paper.js turns it into a short push or `act`. A toy that should answer a tap reads that push itself.
- A test's tap on a spot hits whatever card stands in front of it (`__p.placeAt` puts the unicorn just north of her). Place her to the side and aim at a part nothing covers.
- Saves live in the browser under `eh-paper-save-<n>` (and `-test` for dev mode). Never rename these keys: the girls' games are in them.
- Git: never reset, amend, `add -A`, bare `stash` or force-push; `.claude/hooks/guard-git.py` blocks them. They have undone other sessions' work.
- If `git push` over ssh fails, `task.sh ship` falls back to HTTPS with the gh login by itself.

## What Oscar wants from the game

The memory notes carry his taste in his own words. In short: a quiet world that answers touch (Pok Pok, LEGO DUPLO), Game Boy Zelda exploring, fewer things each richer, every island its own plants and props, ground cover planted in patches, no completion counters (coins as a number are the one thing counted), small real physics toys, films that take their time. His examples illustrate a principle: extend them with your own ideas and say which are yours.
