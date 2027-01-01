# The sticker book (a sketch, nothing of it is in the game yet)

Why: the seven-year-old walks straight through the story and misses most of what there is to play. The book gives a reason to look round; the four-year-old can leave it alone.
Pictures: [the book by her door](sticker-book/book-by-the-door.jpg), [the open book](sticker-book/open-book.jpg), [a sticker goes into her pocket](sticker-book/into-her-pocket.jpg). Drawn over the
real game by `tests/stickerbook/sketch.js`; `t-world.mjs` beside it takes the first and the last again, `t-sketch.mjs` the open page (and the button that was turned down).

## How it works

- **No button on the screen**: turned down.
- **Where it is** (sketched, not decided): a real paper book lying in the world, one on every island near where she arrives. On the starting island it lies open on the sisters' checked blanket, on the grass
  left of their door, between the washing and the stepping stones: they were sticking stickers there. It shows in the first picture out of the door and nothing stands behind or before it. On the other islands it lies on something of that island's own (a tree stump in the forest, a towel on the beach).
- **A tap** and she walks up to it, and it opens at that island's page; a paper arrow turns to the next island, a red cross closes it.
- **Grey shape**: not found yet. It shows what, never where. No numbers, no ticks, no locks, and nothing happens for a full page that she would otherwise miss.
- **Earned** (proposed): the sticker pops up over what just happened and slips into her pocket; it is in the book the next time it opens. She can walk on meanwhile.
- **Memory**: no new pictures. Every sticker is a drawing the game already has, made small when the book opens and let go when it shuts; a grey shape is the same drawing filled grey.

## The village's twelve

Only what takes a second look, a second tap or some patience. Nothing the story hands her.

| Sticker | Earned when |
| --- | --- |
| The cat, flat on its tummy | it has gone over all the roofs, leaps for the pink house and falls |
| The walking rug | the window lady's rug has landed on her |
| The shoe on the newspaper | her shoe flies off the high swing and lands on the father's newspaper |
| The raccoon's enormous tail | he was thrown in the brook and has wrung himself out |
| The mole | the girl in the sand digs it up (the bone and the teapot come first) |
| The fish with the stone | seven skips or more, and a fish throws the stone back |
| Five pigeons on the old man | tapped on until all five sit on him |
| The tortoise, back to front | its head comes out at the wrong end |
| The man in the green coat | she taps him in his flower |
| Ducklings aboard | all four are on their mother |
| The crown | found under the pond. Needs the snorkel from the beach: a reason to come back |
| The kiss | she sits still with her feet in the sea until the big fish comes |

Left out: the fortune teller, the drawbridge, grandma's button and the pumpkin (the story gives them), the dance with the accordion man (starts by itself), letters and bouquets (errands).

## To settle before building

- It goes against "no collection books" in `docs/GAME.md`. Building it means changing that line.
- The man in the green coat: nothing counts him now, on purpose (`watcher.js`).
