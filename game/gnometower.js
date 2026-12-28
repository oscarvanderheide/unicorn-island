// The gnomes by the bluebells (docs/islands/bos.md): four little doors, three between the roots of one very old pine and one in the stump beside it. A tap at
// a door and its gnome comes out and climbs on top of the others. They want to be as tall as she is. With all four up,
// the top one looks her in the eye and lifts his hat; then the lot comes down, and they get up with each other's hats on.
// The order matters: somebody who carries a gnome much bigger than himself gives way at once.
import { THREE } from './kit.js';
import { standCard, partCard } from './cardfield.js';
import { E, S as curve, P, C, U, piece, ink, line, eye, rng } from './cut.js';

const SKIN = '#F3C6A0',
  DARK = '#4B3D3D',
  WOOD = '#C79A66',
  GLOW = '#F6D98A';
// `size`: how tall with his hat on, in steps, the biggest first; his door has the colour of his hat
const GNOMES = [
  { size: 0.62, hat: '#D8574F', coat: '#5E86A8', beard: '#F4ECDC' },
  { size: 0.54, hat: '#E6B748', coat: '#8D6AA8', beard: '#C9854A' },
  { size: 0.45, hat: '#7FA8D2', coat: '#CF6F5A', beard: '#7A5A3E', braids: true },
  { size: 0.36, hat: '#ED80AB', coat: '#83B767', beard: '#F4ECDC' }
];
export const TALL = 178, // a gnome's drawing, feet to tip, in units
  SHOULDER = 114, // how high the next one stands on him: on his squashed hat
  HEAD = 90; // where a hat's card starts

/** a hand closed round a handle that runs through (x, y): the fingers lie over it; `tilt`: how far the handle leans */
const fist = (g, x, y, tilt) => {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  piece(g, SKIN, E(0, 0, 9.5, 9.5));
  for (const q of [-3.2, 1, 5]) line(g, '#D99A78', 1.3, [[-6.5, q], [4.5, q]]);
  g.restore();
};
/** `hold`: he holds a tool (tidygnomes.js). It is one drawing with him: `tool(g)` draws it before him and his hands (`hands`:
 *  left and right) close over it, so it cannot come loose. `front`: his arms go before his beard, for work with both hands */
export const body = (o, up, hold = null) => ({
  w: hold ? hold.w : up ? 144 : 120,
  h: hold ? hold.h : 122,
  draw(g) {
    const hands = hold ? hold.hands : [-1, 1].map(k => (up ? [k * 57, -93] : [k * 42, -16])); // (up: clear of his hat's brim)
    const arm = n => {
      const k = n ? 1 : -1,
        [x, y] = hold ? hands[n] : up ? [k * 55, -88] : [k * 41, -22];
      piece(g, o.coat, C(k * 26, -44, x, y, 9, 8));
    };
    g.save();
    g.translate(hold ? hold.w / 2 : up ? 72 : 60, hold ? hold.h - 8 : 114);
    for (const k of [-1, 1]) piece(g, DARK, E(k * 15, -6, 15, 9));
    for (const n of [0, 1]) {
      if (hold?.front) continue;
      arm(n);
      piece(g, SKIN, E(...hands[n], 9, 9));
    }
    piece(
      g,
      o.coat,
      curve([
        [-30, -10],
        [-32, -40],
        [-18, -62],
        [18, -62],
        [32, -40],
        [30, -10],
        [0, -5]
      ])
    );
    if (o.braids) for (const k of [-1, 1]) piece(g, o.beard, C(k * 32, -66, k * 36, -34, 9, 6));
    piece(g, SKIN, E(0, -76, 33, 27));
    if (!o.braids)
      piece(
        g,
        o.beard,
        curve([
          [-34, -78],
          [-20, -64],
          [0, -66],
          [20, -64],
          [34, -78],
          [30, -44],
          [2, -18],
          [-28, -44]
        ])
      );
    for (const k of [-1, 1]) {
      eye(g, k * 13, -79, 4.8);
      ink(g, 'rgba(240,120,150,.4)', E(k * 23, -70, 6, 4.5));
    }
    piece(g, '#EBA583', E(0, -70, 8, 6.5), 0.5);
    if (hold) {
      if (hold.front) for (const n of [0, 1]) arm(n);
      hold.tool(g);
      for (const n of hold.front ? [0, 1] : [1]) fist(g, ...hands[n], hold.tilt || 0);
    }
    g.restore();
  }
});
export const hat = (col, flat) => ({
  w: 104,
  h: 104,
  draw(g) {
    g.save();
    g.translate(52, 186);
    if (flat)
      piece(
        g,
        col,
        curve([
          [-42, -88],
          [-34, -110],
          [0, -116],
          [34, -110],
          [42, -88],
          [0, -94]
        ])
      );
    else
      piece(
        g,
        col,
        curve([
          [-42, -88],
          [-28, -122],
          [-8, -160],
          [16, -176],
          [18, -150],
          [30, -116],
          [42, -88],
          [0, -94]
        ])
      );
    g.restore();
  }
});
/** the frame of a little door at (x, y), the middle of its sill (its foot, right on the grass), `s` times as big; the light inside */
const hole = (g, x, y, s = 1) => {
  const arch = (w, top) =>
    U(
      E(x, y - 28 * s, w * s, (w + 2) * s),
      P([
        [x - w * s, y - 28 * s],
        [x + w * s, y - 28 * s],
        [x + w * s, y + top],
        [x - w * s, y + top]
      ])
    );
  piece(g, WOOD, arch(21, 1), 0.5);
  ink(g, GLOW, arch(16, 1));
};
// They live in one very old pine, cut as pineTree cuts the others of this wood (flowercards.js): tiers with a zigzag hem and
// a lit side. Its roots spread wide over the grass, and between them are the doors.
const TRUNK = '#6b4e36',
  ROOT = '#80613f',
  DEEP = '#4d3626',
  LIT = 'rgba(255,240,210,.13)',
  UNIT = 2.9 / 420,
  FOOT = 604; // (where the grass is, in the old pine's drawing)
