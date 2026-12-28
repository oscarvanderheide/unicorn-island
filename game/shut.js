// Ground that is closed for good because nobody would see her there: behind the houses in the village, behind the farm's
// barns. What closes it is always something drawn (a hedge, a fence); this keeps her from coming down in it from the air.
import { inPoly } from './kit.js';

/** the ground inside `outline` [[x, z], ...] is nowhere to stand: walls, strip by strip */
export function shut(S, outline) {
  const xs = outline.map(p => p[0]),
    zs = outline.map(p => p[1]),
    D = 0.6;
  for (let z = Math.min(...zs) + D / 2; z < Math.max(...zs); z += D) {
    let from = null;
    for (let x = Math.min(...xs); x < Math.max(...xs) + 0.4; x += 0.2) {
      const inside = inPoly(outline, x, z);
      if (inside && from === null) from = x;
      if (inside || from === null) continue;
      S.wall((from + x - 0.2) / 2, z, (x - 0.2 - from) / 2, D / 2);
      from = null;
    }
  }
}
