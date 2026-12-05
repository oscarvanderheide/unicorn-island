// The people of the traffic island (set-verkeer.js), drawn by STYLE.md: few clean pieces, dot eyes, friendly, facing right.
// The drivers are cut off at the middle: the car's folded card hides the rest. Sheet: verkeer.html.
//   fox        in the red car             0 drives, 1 waves
//   bear       in the yellow van          0 drives, 1 waves
//   pig        in the mint car            0 drives, 1 waves
//   mouse      in the little mustard car  0 drives, 1 waves
//   rabbit     on a blue bicycle          0..2 pedals round, 3 rings her bell
//   hedgehog   on a kick scooter          0 glides, 1 kicks, 2 kicks further back
//   goose      a mother goose and her goslings (the zebra crossing): 0 stands, 1 and 2 waddle
//   plane      the avenue's plane tree; box: a clipped box ball for a planter
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const CHEEK = 'rgba(240,120,150,.4)',
  DARK = '#4B3D3D';
const pad = (draw, dx, dy) => (g, f) => {
  g.save();
  g.translate(dx, dy);
  draw(g, f);
  g.restore();
};

/* ---------------- a driver: shoulders and an arm to the wheel (or up, waving), a head of its own ---------------- */
function driver(g, f, o) {
  // the body: shoulders down to the bottom of the card (the car hides from the middle down)
  piece(
    g,
    o.coat,
    S([
      [34, 152],
      [36, 112],
      [56, 92],
      [96, 90],
      [116, 108],
      [120, 152]
    ])
  );
  if (o.scarf) piece(g, o.scarf, U(E(78, 96, 30, 9, 0.05), C(70, 98, 60, 122, 6, 5)), 0.6);
  // the near arm: forward to the wheel, or up to wave
  if (f === 1) piece(g, o.coat, C(96, 112, 128, 56, 10, 8));
  else piece(g, o.coat, C(92, 114, 138, 120, 10, 8));
  if (f === 1) piece(g, o.paw, E(130, 50, 9, 9), 0.6);
  else piece(g, o.paw, E(140, 120, 8, 8), 0.6);
  o.head(g, f);
}
const W = (head, coat, paw, scarf) => ({
  w: 172,
  h: 170,
  draw: pad((g, f) => driver(g, f, { head, coat, paw, scarf }), 6, 10),
  frames: 2,
  size: 0.72,
  does: ['drives', 'waves']
});

function foxHead(g) {
  const c = '#E2803E',
    c2 = '#C9682A';
  piece(
    g,
    c2,
    P([
      [60, 40],
      [66, 6],
      [84, 34]
    ])
  );
  piece(
    g,
    c,
    U(
      E(84, 56, 30, 27),
      S([
        [100, 44],
        [140, 58],
        [132, 70],
        [100, 74]
      ])
    )
  );
  piece(
    g,
    c,
    P([
      [78, 36],
      [92, 2],
      [104, 34]
    ])
  );
  ink(
    g,
    '#F7E6D2',
    P([
      [86, 30],
      [92, 12],
      [98, 30]
    ])
  );
  piece(
    g,
    '#FCF8F1',
    S([
      [96, 62],
      [136, 62],
      [128, 74],
      [98, 80],
      [80, 72]
    ]),
    0.5
  );
  ink(g, DARK, E(138, 60, 6, 5));
  eye(g, 104, 48, 4.8);
  ink(g, CHEEK, E(92, 64, 7, 5));
}
function bearHead(g) {
  const c = '#9C7452';
  piece(g, c, E(64, 26, 13, 13));
  piece(g, c, U(E(84, 54, 32, 30)));
  ink(g, '#C79A66', E(64, 26, 6, 6));
  piece(g, '#E2C9A4', E(110, 64, 18, 14), 0.5);
  ink(g, DARK, E(124, 58, 6, 5));
  line(g, DARK, 2, [
    [122, 66],
    [118, 72]
  ]);
  eye(g, 100, 44, 4.8);
  ink(g, CHEEK, E(92, 64, 7, 5));
  // a blue cap with a peak
  piece(
    g,
    '#3F5C8C',
    U(
      S([
        [52, 36],
        [60, 16],
        [92, 12],
        [114, 30],
        [112, 38]
      ]),
      E(118, 34, 18, 5, 0.1)
    ),
    0.8
  );
}
function pigHead(g) {
  const c = '#F4A6C4',
    c2 = '#E58FB0';
  piece(
    g,
    c2,
    P([
      [62, 36],
      [60, 10],
      [84, 28]
    ])
  );
  piece(g, c, E(86, 56, 32, 28));
  piece(
    g,
    c,
    P([
      [84, 30],
      [100, 8],
      [108, 32]
    ])
  );
  piece(g, '#F8C3D6', E(124, 62, 11, 13), 0.5);
  ink(g, c2, E(121, 58, 2.6, 3.4));
  ink(g, c2, E(128, 66, 2.6, 3.4));
  eye(g, 104, 46, 4.8);
  ink(g, CHEEK, E(96, 68, 7, 5));
}
function mouseHead(g) {
  const c = '#B9B2AE',
    c2 = '#A39C98';
  piece(g, c2, E(62, 28, 20, 20));
  ink(g, '#F2B8C9', E(62, 28, 11, 11));
  piece(
    g,
    c,
    U(
      E(88, 58, 26, 24),
      S([
        [100, 48],
        [138, 64],
        [104, 76]
      ])
    )
  );
  piece(g, c, E(98, 22, 22, 22));
  ink(g, '#F2B8C9', E(98, 22, 12, 12));
  ink(g, '#E98FAE', E(138, 63, 5, 4.5));
  line(g, DARK, 1.2, [
    [126, 66],
    [146, 60]
  ]);
  line(g, DARK, 1.2, [
    [126, 69],
    [146, 72]
  ]);
  eye(g, 108, 52, 4.4);
  ink(g, CHEEK, E(98, 66, 6, 4));
}

