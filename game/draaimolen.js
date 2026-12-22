// The carousel on Castle Island (docs/islands/kasteel-plan.md, beat 5): a clockwork merry-go-round behind the garden wall.
//   mounts      five paper animals on gold poles: three horses, a swan, a hare. A tap on one: the ring turns it to her side
//               and she climbs on. Five of them, so whichever she takes, the place across from her is a gap: there the
//               unicorn hops on, as the gap comes by. They rise and fall with the turning, hers with her on it
//   the key     a gold key on the music box beside it, the spring it winds in sight behind it. A finger turns it, either
//               way: `s` turns are stored (up to FULL) and spent by the ring, REVS rounds to a turn of the key; the more
//               there is the faster it goes. Which way she winds is which way it goes
//   a push      a finger drawn over the ring takes it along; laid still on it, it brakes. Pushed right round the other way,
//               the spring goes on driving it that way. Keys and stick: left and right push, up winds, down gets off
//   the tune    its notes sit on the ring, twelve a round: slow is slow, and backwards is backwards
//   the rings   three on an arm in front. A tap while she rides: she stands up in the stirrups and reaches; if a ring comes by
//               her hand it is on her arm (a second one goes over the unicorn's horn), and after a while it hangs back
//   the dragon  he creeps up when it turns, hops on behind her, is green and stiff for one whole round, and loves the rest
//   getting off a tap on her, or on the ground in front: it runs on until she is at the front, and stops there
// How to mount it, in a set's build:
//   const turn = draaimolen(S, { x, y, z, dragon: () => (valley.draak.state().friend ? valley.draak : null) });
//   turn.step(e) in the set's step, after the dragon's own; `draaimolen: turn` in its toys.
// It is 2.4 round and 3.6 high. In front of it (south) it needs ground to 2.75 from its middle, and the music box and the
// ring post stand 2.75 out, to the south-west and the south-east. Nothing is saved but one coin.
import { THREE, paper, card, circlePts, PAPER, whiteEdge } from './kit.js';
import { cutout, piece, ink, line, eye, E, S as SH, C, U, P } from './cut.js';
import { run } from './sister.js';

const TAU = Math.PI * 2,
  DEG = Math.PI / 180,
  // the mounts' circle, the board they stand on, the tent's edge, where one stands beside it
  R = 1.6,
  BOARD = 2.2,
  TENT = 2.36,
  EDGE = 2.72,
  OUT = 1.76,
  // the board's top, the tent's edge over the ground
  FLOOR = 0.3,
  RIM = 2.5,
  FULL = 4,
  REVS = 2.2,
  FAST = 4.2,
  COL = { cream: '#fbf3e6', rose: '#e39a9c', gold: '#e9bd57', gold2: '#cf9c35', mint: '#a9d8cc', lilac: '#bba6ea' },
  BITS = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  smooth = u => u * u * (3 - 2 * u),
  wrap = a => a - TAU * Math.round(a / TAU);

/* ---------------- the tune: a little waltz, its notes on the ring ---------------- */
// (midi numbers, a quarter note each, 0 for a rest; the bass under every bar's first)
const TUNE = [
    76, 0, 79, 84, 0, 79, 81, 0, 77, 79, 0, 0, 74, 0, 77, 83, 0, 81, 79, 76, 77, 76, 0, 0, 76, 0, 79, 84, 0, 88, 86, 0,
    81, 83, 0, 0, 84, 83, 81, 79, 0, 76, 77, 74, 71, 72, 0, 0
  ],
  BASS = [48, 52, 53, 52, 55, 55, 55, 48, 48, 52, 53, 55, 53, 52, 55, 48],
  hz = m => 440 * 2 ** ((m - 69) / 12);

/* ---------------- the mounts ---------------- */
const MW = 230,
  MH = 204,
  POLE = 104,
  MOUNT = 0.94,
  MK = MOUNT / MH;
const leg = (g, col, hoof, a, b, c, w = 9) => {
  piece(g, col, U(C(...a, ...b, w + 1, w - 1), C(...b, ...c, w - 1, w - 2)));
  piece(g, hoof, E(c[0] + 2, c[1] + 3, 9.5, 6), 0.5);
};
/** a saddle on its cloth, with a hem of little scallops */
const saddle = (g, x, y, cloth, hem, seat) => {
  piece(
    g,
    cloth,
    SH([
      [x - 25, y - 4],
      [x + 25, y - 4],
      [x + 29, y + 34],
      [x + 24, y + 42],
      [x - 24, y + 42],
      [x - 29, y + 34]
    ]),
    0.6
  );
  piece(g, hem, U(...[-20, -10, 0, 10, 20].map(d => E(x + d, y + 39, 6, 6))), 0.5);
  piece(
    g,
    seat,
    SH([
      [x - 27, y - 12],
      [x - 14, y + 1],
      [x + 12, y + 1],
      [x + 23, y - 13],
      [x + 25, y + 5],
      [x + 13, y + 15],
      [x - 15, y + 15],
      [x - 28, y + 5]
    ]),
    0.8
  );
};
const grin = (g, x, y, r, col = '#8A3D4C') =>
  line(
    g,
    col,
    2,
    [0.2, 0.35, 0.5, 0.65, 0.8].map(u => [x + Math.cos(u * Math.PI) * r, y + Math.sin(u * Math.PI) * r * 0.7])
  );
