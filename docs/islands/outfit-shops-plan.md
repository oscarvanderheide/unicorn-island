# An outfit shop on every island (the meadow's is built; the others are sketches)

Every island gets a shop of its own where the girls change and buy clothes that belong there. The castle comes later. The pictures are in
`shops/`; they are made by `tests/shops/look.mjs` (the buildings in `build.js`, clothes and keepers in `sketch.js`).

**A shop is a solid building of folded card, and reads as a shop at one glance:** walls, a roof, a door, a striped awning and a big lit window with the
clothes in it. A flat card, a tent or a hat by itself is walked past. What makes it its island's own is the roof and the materials.

**The same everywhere:** a room she enters, with a keeper and the sheet of `shopui.js`, because clothes for sale out of doors were not
understood. Everything she owns, from whichever shop, can be put on in every shop: together on a page after the shop's own (`pagesOf`). Each island sells its own. The room's pictures are only drawn when she comes in (the phone's memory).

| Island | The shop, and its spot (world's measure) | Keeper | First clothes |
| --- | --- | --- | --- |
| Meadow | **built**: `wei.md`, "Areas now" | the ewe | sheep, bumblebee, dungarees with a straw hat |
| Beach | a tall bathing house against the east end of the bar (67.5, 26.3). Tight beside Ko's ship: the ship moves a little east | a hermit crab in a teacup | shark, striped swimsuit with a duck ring, jellyfish |
| The fair | the first house on the left of the square (the fish shop's, `HOUSES[0]`), rebuilt: party hat, ruff, bow, buttons. Blank white until the surprise. The old house goes completely, with its counter, crate and mat (`house` is skipped for number 0), and the low wall beside it starts at the shop's back corner ([-12.2, 24.9] to [-12.6, 26.2]). Nobody lives in that house and nothing in it answers a touch (the mole is next door, `HOUSES[1]`). The sloth's string of lights ends there: it stays and is tied to the shop | an ostrich with three bow ties | clown, birthday cake, popcorn |
| Forest | a log cabin under a roof of fallen leaves, west in the boars' glade (-22.7, -53.3), turned towards the piglets (.62). The shore there lies further out (`bosPush`) and the glade is twice as wide, so the cabin has air on every side; the glade's picture is wider (`zwijnen`: span 12.5, ly 1.7). The boars, their golden tree and the way to the owl stay | an inchworm whose back is the measuring tape | fox, hedgehog, acorn and leaves |

The forest's larger glade is not in the game yet. For it: in `bosPush` (`lands.js`) x gets `- 4 * eased((-17 - X) / 8) * eased((-41 - Z) / 8)` and z `- 3 * eased((-8 - X) / 10) * eased((-46 - Z) / 6)`;
in `set-bos.js` the room `boars` becomes `[x - 2.5, z - 0.5, 5.0, 2.9]` and `zwijnen` gets zone `[bx - 7.4, bz - 3.4, bx + 2.4, bz + 2.4]`, ax `bx - 1.5`, span 12.5, ly 1.7.

**What the meadow's taught:** the front turned well towards where she comes from; one bright door; stones to it; a shop's own page in the sheet (`ISLANDS` in `shopui.js`);
flat cards on a front in the shade need light of their own; check the camera's swing past the shop as a strip.

Order: one shop first, to be tried, then the others.

## The fair's clothes

Drawn (`fair-suits.js`, all sides: `tests/shops/wear-fair.mjs`), not for sale anywhere until the shop stands: a lion onesie (`onesieleeuw`), a dress of the girls' own wrapping paper (`papierjurk`) and a cake to wear as a hat (`taarthoed`). No clown, no cake dress, no popcorn suit, also not in the shop's window.

- The paper dress shows the sheet they made themselves in the workshop: its colour (`gear.fair.paper`) and its prints (`gear.fair.prints`), both in the save. When the shop is built, set `ownPaper.base` and `ownPaper.print` (`closePrints` in `paperworks.js`) from those, and dress both girls afresh when the sheet changes or a save is loaded. Without a sheet it has plain stars.
- The lion she makes in the jungle, of petals and grass (`lion-suit.js`), stays another one: the onesie is soft, with round locks and ears.
