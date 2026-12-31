---
name: island-design
description: How any island or area of the game should unfold. Every area is a playground (open-ended things to do) with one thread through it (someone to help, something hidden to find, a way that opens onto the next area). Load it before designing, rebuilding or rearranging an island, an area, a way between areas, or a story beat on one, and before proposing what a place should be like. Not for fixing a bug. For adding or moving things within an area, load placing-things (and load it together with this one for a redesign).
---

# Designing an island: a playground with a thread through it

This holds for every island. What is decided for one island lives in its
own page in `docs/islands/`; this is the guide for any of them. Check your plan against it before you build.

## First the feeling

Every island has a feeling of its own, and that decides the rest: how much is closed off, how full it is, how hard, where the camera stands. Read "How it feels" on
the island's page before anything else; for a new place write it first, in one or two sentences, and show it before you go on.

- Say it as something the girls feel, not as a theme: "lost, but not scared", "a deep breath, then fun", not "a forest with mushrooms".
- **Each island a different one, and next to each other a contrast:** the big quiet sea before the busy beach, the dark wood after the sunny village.
  Within one island too: quiet makes busy work.
- **Then test every idea on it.** Does this make the place more like itself? A nice idea that fits any island makes this one weaker. That is how the candy island became a
  mess of fun elements that nobody remembers.
- **One picture to remember it by.** What will the girls tell about it at dinner?

The shape below is the usual one, not a law. The village is open and has nothing to solve, because its feeling is no pressure. The beach opens with a climb
and an empty sea. If a feeling asks for another shape, say so and why.

## What it has to do

- The game is both a playground and an adventure. Every area has open-ended things to
  do.
- Arriving on a new island, the girls should wonder what new things they are going to see and do here. Seeing
  everything almost at once overwhelms them and leaves nothing to explore or discover.
- Never show the whole area at once: the wonder is over too soon, and with so many characters, animals and things
  together none of them is remembered. Start somewhere closed off, with one memorable character who needs help; then the way opens. (Kingdom Hearts does this.)
- A reveal has to feel magical.
- A search that takes no exploring, thinking or wondering, only three taps on what is in view, is too
  easy.
- Rearranging things does not touch the underlying problem.
- Where an island lies must also make sense when flying over the world later in the game.

## The shape of an island

- **Every area is a playground with a thread.** The playground: a few things to splash, kick, push, hug, ride or bounce
  on that need no reason and lead nowhere (the forest's leaf piles are a good example). The thread: one thing that
  pulls her on: someone with a wordless problem, something hidden to find, a way that opens.
- **Arrive somewhere closed off.** The first area is small and shows one thing to wonder about; the rest of the island
  waits behind a wall, a bend, a door or a climb. The first shot does not show the goal: a sound, a glimpse or a path
  pulls her to it.
- **One memorable character per island**, with a problem shown without words. The girls should remember the island by
  them. Use a character the island already has.
- **Areas open one at a time.** Each opens with a reveal (something physical changes: a door, a bridge, a ride, a view
  round a bend), has one purpose you can say in a few words, and its own props. It is not seen whole from the area
  before it.
- **Finding is searching.** Hide things for real: behind, inside, up high, round a corner, out of the camera's view until
  she walks there. A hidden thing gives itself away to who looks (a wiggle, a peek, a sound), and more so after a child
  has been stuck a while. No trail to each answer, no next thing popping up in view, no abstract puzzle props where a
  real thing could hide. A wrong guess still answers, kindly.
- **The high point is earned**, and the way back down can be a treat of its own.
- **One world.** Seen from above, flying over, it is one island: one shoreline, walls and gates that run from somewhere
  to somewhere, paths that join up.
- **Use what lives there.** Give the island's existing characters and toys a place with a reason before drawing new ones.
- And always: `docs/GAME.md`, "What always holds".

## Learned redoing the forest and the candy island (2026-12-18/19)

What went wrong there, so the next island gets it right the first time:

- **Separate areas by the land itself:** thick wood, a fence, water, height. Moving props round an open lawn and adding
  cameras is not separating.
  Height is the strongest: a ridge, a terrace, a climb.
- **No invisible walls**, and no edge that looks walkable but is not. What stops her is a thing you see, and it runs from shore to shore so she cannot walk round its end.
- **Only the start area is closed.** Once its thread is done the rest opens up and stays open.
- **Obstacles change physically** when they open (trees that stand up straight, doors that part, a bale rolled away),
  never fade into sparkles.
- **Real little puzzles, not "tap three things".** Push something, find something hidden, put something where it belongs.
- **Searches cover all of a place:** hiding spots in different parts and of different kinds (inside, up high, round a
  corner, under), none a step from the character who asks, nothing to find before the search has begun.
- **Each kind of tap once per island:** one hide and seek, one mushroom ring, one candyfloss cart. Reuse the best version
  of a repeated thing (the forest's signpost, leaf piles) instead of a weaker copy.
- **The camera:** one still shot per area that glides into the next; no camera swinging along behind her. Save turns and
  close-ups for earned moments (the reveal, a character's close-up). The bridge onto an island is low and close: no
  overview of the whole island from it. Name every beat's shot in the plan, and sketch what each shot shows.
- **She can always walk back towards us by tapping.** A still camera needs ground below her in the picture. The game's
  rule (`ROOM` in `paper.js`) sees to it; after changing a camera or a floor, tap south out of that spot
  (`tests/t-south.mjs`, `tests/t-taps-out.mjs`).
- **Films start when she chooses** (a tap on someone), not the moment she arrives somewhere.
- **Walking on a phone with taps:** in every area there is ground to tap at every edge, between the buttons, towards
  each way out, and going back takes as few taps as coming (`tests/t-paper-candyexits.mjs` counts them; more than four
  is too many). An area that is large with nothing in it is only walking: fill it or shrink it.

## Before building

Load `placing-things` as well: it says how each area is laid out as a real place, with groups that belong together. The beats
decide what an area is for; `placing-things` decides what stands where. `story-beats`, `puzzle-design` and `open-ended-play` are for
what happens there.

Write the island as beats. For each area: the first shot, what is hidden, the playground, the thread, and what changes
when the thread is done. Then ask:

- Does it feel the way its page says? What in it works against that?
- What is there for the four-year-old, and what for the seven-year-old?
- Is the whole area, or its goal, in its first shot?
- Could a three-year-old get through it by tapping whatever is on screen, in order?
- Does every area have both open play and a thread?
- Seen from above (`SETS=<set> node cdp.mjs tests/t-paper-map.mjs`), is it one island that makes sense?
- Are you only moving the same things round?

For a new area or a rebuilt island, show the owner the beats and a map sketch before building. Afterwards one run through the new part at 750 × 313 with a picture of each beat (skill `testing`): look for what shows
too early and what never shows. Then write the island's page: feeling, story
beats with their bubbles, what there is to play.
