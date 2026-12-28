---
name: placing-things
description: Where anything on an island goes, and what it stands next to. Load it EVERY time something is added to, moved on or taken off an island, even one animal, person, building, tree, lamp, prop, toy or flower patch, also when the request is only "add a goat", "put a swing somewhere" or "make this corner nicer", and when a place feels random, messy, empty, dull, too dark, disconnected or crowded. It makes an area read as a farm, playground, harbour or garden that someone keeps, instead of a bunch of things on a lawn. island-design covers how an island unfolds, characters-and-objects what a thing looks like and does; this covers what stands where, and why.
---

# Real places: every thing stands where someone put it

Islands go wrong one addition at a time. Each session puts its new thing where there is room, checks its own shot, and
nobody looks at the place as a whole. So the question is never "where is there room?" but **"who put this here, and what
for?"**

What to avoid: things placed at random,
with nothing of how real farms or playgrounds are organised; a shed, a pot and a well each just somewhere; stuff that only fills space. Think of the actual farm: where would each thing stand relative to the others? Group things the way a professional decorator does. Moving the same things round is not designing.

## Think like a designer

You are laying out a place, not filling a map. Ask what belongs together in the real world: what does a farm look like, a town square, a harbour? Why is it like
that there? Then ask what this island's place is for, on its page (`docs/islands/<set>.md`, "How it feels"): a farm yard may bustle, the top of the dune
may not hold one single thing.

- **What do you see first**, coming in? Choose one thing for that, and let the rest lead to it or stand back.
- **Big, middle, small.** One big shape carries a group, a few middle ones support it, the small things lie at their feet.
- **What can go?** Taking away is designing too. An empty corner is no reason to add anything.
- **It is not finished when it fits, but when it could not stand anywhere else.**

## Before you place anything

Do these in order. For one small thing it takes a few minutes; do not skip it because the thing is small.

