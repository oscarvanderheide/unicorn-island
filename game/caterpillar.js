// Caterpillars creeping over the forest floor (Oscar, 2026-12-22: "as a bit more variation between the squirrels and the
// ladybugs"). Each inches along its own small round: it humps its middle up, draws its tail in, stretches out again. A
// tap: it curls up and wiggles a moment, then goes on. Paper, like the ladybugs (ladybug.js).
import { piece, ink, C, E } from './cut.js';

/** frames: 0 stretched out, 1 half drawn in, 2 humped, 3 curled up. Its head is to the right */
const COLOURS = [
  ['#9dc45a', '#86ad48', '#f2c65c'],
  ['#efb34a', '#d99a37', '#8d5a9a'],
  ['#b99ae0', '#a283cc', '#f2a7c0']
];
const SEGS = [
  [
    [26, 66],
    [46, 66],
    [66, 66],
    [86, 66],
    [106, 66]
  ],
  [
    [40, 66],
    [53, 56],
    [69, 50],
    [86, 58],
    [102, 66]
  ],
  [
    [54, 66],
    [58, 49],
    [72, 38],
    [88, 49],
    [96, 66]
  ],
  [
    [58, 64],
    [56, 46],
    [72, 36],
    [88, 46],
    [86, 64]
  ]
];
const spec = c => ({
  w: 140,
  h: 84,
  size: 0.24,
  frames: 4,
  thing: true,
  draw(g, frame) {
    const [body, dark, spot] = COLOURS[c],
      at = SEGS[frame];
    at.forEach(([x, y], i) => {
      if (frame !== 3) piece(g, '#4a3b3f', C(x - 3, y + 8, x - 5, y + 16, 3), 0.3);
      piece(g, i % 2 ? dark : body, E(x, y, 14, 14), 0.6);
      ink(g, spot, E(x, y - 6, 3.6, 3.6));
    });
    const [hx, hy] = at[4];
    for (const [dx, tx] of [
      [3, -1],
      [14, 20]
    ]) {
      piece(g, '#4a3b3f', C(hx + dx, hy - 18, hx + tx, hy - 34, 1.8), 0.2);
      piece(g, spot, E(hx + tx, hy - 35, 4, 4), 0.3);
    }
    piece(g, body, E(hx + 9, hy - 8, 17, 16), 0.7);
    ink(g, '#382632', E(hx + 9, hy - 11, 2.6, 3.4));
    ink(g, '#382632', E(hx + 19, hy - 11, 2.6, 3.4));
    ink(g, '#e98f8f', E(hx + 22, hy - 3, 4, 2.6));
  }
});

/** one caterpillar round (cx, cz) (the set's measure), `radius` wide; gives back its step */
export function caterpillar(S, i, cx, cz, radius) {
  const f = S.figure('rups' + i, spec(i % COLOURS.length)),
    [x, z] = S.at([cx, cz]);
  let angle = i * 2.3,
    age = i * 0.37,
    curled = 0;
  const way = i % 2 ? 1 : -1;
  f.x = x + radius * Math.cos(angle);
  f.z = z + radius * 0.7 * Math.sin(angle);
  f.act = () => f.setFrame(curled > 0 ? 3 : [0, 1, 2, 1][Math.floor(age * 3.2) % 4]);
  f.onTap = () => {
    curled = 2.2;
    f.hopV = 1.8;
    S.sfx.tune('E5 C5', 'musicbox', 0.12, 0.2);
  };
  return dt => {
    if (S.where() !== 'bos') return;
    if (curled > 0) {
      curled -= dt;
      f.tilt = Math.sin(curled * 16) * 0.12 * Math.min(1, curled);
      return;
    }
    f.tilt = 0;
    age += dt;
    // (it moves while it draws itself in and while it stretches, not all the time: that is what makes it creep)
    const push = [1.6, 0.2, 1.6, 0.6][Math.floor(age * 3.2) % 4];
    angle += (way * dt * 0.11 * push) / radius;
    const nx = x + radius * Math.cos(angle),
      nz = z + radius * 0.7 * Math.sin(angle);
    if (Math.abs(nx - f.x) > 0.0005) f.face = nx > f.x ? 1 : -1;
    f.x = nx;
    f.z = nz;
    f.floatY = f.y = (S.heightAt(nx, nz) ?? 0) + 0.02;
  };
}
