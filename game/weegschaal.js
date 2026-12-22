// The royal scales (docs/islands/kasteel-plan.md, 9 · The treasure chamber and royal scales): a huge balance that stands in
// front of the tower's door in the treasure room (set-schatkamer.js). A stone unicorn sits on one pan; she puts treasures
// on the other with her finger. It is a real balance: a damped beam, deeper for heavier, nearly level for nearly right, a
// needle under the beam that moves four times as far as the beam does, so that "nearly" can be seen on a phone.
//   the treasures  seven, each with its own weight (WEIGHTS, whole numbers that are never shown). What is big is not what is
//                  heavy: the enormous crown is all feathers, the little gold bar is the heaviest. They may lie on either pan
//   a drag         takes a treasure along; let go over a pan it drops in, anywhere else it goes back to its own place, so
//                  none can be lost. A heavy one lags behind the finger
//   a tap          she tries its heft: the crown floats up, the bar hardly leaves the ground
//   level          exactly as heavy on both sides, at rest for a moment, no finger on it: the whole thing sinks into the
//                  floor and the stair behind it is free (the mark `kk-schaal`). The pans stay, on two round plates in the
//                  floor, and go on weighing
//   stuck          after a long while the beam creaks and a little dust trickles from the seam round its foot
import { THREE, paper, slab, card, facet, circlePts, lazyTex, PAPER } from './kit.js';
import { cutout, piece, ink, line, E, S as SM, P as PT, C as LIMB, U } from './cut.js';
import { drawBaby } from './figures.js';

const GOLD = '#e3b04b',
  GOLD2 = '#c9963c',
  STONE = '#e2d6c6',
  STONE2 = '#cbbcae',
  LILAC = '#b9aec6',
  LILAC2 = '#a598b5',
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = k => k * k * (3 - 2 * k);