function frogHead(g) {
  const c = '#8FC27A',
    c2 = '#7AAE66';
  piece(g, c, U(E(86, 58, 34, 24), E(72, 34, 14, 13), E(104, 34, 14, 13)));
  ink(g, c2, E(86, 70, 26, 10));
  eye(g, 72, 32, 5);
  eye(g, 104, 32, 5);
  line(g, DARK, 2, [
    [94, 66],
    [104, 70],
    [114, 66]
  ]);
  ink(g, CHEEK, E(114, 60, 7, 5));
}

/* ---------------- the rabbit on her bicycle: 0..2 the pedals round, 3 a bell ---------------- */
function drawRabbit(g, f) {
  const c = '#F4ECDC',
    c2 = '#E2D6C1',
    bike = '#6FA3C9',
    G = 196,
    R = 25,
    rx = 46,
    fx = 156,
    wy = G - R,
    cx = 100,
    cy = wy,
    a = f >= 3 ? 0 : (f / 3) * Math.PI * 2,
    pedal = s => [cx + Math.cos(a + s) * 14, cy + Math.sin(a + s) * 14];
  // the far leg first, in the shade colour, to the pedal on the far side
  const [p2x, p2y] = pedal(Math.PI);
  piece(
    g,
    c2,
    U(
      C(92, 118, (92 + p2x) / 2 + 8, (118 + p2y) / 2 - 4, 9, 8),
      C((92 + p2x) / 2 + 8, (118 + p2y) / 2 - 4, p2x, p2y - 4, 8, 7)
    )
  );
  // the wheels: dark tyres with a pale rim printed in
  for (const x of [rx, fx]) {
    piece(g, DARK, E(x, wy, R, R));
    ink(g, '#D8E4EC', E(x, wy, R - 6, R - 6));
    ink(g, '#9AA6B0', E(x, wy, 4, 4));
  }
  // the frame: from the back wheel to the saddle, to the pedals, to the handlebars and the front wheel
  piece(
    g,
    bike,
    U(
      C(rx, wy, cx, cy, 4.5),
      C(cx, cy, 88, 120, 4.5),
      C(88, 120, rx, wy, 4),
      C(88, 120, 142, 112, 4.5),
      C(cx, cy, 142, 112, 4),
      C(142, 112, fx, wy, 4.5),
      C(142, 112, 140, 96, 4)
    )
  );
  piece(g, DARK, E(86, 116, 13, 5), 0.6);
  piece(g, DARK, C(134, 94, 150, 92, 3.5), 0.6);
  // a basket on the front with a flower in it
  piece(
    g,
    '#C79A66',
    P([
      [148, 98],
      [178, 98],
      [174, 120],
      [152, 120]
    ]),
    0.7
  );
  piece(g, '#E98F8F', E(164, 92, 7, 7), 0.6);
  // her: a body in a lilac dress on the saddle, leaning to the bars
  piece(
    g,
    '#BBA6EA',
    S([
      [70, 122],
      [76, 82],
      [102, 66],
      [126, 74],
      [118, 112],
      [104, 126]
    ])
  );
  piece(g, c, C(112, 82, 138, 96, 7, 6));
  // the near leg to its pedal
  const [p1x, p1y] = pedal(0);
  piece(
    g,
    c,
    U(
      C(96, 116, (96 + p1x) / 2 + 10, (116 + p1y) / 2 - 6, 9, 8),
      C((96 + p1x) / 2 + 10, (116 + p1y) / 2 - 6, p1x, p1y - 4, 8, 7),
      E(p1x + 4, p1y - 2, 9, 5)
    )
  );
  // the head and the long ears
  piece(g, c2, C(104, 50, 86, 4, 8, 7));
  piece(g, c, U(E(118, 58, 24, 21), C(112, 46, 104, 0, 9, 8)));
  ink(g, '#F2B8C9', C(110, 40, 104, 8, 3.5, 3.5));
  ink(g, '#E98FAE', E(140, 60, 4, 3.5));
  eye(g, 128, 50, 4.4);
  ink(g, CHEEK, E(122, 64, 6, 4));
  if (f === 3) {
    // the bell: a thumb on it, two little rings in the air
    ink(g, '#E6B748', E(140, 92, 4, 4));
    line(g, '#E6B748', 2, [
      [148, 80],
      [154, 74]
    ]);
    line(g, '#E6B748', 2, [
      [154, 86],
      [162, 82]
    ]);
  }
}

