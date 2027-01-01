# How the game is built

The code's layout and seams, how many islands exist at once and what a frame costs, and how a session works with the tests.

## How it is built

No build step: ES modules, three.js r160 from a CDN.

| File | What it is |
|---|---|
| `game/kit.js` | Paper, card slabs with a cut edge, hand-cut outlines (`blob`, `ribbon` for a winding path), `paper()` shared materials, `sheetOf` |
| `game/paper.js` | The stage: light, lens and film pass, the theatre behind (sky, hills, clouds on threads), she and her unicorn, walking, way-finding, taps, the camera director, toys, doors, sound, the readout |
| `game/lands.js` | Where each set stands in the world (`ORIGIN`), which sets are awake together (`NEAR`), `SPREAD`, the islands' outlines |
| `game/set-*.js` | One file per place: `eiland` (the first test island, kept as the reference picture), `dorp` (village), `bos` (forest), `huis` (the room inside her house). `{ name, build(S) }` |
| `game/props.js` | Things for more than one set: her house, flower beds, the flower in her hand, tufts and wild flowers, windmills, fountain, bench, lantern, log cabin |
| `game/toys.js`, `farm.js`, `picnic.js`, `dog.js`, `critters.js` | The swing and slide; the farm; the picnic; the dog and her ball; the smaller animals |
| `game/cut.js`, `kids.js`, `figures.js`, `animals.js`, `things.js`, `people.js` | Figures: the shapes and the backing card, the sisters as paper dolls, the unicorns, animals, held things, people. Sheets: `figures.html`, `animals.html`, `people.html` |

The seams, each one place in `paper.js`:

- **What is drawn is solid** (`footing.js`, 2026-12-23): the shape of a thing in her way comes from its drawing, on a grid of 0.1. `S.wall` and `S.solid` are for what is not drawn. `userData.walkIn` marks what she walks through, `live` groups are solid where they rest, `sideOn` sets have none. If she turns up where all of this shuts her in (an old save, a landing), it lets her walk out. Check, only in a thorough test: `LONG=1 sh tests/solid.sh`.
- **A set** builds everything under its own group with the toolbox `S`: `floor`, `floorBox` (a floor of height `null` is a hole), `wall`, `solid`, `tap`, `figure`, `lollipop`, `pine`, `sea`, `lamp`, `door`, `play`/`stopPlay`/`walkThen`, `free`, `heightAt`, `move`, `hand`, `head`, `offer`, `glue`, `at`. A set thinks in its own measure; the stage moves what it registers to its place in the world.
- **Gluing.** Everything that stands still is glued into one mesh per kind of paper with its colour in its corners; a thing that moves as a whole (a tree's crown, a windmill's sails) is glued inside its own group (`S.glue`). `paper()` materials are shared and never changed. Whatever moves sits in a group marked `userData.live`.
- **Two real lights, many lamps.** A set describes lamps; the stage gives its two lights to the lit lamps nearest her. Never add or remove a light or throw a material away while playing: the graphics chip rebuilds programs and the game hitches.
- **The camera director.** A set lists shots: a zone on the floor and how to look. Numbers glide. On a bridge the camera looks straight along it. A close, low shot needs a clear way to the camera: plant nothing there.
- **A toy** (`S.play(toy)`) takes her over: the finger belongs to the toy, the camera looks at the toy. One rule for whatever she rides, swings or sits on: **a tap anywhere is more** (a push, a kick, a trick), also on her, and **only the round button bottom right gets her off** (`rideoff.js`; on a keyboard Escape, on a pad ○). A toy gives it `off`, a getter: the function that gets her off, or null while she cannot. With `tip` a paper hand taps beside her until she has done something, in time with the toy where timing helps (trampoline, seesaw). Never call another field of a toy `off`. Things that end by themselves in a moment (the slide, films, the roller coaster) have no button. Test: `RIDES=<names> node cdp.mjs tests/t-ride-off.mjs`. `toy.rest` makes the island's tune come closer.
- **A door** (`S.door`) is a cut between two doors of the same name. Nothing is built at a door.
- **Way-finding.** A tap is a place to go; she takes the straight line if it is free, else a way round. A held finger steers directly. A finger that stayed where it was for less than 0.8 s was a slow tap: she still walks all the way (small children press long). She can never stay stuck: standing where she cannot walk, she steps clear.
- **A door for a small finger.** `S.door(...).byTap = 0.5` says how wide (half) a way through looks. A tap on it, a finger's width beside it, or under it walks her there and through, from whichever side she comes, also when somebody stands on the mat. Every door she walks to gets one; not a door that is only a cut (its zone lies nowhere). With the stick or the keys she goes through only straight on. `S.out(name)` is the same walk for a tap on a thing (a mat). `tests/t-doors.mjs` (`SET=`, `DOOR=`) taps round one, on a phone lying down and upright.
- **Near enough to answer.** `tests/t-shortwalks.mjs` works out for every thing that is tapped, on every island, whether she can get near enough for it to answer. It walks nothing and takes a minute.
- **Figures** are cards with frames. `f.act(tick)` picks the frame in stop-motion steps; `f.lift` and `f.lean` are smooth.
- **A pixel budget** of three million caps what is drawn on big screens.