/* ---------------- the treasures ---------------- */
const TREASURES = {
  // the heaviest is the smallest
  staaf: {
    weight: 7,
    w: 116,
    h: 82,
    size: 0.31,
    draw(g) {
      piece(
        g,
        '#e0a336',
        PT([
          [10, 70],
          [106, 70],
          [92, 34],
          [24, 34]
        ])
      );
      piece(
        g,
        '#f7d97e',
        PT([
          [24, 35],
          [92, 35],
          [82, 14],
          [35, 14]
        ]),
        0.4
      );
      ink(
        g,
        '#c98a28',
        PT(
          [...Array(10)].map((_, i) => {
            const a = -Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? 5 : 11;
            return [58 + Math.cos(a) * r, 53 + Math.sin(a) * r];
          })
        )
      );
    }
  },
  // enormous, and all feathers
  kroon: {
    weight: 1,
    w: 230,
    h: 236,
    size: 1.0,
    draw(g) {
      const feather = (a, len, col, rib) => {
        const bx = 115 + Math.sin(a) * 22,
          by = 172,
          sx = Math.sin(a),
          cy = -Math.cos(a),
          at = (u, side) => [bx + sx * len * u + Math.cos(a) * side, by + cy * len * u + Math.sin(a) * side];
        piece(
          g,
          col,
          SM([at(0, -7), at(0.45, -19), at(0.85, -22), at(1.08, -4), at(1.05, 12), at(0.75, 21), at(0.4, 17), at(0, 7)])
        );
        line(g, rib, 2.6, [at(0.05, 0), at(0.5, 1), at(0.94, 0)]);
      };
      feather(-0.98, 118, '#bba6ea', '#9c86cf');
      feather(0.98, 118, '#bba6ea', '#9c86cf');
      feather(-0.5, 138, '#9ed9cf', '#76b8ac');
      feather(0.5, 138, '#9ed9cf', '#76b8ac');
      feather(0, 146, '#f4a6c4', '#d9809f');
      piece(
        g,
        '#e9b949',
        PT([
          [48, 222],
          [38, 158],
          [68, 184],
          [88, 148],
          [115, 180],
          [142, 148],
          [162, 184],
          [192, 158],
          [182, 222]
        ])
      );
      piece(g, '#cf9c35', LIMB(54, 216, 176, 216, 8), 0.5);
      for (const [x, c] of [
        [84, '#e8697a'],
        [115, '#f6efe2'],
        [146, '#e8697a']
      ])
        piece(g, c, E(x, 198, 7, 8), 0.4);
    }
  },
  robijn: {
    weight: 4,
    w: 100,
    h: 92,
    size: 0.36,
    draw(g) {
      piece(
        g,
        '#c93f56',
        PT([
          [10, 36],
          [28, 12],
          [72, 12],
          [90, 36],
          [50, 82]
        ])
      );
      ink(
        g,
        '#f08a98',
        PT([
          [30, 14],
          [70, 14],
          [64, 36],
          [36, 36]
        ])
      );
      ink(
        g,
        '#e0627a',
        PT([
          [36, 36],
          [64, 36],
          [50, 80]
        ])
      );
      ink(
        g,
        '#a82f47',
        PT([
          [64, 36],
          [89, 36],
          [50, 80]
        ])
      );
    }
  },
  beker: {
    weight: 3,
    w: 104,
    h: 140,
    size: 0.52,
    draw(g) {
      piece(g, '#cf9c35', LIMB(52, 84, 52, 118, 8));
      piece(g, '#e9b949', E(52, 124, 30, 9));
      piece(
        g,
        '#e9b949',
        SM([
          [14, 14],
          [52, 18],
          [90, 14],
          [90, 62],
          [66, 92],
          [38, 92],
          [14, 62]
        ])
      );
      piece(g, '#a8702f', E(52, 22, 33, 8), 0.3);
      piece(g, '#cf9c35', LIMB(24, 60, 80, 60, 5), 0.4);
      piece(g, '#9ed9cf', E(52, 60, 9, 10), 0.5);
      ink(g, '#f8dc8c', LIMB(28, 38, 32, 50, 3.4));
    }
  },
  buidel: {
    weight: 5,
    w: 136,
    h: 132,
    size: 0.52,
    draw(g) {
      for (const [x, y] of [
        [50, 24],
        [84, 22],
        [68, 17]
      ]) {
        piece(g, '#f2c65c', E(x, y, 14, 13));
        ink(g, '#d9a43e', E(x, y, 8, 7));
      }
      piece(
        g,
        '#c7808a',
        SM([
          [44, 44],
          [92, 44],
          [132, 96],
          [112, 124],
          [24, 124],
          [4, 96]
        ])
      );
      piece(
        g,
        '#b56d79',
        SM([
          [34, 30],
          [68, 38],
          [102, 30],
          [94, 52],
          [42, 52]
        ])
      );
      piece(g, '#e9b949', LIMB(44, 50, 92, 50, 5), 0.6);
      ink(g, '#d99aa3', E(40, 88, 12, 18, 0.4));
      line(g, '#a35f6c', 3, [
        [86, 66],
        [96, 88]
      ]);
    }
  },
  // silver, round and hollow
  theepot: {
    weight: 2,
    w: 186,
    h: 142,
    size: 0.56,
    draw(g) {
      piece(g, '#a9bab9', g2 => {
        g2.moveTo(48, 50);
        g2.bezierCurveTo(-8, 34, 0, 116, 56, 104);
        g2.lineTo(54, 92);
        g2.bezierCurveTo(22, 98, 20, 58, 50, 64);
        g2.closePath();
      });
      piece(
        g,
        '#b9c9c7',
        PT([
          [128, 104],
          [172, 44],
          [180, 36],
          [162, 32],
          [122, 68]
        ])
      );
      piece(g, '#cfdcd9', E(92, 86, 54, 42));
      piece(g, '#a9bab9', E(92, 127, 32, 7));
      piece(g, '#dfe9e6', E(92, 46, 32, 10), 0.6);
      piece(g, '#e9b949', E(92, 30, 9, 9));
      ink(g, '#eef4f1', E(70, 74, 8, 18, 0.5));
      for (const [dx, dy] of [
        [0, -9],
        [9, -2],
        [6, 8],
        [-6, 8],
        [-9, -2]
      ])
        ink(g, '#f4a6c4', E(104 + dx, 92 + dy, 5.5, 5.5));
      ink(g, '#e9b949', E(104, 92, 4.5, 4.5));
    }
  },
  // something odd between all that gold: an old iron shoe
  hoefijzer: {
    weight: 6,
    w: 116,
    h: 120,
    size: 0.42,
    draw(g) {
      piece(g, '#77707e', g2 => {
        g2.moveTo(14, 110);
        g2.bezierCurveTo(-4, 30, 24, 10, 58, 10);
        g2.bezierCurveTo(92, 10, 120, 30, 102, 110);
        g2.lineTo(76, 110);
        g2.bezierCurveTo(90, 54, 78, 38, 58, 38);
        g2.bezierCurveTo(38, 38, 26, 54, 40, 110);
        g2.closePath();
      });
      ink(g, '#8f8896', LIMB(24, 46, 40, 24, 3.4));
      for (const [x, y] of [
        [24, 84],
        [24, 58],
        [38, 32],
        [78, 32],
        [92, 58],
        [92, 84]
      ])
        ink(g, '#4b4550', E(x, y, 3.6, 4.4));
    }
  }
};
/** what each weighs (whole numbers: level is exactly level) */
export const WEIGHTS = Object.fromEntries(Object.entries(TREASURES).map(([n, q]) => [n, q.weight]));
/** and the stone unicorn */
export const STONE_WEIGHT = 12;
/** every heap of treasures as heavy as the stone unicorn (for the tests, and for the notes) */
export const solutions = () => {
  const n = Object.keys(WEIGHTS);
  return [...Array(2 ** n.length).keys()]
    .map(b => n.filter((_, i) => b & (2 ** i)))
    .filter(l => l.reduce((a, k) => a + WEIGHTS[k], 0) === STONE_WEIGHT);
};