function horse(g, k) {
  const hoof = COL.gold;
  g.save();
  g.translate(2, 20);
  // the far legs, the tail
  for (const l of k.far) leg(g, k.c2, hoof, ...l);
  piece(g, k.mane2, U(...k.tail.map(([x, y, r]) => E(x, y, r, r * 0.9))));
  piece(g, k.c, U(E(98, 106, 50, 29), E(66, 104, 26, 27)));
  if (k.spots) ink(g, k.spots, U(E(62, 96, 7, 6), E(52, 112, 5, 5), E(72, 118, 6, 5), E(138, 108, 5, 5)));
  for (const l of k.near) leg(g, k.c, hoof, ...l, 10);
  // the neck and the head, bowed or thrown up
  g.save();
  g.translate(126, 100);
  g.rotate(k.bow || 0);
  g.translate(-126, -100);
  piece(
    g,
    k.c,
    SH([
      [108, 112],
      [118, 76],
      [138, 46],
      [164, 48],
      [158, 82],
      [144, 112]
    ])
  );
  piece(
    g,
    k.c2,
    P([
      [144, 32],
      [149, 9],
      [161, 28]
    ]),
    0.6
  );
  piece(g, k.c, U(E(160, 50, 24, 21), E(181, 62, 15, 13)));
  piece(
    g,
    k.mane,
    U(E(141, 30, 11, 10), E(131, 43, 12, 11), E(122, 58, 12, 11), E(115, 73, 12, 11), E(109, 88, 11, 10))
  );
  // the plume on its head
  piece(g, k.plume2, U(C(156, 28, 142, 4, 4, 7), C(156, 28, 170, 5, 4, 7)), 0.7);
  piece(g, k.plume, C(156, 28, 156, -4, 4, 8.5), 0.7);
  piece(g, COL.gold, E(156, 28, 7, 5), 0.5);
  eye(g, 166, 47, 5);
  ink(g, 'rgba(240,120,150,.4)', E(166, 61, 6.5, 4.5));
  ink(g, 'rgba(110,70,80,.55)', E(189, 58, 2.4, 2.2));
  grin(g, 181, 64, 6);
  line(g, k.cloth, 3, [
    [147, 40],
    [160, 66],
    [172, 72]
  ]);
  line(g, k.cloth, 3, [
    [172, 52],
    [172, 72],
    [140, 92]
  ]);
  ink(g, COL.gold, E(172, 71, 3.4, 3.4));
  g.restore();
  // roses on the breast strap
  line(g, k.cloth, 5, [
    [112, 104],
    [130, 112],
    [146, 104]
  ]);
  ink(g, k.plume, U(E(126, 110, 5.5, 5.5), E(140, 108, 5.5, 5.5)));
  ink(g, k.plume2, U(E(126, 110, 2.4, 2.4), E(140, 108, 2.4, 2.4)));
  saddle(g, 102, 78, k.cloth, k.hem, k.seat);
  g.restore();
}
const LEGS = {
  // rearing a little: the front legs folded up
  prance: {
    far: [
      [
        [80, 118],
        [70, 140],
        [62, 162]
      ],
      [
        [132, 116],
        [158, 122],
        [154, 142]
      ]
    ],
    near: [
      [
        [66, 118],
        [84, 142],
        [76, 164]
      ],
      [
        [128, 120],
        [152, 136],
        [142, 156]
      ]
    ]
  },
  // a gallop: stretched out both ways
  gallop: {
    far: [
      [
        [62, 116],
        [36, 132],
        [16, 128]
      ],
      [
        [134, 114],
        [168, 122],
        [190, 112]
      ]
    ],
    near: [
      [
        [60, 120],
        [42, 146],
        [22, 152]
      ],
      [
        [130, 120],
        [160, 140],
        [184, 140]
      ]
    ]
  },
  // a proud walk: one foreleg high
  parade: {
    far: [
      [
        [84, 118],
        [84, 142],
        [80, 165]
      ],
      [
        [130, 118],
        [132, 142],
        [132, 165]
      ]
    ],
    near: [
      [
        [64, 118],
        [58, 142],
        [60, 165]
      ],
      [
        [134, 116],
        [164, 118],
        [160, 142]
      ]
    ]
  }
};
function swan(g) {
  const w = '#FCF8F1',
    w2 = '#EADFD0';
  // the wave it swims on
  piece(
    g,
    '#8FC9CF',
    SH([
      [16, 176],
      [34, 160],
      [52, 170],
      [72, 158],
      [94, 170],
      [116, 158],
      [138, 170],
      [160, 158],
      [186, 168],
      [196, 184],
      [150, 194],
      [60, 194]
    ])
  );
  piece(
    g,
    w,
    SH([
      [14, 84],
      [34, 104],
      [62, 104],
      [106, 98],
      [150, 106],
      [170, 130],
      [156, 160],
      [118, 174],
      [70, 172],
      [36, 152],
      [20, 118]
    ])
  );
  piece(
    g,
    w,
    U(C(148, 132, 172, 108, 19, 14), C(172, 108, 166, 72, 14, 12), C(166, 72, 176, 48, 12, 11), E(182, 45, 18, 15))
  );
  piece(
    g,
    '#E88F4B',
    SH([
      [196, 36],
      [220, 50],
      [214, 58],
      [194, 54]
    ]),
    0.6
  );
  ink(g, '#4B3D3D', E(196, 43, 3.6, 4.6));
  eye(g, 184, 41, 4.6);
  ink(g, 'rgba(240,120,150,.4)', E(180, 53, 6, 4));
  // its crown
  piece(
    g,
    COL.gold,
    P([
      [166, 32],
      [163, 12],
      [172, 21],
      [179, 8],
      [186, 20],
      [196, 12],
      [193, 32]
    ]),
    0.7
  );
  ink(g, '#E98FB0', E(179, 25, 3, 3));
  // the wing: three rows of feathers
  piece(
    g,
    w2,
    SH([
      [36, 112],
      [10, 70],
      [44, 82],
      [66, 116],
      [92, 150],
      [56, 152]
    ]),
    0.8
  );
  piece(
    g,
    w,
    SH([
      [44, 122],
      [22, 88],
      [58, 98],
      [78, 128],
      [104, 158],
      [66, 160]
    ]),
    0.8
  );
  saddle(g, POLE, 98, '#F4A6C4', '#FBF3E6', '#CF7F98');
}
function hare(g) {
  const c = '#D8A878',
    c2 = '#BF8D60',
    cream = '#F6E8D2';
  // the far ear, the far legs, the tail
  piece(g, c2, C(150, 70, 112, 26, 8, 11));
  piece(g, c2, C(132, 130, 178, 146, 10, 8));
  piece(g, c2, U(C(74, 140, 44, 166, 11, 8), C(44, 166, 18, 170, 8, 7)));
  piece(g, cream, U(E(28, 106, 13, 12), E(20, 98, 9, 9)));
  piece(g, c, U(E(100, 122, 54, 28, -0.12), E(60, 126, 32, 31)));
  piece(g, cream, E(116, 142, 28, 10, -0.12), 0.4);
  // the near legs: pushed off behind, reaching out in front
  piece(g, c, U(C(66, 142, 52, 168, 14, 10), C(52, 168, 24, 184, 10, 8)));
  piece(g, c, U(C(136, 134, 172, 160, 11, 8), C(172, 160, 190, 160, 8, 8)));
  // the ruff, the head and the near ear laid back
  piece(g, '#F4A6C4', U(...[0, 1, 2, 3, 4, 5].map(i => E(130 + i * 6.4, 84 + i * 6.6, 11, 11))), 0.8);
  piece(g, c, U(E(164, 82, 27, 23), E(182, 92, 15, 12)));
  piece(g, c, C(158, 66, 130, 14, 9, 12));
  piece(g, '#F0B9BE', C(155, 58, 133, 20, 4, 6), 0.3);
  piece(g, cream, E(184, 97, 12, 8), 0.4);
  eye(g, 170, 78, 5.4);
  ink(g, 'rgba(240,120,150,.45)', E(166, 93, 7, 5));
  ink(g, '#8A4A55', E(196, 88, 3.6, 3));
  grin(g, 186, 96, 6);
  saddle(g, POLE, 96, '#9FC7A6', '#FBF3E6', '#7FA889');
}
const MOUNTS = [
  {
    name: 'wit',
    draw: g =>
      horse(g, {
        ...LEGS.prance,
        c: '#FCF8F1',
        c2: '#E6DBCB',
        mane: '#F4A6C4',
        mane2: '#DE86AC',
        plume: '#E98FB0',
        plume2: '#F8DDE4',
        cloth: '#C7728E',
        hem: '#F2CF7A',
        seat: '#A85A74',
        tail: [
          [42, 92, 13],
          [32, 106, 13],
          [26, 122, 12],
          [30, 137, 10]
        ]
      })
  },
  { name: 'zwaan', draw: swan },
  {
    name: 'nacht',
    draw: g =>
      horse(g, {
        ...LEGS.gallop,
        c: '#6F7FB4',
        c2: '#56659A',
        mane: '#F2CF7A',
        mane2: '#DDB04E',
        plume: '#F7EBCB',
        plume2: '#F2CF7A',
        cloth: '#F2CF7A',
        hem: '#FBF3E6',
        seat: '#CF9C35',
        spots: '#A9B5DA',
        bow: 0.16,
        tail: [
          [42, 90, 12],
          [28, 90, 12],
          [14, 96, 11],
          [4, 106, 9]
        ]
      })
  },
  { name: 'haas', draw: hare },
  {
    name: 'vos',
    draw: g =>
      horse(g, {
        ...LEGS.parade,
        c: '#CB7F63',
        c2: '#AE664C',
        mane: '#FBF0DC',
        mane2: '#E9D8BC',
        plume: '#9ED9CF',
        plume2: '#D3EEE7',
        cloth: '#7CC3B6',
        hem: '#FBF3E6',
        seat: '#4F9A8D',
        spots: '#DB9A80',
        bow: 0.1,
        tail: [
          [42, 92, 13],
          [34, 108, 13],
          [32, 124, 13],
          [36, 140, 11],
          [42, 152, 8]
        ]
      })
  }
];
// (how high her seat is over the mount's foot)
const SEAT = (MH - 101) * MK;

/* ---------------- the baby dragon on it: his own shapes (animals2.js), in the states he is in here ---------------- */
// frame 10, 11 stiff as a board, green and wide-eyed; 12 dizzy, a smoke ring at his mouth; 13, 14 his wings thrown up
const GREEN = { c: '#BFD08A', c2: '#9DB56E', belly: '#F3EFC8', pink: '#DDB7A6', wing: '#B3A9CF', wing2: '#9489B8' },
  WELL = { c: '#9ED9CF', c2: '#7CC3B6', belly: '#FCF0D6', pink: '#F4A6C4', wing: '#BBA6EA', wing2: '#A08BD6' };
function rider(g, f) {
  const ill = f < 12,
    joy = f > 12,
    k = joy ? WELL : GREEN,
    d = f === 11 ? 2 : 0;
  g.save();
  g.translate(4 + d, 0);
  if (ill) {
    // (the tail straight out behind him, like a stick)
    piece(
      g,
      k.pink,
      P([
        [4, 116],
        [18, 126],
        [6, 140]
      ])
    );
    piece(g, k.c2, C(18, 128, 74, 140, 6, 14));
  } else {
    piece(
      g,
      k.pink,
      SH([
        [22, 134],
        [7, 118],
        [18, 105],
        [31, 119]
      ])
    );
    piece(
      g,
      k.c2,
      SH([
        [78, 146],
        [50, 164],
        [22, 158],
        [14, 134],
        [24, 126],
        [34, 140],
        [50, 146],
        [76, 130]
      ])
    );
  }
  const up = f === 14 ? 10 : 0;
  if (joy)
    piece(
      g,
      k.wing2,
      SH([
        [84, 100],
        [70, 52],
        [82 + up, 14],
        [94, 34],
        [108 + up, 24],
        [104, 94]
      ])
    );
  piece(g, k.pink, U(E(50, 104, 7.5, 7.5), E(46, 122, 7.5, 7.5), E(50, 139, 7, 7)));
  piece(g, k.c, E(88, 126, 40, 40));
  piece(g, k.belly, E(102, 132, 24, 29), 0.4);
  for (const y of [120, 132, 144])
    line(g, '#E4D6A8', 1.6, [
      [84, y - 1],
      [102, y + 3],
      [120, y - 1]
    ]);
  piece(g, k.c, E(108, 160, 20, 7.5));
  if (joy)
    piece(
      g,
      k.wing,
      SH([
        [72, 114],
        [34, 82],
        [8 - up / 2, 34 - up],
        [30, 38],
        [30, 8],
        [50, 28],
        [62 + up / 2, 6],
        [74, 36],
        [90, 94]
      ]),
      0.8
    );
  else
    piece(
      g,
      k.wing,
      SH([
        [74, 98],
        [50, 104],
        [40, 132],
        [52, 130],
        [56, 146],
        [68, 134],
        [80, 140],
        [88, 106]
      ]),
      0.8
    );
  if (joy) piece(g, k.c, C(112, 122, 140, 104, 7, 6.5));
  else piece(g, k.c, C(112, 120, 110, 146, 7, 6));
  // the head
  g.translate(122, joy ? 66 : 70);
  g.rotate(joy ? -0.16 : f === 12 ? 0.12 : -0.04);
  piece(g, '#F6EBD4', E(-18, -31, 6, 10, -0.35));
  piece(g, '#F6EBD4', E(-2, -35, 6, 10, -0.05));
  piece(g, k.pink, U(E(-35, -14, 7, 7), E(-38, 2, 7, 7)));
  piece(g, k.c, U(E(0, 0, 38, 35), E(30, 12, 22, 18)));
  piece(
    g,
    k.c2,
    SH([
      [-14, -6],
      [-34, -22],
      [-42, -10],
      [-34, 4],
      [-16, 6]
    ]),
    0.7
  );
  ink(g, k.c2, E(45, 5, 2.2, 3.2));
  if (joy) {
    // laughing: his eye a little bow, his mouth wide open
    line(g, '#33262e', 3.4, [
      [2, 0],
      [6, -7],
      [12, -9],
      [18, -7],
      [21, 0]
    ]);
    ink(g, 'rgba(244,140,172,.8)', E(2, 14, 9, 6));
    ink(
      g,
      '#8A3D4C',
      SH([
        [22, 13],
        [48, 12],
        [42, 30],
        [28, 30]
      ])
    );
    ink(g, '#F4A6C4', E(36, 26, 7, 3.6));
  } else {
    piece(g, '#FBF6EA', E(11, -6, 14, 15), 0.4);
    ink(g, '#33262e', f === 12 ? E(17, -1, 4.6, 5.4) : E(12, -6, 3.4, 4));
    ink(g, 'rgba(120,160,80,.55)', E(0, 17, 10, 7));
    if (f === 12) ink(g, '#7A4A50', E(46, 18, 4, 5));
    else
      line(g, '#7A4A50', 2.4, [
        [24, 20],
        [29, 17],
        [34, 20],
        [39, 17],
        [44, 20]
      ]);
  }
  g.restore();
}