/** the doors in the old pine, by gnome: how far from its middle and how big, in the drawing's units */
const DOORS = [
  { x: 0, s: 1.2 },
  { x: -186, s: 1.05 },
  null,
  { x: 168, s: 0.82 }
];
const oldPine = {
  w: 720,
  h: 612,
  draw(g) {
    const R = rng(74),
      at = pts => P(pts.map(([x, y]) => [360 + x, FOOT + y])),
      cut = pts => curve(pts.map(([x, y]) => [360 + x, FOOT + y])),
      // a crease in the bark, along the way the wood grew
      crease = (pts, w = 2.4, col = 'rgba(50,28,22,.3)') => {
        if (!g.colour) return;
        const q = pts.map(([x, y]) => [360 + x, FOOT + y]);
        g.save();
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(...q[0]);
        for (let i = 1; i < q.length - 1; i++)
          g.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
        g.lineTo(...q.at(-1));
        g.stroke();
        g.restore();
      };
    // Layers of card, from the back: older roots in the shade, the trunk, the two great roots that come down along it and
    // bend out over the grass, and two small ones round the middle door
    piece(
      g,
      DEEP,
      cut([
        [-50, -230],
        [-76, -168],
        [-104, -142],
        [-134, -128],
        [-160, -90],
        [-170, 12],
        [0, 14],
        [150, 12],
        [146, -88],
        [122, -118],
        [96, -130],
        [72, -160],
        [50, -230]
      ])
    );
    piece(
      g,
      TRUNK,
      cut([
        [-56, -340],
        [56, -340],
        [53, -230],
        [58, -160],
        [78, -90],
        [120, 12],
        [-120, 12],
        [-80, -90],
        [-60, -160],
        [-53, -230]
      ])
    );
    // (dark between the roots, where the trunk stands back)
    ink(
      g,
      DEEP,
      cut([
        [-132, 16],
        [-118, -58],
        [-88, -92],
        [-70, -44],
        [-72, 16]
      ])
    );
    ink(
      g,
      DEEP,
      cut([
        [126, 16],
        [112, -52],
        [84, -86],
        [66, -40],
        [66, 16]
      ])
    );
    piece(
      g,
      ROOT,
      cut([
        [-36, -222],
        [-58, -184],
        [-70, -138],
        [-98, -104],
        [-140, -100],
        [-182, -118],
        [-228, -104],
        [-256, -60],
        [-288, -26],
        [-334, -14],
        [-340, 8],
        [-290, 12],
        [-200, 12],
        [-128, 12],
        [-126, -20],
        [-112, -56],
        [-78, -88],
        [-46, -130],
        [-30, -180]
      ])
    );
    piece(
      g,
      ROOT,
      cut([
        [34, -212],
        [56, -172],
        [68, -128],
        [94, -96],
        [128, -90],
        [166, -104],
        [206, -86],
        [228, -44],
        [254, -18],
        [290, -10],
        [296, 8],
        [240, 12],
        [160, 12],
        [122, 12],
        [118, -18],
        [104, -50],
        [74, -82],
        [46, -118],
        [28, -168]
      ])
    );
    // the side of each great root that the light falls on
    ink(
      g,
      LIT,
      cut([
        [-50, -196],
        [-70, -138],
        [-98, -104],
        [-140, -100],
        [-182, -118],
        [-228, -104],
        [-256, -60],
        [-300, -20],
        [-264, -28],
        [-228, -72],
        [-182, -90],
        [-140, -78],
        [-100, -82],
        [-66, -118]
      ])
    );
    ink(
      g,
      LIT,
      cut([
        [50, -184],
        [68, -128],
        [94, -96],
        [128, -90],
        [166, -104],
        [206, -86],
        [236, -34],
        [204, -56],
        [166, -78],
        [128, -70],
        [92, -76],
        [62, -110]
      ])
    );
    for (const pts of [
      [
        [-52, -176],
        [-62, -134],
        [-92, -98],
        [-126, -74],
        [-144, -44],
        [-148, -6]
      ],
      [
        [-218, -84],
        [-238, -48],
        [-266, -18],
        [-306, -4]
      ],
      [
        [46, -160],
        [58, -122],
        [88, -88],
        [118, -66],
        [134, -38],
        [138, -6]
      ],
      [
        [196, -64],
        [214, -30],
        [238, -8],
        [268, -2]
      ]
    ])
      crease(pts);
    for (const pts of [
      [
        [-26, -240],
        [-28, -200],
        [-24, -170]
      ],
      [
        [6, -240],
        [2, -206],
        [8, -184]
      ]
    ])
      crease(pts, 2);
    // the hollow of the middle door, and the small roots on either side of it
    ink(
      g,
      DEEP,
      cut([
        [-46, 12],
        [-44, -50],
        [-22, -88],
        [10, -92],
        [38, -62],
        [46, 12]
      ])
    );
    piece(
      g,
      ROOT,
      cut([
        [4, -112],
        [-34, -98],
        [-56, -58],
        [-62, -20],
        [-80, 2],
        [-74, 12],
        [-36, 12],
        [-34, -34],
        [-26, -70],
        [2, -92]
      ]),
      0.7
    );
    piece(
      g,
      ROOT,
      cut([
        [-10, -108],
        [28, -96],
        [50, -62],
        [56, -22],
        [72, 2],
        [66, 12],
        [34, 12],
        [34, -30],
        [24, -68],
        [-2, -88]
      ]),
      0.7
    );
    // moss where rain stays lying: on the bend of each great root
    for (const pts of [
      [
        [-140, -112],
        [-176, -118],
        [-222, -106],
        [-244, -72],
        [-226, -82],
        [-212, -74],
        [-200, -92],
        [-184, -82],
        [-170, -98],
        [-154, -92]
      ],
      [
        [134, -98],
        [166, -102],
        [200, -88],
        [214, -62],
        [198, -72],
        [186, -66],
        [176, -84],
        [160, -78],
        [150, -90]
      ]
    ])
      piece(g, '#86a35c', cut(pts), 0.5);
    // shelves of fungus up the side of the trunk
    for (const [x, y, q] of [
      [-62, -168, 1],
      [-72, -148, 0.72]
    ]) {
      piece(g, '#C9764F', curve([
        [360 + x - 17 * q, FOOT + y],
        [360 + x - 12 * q, FOOT + y - 13 * q],
        [360 + x + 12 * q, FOOT + y - 13 * q],
        [360 + x + 19 * q, FOOT + y],
        [360 + x, FOOT + y + 5 * q]
      ]), 0.6);
      ink(g, '#FBEBD0', E(360 + x, FOOT + y - 1 * q, 12 * q, 2.4 * q));
    }
    // in the shade of its own branches, and the hem of the ones behind
    ink(
      g,
      'rgba(40,26,24,.2)',
      at([
        [-90, -260],
        [90, -260],
        [86, -190],
        [30, -197],
        [-30, -188],
        [-88, -194]
      ])
    );
    {
      const pts = [
        [0, -330],
        [296, -210]
      ];
      for (let n = 1; n < 18; n++) pts.push([296 - n * 32.9, -210 + (n % 2 ? 20 : 2)]);
      pts.push([-296, -210]);
      piece(g, '#4f7355', at(pts), 0.8);
    }
    [
      [318, -372, -218, 7],
      [246, -482, -300, 6],
      [170, -592, -404, 4]
    ].forEach(([half, top, bot, teeth], i) => {
      const hw = half + (R() - 0.5) * 10,
        x = (R() - 0.5) * 12,
        pts = [
          [x, top],
          [x + hw, bot]
        ];
      for (let n = 1; n < teeth * 2; n++) pts.push([x + hw - (n / teeth) * hw, bot + (n % 2 ? 15 + R() * 8 : 0)]);
      pts.push([x - hw, bot]);
      piece(g, '#6f9670', at(pts), 1 - i * 0.1);
      ink(
        g,
        'rgba(255,252,225,.16)',
        at([
          [x, top + 6],
          [x - hw + 10, bot - 2],
          [x - hw * 0.25, bot - 2]
        ])
      );
    });
    for (const d of DOORS) if (d) hole(g, 360 + d.x, FOOT - 1, d.s);
    // their windows, up in the trunk
    for (const [x, y, q] of [
      [-14, -136, 1],
      [16, -166, 0.85]
    ]) {
      piece(g, WOOD, E(360 + x, FOOT + y, 12 * q, 12 * q), 0.4);
      ink(g, GLOW, E(360 + x, FOOT + y, 8 * q, 8 * q));
    }
  }
};
// a flat stone before a door: he steps out on it
const doorstep = {
  w: 60,
  h: 20,
  draw(g) {
    piece(
      g,
      '#B9AE9C',
      P([
        [9, 13],
        [15, 7],
        [44, 6],
        [51, 12],
        [46, 14],
        [14, 15]
      ])
    );
  }
};
// its neighbour that was sawn off: the same bark in the same layers, its top cut straight
const stump = {
  w: 170,
  h: 130,
  draw(g) {
    const layer = (fn, col, pts, lift) => fn(g, col, curve(pts), lift);
    layer(piece, TRUNK, [
      [38, 20],
      [132, 20],
      [130, 60],
      [136, 96],
      [170, 118],
      [164, 130],
      [6, 130],
      [0, 118],
      [34, 96],
      [40, 60]
    ]);
    // a root down either side, the light on the left one
    layer(piece, ROOT, [
      [36, 24],
      [58, 30],
      [60, 66],
      [50, 100],
      [48, 130],
      [4, 130],
      [0, 118],
      [32, 98],
      [40, 62]
    ]);
    layer(ink, LIT, [
      [38, 28],
      [50, 34],
      [50, 66],
      [38, 98],
      [8, 122],
      [34, 94],
      [40, 60]
    ]);
    layer(piece, ROOT, [
      [134, 24],
      [116, 30],
      [114, 66],
      [122, 100],
      [122, 130],
      [166, 130],
      [170, 118],
      [138, 98],
      [130, 62]
    ]);
    layer(
      piece,
      '#86a35c',
      [
        [122, 92],
        [138, 94],
        [158, 112],
        [148, 114],
        [140, 108],
        [132, 112],
        [124, 102]
      ],
      0.5
    );
    const top = k =>
      P(
        [
          [-46, 1],
          [-26, -13],
          [20, -15],
          [46, -3],
          [28, 12],
          [-20, 14]
        ].map(([x, y]) => [85 + x * k, 32 + y * k])
      );
    piece(g, '#D9B88A', top(1), 0.6);
    ink(g, WOOD, top(0.62));
    ink(g, '#D9B88A', top(0.46));
    hole(g, 85, 119);
  }
};
const door = col => ({
  w: 40,
  h: 56,
  draw(g) {
    piece(
      g,
      col,
      U(
        E(20, 22, 16, 18),
        P([
          [4, 22],
          [36, 22],
          [36, 52],
          [4, 52]
        ])
      )
    );
    piece(g, '#FFF3A2', E(20, 20, 6, 6), 0.4);
    piece(g, DARK, E(30, 34, 2.8, 2.8), 0.3);
  }
});
const flower = col => ({
  w: 60,
  h: 80,
  draw(g) {
    piece(g, '#548557', C(30, 74, 30, 30, 3));
    piece(g, '#87b958', E(40, 60, 11, 5, -0.6));
    for (let i = 0; i < 5; i++) piece(g, col, E(30 + 12 * Math.cos(i * 1.257), 24 + 12 * Math.sin(i * 1.257), 9, 8));
    piece(g, '#fff0cc', E(30, 24, 7, 7));
  }
});

