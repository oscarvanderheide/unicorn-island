---
name: characters-and-objects
description: Use when creating or changing a character, animal, plant, prop or building in the game, both how it looks (flat paper by default, folded 3D only with a reason) and what it does when touched. Covers style, size, personality and the bar for an interaction. For where it stands use placing-things; before drawing a figure also read docs/STYLE.md.
---

# Making somebody, or something

## Flat paper, unless there is a good reason

**The default is a flat card of cut paper that faces the camera**. It holds for everything that lives, everything she
holds, throws, eats or gives, and for plants, trees, food and small props. **Folded card in three dimensions needs a reason: she walks on it,
round it, into it, or climbs or sits on it.** So mostly buildings, and besides them land, bridges, stairs, fences, the big toys.

- In doubt: would a child pick it up? Then it is flat.
- **Never smooth and round.** Balls, cylinders and cones look like clay or plastic. Folded things have flat sides and crisp edges, six to
  twelve of them. Flat things can turn, too: a rolling ball is a paper disc.
- Water drops, smoke, confetti and stars are loose flat paper. No 3D drops.
- What swims stands just behind a wave of the paper sea (`S.seaCrest`), so that the card hides its lower half, and casts no shadow. Before a wave it hangs over the water.
- One thing is one kind: not half drawn, half folded.
- **Paper is matte.** No pale ovals or streaks as a gleam on leaves, wood or cloth: they make it look like plastic. Light is a flat piece in a lighter tone.
- **Broken is friendly too.** Soft breaks and things a bit crooked; no splinters, points or beams that cross: those frighten.
- Two folded pieces never share a face in one plane, and what floats lies over the crests of the waves: otherwise it flickers.
- The list of borderline cases and what was decided: `docs/plan/look.md`, "Paper or folded card".

## How it looks

Read `docs/STYLE.md` before you draw: few clean pieces, round and chubby, dot eyes, warm dusty colours, held poses. Besides that, what often goes wrong:

- **Everything has to be cut out.** What sticks out (arms, a rod, ears) is a `piece()`, not a printed line, or it is missing from the card.
- Arms are one soft curve, no elbows, and hands do not cover the eyes. An arm is never drawn longer than it is, not in a hug either: whoever cannot reach stands closer.
- Someone lying down lies: crown away from the feet, nose to the sky.
- **One object is one thing.** Every part visibly joins the next: a wheel on its board, a ribbon that runs on under the lid, a bow with its knot and
  tails, a pipe that goes into something. No part floats beside or merely touches another. Draw a thing as one card where it does not have to
  move; where a part moves, show what holds it. Parts of one material get no white edge between them.
- **What she holds or pushes has its grip in her hand, never across her face.** Her fingers close round the grip (both hands where both show), for both girls, standing and walking, at every step. Before it ships, look at it close up in every direction for each girl: a picture of the whole place does not show it.
- **A movement makes sense in every frame.** On a ladder, a seesaw or a slide her feet stand on something and her hands hold something; she never glides up in a standing pose or hangs upright in the air. Give the movement drawings of its own (`klim`, `wip`, `glij` in `kids.js`), let every step have a cause (who pushes, who pulls, what weighs more), and look at it as a strip of a picture every 0.07 s (`tests/film.mjs`), for both girls, before it ships.
- What she can put down lands where she can walk up to it and tap it again, also at the edge of the land.
- **Whoever has a tool really holds it.** Handle and hand are one drawing, the fingers over the handle, nothing across the face, in every pose: at work, walking, startled, lying down. A tool on a card of its own beside the figure comes loose as soon as either moves (`body`'s `hold` in `gnometower.js`).
- **A part of her that has to go before something else** (an arm over the edge of a board) is a drawing of its own on a second card like hers (`fig.drawing`, `supboard.js` layArm), never a loose strip of paper: a strip catches other light than her face and gets stretched.
- **The size it would really have beside the girls** (1.2 and 1.38 tall). A mud tub as big as a finger needs, and not as big as a tub in a garden is, looks out of place. Find the finger's room elsewhere: let it work anywhere round the thing.
- **A new trick does not change who somebody was.** Same size, same place, same drawing, unless that was asked for.
- Each island has its own plants, trees and props (`docs/plan/look.md`). Look there first; do not copy the village's lantern.
- A new figure goes on a sheet beside Anna (`game/animals.html`, `people.html`), and is approved there before it gets a part.

## Who is it?

Before you draw, answer in a line each:

1. **What do they do here all day?** Their work, their spot, what they are waiting for. That gives the pose and the prop.
2. **What is funny or dear about them?** One thing, visible from a distance: a hat with a crab in it, a cat that always goes one roof further.
3. **Why this island?** If they could stand on any other, look on.
4. **Is there somebody already who could do it?** Prefer giving an existing character more over adding one. Fewer, and each richer.

## What they do when touched: the bar

Every character and animal has an interaction of its own: funny, cute, meaningful, or a mix. A hop only fills the world with faces. **No interaction
is better than a stupid one.**

- **It comes from who they are and what is within reach.** If any other animal could do it, it is not good enough. Real behaviour at its own spot, a
  step further with every tap, beats a staged prank: the cat goes to the next roof; it does not push flower pots off.
- **She does something, something follows, and a four-year-old sees why.** The next tap is the next beat of the same joke. Two or three beats, and then back to rest.
- A hop, a sound and a puff of hearts is a greeting. It does not count as an interaction.
- **No joke twice in the world.** Look through `docs/characters.md` first.
- Two of the same animal each get their own. A flock may stay a flock: never single out one of them.
- **Without the unicorn too:** what needs her baby has a version for when there is none yet.
- **It is seen from the area's ordinary picture.** No zoom, no change in the blur, not even after a tap. Make the movement bigger or leave it out.
- **A tap on the ground beside it walks her there.** Only the drawing answers. A figure's margin is a part of its width, so a huge one sets `reach` small, and a box for one of its parts sets `userData.partOf` to the figure (the giant), or it is a wall of invisible taps.
- **Nobody moves because she comes near.** She walks round them. They do not come after her either because she picked something up.
- Everybody can be given something; those answers are shared (`docs/plan/play.md`, "Every gift its own answer") and do not count as their own.

For new characters or a whole island's worth: show the ideas first, let the owner pick, then build. The giant in the meadow is the best in the game; measure by him.

## An object

- **What is it for, and who left it there?** (`placing-things`.) If it only fills a hole, leave the hole.
- It either answers a touch in its own way, or is plainly scenery. Nothing that looks as if you can use it and then does nothing.
- For play: `open-ended-play`. With working parts: `physical-toy-design`.
- What is drawn is solid by itself. What she walks through gets `userData.walkIn = true`.

## When it is done

Look at it in the place's ordinary shot at 750 × 313, next to her, in front of what is really behind it. Two or three taps in the same run show its beats. Then update its row in `docs/characters.md`.
