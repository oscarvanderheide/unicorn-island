// The jungle in front of the fair (docs/islands/regenboog-fair-plan.md, steps 2 to 4): the clearing she falls into, the parrot who
// flies ahead, the winding path to the doors. STAND-INS: flat green shapes, the parrot on three perches.
import { slab, blob, paper, whiteEdge, ribbon } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { bubbleOver } from './bubble.js';
import { SPOTS } from './fair.js';
import { standIn } from './fair.js';

export function jungle(S, fair) {
  const { girl, sfx, root } = S;
  // the path, from the landing in two bends to the doors
  const WAY = [
    SPOTS.landing,
    [4.6, 38.6],
    [0.6, 37.6],
    [-1.2, 35.4],
    [-5.4, 34.4],
    [-7.4, 32.4],
    [-5.6, 30.6],
    [-3.2, 29.4],
    [-2.6, 27.9]
  ];
  root.add(slab(ribbon(WAY, 1.7, 821), 0.02, 0.02, paper('#ecd9ac'), whiteEdge));
  // rock and thicket in the west, down to the sea: no way round
  root.add(
    slab(
      [
        [-20.4, 28.0],
        [-19.6, 31.4],
        [-20.6, 34.8],
        [-19.4, 38.4],
        [-20.2, 43.0],
        [-23.6, 43.2],
        [-28.6, 40.9],
        [-30.8, 36.0],
        [-31.2, 30.6],
        [-31.2, 28.0]
      ],
      1.7,
      1.7,
      paper('#6f8f6c'),
      paper('#7d8a80')
    )
  );
  // leaves at the edges
  for (const [x, z, w, h, c] of [
    [12.4, 34.0, 4.2, 3.2, '#4f8f5f'],
    [15.4, 36.2, 3.6, 2.6, '#3f7d55'],
    [7.6, 32.6, 3.8, 2.6, '#5c9c5e'],
    [2.6, 31.6, 3.4, 2.8, '#4f8f5f'],
    [-11.4, 32.8, 3.8, 3.0, '#4a8a5c'],
    [-15.2, 35.0, 4.4, 3.2, '#3f7d55'],
    [-17.6, 31.4, 3.6, 3.4, '#5c9c5e'],
    [-11.8, 38.0, 2.8, 1.6, '#68a765'],
    [12.6, 39.4, 2.6, 1.4, '#68a765']
  ])
    standIn(S, x, z, w, h, c, { round: true });
  // the snake's stone
  root.add(slab(blob(SPOTS.snake[0], SPOTS.snake[1] - 0.6, 0.7, 0.45, 822, 24), 0.34, 0.34, paper('#a9a49a'), whiteEdge));

  /* the parrot: one bend ahead of her, twice */
  const PERCH = [
      [5.0, 35.6, 1.7],
      [-3.6, 32.8, 1.9],
      [-6.2, 28.9, 1.95]
    ],
    parrot = S.figure('kermispapegaai', ANIMALS2.papegaai),
    missing = bubbleOver(S, 'gedachte-alleen', S.FIGS.baby, 0, 1.15);
  parrot.thing = true;
  for (const [x, z, y] of PERCH.slice(0, 2)) standIn(S, x, z - 0.12, 0.14, y, '#8a6a4c');
  let on = 0,
    from = null,
    t = 0,
    still = 0,
    met = false;
  const put = ([x, z, y]) => {
    [parrot.x, parrot.z] = S.at([x, z]);
    parrot.floatY = parrot.y = y;
  };
  put(PERCH[0]);
  const fly = to => {
    if (from || to === on) return;
    from = PERCH[on];
    on = to;
    t = 0;
    sfx.flutter();
  };
  parrot.onTap = () => {
    parrot.hopV = 2;
    sfx.peep();
    if (fair.past('square')) return;
    if (!met) {
      met = true;
      missing.show(3, girl);
      setTimeout(() => fly(1), 1500);
    } else if (on < 2) fly(on + 1);
  };
  return {
    step({ dt }) {
      missing.step(dt);
      if (from) {
        t += dt / 1.3;
        const k = Math.min(1, t),
          e = k * k * (3 - 2 * k),
          to = PERCH[on];
        put([0, 1, 2].map(i => from[i] + (to[i] - from[i]) * e + (i === 2 ? Math.sin(k * Math.PI) * 1.2 : 0)));
        parrot.face = to[0] < from[0] ? -1 : 1;
        if (k >= 1) from = null;
      }
      if (fair.at() !== 'jungle' || S.where() !== 'regenboog') return;
      // (she comes near: he flies on; she stands still: he calls)
      const [px, pz] = S.at(PERCH[on]),
        d = Math.hypot(girl.x - px, girl.z - pz);
      if (!from && on < 2 && met && d < 2.4) fly(on + 1);
      still = girl.walking ? 0 : still + dt;
      if (still > 6) {
        still = 0;
        parrot.hopV = 2.4;
        sfx.peep();
      }
    },
    toys: { kermispapegaai: { state: () => ({ on, met }) } },
    spots: { kermispapegaai: [PERCH[0][0], PERCH[0][2], PERCH[0][1]] }
  };
}
