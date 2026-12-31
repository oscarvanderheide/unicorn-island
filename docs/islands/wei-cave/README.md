# A cave with a game, halfway up the mountain

Built: the drawings that walk (`game/drawcave.js` the cave's mouth, `game/cavewall.js` the wall inside, `game/walldraw.js` what a drawing becomes).

![the mouth](0-entrance.jpg)

**The mouth:** the second ledge's west half, in the rock right of climbing wall 3, where the shelf with pink flowers hangs. South-facing, in the ledge's own picture (`berg2w`), with room before it.
Open, with warm light in it: the bell's cave one ledge lower stays hidden behind its flowers. The painter stands on the same ledge.

| Idea | Her finger | And what if | Comes closest |
| --- | --- | --- | --- |
| [Drawings that walk](1-drawings-that-walk.jpg) | draws one line on the wall; let go, it gets legs and eyes and walks off | long, round, prickly, tiny; a line drawn onto somebody already walking | the cabin's colouring page (only filling in), the egg cave's wall (only to look at) |
| [Old bones](2-old-bones.jpg) | puts bones anywhere on a dinosaur; a tap on its nose and it walks as it was built | five legs, a head at both ends, no legs | the hospital's scans |
| [Sleepy stones](3-sleepy-stones.jpg) | stacks stones that wake up when they stand on another, up to the hole in the roof | the smallest one below, a sneeze, the unicorn on top | the gnomes' tower, the beach's scoops (both by tapping) |

The sketches: `sketch.html`, drawn by `tests/tools/cave-sketch.mjs`.

## Drawings that walk

![the wall](wall.jpg)

- **The picture is a cave made of card,** as full as the flower table and the ice cream house: three plates of violet rock with ribbed edges and blunt drips, the pale wall they leave free,
  a strip of sand. A small fire is why the wall is light; a tap and it flares up. The colours are ground earth in four hollow stones. No large empty floor and no plain brown: that looks like a prototype.
- **On the wall a line is chalk; as it gets up it is cut paper,** with a pale rim and a shadow, like everybody else in the game.
- **Whatever is drawn comes alive.** The game never guesses what a drawing is, so no drawing can be wrong. It looks at the lines (`game/walldraw.js`): a dot is a flea, a long line a caterpillar,
  a round one hops, one with corners scuttles, a tall one strides on stilts. Legs hang under its lowest parts, the face is at the end that goes first.
- **Several lines are one animal:** it waits 1.1 seconds before it gets up, and lines that begin near it or touch it belong to it. A round drawn beside something larger is its head, and the face goes in it.
- **A line on somebody who walks** is a hat or a tail. A tap is its own trick.
- **Too large** and it draws itself in as it gets up.
- **Six at once** (`MANY`), those that still lie there too, so that the picture stays calm: with one more the oldest runs off the wall. A new line is never refused.
- **The first time a line draws itself and gets up,** so she sees what this wall does. Whoever is on the wall is still there when she comes back, as long as the game is open.
- **Over the mouth a drawing walks on the rock itself:** a red worm, and once she has drawn, the last one that got up inside.
- **In only by a tap.** The pillars' landing lies right before the mouth, on the way up to the nest: walking past never takes her in.
- In the picture she stands in what she wears; her unicorn only once she has hatched, her sister only when she is out too.
- Tests: `node tests/t-walldraw.mjs 20000` (random scribbles), `tests/t-cavewall.mjs` (`ONLY=egg|baby`: the way past it and in, pictures).