Traps that have bitten more than once: a `// comment` at the end of a dense one-line statement swallows the rest of the line (put comments on their own line); a test hook's field called `on` is overwritten by `__p.toy()`; `placeAt` in a test puts the unicorn just north of her, on top of whatever is there.

## The world

One world. `?set=dorp` starts her at her own front door.

### How many islands exist at once

All of them, built once at the start (`WORLDS` in `lands.js`: the first test island is a world of its own, everything else is one world). Every set is stepped all the time. A set the camera cannot see is not drawn (its root is hidden: `view.intersectsBox` in the frame loop); without that the far islands cost about 200k triangles at her door. The sea is glued in pieces of 44 by 22 steps, and a piece the camera cannot see is not drawn either. `?set=wei` starts on the meadow with every gate open. A set well outside the picture also keeps its pieces' places instead of having three.js work them all out again every frame (`matrixWorldAutoUpdate` on its root, the scene itself never moves); it wakes 10 steps before it comes into view.

**Where a frame's time goes** (2026-12-03, a MacBook Air M2, headless at window size, `tests/t-paper-perf.mjs`; `FLAGS="--disable-gpu-vsync --disable-frame-rate-limit"` unlocks the frame rate to see the headroom): about 10 ms a frame, and it follows the number of pixels, not the triangles or the game's own code: 1 million pixels 5 ms, 3 million 9.6, 5.3 million 17. Of the lens pass, the 4x multisampling costs 2.7 ms, the half-float picture 1.5, the soft focus's 24 taps 1.6, the mipmaps for the glow 0.8 (`?msaa=`, `?hdr=0`, `?mip=0`, `?dof=0`, `?post=0` to measure). Sharp pixels now skip the taps. The pixel budget (3 million) shrinks by itself when frames keep coming late and grows back after a smooth while (`fitPixels`; the readout says "fitted to the machine"; `?px=3` fixes it). No version since 2026-11-29 was slower than another in headless, standing or walking (`tests/t-paper-perfwalk.mjs`).

