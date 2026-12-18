---
name: island-design
description: How Oscar wants a place in the game to unfold: arrive somewhere closed off, meet one memorable character, help them, and earn a reveal; each area with its own purpose; nothing shown before it is found; every place making sense from above. Load it before designing, rebuilding or rearranging an island, an area, a quarter, a way up or down, or a story beat on one, and before answering "what should X be like". Not for fixing a bug or nudging a prop.
---

# Designing a place in Unicorn Island

Oscar has said the things below to several sessions (Claude and Codex) and was tired of repeating them ("i feel like im
repeating myself so maybe we really do need a skill"). Read this before you sketch, and check your plan against it
before you build. His words come first; the rules under them are how to apply them.

## What he wants, in his words

- **An adventure, not a playground.** "for this game, i want it to feel like an adventure. like we get to a new island
  and my kids who play this should get excited like 'wow what cool new things are we gonna see and do here'. right now
  they just land on the island and get overwhelmed by seeing like all the things almost at once. and there's no sense of
  exploration. no sense of discovery." And: "that way it wont leave a lasting impression." (2026-12-17)
- **Not rearranging.** "claude was just ... rearranging things (now with the island having several layers at different
  heights) but was not touching the underlying issue." Moving the same things round, onto levels or rings, is not a
  redesign. Ask what the child sees and does second by second.
- **Closed off first, then a character, then onwards.** "when we get to a new area ... i dont want to expose the entire
  area immediatly. because then the feeling of 'wow whats this' is over very soon. and it becomes too overwhelming with
  all the characters and animals and things to intereact with to the point it becomes forgetable. so im thinking when we
  get to a new area ... we first start in some sort of closed of area. and then there is a memorable character (we
  probably already have them on each island) that we need to help and then we can proceed. i think kingdom hearts also
  kind of follows such an approach." (2026-12-18)
- **The reveal is the reward.** "i really want that reveal to feel magical." The candy island's biscuit doors opening
  on the village is the model he liked ("its nice").
- **Searching must be searching.** On the first cub hunt: "way too easy it requires no exploration or thinking or
  wondering at all. its literally just clicking like 3 times without having to search at all." And "too cramped". And
  the arrival should not show the goal: "should be a bit further out s.t. we dont see the crying bear immediatly."
- **Areas with a purpose.** Behind the gate: "we need to get to like the town square and it should have like two or
  three areas with different purposes. like a game area with the houses with the different games. and an area with like
  candy related things." (2026-12-18)
- **Earn the way up.** "to get to the top of the cake, i like the idea of the large gummy bear and bubbles and we need to
  do something before we can go to the top with the bubble ... maybe like an entrance at the bottom into the cake and the
  bubble as an elevator to the top." The way down can be a ride (the slide).
- **It must make sense from above.** "think about the positioning of the gate s.t. it also makes sense when flying over
  the world later on in the game with the unicorn." The world is one place the girls will later fly over.
- **The boat is a tool for exploring.** After the parrot, "it should really feel like we got an awesome new exploration
  tool: the boat. so there could be some random small islands throughout the sea with like treasure chest". Nothing of
  it shows before it is unlocked ("dont show the treasure island before eruption").
- **Earlier, still true** (see `.claude/CLAUDE.md`, "What Oscar wants from the game", and the memory notes): a quiet
  world that answers touch (Pok Pok, DUPLO); explore by walking round, then go up; fewer things, each richer; every
  island its own plants and props; props belong where they stand; no counters, no fail states, no words; the camera
  settles, it does not drift all the time; films take their time.

## The rhythm of a place

Arrival → curiosity → a friend → helping → a reveal → a new area → ... → a high point → farewell.

1. **Arrive in a small, closed space** that shows one thing worth wondering about and hides the rest: walls, hedges, a
   gate, a bend, the camera's own framing. The goal (the character, the next area) is not in the first shot; a sound or
   a trail of something pulls her there.
2. **One memorable character** with a wordless problem (a thought bubble, a gesture, a sound). The girls should remember
   the island by them ("the island with the little bears").
3. **Helping means looking.** What she has to find is hidden for real: behind, inside, up, down, round a corner, out of
   the camera's view until she walks there. It gives itself away to who looks (a wiggle, a peek, a giggle, a snore), and
   more so to a child who has been stuck a while. Decoys answer too, kindly. Never a trail that leads to each answer,
   never the next one appearing in view when the last is done, never abstract puzzle props (keys with symbols, a Simon
   game) where a real thing could hide.
4. **A visible, physical change** opens the way: doors part, a bridge unfolds, water rises, a bubble lifts. Make it a
   small film with music, the camera framing the reveal, then hand the finger back.
5. **Each new area has one purpose** you can say in a few words (games, sweets, the way up) and its own look. It opens
   with a view that shows a little and hints at more round the side; it is not seen whole from the gate.
6. **The high point is earned** (the top of the cake): a task first, then a ride up. Coming down can be a reward of its
   own (a slide).
7. **Room to play.** Between the beats, things to splash, kick and tap that do not advance anything. No timers, no
   losing.

## Before you build: check the plan

Write the plan as beats: for each, what the camera shows, what is hidden, what pulls her on, what she does, what
changes. Then ask:

- From the first shot of each area, what can she see? Is the goal or the whole area in it? (It should not be.)
- Could a three-year-old do it by tapping whatever is on screen in order? (Then it is not searching.)
- Does every hiding place exist for a reason a child would understand (a bush, a tree, a boat on a pond)?
- Does each area have one purpose and its own props, or is it "thing, thing, thing"?
- Seen from above, flying over: is it one island, do walls and gates run from shore to shore or round something, do
  paths join up? Lay it out on `tests/t-paper-map.mjs` (`AT=<place>` stands her somewhere first) before building.
- Is a character, animal or prop that already lives on the island given a reason to be in this area? (Use what exists
  before drawing new things.)
- Are you only rearranging? If the beats read the same as before with things moved, start again.

Show Oscar the beats and a map sketch when the change is big (a new area, a rebuilt island). Build small parts directly.

## Checking

Play it through as a child at 750 × 313 in a test (`tests/t-paper-biscuit.mjs` is an example: landing, the search, the
reveal), shoot each beat, and look at every shot for what is visible too early and what is never visible at all. Then
the usual: continuity lines, `/paper-look`, ship.
