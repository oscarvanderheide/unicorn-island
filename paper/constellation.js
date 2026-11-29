// Her mama in stars: the unicorn's outline as a dot-to-dot picture (Oscar, 2026-11-29: "the constellation self intersects
// and doenst look like a unicorn at all"; then "the horn is not a horn. its not clear it is a unicorn until the unicorn
// appears"). The stars go round her mama's own drawing (figures.js drawGrown, 280 x 284 drawing units, y down, facing
// right) in order, so the lines never cross, and the things that make a unicorn are drawn plainly:
//   the horn     a long thin spike: up from the back of its base to the tip, high above everything, and down to the front
//                of its base (narrow, so it reads as a horn and not as an ear or a head)
//   the head     the forehead, the end of the nose, the mouth, the throat
//   the body     the chest, down the front leg to its hoof (flat at the bottom: two stars) and up its back, the belly, down the hind leg and up, the tail
//                swinging out behind, the rump, the back, the withers
//   the ear      a small peak behind the horn, much lower than the horn's tip
// Used on the mountain by the waterfall (mountain.js) and at the top of the castle's tower (set-kasteeltoren.js).
export const UNICORN_STARS = [
  [247, 0],                                        // the horn's tip
  [237, 74],                                       // the front of the horn's base
  [256, 96], [270, 120], [250, 140], [224, 134],   // the forehead, the end of the nose, the mouth, the throat
  [214, 186],                                      // the chest
  [212, 272], [194, 272], [186, 212],              // the front leg: down to the hoof, its flat bottom, up its back
  [148, 226],                                      // the belly
  [124, 212], [124, 272], [106, 272], [88, 206],   // the hind leg: its front, the hoof's flat bottom, its back
  [22, 236], [42, 184],                            // the tail: its tip, and back up
  [78, 162], [138, 146], [172, 128],               // the rump, the back, the withers
  [192, 86], [198, 48], [222, 70],                 // the mane, the ear's tip, the back of the horn's base
];
/** one note per star: a pentatonic tune going up and coming down again */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const TUNE = [...STEPS, ...STEPS.slice(1, -1).reverse()];
export const STAR_NOTES = UNICORN_STARS.map((_, i) => 523.25 * 2 ** (TUNE[i % TUNE.length] / 12));   // (as long as there are stars)