/* ---------------- the hedgehog on a kick scooter: 0 glides, 1 a kick down, 2 the foot far back ---------------- */
function drawHedgehog(g, f) {
  const c = '#E8D2B4',
    spine = '#8D6A48',
    spine2 = '#7A5A3E',
    G = 184,
    deck = G - 16;
  // the scooter: two little wheels, a deck, the stem up to the bars
  for (const x of [40, 140]) {
    piece(g, DARK, E(x, G - 9, 10, 10));
    ink(g, '#D8E4EC', E(x, G - 9, 4, 4));
  }
  piece(g, '#E98F8F', U(C(36, deck, 128, deck, 5), C(128, deck, 142, 96, 5), C(130, 96, 154, 96, 4)));
  // the kicking leg (far side, shade): down to the ground, or back
  const kick = f === 1 ? [70, G - 2] : f === 2 ? [34, G - 10] : [78, deck - 6];
  piece(g, '#D6BC98', C(84, 140, kick[0], kick[1], 7, 6));
  // the body: a round brown back of spines, a pale front
  const spikes = [];
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI * (0.55 + (i / 12) * 1.05),
      r = i % 2 ? 46 : 56;
    spikes.push([96 + Math.cos(t) * r, 112 + Math.sin(t) * r * 0.95]);
  }
  piece(g, spine2, P([...spikes, [104, 150], [70, 150]]));
  piece(
    g,
    spine,
    S([
      [64, 138],
      [58, 98],
      [82, 70],
      [112, 72],
      [106, 140]
    ])
  );
  piece(
    g,
    c,
    S([
      [96, 146],
      [100, 92],
      [126, 84],
      [146, 104],
      [140, 128],
      [118, 146]
    ])
  );
  // the standing leg on the deck, the arm to the bars
  piece(g, c, U(C(106, 140, 104, deck - 5, 7, 6), E(110, deck - 4, 9, 4)));
  piece(g, c, C(126, 104, 146, 98, 6, 5));
  ink(g, DARK, E(148, 104, 5, 4.5));
  eye(g, 128, 98, 4.4);
  ink(g, CHEEK, E(122, 112, 6, 4));
  // a little red helmet
  piece(
    g,
    '#E98F8F',
    S([
      [96, 84],
      [104, 66],
      [128, 64],
      [138, 80],
      [124, 84]
    ]),
    0.7
  );
}

