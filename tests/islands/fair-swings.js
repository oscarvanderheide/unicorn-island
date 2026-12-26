// The swing ride without the game (tests/t-fair-swings-sheet.mjs): ?cast its riders' drawings, else the ride at the speeds `k`
// (0 .. 1), seen as in the garden or (`near`) as when she rides it.
import { cutout, paperCanvas } from '../../game/cut.js';
import { FLIERS } from '../../game/fair-swings-cast.js';
const q = new URLSearchParams(location.search);
if (q.has('cast')) {
  const c = document.body.appendChild(document.createElement('canvas')),
    g = c.getContext('2d'),
    grain = paperCanvas(512, 7);
  [c.width, c.height] = [1500, 960];
  FLIERS.forEach((D, i) => {
    const h = [380, 270, 270][i],
      y = [0, 390, 670][i];
    for (let f = 0; f < 4; f++) g.drawImage(cutout(D.w, D.h, x => D.draw(x, f), grain, 2.4), f * 370 + 10, y, (h * D.w) / D.h, h);
  });
  window.ready = true;
} else (await import('./fair-swings-ride.js')).default(q);
