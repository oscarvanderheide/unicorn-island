# The castle island, second layout: the water is frozen (proposal, 2026-12-20)

**Not built and not approved.** Oscar asked for a redesign of the castle island and "some love" for the puzzles in the
castle, guided by the `island-design` skill, and wants to see a plan before anything is built. The full proposal with
the reasons is the doc https://claude.ai/artifact/TcNHSUMFsBMCvUYeRdRKyQ ; this note is what a builder needs once he has
answered the questions at the end. Do not start before he has.

![map sketch](kasteel-v2-sketch.jpg)

![three of the camera's shots](kasteel-v2-shots.jpg)

## Why

Checked on main `4a9a46c`: the whole island shows from the landing, it is one flat lawn, nobody needs anything, the way
to the door is one straight walk, and the castle stands no higher than the rose beds. The trick fountains Oscar said yes
to on 2026-12-19 were held for this redesign.

## The idea

Meltwater from the mountains drives the island, and it is frozen: the mill wheel stands still, so the drawbridge is up,
the moat is dry (the swans sit on its bed) and the fountains are silent. The baby dragon (the island's companion) sits at
the frozen waterfall and only makes smoke rings. She finds what gives him fire; he melts the ice; water turns the wheel,
the wheel lowers the bridge, and the garden wakes.

## The land

A pear running south to north (about 39 wide, 34 deep; today 40 × 23), because the camera looks north: each next place
lies behind the back wall of the one before, and the land climbs to the castle. Sketch coordinates are the set's own,
x east, z south, castle axis x 0.

1. **The frozen mill** (z 7 to 15, the south tip, closed until the thaw). Landing round (0, 13.4). Frozen waterfall on
   the west rim at the moat's west end (-10.5, 8). Moat along z 7.4 from rim to rim, garden wall along z 6 from rim to
   rim, low flat-topped gatehouse at (0, 6) with the drawbridge and, on its west side facing south, the wheel. Kitchen
   garden (the rose keeper's) at (4 to 8, 9 to 13). The dragon at (-7.6, 9.9).
2. **The fountain court** (x -6 to 6, z -5.5 to 5.5). Round gravel court at (0, 1), radius 3.3, with the trick fountains
   and the golden ball. Clipped hedges with arches at x ±6.6.
3. **The swan canal and roses** (west room): canal at (-11.8, 1), two rose beds, rose petals; the rose keeper works
   here after the thaw.
4. **The carousel green** (east room): carousel at the back (12.2, -2.6), the peacock's lawn in front (12.2, 3.7).
5. **The castle terrace** (z -14 to -6, 2.4 high): retaining wall along z -6, grand stair on the axis, castle at
   (0, -11.6), trumpeter at the stair's head, dragon's rock (-9, -9.6), birdwatcher at the parapet.

Cameras: one still shot per area (A to E on the sketch) that glides into the next. Shot A must not show the garden; the
gatehouse is low so the keep and its warm window show above it. No look back from the terrace: that view stays the
tower top's.

## The thread (area 1)

- Tap the dragon (the film starts on her tap): breath, puff, smoke ring, cough, a thought cloud with a flame.
- The kitchen garden's things are gifts (likes.js): strawberry, pink heart of smoke; carrot, crunch and an orange ring;
  mint, a cold blue puff and a shiver; the ripe red pepper, a red face, steam, a real flame.
- The one red pepper is hidden in one of five places of different kinds, spread over the pocket, another each story
  round: in the cold frame, under an upturned pot, in the wheelbarrow under leaves, up in the scarecrow's hat, behind
  the water butt. Wrong places answer kindly. After two wrong gifts his cloud shows the pepper.
- The thaw: he runs to the ice, flame, the ice cracks and drips, water into the moat, the swans float, the wheel turns,
  its cog pays out the chains, the bridge comes down towards the camera, the doors part, one jet rises in the gap.
- Only this area is closed. The ice is back each story round.

## The trick fountains (area 2, Oscar's pick of 2026-12-19)

Nozzles flush in the gravel. Walking over one: it squirts a beat later where she was. A tap: its jet stands a few
seconds. The golden ball on a jet dances. The baby unicorn shies and shakes, the dragon snaps and steams. Never by
themselves.

Optional (Claude's idea, awaiting his answer): one carousel pole is empty, its horse grazes by the east hedge and comes
back for a carrot.

## Inside: the three puzzle rooms (set-kasteelpuzzel.js)

Hall, treasure room, stair, gates, keys and tower top stay. Each room becomes a real room of one of the three window
animals, with things to play with and a different kind of doing:

1. **The kitchen (squirrel): find.** Replaces the paintings. The key is hidden in a full kitchen (soup pot, bread oven,
   flour sack, cupboard, under the table), another place each round; wrong places answer (steam, a pie, flour that
   turns her white, a mouse); after a while the squirrel peeks at the spot. Toys: pans that ring, the pump.
2. **The playroom (chick): put where it belongs.** Oscar's story blocks stay, but start scattered (bench, under the
   bed, on the rocking horse); she carries each to the bench, in order by the dots. Toys: rocking horse,
   jack-in-the-box, top.
3. **The stargazer's loft (owl): push and climb.** Oscar's stair of three stays exactly as it plays, dressed as a
   footstool, a book chest and a tall cabinet; the key by the telescope. Toys: the telescope (a round close-up of the
   far islands and her house), a star globe, dust sheets.

The paintings move to the hall as a toy without a key.

## What must stay, and what moving the castle touches

- Every save key; the castle's door, windows, `S.shared.keepAt` and `towerTop` (they move with it: retune the meadow's
  look at the castle, `mamafly.js`, the flight in, the tower's view); places `start`, `gate` and the others; the
  trumpeter's, dragon's, peacock's, carousel's and ball's tests; four coins; hide and seek and birdwatcher spots.
- Not checked: that the sea north and south of the island is free for the new shape.
- No new characters. New drawings are all things (waterfall frozen and thawed, wheel, gatehouse and drawbridge, wall,
  stair, cold frame, wheelbarrow, pepper, strawberry, carrot, mint, nozzle and jet, a few dragon frames, room
  furniture).

## Order, each step shown to Oscar as a map and 750 × 313 shots before the next

1. Land, wall, terrace, stair with plain stand-ins, and the five shots.
2. The frozen mill and the thaw.
3. The fountain court and the two side rooms.
4. The three rooms inside.

## Open questions for Oscar

1. The pear shape with the castle moved back and up, or today's oval with only the wall, mill and fountains added?
2. The dragon, the pepper and the thaw as the thread?
3. The runaway carousel horse, in or out?
4. The kitchen search instead of the paintings, and the other two puzzles kept in furnished rooms?
5. Fountains that squirt a beat after she walks over, never by themselves: the teasing he meant?
