// Her mama in stars: the unicorn's outline as a dot-to-dot picture (Oscar, 2026-11-29: "the constellation self intersects
// and doenst look like a unicorn at all"). The stars go round her mama's own drawing (figures.js drawGrown, 280 x 284 drawing
// units, y down, facing right) in order, so the lines never cross: the tip of the horn, the forehead, the nose, the chin, the
// chest, down the front leg to its hoof and up its back, the belly, down the hind leg to its hoof and up its back, the tip
// of the tail, the rump, the back, the withers, the ear, and back to the horn. Used on the mountain by the waterfall (mountain.js) and at the top of the castle's
// tower (set-kasteeltoren.js), so it is the same picture both times.
export const UNICORN_STARS = [[240, 24], [230, 82], [266, 120], [240, 142], [216, 186], [204, 272], [184, 214], [146, 226], [122, 214], [116, 272], [88, 206], [24, 230], [78, 162], [138, 146], [176, 128], [198, 50]];
/** one note per star, going up */
export const STAR_NOTES = [523.3, 587.3, 659.3, 698.5, 784, 880, 987.8, 1046.5, 1174.7, 1318.5, 1396.9, 1568, 1760, 1975.5, 2093, 2349.3].map(f => f / (f > 1600 ? 1.5 : 1));
