// The square of the fair (docs/islands/regenboog-fair-plan.md, steps 6 and 14): paving, a ring of fronts, the merry-go-round, and
// everybody who came to surprise her. Until the surprise all of it is blank white card, seen from the back and held up with a
// strut and a piece of tape: what she pushes answers once and stands still again, and now and then somebody giggles.
//   fronts       five along the north, the biggest one the gumball machine; three down each side, zigzag, so that they look at the
//                square and at the camera; low boards further south, where the camera looks over them
//   stage door   in the east row, set aslant so that she sees right into it from the square
//   merry-go-round   white: half a turn, three slow notes. In colour a ride, her sister on the next horse; a tap makes it go faster
//   ball bath    and the small gumball machine beside it: fair-play.js
//   guests       a wobble while they are blank. At the surprise they turn round on their foot, the middle ones first.
//                Who they are and what each does in colour: fair-guests.js
// The fairy's film asks for the wave: fair.parts.square.hold() in the dark, .turn() as the light comes on (fair-fairy.js). Not
// asked for (a save opened after it), they simply stand there in colour.
import { THREE, card, slab, blob, circlePts, paper, whiteEdge } from './kit.js';
import { C as LIMB, P, piece } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { standCard } from './cardfield.js';
import { LINES, SPOTS } from './fair.js';
import { fairPlay } from './fair-play.js';
import { GUESTS, guestActs } from './fair-guests.js';
import { run } from './sister.js';

