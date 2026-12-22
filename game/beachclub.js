import { piece, ink, line, E, P, C } from './cut.js';
const ivory = '#fff0cc',
  melon = '#e76d57',
  mint = '#4ba79c',
  sun = '#f8c64e',
  dark = '#362b3b';
function drink(g, x, y) {
  piece(g, ivory, C(x - 13, y - 43, x - 4, y - 42, 2));
  piece(g, ivory, C(x - 4, y - 42, x + 2, y - 14, 2));
  piece(
    g,
    ivory,
    P([
      [x - 15, y - 27],
      [x + 15, y - 27],
      [x + 10, y + 6],
      [x - 10, y + 6]
    ])
  );
  ink(
    g,
    '#f19339',
    P([
      [x - 12, y - 19],
      [x + 12, y - 19],
      [x + 8, y + 3],
      [x - 8, y + 3]
    ])
  );
  piece(g, sun, E(x + 12, y - 26, 9, 9));
  ink(g, ivory, E(x + 12, y - 26, 6, 6));
}
const canopy = {
  w: 560,
  h: 270,
  size: 2.55,
  frames: 1,
  draw(g) {
    for (const x of [36, 524]) piece(g, '#986345', C(x, 40, x, 260, 8));
    piece(
      g,
      '#bd794f',
      P([
        [27, 192],
        [533, 192],
        [533, 265],
        [27, 265]
      ])
    );
    for (let x = 45; x < 530; x += 24) piece(g, '#e1a863', C(x, 197, x, 259, 10));
    piece(g, '#733f38', C(25, 190, 535, 190, 9));
    for (const x of [74, 117, 445, 486]) drink(g, x, 176);
    for (let i = 0; i < 11; i++) {
      const x = 16 + i * 48,
        c = i % 2 ? ivory : melon;
      piece(
        g,
        c,
        P([
          [x, 74],
          [x + 48, 74],
          [x + 48 + (5 - i) * 4, 8],
          [x + (5 - i) * 4, 8]
        ])
      );
      piece(g, c, E(x + 24, 73, 24, 17));
    }
    let prev;
    for (let i = 0; i <= 16; i++) {
      const pt = [36 + i * 30, 90 + 38 * Math.sin((i * Math.PI) / 16)];
      if (prev) piece(g, dark, C(...prev, ...pt, 1.7));
      piece(g, [sun, mint, melon, ivory][i % 4], E(pt[0], pt[1] + 6, 7, 9));
      prev = pt;
    }
  }
};
function dancer(tan, shirt, hair, bun) {
  return {
    w: 210,
    h: 240,
    size: 1.55,
    frames: 4,
    draw(g, f) {
      const sway = [-8, 0, 9, 0][f],
        sip = f === 3,
        hand = sip ? 161 : 174,
        y = sip ? 130 : 153;
      for (const d of [-1, 1]) {
        const foot = 98 + d * 32 + sway,
          up = d * sway > 0 ? 14 : 0;
        piece(g, tan, C(98 + d * 19, 171, foot, 217 - up, 11));
        piece(g, ivory, E(foot + 5, 220 - up, 19, 9));
      }
      piece(g, dark, E(99, 177, 44, 21));
      piece(g, tan, C(70, 126, 37, 142, 10));
      piece(g, tan, C(37, 142, 24, 91 + sway * 3, 11));
      piece(g, tan, E(24, 91 + sway * 3, 14, 15));
      piece(g, tan, C(118, 132, hand, y, 12));
      piece(g, shirt, E(98 + sway / 2, 143, 49, 39));
      for (const [a, b] of [
        [74, 135],
        [94, 158],
        [117, 131],
        [128, 161],
        [61, 157]
      ]) {
        for (let i = 0; i < 5; i++)
          ink(g, ivory, E(a + sway / 2 + 6 * Math.cos(i * 1.257), b + 6 * Math.sin(i * 1.257), 4, 4));
        ink(g, sun, E(a + sway / 2, b, 3, 3));
      }
      g.save();
      g.translate(sway, Math.abs(sway) * 0.4);
      if (bun) piece(g, hair, E(70, 28, 26, 22));
      piece(g, hair, E(92, 70, 53, 49));
      piece(g, tan, E(105, 79, 47, 43));
      piece(g, tan, E(59, 83, 12, 12));
      piece(g, hair, E(82, 44, 39, 20));
      if (!bun) {
        piece(g, sun, E(93, 39, 43, 26));
        piece(g, ivory, E(100, 48, 69, 9));
      }
      piece(g, dark, C(61, 70, 151, 70, 4));
      for (const a of [97, 137]) {
        piece(g, dark, E(a, 75, 18, 16));
        line(g, '#96bbc5', 3, [
          [a - 8, 75],
          [a - 2, 68]
        ]);
      }
      piece(g, tan, E(119, 87, 9, 7));
      if (sip) ink(g, dark, E(128, 101, 5, 5));
      else
        line(g, dark, 3, [
          [107, 99],
          [114, 105],
          [123, 106],
          [131, 101]
        ]);
      g.restore();
      drink(g, hand, y);
      piece(g, tan, E(hand - 10, y, 12, 10));
    }
  };
}
/** the bar and the two who dance before it. One music: `guitar` (the guitarist beside it, folk.js) plays, and they dance to
 *  her; a tap on a dancer or on the bar asks her for her song */
export function beachClub(S, guitar) {
  const music = () => guitar.state().playing;
  const play = () => guitar.f.onTap();
  function place(name, spec, x, z) {
    const f = S.figure(name, spec);
    [f.x, f.z] = S.at([x, z]);
    f.face = x > 0 ? -1 : 1;
    f.thing = true;
    f.onTap = play;
    return f;
  }
  place('strandbar', canopy, 0, -6.8);
  for (let i = -2; i <= 2; i++) S.solid({ x: i, z: -6.8, r: 0.55, of: ['strandbar'] });
  const pair = [
    place('salsa', dancer('#ae6245', mint, dark, true), -1.24, -5.27),
    place('rumba', dancer('#e8aa78', melon, '#794430', false), 1.24, -5.27)
  ];
  pair.forEach((f, i) => {
    S.solid({ x: i ? 1.24 : -1.24, z: -5.27, r: 0.31, of: [f.name] });
    f.act = tick => f.setFrame((Math.floor(tick / (music() ? 3 : 6)) + i) % 4);
  });
  return { step() {}, state: () => ({ music: music() }) };
}