/* ---------------- card ---------------- */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};
const prism = (rTop, rBot, h, n, open = false) =>
  facet(
    new THREE.CylinderGeometry(rTop / Math.cos(Math.PI / n), rBot / Math.cos(Math.PI / n), h, n, 1, open, Math.PI / n)
  );
const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, typeof col === 'string' ? paper(col, o) : col);
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** a drawing cut out and stood up; its foot at 0, the point `px` of the drawing in the middle */
function cutCard(w, h, draw, k, px) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(w * k, h * k);
  geo.translate((w / 2 - px) * k, (h * k) / 2, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })
  );
  m.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: t,
    alphaTest: 0.5,
    side: THREE.DoubleSide
  });
  m.castShadow = true;
  return m;
}

export function draaimolen(S, o) {
  const { girl, uni, sfx } = S,
    { x, y, z } = o,
    [wx, wz] = S.at([x, z]),
    live = (to = S.root) => {
      const g = new THREE.Group();
      g.userData.live = true;
      to.add(g);
      return g;
    };

  /* ---------------- what stands still: the step, the music box, the ring post ---------------- */
  const still = new THREE.Group();
  still.position.set(x, y, z);
  S.root.add(still);
  const put = (m, px, py, pz, to = still) => {
    m.position.set(px, py, pz);
    to.add(m);
    return m;
  };
  put(mesh(prism(2.3, 2.38, 0.12, 12), '#e6dccd'), 0, 0.06, 0);
  put(mesh(prism(2.24, 2.28, 0.08, 12), COL.cream), 0, 0.16, 0);
  S.solid({ x, z, r: 2.3 });
  const polar = (deg, r) => [Math.cos(deg * DEG) * r, Math.sin(deg * DEG) * r];

  // the music box: a little cupboard with a round window, the spring in it, and the key on the spring's own axle
  const BOX = polar(152, 2.78),
    KEY_Y = 0.82,
    KEY_Z = 0.3;
  {
    const b = (w, h, d, c, py, pz = 0) => put(mesh(new THREE.BoxGeometry(w, h, d), c), BOX[0], py, BOX[1] + pz);
    b(1.02, 0.14, 0.54, '#c98a86', 0.07);
    b(0.9, 1.16, 0.42, COL.cream, 0.72);
    b(1.02, 0.1, 0.54, '#c98a86', 1.33);
    const roof = mesh(facet(new THREE.ConeGeometry(0.66, 0.3, 4, 1, false, Math.PI / 4)), COL.rose);
    roof.scale.z = 0.56;
    put(roof, BOX[0], 1.53, BOX[1]);
    put(card(circlePts(0.09, 71, 12), 0.03, paper(COL.gold)), BOX[0], 1.74, BOX[1]);
    const rim = card(circlePts(0.41, 72, 30), 0.05, paper(COL.gold), paper(COL.gold2), [
      circlePts(0.35, 73, 30).reverse()
    ]);
    put(rim, BOX[0], KEY_Y, BOX[1] + 0.225);
    const back = card(circlePts(0.36, 74, 30), 0.01, paper('#7a8fa8'));
    back.castShadow = false;
    put(back, BOX[0], KEY_Y, BOX[1] + 0.215);
    S.solid({ x: x + BOX[0], z: z + BOX[1], r: 0.42 });
  }
  const boxG = live();
  boxG.position.set(x + BOX[0], y + KEY_Y, z + BOX[1]);
  // the spring: one long strip, wound tighter round the axle the more is stored
  const COIL = 150,
    coil = (() => {
      const geo = new THREE.BufferGeometry(),
        idx = [];
      geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((COIL + 1) * 6), 3));
      const n = new Float32Array((COIL + 1) * 6),
        uv = new Float32Array((COIL + 1) * 4);
      for (let i = 0; i <= COIL; i++) {
        n[i * 6 + 2] = n[i * 6 + 5] = 1;
        uv[i * 4] = uv[i * 4 + 2] = i / 20;
        uv[i * 4 + 3] = 0.1;
        if (i < COIL) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const m = new THREE.Mesh(geo, paper('#f3d489', { side: THREE.DoubleSide }));
      m.position.z = 0.235;
      m.frustumCulled = false;
      boxG.add(m);
      return m;
    })();
  const layCoil = (s, turn) => {
    const a = coil.geometry.attributes.position,
      rounds = 2.4 + s * 1.15,
      // (loose, it lies against the case with room between its rounds; wound, it is packed round the axle)
      rOut = 0.335 - 0.012 * s,
      rIn = 0.07;
    for (let i = 0; i <= COIL; i++) {
      const u = i / COIL,
        q = Math.pow(u, 0.7 + s * 0.28),
        r = rIn + (rOut - rIn) * q,
        t = turn + u * rounds * TAU,
        w = 0.011;
      a.setXYZ(i * 2, Math.cos(t) * (r - w), -Math.sin(t) * (r - w), 0);
      a.setXYZ(i * 2 + 1, Math.cos(t) * (r + w), -Math.sin(t) * (r + w), 0);
    }
    a.needsUpdate = true;
  };
  const keyG = live(boxG);
  keyG.position.z = KEY_Z;
  {
    const lobe = s => {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = -2.5 + (i / 14) * 5;
        pts.push([s * (0.22 + Math.cos(a) * 0.125), Math.sin(a) * 0.125 * s]);
      }
      return pts;
    };
    const hole = s => circlePts(0.055, 80 + s, 14).map(([a, b]) => [a + s * 0.225, b]);
    // (the two wings of the key, cut from one sheet)
    const m = card([...lobe(1), ...lobe(-1)], 0.06, paper(COL.gold), paper(COL.gold2), [
      hole(1).reverse(),
      hole(-1).reverse()
    ]);
    keyG.add(m);
    const hub = mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8)), COL.gold2);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = -0.02;
    keyG.add(hub);
  }

  // the ring post: an arm that goes in under the tent's edge and along the ring, three hooks on it
  const POST = polar(-16, 2.78),
    RING_R = 2.02,
    ARM_Y = 2.12,
    HOOKS = [80, 65, 50].map(d => {
      const [a, b] = polar(d, RING_R);
      return { th: d * DEG, p: [a, ARM_Y - 0.34, b] };
    });
  {
    const post = mesh(prism(0.05, 0.065, ARM_Y + 0.12, 6), '#c98a86');
    put(post, POST[0], (ARM_Y + 0.12) / 2, POST[1]);
    put(mesh(prism(0.2, 0.24, 0.14, 6), COL.cream), POST[0], 0.07, POST[1]);
    put(card(circlePts(0.11, 75, 12), 0.03, paper(COL.gold)), POST[0], ARM_Y + 0.24, POST[1]);
    const bar = (a, b, t = 0.05) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        m = mesh(new THREE.BoxGeometry(d + 0.03, t, t), COL.gold);
      put(m, (a[0] + b[0]) / 2, ARM_Y, (a[1] + b[1]) / 2);
      m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    };
    bar(POST, polar(-16, RING_R));
    for (let d = -16; d < 82; d += 7) bar(polar(d, RING_R), polar(d + 7, RING_R));
    for (const h of HOOKS) put(mesh(new THREE.BoxGeometry(0.02, 0.17, 0.02), COL.gold2), h.p[0], ARM_Y - 0.09, h.p[2]);
    S.solid({ x: x + POST[0], z: z + POST[1], r: 0.2 });
  }
  const RING_GEO = (() => {
    const g = new THREE.TorusGeometry(0.135, 0.03, 5, 16);
    return facet(g);
  })();
  const rings = HOOKS.map((h, i) => {
    const g = live(),
      m = mesh(
        RING_GEO,
        paper([COL.gold, '#e98fb0', '#8fd0c4'][i], { extra: { emissive: '#e9bd57', emissiveIntensity: 0.12 } })
      );
    m.position.y = -0.155;
    g.add(m);
    return {
      g,
      m,
      th: h.th,
      home: [x + h.p[0], y + h.p[1] + 0.155, z + h.p[2]],
      at: 'hook',
      t: 0,
      sway: 0,
      from: null,
      n: 0
    };
  });

  /* ---------------- what turns ---------------- */
  const spin = live();
  spin.position.set(x, y, z);
  const body = live(spin);
  // twelve boards, two colours by turns: the turning shows
  for (let i = 0; i < 12; i++) {
    const w = mesh(
      facet(new THREE.CylinderGeometry(BOARD, BOARD, 0.09, 1, 1, false, (i / 12) * TAU, TAU / 12)),
      i % 2 ? '#efd9c6' : '#dba39c'
    );
    put(w, 0, FLOOR - 0.045, 0, body);
  }
  put(mesh(prism(0.19, 0.22, RIM - 0.1, 8), COL.cream), 0, FLOOR + (RIM - 0.1) / 2 - 0.02, 0, body);
  for (const [h, r] of [
    [FLOOR + 0.1, 0.32],
    [1.35, 0.25],
    [RIM - 0.22, 0.29]
  ])
    put(mesh(prism(r, r, 0.1, 8), COL.gold), 0, h, 0, body);
  // the tent: twelve strips, a hem of scallops, a gold ball and a flag
  for (let i = 0; i < 12; i++) {
    const s = mesh(
      facet(new THREE.ConeGeometry(TENT, 0.78, 1, 1, true, (i / 12) * TAU, TAU / 12)),
      i % 2 ? COL.cream : COL.rose,
      { side: THREE.DoubleSide }
    );
    put(s, 0, RIM + 0.39, 0, body);
  }
  const SC = [];
  for (let i = 0; i <= 8; i++)
    SC.push([Math.cos(Math.PI + (i / 8) * Math.PI) * 0.205, Math.sin(Math.PI + (i / 8) * Math.PI) * 0.15 - 0.06]);
  SC.push([0.205, 0.03], [-0.205, 0.03]);
  for (let i = 0; i < 36; i++) {
    const a = ((i + 0.5) / 36) * TAU,
      m = card(SC, 0.03, paper(i % 2 ? COL.cream : '#d98a90'), whiteEdge);
    // (along the twelve flat sides, not on the round)
    const side = (Math.floor(i / 3) + 0.5) * (TAU / 12),
      r = (TENT * Math.cos(Math.PI / 12)) / Math.cos(a - side);
    put(m, Math.cos(a) * r, RIM, Math.sin(a) * r, body);
    m.rotation.y = Math.PI / 2 - side;
  }
  for (const k of [0, 1]) {
    const m = card(circlePts(0.15, 333 + k, 12), 0.03, paper(COL.gold));
    put(m, 0, RIM + 0.86, 0, body);
    m.rotation.y = (k * Math.PI) / 2;
  }
  // the mounts, on their poles
  const mounts = MOUNTS.map((q, i) => {
    const th = (i / 5) * TAU,
      pole = mesh(facet(new THREE.CylinderGeometry(0.026, 0.026, RIM - FLOOR + 0.1, 6)), COL.gold);
    put(pole, Math.cos(th) * R, (RIM + FLOOR) / 2 + 0.05, Math.sin(th) * R, body);
    const m = cutCard(MW, MH, q.draw, MK, POLE);
    m.userData.live = true;
    spin.add(m);
    return { ...q, i, th, m, up: 0 };
  });
  // little lamps along the hem, lit in the evening
  const bulbMat = new THREE.MeshStandardMaterial({
      color: '#f7e6bd',
      emissive: '#ffcf7a',
      emissiveIntensity: 0,
      roughness: 0.8
    }),
    bulbs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.036), bulbMat, 24);
  bulbs.userData.live = true;
  for (let i = 0; i < 24; i++) {
    // (two on each flat side of the hem)
    const side = (Math.floor(i / 2) + 0.5) * (TAU / 12),
      u = ((i % 2) - 0.5) * 0.61,
      r = TENT * Math.cos(Math.PI / 12) + 0.03;
    bulbs.setMatrixAt(
      i,
      new THREE.Matrix4().makeTranslation(
        Math.cos(side) * r - Math.sin(side) * u,
        RIM + 0.02,
        Math.sin(side) * r + Math.cos(side) * u
      )
    );
  }
  spin.add(bulbs);
  S.glue(body);

  /* ---------------- the clockwork ---------------- */
  // a: how far the ring has turned (its front goes to the right as it grows), w: how fast. What is at angle th0 on the ring
  // stands at th0 - a in the world (0 east, a quarter round south, to the camera)
  let a = 0,
    w = 0,
    s = 0,
    dir = 1,
    wound = 1,
    key = 0,
    keyWas = 0,
    caught = true,
    time = 0,
    pin = 0,
    turns = 0,
    fastest = 0,
    stars = 0,
    idle = 0,
    creak = 0;
  // (she: which mount, and what she is doing: null, 'on' climbing, 'ride', 'off')
  let mode = null,
    mine = -1,
    t = 0,
    leave = false,
    next = -1,
    walkTo = null,
    from = null,
    coming = null,
    reach = 0,
    reachMax = 1,
    stand = 0,
    got = 0;
  const near = d => S.where() === 'kasteel' && Math.hypot(girl.x - wx, girl.z - wz) < d;
  /** where the ring has to stop so that what is at th0 on it stands at `th`: how far on from here (the way it goes; when it
   *  hardly moves, the shorter way) */
  const toGo = (th0, th) => {
    const d = wrap(th0 - th - a),
      way = Math.abs(w) < 0.6 ? Math.sign(d) || 1 : Math.sign(w);
    return Math.sign(d) === way || Math.abs(d) < 0.02 ? d : d + way * TAU;
  };
  /** bring it to rest `left` further on; true when it is there */
  const bring = (left, dt, top = 1.2, brake = 1.1) => {
    const g = Math.sign(left),
      d = Math.abs(left);
    if (d < 0.012) {
      a += left;
      w = 0;
      return true;
    }
    const v = Math.min(Math.max(Math.abs(w), top), Math.sqrt(2 * brake * d) + 0.05);
    w += clamp(g * v - w, -dt * 5, dt * 2.4);
    if (w * g > 0 && Math.abs(w) * dt > d) w = left / dt;
    return false;
  };
  const tuneOn = () => near(13);
  function play(n) {
    const i = ((n % TUNE.length) + TUNE.length) % TUNE.length;
    if (TUNE[i]) sfx.note(hz(TUNE[i]));
    if (i % 3 === 0) sfx.note(hz(BASS[i / 3]));
  }
  /** her finger turned the key by `d` (one turn is 1; to the right is more than 0) */
  function wind(d) {
    if (!d) return;
    idle = 0;
    creak = 0;
    if (s < 0.004) wound = Math.sign(d);
    const more = Math.sign(d) === wound,
      was = s;
    s = more ? Math.min(FULL, s + Math.abs(d)) : Math.max(0, s - Math.abs(d));
    key += more ? wound * (s - was) : -wound * (was - s);
    // (which way she winds is which way it goes: under way the other way round, it slows, stands and turns back)
    if (more) dir = wound;
    if (Math.abs(key - keyWas) > 1 / 10) {
      keyWas = key;
      sfx.tick();
    }
    if (more && s >= FULL && was < FULL) sfx.knock();
    if (!mode && !coming) caught = false;
  }

  /* ---------------- her finger ---------------- */
  const at = (px, py, pz) => S.onScreen(px, py, pz),
    dist = (cx, cy, p) => Math.hypot(cx - p[0], cy - p[1]);
  const keyAt = () => at(wx + BOX[0], y + KEY_Y, wz + BOX[1] + KEY_Z),
    ringAt = q => at(q.g.position.x + wx - x, q.g.position.y - 0.155, q.g.position.z + wz - z),
    thOf = i => mounts[i].th - a,
    mountAt = i => {
      const th = thOf(i);
      return at(wx + Math.cos(th) * R, y + FLOOR + mounts[i].up + MOUNT * 0.5, wz + Math.sin(th) * R);
    };
  /** how many points of the screen one step is at the ring's front */
  const scale = () => {
    const [cx, cz] = S.camAt(),
      l = Math.hypot(cx - wx, cz - wz) || 1,
      ux = (cx - wx) / l,
      uz = (cz - wz) / l,
      p = at(wx + ux * R - uz * 0.5, y + 0.6, wz + uz * R + ux * 0.5),
      q = at(wx + ux * R + uz * 0.5, y + 0.6, wz + uz * R - ux * 0.5);
    return Math.max(12, dist(p[0], p[1], q));
  };
  /** the mount under the finger: the nearest drawing, the front ones first */
  const mountUnder = (cx, cy) => {
    const k = scale();
    let best = -1,
      bd = 1.25;
    for (const q of mounts) {
      const p = mountAt(q.i),
        d = Math.hypot((cx - p[0]) / (0.55 * k), (cy - p[1]) / (0.52 * k)) + (1 - Math.sin(thOf(q.i))) * 0.16;
      if (d < bd) {
        bd = d;
        best = q.i;
      }
    }
    return best;
  };
  // what the finger has: { what: 'key' | 'ring', id, x, y, ... }
  let hold = null,
    pointer = -1;
  const keyTurn = (cx, cy) => {
    const p = keyAt();
    return dist(cx, cy, p) < 7 ? null : Math.atan2(cy - p[1], cx - p[0]);
  };
  const grab = (what, cx, cy, id) => {
    hold = {
      what,
      id,
      x: cx,
      y: cy,
      x0: cx,
      y0: cy,
      t: 0,
      moved: false,
      da: 0,
      v: w,
      last: what === 'key' ? keyTurn(cx, cy) : null
    };
    idle = 0;
  };
  const drag = (cx, cy) => {
    if (!hold) return;
    if (!hold.moved && dist(cx, cy, [hold.x0, hold.y0]) > 7) {
      hold.moved = true;
      if (hold.what === 'ring') {
        hold.x = cx;
        if (!mode && !coming) caught = false;
      }
    }
    if (hold.what === 'key') {
      const q = keyTurn(cx, cy);
      if (q !== null && hold.last !== null) wind(wrap(q - hold.last) / TAU);
      if (q !== null) hold.last = q;
    } else if (hold.moved) hold.da += (cx - hold.x) / (scale() * R);
    hold.x = cx;
    hold.y = cy;
  };
  const release = tapped => {
    const h = hold;
    hold = null;
    if (!h || h.moved || !tapped) return;
    if (h.what === 'key') {
      // (only touched: it gives a little under her finger)
      creak = 0.6;
      sfx.tick();
    } else if (!mode) choose(mountUnder(h.x, h.y), h.x);
    else tapped2(h);
  };
  /** a tap on nothing in particular while she rides */
  function tapped2(h) {
    if (mode !== 'ride') return;
    const g = S.groundAt(h.x, h.y),
      [cx, cz] = S.camAt(),
      l = Math.hypot(cx - wx, cz - wz) || 1;
    // on the ground in front of it or beside it: off she gets, and goes there
    const ux = (cx - wx) / l,
      uz = (cz - wz) / l,
      fore = g ? (g[0] - wx) * ux + (g[1] - wz) * uz : 0,
      aside = g ? Math.abs((g[0] - wx) * uz - (g[1] - wz) * ux) : 0;
    if (g && (fore > 2.65 || (aside > 2.7 && fore > -4))) {
      walkTo = g;
      getOff();
      return;
    }
    // on another mount while it stands: she changes over
    const m = mountUnder(h.x, h.y);
    if (Math.abs(w) < 0.12 && m >= 0 && m !== mine && s < 0.02) {
      next = m;
      getOff();
      return;
    }
    stretch(0.75);
  }
  addEventListener('pointerdown', e => (pointer = e.pointerId), true);
  addEventListener('pointermove', e => hold && hold.id === e.pointerId && drag(e.clientX, e.clientY));
  addEventListener('pointerup', e => hold && hold.id === e.pointerId && release(true));
  addEventListener('pointercancel', e => hold && hold.id === e.pointerId && release(false));
  addEventListener('blur', () => release(false));

  /* ---------------- she chooses, climbs on and gets off ---------------- */
  /** a free spot beside it at angle th (radians), or null */
  const beside = (th, r = EDGE) => {
    const p = [wx + Math.cos(th) * r, wz + Math.sin(th) * r];
    return S.free(p[0], p[1], y) && S.heightAt(...p) !== null ? p : null;
  };
  const FRONT = 90 * DEG;
  function choose(i, cx) {
    if (S.playing() || S.flying()) return;
    if (i < 0) {
      // (the tent, the boards: the one nearest the finger, of those in front)
      let bd = 1e9;
      for (const q of mounts) {
        const d = Math.abs(mountAt(q.i)[0] - (cx ?? mountAt(q.i)[0])) + (Math.sin(thOf(q.i)) < 0 ? 200 : 0);
        if (d < bd) {
          bd = d;
          i = q.i;
        }
      }
    }
    const her = Math.atan2(girl.z - wz, girl.x - wx),
      want = her < -Math.PI / 2 ? 128 * DEG : clamp(her, 82 * DEG, 128 * DEG);
    let th = want,
      p = null;
    for (const d of [0, 8, -8, 16, -16, 24, -24, 36, -36]) {
      const q = clamp(want + d * DEG, 80 * DEG, 130 * DEG);
      if ((p = beside(q))) {
        th = q;
        break;
      }
    }
    if (!p) return;
    sfx.peep();
    caught = true;
    coming = { i, th, p, there: false, t: 0, still: 0 };
    const mineNow = coming;
    S.walkThen(p[0], p[1], () => (mineNow.there = true), 0.5);
  }
  function climb(i) {
    if (S.playing()) {
      coming = null;
      return;
    }
    S.play(toy);
    coming = null;
    mine = i;
    mode = 'on';
    t = 0;
    leave = false;
    next = -1;
    walkTo = null;
    reach = 0;
    from = [girl.x, girl.z];
    {
      const [cx, cz] = S.camAt();
      seen.yaw = Math.atan2(cx - girl.x, cz - wz);
      seen.x = girl.x;
    }
    girl.walking = false;
    sfx.hop();
  }
  const getOff = () => {
    if (mode !== 'ride' || leave) return;
    leave = true;
    reach = 0;
    if (hold && hold.what === 'ring') hold = null;
  };
  const stretch = secs => {
    if (mode !== 'ride' || leave || reach > 0) return;
    reach = reachMax = secs;
    got = 0;
    sfx.swish(1);
  };

  /** put a figure on the ring at angle th (the world's), r out, `on` further along its card, `up` over the ground. Its card is
   *  turned as the mounts are: along the ring, but quicker past the sideways moment, when a card is only a line */
  const turned = (px, pz, th) => {
    const [cx, cz] = S.camAt(),
      cy = Math.atan2(cx - px, cz - pz),
      q = wrap(Math.PI / 2 - th - cy),
      c = Math.cos(q),
      c2 = Math.sign(c || 1) * Math.pow(Math.abs(c), 0.5);
    return cy + Math.atan2((Math.sin(q) < 0 ? -1 : 1) * Math.sqrt(Math.max(0, 1 - c2 * c2)), c2);
  };
  const spotOn = (th, r, on = 0) => {
    const px = wx + Math.cos(th) * r,
      pz = wz + Math.sin(th) * r,
      yaw = turned(px, pz, th);
    return [px + Math.cos(yaw) * on, pz - Math.sin(yaw) * on, yaw];
  };
  const bobAt = i => 0.13 + Math.sin(a * 2 + i * 2.51) * 0.13;
  const herTh = () => thOf(mine);

  /* ---------------- the unicorn: it waits at the edge, and hops on as its place comes by ---------------- */
  let uMode = null,
    uT = 0,
    uFrom = null,
    uSpot = null;
  const uTh = () => herTh() + Math.PI;
  const passes = (th, spotTh, dt) => Math.abs(wrap(th - spotTh)) < 0.09 + Math.abs(w) * dt;
  function stepUni(dt) {
    if (!uni || uni.away || !uni.g.visible) {
      uMode = 'none';
      return;
    }
    uni.busy = true;
    uT += dt;
    if (!uMode || uMode === 'none') {
      const mineTh = Math.atan2(from[1] - wz, from[0] - wx);
      // (at its right side, whole in the picture; in front its feet fall off it)
      uSpot = [32, 42, 24, 54, 118]
        .map(d => ({ th: d * DEG, p: beside(d * DEG, EDGE + 0.05) }))
        .find(q => q.p && Math.abs(q.th - mineTh) > 0.4);
      uMode = uSpot ? 'edge' : 'stay';
      uT = 0;
    }
    if (uMode === 'edge') {
      const there = run(uni, ...uSpot.p, dt, 2.4) || Math.hypot(uni.x - uSpot.p[0], uni.z - uSpot.p[1]) < 0.12;
      if (there) {
        uni.walking = false;
        uni.view = 'side';
        uni.face = uni.x > wx ? -1 : 1;
        if (!leave && mode === 'ride' && Math.abs(w) > 0.12 && passes(uTh(), uSpot.th, dt)) {
          uMode = 'hop';
          uT = 0;
          uFrom = [uni.x, uni.z];
          sfx.hop();
        }
      } else if (uT > 9) uMode = 'stay';
      // (something in its way: it looks on from there)
    } else if (uMode === 'hop' || uMode === 'on') {
      const k = uMode === 'on' ? 1 : Math.min(1, uT / 0.42),
        [ux, uz, yaw] = spotOn(uTh(), OUT);
      uni.walking = false;
      uni.x = uFrom[0] + (ux - uFrom[0]) * k;
      uni.z = uFrom[1] + (uz - uFrom[1]) * k;
      uni.lift = FLOOR * k + Math.sin(k * Math.PI) * 0.45;
      uni.face = 1;
      uni.view = 'side';
      uni.yaw = k > 0.5 ? yaw : null;
      if (k >= 1 && uMode === 'hop') {
        uMode = 'on';
        sfx.neigh(1.2);
      }
    }
  }

  /* ---------------- the baby dragon ---------------- */
  let drake = null,
    dMode = null,
    dT = 0,
    dTurn = 0,
    dWay = null,
    dFrom = null,
    dSpot = null,
    loves = false,
    oldAct = null,
    dFrame = 0,
    dizzy = 0,
    asks = 0,
    dWait = 0,
    rounds = 0;
  const HIS = 36 * DEG;
  const maker = () => {
    const q = typeof o.dragon === 'function' ? o.dragon() : o.dragon;
    return q ? q.f || q : null;
  };
  const borrow = f => {
    drake = f;
    if (!f.molen) {
      // (his own drawings stay; the ones he needs here come after them)
      const own = f.views.side;
      f.views.side = (g, i) => (i >= 10 ? rider(g, i) : own(g, i));
      f.molen = true;
    }
    oldAct = f.act || (() => {});
    f.act = () =>
      f.setFrame(
        dFrame + (dFrame === 10 && Math.floor(time * 11) % 2 ? 1 : dFrame === 13 && Math.floor(time * 5) % 2 ? 1 : 0)
      );
    dFrame = 0;
    dWay = null;
  };
  const giveBack = () => {
    if (!drake) return;
    drake.act = oldAct;
    drake.walking = false;
    drake.yaw = null;
    drake.lean = 0;
    drake.lift = 0;
    drake.floatY = undefined;
    drake.setFrame(0);
    drake = oldAct = null;
    dMode = null;
    dWait = 0;
  };
  const trot = (to, dt, v) => {
    if (!dWay || dWay.to !== to) dWay = { to, pts: [...S.wayFor(drake, ...to), to] };
    const q = dWay.pts[0],
      dx = q[0] - drake.x,
      dz = q[1] - drake.z,
      d = Math.hypot(dx, dz),
      st = v * dt;
    if (d <= st) {
      drake.x = q[0];
      drake.z = q[1];
      if (dWay.pts.length > 1) dWay.pts.shift();
      else {
        drake.walking = false;
        return true;
      }
      return false;
    }
    drake.x += (dx / d) * st;
    drake.z += (dz / d) * st;
    drake.walking = v > 0;
    if (Math.abs(dx) > 0.05) drake.face = Math.sign(dx);
    return false;
  };
  // the smoke ring he puffs when the first round is over
  const smoke = [0, 1].map(i => {
    const g = live(),
      m = card(circlePts(0.2, 300 + i, 18), 0.03, paper('#e3ddd6'), whiteEdge, [
        circlePts(0.115, 310 + i, 16).reverse()
      ]);
    m.castShadow = false;
    g.add(m);
    g.visible = false;
    return { g, t: -1, x: 0, y: 0, z: 0 };
  });
  const puff = () => {
    const q = smoke.find(r => r.t < 0) || smoke[0];
    q.t = 0;
    const yaw = drake.yaw ?? 0;
    q.x = drake.x - wx + x + Math.cos(yaw) * 0.5;
    q.y = (drake.y || y) + 0.62;
    q.z = drake.z - wz + z - Math.sin(yaw) * 0.5;
    sfx.puff();
  };
  function stepSmoke(dt) {
    for (const q of smoke) {
      if (q.t < 0) continue;
      q.t += dt;
      const u = q.t / 3.4;
      q.g.visible = u < 1;
      if (u >= 1) {
        q.t = -1;
        continue;
      }
      const [cx, cz] = S.camAt();
      q.g.position.set(q.x + Math.sin(q.t * 2) * 0.06, q.y + u * 2.1, q.z + 0.1);
      q.g.rotation.y = Math.atan2(cx - q.x - wx + x, cz - q.z - wz + z);
      q.g.scale.setScalar((0.5 + u * 1.3) * (u > 0.85 ? Math.max(0.01, (1 - u) / 0.15) : 1));
    }
  }
  const herPlace = () => herTh() + HIS;
  function stepDragon(dt) {
    dT += dt;
    if (!drake) {
      // he comes when it has been turning a moment, and the unicorn is on it
      const going =
        mode === 'ride' && !leave && Math.abs(w) > 0.3 && (uMode === 'on' || uMode === 'none' || uMode === 'stay');
      dWait = going ? dWait + dt : 0;
      if (dWait < (loves ? 0.3 : 1.1)) return;
      const f = maker();
      if (!f || !f.g.visible || Math.hypot(f.x - wx, f.z - wz) > 11) return;
      dSpot = [122, 112, 100, 88].map(d => ({ th: d * DEG, p: beside(d * DEG) })).find(q => q.p);
      if (!dSpot) return;
      borrow(f);
      dMode = 'creep';
      dT = 0;
    }
    const f = drake;
    f.hopV = Math.min(f.hopV || 0, 3);
    if (dMode === 'creep') {
      if (mode !== 'ride' || leave) return giveBack();
      // (a few careful steps, a stop to look, a few more; when he knows it he runs)
      const v = loves ? 3 : dT % 0.9 < 0.6 ? 2.1 : 0;
      f.lean = loves ? 0 : 0.07 * f.face * (v ? 1 : -1);
      if (trot(dSpot.p, dt, v)) {
        dMode = 'watch';
        dT = 0;
        f.lean = 0;
        f.face = 1;
        sfx.sniff();
      }
    } else if (dMode === 'watch') {
      if (mode !== 'ride' || leave) return giveBack();
      f.walking = false;
      f.face = thOf(mine) > dSpot.th ? -1 : 1;
      if (dT > (loves ? 0 : 1.2) && Math.abs(w) > 0.12 && Math.abs(w) < 3 && passes(herPlace(), dSpot.th, dt)) {
        dMode = 'leap';
        dT = 0;
        dFrom = [f.x, f.z];
        sfx.hop();
      }
    } else if (dMode === 'leap' || dMode === 'ride') {
      const k = dMode === 'ride' ? 1 : Math.min(1, dT / 0.42),
        [px, pz, yaw] = spotOn(herPlace(), OUT);
      f.walking = false;
      f.x = dFrom[0] + (px - dFrom[0]) * k;
      f.z = dFrom[1] + (pz - dFrom[1]) * k;
      f.floatY = f.y = y + FLOOR * k + Math.sin(k * Math.PI) * 0.4;
      f.face = 1;
      f.yaw = k > 0.5 ? yaw : null;
      if (dMode === 'leap') {
        if (k >= 1) {
          dMode = 'ride';
          dT = 0;
          dTurn = 0;
          dizzy = 0;
        }
        return;
      }
      const was = dTurn;
      dTurn += Math.abs(w) * dt;
      rounds = Math.floor(dTurn / TAU);
      if (!loves) {
        // round one: stiff as a board. He wants off. There is no off
        dFrame = dizzy > 0 ? 12 : 10;
        f.lean = -0.1 + (dizzy > 0 ? Math.sin(dT * 7) * 0.09 : 0);
        if (was < TAU * 0.12 && dTurn >= TAU * 0.12) sfx.squeak();
        if (dTurn >= TAU && !dizzy) {
          dizzy = 0.01;
          puff();
        }
        if (dizzy > 0 && (dizzy += dt) > 1.1) {
          // and then, all at once
          loves = true;
          dizzy = 0;
          f.lean = 0;
          f.hopV = 3;
          sfx.giggle();
          S.confetti(f.x, f.y + 0.9, f.z + 0.1, BITS, 14, S.heartGeo, 2.2);
          S.coins.reward('draaimolen-draakje', f.x, f.y + 1, f.z);
        }
      } else {
        f.lean = Math.sin(time * 5) * 0.07;
        const going = Math.abs(w) > 0.15;
        dFrame = going || asks > 0 ? 13 : 0;
        asks = Math.max(0, asks - dt);
        if (going && Math.floor(dTurn / (TAU / 2)) !== Math.floor(was / (TAU / 2))) {
          f.hopV = 2;
          sfx.peep();
        }
        // (it stands still: again! again!)
        if (!going) {
          f.lean = 0;
          if (dT > 2.4) {
            dT = 0;
            asks = 0.7;
            f.hopV = 2.4;
            sfx.peep();
          }
        }
      }
      if (mode !== 'ride') {
        // off he hops, beside where he is
        const th = herPlace(),
          p =
            [0, 6, -6, 12, -12, 20, -20, 30, -30, 45, -45].map(d => beside(th + d * DEG)).find(Boolean) ||
            beside(dSpot.th) ||
            dSpot.p;
        dMode = 'down';
        dT = 0;
        dFrom = [f.x, f.z, ...p];
        sfx.hop();
      }
    } else if (dMode === 'down') {
      const k = Math.min(1, dT / 0.42);
      f.walking = false;
      f.x = dFrom[0] + (dFrom[2] - dFrom[0]) * k;
      f.z = dFrom[1] + (dFrom[3] - dFrom[1]) * k;
      f.floatY = f.y = y + FLOOR * (1 - k) + Math.sin(k * Math.PI) * 0.4;
      f.yaw = null;
      f.lean = 0;
      if (k >= 1) {
        f.floatY = undefined;
        dMode = 'again';
        dT = 0;
        asks = 0;
      }
    } else if (dMode === 'again') {
      // on the ground: he jumps up and down for more (or, after half a round, only sways)
      f.walking = false;
      f.face = wx > f.x ? 1 : -1;
      dFrame = loves && dT % 1.1 < 0.6 ? 13 : 0;
      if (loves && Math.floor(dT / 1.1) !== Math.floor((dT - dt) / 1.1) && dT < 3) {
        f.hopV = 2.4;
        sfx.peep();
      }
      if (!loves) f.lean = Math.sin(dT * 6) * 0.1 * Math.max(0, 1 - dT / 1.6);
      if (dT > (loves ? 3.2 : 1.6)) giveBack();
    }
  }

  /* ---------------- the rings ---------------- */
  const handTh = () => herTh() - 0.2;
  function stepRings(dt) {
    const h = mode === 'ride' ? S.hand(girl) : null;
    let onArm = 0;
    for (const q of rings) {
      q.t += dt;
      q.sway *= Math.exp(-dt * 1.1);
      if (q.at === 'hook') {
        q.g.position.set(...q.home);
        q.m.rotation.set(0, Math.PI / 2 - q.th + Math.sin(q.t * 0.8 + q.th * 9) * 0.25, 0);
        q.g.rotation.set(Math.sin(q.t * 5) * q.sway, 0, Math.sin(q.t * 4.4 + 1) * q.sway * 0.8);
        if (mode !== 'ride') continue;
        const off = Math.abs(wrap(handTh() - q.th));
        // (she goes by: the air stirs it a little)
        if (off < 0.1) q.sway = Math.max(q.sway, Math.min(0.22, Math.abs(w) * 0.07));
        if (!got && reach > 0 && reach < reachMax - 0.08 && off < 0.17 + Math.abs(w) * dt) {
          q.at = 'fly';
          q.to =
            rings.some(r => r !== q && r.at === 'arm') && uMode === 'on' && !rings.some(r => r.at === 'horn')
              ? 'horn'
              : 'arm';
          q.t = 0;
          q.from = q.g.position.toArray();
          got++;
          q.n++;
          sfx.jingle();
          S.confetti(
            q.from[0] + wx - x,
            q.from[1],
            q.from[2] + wz - z + 0.1,
            ['#f2c65c', '#fbf5ea', '#f4a6c4'],
            7,
            S.starGeo,
            1.4
          );
          reach = Math.min(reach, 0.25);
        }
        continue;
      }
      // (what it is on, or going to)
      let to = q.home;
      if (q.to === 'arm' && h) {
        const yaw = girl.yaw ?? 0,
          b = onArm++ * 0.1;
        to = [h.x - wx + x - Math.cos(yaw) * (0.02 + b), h.y + 0.13, h.z - wz + z + Math.sin(yaw) * (0.02 + b) + 0.03];
      } else if (q.to === 'horn' && uMode === 'on') {
        const p = uni.point(HORN, 0.03);
        to = [p.x - wx + x, p.y + 0.155, p.z - wz + z];
      } else if (q.to !== 'hook') {
        // (she got off: it goes home)
        q.at = 'fly';
        q.to = 'hook';
        q.t = 0;
        q.from = q.g.position.toArray();
      }
      const spinIt = time * 9;
      if (q.at === 'fly') {
        const k = Math.min(1, q.t / (q.to === 'hook' ? 0.8 : 0.32)),
          e = smooth(k);
        q.g.position.set(...q.from.map((v, i) => v + (to[i] - v) * e + (i === 1 ? Math.sin(k * Math.PI) * 0.35 : 0)));
        q.g.rotation.set(0, 0, 0);
        q.m.rotation.set(0, spinIt, 0);
        if (k >= 1) {
          if (q.to === 'hook') {
            q.at = 'hook';
            q.sway = 0.4;
            sfx.ding();
          } else q.at = q.to;
          q.t = 0;
        }
      } else {
        q.g.position.set(...to);
        // (round and round her arm, slower and slower)
        q.m.rotation.set(
          q.at === 'horn' ? Math.PI / 2 - 0.35 : 0.35,
          14 * (1 - Math.exp(-q.t * 0.5)) + (q.at === 'horn' ? 0 : 0.6),
          0
        );
        if (q.t > 9 || leave) {
          q.at = 'fly';
          q.to = 'hook';
          q.t = 0;
          q.from = q.g.position.toArray();
          sfx.swish(1);
        }
      }
    }
  }

  /* ---------------- the ring turns ---------------- */
  function turn(dt, inp) {
    time += dt;
    const push = mode === 'ride' && !leave && inp ? inp.x : 0;
    if (hold) hold.t += dt;
    const by = hold && hold.what === 'ring' && (hold.moved || hold.t > 0.22);
    const stopped = mode === 'on' || mode === 'off' || coming || leave || (caught && !by);
    if (push) {
      w += push * 2.4 * dt;
      idle = 0;
    }
    if (mode === 'on' || mode === 'off') w = 0;
    else if (coming) {
      coming.t += dt;
      if (bring(toGo(mounts[coming.i].th, coming.th), dt) && coming.there) climb(coming.i);
      else if (coming.t > 12) coming = null;
    } else if (leave) {
      if (bring(toGo(mounts[mine].th, offAt()), dt, 1.35, 1.3)) down();
    } else if (by) {
      // (her hand on it: it goes as her finger goes, a little late, for it is heavy)
      const v = hold.da / Math.max(dt, 0.001);
      hold.da = 0;
      hold.v += (v - hold.v) * Math.min(1, dt * 14);
      w += (clamp(hold.v, -FAST, FAST) - w) * Math.min(1, dt * 7);
    } else if (caught) w *= Math.exp(-dt * 3);
    // (a hand that takes the ring the other way round turns the clockwork over too)
    if ((by || push) && Math.abs(w) > 0.12) dir = Math.sign(w);
    if (!stopped && !by) {
      // the spring: it pushes up to a pace that falls as it runs down
      if (s > 0.004) {
        const v = 1.75 * Math.pow(s / FULL, 0.42);
        if (w * dir < v) w += dir * Math.min(dt * 1.1, v - w * dir);
      } else if (mode === 'ride' && !push && Math.abs(w) < 0.5 && Math.abs(w) > 0.001) {
        // (its last bit: it runs out with her in front, never behind the pole)
        bring(toGo(mounts[mine].th, FRONT), dt, 0.3, 0.1);
      }
      w -= w * (s > 0.004 && Math.abs(w) < 1.8 ? 0.02 : 0.22) * dt;
      if (Math.abs(w) < 0.012 && s <= 0.004 && mode !== 'ride') w = 0;
    }
    w = clamp(w, -FAST, FAST);
    const da = w * dt;
    a += da;
    if (s > 0 && !stopped) {
      const d = Math.min(s, Math.abs(da) / TAU / REVS);
      s -= d;
      key -= wound * d;
      if (s < 0.004) s = 0;
    }
    turns += Math.abs(da) / TAU;
    fastest = Math.max(fastest, Math.abs(w));
    const n = Math.floor((a / TAU) * 12);
    if (n !== pin) {
      if (Math.abs(n - pin) < 3 && tuneOn()) play(w >= 0 ? n : pin);
      pin = n;
    }
    // what shows of it
    spin.rotation.y = a;
    for (const q of mounts) {
      const th = thOf(q.i),
        px = Math.cos(th) * R,
        pz = Math.sin(th) * R;
      q.up = bobAt(q.i);
      // (a hair outside its pole, which goes through it)
      q.m.position.set(Math.cos(q.th) * (R + 0.03), FLOOR - 0.03 + q.up, Math.sin(q.th) * (R + 0.03));
      q.m.rotation.y = turned(wx + px, wz + pz, th) - a;
    }
    // (nobody has touched it for a long while: the key stirs, once)
    if (near(5.5) && s === 0 && !hold && Math.abs(w) < 0.05) {
      idle += dt;
      if (idle > 24) {
        idle = 0;
        creak = 1;
        sfx.squeak();
      }
    }
    creak = Math.max(0, creak - dt * 0.9);
    keyG.rotation.z = -key * TAU + Math.sin(creak * 16) * creak * 0.22;
    layCoil(s, key * TAU * 0.5);
    if (Math.abs(w) > 3 && mode === 'ride' && (stars -= dt) < 0) {
      stars = 0.07;
      const th = herTh() + Math.sign(w) * 0.3;
      S.confetti(wx + Math.cos(th) * R, y + 1.3, wz + Math.sin(th) * R, BITS, 1, S.starGeo, 0.8);
    }
  }
  /** where on the round she gets off: at the front, where there is ground for her, and across for the unicorn */
  const offAt = () => [88, 94, 82, 100, 76, 108, 116, 124, 132].map(d => d * DEG).find(q => beside(q)) ?? FRONT;
  function down() {
    leave = false;
    caught = true;
    w = 0;
    mode = 'off';
    t = 0;
    const th = herTh();
    from = beside(th) ||
      [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.8, -1.8, 2.6, -2.6].map(d => beside(th + d)).find(Boolean) || [
        wx + Math.cos(th) * EDGE,
        wz + Math.sin(th) * EDGE
      ];
    const ut = uTh();
    uFrom =
      uMode === 'on'
        ? [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5].map(d => beside(ut + d, EDGE + 0.05)).find(Boolean) || null
        : null;
    if (hold) hold = null;
    sfx.hop();
  }
  const freeCards = () => {
    girl.yaw = null;
    if (uni) uni.yaw = null;
  };

  const freeUni = () => {
    uMode = null;
    if (!uni) return;
    uni.busy = false;
    uni.lift = 0;
  };

  /* ---------------- she plays ---------------- */
  // the camera: low, close under the tent, and slowly on its way round: a little after her, a little with the turning, so the
  // castle's towers, the sky and the mountains go by behind it. Never round the back: the workshop and the peaks stand there
  const shot = {
    span: 9,
    tall: 8.2,
    rise: 0.02,
    riseTall: 0.08,
    ly: 0.98,
    fy: 1,
    fx: 1,
    fz: 1,
    lag: 1,
    yaw: 0,
    min: 7,
    dof: 0.35,
    range: 4
  };
  let drift = 0;
  // (where the camera is by now, on its way there: paper.js eases it by `rate`, and where it looks by 2)
  const seen = { yaw: 0, x: wx };
  const toy = {
    look: [wx, wz],
    shot,
    rate: 0.8,
    pad: { x: () => (Math.abs(w) > 0.25 ? stretch(0.75) : getOff()), tri: () => getOff() },
    touch(d, cx, cy) {
      if (mode !== 'ride') return true;
      if (dist(cx, cy, keyAt()) < 48) grab('key', cx, cy, pointer);
      else if (rings.some(q => q.at === 'hook' && dist(cx, cy, ringAt(q)) < 27)) stretch(1.3);
      else if (d < 36) getOff();
      else if (!leave) grab('ring', cx, cy, pointer);
      return true;
    },
    step(dt, inp) {
      t += dt;
      if (mode === 'ride' && !leave) {
        if (inp.act) Math.abs(w) > 0.3 ? stretch(0.75) : getOff();
        else if (inp.y > 0) getOff();
        else if (inp.y < 0) wind(wound * dt * 0.7);
      }
      turn(dt, inp);
      if (reach > 0) reach = Math.max(0, reach - dt);
      stand += ((reach > 0 ? 1 : 0) - stand) * Math.min(1, dt * 14);
      // the camera
      // (while she has the key it stays where it is, or the key would walk away from under her finger)
      if (hold && hold.what === 'key') {
        shot.yaw = seen.yaw;
        toy.look = [seen.x, wz];
      } else {
        drift += clamp(w, -2.2, 2.2) * 0.11 * dt;
        const side = mine >= 0 ? Math.cos(herTh()) : 0;
        shot.yaw = 0.14 + 0.3 * Math.sin(drift) + 0.3 * side;
        if (mine >= 0) {
          // (slowly, or held still, at the back: the camera leans to the side where she comes out from behind the mast)
          const th = herTh(),
            slow = 1 - clamp((Math.abs(w) - 0.3) / 0.7, 0, 1),
            aside = Math.cos(th) * Math.cos(seen.yaw) - Math.sin(th) * Math.sin(seen.yaw);
          shot.yaw += (aside < 0 ? -0.5 : 0.5) * slow * clamp(-Math.sin(th) * 2, 0, 1);
        }
        toy.look = [wx + side * 0.35, wz];
      }
      seen.yaw += (shot.yaw - seen.yaw) * (1 - Math.exp(-dt * toy.rate));
      seen.x += (toy.look[0] - seen.x) * Math.min(1, dt * 2);
      if (mode === 'on' || mode === 'ride') {
        const k = mode === 'ride' ? 1 : Math.min(1, t / 0.5),
          e = smooth(k),
          [gx, gz, yaw] = spotOn(herTh(), R + 0.07, -0.04),
          up = FLOOR - 0.03 + mounts[mine].up + SEAT;
        girl.x = from[0] + (gx - from[0]) * e;
        girl.z = from[1] + (gz - from[1]) * e;
        girl.face = 1;
        girl.view = 'side';
        girl.walking = false;
        girl.poseName = k < 0.6 ? null : reach > 0 ? 'up' : 'ride';
        // (reaching, she stands in the stirrups: the same height, but on her feet)
        const legs = girl.drawnPose === 'up' ? sat - 0.1 : 0;
        if (girl.drawnPose === 'ride' && girl.sitY) sat = girl.sitY;
        girl.lift = up * e + Math.sin(k * Math.PI) * 0.4 - legs * e;
        girl.yaw = k > 0.6 ? yaw : null;
        if (mode === 'on' && k >= 1) {
          mode = 'ride';
          t = 0;
          sfx.giggle();
        }
        // (a breath after she is on, the catch lets the spring go)
        if (mode === 'ride' && t > 0.7 && !leave) caught = false;
      } else if (mode === 'off') {
        const k = Math.min(1, t / 0.45),
          [gx, gz] = spotOn(herTh(), R + 0.05),
          up = FLOOR + mounts[mine].up + SEAT;
        girl.yaw = null;
        girl.poseName = null;
        girl.x = gx + (from[0] - gx) * k;
        girl.z = gz + (from[1] - gz) * k;
        girl.lift = (up - sat) * (1 - k) + Math.sin(k * Math.PI) * 0.3;
        if (uni && uFrom && uMode === 'on') {
          const [ux, uz] = spotOn(uTh(), OUT);
          uni.yaw = null;
          uni.x = ux + (uFrom[0] - ux) * k;
          uni.z = uz + (uFrom[1] - uz) * k;
          uni.lift = FLOOR * (1 - k) + Math.sin(k * Math.PI) * 0.35;
        }
        if (k >= 1) {
          mode = null;
          uMode = null;
          freeCards();
          S.stopPlay();
          if (next >= 0) choose(next);
          else if (walkTo) S.walkThen(walkTo[0], walkTo[1], () => {}, 0.6);
          next = -1;
          walkTo = null;
        }
      }
      if (mode === 'on' || mode === 'ride') stepUni(dt);
      stepDragon(dt);
      stepRings(dt);
      stepSmoke(dt);
    }
  };
  let sat = 0.42;
  // (where the horn is on her unicorn's card: figures.js, drawBaby)
  const HORN = [172, 40];

  /* ---------------- fingers and taps from the ground ---------------- */
  const handle = what => ({
    start(cx, cy) {
      if (S.playing() || S.flying()) return false;
      if (what === 'ring' && dist(cx, cy, keyAt()) < 30) return false;
      grab(what, cx, cy, null);
      return true;
    },
    move: drag,
    end: () => release(true),
    cancel: () => release(false)
  });
  const touch = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 14),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  touch.position.z = KEY_Z + 0.05;
  boxG.add(touch);
  S.drag(boxG, handle('key'));
  S.drag(spin, handle('ring'));
  // (a controller, or a finger just beside it)
  for (const q of mounts) S.tap(q.m, () => choose(q.i));
  S.tap(body, () => choose(-1));
  S.tap(boxG, () =>
    S.walkThen(
      wx + BOX[0],
      wz + BOX[1] + 0.75,
      () => {
        wind(wound * 0.5);
        girl.hopV = 1.6;
      },
      0.6
    )
  );
  layCoil(0, 0);

  let was = false;
  return {
    toy,
    /** (tests) what it is doing, and where on the screen a finger finds things */
    state: () => {
      const px = p => p.map(v => Math.round(v));
      return {
        mode,
        w: +w.toFixed(3),
        a: +a.toFixed(3),
        s: +s.toFixed(3),
        dir,
        key: +key.toFixed(3),
        turns: +turns.toFixed(2),
        fastest: +fastest.toFixed(2),
        mount: mine >= 0 && mode ? mounts[mine].name : null,
        coming: coming ? mounts[coming.i].name : null,
        leaving: leave,
        herTh: mine >= 0 ? +(wrap(herTh()) / DEG).toFixed(1) : null,
        handTh: mine >= 0 ? +(wrap(handTh()) / DEG).toFixed(1) : null,
        reach: +reach.toFixed(2),
        got,
        caught: rings.reduce((n, q) => n + q.n, 0),
        rings: rings.map(q => q.at),
        ringTh: rings.map(q => Math.round(q.th / DEG)),
        uni: uMode,
        dragon: {
          mode: dMode,
          frame: drake ? drake.frame : null,
          rounds: dMode === 'ride' ? rounds : 0,
          turn: +(dTurn / TAU).toFixed(2),
          loves
        },
        ups: mounts.map(q => +q.up.toFixed(3)),
        at: {
          key: px(keyAt()),
          her: px(S.onScreen(girl.x, girl.y + (girl.lift || 0) + 0.5, girl.z)),
          board: px(at(wx, y + 0.24, wz + BOARD - 0.1)),
          rings: rings.map(q => px(ringAt(q))),
          ...Object.fromEntries(mounts.map(q => [q.name, px(mountAt(q.i))]))
        },
        unit: Math.round(scale())
      };
    },
    /** (tests) wind it, or let it run: { s, w } */
    set(q) {
      if (q.s !== undefined) s = clamp(q.s, 0, FULL);
      if (q.w !== undefined) w = q.w;
      if (q.loves !== undefined) loves = q.loves;
    },
    step({ dt }) {
      const here = S.playing() === toy;
      if (!here) {
        if (was && mode) {
          // (something else took her away in the middle of it: everybody gets their own card back)
          mode = null;
          leave = false;
          freeCards();
          freeUni();
        }
        // (while she walks to her mount her unicorn goes to its own spot, so they never stand in each other)
        if (coming) {
          from = coming.p;
          stepUni(dt);
          // (she was sent somewhere else: then nobody is coming)
          coming.still = coming.there || girl.walking ? 0 : coming.still + dt;
          if (coming.still > 0.7) coming = null;
        } else if (uMode) freeUni();
        // (far off it stands still: nobody sees it run)
        if (near(26) || drake) {
          turn(dt, null);
          stepDragon(dt);
          stepRings(dt);
          stepSmoke(dt);
        }
        if (drake && (S.where() !== 'kasteel' || S.flying())) giveBack();
        // (in front of it the camera comes a little closer and lower: which animals are there, and the key)
        if (near(4.6) && girl.z > wz + 0.8 && !S.playing() && !S.flying())
          S.lens({
            ax: wx,
            fx: 0.35,
            az: wz,
            fz: 0.25,
            span: 11.4,
            tall: 8.4,
            rise: 0.15,
            riseTall: 0.22,
            fy: 1,
            ly: 0.78
          });
        // (behind it: the tent would stand between her and the camera, so the camera walks round it to the west;
        //  at its east side she is in plain view from the front, and further back the workshop has a picture of its own)
        const back = wz - girl.z,
          ease = (v, a, b) => smooth(clamp((v - a) / (b - a), 0, 1));
        if (S.where() === 'kasteel' && back > 0.6 && back < 5.8 && !S.playing() && !S.flying()) {
          const k =
            ease(back, 0.6, 2.6) *
            ease(5.8 - back, 0, 1.3) *
            ease(girl.x > wx ? 3.4 - girl.x + wx : 5 + girl.x - wx, 0, 1.8);
          if (k > 0) S.lens({ yaw: -0.95 * k, rise: 0.28 + 0.14 * k });
        }
      } else if (drake) {
        // (his own maker turned him to look at her: not now)
        if (dMode !== 'creep' && dMode !== 'watch' && dMode !== 'again') drake.face = 1;
        drake.walking = dMode === 'creep' && drake.walking;
      }
      was = here;
      const e = S.eve();
      bulbMat.emissiveIntensity = 0.1 + e * 2.2;
    }
  };
}