/* ---------------- the mother goose and a gosling (frames: 0 stands, 1 and 2 waddle) ---------------- */
function drawGoose(g, f) {
  const c = '#FCF8F1',
    c2 = '#E2D6C1',
    G = 190,
    sw = f === 1 ? 1 : f === 2 ? -1 : 0;
  piece(g, '#E2803E', C(78 - sw * 8, 150, 74 - sw * 12, G - 4, 4));
  piece(g, '#E2803E', E(80 - sw * 12, G - 4, 10, 4));
  piece(
    g,
    c2,
    S([
      [30, 120],
      [50, 96],
      [100, 100],
      [118, 132],
      [90, 156],
      [44, 150]
    ])
  );
  piece(g, '#E2803E', C(92 + sw * 8, 150, 96 + sw * 12, G - 4, 4));
  piece(g, '#E2803E', E(102 + sw * 12, G - 4, 10, 4));
  piece(
    g,
    c,
    U(
      S([
        [24, 118],
        [46, 92],
        [96, 92],
        [124, 120],
        [104, 152],
        [56, 154]
      ]),
      C(112, 104, 132, 40, 12, 10),
      E(140, 36, 18, 16)
    )
  );
  piece(
    g,
    '#E6B748',
    P([
      [154, 30],
      [176, 38],
      [154, 46]
    ]),
    0.6
  );
  ink(
    g,
    c2,
    S([
      [44, 116],
      [70, 104],
      [98, 116],
      [72, 128]
    ])
  );
  eye(g, 144, 30, 4.4);
  ink(g, CHEEK, E(136, 44, 6, 4));
  // a blue ribbon round her neck
  piece(
    g,
    '#6FA3C9',
    U(
      E(126, 72, 13, 6, -0.4),
      P([
        [118, 74],
        [108, 92],
        [120, 86],
        [126, 96]
      ])
    ),
    0.5
  );
}
function drawGosling(g, f) {
  const c = '#F6DC86',
    c2 = '#E6C35E',
    G = 110,
    sw = f === 1 ? 1 : f === 2 ? -1 : 0;
  piece(g, '#E2803E', C(52 - sw * 6, 86, 50 - sw * 8, G - 4, 3));
  piece(g, c2, E(54, 76, 28, 18));
  piece(g, '#E2803E', C(64 + sw * 6, 86, 66 + sw * 8, G - 4, 3));
  piece(g, c, U(E(56, 74, 30, 20), E(84, 44, 18, 17)));
  piece(
    g,
    '#E2803E',
    P([
      [98, 40],
      [114, 46],
      [98, 52]
    ]),
    0.6
  );
  eye(g, 90, 38, 3.6);
  ink(g, CHEEK, E(84, 52, 5, 3));
}

/* ---------------- the avenue's plane tree: a mottled trunk, a big round crown in three layers ---------------- */
function drawPlane(g) {
  piece(g, '#B8B49A', C(150, 410, 148, 230, 16, 12), 0.6);
  for (const [x, y, rx, ry] of [
    [146, 380, 7, 12],
    [154, 330, 6, 10],
    [144, 290, 8, 9],
    [152, 254, 6, 8]
  ])
    ink(g, '#DCD6BE', E(x, y, rx, ry));
  ink(g, '#9E9A80', E(150, 352, 5, 7));
  for (const s of [-1, 1]) piece(g, '#B8B49A', C(148, 250, 148 + s * 54, 196, 8, 5), 0.6);
  const lobe = (cx, cy, r, col, k) => {
    const pts = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2,
        w = 1 + (i % 2 ? 0.07 : -0.03) + Math.sin(i * 2.3) * 0.03;
      pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * 0.86 * w]);
    }
    piece(g, col, S(pts), k);
  };
  lobe(150, 150, 132, '#8CAF7A', 1.2);
  lobe(132, 128, 96, '#9DBE88', 1);
  lobe(168, 104, 62, '#ADC995', 0.8);
  for (let i = 0; i < 5; i++) ink(g, 'rgba(255,255,230,.16)', E(84 + i * 34, 96 + (i % 2) * 22, 16, 6, -0.2));
}
function drawBox(g) {
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2,
      w = 1 + (i % 2 ? 0.05 : -0.02);
    pts.push([80 + Math.cos(a) * 66 * w, 76 + Math.sin(a) * 62 * w]);
  }
  piece(g, '#6F9A62', S(pts));
  ink(g, '#86B077', E(64, 56, 30, 22, -0.3));
  ink(g, 'rgba(255,255,230,.18)', E(56, 46, 12, 6, -0.3));
}

export const VERKEER = {
  fox: W(foxHead, '#5F8FB0', '#E2803E', '#9ED9CF'),
  bear: W(bearHead, '#E6B748', '#9C7452'),
  pig: W(pigHead, '#FCF8F1', '#F4A6C4', '#6F9A62'),
  mouse: W(mouseHead, '#BBA6EA', '#B9B2AE', '#E6B748'),
  frog: W(frogHead, '#3F5C8C', '#8FC27A', '#E6B748'),
  rabbit: {
    w: 204,
    h: 230,
    draw: pad(drawRabbit, 4, 20),
    frames: 4,
    size: 1.05,
    does: ['pedals', 'pedals', 'pedals', 'rings']
  },
  hedgehog: { w: 184, h: 206, draw: pad(drawHedgehog, 8, 6), frames: 3, size: 0.8, does: ['glides', 'kicks', 'kicks'] },
  goose: { w: 196, h: 200, draw: pad(drawGoose, 6, 4), frames: 3, size: 0.85, does: ['stands', 'waddles', 'waddles'] },
  gosling: {
    w: 126,
    h: 120,
    draw: pad(drawGosling, 4, 4),
    frames: 3,
    size: 0.4,
    does: ['stands', 'waddles', 'waddles']
  }
};
export const PLANE = { w: 300, h: 420, draw: drawPlane };
export const BOXBALL = { w: 160, h: 150, draw: drawBox };
