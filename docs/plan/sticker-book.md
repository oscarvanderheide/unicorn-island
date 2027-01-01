# The sticker book (a sketch, nothing of it is in the game yet)

Why: the seven-year-old walks straight through the story and misses most of what there is to play. The book gives a reason to look round; the four-year-old can leave it alone.
Pictures: [the button](sticker-book/button.jpg), [the open book](sticker-book/open-book.jpg), [a sticker is earned](sticker-book/sticker-earned.jpg). Drawn over the real game by
`tests/stickerbook/sketch.js`; `node cdp.mjs tests/stickerbook/t-sketch.mjs` takes them again.

## How it works

- **The button** is a small paper book, bottom left. The photo camera, which comes there after the first round, moves one place to the right. Gone in films and on rides.
- **A tap** opens it at the page of the island she is on. A paper arrow turns to the next island, a red cross closes it.
- **Grey shape**: not found yet. It shows what, never where. No numbers, no ticks, no locks, and nothing happens for a full page that she would otherwise miss.
- **Earned**: the sticker pops up over what just happened, flies to the corner, the book opens for it, shuts and hops. She can walk on meanwhile.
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
- The button for the three games is an open book too. It needs another picture, or there are two books on the screen.
