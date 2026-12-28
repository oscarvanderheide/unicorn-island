# The surprise: from the paper to the two parcels

Steps 13 and 14 of the fair (`regenboog-fair-plan.md`). It must feel magical: the fairy swings her wand and it gets dark, a moment of confusion, only eyes; then only lights, faster and
faster; then the whole white street; then they turn round one by one, up to the clock; and they bring her the wrapped gifts. Magical, never frightening, and no flashing.

Built in `game/fair-fairy.js` (`give`, `surprise`: the film and its times), `game/fair-dark.js` (the dark with eyes and pools of light; the colour that walks down the
street), `game/fair-street.js` (`reveal`), `game/fair-square.js` (`stage`, `turnOne`, `turn`, `come`, `push`). Test: `ONLY=give|break node cdp.mjs tests/t-fair-square.mjs`, with `AT=20,33,40`
for pictures at those seconds after both have come to their places.

**One thing at a time.** Each beat has one thing to look at, and each light leads the eye to the next. The lights come on by themselves: no star or spark flies from one to the other.

**Two climbs, each with a breath before its top.** What builds up starts slow, with room between, and comes closer and closer together. Then nothing for a moment, and then the largest one.
What is still to come is not shown before: while the lights come on there is nothing to see but lights.

| Seconds | What there is to see | What there is to hear |
| --- | --- | --- |
| 0 | near by: at 1.5 the wand's first wave only turns her own boots pink. She looks at them, and the girl laughs. At 4.6 the wand goes up again, and the roll rises with it | hiccup, a giggle, whirr |
| 6.4 | **she swings it:** the roll is off, up the street, and with the same swing the dark closes in round the star on her wand. Only that star is left; pop, out. Black | whoosh, a harp down, pop |
| 9.3 | the girl's eyes: left, right. At 11 the fairy's | |
| 12 | they look up the street, and go a little to and fro with the scissors | the parcels are being wrapped: three long cuts of scissors through paper and a short one; from 14.5 paper folded over and creased, three times; a giggle, a small neigh |
| 18.5 | everybody's eyes, a pair at a time, and all of them look at the girl | a note for every other pair |
| 22 | all shut. Black, and quiet | a giggle |
| 23.4 | **the lights, and only the lights.** A lantern, and another, and another, and another. She follows them with her eyes | a note each, rising; a click |
| 26.6 | the lamps on the string, quicker | up the scale |
| 29.2 | window by window up the street, left and right by turns, quicker and quicker till they run | up the scale, to the top |
| 34 | the last light: the sleeping face of the clock. Then nothing for a breath | one chord |
| 35.8 | **the dark lifts:** the whole street, still white, everybody with their backs to her. Time to look | a wide chord, a giggle |
| 38 | **they turn round, one by one,** the nearest first, each with the houses beside it: colour comes up the street from us to the town hall. The first two with time to look at them, the last three close together. The picture comes a little nearer | a short trumpet call for each, every one higher |
| 44.6 | only the town hall is still white. The picture goes up to the clock: one eye, both eyes, and a breath | two ticks |
| 47.6 | **it strikes.** The moustache springs up, the hall is in colour. The picture stays on it for a second and a half, then goes wide | fanfare, cheering |
| 51.2 | when it has been looked at, they all come to her. The two parcels hop down the steps and down the middle, the elephant and the zebra behind them; the lion trots in with the parrot. The picture comes nearer with them | accordion |
| 56 | they stand round her, the parcels in the middle, for nearly three seconds | cheering |

- **The seconds** are the constants above `surprise` in `fair-fairy.js`; how far the colour is after each of them has turned is `TO`, beside them.
- **In the dark they change places:** the elephant and the zebra go to the town hall, the kangaroo and the hippo clear of everybody's way. Nobody walks through the girl.
- **While it is white it stays white:** the lamps and windows shine on blank paper. The colour is kept for when they turn round.
- **It can be broken off** (the story book, leaving): the street is at once as the step of the story says. A save made during it opens at the two parcels, with everybody round them.
- **The unwrapping:** one tear every 1.9 seconds by itself, faster with taps. When the second one is out, they look at each other for a moment, and then they run. Without a tap each parcel opens by itself after 22 seconds.
- **The hug:** first the two sisters, then the unicorn, each in turn (`reunite`). It has a clock of its own; the film's stands still meanwhile. Test: `t-fair-hug.mjs`, every frame of it, in both orders of
  unwrapping (`ORDER`), with either girl (`WHO`), also on a slow phone (`SLOW=40`).
- **None of these films can hold her:** each has a longest time (`most`), and then the story stands where the film would have left it.