// (her own drawing in stone, asleep: carved, with a block under her)
const STEEN_UNI = {
  w: 226,
  h: 238,
  size: 1.08,
  draw(g) {
    piece(
      g,
      '#a69cae',
      PT([
        [18, 196],
        [206, 196],
        [214, 228],
        [10, 228]
      ])
    );
    drawBaby(
      g,
      0,
      false,
      {
        body: '#cdc6cc',
        shade: '#b0a7b4',
        pink: '#bab0be',
        lilac: '#c3bac7',
        mint: '#b3aab8',
        horn: '#ded7d8',
        horn2: '#a298a9',
        hoof: '#a298a9',
        hoof2: '#968c9f',
        muzzle: '#d9d3d6',
        mark: null
      },
      false,
      false
    );
    ink(g, '#cdc6cc', E(173, 98, 14, 17));
    line(g, '#857b8c', 3.4, [
      [165, 92],
      [173, 96],
      [181, 92]
    ]);
    // (a little moss: she has sat here for a long time)
    ink(g, '#a9bd96', E(76, 108, 15, 6, -0.2));
    ink(g, '#a9bd96', E(44, 199, 17, 4));
  }
};

const INSIDE = [
  'kk-schaal',
  'trap-gezien',
  'poort-1',
  'poort-2',
  'poort-3',
  'sleutel-1',
  'sleutel-2',
  'sleutel-3',
  'magie',
  'feest'
];

/** o: { room: the set's name, x, z: its foot, home(name) => [x, y, z] where a treasure lies when it is on no pan (the set's
 *  measure, asked every frame), stand: [x, z] where she stands to weigh, door: [x, y, z] the middle of the stair's door,
 *  steps: a group with the stair's first steps, lamp: the light behind the door, awake() } */
