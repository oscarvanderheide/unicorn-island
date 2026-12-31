// The bear's street organ (fair-organ.js), folded card: a painted case on four wheels, and on it a small stage of three arches. In the middle a half round of
// gold pipes with a mouse that conducts; left a hedgehog that drums, right a rabbit with two bells. They are paper puppets, their arms on split pins.
// Its foot is at y 0, its middle at x 0, its front at z FRONT. The big wheel that is turned is on the bear's own card, before HUB.
import { THREE, card, circlePts, facet, paper, whiteEdge } from './kit.js';
import { put, box, disc, star } from './fair-theatre-play.js';
import { partCard } from './cardfield.js';
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const TAU = Math.PI * 2,
  CREAM = '#F8EEDC',
  ROSE = '#D9737C',
  ROSE2 = '#BC5A66',
  GOLD = '#E6B748',
  GOLD2 = '#CF9C35',
  MINT = '#86C9BA',
  MINT2 = '#5FA99B',
  PLUM = '#6B5277',
  NIGHT = '#4A3B5E',
  WOOD = '#8D6A48',
  DARK = '#33262E';
export const FRONT = 0.4;
/** the middle of the big wheel, on the front */
export const HUB = [-1.17, 0.57];

/* ---------------- what is painted, each a card of its own on the front ---------------- */
const flower = (g, x, y, r, c1, c2, heart = GOLD) => {
  for (let i = 0; i < 6; i++) ink(g, i % 2 ? c1 : c2, E(x + Math.cos((i / 6) * TAU) * r * 0.62, y + Math.sin((i / 6) * TAU) * r * 0.62, r * 0.46, r * 0.46));
  ink(g, heart, E(x, y, r * 0.34, r * 0.34));
};
const leaf = (g, x, y, a, l, c = MINT2) => {
  const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  ink(g, c, S([at(0, 0), at(l * 0.4, -l * 0.3), at(l, 0), at(l * 0.4, l * 0.3)]));
};
const swirl = (x, y, r, from, turns, way = 1) => Array.from({ length: 26 }, (_, i) => {
  const k = i / 25,
    a = from + way * k * turns * TAU;
  return [x + Math.cos(a) * r * (1 - k * 0.85), y + Math.sin(a) * r * (1 - k * 0.85)];
});
/** three painted fields in gold frames: roses, the fair at evening, roses */
const PANEL = {
  w: 440,
  h: 104,
  draw(g) {
    const field = (x0, x1, col) => {
      const m = (y, d) => S([[x0 + 12 + d, 6 + d], [x1 - 12 - d, 6 + d], [x1 - 3 - d, 20 + d], [x1 - 3 - d, 84 - d], [x1 - 12 - d, 98 - d], [x0 + 12 + d, 98 - d], [x0 + 3 + d, 84 - d], [x0 + 3 + d, 20 + d]]);
      piece(g, GOLD, m(0, 0), 0.7);
      piece(g, col, m(0, 7), 0.3);
    };
    field(4, 126, CREAM);
    field(314, 436, CREAM);
    for (const x of [65, 375]) {
      for (const [a, l] of [[0.35, 40], [Math.PI - 0.35, 40], [-0.5, 38], [Math.PI + 0.5, 38], [1.3, 24], [1.85, 24]]) leaf(g, x, 54, a, l);
      flower(g, x - 25, 57, 15, '#F4B6C4', '#EE9DB0');
      flower(g, x + 25, 57, 15, '#C6B4E8', '#B09ADC');
      flower(g, x, 47, 21, '#E98B9B', '#D9737C', '#F6E3A8');
    }
    field(134, 306, '#5B6CA6');
    ink(g, '#7E8CC2', S([[146, 60], [180, 44], [220, 52], [262, 42], [294, 58], [294, 86], [146, 86]]));
    ink(g, MINT2, S([[143, 78], [184, 66], [230, 74], [270, 66], [297, 78], [292, 90], [148, 90]]));
    ink(g, '#F9E7A8', E(268, 30, 10, 10));
    for (const [x, y] of [[160, 28], [184, 20], [206, 32], [240, 22], [286, 44], [152, 44]]) ink(g, '#F9E7A8', E(x, y, 2, 2));
    // a tent with its flag, a wheel beside it
    ink(g, CREAM, P([[176, 56], [212, 56], [209, 80], [179, 80]]));
    for (const x of [183, 197]) ink(g, ROSE, P([[x, 56], [x + 7, 56], [x + 7, 80], [x, 80]]));
    ink(g, ROSE, P([[170, 57], [194, 35], [218, 57]]));
    line(g, GOLD, 2, [[194, 36], [194, 26]]);
    ink(g, GOLD, P([[194, 25], [204, 28], [194, 32]]));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(g, CREAM, 1.8, [[244 - Math.cos(a) * 18, 58 - Math.sin(a) * 18], [244 + Math.cos(a) * 18, 58 + Math.sin(a) * 18]]);
    }
    for (let i = 0; i < 8; i++) ink(g, i % 2 ? ROSE : GOLD, E(244 + Math.cos((i / 8) * TAU) * 18, 58 + Math.sin((i / 8) * TAU) * 18, 4, 4));
  }
};
/** the crown over the middle arch: gold scrolls, a shell, a heart of roses */
const CROWN = {
  w: 330,
  h: 116,
  draw(g) {
    piece(g, ROSE, S([[10, 112], [22, 84], [70, 78], [104, 44], [165, 12], [226, 44], [260, 78], [308, 84], [320, 112], [165, 116]]));
    for (const s of [-1, 1]) {
      const m = (x, y) => [165 + s * x, y];
      piece(g, GOLD, U(...swirl(0, 0, 20, Math.PI / 2, 1.35, 1).slice(1).map((q, i, all) => (i ? C(...m(118 + all[i - 1][0], 84 + all[i - 1][1]), ...m(118 + q[0], 84 + q[1]), 4.5) : E(...m(118 + q[0], 84 + q[1]), 4.5, 4.5)))), 0.6);
      piece(g, GOLD, U(C(...m(118, 104), ...m(84, 92), 5, 5), C(...m(84, 92), ...m(62, 62), 5, 4.5), C(...m(62, 62), ...m(40, 46), 4.5, 3)), 0.6);
      leaf(g, ...m(70, 98), s > 0 ? 0.15 : Math.PI - 0.15, 24, MINT);
    }
    // the shell
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.36;
      piece(g, i % 2 ? CREAM : '#F6D9B0', C(165, 88, 165 + Math.cos(a) * 42, 88 + Math.sin(a) * 46, 5, 9.5), 0.5);
    }
    piece(g, GOLD, E(165, 92, 15, 12), 0.6);
    for (const [x, c, d] of [[136, '#C6B4E8', '#B09ADC'], [194, '#C6B4E8', '#B09ADC'], [165, '#F4B6C4', '#E98B9B']]) {
      if (g.colour) flower(g, x, x === 165 ? 91 : 99, 11, c, d);
    }
  }
};
/** a wing beside the stage: one big scroll with leaves. For the right side; mirrored for the left */
const WING = {
  w: 96,
  h: 190,
  draw(g) {
    piece(g, MINT, S([[4, 8], [30, 20], [46, 58], [44, 96], [78, 116], [90, 150], [70, 184], [4, 186]]));
    const c = swirl(50, 146, 28, -Math.PI / 2, 1.4);
    piece(g, GOLD, U(...c.slice(1).map((q, i) => C(...c[i], ...q, 5))), 0.7);
    piece(g, GOLD, U(C(50, 118, 30, 100, 5, 5), C(30, 100, 26, 62, 5, 4), C(26, 62, 14, 28, 4, 3)), 0.7);
    leaf(g, 30, 92, -0.7, 20, CREAM);
    leaf(g, 24, 56, 2.5, 16, CREAM);
    flower(g, 50, 146, 9, '#F4B6C4', '#E98B9B');
  }
};

