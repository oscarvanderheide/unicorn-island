# An outfit shop on every island (all built but the castle's)

Every island gets a shop of its own where the girls change and buy clothes that belong there. The castle comes later. The pictures are in
`shops/`; they are made by `tests/shops/look.mjs` (the buildings in `build.js`, clothes and keepers in `sketch.js`).

**A shop is a solid building of folded card, and reads as a shop at one glance:** walls, a roof, a door, a striped awning and a big lit window with the
clothes in it. A flat card, a tent or a hat by itself is walked past. What makes it its island's own is the roof and the materials.

**The same everywhere:** a room she enters, with a keeper and the sheet of `shopui.js`, because clothes for sale out of doors were not
understood. Everything she owns, from whichever shop, can be put on in every shop: together on a page after the shop's own (`pagesOf`). Each island sells its own. The room's pictures are only drawn when she comes in (the phone's memory).

| Island | The shop, and its spot (world's measure) | Keeper | First clothes |
| --- | --- | --- | --- |
| Meadow | **built**: `wei.md`, "Areas now" | the ewe | sheep, bumblebee, dungarees with a straw hat |
| Beach | **built**: `strand.md`, "The outfit shop" | a hermit crab with four houses | shark, swimsuit with a duck ring, jellyfish |
| The fair | **built**: `regenboog-street.md`, "The outfit shop" | an ostrich who cannot choose between his bow ties | lion, a dress of the girls' own wrapping paper, a cake for a hat |
| Forest | **built**: `bos.md`, "The boars' glade" | an inchworm who is his own measuring tape | fox, bear, ladybird, gnome, a dress of leaves with an acorn hat |

**Clothes and how they are shown:** an outfit is simple, two or three things that say what it is (ears, a tummy, a tail), no face on the hood, and not wider than she is. In the window nothing touches its neighbour
(`windowClothes`) and the awning hides nobody's head. The cards on the sheet are as large as in the village, however few there are, and the sheet is only as wide as they need.

**What the meadow's taught:** the front turned well towards where she comes from; one bright door; stones to it; a shop's own page in the sheet (`ISLANDS` in `shopui.js`);
flat cards on a front in the shade need light of their own; check the camera's swing past the shop as a strip.

What the shops share is in `game/shops.js` (`shopShell`, `shopLife`, `shopRoom`); the test is `tests/shops/shop.mjs`, the keepers' drawings side by side `keeper.mjs`, and one thing bought in every shop and put on in every other `every.mjs`.