const TAU = Math.PI * 2,
  ROSE = '#e8798f',
  CREAM = '#fff4e2',
  GOLD = '#f0c04e',
  MINT = '#7fcabb',
  SKY = '#86bfe2',
  LILAC = '#b79be3',
  ORANGE = '#ee9a5c',
  LEAF = '#9ccb7c',
  PLUM = '#5b4358',
  // blank card, a little on the blue side: the light here is yellow
  BLANK = '#f4f5fb',
  WOOD = '#cbb38f',
  TAPE = '#8fc4d8',
  BALLS = [ROSE, SKY, GOLD, MINT, LILAC, ORANGE];
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1]
];
const rect = (x0, z0, x1, z1) => box(x0, z0, x1, z1);
export function square(S, fair) {
  const { sfx, root, girl } = S,
    F = LINES.fronts;
  const at = (g, x, z, turn = 0) => {
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    return g;
  };
  const put = (g, pts, col, z, y = 0, x = 0, t = 0.06) => {
    const m = card(pts, t, paper(col), whiteEdge);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  /** the coloured group and its blank back: another group, that only shows while the fair is white */
  const twoSided = (g, back) => {
    const w = fair.twin(g);
    w.clear();
    back(w);
    root.add(g, w);
    S.glue(g);
    S.glue(w);
    return w;
  };
  const strut = (g, x, h, z = 0.3) => {
    put(g, [[-0.16, 0], [0.16, 0], [0.1, h], [-0.1, h]], WOOD, z, 0, x);
    put(g, box(-0.36, 0, 0.36, 0.24), TAPE, z + 0.05, h - 0.2, x);
  };

  /* ---------------- the ground: cool and empty while it is white, rose rings after ---------------- */
  const [cx, cz] = SPOTS.carousel;
  const ground = (base, ring) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.add(slab(rect(F.west + 0.1, F.north, F.x + 0.6, LINES.wall.z - 0.5), 0.026, 0.006, paper(base), whiteEdge));
    for (const [i, r] of [7.6, 7.35, 5.7, 5.45, 3.9, 3.65].entries())
      g.add(slab(blob(cx, cz + 0.6, r, r * 0.88, 812, 64, 0.01), 0.03 + i * 0.003, 0.003, paper(i % 2 ? base : ring), whiteEdge));
    root.add(g);
    S.glue(g);
    return g;
  };
  const floorWhite = ground('#c9cddb', '#dde0ea'),
    floorGay = ground('#f1d9d6', '#e7a9b4');

  /* ---------------- the fronts ---------------- */
  // what each of them sells, on a round sign on its roof: [colour, outline, how far in front]
  const heart = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * TAU;
      return [0.02 * 16 * Math.sin(a) ** 3, 0.02 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
    }),
    spike = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => [Math.sin((i / n) * Math.PI) * (i % 2 ? b : a), Math.cos((i / n) * Math.PI) * (i % 2 ? b : a)]),
    disc = (r, x = 0, y = 0) => circlePts(r, 11, 20).map(([a, b]) => [a + x, b + y]);
  const SELLS = {
    ice: [['#d9a05c', [[-0.17, -0.02], [0.17, -0.02], [0, -0.38]], 0], ['#f7a8bd', disc(0.19, 0, 0.1), 0.02], ['#fff4e2', disc(0.13, 0.03, 0.25), 0.04], ['#d9546a', disc(0.05, 0.04, 0.37), 0.06]],
    balloon: [[SKY, disc(0.17, -0.15, 0.1), 0], [GOLD, disc(0.17, 0.15, 0.12), 0.02], [ROSE, disc(0.18, 0, 0.2), 0.04], [PLUM, [[-0.015, 0.03], [0.015, 0.03], [0.02, -0.36], [-0.02, -0.36]], 0.01]],
    star: [[GOLD, spike(5, 0.37, 0.17), 0]],
    cake: [['#c98a5a', box(-0.28, -0.3, 0.28, -0.02), 0], ['#f7a8bd', [[-0.31, -0.06], [0.31, -0.06], [0.26, 0.12], [-0.26, 0.12]], 0.02], ['#fff4e2', box(-0.03, 0.1, 0.03, 0.28), 0.03], [ORANGE, disc(0.055, 0, 0.32), 0.04]],
    flower: [[LILAC, spike(8, 0.36, 0.2), 0], [GOLD, disc(0.12), 0.03]],
    fish: [[ORANGE, [[-0.34, 0.02], [-0.12, 0.2], [0.12, 0.14], [0.32, 0.24], [0.25, 0], [0.32, -0.22], [0.12, -0.12], [-0.12, -0.18]], 0], [PLUM, disc(0.035, -0.18, 0.05), 0.03]],
    lolly: [['#fff4e2', box(-0.03, -0.4, 0.03, 0), 0], [ROSE, disc(0.24, 0, 0.12), 0.02], ['#fff4e2', disc(0.16, 0.01, 0.12), 0.04], [ROSE, disc(0.08, 0, 0.12), 0.06]],
    heart: [['#d9546a', heart, 0]],
    ball: [[MINT, disc(0.32), 0], ['#fff4e2', [[-0.31, 0.07], [0.31, 0.07], [0.31, -0.07], [-0.31, -0.07]], 0.02], [ROSE, disc(0.11), 0.04]],
    moon: [[GOLD, disc(0.32), 0], ['#7d8cc4', disc(0.27, 0.14, 0.06), 0.02]]
  };
  /** a shop front `w` wide and `h` high */
  const shop = (w, h, wall, roof, trim, door, sells) => {
    const g = new THREE.Group(),
      a = w / 2 - 0.12,
      eave = h * 0.66,
      n = 7;
    put(g, box(-a, 0, a, eave + 0.1), wall, 0, 0, 0, 0.12);
    // a counter under a striped awning, and a door beside it
    const dx = door * a * 0.56,
      cw = a * 0.98,
      sx = -door * (a - cw / 2 - 0.16);
    put(g, [[-0.42, 0], [0.42, 0], [0.42, 1.25], [0, 1.62], [-0.42, 1.25]], PLUM, 0.08, 0, dx);
    put(g, box(-0.34, 0, 0.34, 1.2), trim, 0.12, 0, dx);
    put(g, circlePts(0.06, 5, 10), CREAM, 0.17, 0.6, dx + 0.2);
    put(g, box(-cw / 2, 0.72, cw / 2, 1.5), PLUM, 0.08, 0, sx);
    put(g, box(-cw / 2 - 0.08, 0.6, cw / 2 + 0.08, 0.76), CREAM, 0.16, 0, sx);
    for (let i = 0; i < n; i++) {
      const s = (cw + 0.3) / n,
        x = sx - (cw + 0.3) / 2 + s * (i + 0.5);
      put(
        g,
        [[-s / 2, 0.06], [-s * 0.3, -0.04], [s * 0.3, -0.04], [s / 2, 0.06], [s / 2, 0.5], [-s / 2, 0.5]],
        i % 2 ? CREAM : roof,
        0.2,
        1.42,
        x
      );
    }
    // the roof, its row of scallops
    put(g, [[-a - 0.14, eave], [a + 0.14, eave], [a * 0.72, h], [-a * 0.72, h]], roof, 0.1);
    const m = Math.round((2 * a + 0.2) / 0.34);
    for (let i = 0; i < m; i++) put(g, circlePts(0.19, 7, 14), CREAM, 0.16, eave, -a - 0.1 + ((2 * a + 0.2) * (i + 0.5)) / m);
    put(g, circlePts(0.52, 17, 26), trim, 0.2, eave + 0.6);
    put(g, circlePts(0.45, 18, 26), sells === 'moon' ? '#7d8cc4' : CREAM, 0.24, eave + 0.6);
    for (const [col, pts, z] of SELLS[sells]) put(g, pts, col, 0.29 + z, eave + 0.6, 0, 0.03);
    return g;
  };
  const shopBack = (w, h) => g => {
    const a = w / 2 - 0.12,
      e = h * 0.66;
    put(g, [[-a, 0], [a, 0], [a, e], [a + 0.14, e], [a * 0.72, h], [-a * 0.72, h], [-a - 0.14, e], [-a, e]], BLANK, 0, 0, 0, 0.12);
    strut(g, -a * 0.45, 1.7);
    strut(g, a * 0.45, 1.7);
  };
  const stand = (g, back, x, z, turn = 0) => {
    at(g, x, z, turn);
    twoSided(g, back);
  };
  const w = (F.x - F.west) / 5;
  for (const [i, h, wall, roof, trim, door, sells] of [
    [0, 3.4, '#d9c8f3', '#8f77cf', ROSE, -1, 'balloon'],
    [1, 3.8, '#f8dfa0', ORANGE, MINT, -1, 'ice'],
    [3, 3.8, '#bfe6da', '#4fae9d', ORANGE, 1, 'cake'],
    [4, 3.4, '#f7c6ae', '#d9605e', SKY, 1, 'fish']
  ])
    stand(shop(w, h, wall, roof, trim, door, sells), shopBack(w, h), F.west + w * (i + 0.5), F.north);
  // the gumball machine: a red foot, a globe full of balls, a gold knob and the hatch they roll out of
  {
    const g = new THREE.Group(),
      R = 1.62,
      gy = 2.95,
      foot = [[-1.45, 0], [1.45, 0], [1.05, 1.75], [-1.05, 1.75]];
    put(g, foot, '#d9546a', 0, 0, 0, 0.14);
    put(g, circlePts(R, 9, 40), '#cfe6ee', 0.06, gy);
    for (let i = 0; i < 46; i++) {
      const r = Math.sqrt((i + 0.5) / 46) * (R - 0.22),
        a = i * 2.4,
        y = Math.sin(a) * r;
      if (y > R * 0.42) continue;
      put(g, circlePts(0.21, 20 + (i % 5), 14), BALLS[i % 6], 0.11 + (i % 3) * 0.02, gy + y, Math.cos(a) * r, 0.03);
    }
    put(g, box(-1.2, 1.55, 1.2, 1.82), GOLD, 0.16);
    put(g, [[-0.85, 0], [0.85, 0], [0.55, 0.42], [-0.55, 0.42]], GOLD, 0.12, gy + R - 0.14);
    put(g, circlePts(0.34, 31, 20), GOLD, 0.16, 1.02, 0);
    put(g, box(-0.3, -0.07, 0.3, 0.07), CREAM, 0.22, 1.02, 0);
    put(g, [[-0.42, 0.06], [0.42, 0.06], [0.42, 0.42], [0.2, 0.58], [-0.2, 0.58], [-0.42, 0.42]], PLUM, 0.12);
    stand(
      g,
      b => {
        put(b, foot, BLANK, 0, 0, 0, 0.12);
        put(b, circlePts(R, 9, 40), BLANK, 0.02, gy);
        strut(b, 0, 2.5);
      },
      F.west + w * 2.5,
      F.north + 0.1
    );
  }
  // down both sides, zigzag: each looks at the square and at us
  const SLANT = Math.PI / 3,
    doorTop = SPOTS.stage[1] - LINES.stage.wide / 2,
    deep = (doorTop - F.north) / 3,
    sw = deep / Math.sin(SLANT);
  for (const [s, i, h, wall, roof, trim, sells] of [
    [1, 0, 3.4, '#cfe3f4', '#5e8fc4', GOLD, 'moon'],
    [1, 1, 3.6, '#f6cfd8', '#cf5f86', MINT, 'heart'],
    [1, 2, 3.3, '#dcebc0', '#7fae58', ROSE, 'lolly'],
    [-1, 0, 3.4, '#f7c6ae', '#d9605e', GOLD, 'star'],
    [-1, 1, 3.6, '#bfe6da', '#4fae9d', LILAC, 'flower'],
    [-1, 2, 3.3, '#f6cfd8', '#cf5f86', SKY, 'ball']
  ]) {
    const z = F.north + deep * (i + 0.5),
      // (all of them on her side of the line: behind it is the canal, and the workshop)
      x = s > 0 ? F.x - 0.25 : F.west + (sw / 2) * Math.cos(SLANT) + 0.05;
    stand(shop(sw, h, wall, roof, trim, s, sells), shopBack(sw, h), x, z, -s * SLANT);
  }
  // further south low boards: the camera looks over them
  const boards = (x0, z0, x1, z1, h) => {
    const long = Math.hypot(x1 - x0, z1 - z0),
      n = Math.round(long / 0.62),
      s = long / n,
      turn = -Math.atan2(z1 - z0, x1 - x0);
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) put(g, [[-s / 2, 0], [s / 2, 0], [s / 2, h], [0, h + 0.18], [-s / 2, h]], i % 2 ? CREAM : ROSE, 0, 0, s * (i + 0.5));
    stand(
      g,
      b => {
        put(b, box(0, 0, long, h + 0.1), BLANK, 0);
      },
      x0,
      z0,
      turn
    );
  };
  boards(F.x + 0.7, doorTop + LINES.stage.wide, F.x + 0.1, LINES.wall.z - 0.6, 2.0);
  boards(F.west + 0.12, SPOTS.bridge[1] + LINES.bridge.wide / 2 + 0.1, F.west + 0.12, LINES.wall.z - 0.6, 1.1);

  /* the stage door: aslant in the row, an arch and one leaf that swings right round and lies flat along the boards */
  const [dx, dz] = SPOTS.stage,
    HOLE = 0.8,
    TOP = 2.0,
    SKEW = -0.82,
    arch = (r, y) => [
      [-r, 0],
      [r, 0],
      [r, y - r * 0.55],
      [r * 0.72, y - r * 0.14],
      [0, y],
      [-r * 0.72, y - r * 0.14],
      [-r, y - r * 0.55]
    ];
  const frame = (wall, edge) => {
    const g = new THREE.Group();
    g.add(card([[-1.05, 0], [1.05, 0], [1.05, 2.5], [0, 2.85], [-1.05, 2.5]], 0.12, paper(wall), whiteEdge, [arch(HOLE, TOP)]));
    if (edge) g.add(card(arch(HOLE + 0.14, TOP + 0.14), 0.06, paper(edge), whiteEdge, [arch(HOLE, TOP)]));
    g.children.at(-1).position.z = edge ? 0.09 : 0;
    g.userData.walkIn = true;
    return at(g, dx, dz, SKEW);
  };
  {
    const g = frame('#e9d3f2', GOLD),
      b = frame(BLANK, '#d5d9e6');
    const t = fair.twin(g);
    t.clear();
    t.add(...b.children);
    t.userData.walkIn = true;
    root.add(g, t);
  }
  const leaf = new THREE.Group();
  leaf.userData.live = leaf.userData.walkIn = leaf.userData.tapWhenVisible = true;
  leaf.position.set(dx + HOLE * Math.cos(SKEW), 0, dz - HOLE * Math.sin(SKEW));
  {
    const pts = arch(HOLE - 0.03, TOP - 0.03).map(([x, y]) => [x - HOLE, y]);
    // blank on the side of the square; on the inside it was never white: warm yellow, with splashes of paint
    put(leaf, pts, BLANK, 0.03, 0, 0, 0.05);
    put(leaf, circlePts(0.09, 3, 14), WOOD, 0.08, 0.95, -HOLE * 1.65);
    put(leaf, pts, '#f3bf4f', -0.03, 0, 0, 0.05);
    for (const [x, y, r, c] of [
      [-0.45, 1.3, 0.2, SKY],
      [-1.05, 0.85, 0.24, ROSE],
      [-0.5, 0.5, 0.15, MINT]
    ])
      put(leaf, blob(0, 0, r, r * 0.85, 40 + r * 100, 20, 0.14), c, -0.075, y, x, 0.03);
  }
  root.add(leaf);
  // warm light that falls out of it, and a few spots of paint on the sill
  const light = new THREE.Group();
  light.userData.live = light.userData.walkIn = true;
  {
    const m = new THREE.Mesh(
      slab([[0.75, -0.7], [0.75, 0.85], [-2.7, 2.5], [-3.3, -0.2]], 0.056, 0.002, paper(GOLD), whiteEdge).geometry,
      new THREE.MeshBasicMaterial({ color: '#ffe08c', transparent: true, opacity: 0.8, depthWrite: false })
    );
    light.add(m);
    for (const [x, z, r, c] of [
      [-0.5, 0.35, 0.26, SKY],
      [-1.2, 0.95, 0.2, ROSE],
      [-1.55, 0.3, 0.14, MINT],
      [-0.2, -0.2, 0.15, ROSE]
    ])
      light.add(slab(blob(x, z, r, r * 0.8, 60 + r * 100, 22, 0.16), 0.062, 0.004, paper(c), paper(c)));
  }
  root.add(at(light, dx, dz));
  let swing = 0;
  const throughDoor = () => {
    if (!fair.gate('stage')) return sfx.knock();
    const [x, z] = S.at([dx + 2.2, dz]);
    S.walkThen(x, z, () => {}, 0.5);
  };
  S.tap(leaf, throughDoor, 'toneeldeur');

  /* ---------------- the merry-go-round ---------------- */
  const wheel = new THREE.Group(),
    N = 12,
    RIM = 2.75,
    EAVE = 2.85,
    PEAK = 4.2;
  wheel.add(slab(circlePts(2.4, 841, 36), 0.24, 0.24, paper(MINT), whiteEdge));
  wheel.add(slab(circlePts(1.95, 843, 36), 0.26, 0.02, paper('#a9ded2'), whiteEdge));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, EAVE + 0.3, 8), paper(CREAM));
  post.position.y = (EAVE + 0.3) / 2;
  post.castShadow = true;
  wheel.add(post);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU,
      half = RIM * Math.tan(Math.PI / N),
      leg = Math.hypot(RIM, PEAK - EAVE),
      seg = new THREE.Group(),
      tilt = Math.atan2(RIM, PEAK - EAVE);
    // a strip of the tent, from the rim up to the top, and its scallop
    const strip = card([[-half, 0], [half, 0], [0.02, leg], [-0.02, leg]], 0.04, paper(i % 2 ? CREAM : ROSE), whiteEdge);
    strip.position.set(0, EAVE, RIM);
    strip.rotation.x = -tilt;
    const hem = card(
      [[-half, 0.02], [-half, -0.12], [-half * 0.6, -0.34], [0, -0.42], [half * 0.6, -0.34], [half, -0.12], [half, 0.02]],
      0.04,
      paper(i % 2 ? ROSE : GOLD),
      whiteEdge
    );
    hem.position.set(0, EAVE, RIM + 0.02);
    const bulb = card(circlePts(0.09, 3, 10), 0.04, paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: 0.8 } }), whiteEdge);
    bulb.position.set(half, EAVE + 0.05, RIM + 0.05);
    seg.add(strip, hem, bulb);
    seg.rotation.y = a;
    wheel.add(seg);
  }
  put(wheel, [[0, 0], [0.05, 0], [0.05, 0.9], [0, 0.9]], WOOD, 0, PEAK - 0.1, -0.02);
  put(wheel, [[0, 0.5], [0.75, 0.68], [0, 0.88]], GOLD, 0, PEAK - 0.1, 0.02);
  // five horses for six places: one has got loose, and hops about in the workshop
  const horses = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 6) * TAU + 0.3,
      pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, EAVE, 6), paper(GOLD)),
      D = ANIMALS2.molenpaard,
      horse = standCard({ ...D, draw: g => D.draw(g, i) }, 0.98);
    pole.position.set(Math.cos(a) * 1.75, EAVE / 2 + 0.2, Math.sin(a) * 1.75);
    pole.castShadow = true;
    horses.push({ a, card: horse, foot: 0.5 + (i % 2) * 0.22 });
    horse.position.set(Math.cos(a) * 1.75, 0.5 + (i % 2) * 0.22, Math.sin(a) * 1.75);
    horse.rotation.y = Math.PI / 2 - a;
    wheel.add(pole, horse);
  }
  at(wheel, cx, cz);
  const wheelWhite = fair.twin(wheel);
  root.add(wheel, wheelWhite);
  S.glue(wheel);
  S.glue(wheelWhite);
  S.solid({ x: cx, z: cz, r: 2.4 });
  // (white: half a turn, three slow notes, and it stands still again. After that it goes round, and a push makes it go faster)
  let push = 0,
    turn = 0,
    notes = 0;
  const tapWheel = () => {
    if (fair.white()) {
      if (push > 0.05) return;
      push = 1;
      notes = 3;
      sfx.boing();
      setTimeout(() => sfx.giggle(), 1100);
    } else {
      const [x, z] = S.at([cx, cz + 3.05]);
      S.walkThen(x, z, ride, 0.7);
    }
  };
  /* a ride on it: up on the horse that comes by, her sister on the next one. A tap makes it go faster; on herself, she gets off as
     soon as she is round at the front */
  const SADDLE = (0.98 * 81) / 182; // how high they sit over the horse's foot
  /** where horse `h` is now: its place in the world, how high its saddle is, and which way it faces */
  const saddle = h => {
    const th = h.a - turn,
      [x, z] = S.at([cx + Math.cos(th) * 1.8, cz + Math.sin(th) * 1.8]);
    return { x, z, y: h.card.position.y + SADDLE, yaw: Math.PI / 2 - th, th };
  };
  /** how far a horse is from the front, going round: 0 .. TAU still to go */
  const togo = h => (((h.a - turn - Math.PI / 2) % TAU) + TAU) % TAU;
  let rides = 0;
  const ride = () => {
    if (S.playing()) return;
    rides++;
    const z = S.zus(),
      riders = [{ who: girl, h: null, k: 0, from: null, off: 0 }];
    if (z && z.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 9) riders.push({ who: z, h: null, k: 0, from: null, off: 0 });
    const [gx, gz] = S.at([cx, cz + 3.05]);
    let t = 0,
      leave = false;
    push = Math.max(push, 0.5);
    S.play({
      name: 'kermismolen',
      rate: 1.6,
      look: S.at([cx, cz + 1]),
      // (from low down: in under the edge of the tent)
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.1, ly: 0.85, span: 8 },
      touch(d) {
        if (t < 1.2) return true;
        if (d < 30) leave = true;
        else {
          push = Math.min(2.4, push + 0.9);
          sfx.chime();
          girl.hopV = 1;
          if (Math.random() < 0.5) sfx.giggle();
        }
        return true;
      },
      step(dt, inp) {
        t += dt;
        // (her unicorn waits beside it)
        if (S.uni) S.uni.busy = true;
        if (inp?.y > 0.5 && t > 1.5) leave = true;
        if (t > 20) leave = true;
        for (const [i, q] of riders.entries()) {
          const f = q.who;
          if (q.done) continue;
          if (!q.h) {
            // (waiting at the front for a horse nobody sits on)
            if (i && !run(f, gx - 0.75, gz + 0.1, dt, 3.6)) {
              if (leave) q.done = true;
              continue;
            }
            f.walking = false;
            f.view = 'back';
            const h = horses.find(h => togo(h) < 0.45 && !riders.some(r => r.h === h));
            if (leave && i) q.done = true;
            else if (h) {
              q.h = h;
              q.from = [f.x, f.z];
              sfx.hop();
            }
            continue;
          }
          const s = saddle(q.h);
          if (q.off) {
            // down again, where she got on
            q.off = Math.min(1, q.off + dt / 0.5);
            const e = q.off;
            f.yaw = null;
            f.poseName = null;
            f.x = s.x + (gx + (i ? -0.8 : 0) - s.x) * e;
            f.z = s.z + (gz - s.z) * e;
            f.lift = s.y * (1 - e) * 0.6 + Math.sin(e * Math.PI) * 0.4;
            f.view = 'front';
            if (e >= 1) {
              f.lift = 0;
              f.hopV = 1.6;
              q.done = true;
              sfx.giggle();
            }
            continue;
          }
          q.k = Math.min(1, q.k + dt / 0.5);
          const e = q.k * q.k * (3 - 2 * q.k);
          f.x = q.from[0] + (s.x - q.from[0]) * e;
          f.z = q.from[1] + (s.z - q.from[1]) * e;
          f.view = 'side';
          f.face = 1;
          f.walking = false;
          f.poseName = q.k < 0.6 ? null : 'ride';
          f.yaw = q.k > 0.6 ? s.yaw : null;
          f.lift = s.y * e + Math.sin(q.k * Math.PI) * 0.4;
          if (q.k >= 1 && !q.up) {
            q.up = true;
            sfx.giggle();
          }
          if (leave && q.k >= 1 && togo(q.h) < 0.5) {
            q.off = 0.01;
            sfx.hop();
          }
        }
        if (!riders.every(q => q.done)) return;
        S.stopPlay();
        if (S.uni) S.uni.busy = false;
        for (const { who: f } of riders) [f.yaw, f.poseName, f.lift, f.walking] = [null, null, 0, false];
      }
    });
  };
  S.tap(wheel, tapWheel, 'kermismolen');
  S.tap(wheelWhite, tapWheel);

  /* ---------------- lamps on strings, from roof to roof ---------------- */
  {
    const g = new THREE.Group(),
      glow = ['#ffe49a', '#ffc2cf', '#c9ecff', '#d9f5c0'].map((c, i) =>
        paper(c, { extra: { emissive: ['#ffcf5c', '#ff8fa8', '#7fc8f0', '#a5dc7c'][i], emissiveIntensity: 0.75 } })
      );
    const X0 = F.west + 0.6,
      X1 = F.x - 0.6,
      swags = 5;
    for (let k = 0; k < swags; k++)
      for (let i = 0; i <= 8; i++) {
        const u = i / 8,
          x = X0 + ((X1 - X0) * (k + u)) / swags,
          y = 2.62 - Math.sin(u * Math.PI) * 0.42;
        if (i < 8) {
          const v = (i + 1) / 8,
            x1 = X0 + ((X1 - X0) * (k + v)) / swags,
            y1 = 2.62 - Math.sin(v * Math.PI) * 0.42,
            s = card(box(0, -0.014, Math.hypot(x1 - x, y1 - y), 0.014), 0.02, paper(PLUM), paper(PLUM));
          s.position.set(x, y, F.north + 0.75);
          s.rotation.z = Math.atan2(y1 - y, x1 - x);
          g.add(s);
        }
        if (i < 8) {
          const b = card(circlePts(0.1, 3 + i, 12), 0.04, glow[(i + k) % 4], whiteEdge);
          b.position.set(x, y - 0.12, F.north + 0.78);
          g.add(b);
        }
      }
    const t = fair.twin(g);
    root.add(g, t);
    S.glue(g);
    S.glue(t);
  }

  /* ---------------- everybody who waits for the surprise ---------------- */
  /** drawing 0: blank, from behind, a strut taped to it; after that its own drawings, one further on */
  const bothSides = (spec, rest) => {
    const bare = fair.blank(spec);
    return {
      ...spec,
      frames: spec.frames + 1,
      still: true,
      front: undefined,
      back: undefined,
      draw(g, f) {
        if (f) return spec.draw(g, f - 1);
        bare.draw(g, rest);
        const { w: W, h: H } = spec,
          k = Math.max(W, H) / 250;
        piece(g, WOOD, P([[W / 2 - 9 * k, H * 0.42], [W / 2 + 9 * k, H * 0.42], [W / 2 + 14 * k, H - 8], [W / 2 - 14 * k, H - 8]]), 0.8);
        piece(g, TAPE, LIMB(W / 2 - 24 * k, H * 0.45, W / 2 + 24 * k, H * 0.43, 8 * k), 0.4);
      }
    };
  };
  const guests = GUESTS.map(([name, spec, [x, z], glad, face]) => {
    const f = S.figure('gast-' + name, bothSides(spec, 0));
    [f.x, f.z] = S.at([x, z]);
    f.face = face;
    const q = { f, glad: glad.map(n => n + 1), far: Math.hypot(x - cx, z - cz - 3), k: 0, wob: 0, joy: 0, shown: -1, peek: 0 };
    f.onTap = () => {
      if (q.k < 1) {
        // (stiff card on a strut: it rocks once, and holds its laugh)
        q.wob = 1;
        f.hopV = 1.3;
        sfx.knock();
        setTimeout(() => sfx.giggle(), 350);
      } else {
        q.joy = 0;
        q.act.tap();
      }
    };
    return q;
  });
  const acts = guestActs(S, fair, guests);
  let held = false,
    wave = -1,
    hush = 16;
  const show = (q, n) => {
    if (q.shown === n) return;
    q.shown = n;
    q.f.setFrame(n);
  };

  fair.parts.square = {
    /** in the dark: they stay blank although the fair is in colour already */
    hold() {
      held = true;
      wave = -1;
    },
    /** the light is on: round they turn */
    turn() {
      wave = 0;
    },
    /** all of them glad, for so long */
    cheer(secs = 3) {
      for (const q of guests) q.joy = secs + q.far * 0.05;
    },
    /** where eyes open in the dark: theirs, and of some more behind the counters */
    eyes: () => [
      ...guests.map(({ f }) => [f.x, f.y + f.H * 0.78, f.z]),
      ...[
        [-11.2, 1.2, 6],
        [-6.6, 1.25, 6],
        [0.4, 1.2, 6],
        [4.6, 1.25, 6]
      ].map(([x, y, z]) => {
        const [a, b] = S.at([x, z]);
        return [a, y, b];
      })
    ]
  };

  const play = fairPlay(S, fair);

  return {
    step(o) {
      const { dt } = o;
      play.step(o);
      const white = fair.white(),
        here = S.where() === 'regenboog';
      if (white) held = false;
      floorWhite.visible = white;
      floorGay.visible = !white;
      // the merry-go-round
      const was = push;
      push = Math.max(0, push - dt * (white ? 0.42 : 0.35));
      if (white && notes && Math.floor(was * 3) !== Math.floor(push * 3)) sfx.note([523, 440, 349][3 - notes--]);
      turn += (white ? push * 2.6 : 0.55 + push) * dt;
      wheel.rotation.y = wheelWhite.rotation.y = turn;
      if (!white) horses.forEach((h, i) => (h.card.position.y = h.foot + 0.1 + Math.sin(turn * 2 + i * 2.5) * 0.1));
      // the stage door
      const open = fair.gate('stage') && !fair.parts.doorWaits;
      swing += ((open ? 1 : 0) - swing) * Math.min(1, dt * 3);
      leaf.rotation.y = SKEW + 2.3 * swing;
      light.visible = swing > 0.25;
      // the guests: blank, or turning round, or in colour
      if (held && wave >= 0) {
        wave += dt;
        if (wave > 2.6) held = false;
      }
      acts.step(dt);
      // (as long as it is white it is still here: no music on the square, hardly any behind the fronts. It comes back with the colour)
      const soft = here && white && fair.past('square') ? (girl.x > S.at([F.x, 0])[0] ? 0.4 : 0) : 1;
      if (window.musicSoft !== soft) window.musicSoft = soft;
      for (const q of guests) {
        q.k = white || (held && wave < 0) ? 0 : held ? Math.max(0, Math.min(1, (wave - q.far * 0.13) / 0.5)) : 1;
        const e = q.k;
        q.f.pose.rotation.y = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI;
        // blank, and behind her back: it has turned a little her way. The moment she looks it stands as still as card
        if (white && here && !S.playing() && fair.at() === 'square') {
          const dx = q.f.x - girl.x,
            dz = q.f.z - girl.z,
            d = Math.hypot(dx, dz) || 1,
            looks = ((girl.dirX || 0) * dx + (girl.dirZ || 0) * dz) / d > 0.1 || !girl.walking;
          if (!looks && d < 11) {
            const to = Math.max(-0.75, Math.min(0.75, -dx * 0.3));
            if (Math.abs(q.peek) < 0.05 && Math.abs(to) > 0.3 && (q.said = (q.said || 0) + 1) < 4) sfx.rustle(0.25);
            q.peek += (to - q.peek) * Math.min(1, dt * 1.6);
          }
          if (q.wob > 0) q.peek *= Math.exp(-dt * 6);
        } else q.peek *= Math.exp(-dt * 3);
        q.f.pose.rotation.y += q.peek;
        q.joy = Math.max(0, q.joy - dt);
        if (held && wave >= 0 && e >= 1 && !q.joy) q.joy = 2.5;
        const does = e >= 1 ? q.act.step(dt) : null;
        if (does !== null) q.f.pose.rotation.y += q.act.me.turn;
        show(q, e < 0.5 ? 0 : does !== null ? does + 1 : q.joy > 0 && !q.act.me.rest ? q.glad[Math.floor(q.joy / 0.34) % 2] : q.act.me.rest + 1);
        if (does !== null) continue;
        q.wob = Math.max(0, q.wob - dt * 0.8);
        q.f.lean = Math.sin(q.wob * 20) * 0.26 * q.wob;
      }
      // now and then one of them cannot hold it
      if (here && white && !S.playing() && girl.z < S.at([0, LINES.wall.z - 1])[1] && girl.x < S.at([F.x, 0])[0]) {
        hush -= dt;
        if (hush < 0) {
          hush = 9 + Math.random() * 8;
          sfx.giggle();
        }
      }
    },
    toys: {
      ...play.toys,
      molen: { state: () => ({ rides, push: +push.toFixed(2), on: S.playing()?.name === 'kermismolen' }), ride },
      plein: {
        state: () => ({ turn: +turn.toFixed(2), white: fair.white(), held, guests: guests.map(q => +q.k.toFixed(1)), acts: guests.map(q => q.act.state()), door: +swing.toFixed(2) })
      }
    },
    spots: { ...play.spots, kermismolen: [cx, 1.4, cz + 1.7], toneeldeur: [dx, 1, dz] }
  };
}
