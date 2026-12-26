# The fair: the first play-through (rough version, `5257727`)

Played once from the beach boat to the idea at the cliff by taps on what is in the picture, at normal speed, looking at every step; boarding, closing and reopening, and the witch tried apart. What belongs to it: [the plan](regenboog-fair-plan.md).

**Verdict.** The story runs from beginning to end and is clear nearly everywhere. Keep as they are, do not rebuild: the doors with the eyes, the paint and the footprints, the dark with the eyes and the colour after it, the ribbon, the ride with
the star, the cliff with the whale and the parrot. The weak spots are the moment the sister and the unicorn come back, a few taps that do nothing, and what there is to do afterwards.

## A. Mend first (stops her, or leaves her not knowing)

| # | Step | What is seen | What it should be | Piece |
| --- | --- | --- | --- | --- |
| A1 | 16 | Whoever stands behind the boat on the rails is hidden by it, and taps on the boat do nothing: 20 seconds of waiting, and five taps, nothing. The hull answers in a few spots only; elsewhere the girl, sister or unicorn behind it take the tap | Any tap on or close round the boat starts the ride, from wherever she stands: one simple tap box round boat (and cart), before the figures. Nobody stands behind it by herself | 4 |
| A2 | 3 | One tap on the green in the jungle and she stands behind the big leaves, completely out of sight, for as long as you like. The bubble then hangs over a bush | Ground behind plants that are taller than she is cannot be walked on (or the plants stand further back). She is always to be seen | 1 |
| A3 | 9 | The paper's edge curls up after some 18 seconds, on the side of the horse. On her way to the horse she steps on the edge and it rolls up: the pogo stick is missed. While she prints, the horse is a sliver at the right edge, or not in the picture | The horse stands in the picture from the start, on the near left side of the sheet. The edge curls only after the horse has stamped some five stars, or after 60 seconds. Walking over the edge never rolls it, a tap on it does | 3 |
| A4 | 20 | After the splash there is sea, a boat and a jetty. The castle is not in the picture. In 20 seconds nothing says where to go. The sister is missing when the game is opened here | After the splash the picture opens to the north until castle and mama's stars are in it, then glides back. When they lie still, the unicorn looks there, her star glows, and after 8 seconds a bubble: mama with the empty spot. Sister beside the boat | 0, 6 |
| A5 | 20 | A tap on the water just behind the boat walks her to the end of the planks beside the boat, and there it stops. That is most likely also what the two unexplained misses were: the test tapped at height 0.3, the boat floats at -0.62 | On the jetty: a tap near the boat, or on the sea beyond it, gets her in (`boat.js`; `mobileTarget` on the boat's group, since `spotAt` in `paper.js` seems to remember its old place) | 0 |
| A6 | 14 | With the unicorn's parcel opened first, the button to change sisters appears while the other sister is still wrapped. A tap on it puts her on the square while her ponytail sticks out of the parcel: the same girl twice | The button only when both are out. `fair.together()` ends being alone at the first parcel (`stepAlone` in `paper.js`) | 0, 2 |
| A7 | 27 | At the forest's jetty the unicorn is set down beside the planks, over the water, and stays there: the witch's film plays without her | She steps out onto the planks, at every jetty. Likely `boat.js`, about line 764: `uni.x = girl.x - 0.8`, always west of the girl | 0 |

## B. The heart of it (it works, but the great moment is small)

| # | Step | What is seen | What it should be | Piece |
| --- | --- | --- | --- | --- |
| B1 | 14 | The two parcels stand far off, as high as a thumbnail, among ten other figures. They look like toy horses on a stick. Out they come, side by side, no hug to be seen | When the colour is there the camera glides close: only the two parcels, the girl and the fairy. Each a fat round **parcel** in white paper full of her own prints, big purple bow, one ponytail or tail sticking out, wriggling. Then the three together, close by | 2 |
| B2 | 10 to 14 | The roll in her arms is blank white, so nobody sees that the parcels are *her* paper | Her prints and stars are on the outside of the roll, large, and the same ones on the parcels and round the boat | 3, 2 |
| B3 | 13 | The girl keeps the roll in her arms through the whole film; after the dark it is gone | The fairy takes it and hugs it, before the first wave | 2 |
| B4 | 7 | In the fairy's film the girl is cut off at the bottom: only the top of her head. The bubble is cream on cream | Girl, fairy and sheet all whole in the picture; a clear edge round the cloud | 2 |
| B5 | 11 | The roll sticks in something at the left edge that does not read as a door; the little bottle is lost against it | The camera turns to the door: the round opening whole in the picture, the roll plainly too fat for it. The bottle twice as large | 3 |
| B6 | after 14 | Only the merry-go-round (turns), wheel, maypole and flamingos answer a little. Nothing to *do*, and that is what should bring them back in | Priority of all finishing: the gumball machine with the ball bath as they play now (only the top of a machine is to be seen, behind the merry-go-round); riding on the merry-go-round; sitting in the big wheel | 2, 5 |

## C. Finishing

- **1.** The throw into the sky: camera, girl, unicorn and star jump in one frame. A hard-edged bright blue block stands in the haze on the horizon just before it. (0)
- **1.** From up there the white fair is seen quite clearly. Haze or steam over it, so that the doors keep their secret. (0)
- **4.** No snake yet: his stone is empty. (1)
- **6.** Through the tiny door she stands at the very bottom of the picture, feet cut off. The merry-go-round and the white figures hardly answer a tap: bigger rock, a clear giggle. (2)
- **7 to 8.** A tap on the fairy at the open stage door does nothing for the girl. Let it send her in. (2)
- **11.** At the big roll no help to be seen in 20 seconds. (3)
- **13.** Her boots turning pink cannot be seen from so far. A closer picture, or her whole dress. (2)
- **15.** A tap on the last parcel from across the garden opens it at once; the rest of the ribbon stays or is gone. First tap: she walks there along the ribbon, winding. (5, 4)
- **16.** The boat bursting out has no moment of its own: hold the picture on it, all three hop for joy; about a second later a tap may count. (4)
- **17.** Along the north it is sea and castle for 8 seconds. Fine as a first sight of the castle, but show the lit fair once more on the last climb. (4)
- **18.** After the star is taken it cannot be made out round the unicorn's neck. (4)
- **Garden.** She walks on top of the pond and stands inside the wheel. Keep her out, or let her wade. (5)
- **21.** A dolphin leaps through the boat at the cliff (`onWay` in `voyage.js` does not know the cliff). (6)
- **21.** Around (150, 44) in the world the rails of the ride stand right in front of the boat. (6)
- **24.** Up there the three are small and half behind mist, mama far off. Closer, and mama twice as large. (6)
- **27.** To the forest it is over a minute of rowing with nothing pointing there. The feather in her hair could stream that way, or the witch on her broom be seen far off over the forest. (6)
- **Opened again.** At `party` she stands right in front of the fairy; at `done` it is day instead of evening. (0)
- **Together.** Unicorn and sister walk through each other, at the bridge and at the reunion. Getting into the boat again, both jump 1 to 4 steps in one frame. (0)
- **The beach.** The boat rows straight through the line of floats. (0)
- **Top left** the potion bottle lies over the bell and the edge of the doors. (1: move the bell a little to the right)

## Not checked

A real phone. The sounds. Boarding after a ride in the cart. The castle's island during a flight (on foot, from four places, no cliff is to be seen). The first rings were rowed at three times the speed. The last stretch to the forest was not rowed.

Good: every step is kept after closing and reopening, she stands somewhere sensible, and fast wrong taps lock nothing. No page errors, one warning about a colour at each load.

# The finished version, played through (bbf03673)

From the beach to the witch in one go, no story-stopper. A1 to A7 and B1 to B6 above are solved.

## Looks wrong

- **After the feather, landing at the forest's own jetty.** The parrot flies off for good the moment she lands, seventeen steps short of the witch, whose house is not in sight. `guide` in `fair-cliff.js` asks how far along his way she is, and from that jetty the nearest point is the end of it. Let him go only when she is really near the end. Along the village he does lead all the way. (6)
- **After the feather, in the village.** He waits right above grandma's bench: a tap on him sat her down beside grandma. A next tap gets her off. Let the way pass further from the bench. (6)
- **After the feather, at the sleeping trees in the forest.** She stands at the left edge and he hangs outside the picture. A tap at the edge brings both back. Keep him nearer there. (6)
- **The square, the strip right of the big doors** (about 2.6 to 4.5, 26.5 in the set). A tap at the bottom of the picture takes her there, and wall and plants hide her completely. The wall sinks only up to z 26.3 in `fair-doors.js`, the floor goes on. A tap elsewhere brings her back. (1)

## Can wait

- The fairy and the lit stage door lie half under the sun and moon button. (2)
- The unicorn stands through the edge of the merry-go-round during the ride. (5)
- The same boy three times: two at the maypole, one at the ball bath. (5)
- A tap on a white figure rocks it for a second, small to see from this far. (2)
- From the ride's north side the blank backs of the houses show. (4)
- The last hill took 16 taps, 10 the time before. (4)
- The game opened again between the feather and the forest: her sister is not in the boat. (6)

## Not checked

A real phone, the sounds, boarding after a ride in the cart. The rings, the rowing and part of the cliff were played at two or three times the speed, the forest jetty from a jump in the story book.

# The street and the barn, played through (511c3026)

From the jungle to the idea of the witch, at normal speed, with jumps between the parts. Left out: the end of the street and the streams of paint, both being replaced. No story-stopper. Every part is clear at a glance.

## Mend

- **Jungle: the parrot can stay invisible.** Over the grass south of the path, `greet()` in `fair-jungle.js` sets `met = true` and returns early (she is more than 4.5 away) while `hid` stays `true`. His notes are heard and seen, he himself never. Likely: `hid = false` there too. (1)
- **Barn: she disappears into the side walls.** West she stops at x 7.3, the wall stands at 7.6: she is gone behind it. East she stops at 22.4, in the wall, half visible. Stop her about 0.4 inside. Back wall, hanging paper and cutter hold. (3)
- **Barn: she walks out of the picture at the front.** The shot `werkplaats` hardly follows her (`fx` 0.35, `fz` 0.3): at (14, 22.4) she is under the lower edge, at (23.4, 21) past the right one, and she can go on to z 26.4. Follow her more there, or end the floor at about z 21. (3)
- **Parade: walking along is not noticed.** She walks more than twice as fast as they march, so to stay with them she has to stop again and again, and `along` runs back each time she stands: kept close to them for ten seconds it never got above 0.2, and 1.2 is needed for the hopping and the confetti. Count it as walking along when she has stayed near one of them for some two seconds and has moved about a step in that time. (2)

## Can wait

- When nobody taps, the first parcel opens by itself after 22 seconds and the second only 10 seconds later. Give the second as long as the first, or a child who is still looking misses unwrapping it. (2)
- When the elephant fetches popcorn he stands behind the cart, almost hidden. (2)

## Leave as it is

The lonely jungle and the leaves opening onto the doors; everybody round the parcels; the hug; the ribbon through the garden to the boat; the ride with castle and star; the whale, mama over the edge, the feather. The way from the garden back to the street takes two taps and the bridge shows where it is.

## Not checked

A real phone, the sounds, the rowing to the forest and the walk to the witch's hut.

# On a pretend phone, and what was still open

The whole story, sideways (750 x 313) by mouse and upright (390 x 664) with touches that slip a little: `tests/t-fair-story.mjs` (`UP=1 FINGER=1`). Every place, the glitter jar, several fingers at once, her sister and the pace: `tests/t-fair-phone.mjs`.

| What was wrong | Now |
| --- | --- |
| Upright, after the bell, neither she nor the tiny door was in the picture: the story stopped there | the shots at the doors have an `up` of their own (`game/fair-doors.js`), and upright she keeps the jungle's picture before the doors |
| Upright the gate to the garden stood outside the picture of the street | the picture is wider there |
| Upright the lion vanished on the lawn before the doors as he went home | he trots on through the doors and through the jungle to his own place |
| The mole's window took taps meant for the garden's gate right beside it | it answers only where it is drawn |
| A tap on the ground where her sister stands did nothing but make her sister dance | low on her sister or just beside her, with that ground a way off, she walks there as well |
| On the path behind the hedge, which sinks away for her, taps on the path went to the elephant under the ground | she walks on |
| The seals of the beach were heard on every island: splashes and thuds out of nowhere, also in the films | only near their rock |
| Among the balls six islands are in view, and all were worked out in every picture | far islands every third picture, not in films or toys (`drawStage` in `game/paper.js`) |

Pictures a second with a processor four times as slow, before and after: village 24, 27; garden 22, 29; standing in the ball pit 16, 20; wading through it 13, 16; street 22, 24. Now and then one picture takes half a second, in the garden and in the pit.

Sounds: `tests/tools/film-clip.mjs` writes down when each one starts, `tests/tools/film-sounds.mjs` puts the picture of that moment beside it. In all eleven films each sound belongs to what is seen.

## Not checked

A real phone, and how fast its graphics chip is: only the processor was slowed down. How anything sounds.
