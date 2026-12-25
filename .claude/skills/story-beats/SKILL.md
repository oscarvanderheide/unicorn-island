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
- **One bubble at a time**, about three seconds, when everybody stands still. Two things: one after the other.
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
- **Slow enough for a small child:** one thing happens, a breath, the next. "Rushed" is a complaint that keeps coming back. Give a feeling its time:
  glad, then trying, then sad, then an idea.
- **Plan every beat:** the shot, who stands where, how they get there. People walk in; nobody is suddenly there. Cut only in the dark.
- Both sisters and the baby are there when it concerns them, and none stands behind another or a tree.
- Do not show the goal too early. Hold back what will be a reveal.
- If a moment is quiet, leave it quiet: no toy, no bubble, no camera trick on top of the dune.

## Check it

One run through the film with pictures (skill `testing`). Go through them from the beat before to the beat after, with the sound off, as somebody who does not know the story. After each bubble say out loud: what do we want,
and where do we go? If you need the notes for it, it is not clear. If you know how to solve it, it is too much. Then update the island's page.
