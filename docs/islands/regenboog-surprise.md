# The surprise: from the paper to the two parcels

Steps 13 and 14 of the fair (`regenboog-fair-plan.md`). It must feel magical: the lights go out, a moment of confusion, only eyes; then lights one by one, working up to a climax in
which everything and everybody turns round, comes to the girl and brings her the wrapped gifts. Magical, never frightening, and no flashing.

Built in `game/fair-fairy.js` (`give`, `surprise`: the film and its times), `game/fair-dark.js` (the dark with eyes and pools of light; the colour that walks down the
street), `game/fair-street.js` (`reveal`), `game/fair-square.js` (`stage`, `turn`, `come`, `push`). Test: `ONLY=give|break node cdp.mjs tests/t-fair-square.mjs`, with `AT=20,33,37`
for pictures at those seconds after both have come to their places.

**One thing at a time.** Each beat has one thing to look at, and each light leads the eye to the next. The lights come on by themselves: no star or spark flies from one to the other.

| Seconds | What there is to see | What there is to hear |
| --- | --- | --- |
| 0 | near by: at 1.5 the wand's first wave only turns her own boots pink. She looks at them, and the girl laughs. At 5.7 the second one, and the roll leaps up and away, up the street, to the two under their covers | hiccup, a giggle, whirr |
| 6.6 | the lights go out. Black, and for a second nothing | three notes down |
| 8.2 | the girl's eyes: left, right. At 10.2 the fairy's | |
| 11.3 | they look up the street, and go a little to and fro with the scissors | the parcels are being wrapped: three long cuts of scissors through paper and a short one; from 13.9 paper folded over and creased, three times; a giggle, a small neigh |
| 18.2 | everybody's eyes, a pair at a time, and all of them look at the girl | a note for every other pair |
| 22.2 | all shut. Black, and quiet | a giggle |
| 23.7 | the lantern beside the girl, the one opposite, the two further on: a warm pool on the white street under each. She follows them with her eyes | C, E, G, C |
| 26.9 | along the string of lights, lamp by lamp | up the scale |
| 28.7 | up the street, and on both sides the windows light up, row by row. All of it is still white | a chord for each row, each one higher |
| 32.2 | the town hall is the last dark thing. The picture goes up to the clock: light falls on its face; one eye, both eyes, and a breath | a G, two ticks |
| 36 | **it strikes.** The moustache springs up, the hall is in colour. The picture stays on it for a second, then goes wide: the colour runs down the street towards us, house by house and stone by stone. Everybody turns round as it reaches them | fanfare, cheering |
| 40.3 | when all of it is in colour and has been looked at, they all come to her. The two parcels hop down the steps and down the middle, the elephant and the zebra behind them; the lion trots in with the parrot. The picture comes nearer with them | accordion |
| 45.1 | they stand round her, the parcels in the middle, for nearly three seconds | cheering |

- **The seconds** are the constants above `surprise` in `fair-fairy.js`. How fast the colour comes down (`DOWN`) and how fast everybody turns round (`fair-square.js`, `q.far * 0.18`) belong together.
- **In the dark they change places:** the elephant and the zebra go to the town hall, the kangaroo and the hippo clear of everybody's way. Nobody walks through the girl.
- **While it is white it stays white:** the lamps and windows shine on blank paper. The colour is kept for the clock.
- **It can be broken off** (the story book, leaving): the street is at once as the step of the story says. A save made during it opens at the two parcels, with everybody round them.
- **The unwrapping:** one tear every 1.9 seconds by itself, faster with taps. When the second one is out, they look at each other for a moment, and then they run. Without a tap each parcel opens by itself after 22 seconds.
- **The hug:** first the two sisters, then the unicorn, each in turn (`reunite`). It has a clock of its own; the film's stands still meanwhile. Test: `t-fair-hug.mjs`, every frame of it, in both orders of
  unwrapping (`ORDER`), with either girl (`WHO`), also on a slow phone (`SLOW=40`).
- **None of these films can hold her:** each has a longest time (`most`), and then the story stands where the film would have left it.
