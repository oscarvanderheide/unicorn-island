---
name: testing
description: How much to test a change to the game, and with what. Read it before the first test run of a task, and whenever you are about to start another run. Three levels, Look (the default), Path and Thorough. The tools themselves, the watchdog and what they cost are in tools.md next to it.
---

# How much to test

The game is judged by playing it, and most of what is built changes again after that. So the sooner something can be played, the better. A test run costs minutes of
waiting; the first look at a picture finds most of what a test can find, the repeats find little. Tests never show whether something is fun, clear or pretty.

## The three levels

| Level | When | What you do |
| --- | --- | --- |
| **Look** | always, unless one of the next two holds | One run that loads the game and takes a few pictures of what you changed. Look at them, fix what is wrong, ship |
| **Path** | the change could stop the girls from finishing the story, or changes where she can walk: a gate, bridge, door, route, land, quest object, save, or a film that has to end | Look, plus one run of the one test that covers it |
| **Thorough** | only when the owner points at something, or before a version goes to the children's own address | What was asked for: the whole path, wrong orders, reloads, `paper-look`, `independent-playtesting` |

- A change without anything to see or play (notes, a comment) needs no run at all.
- In doubt between Look and Path: can she get stuck because of this? No: Look.
- You think something needs Thorough? Ship it at its own level first, and say in a line what you would test further and why. Don't start it by yourself.
- Checklists in other skills are for thinking the design through, by reading and in your head. They are not a list of runs. Which runs you do is decided here.

## At every level

- **Never repeat a test that passed,** and not to be sure either. Only a change to what that test covers makes it worth running again.
- **After a fix, run only the part that was wrong** (`ONLY=`), once. If the fix is plain from the code, such as a colour or a small shift, no run.
- **Do more in one run:** collect all the changes and all the pictures you want, then start it. Not a run per change.
- **Nobody waits for a test when there is already something to see.** After the Look it goes to the test address with `task.sh ship`; a Path run may go on
  behind it, and what it finds is a second ship. The exception: a change that touches saves or could lock her in waits for its Path run.
- **Runs go in the background.** Work on something else meanwhile.
- **Still failing after two fixes?** Stop running and read the code. If that does not settle it, ship what works and say what does not.
- **A test that fails on unchanged code too** is not yours: name it, leave it.
- **No new test for every change.** Write one only for a path in the story that has none, or for a bug that came back.
- **Say in one line what was not checked,** so that it can be looked at while playing.

## What to look for in the pictures

At 750 × 313, a phone lying down, from the place's ordinary camera:

- things running into each other, or something standing before her;
- the thing itself: big enough to see, not too big beside the girls, whole, on the ground;
- `CONTINUITY` lines at the end of the run are jumps, overlaps and people inside things. Look at each once: fix it, or mark it as meant. That needs no new run when
  the fix is plain.

## Which run

```sh
ONLY=<part> node cdp.mjs tests/<test>.mjs                             # the test of what you changed: its island's page or a grep in tests/ names it
SETS=wei PLACES=a,b node cdp.mjs tests/t-paper-placelook.mjs          # Look: how things stand at these places
ONLY=<story point> node cdp.mjs tests/t-paper-watch.mjs               # Look: a film, played by itself
AT=<place> SET=bos node cdp.mjs tests/t-paper-smoke.mjs               # Look: does it load, half a minute
```

Always from the worktree root, in the background, and only through `cdp.mjs`. `task.sh ship` checks by itself that every file parses and, when `game/` changed, that no
place got out of reach; don't run those two beforehand. Everything else about the tools: [tools.md](tools.md).