const FOLDS = [
  [100, 0.3],
  [100, 0.5]
];
const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  arc = k => 4 * k * (1 - k);

/** `pine`: where the old pine stands [x, z] and how far it is turned, `log`: the stump [x, z]; `spots`: where
 *  a tower can stand, the first one she is not on is taken; `flutter(x, z)`: a butterfly comes there */
export function gnomeTower(S, { pine, log, spots, ground, flutter }) {
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    unit = UNIT,
    turned = pine[2] || 0,
    // The foot of the card is folded in two places, in the dark on either side of the trunk: the trunk stands straight, and
    // each great root goes straight on from its fold, turned towards us (`FOLDS`: where, and how far, left and right).
    // Where a spot of the card `x` units from its middle then is: along, out, turned
    bent = x => {
      const side = Math.sign(x),
        [from, turn] = FOLDS[side < 0 ? 0 : 1],
        past = Math.abs(x) - from;
      if (past <= 0) return [x * unit, 0, 0];
      return [side * (from + past * Math.cos(turn)) * unit, past * Math.sin(turn) * unit, -side * turn];
    },
    inGlade = (x, out) => [
      pine[0] + x * Math.cos(turned) + out * Math.sin(turned),
      pine[1] - x * Math.sin(turned) + out * Math.cos(turned)
    ],
    homes = DOORS.map(d => (d ? inGlade(...bent(d.x)) : log)),
    facing = DOORS.map(d => (d ? turned + bent(d.x)[2] : 0)),
    // their doors from left to right: so they wait, tumble and walk home, and no two cross
    rank = homes.map(p => homes.filter(q => q[0] < p[0]).length);
  // (the old pine stands still, a broad card turning with the camera would sweep over the grass)
  const tree = standCard(oldPine, oldPine.h * unit, 2),
    foot0 = ground(pine[0], pine[1]),
    whole = new THREE.Group();
  whole.position.set(pine[0], foot0, pine[1]);
  whole.rotation.y = turned;
  {
    // (only the foot is folded: the crown above it stays flat)
    // (the card as standCard made it, on its lowest paper: `foot`, how far the drawing went up for that)
    const { width, height } = tree.geometry.parameters,
      { base, foot } = tree.userData,
      geo = new THREE.PlaneGeometry(width, height, 72, 34).translate(0, base + height / 2, 0),
      at = geo.attributes.position;
    for (let n = 0; n < at.count; n++) {
      const x = at.getX(n),
        low = 1 - ease(clamp(((at.getY(n) - foot) / unit - 135) / 32)),
        [bx, out] = bent(x / unit);
      at.setX(n, x + (bx - x) * low);
      at.setZ(n, out * low);
    }
    // (a crisp fold, each side with its own light; a column of points lies right on it: 72 of 10 units)
    tree.geometry.dispose();
    tree.geometry = geo.toNonIndexed();
    tree.geometry.computeVertexNormals();
    geo.dispose();
  }
  whole.add(tree);
  root.add(whole);
  // (the flowers by the doors: also those of saves from when one gnome planted them)
  const planted = () => Math.min(3, S.gear.woodFlowers ?? Math.max(0, ...(S.gear.gardens || [])));

  const folk = GNOMES.map((o, i) => {
    const [x, z] = homes[i],
      k = o.size / TALL,
      place = new THREE.Group();
    place.position.set(x, i === 2 ? ground(x, z) : foot0, z);
    place.rotation.y = facing[i];
    root.add(place);
    const wood = i === 2 ? standCard(stump, 130 * unit) : null,
      size = DOORS[i]?.s ?? 1;
    if (wood) {
      place.add(wood);
    }
    // the door, on its hinge, down on the grass behind its step
    const leaf = partCard(door(o.hat), 56 * unit * 0.86 * size),
      hinge = new THREE.Group(),
      stone = standCard(doorstep, 20 * unit * size);
    leaf.position.x = 17 * unit * size;
    hinge.position.set(-17 * unit * size, -2 * unit, 0.02);
    hinge.add(leaf);
    stone.position.set(0, 0, 0.07);
    place.add(hinge, stone);
    // what a finger finds: the whole foot of the trunk and the grass round it, for the door itself is small
    // (the smallest door's lies out along its root: that is turned to the middle door, and it would take the taps beside
    // that one)
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(i === 3 ? 0.95 : 1.05, 0.85, i === 3 ? 0.56 : 0.7),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    // (a box out over the grass, or a finger just before the door finds the ground first)
    pad.position.set(i === 3 ? 0.17 : 0, 0.4, i === 3 ? 0.2 : 0.27);
    pad.userData.live = pad.userData.walkIn = pad.userData.gnomeDoor = true;
    place.add(pad);
    S.solid({ x, z, r: i === 2 ? 0.34 : 0.42 });

    const g = new THREE.Group(),
      down = partCard(body(o, false), 122 * k),
      up = partCard(body(o, true), 122 * k),
      cap = new THREE.Group(),
      point = partCard(hat(o.hat, false), 104 * k),
      flat = partCard(hat(o.hat, true), 104 * k);
    g.add(down, up);
    cap.add(point, flat);
    for (const m of [g, cap]) {
      m.visible = false;
      m.userData.live = m.userData.walkIn = m.userData.tapWhenVisible = m.userData.mobileTarget = true;
      root.add(m);
      S.tap(m, tickle);
    }
    S.tap(pad, () => knock(i), 'kabouter' + i);
    return {
      i,
      k,
      x,
      z,
      place,
      wood,
      hinge,
      g,
      down,
      up,
      cap,
      flat,
      point,
      does: 'home',
      t: 0,
      level: -1,
      wears: i,
      open: 0,
      rattle: 0,
      step: 0,
      squash: 1,
      lean: 0
    };
  });
  const blooms = [0, 1, 3].map(i => {
    // (beside the pad, not on it: the butterfly that comes to it would take the taps meant for the door)
    const a = facing[i],
      x = homes[i][0] - 0.74 * Math.cos(a) + 0.34 * Math.sin(a),
      z = homes[i][1] + 0.74 * Math.sin(a) + 0.34 * Math.cos(a),
      m = standCard(flower(GNOMES[i].hat), 0.3);
    m.position.set(x, ground(x, z), z);
    m.userData.walkIn = true;
    root.add(m);
    return m;
  });

  let tower = [], // who climbs up, from below
    mode = 'build', // build, hello, fall, home
    t = 0,
    clock = 0,
    idle = 0,
    poke = 0,
    base = spots[0],
    bloom = 9,
    rounds = 0;
  const block = S.solid({ x: base[0], z: base[1], r: 0 });
  // The tower is a pile of flat cards, and who is in front must not hang on how it sways or where the camera is. So all of
  // it stands in one picture: every card turned alike, `side` steps to its right and `front` steps nearer to the camera.
  // From the back: each gnome, his hat on him, then the one who stands on that hat.
  const LAYER = 0.024,
    HATS = 0.012,
    SLOT = [-0.88, -0.46, 0.46, 0.88]; // (where each waits beside the tower: in the order of their doors, so no two cross)
  let yaw = 0;
  const yawAt = (x, z) => {
    const [cx, cz] = S.camAt();
    return Math.atan2(cx - ox - x, cz - oz - z) * 0.85;
  };
  const inPicture = (side, front) => [
    base[0] + side * Math.cos(yaw) + front * Math.sin(yaw),
    base[1] - side * Math.sin(yaw) + front * Math.cos(yaw)
  ];
  const standing = () => tower.filter(f => f.does === 'up');
  const heightOf = n => tower.slice(0, n).reduce((h, f) => h + SHOULDER * f.k * f.squash, 0);
  // how hard it is: the most that anybody is bigger than the one who carries him
  const strain = up => up.reduce((s, f, n) => (n ? Math.max(s, up[n - 1].i - f.i) : s), 0);
  const fromDoor = f => Math.hypot(f.g.position.x - f.x, f.g.position.z - f.z - 0.12);

  // (she is as small as they are: gnomesize.js says what a tap at a door does then, and which doors stand open)
  let small = null;
  function knock(i) {
    if (small) return small.knock(i);
    const f = folk[i];
    idle = 0;
    sfx.knock();
    f.rattle = 0.4;
    // (nobody at home, or they are just tumbling: the door rattles, and up there they wobble from laughing)
    if (mode !== 'build' || f.does !== 'home') {
      if (f.does === 'up' && mode === 'build') {
        poke = 1;
        sfx.giggle();
      }
      return;
    }
    if (!tower.length)
      base =
        spots.find(q => [girl, S.uni].every(p => !p || Math.hypot(p.x - ox - q[0], p.z - oz - q[1]) > 0.95)) ||
        spots[0];
    f.level = tower.length;
    f.wears = i;
    tower.push(f);
    yaw = yawAt(...base);
    go(f, 'out', [f.x, f.z + 0.12], inPicture(SLOT[rank[i]], 0.13));
    sfx.door();
  }
  function go(f, does, from, to) {
    Object.assign(f, { does, from, to, t: 0 });
  }
  // a tap on the tower: they laugh and wobble; another at once, and down it comes
  function tickle() {
    idle = 0;
    if (mode !== 'build' || !standing().length) return;
    sfx.giggle();
    if (poke > 0.35 && tower.every(f => f.does === 'up')) fall();
    else poke = 1;
  }
  function fall() {
    mode = 'fall';
    t = 0;
    sfx.whoosh();
    // everybody gets the hat of somebody else
    const n = tower.length,
      turn = n > 1 ? 1 + (rounds % (n - 1)) : 0;
    // (to the side of their own doors, the outer doors furthest: on the way home nobody walks through another)
    const row = [...tower].sort((a, b) => rank[a.i] - rank[b.i]);
    tower.forEach((f, j) => {
      const at = row.indexOf(f) - (n - 1) / 2,
        side = at < 0 || (!at && j % 2) ? -1 : 1;
      f.does = 'fall';
      f.start = f.g.position.toArray();
      f.start = [j * LAYER, f.start[1], (f.start[0] - base[0]) * Math.cos(yaw) - (f.start[2] - base[1]) * Math.sin(yaw)];
      f.land = [side * (0.1 + 0.45 * Math.max(0.5, Math.abs(at))), 0.14 + 0.1 * j];
      f.to = inPicture(...f.land);
      f.side = side;
      f.wears = tower[(j + turn) % n].i;
      f.capFrom = [f.start[2], f.cap.position.y, j * LAYER + HATS];
    });
    rounds++;
  }

  /** puts the hat he wears on f's head: a big one comes down over a small one's eyes */
  function wear(f, squashed, lift = 0) {
    const h = folk[f.wears];
    h.cap.position
      .set(0, (HEAD * f.k - Math.max(0, h.k - f.k) * 14) * f.g.scale.y + lift, HATS)
      .applyEuler(f.g.rotation)
      .add(f.g.position);
    h.cap.rotation.copy(f.g.rotation);
    h.cap.visible = f.g.visible;
    h.cap.scale.setScalar(f.g.scale.x);
    h.flat.visible = squashed;
    h.point.visible = !squashed;
  }
  /** along his line from `from` to `to`, round her if she stands in the way; true once he is there */
  function walk(f, dt, speed) {
    f.t = Math.min(1, f.t + (dt * speed) / (Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]) || 1));
    let x = f.from[0] + (f.to[0] - f.from[0]) * f.t,
      z = f.from[1] + (f.to[1] - f.from[1]) * f.t;
    const hx = girl.x - ox,
      hz = girl.z - oz,
      d = Math.hypot(x - hx, z - hz);
    if (d < 0.5 && d > 0.001) {
      x = hx + ((x - hx) / d) * 0.5;
      z = hz + ((z - hz) / d) * 0.5;
    }
    f.step += dt * 9;
    f.g.position.set(x, ground(x, z) + 0.05 * Math.abs(Math.sin(f.step)), z);
    f.lean = Math.floor(f.step / Math.PI) % 2 ? 0.1 : -0.1;
    // (small in the doorway, his own size on the grass)
    f.g.scale.setScalar(0.55 + 0.45 * clamp(fromDoor(f) / 0.5));
    return f.t >= 1;
  }

  function step({ dt }) {
    if (!root.visible) return;
    const past = at => t >= at && t - dt < at;
    clock += dt;
    idle += dt;
    t += dt;
    bloom += dt;
    poke = Math.max(0, poke - dt * 0.9);
    // left alone: down they come, and in they go
    const far = Math.hypot(girl.x - ox - base[0], girl.z - oz - base[1]) > 8;
    if (mode === 'build' && tower.length && tower.every(f => f.does === 'up') && (far || idle > 40)) fall();

    const up = standing(),
      hard = strain(up),
      sway = Math.sin(clock * (3.2 + hard)) * (0.012 + 0.014 * up.length + 0.03 * hard + 0.09 * poke),
      foot = ground(base[0], base[1]);
    yaw = yawAt(...base);
    for (const [i, f] of folk.entries()) {
      const p = f.g.position;
      f.lean = f.does === 'line' ? f.tilt : 0;
      let squash = 1;
      if (f.does === 'out') {
        f.g.visible = true;
        // (he waits at the foot until it is his turn)
        if (walk(f, dt, 2.1) && up.length === f.level && !tower.some(q => q.does === 'climb')) {
          f.does = 'climb';
          f.t = 0;
          f.start = p.toArray();
          sfx.hop();
        }
      } else if (f.does === 'climb') {
        f.t = Math.min(1, f.t + dt / 0.55);
        // (up along the front of the others, never through them)
        const sy = f.start[1],
          k = ease(f.t),
          top = heightOf(f.level),
          [x, z] = inPicture(
            SLOT[rank[f.i]] * (1 - k) + 0.1 * Math.sign(SLOT[rank[f.i]]) * arc(f.t) + sway * top * 1.4 * k,
            0.13 + (f.level * LAYER - 0.13) * k
          );
        p.set(x, sy + (foot + top - sy) * k + 0.22 * arc(f.t), z);
        f.g.scale.setScalar(1);
        if (f.t >= 1) {
          f.does = 'up';
          idle = t = 0;
          sfx.note([330, 392, 494, 659][f.level]);
          poke = Math.max(poke, 0.35);
        }
      } else if (f.does === 'up') {
        // each stands on the one below, and the higher the further it swings
        const h = heightOf(f.level),
          on = up[f.level + 1];
        f.lean = -sway * 0.9;
        if (on && on.i < f.i) squash = 1 - 0.05 * (f.i - on.i) * (1 + 0.4 * Math.sin(clock * 22));
        const [x, z] = inPicture(sway * h * 1.4, f.level * LAYER);
        p.set(x, foot + h, z);
      } else if (f.does === 'fall') {
        // over he goes, lies there, and gets up
        const k = clamp(t / 0.62),
          [front, sy, side] = f.start,
          [x, z] = inPicture(side + (f.land[0] - side) * k, front + (f.land[1] - front) * k),
          gy = ground(...inPicture(...f.land)),
          rise = ease(clamp((t - 1.15) / 0.3));
        f.to = [x, z];
        p.set(x, sy + (gy - sy) * k * k + 0.12 * arc(k), z);
        f.lean = -f.side * Math.PI * 0.5 * k * (1 - rise);
        if (k >= 1) p.y += 0.1 * Math.sin(Math.abs(f.lean));
        if (t > 1.9) f.lean = 0.12 * Math.sin(clock * 9 + f.i);
      } else if (f.does === 'back' && walk(f, dt, 1.7)) {
        f.does = 'home';
        f.g.visible = folk[f.wears].cap.visible = false;
        sfx.click();
      }
      if (f.does !== 'home') {
        const on = tower[f.level + 1],
          helps = f.does === 'up' && !!on && (on.does === 'up' || on.does === 'climb'),
          carries = helps && (on.does === 'up' || on.t > 0.75), // (his hat is squashed when there is somebody on it)
          greets = mode === 'hello' && f === tower.at(-1);
        // (as the whole tower is turned; on his way he comes round to that)
        const own = yawAt(p.x, p.z),
          as = f.does === 'line' ? 0 : f.does === 'out' ? f.t : f.does === 'back' ? 1 - clamp(f.t * 3) : 1;
        f.g.rotation.y = own + (yaw - own) * as;
        f.g.rotation.z = f.lean;
        f.squash = squash;
        f.g.scale.y = f.g.scale.x * squash;
        f.up.visible = helps || greets || (f.does === 'line' && f.cheer);
        f.down.visible = !f.up.visible;
        if (f.does !== 'fall')
          wear(f, carries, greets ? 0.17 * Math.abs(Math.sin(clamp((t - 0.35) / 1.5) * Math.PI * 2)) : 0);
      }
      // the door: open while he goes through it
      const through = ((f.does === 'out' || f.does === 'back') && fromDoor(f) < 0.75) || !!small?.open(i);
      f.open += (Number(through) - f.open) * Math.min(1, dt * 12);
      f.rattle = Math.max(0, f.rattle - dt);
      f.hinge.scale.x = 1 - 0.8 * f.open - 0.12 * Math.abs(Math.sin(f.rattle * 40)) * Math.min(1, f.rattle * 4);
      if (f.wood) {
        f.wood.userData.turn(S, f.place);
        // (and a little to the others: it is one yard, and the stump is its left end)
        f.place.rotation.y += 0.3;
      }
    }

    if (mode === 'build') {
      // somebody much too heavy on somebody small: a moment of trembling, and down
      if (hard >= 2 && t > 0.75 && !tower.some(f => f.does === 'out' || f.does === 'climb')) fall();
      else if (up.length === 4 && t > 0.7) {
        mode = 'hello';
        t = 0;
        sfx.hello();
      }
    } else if (mode === 'hello') {
      if (past(1))
        S.confetti(
          ox + base[0],
          foot + heightOf(4),
          oz + base[1],
          GNOMES.map(o => o.hat),
          8,
          S.heartGeo,
          1.4
        );
      if (t > 2.5) {
        // the whole tower was up: a flower more by the doors, up to three
        if (planted() < 3) {
          S.gear.woodFlowers = planted() + 1;
          bloom = -2.4;
          S.save();
        }
        fall();
      }
    } else if (mode === 'fall') {
      if (past(0.62)) sfx.thud();
      if (past(1.6)) sfx.boing();
      if (past(2)) sfx.giggle();
      // the hats sail up and come down, each on another head
      const k = clamp(t / 1.6);
      for (const f of tower) {
        if (k >= 1) {
          wear(f, false);
          continue;
        }
        const h = folk[f.wears],
          a = h.capFrom,
          end = inPicture(...f.land),
          head = ground(...end) + HEAD * f.k,
          // (through the air before everybody, and at the end down onto his own head)
          front = 0.5 + HATS * h.i,
          own = f.land[1] + HATS,
          [x, z] = inPicture(
            a[0] + (f.land[0] - a[0]) * k,
            k < 0.15 ? a[2] + ((front - a[2]) * k) / 0.15 : front + (own - front) * clamp((k - 0.8) / 0.2)
          );
        h.cap.position.set(x, a[1] + (head - a[1]) * k + 0.75 * arc(k), z);
        h.cap.rotation.y = yaw;
        h.cap.rotation.z = Math.sin(k * Math.PI) * 0.9 * f.side;
        h.cap.scale.setScalar(1);
        h.flat.visible = false;
        h.point.visible = h.cap.visible = true;
      }
      if (t > 3.1) {
        mode = 'home';
        for (const f of tower) go(f, 'back', [...f.to], [f.x, f.z + 0.12]);
      }
    } else if (tower.every(f => f.does === 'home')) {
      tower = [];
      mode = 'build';
    }
    block.move(base[0], base[1], mode !== 'fall' && tower.some(f => f.does === 'up') ? 0.24 : 0);

    blooms.forEach((m, n) => {
      m.visible = n < planted();
      const fresh = n === planted() - 1;
      m.scale.setScalar(fresh ? 0.02 + 0.98 * ease(clamp(bloom / 0.7)) : 1);
      m.userData.turn(S, m);
      if (fresh && bloom >= 0 && bloom - dt < 0) {
        sfx.chime();
        flutter?.(m.position.x, m.position.z);
      }
    });
  }
  return {
    step,
    /** for gnomesize.js, while she is their size */
    crew: {
      count: folk.length,
      /** the middle of door i on the grass, and the way out of it */
      door: i => ({ x: homes[i][0], z: homes[i][1], out: [Math.sin(facing[i]), Math.cos(facing[i])] }),
      small: o => {
        small = o;
      },
      /** down with a tower that stands: they go in by themselves */
      clear() {
        if (mode === 'build' && tower.length) fall();
      },
      rattle(i) {
        folk[i].rattle = 0.5;
      },
      /** gnome i out of the house, to be put where she likes (`put`); null: he is not at home */
      take(i) {
        const f = folk[i];
        if (f.does !== 'home') return null;
        f.wears = i;
        f.tilt = 0;
        f.cheer = false;
        f.does = 'line';
        return f;
      },
      put(f, x, y, z, k) {
        f.g.position.set(x, y, z);
        f.g.scale.setScalar(k);
        f.g.visible = k > 0.05;
      },
      /** he walks home from where he is */
      send(f) {
        if (f.does !== 'line') return;
        f.g.visible = true;
        const { x, z } = f.g.position;
        go(f, 'back', [x, z], [f.x, f.z + 0.12]);
      }
    },
    state: () => ({
      mode,
      tower: tower.map(f => f.i),
      up: standing().length,
      does: folk.map(f => f.does),
      at: S.at(base),
      tall: heightOf(tower.length),
      hats: tower.map(f => f.wears),
      flowers: planted(),
      rounds,
      base: S.at(base),
      doors: folk.map(f => S.at([f.x, f.z]))
    })
  };
}
