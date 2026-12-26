# The swing ride

One thing by itself that can stand anywhere on the fair. **It has no place yet:** the garden's layout is being thought through again.

![standing still, and faster and faster](regenboog-swings.jpg)

- **Still:** it waits with three free chairs in front. An ostrich, a guinea pig and a bat sit in theirs already.
- **A tap:** she, her sister and the unicorn each hop into a chair, and it sets off slowly by itself.
- **Every tap a push:** faster, the roof climbs up its tower and tips over a little, the chairs fly out from hanging straight to nearly flat. The chairs play
  the tune, a note for each that comes by the front, so it goes as fast as the ride does.
- **The camera** sinks a little as the roof climbs. That is how the night sky with its stars, on the inside of the roof, comes into the picture. Flat out, paper stars come
  down out of it.
- **A tap on somebody's chair** twirls it round its own strings, also while it stands still.
- **A tap on herself, or nothing for 8 seconds:** it slows down, stops with her chair in front, and they hop out.
- **White, before the surprise:** nobody in it; a tap turns it a little, with a few slow notes.

## To give it its place

- `swings(S, fair, [x, z])` in `game/fair-swings.js`, one line among the pieces in `set-regenboog.js`. Made in `fair-swings-ride.js` (measures: `M`), its riders in
  `fair-swings-cast.js`.
- The free chairs are always on the south side: 1.5 of open ground there.
- **Room:** the floor is 2.4 in radius and the whole thing 5 high standing still, 6.4 flat out. Whoever sits in it then reaches 4 from the middle, some 3 above the ground. On the
  way up they come out low over the floor's edge (feet and bat at about 0.7), so close to the floor nothing higher than 0.6, and up to 4 from the middle nothing higher than 1.4.
- It is wide and tall: not south of anything she has to see or tap.

Test: `ONLY=ride,off node cdp.mjs tests/t-fair-swings.mjs` (also `calm`, `white`), once it has its place; the drawing by itself: `t-fair-swings-sheet.mjs`.
