// The town hall that closes off the fair's street (docs/islands/regenboog-townhall.md): four steps, a blue door, a balcony, and a tower with
// a clock that has a face. Its two hands are its moustache.
//   white      the clock sleeps: eyes shut, the moustache hanging straight down. A tap: one eye opens and looks at her, three slow notes,
//              the moustache lifts a little and sinks back
//   surprise   its eyes are the biggest and the highest in the dark; as the light comes the moustache springs up and it strikes
//   a tap      on clock or balcony, in colour: the moustache spins, a bell, the two little doors fly open, and paper figures of the street's own
//              guests march from one to the other behind the rail. Each time something else goes a little wrong (GOES)
//   the door   a knock: the letter flap opens, two eyes, and shut again
//   the steps  a note each
//   the theatre after the surprise the house grows and its front folds aside, two leaves each way: behind it is the stage (fair-theatre.js), under
//              balcony and clock. From then on there is no door to knock at, but a curtain (`fair.parts.hall.open(k)`)
// Nothing is saved, and it never strikes by itself. `hallSteps(S)`: the floors of the steps, asked for before the ground's.
import { THREE, card, circlePts, paper, whiteEdge } from './kit.js';
import { partCard } from './cardfield.js';
import { FOLK } from './fair-folk.js';
import { SPOTS } from './fair.js';

const TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  WALL = '#f3dcb4',
  ROSE = '#e8798f',
  GOLD = '#f0c04e',
  PLUM = '#5b4358',
  BLUE = '#4f8fb8',
  BROWN = '#7a4a32',
  BLANK = '#f4f5fb',
  DARK = '#8f97b0',
  // the drawing's measure to the world's
  K = 0.9,
  // the steps: how many, how high and how deep, how wide the lowest is and how much each one gives up
  STEPS = 4,
  UP = 0.17,
  DEEP = 0.42,
  BROAD = 4.6,
  LESS = 0.32,
  // (the highest one is a landing: room to stand before the door)
  LAND = 0.42,
  FOOT = STEPS * UP,
  // the balcony's floor over the foot, and the line behind the rail they march along, from door to door
  BALCONY = 2.7,
  LINE = 0.36,
  DOOR = 2.1,
  // how much it grows for the stage, and where its front has its two folds: at the outer pillars, and between door and window
  GROWS = 1,
  SIDE = 2.59,
  FOLD = 1.295;
const [HX, HZ] = SPOTS.hall;
const box = (x0, y0, x1, y1) => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ],
  arc = (cx, cy, r, a0, a1, n = 18) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }),
  arch = (r, h) => [[-r, 0], [r, 0], ...arc(0, h, r, 0, Math.PI)],
  soft = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** step `i` from below: [x0, z0, x1, z1] in the set's measure, and its height */
const tread = i => {
  const w = ((BROAD - i * LESS) / 2) * K;
  return [HX - w, HZ - 0.1, HX + w, HZ + ((STEPS - i) * DEEP + LAND) * K, (i + 1) * UP * K];
};
/** the floors of the steps, the highest first (the first floor that holds a spot counts) */
export function hallSteps(S) {
  for (let i = STEPS - 1; i >= 0; i--) {
    const [x0, z0, x1, z1, h] = tread(i);
    S.floorBox(h, x0, z0, x1, z1);
  }
}

/** who marches, in this order: [drawing, how high, its two drawings] */
const MARCH = [
  ['olifant', 0.98, 0, 5],
  ['nijlpaard', 1.08, 0, 6],
  ['zebra', 0.98, 0, 11],
  ['kangoeroe', 1.2, 0, 5],
  ['giraf', 1.5, 0, 18]
];
/** what goes wrong, in turn */
const GOES = ['fat', 'late', 'wrong', 'wave'];

