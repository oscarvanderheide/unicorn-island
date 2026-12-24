---
name: island-design
description: How Oscar wants any island or area of the game to unfold. Every area is a playground (open-ended things to do) with one thread through it (someone to help, something hidden to find, a way that opens onto the next area). Load it before designing, rebuilding or rearranging an island, an area, a way between areas, or a story beat on one, and before proposing what a place should be like. Not for fixing a bug. For adding or moving things within an area, load placing-things (and load it together with this one for a redesign).
---

# Designing an island: a playground with a thread through it

Oscar has had to say this to several sessions. It holds for every island. What is decided for one island lives in its
own page in `docs/islands/`; this is the guide for any of them. Check your plan against it before you build.

## First the feeling

Every island has a feeling of its own, and that decides the rest: how much is closed off, how full it is, how hard, where the camera stands. Read "How it feels" on
the island's page before anything else; for a new place write it first, in one or two sentences, and let Oscar react to it.

- Say it as something the girls feel, not as a theme: "lost, but not scared", "a deep breath, then fun", not "a forest with mushrooms".
- **Each island a different one, and next to each other a contrast:** the big quiet sea before the busy beach, the dark wood after the sunny village.
  Within one island too: quiet makes busy work.
- **Then test every idea on it.** Does this make the place more like itself? A nice idea that fits any island makes this one weaker. That is how the candy
  island became "a bit of a mess ... so many fun elements, but it's not really memorable".
- **One picture to remember it by.** What will the girls tell about it at dinner?

The shape below is the usual one, not a law. The village is open and has nothing to solve, because its feeling is no pressure. The beach opens with a climb
and an empty sea. If a feeling asks for another shape, say so and why.

## In his words

- "the game should be both a playground and an adventure. in each area there should be like open ended stuff to do so in
  that sense it is a playground"
- "we get to a new island and my kids ... should get excited like 'wow what cool new things are we gonna see and do
  here'." What went wrong: "they just land on the island and get overwhelmed by seeing like all the things almost at
  once. and there's no sense of exploration. no sense of discovery."
- "i dont want to expose the entire area immediatly. because then the feeling of 'wow whats this' is over very soon ...
  it becomes too overwhelming with all the characters and animals and things to intereact with to the point it becomes
  forgetable. so ... we first start in some sort of closed of area. and then there is a memorable character ... that we
  need to help and then we can proceed." (Kingdom Hearts does this.)
- "i really want that reveal to feel magical."
- On a search that was too easy: "it requires no exploration or thinking or wondering at all. its literally just
  clicking like 3 times without having to search at all."
- "[it] was just ... rearranging things ... but was not touching the underlying issue."
- "think about the positioning ... s.t. it also makes sense when flying over the world later on in the game."

## The shape of an island

- **Every area is a playground with a thread.** The playground: a few things to splash, kick, push, hug, ride or bounce
  on that need no reason and lead nowhere (the forest's leaf piles are the kind he means). The thread: one thing that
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

What Oscar had to correct there, so the next island gets it right the first time:

- **Separate areas by the land itself:** thick wood, a fence, water, height. Moving props round an open lawn and adding
  cameras is not separating ("you kept the island as is, and just closed off initially and added some camera points").
  Height is the strongest: a ridge, a terrace, a climb.
- **No invisible walls**, and no edge that looks walkable but is not ("i dont like invisible walls in my game. just put
  more trees"). What stops her is a thing you see, and it runs from shore to shore so she cannot walk round its end.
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
- **Films start when she chooses** (a tap on someone), not the moment she arrives somewhere.
- **Walking on a phone with taps:** in every area there is ground to tap at every edge, between the buttons, towards
  each way out, and going back takes as few taps as coming (`tests/t-paper-candyexits.mjs` counts them; more than four
  is too many). An area that is large with nothing in it is "lots of walking": fill it or shrink it.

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

For a new area or a rebuilt island, show Oscar the beats and a map sketch before building. Afterwards, play it through as
a child at 750 × 313 in a test, shoot each beat, and look for what shows too early and what never shows. Then write the island's page: feeling, story
beats with their bubbles, what there is to play.
