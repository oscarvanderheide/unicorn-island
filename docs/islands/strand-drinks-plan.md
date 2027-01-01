# Making drinks at the beach bar

**The blender is in the game, and a drink can be given away; who has an answer of their own is in the list at the end.** The bar becomes a place where the girls make a drink of their own, and the people and animals of the beach each do
something else with it. `game/drinkbar.js` is the scene, `game/owndrink.js` what a drink is, how it mixes and how it is drawn, `game/beach-drinks.js` what happens with it on the sand.
`game/drinkbar.html` opens the scene alone. Tests: `tests/t-strand-drinkbar.mjs` (the scene), `tests/t-strand-drinks.mjs` (on the beach).
The drawings: `ROOD=0 node cdp.mjs tests/t-strand-drinksketch.mjs` (`tests/beachdrinks/sketch.js`; `ONLY=who` draws over a picture of the game, see the top of the test).

## The bar

![behind the bar](strand-drinks-make.jpg)

(This drawing is from before the blender: there the glass was shaken by hand.)

A tap on the bar opens one paper scene over the whole screen, like the [ice cream house](regenboog-icecream.md): behind the counter, looking out over the
sand to the sea. No words, no order, nothing to get right.

**One rule: what she drops in gives the colour, and the button makes it whirl and foam.**

| What she does | What happens |
| --- | --- |
| a tap on a fruit | one piece of it springs out, flies over the rim, falls in and comes to lie on the others; the fruit stays on the counter. Melon red, pineapple yellow, grapes blue, half a coconut white. Eight pieces and it is full: half a coconut comes down on its cord as a lid |
| the large button on the blender | dull until the glass is full; pushed too early, the fruits hop: more of those. Full, it is bright yellow: the pieces tumble and get smaller until none is whole, and their colours run into each other, really mixed: red and yellow orange, yellow and blue green, red and blue lilac, all three berry red, white makes it paler. Held down or pushed again it goes on: the longer, the smoother and the more foam. The crab on the counter dances along |
| goes on and on | pop: the lid flies up, foam shoots out and lands on the crab, who wears it as a hat (a tap, and he is rid of it). The drink is still good, only a little less of it |
| a tap on the straws or the paper umbrellas, once it has been whirled | one lifts out of its jar, swings over the rim and slides in: the straw to the left, the umbrella over the right rim, clear of each other. The umbrella comes folded and springs open there. The next tap: that one goes back and the next one comes. One at a time in the air. Before the lid comes down they go home; before the first whirl they only hop in their jar |
| the green tick | ready: the glass is lifted off the blender, and it is in her fist outside. Dull until something has been whirled |

- **It shows what to do:** the button breathes while there is fruit to whirl, and a paper hand taps a fruit, then the button, until she has done it once.
- **For the youngest:** every tap throws a piece in, filling it is half the fun, and too much is the best joke.
- **For the eldest:** which colours make which, streaks she keeps by stopping early, and what a wild drink does to whom.
- **Shaking the glass by hand was tried and is gone:** nothing showed that it could be shaken. Fruit that squeezed itself out over the glass was creepy.
- **Why this is not the juice machine that was too busy:** one machine, one button, and nothing else moves. The glass is the jug, so nothing has to be poured.
- No arm reaching in. No undo: a drink she does not like is ready at a tap, and the next one begins.

## Who does what with it

![who does what](strand-drinks-who.jpg)

**What she made shows in what they do:** its colour is the colour of it, and the fizz is how wild it gets. Whirled only shortly is the calm version.

| Who | With a fizzy drink | Hardly any foam |
| --- | --- | --- |
| Captain Ko | one sip, a big nod, and the rest goes into his cannon: boom, a cloud of bubbles in her colours over the whole beach | one very large bubble comes out, slowly, and goes plop |
| toddler | gets up, toddles over to the sandcastle and flings it out over it: the castle has that colour, with foam on its towers, until it is jumped flat | the castle gets her streaks as stripes |
| turtle with its captain | two slow sips, eyes wide, and off it shoots on its own bubbles, a round over the sand, the little crab holding on to its hat | it walks its round, one bubble at each step |
| seal by Ko's landing | takes the glass on his nose, tosses it, lets the drink fall into his mouth and catches the glass; then sneezes bubbles | the same without the sneeze |
| lifeguard | drinks, blows her whistle, and out come bubbles, no sound; the swimmers' hands go up for them | one bubble, and she looks into her whistle |
| sunbather | sips on in her sleep; a bubble grows and lifts her book up, pop, and the book drops back on her face | the book goes up and down on a small one |
| the two dancers | their own glasses down, two straws in hers, cheeks full, nose to nose, and then a bump of their heads and laughing | the same |
| the octopus in the mermaid's shell | climbs out of the shell into the glass and sits in it, arms over the rim, the umbrella on his head, until it is empty | the same |
| her sister | fetches one too; they clink, drink, and both have a beard of foam | the same, without the beard |

- Everybody else on dry land drinks it and is glad. Swimmers get nothing: they cannot hold it. The birdwatcher neither: hiding badly is all he does.
- She can drink it herself: a tap on her is a sip, three and it is empty. She has finished it before she swims and before she leaves the island.
- The two dancers keep what they have: for now nothing can be given to them.
- No zoom and no film. All of it has to show in the place's ordinary picture; the top half of the drawing is Captain Ko at his real size.
- Already taken elsewhere, so not used: hiccups (the fairy), a burp (the giant), a tongue in her colours (the ice cream), animals that take on a colour (the chameleon, the wand).

**How an answer of their own is added** (`beach-drinks.js`): the character says `can`, `come` (where she stands for it, so that she hides nothing) and `give`, and
steps through it in their own code. `kit` has the glass for their hands, the juice thrown in an arc, and the bubbles (`drinkbubbles.js`): those burst under a finger, or when one of the
girls or the unicorn walks into them. A tap anywhere on the ship is for Captain Ko, one on the little crab for the turtle.

## What changes at the bar

- The bar keeps its size, its look and its place; the sand between the two palms stays free.
- A tap on the bar or its glass opens the scene; drinking is what she does with her own drink.
- A drink in her hand is put down when she starts to dance, as now with an ice cream.

## In what order

1. **Built:** the blender: fruit in, whirl, foam, pop.
2. **Built:** the drink in her fist, she drinks it, and everybody on land is glad with it.
3. **Built:** Captain Ko, the toddler, the turtle with its captain. One push on the blender's button gives the calm version, a second or a longer one the wild one.
4. The others.