**Firefox and the processor** (2026-12-21; the game lagged in Firefox, the Mac's default browser, while headless Chrome said 60). The village had grown to 500 to 700 draws, and the frame was bound by the main thread, not by pixels: 13 ms of script a frame in Chrome and 20 in Firefox, walking in the village. Making one paper drawing (`cutout`) takes 0.3 ms in Chrome and about 5 in Firefox, and three thousand were made ahead, one or more a frame, for a minute and a half. Since then: `drawAhead` makes the drawings of the island she is on first and the other islands' only in frames with time to spare; an island out of sight dozes (its figures and trees; its own step goes on; `?sleep=0` to compare); a figure standing still keeps the floor it stands on (`groundUnder`). `tests/t-paper-doze.mjs` checks the arriving. Judge smoothness by late frames and script time a frame, in Firefox too, with no other test running: an average of 60 in Chrome says little. Simpler shadows are not worth it: at the fountain in Firefox a frame's script takes about 11.5 ms, still 11 to 12.5 with no shadows from parts smaller than 0.45 (260 draws fewer), and 10 with no shadows at all.

### How long the start takes

`node tests/tools/loadtime.mjs <address> [visits]` times it in an empty Chrome: the files coming in, then the cards to play (`SLOW=1` a phone's line and a slower processor, `PROFILE=1` which functions). Do it more than once and by turns with what you compare: other work on the Mac moves it by a second.

- **It is the building, not the download.** The 415 files are in after half a second (2.4 MB; on a later visit only asked whether they changed). Building all the places then takes the rest.
- **Sums asked for every tuft of grass are what costs.** `inPoly` and `edgeDist` are asked seven million times; while the world is built they keep, per square of ground, which sides of an outline are near (`quickOutlines` in `kit.js`), so an outline is not changed any more once it has been asked about. Gluing (`bake`) works with plain numbers. A thought's picture is measured when it is first drawn, not at the start.
- **Faster must not mean different:** compare every piece's corners before and after, with `Math.random` made the same.

### A cool phone

A phone gets warm from the work done for every picture, also while nobody touches it. `sh tests/tools/safari/heat.sh "http://127.0.0.1:<port>/game/?set=dorp&hz=0&heat=still,base,half"` reads what the Mac's own chip uses while the game runs in Safari's engine in a window as large as the phone's (`heat.js` has the names of what it can switch off). Run it alone and by turns with what you compare it with, look only at runs that keep 58 pictures a second or more, and read differences: it is a Mac, not the phone.

- **It goes by the number of pictures.** Half as many a second is about half the power, for the processor and the graphics chip together. Everything else is smaller. So the game draws thirty a second, always, on every screen (`HZ` in `paper.js`): judged smooth enough on a phone, walking too. `?hz=0` draws as many as the screen asks for; measure with it. A test that runs the clock faster gets every picture. So nothing may count pictures as if there were sixty in a second: go by `dt`.
- **The processor uses about twice what the graphics chip does**, so draws and sums per picture count for more than pixels.
- **Only what moved is worked out again, and only shadows that fall into the picture are drawn** (`game/still.js`; `?cull=0` to compare). The sun's sheet of shadows is forty steps wide: in the village 425 pieces were drawn on it and 95 of them could be seen. `tests/t-paper-cull.mjs` draws the same moment both ways: not one dot may differ. That covers standing still at a place, not films, toys and rides: if something is left behind there, look with `?cull=0` first. What it saves: up to a quarter of the processor's power in the village (the numbers jump about), nothing on the graphics chip.
- **Glued pieces are gone past while a picture is drawn** (`glueAside` in `still.js`). `bake` keeps every glued piece hidden where it was, for taps to find: most of the game's 46,000 pieces, and each picture went past all of them on the islands in view. During the drawing they are off their group's list of `children`; at any other time the lists are whole. In milliseconds of the page's own work for one drawing (Chrome, by turns): the meadow 5.4 to 2.4, the village 4.3 to 3.6, the wood 3.1 to 2.6. So glue what is still, also in a new island, and never show, move or hide a glued piece itself: that does nothing.
- **One big sheet of drawings (an atlas) would save little here**, as would gluing the loose, moving pieces. At her door a picture takes 416 drawings: only 34 are still sheets (what an atlas lets other games merge is glued already), 305 are pieces that move by themselves, with 154 different pictures. Not drawing any of those 305 at all, better than any sheet can do, saves a fifth of the page's work in the village, half of what Safari's graphics process uses, and about a tenth of all the power; in the wood, where few move, next to nothing. The pictures in view there are 18 million dots, more than a sheet of 4096 by 4096 holds (64 MB, 85 with its smaller copies), and a sheet cannot let go of the ones out of sight (`letPicturesGo`). If it is ever wanted: a dozen pictures handed over per drawing does the same without a sheet.
- **The soft focus is about a quarter of the graphics chip's power**, on every island. Half as many samples (`?blur=12`) was tried on a phone and liked slightly less.
- **Milliseconds before watts for the processor**: other programs on the Mac move the watts by more than most changes do. Draw the same moment by turns with and without the change (`__p.gfx().draw()`), and compare the faster ones. Wait half a minute after the start: until then `footing.js` is still working out what is solid.
- **Something large is drawn in pieces the camera can leave out.** The forest's grass was one drawing of 165,000 triangles, also from the village; `tallgrass.js` cuts it in squares of twelve steps (smaller ones leave more out but are more draws, and a draw costs the processor about 8 millionths of a second). Give a new field of many cards a `boundingSphere`, not `frustumCulled = false`.

### What an iPhone lets a page have

Safari on an iPhone closes a page that takes too much memory, without a word: it looks like a crash after some seconds of walking. A peak of 1.8 GB in Safari's engine on the Mac runs on an iPhone 17 Pro, 3.4 GB does not. Chrome's own figures say little about it.

- **Measure it** after adding an island or many pictures: `sh tests/tools/safari/run.sh http://127.0.0.1:<port>/game/` (`TOUR=1` goes past the islands, with the music playing). Stay under 1.9 GB in the village and about 2.25 GB after the trip, as the children's version does. Run it alone, twice: two at once, or one run, say nothing about a few hundred MB.
- **Music weighs by its length, not its file size**: unpacked, a minute takes about 15 MB (at the 32,000 samples a second `music.js` unpacks at). Only the last two islands' tracks stay. Never unpack the same file again and again: the browser clears the old copies late, and they pile up.
- **The sea is cut where the camera looks** (`seaPieces`, `cutPiece`): whole, it has four million corners.
- **A picture lets go of its canvas** once the graphics chip has it (`lazyTex`). Ask `t.ahead()` to make one early; `t.image` draws it again. Keep what is read from a picture by its texture, never by its canvas.
- **Only the island she is on is drawn ahead**, and at most 32 MB of pictures nobody has seen (`drawAhead`, `HELD`).
- **What she has left goes again**: the music of every island but the last two (`music.js`), and, when the chip holds more than 26 million pixels, the pictures longest out of sight (`letPicturesGo`). They are drawn again when she comes back; one painted on after it was made stays.
- **The page never starts again straight from the game** (`startOver`): then the old world and the new one are in memory together, 3.1 GB. It goes by way of `again.html`, an empty page, and peaks at 1.7.
- **Closed by Safari while she plays, she goes straight back in** (`noteLife`, and the first script of `index.html`), unless she had played less than half a minute. Each time is written down on the device: `/crashes.html` shows when, where, after how long and how many pictures the chip held. Look there first. The same page shows what became of the last songs the musicians were asked for. An iPhone's sound can be `interrupted` (lock screen, a call, another app) and stays so until it is told to go on: always wake it with `rouse` (music.js), never by looking for `suspended` alone.
- **Nothing is saved before her game is back** (`saving`): the world is built with breaths between, and the save timer runs in them.
- **A set's glued sheets keep only the places of their corners** in the page (`sheetWhenSeen`). Their facings and colours are glued from the hidden pieces when the chip first asks for them, and sheets longest out of the picture go when there are more than 50 MB of them (`letSheetsGo`). So a hidden piece must keep its shape. If the chip loses its memory the game starts again from its save.
- **Pictures drawn before anybody sees them have a limit, in a film too** (`drawAhead`: 32 MB, counted in `HELD`). The eruption once drew the whole fair while the island came up: half a gigabyte in two seconds, just where the iPhone closed the page.
- **The world is built with a breath after every set**, and the title's letters run without the page.

## How to work

- **Tests.** `tests/t-paper-smoke.mjs` is the half-minute look (loads, every named place can be walked to, pictures of a few places: `AT=fountain,swing SET=bos`). `tests/t-paper-play.mjs` has one part per thing to play with (`ONLY=swing|slide|house|dog|animals|farm|forest|flowers|meadow|people|seesaw|plane|beach|rainbow|castle|swim|hook`). `tests/t-paper-look.mjs` guards the first island's picture: run it when the stage's light, lens or gluing changes. `t-paper.mjs` (first island), `t-paper-dorp.mjs`, `t-paper-cross.mjs` are older and longer; the last two still carry places from before the spreading out.
- **How much to test:** the skill `testing`.
- **Helpers** draw figures well from `STYLE.md` and a precise brief: new files only, their own browser port (`PORT=9555`), no commits. Their sheets go to the owner.
- **Phone.** He holds it lying down: 750 by 313 points. He has not yet read the frame rate on the phone with the big world; on his laptop it was 60 after the pixel budget. Watch draws (about 180 at her door now).