/* ---------------- the three puppets, from the front; an arm hangs from its pin at the top of its card ---------------- */
const face = (g, x, y, s = 1) => {
  for (const d of [-1, 1]) {
    eye(g, x + d * 11 * s, y, 4.2 * s);
    ink(g, 'rgba(240,120,150,.45)', E(x + d * 19 * s, y + 9 * s, 5.5 * s, 4 * s));
  }
};
const coat = (g, x, y, c, w = 24) => {
  piece(g, c, S([[x - w * 0.6, y], [x + w * 0.6, y], [x + w, y + 30], [x + w * 0.95, y + 52], [x - w * 0.95, y + 52], [x - w, y + 30]]));
  for (const k of [14, 28, 42]) ink(g, GOLD, E(x, y + k, 2.8, 2.8));
};
const MOUSE = {
  w: 100,
  h: 140,
  draw(g) {
    coat(g, 50, 82, ROSE);
    for (const s of [-1, 1]) {
      piece(g, '#C9BFC6', E(50 + s * 25, 34, 17, 17));
      ink(g, '#F0B8C4', E(50 + s * 25, 35, 10, 10));
    }
    piece(g, '#D9D0D4', E(50, 58, 29, 27));
    face(g, 50, 56);
    ink(g, '#D9737C', E(50, 66, 4.5, 3.6));
    piece(g, NIGHT, U(P([[36, 14], [64, 14], [62, 34], [38, 34]]), E(50, 34, 22, 4.5)), 0.6);
    piece(g, GOLD, U(E(41, 88, 9, 6, 0.4), E(59, 88, 9, 6, -0.4)), 0.4);
  }
};
const HEDGE = {
  w: 110,
  h: 130,
  draw(g) {
    piece(g, '#8A6A50', P(Array.from({ length: 34 }, (_, i) => {
      const a = (i / 34) * TAU,
        r = i % 2 ? 36 : 46;
      return [55 + Math.cos(a) * r, 52 + Math.sin(a) * r];
    })));
    coat(g, 55, 76, '#7FA8D0');
    piece(g, '#EBCFA6', E(55, 58, 27, 24));
    face(g, 55, 56);
    ink(g, DARK, E(55, 65, 4.6, 3.8));
  }
};
const RABBIT = {
  w: 100,
  h: 150,
  draw(g) {
    for (const s of [-1, 1]) {
      piece(g, CREAM, E(50 + s * 13, 28, 9, 25, s * 0.16));
      ink(g, '#F0B8C4', E(50 + s * 13, 30, 4.5, 17, s * 0.16));
    }
    coat(g, 50, 92, '#B09ADC');
    piece(g, CREAM, E(50, 70, 28, 25));
    face(g, 50, 68);
    ink(g, '#E58FA8', E(50, 77, 4, 3));
  }
};
/** an arm that hangs down from its pin at (20, 12), with something in its hand */
const armCard = (sleeve, hand, thing) => ({
  w: 40,
  h: 84,
  draw(g) {
    thing(g);
    piece(g, sleeve, C(20, 12, 20, 40, 8, 7.5));
    piece(g, hand, E(20, 46, 7.5, 7.5));
    ink(g, GOLD, E(20, 12, 3.6, 3.6));
  }
});
const baton = g => piece(g, CREAM, C(20, 46, 20, 76, 2.6, 2)),
  stickOf = g => piece(g, WOOD, U(C(20, 44, 20, 68, 2.6), E(20, 71, 5.5, 5.5))),
  bellOf = g => piece(g, GOLD, U(P([[15, 50], [25, 50], [32, 70], [8, 70]]), E(20, 74, 4.5, 4.5)));