1. **See the whole area, not your spot.** Make the map (`SETS=<set> node cdp.mjs tests/t-paper-map.mjs`, see
   `docs/islands/README.md`), look at a shot of the area, and read its row under "Areas now" in `docs/islands/<set>.md`.
   List everything standing there, including what other sessions added and what other files place (hiding spots, walkers,
   ball games: the map's labels show them, `set-<set>.js` does not; rain puddles are only in `rain.js`). The code is right when the
   note disagrees.
2. **Say which real place it is and who keeps it.** "A small farm, kept by the gardener", not "the south lawn". A made-up
   place borrows a real one: a candy town is a fairground, a cloud harbour is a harbour. `places.md`, next to this file,
   says how the common ones are organised and why. For one that is not there, work it out the same way: what comes in,
   what is done to it, where it goes.
3. **Walk the keeper's day through it.** The gardener takes the can from the shed, fills it at the well, waters the rows,
   picks, carries the basket to the cart. That walk gives you what stands beside what, and where the paths are. Animals
   have a day too: where they sleep, eat, drink and lie in the shade.
4. **Sort what is there into groups.** A group is one big thing (the anchor: a house, a well, a tree, a field), two to five
   things that are used with it, and the ground they share. An area has two to four groups, one of them the main one.
   Whatever fits in no group is what makes the area feel random.

## One new thing

It does one of these. Pick the first that is true:

1. **Joins a group** because it is used there. It stands on that group's ground, or just outside its gate when
   that ground is a pen, a few steps at most from what it is used with, and faces it. Room to use it comes first: a ring
   of listeners, a queue, a swing's arc.
2. **Goes to another area** where it does belong.
3. **Takes the place of something** that does the same job worse.
4. **Starts a group**: its own anchor, ground, reason and keeper, and a way to it. Only if the area has fewer than four.

If none is true, the area is full or has no shape: go on to the next part, or leave the thing out and say why.

When the owner names an area (the flute player belongs on the farm, say), that settles the area, not the spot: skip 2.
Finding the spot is this same work: a flute player wants listeners and open ground round him, so not inside a pen. When the lawn they point at has nothing
to do with the thing, take the nearest group that does, and say why in a line. If it would be much better on another island, say that too, and still do what was asked.

## An area that feels random

Moving the same things to new spots is not a redesign, and it shows at once. If your list of changes is only
coordinates, start again. Something of this kind has to change:

- **The ground.** Each group gets ground of its own (trodden earth in the yard, dug soil for the rows, longer grass in the
  orchard). This does more than any prop.
- **The land.** Make the area bigger, bend the shore, add a bank, use the corner nobody uses.
- **An owner.** For each group ask whom she meets there and what they do with what she brings. If the answer is nobody,
  propose someone (first an existing figure): it makes the place feel alive.
- **A thread.** What one group makes, the next one needs (milk and egg to the baker, cake to the picnic table). An area of nice things that do not need
  each other feels disconnected.
- **Less.** Take out what has no reason to be there; give it a home elsewhere or say that it went.

Lay it out on the map and draw the groups, their ground and the paths before you move anything. For a whole area, show that sketch
first unless you were told to go ahead.

## Rules for the spot itself

- **Room inside the ground.** About one step between a thing and the edge of its patch, the shore, a wall or a fence, except
  what leans there or is used from there (a woodpile on the shed, a trough at the fence). A well or a shed right at the yard's edge looks wrong.
- **A path ends at the edge of a group's ground**, on the side you would walk in from, and at a door it meets the door.
  After you move a patch, look at every path that touched it.
- **Nothing stands square to the map because that is easiest to type.** What a path leads to is turned the way the path arrives, as wide as the path, and takes the
  curve of what it stands against (the ball pit's steps bend along its cushion). Move or bend the path too: thing and path are one design.
- **The mouth of a path stays open to the eye, not only to the feet.** Nothing big in it or right beside it, a tree's crown included: that she can still squeeze
  past does not count. Check a new layout on the map, also one that comes ready with its coordinates.
- **A path bends the way feet would go**: one lazy curve round what stands in the way, a smaller one after it, side ways that
  leave at a slant. No ruler lines, no square crossings, and no even wave either.
- **A fence shuts something in or out.** It runs from something to something and has its gate where the path is. Think
  about who is inside: people and visitors stay outside a pen unless they work there, and animals can get out by the gate.
- **As big as it really is beside the girls**, and big enough for its use. The girls are 1.2 and 1.38 tall; measure by them. A hammock's trees carry a hammock; the
  bigger sister fits through a door; a kite stands on the very top of the hill; a swing has its whole arc free.
  Never bigger only because a finger has to hit it: the mud tub made that way looked out of place.
- **Things that work together face each other**; people face what they do and, as far as that allows, the camera. The
  camera mostly looks north, and most props show one front, to the south. So put what serves a spot north of it or beside
  it (the shed behind the yard, its door onto it), and check in the code whether a prop can be turned.
- **Houses stand loosely, at angles**, doors to the place they share. A straight row seen from her door is a wall of backs.
- **Hard to see? Clear what is behind it** before you move it or make it bigger: the washing line was fine once no flowers stood behind it.
- **Nothing lies on a raised patch of its own** unless it has a reason to: boards lie on the sand, beds in the lawn.
- **Between the camera and her stands nothing tall**: check from the area's ordinary shot, also what a row hides behind it.
- **Air.** A yard is mostly open ground. Big things (a house, a barn, a shed, a well, a long table) stand several steps
  apart, with lawn or bare earth between their cards as the camera sees them, not merely between their footprints on the
  map. If an area gets a new building or anything wide, grow the land with it: an island can always be pushed out. Judge it
  in the phone shots, not on the map. The farm was too crowded twice.
- **The land must earn its place too.** When an area gets a new purpose, ask of every hill, bank and rise whether that
  place would still have it. A farmyard is flat: the knoll that suited a kite on an empty meadow only squeezed the farm,
  and was taken out.
- **Uneven, not scattered.** Distances inside a group are small and unequal, distances between groups clearly larger. Rows
  only where someone would plant or build in rows.
- **Open ground has a use you can name** (running, the ball, sitting round the music, landing). If you cannot name it, it
  is leftover: shrink the area or give the corner to a group. A corner as big as a whole group, with another group
  crowded next to it, is leftover too, whatever you call it.
- **What stands, stands on the ground, by itself.** A tree, a plant of a card field, a `standCard` and a figure show the whole of their
  foot, white rim and all, on the ground that is drawn there. So give the ground's own height and never a little less "to
  plant it". Something meant to be in the ground says so with `userData.inGround = true` (a kind of a card field: `inGround: true`).
  A piece of something else (a lid, a hat, what hangs, floats or is held) is a `partCard`, which stays as it was drawn. A plant beside a rock or a
  bank stands clear of it on both sides: a card is as wide as its drawing.
- **What is drawn is solid, by itself** (`game/footing.js`). She, and the unicorn she rides, stop at whatever is drawn
  standing between her knees and her neck. So do not type a solid beside a drawing. Leave a way of 0.8 or more between
  things she must get past, 1 where she rides. What she is meant to walk through (tall grass, a leaf pile, a bead
  curtain) gets `userData.walkIn = true` on it or on its group. Something that moves by itself or opens is a `live` group:
  it is solid where it rests.
- **One of a kind per area.** A second bench, lantern or bale needs its own reason.

Ground cover and trees: "How things are planted" in `docs/plan/look.md`. Paths, margins, bridges, height:
`docs/islands/README.md`.

## Say it before you build

Write this in your message (a line each for one thing; fuller, with the sketch, for an area):

> **Place and keeper:** …  **Their round:** … → … → …
> **Groups:** anchor + what is with it, on what ground
> **The new thing:** joins / moves to / replaces / starts …, because …; stands beside …, faces …; you reach it by …
> **Left open, for:** …

"There was free lawn" and "it balances the picture" are not reasons.

## Check it

- **Say each thing's reason** in the area out loud: "the woodpile is against the shed because the stove pot is there".
  Not only the new ones.
- **The swap test.** Could two things from different groups trade places without anyone minding? Then neither belongs yet.
- **The stranger test.** Look at the shot as if you had not built it: what is this place, who works here, what belongs with what, which things
  can you not explain? What you cannot explain, a child will not either. (`paper-look` has a real stranger do it, when thorough testing is asked for.)
- **It still works:** she can walk to it and round it, doors and gates swing free, films, hiding spots, cameras, named
  places and tests that pointed at the old spot point at the new one (`grep` the old coordinates; some tables in
  `paper.js` and `rain.js` are in the world's measure).

Then write the area's row under "Areas now" in `docs/islands/<set>.md`, so the next session adding one thing sees the
place and not a lawn. Make the heading if it is not there, near the top. Only the area you
worked in, not its neighbours; short, and as it is now, not what changed:

| Area | The real place, and who keeps it | Groups (anchor: what is with it, on what ground) | Open on purpose, for |
| --- | --- | --- | --- |

If what there is to do there changed too, change "Just to play" on the same page, and the row in `docs/characters.md`.

## Worked example: the village gardens (2026-12-21)

- **Before:** rows, well, shed, soup pot, fruit cart and hammock, each on its own bit of lawn. First try: the same things
  lined up better, which was hardly a change.
- **After:** a field in the south-west (rows, the scarecrow behind them between the neighbours' beds, a picket fence); a
  yard of sandy ground beside it (well, shed with the woodpile against it, soup pot with two log stools), with the way in
  ending at its edge; an orchard along the north (fruit trees, the cart among them, the hammock between two trees made
  big enough). A new fruit picker takes what she brings. The south shore moved out to make room.
- **Still had to be corrected:** well and shed too close to the yard's edge, the cart too close to the field, the
  north-east corner unused, and the stone path broken where the yard had moved. Those four are in the rules above.