export function weegschaal(S, o) {
  const { girl, uni, sfx, root } = S,
    P = c => paper(c),
    had = k => S.coins.had(k),
    open = () => INSIDE.some(had),
    here = () => S.where() === o.room,
    ready = () => here() && !S.playing() && !S.riding(),
    [OX, OZ] = S.at([0, 0]),
    X = o.x,
    Z = o.z;
  // the beam's height, half its length, how far a pan hangs under it, how deep it all sinks, a pan's half width
  const BY = 2.24,
    B = 1.62,
    L = 1.22,
    DEEP = 2.95,
    PR = 0.76,
    REST = 0.2;

  /* ---------------- what it is made of ---------------- */
  const live = (into = root) => {
    const g = new THREE.Group();
    g.userData.live = true;
    into.add(g);
    return g;
  };
  const add = (g, m, x = 0, y = 0, z = 0) => {
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const tube = (r0, r1, h, n, c) => {
    const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(r0, r1, h, n)), P(c));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const rect = (hx, z0, z1) => [
    [-hx, z0],
    [hx, z0],
    [hx, z1],
    [-hx, z1]
  ];
  // the star in the floor, over which it stands (all that is left to see of it afterwards)
  const star = (r, k) =>
    [...Array(16)].map((_, i) => {
      const a = (i * Math.PI) / 8;
      return [X + Math.cos(a) * (i % 2 ? r * k : r), Z + Math.sin(a) * (i % 2 ? r * k : r)];
    });
  root.add(slab(star(0.62, 0.56), 0.024, 0.014, P(GOLD), P(GOLD2)));
  // two round plates in the floor under the pans
  for (const s of [-1, 1]) {
    const ring = r => circlePts(r, 71, 24).map(([a, b]) => [X + s * B + a, Z + b]);
    root.add(slab(ring(0.84), 0.016, 0.016, P(GOLD2), P(GOLD2)));
    root.add(slab(ring(0.72), 0.02, 0.016, P('#7d6b80'), P('#7d6b80')));
  }
  // the foot and the pillar: they go down as one
  const foot = live();
  foot.position.set(X, 0, Z);
  add(foot, slab(rect(1.0, -0.56, 0.5), 0.2, 0.24, P(LILAC), P(LILAC2)));
  add(foot, slab(rect(0.76, -0.46, 0.34), 0.38, 0.18, P(STONE), P(STONE2)));
  add(foot, tube(0.27, 0.33, 0.2, 8, GOLD2), 0, 0.48, -0.1);
  add(foot, tube(0.17, 0.23, 1.7, 8, STONE), 0, 1.4, -0.1);
  add(foot, tube(0.25, 0.19, 0.12, 8, GOLD), 0, 2.02, -0.1);
  add(foot, tube(0.12, 0.17, 0.42, 8, STONE2), 0, BY, -0.1);
  // on top a little crown
  add(
    foot,
    card(
      [
        [-0.17, 0],
        [0.17, 0],
        [0.22, 0.22],
        [0.09, 0.12],
        [0, 0.27],
        [-0.09, 0.12],
        [-0.22, 0.22]
      ],
      0.05,
      P(GOLD),
      P(GOLD2)
    ),
    0,
    BY + 0.19,
    -0.06
  );
  // the arc the needle runs along: pale, with one rose notch in its middle
  {
    const arc = (r0, r1, a) => {
        const n = 14,
          at = (r, i) => {
            const t = -a + (2 * a * i) / n;
            return [Math.sin(t) * r, -Math.cos(t) * r];
          };
        return [...[...Array(n + 1)].map((_, i) => at(r1, i)), ...[...Array(n + 1)].map((_, i) => at(r0, n - i))];
      },
      plate = card(arc(0.52, 0.76, 1.12), 0.03, P('#f0e4cd'), P(GOLD2));
    add(foot, plate, 0, BY, 0.09);
    add(foot, card(arc(0.76, 0.81, 1.14), 0.04, P(GOLD), P(GOLD2)), 0, BY, 0.09);
    add(foot, card(arc(0.5, 0.78, 0.075), 0.02, P('#d9808f')), 0, BY, 0.115);
  }
  S.glue(foot);
  // the beam: a long gold card, thick in its middle, its ends curled up
  const beam = live(foot);
  beam.position.set(0, BY, 0.17);
  {
    const up = [
        [0, 0.15],
        [0.3, 0.1],
        [0.9, 0.055],
        [1.44, 0.05],
        [1.6, 0.09],
        [1.72, 0.17],
        [1.8, 0.1],
        [1.74, 0.0]
      ],
      down = [
        [1.62, -0.06],
        [1.3, -0.05],
        [0.8, -0.075],
        [0.3, -0.13],
        [0, -0.17]
      ],
      right = [...up, ...down],
      pts = [
        ...right.slice(1, -1),
        right[right.length - 1],
        ...right
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
        up[0]
      ];
    // (once round, from the right end over the bottom to the left and back over the top)
    add(beam, card(pts.reverse(), 0.09, P(GOLD), P(GOLD2)));
    add(beam, card(circlePts(0.21, 81, 10), 0.05, P(GOLD2), P(GOLD2)), 0, 0, 0.05);
    add(beam, card(circlePts(0.13, 82, 8), 0.05, P('#d9808f'), P('#b9606f')), 0, 0, 0.09);
    for (const s of [-1, 1]) add(beam, card(circlePts(0.055, 83, 8), 0.04, P('#f7d97e')), s * B, 0, 0.05);
  }
  S.glue(beam);
  const needle = live(foot);
  needle.position.set(0, BY, 0.25);
  add(
    needle,
    card(
      [
        [-0.035, -0.1],
        [0.035, -0.1],
        [0.045, -0.52],
        [0, -0.72],
        [-0.045, -0.52]
      ].reverse(),
      0.025,
      P('#6f5a78')
    )
  );

  /* ---------------- drawn cards ---------------- */
  const cutCard = (D, k = 2) => {
    const t = lazyTex(() => cutout(D.w, D.h, g => D.draw(g), PAPER, k));
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry((D.size * D.w) / D.h, D.size),
      new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide })
    );
    // (the drawing's own margin: it stands on the foot of the drawing, not of its sheet)
    m.position.y = D.size / 2 - (D.size * (D.margin ?? 6)) / D.h;
    m.castShadow = true;
    return m;
  };

  /* ---------------- the pans ---------------- */
  const pans = [-1, 1].map(side => {
    const g = live(),
      bowl = live(g),
      cords = live(g);
    add(bowl, tube(PR, 0.46, 0.17, 12, GOLD2), 0, -0.085, 0);
    const rim = new THREE.Mesh(
      facet(new THREE.CylinderGeometry(PR + 0.015, PR, 0.055, 12, 1, true)),
      paper(GOLD, { side: THREE.DoubleSide })
    );
    rim.castShadow = true;
    add(bowl, rim, 0, 0.026, 0);
    add(
      bowl,
      slab(
        circlePts(PR - 0.02, 91, 24).map(([a, b]) => [a, b]),
        0.004,
        0.01,
        P('#f0cd76'),
        P(GOLD2)
      )
    );
    S.glue(bowl);
    // the cords: two at the sides, one at the back, up to a ring at the beam's end
    for (const [x, z] of [
      [-PR, 0],
      [PR, 0],
      [0, -PR]
    ]) {
      const len = Math.hypot(PR, L),
        c = new THREE.Mesh(new THREE.BoxGeometry(0.032, len, 0.014), P('#a97a3a'));
      c.castShadow = true;
      c.position.set(x / 2, L / 2, z / 2);
      c.rotation.z = Math.atan2(x, L);
      c.rotation.x = -Math.atan2(z, L);
      cords.add(c);
    }
    add(cords, card(circlePts(0.07, 85, 10), 0.03, P(GOLD), P(GOLD2)), 0, L - 0.02, 0.01);
    S.glue(cords);
    // what it stands on once the beam is under the floor
    const stem = live(g);
    add(stem, tube(0.2, 0.2, 0.5, 8, STONE2), 0, -0.4, 0);
    return { side, g, bowl, cords, stem, items: [], x: 0, y: 0, sway: 0, sv: 0 };
  });
  const [LEFT, RIGHT] = pans;
  const stone = cutCard(STEEN_UNI);
  LEFT.g.add(stone);
  stone.position.y += 0.004;
  stone.position.z = -0.06;

  /* ---------------- the treasures ---------------- */
  // (unseen, a generous place for the finger round each)
  const NOTHING = new THREE.MeshBasicMaterial({ visible: false }),
    grab = (g, w, h, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), NOTHING);
      m.position.set(0, y, 0.02);
      g.add(m);
      return m;
    };
  const items = Object.entries(TREASURES).map(([name, D]) => {
    const g = live(),
      m = cutCard(D),
      w = (D.size * D.w) / D.h;
    m.name = name;
    g.add(m);
    grab(g, Math.max(0.52, w), Math.max(0.52, D.size + 0.06), D.size / 2);
    // at: 'home' | 'pan' | 'held' | 'fly'
    return {
      name,
      D,
      g,
      w,
      h: D.size,
      weight: D.weight,
      at: 'home',
      pan: null,
      laid: false,
      pos: [0, 0, 0],
      hop: null
    };
  });
  const byName = n => items.find(q => q.name === n);
  /** where in a pan each of its things lies: what is small in front, what is tall behind it, each row spread over the pan */
  const lay = p => {
    const spread = (row, z, y, half) => {
      const room = row.reduce((a, q) => a + Math.max(0.42, q.w * 0.92), 0),
        k = Math.min(1, (2 * half) / Math.max(0.01, room));
      let x = (-room * k) / 2;
      row.forEach((q, i) => {
        const w = Math.max(0.42, q.w * 0.92) * k;
        q.slot = [x + w / 2, y, z + (k < 0.98 ? (i % 2) * 0.07 : 0)];
        x += w;
      });
    };
    const small = p.items.filter(q => q.h < 0.45),
      tall = p.items.filter(q => q.h >= 0.45);
    if (p === LEFT) {
      // (round the stone unicorn's block; the crown behind her, its feathers fanned out like a peacock's)
      const crown = p.items.filter(q => q.name === 'kroon');
      for (const q of crown) q.slot = [-0.14, 0.2, -0.24];
      spread([...tall.filter(q => q.name !== 'kroon'), ...small], 0.34, 0, 0.62);
      return;
    }
    const lone = !small.length || !tall.length;
    spread(tall, lone ? 0 : -0.24, lone ? 0 : 0.03, 0.66);
    spread(small, lone ? 0.1 : 0.36, 0, 0.62);
  };
  const slotAt = q => {
    const p = q.pan,
      c = Math.cos(p.sway),
      s = Math.sin(p.sway),
      [x, y, z] = q.slot;
    // (the pan swings round the beam's end)
    return [p.x + x * c - (y - 0) * s, p.y + x * s + y * c, Z0 + z];
  };
  const Z0 = Z + 0.17;

  /* ---------------- the balance ---------------- */
  let theta = 0,
    omega = 0,
    sunk = open() ? 1 : 0,
    time = 0,
    level = 0,
    film = null,
    asked = false,
    idle = 0,
    creaked = 0,
    wins = 0,
    held = null;
  const loadOf = p => p.items.reduce((a, q) => a + (q.laid ? q.weight : 0), p === LEFT ? STONE_WEIGHT : 0),
    diff = () => loadOf(RIGHT) - loadOf(LEFT),
    // how far it leans in the end: a little for one too much, nearly all the way for five
    lean = d => 0.29 * Math.tanh(d / 4.6);
  theta = lean(diff());
  const place = () => {
    foot.position.y = -DEEP * sunk;
    foot.visible = beam.visible = sunk < 0.999;
    beam.rotation.z = -theta;
    needle.rotation.z = -clamp(theta * 4, -1.1, 1.1);
    for (const p of pans) {
      const end = BY - DEEP * sunk - p.side * Math.sin(theta) * B,
        rest = REST - p.side * Math.sin(theta) * B * 0.34,
        hang = end - L;
      p.x = X + p.side * Math.cos(theta) * B;
      p.y = Math.max(hang, rest);
      p.down = hang < rest;
      p.g.position.set(p.x, p.y, Z0);
      p.g.rotation.z = p.sway;
      const k = (end - p.y) / L;
      p.cords.visible = k > 0.03;
      p.cords.scale.y = clamp(k, 0.03, 1);
      p.stem.visible = p.down;
    }
  };
  const dust = (x, y, z, n = 5) => S.confetti(x + OX, y, z + OZ, ['#e2d6c6', '#cbbcae', '#f0e4cd'], n, undefined, 0.5);

  // she goes and stands before it, and reaches for what the finger holds
  const come = then => S.walkThen(o.stand[0] + OX, o.stand[1] + OZ, then || (() => {}), 0.6),
    far = () => Math.hypot(girl.x - OX - o.stand[0], girl.z - OZ - o.stand[1]) > 0.7;
  const letDown = () => {
    if (girl.poseName === 'up') girl.poseName = null;
  };
  const fly = (q, to, secs, high, then) => {
    q.at = 'fly';
    q.f = { from: [...q.pos], to, t: 0, secs, high, then };
  };
  const goHome = q => {
    q.pan = null;
    q.laid = false;
    const h = o.home(q.name),
      d = Math.hypot(h[0] - q.pos[0], h[1] - q.pos[1]);
    fly(
      q,
      () => o.home(q.name),
      clamp(0.25 + d * 0.16, 0.25, 0.8),
      0.2 + d * 0.1,
      () => {
        q.at = 'home';
        landed(q);
      }
    );
  };
  /** each lands as heavy as it is */
  const landed = q => {
    if (q.weight >= 5) sfx.thud();
    else if (q.weight >= 3) sfx.knock();
    else if (q.weight === 2) sfx.note(1244.5);
    else sfx.puff();
  };
  const toPan = (q, p) => {
    q.pan = p;
    q.laid = false;
    if (!p.items.includes(q)) p.items.push(q);
    // (in the order she let them go, from left to right)
    p.items.sort((a, b) => (a === q ? q.pos[0] - p.x : a.slot[0]) - (b === q ? q.pos[0] - p.x : b.slot[0]));
    lay(p);
    fly(
      q,
      () => slotAt(q),
      0.24,
      0.02,
      () => {
        q.at = 'pan';
        q.laid = true;
        landed(q);
        omega += p.side * q.weight * 0.035;
        p.sv += (Math.random() < 0.5 ? -1 : 1) * 0.1 + clamp(q.slot[0], -0.6, 0.6) * -0.03 * q.weight;
        if (q.weight > 5) dust(p.x, p.y + 0.05, Z0 + 0.3, 3);
      }
    );
  };
  const outOfPan = q => {
    const p = q.pan;
    if (!p) return;
    p.items = p.items.filter(k => k !== q);
    q.pan = null;
    q.laid = false;
    lay(p);
    omega -= p.side * q.weight * 0.012;
  };
  /** the pan under a finger at (cx, cy): generous, more so above it */
  const panAt = (cx, cy) => {
    for (const p of pans) {
      const [ax, ay] = S.onScreen(p.x + OX, p.y, Z0 + OZ),
        [bx] = S.onScreen(p.x + OX + PR, p.y, Z0 + OZ),
        r = Math.abs(bx - ax);
      if (Math.abs(cx - ax) < r * 1.25 && cy > ay - r * 1.9 && cy < ay + r * 0.8) return p;
    }
    return null;
  };
  /** she tries how heavy it is: up it goes, as high as it is light */
  const heft = q => {
    q.hop = { t: 0, h: 0.62 / (q.weight * q.weight * 0.35 + 0.65), secs: 0.32 + 0.5 / q.weight };
    if (q.weight === 1) {
      sfx.flutter();
      S.confetti(
        q.pos[0] + OX,
        q.pos[1] + 0.7,
        q.pos[2] + OZ,
        ['#f4a6c4', '#9ed9cf', '#bba6ea'],
        4,
        undefined,
        0.8,
        true
      );
    } else if (q.weight >= 6) sfx.rumble(0.35);
    else sfx.hop();
  };
  // (where two lie close together: the one whose middle is nearest the finger)
  const mine = (q, cx, cy) => {
    const off = k => {
      const [x, y] = S.onScreen(k.pos[0] + OX, k.pos[1] + k.h / 2, k.pos[2] + OZ);
      return Math.hypot((cx - x) / Math.max(0.42, k.w), (cy - y) / Math.max(0.42, k.h));
    };
    const d = off(q);
    return !items.some(k => k !== q && k.at !== 'fly' && off(k) < d);
  };
  for (const q of items) {
    let from = null,
      t0 = 0;
    S.drag(q.g, {
      start(cx, cy) {
        if (!ready() || held || q.at === 'fly' || film || !mine(q, cx, cy)) return false;
        from = [cx, cy];
        t0 = time;
        idle = 0;
        held = { q, cx, cy, up: false };
        return true;
      },
      move(cx, cy) {
        if (!held || held.q !== q) return;
        held.cx = cx;
        held.cy = cy;
        idle = 0;
        if (!held.up && Math.hypot(cx - from[0], cy - from[1]) > 7) {
          held.up = true;
          outOfPan(q);
          q.at = 'held';
          q.hop = null;
          sfx.click();
          if (far()) come();
        }
      },
      end(cx, cy) {
        if (!held || held.q !== q) return;
        const up = held.up;
        held = null;
        letDown();
        idle = 0;
        if (!up) {
          // (a finger that rests on it is no tap)
          // from the other end of the room she comes over first, where everything is big enough for a finger
          if (time - t0 < 0.6) girl.z - OZ > 0.3 ? come() : heft(q);
          return;
        }
        const p = panAt(cx, cy);
        if (p) toPan(q, p);
        else goHome(q);
      },
      cancel() {
        if (!held || held.q !== q) return;
        const up = held.up;
        held = null;
        letDown();
        if (up) goHome(q);
      }
    });
  }
  // a push on a pan or the beam: it swings, and comes to rest where it was
  const push = side => () => {
    if (S.playing()) return;
    if (far()) return come();
    omega += side * 0.55;
    pans[side < 0 ? 0 : 1].sv += side * 0.5;
    sfx.squeak();
    idle = 0;
  };
  S.tap(LEFT.g, push(-1), 'steen');
  S.tap(RIGHT.g, push(1), 'schaal');
  beam.userData.tapWhenVisible = true;
  S.tap(
    beam,
    () => {
      if (!S.playing()) push(theta > 0 ? -1 : 1)();
    },
    'balk'
  );

  /* ---------------- in the way until it is level ---------------- */
  const wall = S.wall(X, Z - 0.2, 1.02, 0.8),
    // (the pans hang low enough to walk into, and later they stand on the floor)
    bodies = pans.map(p => S.solid({ x: X + p.side * B, z: Z0, r: PR - 0.1 }));
  const wayIn = () => {
    const shut = sunk < 0.9;
    wall[2] = shut ? 1.02 : -9;
    wall[3] = shut ? 0.8 : -9;
  };

  /* ---------------- level: down it goes ---------------- */
  const sink = () => {
    S.coins.had('kk-schaal', true);
    S.save();
    wins++;
    asked = false;
    level = 0;
    film = { t: 0 };
    let next = 1.9;
    const scene = {
      rate: 1.1,
      look: [X + OX, Z + OZ],
      shot: {
        span: 6.2,
        tall: 6.4,
        rise: -0.1,
        riseTall: -0.05,
        ly: 1.1,
        fx: 1,
        fz: 1,
        lag: 1,
        min: 5,
        dof: 0.35,
        range: 4
      },
      step(dt) {
        const t0 = film.t,
          t = (film.t += dt),
          at = s => t0 < s && t >= s;
        girl.view = t < 11 ? 'back' : 'front';
        if (at(0.5)) sfx.note(659.3);
        if (at(0.95)) sfx.note(880);
        // slowly, with all its weight
        const k = clamp((t - 1.9) / 6.2, 0, 1);
        sunk = k * k * (2.2 - 1.2 * k);
        if (k > 0 && k < 1 && t > next) {
          next = t + 0.62;
          sfx.rumble(0.55);
          for (const s of [-1, 1]) dust(X + s * (0.5 + Math.random() * 0.5), 0.1, Z + 0.5, 3);
        }
        for (const p of pans)
          if (p.down && !p.wasDown && k > 0) {
            sfx.thud();
            dust(p.x, 0.08, Z0 + 0.6, 6);
            p.sv += 0.25 * p.side;
          }
        // the picture comes up again as the pillar goes under, to the light on the stair
        if (t > 4.6) {
          scene.shot.ly = 0.75;
          scene.shot.rise = 0.05;
          scene.shot.riseTall = 0.12;
          scene.shot.span = 5.8;
        }
        if (at(8.1)) {
          sfx.boom();
          dust(X, 0.1, Z, 12);
        }
        if (at(8.6)) {
          sfx.song('fanfare', 'harp');
          S.confetti(X + OX, 1.4, Z - 0.6 + OZ, ['#f2c65c', '#fbf5ea', '#f4a6c4'], 16, S.starGeo, 1.8);
          girl.hopV = 2.4;
          if (uni && !uni.away) uni.hopV = 3;
        }
        if (t > 11.4) {
          sunk = 1;
          film = null;
          S.stopPlay();
        }
      }
    };
    S.play(scene);
  };

  /* ---------------- every frame ---------------- */
  const beamStep = dt => {
    // (small steps: the same swing at any frame rate)
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120),
        load = loadOf(LEFT) + loadOf(RIGHT);
      omega += ((lean(diff()) - theta) * (15 / (1 + load * 0.014)) - omega * 1.9) * h;
      theta += omega * h;
      if (Math.abs(theta) > 0.34) {
        theta = Math.sign(theta) * 0.34;
        omega *= -0.3;
      }
      for (const p of pans) {
        p.sv += (-p.sway * 24 - p.sv * 2.4) * h;
        p.sway = clamp(p.sway + p.sv * h, -0.12, 0.12);
      }
    }
  };
  const again = () => {
    for (const q of items) {
      q.at = 'home';
      q.pan = q.hop = null;
      q.laid = false;
    }
    for (const p of pans) p.items = [];
    theta = lean(diff());
    omega = level = 0;
  };
  let was = false;
  const me = {
    items,
    /** is the way to the stair free */
    open: () => open() && !film,
    step({ dt }) {
      const at = here();
      if (!at && !was) return;
      if (at !== was) {
        was = at;
        if (held) {
          held.q.at = 'held';
          const q = held.q;
          held = null;
          goHome(q);
        }
        idle = 0;
        if (!at) return;
      }
      time += dt;
      // (a new dream stands it up again, an older game or a story point finds it sunk)
      if (!film && sunk !== (open() ? 1 : 0)) {
        sunk = open() ? 1 : 0;
        // (in the new dream every treasure lies in its own place again, or the old answer would still be on the pan)
        if (!sunk) again();
      }
      for (const p of pans) p.wasDown = p.down;
      beamStep(dt);
      place();
      wayIn();
      if (o.lamp) o.lamp.intensity += (smooth(sunk) * 2.4 - o.lamp.intensity) * Math.min(1, dt * 2);
      // the finger's treasure: heavy ones come along slowly
      if (held && held.up) {
        const q = held.q,
          p = S.fingerAt(held.cx, held.cy, new THREE.Vector3(X + OX, 1, o.stand[1] + OZ + 0.22));
        if (p) {
          const k = 1 - Math.exp(-dt * (26 - q.weight * 2.2)),
            to = [clamp(p.x - OX, -4, 4), Math.max(0.03, p.y - q.h * 0.3), o.stand[1] + 0.22];
          for (let i = 0; i < 3; i++) q.pos[i] += (to[i] - q.pos[i]) * k;
        }
        if (!girl.walking) {
          girl.poseName = 'up';
          girl.face = q.pos[0] + OX > girl.x ? 1 : -1;
        }
      }
      for (const q of items) {
        if (q.at === 'home') q.pos = [...o.home(q.name)];
        else if (q.at === 'pan') q.pos = slotAt(q);
        else if (q.at === 'fly') {
          const f = q.f,
            to = f.to();
          f.t += dt / f.secs;
          const k = Math.min(1, f.t),
            e = smooth(k);
          for (let i = 0; i < 3; i++) q.pos[i] = f.from[i] + (to[i] - f.from[i]) * e;
          q.pos[1] += Math.sin(k * Math.PI) * f.high;
          if (k >= 1) f.then();
        }
        let up = 0;
        if (q.hop) {
          q.hop.t += dt / q.hop.secs;
          if (q.hop.t >= 1) {
            q.hop = null;
            landed(q);
            if (q.pan) omega += q.pan.side * q.weight * 0.01;
          } else up = Math.sin(q.hop.t * Math.PI) * q.hop.h;
        }
        q.g.position.set(q.pos[0], q.pos[1] + up, q.pos[2]);
        q.g.rotation.z = q.at === 'pan' ? q.pan.sway : 0;
      }
      if (film) return;
      // level, at rest, nobody touching it
      const still = !held && RIGHT.items.length > 0 && items.every(q => q.at !== 'fly') && diff() === 0;
      if (sunk < 0.5 && still && Math.abs(theta) < 0.006 && Math.abs(omega) < 0.012 && !S.playing()) {
        level += dt;
        if (level > 0.9 && far() && !asked) {
          asked = true;
          come();
        }
        if (level > 0.9 && (!far() || level > 4) && !girl.walking) sink();
      } else {
        level = 0;
        asked = false;
      }
      // a long while of nothing: it creaks, and dust trickles out of the seam round its foot
      if (sunk < 0.5 && !S.playing()) {
        idle += dt;
        if (idle > 45 && time - creaked > 24) {
          creaked = time;
          sfx.squeak();
          omega += 0.05;
          for (const s of [-1, 1]) dust(X + s * 0.95, 0.08, Z + 0.45, 3);
        }
      }
    },
    /** for the tests: where everything is, in the world's measure */
    state: () => ({
      open: open(),
      sunk: +sunk.toFixed(3),
      film: film ? +film.t.toFixed(2) : null,
      theta: +theta.toFixed(4),
      omega: +omega.toFixed(4),
      diff: diff(),
      level: +level.toFixed(2),
      wins,
      left: LEFT.items.map(q => q.name),
      right: RIGHT.items.map(q => q.name),
      held: held ? held.q.name : null,
      at: Object.fromEntries(items.map(q => [q.name, q.at])),
      spots: Object.fromEntries(items.map(q => [q.name, [q.pos[0] + OX, q.pos[1] + q.h / 2, q.pos[2] + OZ + 0.02]])),
      pans: pans.map(p => [p.x + OX, p.y, Z0 + OZ])
    }),
    solutions,
    /** for the tests (__p.open): the way free without playing */
    mend() {
      S.coins.had('kk-schaal', true);
      sunk = 1;
      wayIn();
    }
  };
  me.bodies = bodies;
  lay(LEFT);
  place();
  wayIn();
  return me;
}
