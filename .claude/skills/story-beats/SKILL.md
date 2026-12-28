---
name: story-beats
description: Use when changing the story, a film, a thought bubble or a hint about where to go next, or when it is unclear to a child what to do or why. How a wordless game tells the girls enough and not too much. Puzzle solutions and their hints are puzzle-design; gates and routes are adventure-progression.
---

# Telling it without words

The girls cannot read, so they must see **why** they want something, and then **where** to look, and find out **how** by themselves.
Enough guidance not to wander about lost; never so much that they only follow it.

The beats are on each island's page (`docs/islands/<island>.md`, "The story here"), in order in `docs/GAME.md`. Read the beat before and after
yours. Long descriptions of the films: look them up in `docs/plan/story.md`.

## The order of every beat

1. **First the problem is seen,** in the world: a pumpkin on the bridge, a boat without an oar.
2. **Then somebody thinks,** in a thought bubble: what is wrong, or what is wanted.
3. **Only then the answer.** Nobody gets a thing before they know what they want it for.
4. **Something changes in the world**, visibly, and stays changed. That shows where to go now.

One wish carries it all: before the hatching the egg from the dream, after it the baby who wants to go to her mama. If a beat does not serve that
wish or somebody she likes, it is not a beat but a toy, and may be skipped.

## Thought bubbles

- **One picture, one idea.** A thing, or who has the thing with the thing. Big, whole, in the middle of the cloud.
  `thought()` measures the drawing and fits it inside, so nothing is sized by hand. After a new or changed picture, look at the sheet
  (`tests/t-paper-bubbles.mjs`).
- **One bubble at a time**, about four seconds, when everybody stands still. Two things: one after the other.
- **They think only what they can know.** Before they have met the witch they cannot think of the witch. Who does not know it yet gets the
  cloud with "..." and a hand under the chin; then, if there is an answer, the aha.
- **What and where, never how.** Not the solution, not which one of three, not the next move.
- **Show what it is for.** An empty sheet of paper said nothing; a house with flowers did.
- **Prefer it when she asks:** on a tap, or once when she comes near. The ewe thinks of her lamb only when tapped. Nobody keeps repeating it.
- **No bubble if the picture already says it.** After mama's light flies to the lighthouse nobody has to think of a lighthouse.
- **Both sisters, one thought:** one cloud with a trail of puffs to each.
- Seen in the shot: whole, free of trees and buttons, the last puff ends at the thinker's head.
- No arrows in the world and no signs added to things. Use what is already there: a letter has the colour of its house.

## How much help

| | She gets |
| --- | --- |
| What do we want? | always clear: the problem and one bubble |
| Where to? | the change in the world; when she is lost, the fortune teller's ball: first where, asked again what is there |
| An errand (bring this to that one) | clear at a glance. It is a favour, not a riddle |
| A puzzle | only the goal. Then `puzzle-design`: time first, then one subtle clue |
| Just to play | nothing. Finding out is the fun |

Any order she can come in must make sense: the boat before the lighthouse, the pumpkin before the witch. Write down what is thought in each case.

## Films

- **They start when she chooses**, by a tap or by walking up to someone. Not because she arrived.
- **Slow enough for a small child:** one thing happens, a breath, the next. Give a feeling its time: glad, then trying, then sad, then an idea.
  Films come out too fast nearly every time, so follow "Pace" below.
- **Plan every beat:** the shot, who stands where, how they get there. People walk in; nobody is suddenly there. Cut only in the dark.
- Both sisters and the baby are there when it concerns them, and none stands behind another or a tree.
- Do not show the goal too early. Hold back what will be a reveal.
- If a moment is quiet, leave it quiet: no toy, no bubble, no camera trick on top of the dune.
- **A film can never hold her.** Wherever it waits for somebody to arrive, the wait has an end (two to three seconds), and what has begun is never taken back.
  A film whose clock stands still is held before anything reads that clock, and only one line at a time says where a figure goes: on a slow phone two of them pulled the unicorn
  to and fro for ever. The whole film has a longest time too, after which the story simply goes on (`most` and `then` in `fair-fairy.js`). Try it as on a slow phone (`SLOW=40` in `t-fair-hug.mjs`).

### Pace

A child of four has to find who is in the picture, see what they do, and feel something about it. There are no words to help, so that takes time.

- **One thing to look at at a time.** Nobody flies off while somebody else walks up; no bubble while somebody startles. If two things matter, one waits.
- **A breath before and after the big moment:** about a second in which nothing happens before the light goes on, the hatch opens, the hug begins;
  one to two seconds to look at it before anybody moves on.
- **A reaction is not instant.** First they see it (half a second to a second), then they hop, laugh or startle.
- **A bubble stays about four seconds** (a simple picture three and a half), comes when everybody stands still, and is quite gone, for half a second, before the answer to it.
- **A look takes over a second.** Left, right, down: each of them long enough to follow. A new face or pose stays at least a second and a half.
- **The camera arrives before the beat and leaves after it.** Count the time from when the picture is at rest, not from when it sets out.
- **When control comes back,** half a second to a second of nothing first.
- **Not everything slower.** A joke is quick: a pop, a plop, a tumble, somebody caught out. Only what leads up to it and the laugh after it need room. Quiet
  and magical moments breathe. Where there is nothing to see or feel, nobody waits.
- **A film is judged at normal speed,** from the beat before to the beat after. Tests run it three times as fast and stills show no time at all, so neither says anything about
  pace. `ONLY=<film> SPEED=1 node cdp.mjs tests/tools/film-clip.mjs` makes a clip of it (skill `testing`, tools.md).
- **When a beat moves, everything on it moves along:** its sound, how long its bubble stays, what steps the story on, the time a test waits.

## Check it

One run through the film at normal speed, as a clip ("Pace"). Go through them from the beat before to the beat after, with the sound off, as somebody who does not know the story. After each bubble say out loud: what do we want,
and where do we go? If you need the notes for it, it is not clear. If you know how to solve it, it is too much. Then update the island's page.