/** `t`: what fair-street.js builds its houses with: { put, as, win, tub, strut, bareTwin } */
export function townhall(S, fair, { put, as, tub, strut, lit, bareTwin }) {
  const { girl, sfx, root } = S;

  /* ---------------- what stands still: in her way, and above her ---------------- */
  const hall = new THREE.Group(),
    solid = new THREE.Group(),
    airy = new THREE.Group();
  airy.userData.walkIn = true;
  hall.add(solid, airy);
  const sub = (g, x, y, z, tilt = 0) => {
    const q = new THREE.Group();
    q.position.set(x, y, z);
    q.rotation.z = tilt;
    g.add(q);
    return q;
  };
  /** a body of folded card, its front at z 0 */
  const body = (g, w, h, d, col) => put(g, box(-w / 2, 0, w / 2, h), col, -d / 2, 0, 0, d, null, paper(col));
  const GLASS = lit('#ffd98a', '#ffb552', 0.6);
  for (let i = 0; i < STEPS; i++) {
    const w = (BROAD - i * LESS) / 2,
      d = (STEPS - i) * DEEP + LAND + 0.1,
      c = i % 2 ? CREAM : '#f7dcc4';
    put(airy, box(-w, 0, w, UP), c, d / 2 - 0.1, i * UP, 0, d, null, paper(c));
  }
  {
    const a = sub(solid, 0, 0, 0),
      b = sub(airy, 0, FOOT - 0.02, 0);
    body(a, 6, FOOT + 2.5, 1.6, WALL);
    put(b, box(-3, 0, 3, 2.5), WALL, 0.03, 0, 0, 0.06);
    for (const x of [-2.75, -1.25, 1.25, 2.75]) {
      put(Math.abs(x) > 2 ? a : b, box(-0.16, 0, 0.16, 2.4 + (Math.abs(x) > 2 ? FOOT : 0)), CREAM, 0.18, 0, x, 0.2);
      put(b, box(-0.24, 0, 0.24, 0.18), CREAM, 0.22, 0, x, 0.26);
      put(b, box(-0.24, 2.24, 0.24, 2.42), CREAM, 0.22, 0, x, 0.26);
    }
    // the door
    put(b, arch(0.8, 1.25), PLUM, 0.08);
    // two pointed windows
    for (const x of [-2, 2]) {
      const w = 0.35,
        h = 1.05,
        tip = (m, up) => [[-w - m, -m], [w + m, -m], [w + m, h * 0.72 + m * 0.5], [0, h + up], [-w - m, h * 0.72 + m * 0.5]];
      put(b, tip(0.08, 0.2), CREAM, 0.08, 0.75, x, 0.05);
      as('win', put(b, tip(0, 0.06), '', 0.11, 0.75, x, 0.04, GLASS));
      put(b, box(-0.025, 0, 0.025, h), CREAM, 0.135, 0.75, x, 0.03);
      put(b, box(-w, 0.42, w, 0.47), CREAM, 0.135, 0.75, x, 0.03);
    }
    upstairs(b);
  }
  /** balcony, little houses and all that stands on the ground floor's top */
  function upstairs(b) {
    const up = sub(b, 0, BALCONY - 0.2, 0);
    put(up, box(-3.15, 0, 3.15, 0.2), CREAM, 0.3, 0, 0, 0.72);
    for (let i = 0; i < 19; i++) put(up, box(-0.04, 0, 0.04, 0.4), CREAM, 0.62, 0.2, -2.97 + i * 0.33, 0.05);
    put(up, box(-3.1, 0, 3.1, 0.08), ROSE, 0.62, 0.58, 0, 0.1);
    // two little houses on it, one a touch lower than the other
    for (const s of [-1, 1]) {
      const d = sub(b, s * DOOR, BALCONY - (s > 0 ? 0.06 : 0), 0, s * -0.02);
      body(d, 1.35, 1.35, 1, '#efb7a4');
      put(d, box(-0.675, 0, 0.675, 1.35), '#efb7a4', 0.02, 0, 0, 0.04);
      put(d, [[-0.85, 0], [0.85, 0], [0, 0.75]], '#cc4f55', -0.44, 1.35, 0, 1.06, null, paper('#cc4f55'));
      put(d, [[-0.85, 0], [0.85, 0], [0, 0.75]], '#cc4f55', 0.12, 1.35, 0, 0.05);
      as('win', put(d, arch(0.4, 0.68), PLUM, 0.05, 0, 0, 0.03));
    }
    for (const x of [-2.2, 2.2]) strut(b, x, 2.6, -1.75);
  }
  // the tower, a bit crooked, and the clock's plate
  const TILT = 0.03,
    FACE = [0, 2.12, 0.1];
  function clockTower(airy) {
    const tower = sub(airy, 0, FOOT + 2.4, -0.25, TILT);
  body(tower, 2.3, 3.3, 1.5, WALL);
  put(tower, box(-1.15, 0, 1.15, 3.3), WALL, 0.02, 0, 0, 0.05);
  const HAT = [[-1.5, 0], [1.5, 0], [0.16, 1.6], [-0.16, 1.6]];
  put(tower, HAT, '#3f9c8b', -0.72, 3.3, 0, 1.6, null, paper('#3f9c8b'));
  put(tower, HAT, '#3f9c8b', 0.14, 3.3, 0, 0.06);
  for (let i = 0; i < 9; i++) put(tower, circlePts(0.18, i + 3, 12), CREAM, 0.2, 3.3, -1.4 + i * 0.35, 0.05);
  put(tower, box(-0.03, 0, 0.03, 0.55), PLUM, -0.1, 4.85, 0, 0.04);
  put(tower, circlePts(0.16, 5, 16), GOLD, -0.08, 5.45, 0, 0.06);
  const plate = sub(tower, ...FACE);
  put(plate, circlePts(1.02, 41, 44), GOLD, 0, 0, 0, 0.08);
  put(plate, circlePts(0.88, 42, 44), '#fff6e2', 0.06, 0, 0, 0.05);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    put(plate, circlePts(i % 3 ? 0.04 : 0.07, i + 2, 9), i % 3 ? PLUM : ROSE, 0.1, Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.03);
  }
  }
  clockTower(airy);
  // tubs of flowers beside the steps
  const T = 1 / K;
  for (const [x, c] of [[-2.4, ROSE], [2.4, GOLD]]) {
    const g = [sub(solid, x * T, 0, 1.6 * T), sub(airy, x * T, 0, 1.6 * T)];
    for (const q of g) q.scale.setScalar(T * 1.1);
    tub(g, 0, 0, c);
  }

  /* ---------------- the same house as a theatre: in colour only. `grown` goes up out of the ground, the front's four leaves fold ---------------- */
  const wide = new THREE.Group(),
    grown = new THREE.Group(),
    folds = [];
  wide.userData.live = wide.userData.walkIn = grown.userData.live = true;
  wide.visible = false;
  {
    const still = sub(wide, 0, 0, 0);
    still.userData.live = true;
    for (let i = 0; i < STEPS; i++) {
      const w = (BROAD - i * LESS) / 2,
        d = (STEPS - i) * DEEP + LAND + 0.1,
        c = i % 2 ? CREAM : '#f7dcc4';
      put(still, box(-w, 0, w, UP), c, d / 2 - 0.1, i * UP, 0, d, null, paper(c));
    }
    for (const [x, c] of [[-2.75, ROSE], [2.75, GOLD]]) {
      const g = [0, 1].map(() => sub(still, x / K, 0, 2.05 / K));
      for (const q of g) q.scale.setScalar(1.1 / K);
      tub(g, 0, 0, c);
    }
    wide.add(grown);
    const TOP = FOOT + 2.5 + GROWS,
      DEEPER = 2.5,
      NIGHT = '#4a3550';
    for (const s of [-1, 1]) {
      const x = s * (SIDE + 0.205);
      put(grown, box(-0.205, 0, 0.205, TOP), WALL, -DEEPER / 2, 0, x, DEEPER, null, paper(WALL));
      put(grown, box(-0.16, 0, 0.16, TOP - 0.1), CREAM, 0.18, 0, s * 2.75, 0.2);
      put(grown, box(-0.24, 0, 0.24, 0.18), CREAM, 0.22, FOOT, s * 2.75, 0.26);
      put(grown, box(-0.24, 0, 0.24, 0.18), CREAM, 0.22, TOP - 0.28, s * 2.75, 0.26);
      // (lamps up the pillars: a theatre)
      for (let i = 0; i < 6; i++) put(grown, circlePts(0.1, 4, 14), GLASS, 0.31, FOOT + 0.5 + i * 0.46, s * 2.75, 0.04);
      const m = put(grown, box(-DEEPER / 2, 0, DEEPER / 2, TOP), NIGHT, -DEEPER / 2, 0, s * (SIDE - 0.02), 0.03);
      m.rotation.y = Math.PI / 2;
    }
    put(grown, box(-3, 0, 3, TOP), NIGHT, -DEEPER, 0, 0, 0.05);
    put(grown, box(-3, 0, 3, 0.06), NIGHT, -DEEPER / 2, TOP - 0.06, 0, DEEPER);
    for (let i = 0; i < 15; i++) put(grown, circlePts(0.075, 4, 12), GLASS, 0.69, FOOT - 0.02 + BALCONY + GROWS - 0.1, -2.94 + i * 0.42, 0.03);
    const above = sub(grown, 0, GROWS, 0);
    upstairs(sub(above, 0, FOOT - 0.02, 0));
    clockTower(above);
    // the front: from the pillar inwards a leaf with the window, and on it a leaf with half the door
    for (const s of [-1, 1]) {
      const outer = sub(wide, s * SIDE, FOOT - 0.02, 0.05),
        inner = sub(outer, s * (FOLD - SIDE), 0, 0);
      outer.userData.live = inner.userData.live = true;
      const leaf = (g, w) => {
        put(g, box(Math.min(0, -s * w), 0, Math.max(0, -s * w), 2.5), WALL, 0, 0, 0, 0.05);
        // (its upper end slides up behind it as the house grows)
        const m = put(g, box(Math.min(0, -s * w), 0, Math.max(0, -s * w), GROWS), WALL, -0.04, 2.5, 0, 0.04);
        m.userData.live = true;
        return m;
      };
      const tops = [leaf(outer, SIDE - FOLD), leaf(inner, FOLD)],
        x = s * (2 - SIDE),
        tip = (m, up) => [[-0.35 - m, -m], [0.35 + m, -m], [0.35 + m, 0.756 + m * 0.5], [0, 1.05 + up], [-0.35 - m, 0.756 + m * 0.5]];
      put(outer, tip(0.08, 0.2), CREAM, 0.05, 0.75, x, 0.05);
      put(outer, tip(0, 0.06), '', 0.08, 0.75, x, 0.04, GLASS);
      put(inner, box(-0.16, 0, 0.16, 2.4), CREAM, 0.1, 0, s * (1.1 - FOLD), 0.14);
      const half = s < 0 ? [[-0.68, 0], [-0.03, 0], [-0.03, 1.92], ...arc(0, 1.25, 0.68, Math.PI * 0.52, Math.PI)] : [[0.03, 0], [0.68, 0], ...arc(0, 1.25, 0.68, 0, Math.PI * 0.48), [0.03, 1.92]];
      put(inner, half, BLUE, 0.06, 0, -s * FOLD, 0.05);
      put(inner, circlePts(0.07, 3, 10), GOLD, 0.1, 0.62, s * (0.14 - FOLD), 0.04);
      folds.push({ s, outer, inner, tops });
    }
  }

  /* ---------------- what moves: one of each, in colour or blank ---------------- */
  const moves = new THREE.Group(),
    // (what goes up with the house as it grows)
    high = new THREE.Group(),
    dyed = [];
  moves.add(high);
  moves.userData.live = moves.userData.walkIn = true;
  /** `pale`: its colour while the fair is white */
  const part = (g, pts, col, z, y = 0, x = 0, t = 0.04, pale = BLANK, mat = null) => {
    const m = card(pts, t, mat || paper(col), whiteEdge);
    m.position.set(x, y, z);
    g.add(m);
    dyed.push([m, [mat || paper(col), whiteEdge], [paper(pale), pale === BLANK ? whiteEdge : paper(pale)]]);
    return m;
  };
  const tilted = sub(high, 0, FOOT + 2.4, -0.25, TILT),
    face = sub(tilted, ...FACE);
  const eyes = [-1, 1].map(s => {
    const g = sub(face, s * 0.28, 0.27, 0.1);
    part(g, circlePts(0.235, 7, 20), PLUM, 0, 0, 0, 0.02, '#cdd3e2');
    part(g, circlePts(0.205, 7, 20), '#ffffff', 0.02, 0, 0, 0.02);
    const ball = sub(g, 0, 0, 0.045);
    part(ball, circlePts(0.115, 8, 14), PLUM, 0, 0, 0, 0.02, DARK);
    part(ball, circlePts(0.035, 9, 8), '#ffffff', 0.015, 0.045, 0.035, 0.01);
    const lid = part(face, arc(0, 0.09, 0.2, Math.PI * 1.12, Math.PI * 1.88, 10).concat(arc(0, 0.13, 0.2, Math.PI * 1.88, Math.PI * 1.12, 10)), PLUM, 0.11, 0.27, s * 0.28, 0.03, DARK);
    return { g, ball, lid, open: 0, s };
  });
  const hands = [-1, 1].map(s => {
    const g = sub(face, 0, -0.1, 0.17);
    part(
      g,
      [[0, 0.09], [s * 0.2, 0.13], [s * 0.42, 0.1], [s * 0.6, 0.15], [s * 0.74, 0.3], [s * 0.72, 0.08], [s * 0.56, -0.07], [s * 0.3, -0.13], [0, -0.09]],
      BROWN,
      0,
      0,
      0,
      0.05
    );
    return { g, s };
  });
  part(face, circlePts(0.13, 6, 16), ROSE, 0.23, -0.03, 0, 0.05);
  part(face, arc(0, -0.34, 0.2, Math.PI * 1.1, Math.PI * 1.9, 10).concat(arc(0, -0.29, 0.2, Math.PI * 1.9, Math.PI * 1.1, 10)), PLUM, 0.09, 0, 0, 0.02, DARK);
  // the little doors: a leaf each, its hinge on the outer side
  const leaves = [-1, 1].map(s => {
    const g = sub(high, s * (DOOR + 0.4), FOOT - 0.02 + BALCONY - (s > 0 ? 0.06 : 0), 0.09),
      pts = arch(0.38, 0.68).map(([x, y]) => [x - s * 0.4, y]);
    part(g, pts, BLUE, 0, 0, 0, 0.03);
    part(g, circlePts(0.05, 3, 9), GOLD, 0.03, 0.42, -s * 0.66, 0.02);
    return { g, s, open: 0 };
  });
  // the blue door, and in it, over her head, the letter flap: a slot with two eyes in it, and the flap that hangs before it
  const door = sub(moves, 0, FOOT - 0.02, 0);
  part(door, [[-0.68, 0], [-0.03, 0], [-0.03, 1.92], ...arc(0, 1.25, 0.68, Math.PI * 0.52, Math.PI)], BLUE, 0.13, 0, 0, 0.05);
  part(door, [[0.03, 0], [0.68, 0], ...arc(0, 1.25, 0.68, 0, Math.PI * 0.48), [0.03, 1.92]], BLUE, 0.13, 0, 0, 0.05);
  for (const x of [-0.14, 0.14]) part(door, circlePts(0.07, 3, 10), GOLD, 0.18, 0.62, x, 0.04);
  const slot = sub(door, 0, 1.42, 0.17);
  part(slot, box(-0.4, -0.15, 0.4, 0.15), GOLD, 0, 0, 0, 0.02);
  part(slot, box(-0.33, -0.1, 0.33, 0.1), '#2e2433', 0.012, 0, 0, 0.02, DARK);
  const peeper = sub(slot, 0, 0, 0.03);
  for (const x of [-0.12, 0.12]) {
    part(peeper, circlePts(0.075, 5, 14), '#ffffff', 0, 0, x, 0.01);
    part(peeper, circlePts(0.035, 6, 10), PLUM, 0.01, 0, x, 0.01);
  }
  const flap = sub(slot, 0, 0.1, 0.05);
  part(flap, box(-0.36, -0.22, 0.36, 0), GOLD, 0, 0, 0, 0.03);
  peeper.visible = false;

  const bare = bareTwin(hall),
    all = [hall, bare, moves, wide];
  for (const g of all) {
    g.position.set(HX, 0, HZ);
    g.scale.setScalar(K);
  }

  /* ---------------- the paper figures ---------------- */
  const row = MARCH.map(([name, high, ...frames]) => {
    const g = sub(high, 0, FOOT - 0.02 + BALCONY, LINE),
      spec = FOLK[name],
      two = frames.map(n => {
        const m = partCard({ ...spec, draw: q => spec.draw(q, n) }, high);
        g.add(m);
        return m;
      });
    g.visible = false;
    return { name, g, two, w: (high * spec.w) / spec.h, x: 0, on: false };
  });


  /* ---------------- what a finger finds: the clock's whole plate, and the balcony with its two little houses ---------------- */
  const unseen = new THREE.MeshBasicMaterial({ visible: false }),
    find = (g, w, h, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), unseen);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
  const plateAt = find(face, 2.1, 2.1, 0, 0, 0.3),
    balcony = find(high, 5.9, 1.5, 0, FOOT + BALCONY + 0.55, 0.7);

  /* ---------------- how it goes ---------------- */
  const [wx, wz] = S.at([HX, HZ]),
    // out of the one door, along the rail, and in at the other
    IN = 0.6,
    LONG = 2 * DOOR + 2 * IN,
    HANG = 1.3;
  let was = null,
    clock = 0,
    // the moustache: how far it hangs, and how fast that changes; and its turn round
    hang = 0,
    hangV = 0,
    spin = 1,
    doze = -1,
    blink = 3,
    knock = -1,
    shows = 0,
    taps = 0,
    step0 = 0,
    show = null;
  const near = () => S.audible(wx, wz, 16);

  /** `goes`: what goes wrong this time, or 'well' */
  const start = goes => {
    if (show) return;
    shows++;
    spin = 0;
    show = { goes, t: 0, hurry: false, beat: 0, line: [], wrong: null, stuck: 0, shoves: 0, wave: 0 };
    let back = 0;
    const list = goes === 'wrong' ? [...row.filter(q => q.name !== 'zebra')] : goes === 'fat' ? row : [...row.slice(1), row[0]];
    list.forEach((q, i) => {
      if (i) back += (q.w + list[i - 1].w) * 0.5 + 0.16;
      // (the last one overslept)
      if (goes === 'late' && i === list.length - 1) back += 3.4;
      Object.assign(q, { s: -back - 0.5, v: 0, dir: 1, glad: 0, squash: 0, step: Math.random() * 3 });
      show.line.push(q);
    });
    if (goes === 'wrong') {
      const q = row.find(o => o.name === 'zebra');
      Object.assign(q, { s: -1.1, v: 0, dir: -1, glad: 0, squash: 0, step: 0 });
      show.wrong = q;
    }
    if (!near()) return;
    sfx.tune('G5 C5 E5 G4:2', 'harp', 0.2);
    setTimeout(() => near() && show && sfx.tune('C5 E5 G5 E5 F5 A5 G5:2 E5 G5 F5 D5 C5 E5 C5:2', 'musicbox', 0.26), 700);
  };
  const tapClock = () => {
    if (fair.white()) {
      if (doze < 0) doze = 0;
      return;
    }
    if (show) {
      // (they hurry)
      if (!show.hurry) sfx.giggle();
      show.hurry = true;
      return;
    }
    start(GOES[taps++ % GOES.length]);
  };
  const tapDoor = () => {
    const [x, z] = S.at([HX, HZ + 0.55]);
    S.walkThen(
      x,
      z,
      () => {
        sfx.knock();
        setTimeout(() => sfx.knock(), 190);
        // (nobody is awake in there yet)
        if (!fair.white() && knock < 0) knock = 0;
      },
      0.6
    );
  };
  S.tap(plateAt, tapClock, 'stadhuisklok');
  S.tap(balcony, tapClock);
  S.tap(door, tapDoor, 'stadhuisdeur');

  /* the house as a theatre: 0 as it always was, 1 grown and open (fair-theatre.js says how far, every frame) */
  let opened = 0;
  fair.parts.hall = {
    open(k) {
      opened = k;
      const up = soft(clamp(k / 0.5, 0, 1)),
        out = soft(clamp((k - 0.5) / 0.5, 0, 1));
      wide.visible = k > 0;
      door.visible = !k;
      high.position.y = GROWS * up;
      grown.position.y = GROWS * (up - 1);
      for (const { s, outer, inner, tops } of folds) {
        outer.rotation.y = s * 1.75 * out;
        inner.rotation.y = -s * 3.0 * out;
        for (const m of tops) m.position.y = 2.5 + GROWS * (up - 1);
      }
    },
    /** the bell: the moustache once round */
    strike() {
      spin = 0;
      if (near()) sfx.tune('G5 C5 E5 G4:2', 'harp', 0.2);
    }
  };

  /** how far `q` has come along the balcony, west to east */
  const xOf = q => (q.dir > 0 ? -1 : 1) * (DOOR + IN - clamp(q.s, 0, LONG));
  const stand = q => {
    const s = q.s,
      inside = s <= 0.02 || s >= LONG - 0.02;
    q.g.visible = !inside;
    if (inside) return;
    // (0 in the doorway .. 1 out on the balcony: they turn as they come through)
    const k = soft(clamp(Math.min(s, LONG - s) / IN, 0, 1)),
      along = clamp(s - IN, 0, 2 * DOOR) - DOOR,
      coming = s < LONG / 2;
    q.g.position.x = along * q.dir;
    q.g.position.z = -0.55 + (LINE + 0.55) * k;
    q.g.position.y = FOOT - 0.02 + BALCONY + Math.abs(Math.sin(q.step * 5)) * 0.07 * clamp(Math.abs(q.v), 0, 1.4) + q.glad * 0.12 * Math.abs(Math.sin(show.t * 9));
    q.g.rotation.y = (coming ? -1 : 1) * q.dir * (1 - k) * 1.35;
    q.g.rotation.z = Math.sin(q.step * 5) * 0.07;
    // (the tall ones duck under the arch, and who is too fat is pressed flat)
    const low = Math.min(1, 1 / q.two[0].geometry.parameters.height);
    q.g.scale.set(q.dir * (1 - q.squash * 0.3), (low + (1 - low) * k) * (1 + q.squash * 0.12), 1);
    q.two[1].visible = q.glad > 0.5;
    q.two[0].visible = !q.two[1].visible;
  };

  const march = dt => {
    const w = show,
      fast = w.hurry ? 2.3 : 1.15,
      L = w.line;
    w.t += dt;
    if (w.t < 0.5) return;
    L.forEach((q, i) => {
      const ahead = L[i - 1],
        gap = ahead ? (q.w + ahead.w) * 0.5 : 0,
        last = i === L.length - 1;
      let want = fast;
      if (w.goes === 'late' && last && q.s > -0.6) want = 3;
      if (w.goes === 'wave' && last && w.wave < 1.9 && q.s >= LONG / 2 + 0.3) {
        // (it sees her, and forgets the others)
        want = 0;
        if (!w.wave && near()) sfx.hello();
        w.wave += dt;
        q.glad = Math.floor(w.wave / 0.24) % 2;
      } else {
        q.glad = 0;
        if (w.goes === 'wave' && last && w.wave) want = 2.9;
      }
      // the elephant in the door: shoved, shoved again, and pop
      if (w.goes === 'fat' && !i && w.shoves < 3 && q.s >= LONG - IN * 0.7) {
        want = 0;
        // (nose in the doorway, the rest of it outside)
        q.s = LONG - IN * 0.7;
        q.v = 0;
        q.squash += (1 - q.squash) * Math.min(1, dt * 6);
        const next = L[1];
        if (q.s - next.s < gap + 1.15 || w.stuck > 0) {
          const t0 = w.stuck;
          w.stuck += dt;
          if (Math.floor(t0 / 0.55) !== Math.floor(w.stuck / 0.55)) {
            w.shoves++;
            for (const o of L.slice(1)) o.v = 1.9;
            if (near()) w.shoves < 3 ? sfx.thud(0.7) : (sfx.pop(), sfx.giggle());
            if (w.shoves === 3) q.v = 5;
          }
        }
      } else if (!i) q.squash = Math.max(0, q.squash - dt * 4);
      q.v += (want - q.v) * Math.min(1, dt * 7);
      q.s += q.v * dt;
      if (ahead && ahead.s < LONG && q.s > ahead.s - gap) {
        // (into the back of the one before it)
        q.s = ahead.s - gap;
        q.v = Math.min(q.v, ahead.v);
      }
      q.step += Math.abs(q.v) * dt;
    });
    // the zebra comes from the wrong side, and they all bump
    const z = w.wrong;
    if (z) {
      const first = L[0],
        apart = xOf(z) - xOf(first);
      if (!w.bump) {
        z.v += (fast - z.v) * Math.min(1, dt * 7);
        if (first.s > IN && z.s > IN && apart < (z.w + first.w) * 0.44) {
          w.bump = 0.01;
          if (near()) sfx.boing();
          z.v = -2.4;
          for (const o of L) o.v = -2.4;
        }
      } else {
        w.bump += dt;
        for (const o of L) if (w.bump < 1.1) o.v = Math.min(o.v, w.bump < 0.25 ? o.v : 0);
        z.v += (0 - z.v) * Math.min(1, dt * 9);
        z.glad = w.bump > 0.35 && w.bump < 0.9 ? 1 : 0;
        if (w.bump > 1.1) {
          // (oh: round it turns, and now it leads)
          const at = xOf(z);
          Object.assign(z, { dir: 1, s: at + DOOR + IN, v: 2.2, glad: 0 });
          L.unshift(z);
          w.wrong = null;
          if (near()) sfx.giggle();
        }
      }
      if (w.wrong) {
        z.s += z.v * dt;
        z.step += Math.abs(z.v) * dt;
      }
    }
    for (const q of row) if (L.includes(q) || q === w.wrong) stand(q);
    if (L.every(q => q.s >= LONG) && !w.wrong) {
      for (const q of row) q.g.visible = false;
      show = null;
      if (near()) sfx.ding();
    }
  };

  const [ox] = S.at([0, 0]);
  let peek = 0;
  return {
    /** still white, and something shines in its face: 1 one eye, 2 both, 0 asleep */
    peek(n) {
      peek = n;
    },
    /** the light is on: it wakes, and it strikes */
    wake() {
      peek = 0;
      hang = HANG;
      hangV = -9;
      start('well');
    },
    /** its two eyes, in the dark (the world's measure, and how much bigger than the others') */
    eyes: () => [[wx, (FOOT + 2.4 + FACE[1] + 0.27) * K, wz + 0.1, 2]],
    step(dt) {
      const white = fair.white(),
        here = S.where() === 'regenboog';
      if (white !== was) {
        for (const [m, gay, pale] of dyed) m.material = white ? pale : gay;
        if (was === null) hang = white ? HANG : 0;
        was = white;
        if (white) {
          show = null;
          for (const q of row) q.g.visible = false;
        }
      }
      // (fair.js says of each two which one shows; as a theatre it is neither)
      if (opened) hall.visible = bare.visible = false;
      if (!here) return;
      clock += dt;
      /* the clock's face */
      let lift = 0,
        want = [1, 1];
      if (white) {
        want = [0, 0];
        if (doze >= 0) {
          const t0 = doze;
          doze += dt;
          for (const [i, t] of [0.55, 1.35, 2.15].entries()) if (t0 < t && doze >= t) sfx.tune(['E4', 'C4', 'G3'][i] + ':2', 'harp', 0.3);
          if (doze > 0.15 && doze < 2.9) want = [0, 1];
          lift = doze > 0.3 && doze < 2.6 ? 0.55 : 0;
          if (doze > 3.5) doze = -1;
        }
        if (peek) {
          want = peek > 1 ? [1, 1] : [0, 1];
          lift = peek > 1 ? 0.7 : 0.3;
        }
      } else {
        blink -= dt;
        if (blink < 0) blink = 2.5 + Math.random() * 4;
        if (blink < 0.13) want = [0, 0];
        // (a wink as it starts)
        if (spin < 1) want = [1, 0];
      }
      const lead = show?.line.find(q => q.g.visible),
        dx = lead ? lead.g.position.x * 0.5 : (girl.x - wx) / 5,
        dy = lead ? -0.09 : -0.05 - clamp((9 - (girl.z - wz)) / 90, 0, 0.05);
      eyes.forEach((e, i) => {
        e.open += (want[i] - e.open) * Math.min(1, dt * (white ? 5 : 26));
        e.g.visible = e.open > 0.12;
        e.g.scale.y = Math.max(0.05, e.open);
        e.lid.visible = !e.g.visible;
        e.ball.position.x += (clamp(dx, -0.085, 0.085) - e.ball.position.x) * Math.min(1, dt * 6);
        e.ball.position.y += (dy - e.ball.position.y) * Math.min(1, dt * 6);
      });
      hangV += ((white ? HANG - lift : 0) - hang) * (white ? 14 : 130) * dt - hangV * (white ? 6 : 6.5) * dt;
      hang += hangV * dt;
      spin = Math.min(1, spin + dt / 1.1);
      for (const h of hands) h.g.rotation.z = -h.s * (hang + (white ? 0 : Math.sin(clock * 1.7) * 0.03)) - soft(spin) * TAU;
      /* the parade */
      if (show) march(dt);
      for (const l of leaves) {
        const at = show && (show.t < 0.5 || [...show.line, show.wrong].some(q => q && Math.abs(xOf(q) - l.s * (DOOR + IN * 0.5)) < 0.75 && q.s > -0.7 && q.s < LONG + 0.2 && (l.s > 0 ? true : q.s < LONG)));
        l.open += ((at ? 1 : 0) - l.open) * Math.min(1, dt * 9);
        l.g.rotation.y = l.s * 2.0 * l.open;
      }
      /* the letter flap */
      if (knock >= 0) {
        knock += dt;
        const up = knock > 0.55 && knock < 2.7;
        flap.rotation.x += ((up ? -2.2 : 0) - flap.rotation.x) * Math.min(1, dt * (up ? 12 : 20));
        peeper.visible = knock > 0.6 && knock < 2.75 && !(knock > 1.9 && knock < 2.02);
        peeper.position.x = knock < 1.1 ? -0.07 : knock < 1.6 ? 0.07 : clamp((girl.x - wx) * 0.1, -0.07, 0.07);
        if (knock > 2.75 && knock - dt <= 2.75) sfx.click();
        if (knock > 3.2) {
          knock = -1;
          flap.rotation.x = 0;
        }
      }
      /* the steps, a note each */
      const gx = girl.x - ox;
      let on = 0;
      for (let i = 0; i < STEPS; i++) {
        const [x0, , x1, z1] = tread(i);
        if (gx > x0 && gx < x1 && girl.z - wz < z1 - HZ && girl.z - wz > -0.2) on = i + 1;
      }
      if (on && on !== step0 && !S.playing()) sfx.tune(['C5', 'E5', 'G5', 'C6'][on - 1], 'musicbox', 0.2);
      step0 = on;
    },
    toy: {
      state: () => ({
        shows,
        goes: show?.goes ?? null,
        hang: +hang.toFixed(2),
        eyes: eyes.map(e => +e.open.toFixed(1)),
        row: row.filter(q => q.g.visible).map(q => [q.name, +q.g.position.x.toFixed(1)]),
        step: step0,
        peeps: peeper.visible
      }),
      start,
      tap: tapClock
    },
    groups: [hall, bare, moves, wide],
    glue: [grown, ...folds.flatMap(q => [q.outer, q.inner])],
    spots: { stadhuisklok: [HX, (FOOT + 2.4 + FACE[1]) * K, HZ], stadhuisdeur: [HX, 1.4, HZ + 0.2] }
  };
}