/* ---------------- the whole of it ---------------- */
export function organCase() {
  const g = new THREE.Group(),
    moving = [];
  const on = (D, h, x, y, z, parent = g) => {
    const m = partCard(D, h);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const part = (x, y, z, fn) => {
    const q = new THREE.Group();
    q.userData.live = true;
    q.position.set(x, y, z);
    g.add(q);
    moving.push({ q, fn, y });
    return q;
  };
  const rod = (r, h, c, x, y, z, n = 8, parent = g) => {
    const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(r, r, h, n)), paper(c));
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, y + h / 2, z);
    parent.add(m);
    return m;
  };
  const deep = (x0, y0, x1, y1, c, z, d) => put(g, box(x0, y0, x1, y1), c, 0, 0, z, d);
  /** a strip with half rounds hanging from it */
  const hem = (x0, x1, y, z, c, n, h = 0.07) => {
    const w = (x1 - x0) / n,
      low = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= 6; j++) low.push([x0 + w * (i + 0.5 - Math.cos((j / 6) * Math.PI) * 0.47), y - Math.sin((j / 6) * Math.PI) * h]);
    put(g, [...low, [x1, y + 0.05], [x0, y + 0.05]], c, 0, 0, z, 0.03);
  };

  /* the cart and its four wheels */
  deep(-1.3, 0.28, 1.3, 0.38, WOOD, 0, 0.68);
  for (const x of [-0.72, 0.86])
    for (const z of [-0.36, 0.42]) {
      put(g, disc(0.27), PLUM, x, 0.27, z, 0.07);
      if (z < 0) continue;
      put(g, disc(0.205), CREAM, x, 0.27, z + 0.045, 0.02);
      for (let i = 0; i < 4; i++) {
        const s = put(g, box(-0.2, -0.018, 0.2, 0.018), ROSE2, x, 0.27, z + 0.062, 0.016);
        s.rotation.z = (i / 4) * Math.PI + 0.3;
      }
      put(g, disc(0.065), GOLD, x, 0.27, z + 0.08, 0.03);
    }
  /* the case and its painted front (no plate behind the big wheel: from the camera it showed beside it) */
  deep(-1.42, 0.38, 1.42, 1.06, ROSE, 0, FRONT * 2 - 0.04);
  deep(-1.46, 0.38, 1.46, 0.44, GOLD2, 0, FRONT * 2 + 0.04);
  on(PANEL, 0.54, 0.24, 0.475, FRONT + 0.012);
  deep(-1.5, 1.06, 1.5, 1.12, CREAM, 0, FRONT * 2 + 0.12);
  hem(-1.5, 1.5, 1.06, FRONT + 0.075, MINT, 20);

  /* the stage: its back, the three arches, the columns, the roofs */
  deep(-1.32, 1.12, 1.32, 1.8, NIGHT, -0.26, 0.08);
  deep(-0.6, 1.8, 0.6, 2.06, NIGHT, -0.26, 0.08);
  for (const x of [-1.33, 1.33]) deep(x - 0.03, 1.12, x + 0.03, 1.8, ROSE2, -0.02, 0.54);
  for (const x of [-0.6, 0.6]) deep(x - 0.03, 1.12, x + 0.03, 2.06, ROSE2, -0.02, 0.54);
  const arch = (x0, x1, y1, side, foot, c) => {
    const l = x0 + side,
      r = x1 - side,
      m = (l + r) / 2,
      R = (r - l) / 2,
      spring = y1 - 0.09 - R * 0.62,
      hole = [[l, foot], [r, foot], ...Array.from({ length: 13 }, (_, i) => [m + Math.cos((i / 12) * Math.PI) * R, spring + Math.sin((i / 12) * Math.PI) * R * 0.62])];
    const q = card(box(x0, 1.12, x1, y1), 0.05, paper(c), whiteEdge, [hole]);
    q.position.z = 0.26;
    g.add(q);
    // a row of lamps along the arch
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      put(g, disc(0.024, 0, 0, 10), '#FBE9A9', m + Math.cos(a) * (R + 0.035), spring + Math.sin(a) * (R * 0.62 + 0.04), 0.295, 0.02);
    }
  };
  arch(-1.36, -0.6, 1.8, 0.09, 1.16, ROSE);
  arch(0.6, 1.36, 1.8, 0.09, 1.16, ROSE);
  arch(-0.6, 0.6, 2.06, 0.09, 1.16, MINT2);
  for (const [x, h] of [[-1.36, 0.68], [-0.6, 0.94], [0.6, 0.94], [1.36, 0.68]]) {
    rod(0.05, h, CREAM, x, 1.12, 0.33);
    for (const y of [1.12, 1.12 + h - 0.06]) rod(0.072, 0.06, GOLD, x, y, 0.33);
    for (let i = 1; i < 5; i++) put(g, [[-0.05, -0.03], [0.05, 0.02], [0.05, 0.05], [-0.05, 0]], ROSE, x, 1.17 + (i * (h - 0.12)) / 5, 0.385, 0.01);
  }
  for (const [x0, x1] of [[-1.44, -0.58], [0.58, 1.44]]) {
    deep(x0, 1.8, x1, 1.86, CREAM, 0.02, 0.76);
    hem(x0, x1, 1.8, 0.42, GOLD, 7, 0.055);
  }
  deep(-0.68, 2.06, 0.68, 2.12, CREAM, 0.02, 0.8);
  hem(-0.68, 0.68, 2.06, 0.44, GOLD, 11, 0.055);
  on(CROWN, 0.44, 0, 2.11, 0.3);
  put(g, star(0.1), GOLD, 0, 2.6, 0.3, 0.04);
  for (const s of [-1, 1]) {
    on(WING, 0.74, s * 1.58, 1.1, 0.2).scale.x = s;
    rod(0.05, 0.05, GOLD, s * 1.32, 1.86, 0.26);
    put(g, disc(0.085), ROSE, s * 1.32, 1.98, 0.26, 0.05);
    put(g, disc(0.04, 0, 0, 10), GOLD, s * 1.32, 1.98, 0.3, 0.03);
  }

  /* the pipes, a half round of them; one in three goes up with each beat */
  const N = 9;
  const rows = [0, 1, 2].map(i => part(0, 0, 0, (q, o) => (q.position.y = o.going && o.beat % 3 === i ? 0.07 * (1 - o.into * 0.7) : 0)));
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI,
      x = -Math.cos(a) * 0.46,
      z = 0.06 - Math.sin(a) * 0.2,
      h = 0.36 + Math.sin(a) * 0.36,
      p = rows[i % 3];
    rod(0.05, h, i % 2 ? GOLD2 : GOLD, x, 1.12, z, 8, p);
    rod(0.056, 0.03, CREAM, x, 1.12 + h - 0.03, z, 8, p);
    put(p, [[-0.028, 0], [0.028, 0], [0.028, 0.02], [0, 0.07], [-0.028, 0.02]], DARK, x, 1.12 + h * 0.62, z + 0.05, 0.012);
  }

  /* the puppets: they turn a little from side to side, their arms go with the beat */
  const puppet = (D, h, x, z, arms) => {
    const y = 1.12,
      p = part(x, y, z, (q, o) => (q.rotation.z = o.going ? (o.beat % 2 ? 1 : -1) * 0.07 : 0));
    on(D, h, 0, 0, 0, p);
    for (const [A, ax, ay, rest, hit, az = 0.02] of arms) {
      const q = new THREE.Group();
      q.userData.live = true;
      q.position.set(ax, ay, az);
      p.add(q);
      // (its pin at the arm's own middle)
      on(A, 0.27, 0, -0.27 * (1 - 12 / 84), 0, q);
      moving.push({ q, fn: (m, o) => (m.rotation.z = rest + (hit - rest) * (o.going ? o[ax < 0 ? 'left' : 'right'] : 0)) });
    }
  };
  const wand = armCard(ROSE, '#D9D0D4', baton),
    drum = armCard('#7FA8D0', '#EBCFA6', stickOf),
    bell = armCard('#B09ADC', CREAM, bellOf);
  puppet(MOUSE, 0.46, 0, 0.17, [[wand, -0.075, 0.17, -1.2, -2.5], [wand, 0.075, 0.17, 1.2, 2.5]]);
  puppet(HEDGE, 0.42, -0.98, 0.02, [[drum, -0.085, 0.16, -1.25, -0.25, 0.2], [drum, 0.085, 0.16, 1.25, 0.25, 0.2]]);
  puppet(RABBIT, 0.48, 0.98, 0.08, [[bell, -0.075, 0.17, -1.0, -2.3], [bell, 0.075, 0.17, 1.0, 2.3]]);
  // the hedgehog's drum
  rod(0.15, 0.13, ROSE, -0.98, 1.12, 0.16, 12);
  for (const y of [1.12, 1.235]) rod(0.158, 0.022, GOLD, -0.98, y, 0.16, 12);
  rod(0.14, 0.012, CREAM, -0.98, 1.252, 0.16, 12);
  return {
    g,
    moving,
    /** how the moving parts stand (`qs`: these groups, or their blank twins in the same order), `beats` into the tune */
    pose(qs, beats, going) {
      const beat = Math.floor(beats),
        into = beats - beat,
        // (one arm on a beat, the other on the next: down fast, up slowly)
        swing = into < 0.25 ? into / 0.25 : 1 - (into - 0.25) / 0.75,
        o = { going, beat, into, left: beat % 2 ? 0 : swing, right: beat % 2 ? swing : 0 };
      moving.forEach((m, i) => m.fn(qs[i], o));
    }
  };
}
