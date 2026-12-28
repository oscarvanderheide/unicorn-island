---
name: testing
description: How much to test a change to the game, and with what. Read it before the first test run of a task, and whenever you are about to start another run. Two levels, one Look (the default) and Thorough (only when the owner asks). The tools themselves, the watchdog and what they cost are in tools.md next to it.
---

# How much to test

The game is judged by playing it, and most of what is built changes again after that. So the sooner something can be played, the better. A test run costs minutes of
waiting; the first look at a picture finds most of what a test can find, the repeats find little. Tests never show whether something is fun, clear or pretty.

## Two levels

| Level | When | What you do |
| --- | --- | --- |
| **Look** | always | One run, under two minutes, phone lying down: a few pictures of what you changed. If the change could lock her in or stop the story (a gate, bridge, door, route, save, film), the same run walks through that spot. Fix what is wrong, ship, say so |
| **Thorough** | only when the owner asks for it in so many words | What was asked for: the whole path, wrong orders, reloads, `paper-look`, `independent-playtesting`, `tests/solid.sh`, `tests/feet.sh`. With `LONG=1` |

- A change without anything to see or play (notes, a comment) needs no run at all.
- **Two minutes is the limit** and `cdp.mjs` stops the run there. Look at less, not longer; and never cut a long test into many runs to get round it.
- You think something needs Thorough? Ship it, and say in a line what you would test further and why. Don't start it by yourself.
- Checklists in other skills are for thinking the design through, by reading and in your head. They are not a list of runs. Which runs you do is decided here.
- **Do more in one run:** collect all the changes and all the pictures you want, then start it. Not a run per change.
- **A plain fix needs no second look** (a colour, a small shift). Otherwise look once more, only at the part that was wrong.
- **Nobody waits for a test when there is already something to see.** `task.sh ship` waits for none and checks only that the files parse. The routine checks are not run beside it and not reported as missing.
- **Still failing after two fixes?** Stop running and read the code. If that does not settle it, ship what works and say what does not.
- **A test that fails on unchanged code too** is not yours: name it, leave it.
- **No new test for every change,** no measuring to be sure, nothing upright: the game is played lying down.
- **Say in one line what you did not try,** so that it can be looked at while playing.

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

Always from the worktree root, in the background, and only through `cdp.mjs`. Everything else about the tools: [tools.md](tools.md).
