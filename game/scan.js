// What the operator's monitor shows (set-mri.js): her head from the side, as a scan shows it (grey, the nose to the right,
// bright fat under the skin, a dark skull, the folds of the brain, the bright arch in its middle, the little cerebellum
// with its tree, the cord down the neck), and the funny part laid over it. All drawn once when the room is built; the
// film reveals them (a cover over the screen rolls down line by line, the gag fades in). No letters or digits anywhere.
//   scanBase()       the grey slice, 512 x 384
//   scanGag(kind, f) the layer over it, transparent where there is nothing:
//     'kaart'   the activity in her brain, red and yellow, in the shape of a unicorn (with the colour bar beside it)
//     'wiel'    a little unicorn running in a wheel in her head (f 0 and 1: its legs)
//     'snoep'   her head full of what she ate on her travels: an apple, a cupcake, a lollipop, a coin
const W = 512,
  H = 384;
/** a fixed little random (the same picture every time) */
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const mk = () => {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
};
const grey = v => {
  const k = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgb(${k},${k},${k})`;
};
const path = (g, pts) => {
  // a smooth closed shape through the midpoints (as cut.js S)
  const n = pts.length,
    m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.beginPath();
  g.moveTo(...m(n - 1));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...m(i));
  g.closePath();
};
const fill = (g, pts, v) => {
  path(g, pts);
  g.fillStyle = typeof v === 'number' ? grey(v) : v;
  g.fill();
};
/** the head's outline (the skin), nose to the right: the back of the head, the crown, the brow, the nose, the lips, the
 *  chin, and the neck down to the bottom */
const HEAD = [
  [150, 384],
  [140, 330],
  [118, 268],
  [104, 200],
  [112, 128],
  [150, 70],
  [216, 38],
  [290, 40],
  [348, 70],
  [380, 120],
  [388, 160],
  [394, 186],
  [420, 222],
  [404, 232],
  [398, 246],
  [404, 256],
  [396, 268],
  [402, 280],
  [394, 300],
  [364, 312],
  [330, 316],
  [306, 330],
  [300, 384]
];
/** the skull's inside: where the brain lies */
const SKULL_IN = [
  [140, 250],
  [128, 190],
  [140, 126],
  [178, 80],
  [236, 60],
  [292, 64],
  [338, 92],
  [362, 136],
  [364, 176],
  [346, 196],
  [298, 204],
  [256, 214],
  [232, 252],
  [206, 280],
  [170, 282]
];
const CEREBRUM = [
  [148, 214],
  [140, 168],
  [154, 120],
  [190, 86],
  [240, 70],
  [292, 74],
  [334, 100],
  [352, 140],
  [348, 178],
  [320, 196],
  [276, 196],
  [244, 204],
  [214, 222],
  [176, 226]
];
const shrink = (pts, k, cx, cy) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);

export function scanBase() {
  const c = mk(),
    g = c.getContext('2d'),
    R = rnd(7);
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  // the skin and the fat under it
  fill(g, HEAD, 0.78);
  fill(g, shrink(HEAD, 0.965, 250, 200), 0.5);
  // the skull: dark bone, a brighter seam of marrow in it
  fill(g, shrink(SKULL_IN, 1.09, 248, 170), 0.1);
  fill(g, shrink(SKULL_IN, 1.055, 248, 170), 0.32);
  fill(g, shrink(SKULL_IN, 1.03, 248, 170), 0.08);
  // the water round the brain, then the brain: grey cortex, brighter inside
  fill(g, SKULL_IN, 0.14);
  fill(g, CEREBRUM, 0.5);
  fill(g, shrink(CEREBRUM, 0.8, 250, 150), 0.66);
  // the folds: dark lines from the brain's edge inwards
  g.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const k = i / 30,
      p = CEREBRUM[Math.floor(k * (CEREBRUM.length - 4))],
      q = CEREBRUM[Math.floor(k * (CEREBRUM.length - 4)) + 1],
      t = R(),
      x = p[0] + (q[0] - p[0]) * t,
      y = p[1] + (q[1] - p[1]) * t,
      dx = 250 - x,
      dy = 150 - y,
      d = Math.hypot(dx, dy),
      len = 14 + R() * 22;
    g.strokeStyle = grey(0.2);
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x, y);
    const mx = x + (dx / d) * len * 0.5 + (R() - 0.5) * 8,
      my = y + (dy / d) * len * 0.5 + (R() - 0.5) * 8;
    g.quadraticCurveTo(mx, my, x + (dx / d) * len, y + (dy / d) * len);
    g.stroke();
    // a little branch
    if (R() < 0.5) {
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(mx + (R() - 0.5) * 16, my + (dy / d) * 8);
      g.stroke();
    }
  }
  // the bright arch in the middle (the corpus callosum) and the dark space under it
  g.strokeStyle = grey(0.9);
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(208, 170);
  g.bezierCurveTo(200, 130, 290, 118, 306, 158);
  g.stroke();
  fill(
    g,
    [
      [218, 172],
      [236, 146],
      [280, 140],
      [298, 160],
      [270, 170],
      [240, 176]
    ],
    0.12
  );
  // the brainstem and the cord down the neck, in its dark canal
  fill(
    g,
    [
      [246, 196],
      [276, 196],
      [276, 240],
      [262, 268],
      [252, 384],
      [232, 384],
      [236, 270],
      [238, 236]
    ],
    0.12
  );
  fill(
    g,
    [
      [252, 196],
      [272, 198],
      [282, 222],
      [266, 252],
      [254, 300],
      [248, 384],
      [240, 384],
      [242, 300],
      [242, 240]
    ],
    0.6
  );
  // the cerebellum at the back, with its little bright tree
  fill(
    g,
    [
      [178, 230],
      [214, 214],
      [242, 222],
      [244, 254],
      [222, 276],
      [186, 272],
      [168, 252]
    ],
    0.46
  );
  g.strokeStyle = grey(0.76);
  g.lineWidth = 2.6;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9, 1.35]) {
    g.beginPath();
    g.moveTo(236, 244);
    g.quadraticCurveTo(236 - Math.cos(a) * 22, 244 + Math.sin(a) * 14, 236 - Math.cos(a) * 52, 244 + Math.sin(a) * 26);
    g.stroke();
  }
  // the bones of the neck: blocks with bright marrow, in front of the cord
  for (let i = 0; i < 4; i++) {
    const y = 286 + i * 26;
    fill(
      g,
      [
        [262, y],
        [290, y - 2],
        [294, y + 18],
        [264, y + 20]
      ],
      0.66
    );
  }
  // the face: the airway (dark), the tongue, the roof of the mouth, the eye
  fill(
    g,
    [
      [300, 210],
      [380, 200],
      [384, 216],
      [330, 226],
      [306, 250],
      [300, 330],
      [292, 330],
      [292, 240]
    ],
    0.06
  );
  fill(
    g,
    [
      [306, 238],
      [340, 228],
      [384, 232],
      [380, 262],
      [340, 268],
      [314, 262]
    ],
    0.44
  );
  g.strokeStyle = grey(0.82);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(312, 226);
  g.lineTo(390, 222);
  g.stroke();
  fill(
    g,
    [
      [352, 150],
      [372, 146],
      [380, 162],
      [366, 176],
      [350, 170]
    ],
    0.08
  );
  // a soft blur and the grain of a scan
  const out = mk(),
    o = out.getContext('2d');
  o.filter = 'blur(1.4px)';
  o.drawImage(c, 0, 0);
  o.filter = 'none';
  const img = o.getImageData(0, 0, W, H),
    d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (R() - 0.5) * 26 + (R() - 0.5) * 14;
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, d[i] + n));
  }
  o.putImageData(img, 0, 0);
  return out;
}

/** a unicorn standing in profile, facing right, its feet at (x, y), about s wide: the pieces to fill */
function unicorn(g, x, y, s, legs = 0) {
  const k = s / 100,
    P = (px, py) => [x + px * k, y - py * k],
    blob = (pts, extra) => {
      path(
        g,
        pts.map(([a, b]) => P(a, b))
      );
      g.fill();
      if (extra) extra();
    },
    ell = (cx, cy, rx, ry, rot = 0) => {
      g.beginPath();
      g.ellipse(...P(cx, cy), rx * k, ry * k, rot, 0, Math.PI * 2);
      g.fill();
    },
    leg = (x0, y0, x1, y1, w = 7) => {
      g.beginPath();
      g.lineCap = 'round';
      g.lineWidth = w * k * 2;
      g.strokeStyle = g.fillStyle;
      g.moveTo(...P(x0, y0));
      g.lineTo(...P(x1, y1));
      g.stroke();
    };
  ell(42, 42, 30, 17); // the body
  const sw = legs ? 8 : -8;
  leg(22, 36, 20 - sw, 4);
  leg(30, 36, 32 + sw, 4);
  leg(54, 36, 56 + sw, 4);
  leg(62, 36, 74, 18 + (legs ? 6 : 0)); // the front leg, prancing
  blob([
    [58, 52],
    [70, 76],
    [78, 82],
    [66, 48]
  ]); // the neck
  blob([
    [66, 80],
    [80, 90],
    [96, 78],
    [98, 70],
    [86, 68],
    [72, 70]
  ]); // the head and the nose
  blob([
    [74, 88],
    [78, 100],
    [82, 88]
  ]); // the ear
  g.beginPath();
  g.moveTo(...P(80, 88));
  g.lineTo(...P(100, 118));
  g.lineTo(...P(86, 86));
  g.closePath();
  g.fill(); // the horn
  for (const [a, b, r] of [
    [66, 84, 8],
    [60, 74, 8],
    [56, 64, 7]
  ])
    ell(a, b, r, r); // the mane
  blob([
    [14, 46],
    [-2, 40],
    [-8, 22],
    [2, 26],
    [12, 38]
  ]); // the tail
}

/** the hot colours of an activity map, from dull red to bright yellow */
const HOT = ['#7a0a00', '#c81e00', '#ff5a00', '#ff9d00', '#ffe14a', '#fff6b0'];

export function scanGag(kind, f = 0) {
  const c = mk(),
    g = c.getContext('2d');
  if (kind === 'kaart') {
    // the activity: a few small spots, as real maps have, and the big one: a unicorn
    const R = rnd(11),
      glow = (draw, blur, col) => {
        g.save();
        g.filter = `blur(${blur}px)`;
        g.fillStyle = col;
        draw();
        g.restore();
      };
    for (let i = 0; i < 6; i++) {
      const x = 170 + R() * 170,
        y = 90 + R() * 90,
        r = 4 + R() * 6;
      glow(
        () => {
          g.beginPath();
          g.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
          g.fill();
        },
        3,
        HOT[1]
      );
    }
    const UX = 196,
      UY = 200,
      US = 104;
    glow(() => unicorn(g, UX, UY, US, 0), 5, HOT[1]);
    glow(() => unicorn(g, UX, UY, US, 0), 1.6, HOT[2]);
    // the brightest middles: in the body, the neck, the head and along the horn
    const k = US / 100,
      at = (px, py) => [UX + px * k, UY - py * k];
    glow(
      () => {
        for (const [px, py, rx, ry] of [
          [42, 43, 20, 9],
          [64, 62, 6, 9],
          [82, 79, 9, 6]
        ]) {
          g.beginPath();
          g.ellipse(...at(px, py), rx * k, ry * k, 0, 0, Math.PI * 2);
          g.fill();
        }
      },
      3,
      HOT[3]
    );
    glow(
      () => {
        g.beginPath();
        g.ellipse(...at(40, 44), 12 * k, 5 * k, 0, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = HOT[5];
        g.beginPath();
        g.moveTo(...at(84, 90));
        g.lineTo(...at(98, 114));
        g.stroke();
      },
      1.5,
      HOT[4]
    );
    // the colour bar at the right edge, as every map has one
    for (let i = 0; i < 120; i++) {
      const k = i / 119,
        j = Math.min(HOT.length - 2, Math.floor(k * (HOT.length - 1)));
      g.fillStyle = HOT[j + (k * (HOT.length - 1) - j > 0.5 ? 1 : 0)];
      g.fillRect(470, 300 - i * 2, 18, 2);
    }
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.lineWidth = 1;
    g.strokeRect(470, 60, 18, 240);
  } else if (kind === 'wiel') {
    // a hamster wheel in her head, and a little bright unicorn running in it
    const cx = 250,
      cy = 140,
      r = 58;
    g.strokeStyle = 'rgba(240,240,240,.95)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + f * 0.4;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.stroke();
    }
    g.fillStyle = 'rgba(240,240,240,.95)';
    g.beginPath();
    g.arc(cx, cy, 6, 0, Math.PI * 2);
    g.fill();
    // the stand under the wheel
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx - 26, cy + r + 18);
    g.moveTo(cx, cy);
    g.lineTo(cx + 26, cy + r + 18);
    g.stroke();
    g.fillStyle = '#fff';
    unicorn(g, cx - 34, cy + r - 6, 64, f);
    // little puffs behind it: it runs!
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (const [dx, dy, rr] of [
      [-44, -8, 5],
      [-54, -16, 3.5]
    ]) {
      g.beginPath();
      g.arc(cx + dx - f * 4, cy + r + dy, rr, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === 'snoep') {
    // what she ate on her travels, bright as fat on a scan: an apple, a cupcake, a lollipop, a coin, a bun
    g.fillStyle = 'rgba(245,245,245,.95)';
    g.strokeStyle = 'rgba(245,245,245,.95)';
    const ell = (x, y, rx, ry) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    };
    // the apple, its stalk and leaf
    ell(198, 140, 26, 24);
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(198, 118);
    g.lineTo(202, 104);
    g.stroke();
    ell(212, 108, 9, 5);
    // the cupcake: a wavy top on a ridged cup
    for (let i = 0; i < 5; i++) ell(266 + i * 10, 112 - (i % 2) * 4, 9, 9);
    ell(286, 100, 8, 8);
    g.beginPath();
    g.moveTo(262, 120);
    g.lineTo(312, 120);
    g.lineTo(304, 150);
    g.lineTo(270, 150);
    g.closePath();
    g.fill();
    // the lollipop's swirl on its stick
    g.lineWidth = 5;
    g.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.2) {
      const rr = 2 + a * 1.4;
      g.lineTo(330 + Math.cos(a) * rr, 150 + Math.sin(a) * rr);
    }
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(330, 172);
    g.lineTo(330, 196);
    g.stroke();
    // a coin, side-on-ish
    ell(236, 182, 16, 16);
    g.fillStyle = 'rgba(0,0,0,.45)';
    ell(236, 182, 9, 9);
  }
  return c;
}

/* ---------------- the light box's X-rays (hospitaltoys.js): white bones on dark blue film, something funny in each ----------------
   'kat'      a cat, and the whole fish it swallowed, bones and all
   'hond'     a dog, a rubber duck in its tummy
   'eenhoorn' a unicorn: its horn is a bone too, and its heart a heart */
export function xray(kind) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const g = c.getContext('2d'),
    soft = 'rgba(120,150,175,.32)',
    bone = 'rgba(232,240,245,.95)',
    line = (pts, w = 5, col = bone) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(...pts[0]);
      for (const p of pts.slice(1)) g.lineTo(...p);
      g.stroke();
    },
    ell = (x, y, rx, ry, col = bone, rot = 0) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fill();
    };
  const bg = g.createLinearGradient(0, 0, 0, 192);
  bg.addColorStop(0, '#16253a');
  bg.addColorStop(1, '#0b1422');
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 192);
  g.filter = 'blur(0.8px)';
  const spine = (x0, x1, y, n, bend = 0) => {
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      ell(x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * bend, 5, 6);
    }
  };
  if (kind === 'kat') {
    ell(120, 104, 70, 36, soft);
    ell(196, 76, 30, 26, soft);
    line(
      [
        [190, 54],
        [184, 34],
        [200, 50]
      ],
      10,
      soft
    );
    line(
      [
        [212, 54],
        [220, 34],
        [222, 56]
      ],
      10,
      soft
    );
    spine(60, 176, 92, 12, 10);
    for (let i = 0; i < 6; i++)
      line(
        [
          [96 + i * 12, 86],
          [90 + i * 12, 118]
        ],
        3.4
      );
    ell(198, 78, 22, 18, 'rgba(232,240,245,.55)');
    ell(208, 74, 4, 4, '#16253a');
    for (const x of [66, 84, 152, 170])
      line(
        [
          [x, 112],
          [x - 2, 156]
        ],
        4.5
      );
    line(
      [
        [52, 92],
        [30, 70],
        [26, 44]
      ],
      4
    );
    // the fish inside: its spine, its ribs, its head and tail
    line(
      [
        [96, 112],
        [146, 112]
      ],
      3,
      '#ffffff'
    );
    for (let i = 0; i < 6; i++)
      line(
        [
          [102 + i * 8, 104],
          [104 + i * 8, 120]
        ],
        2,
        '#ffffff'
      );
    ell(150, 112, 7, 6, '#ffffff');
    line(
      [
        [96, 112],
        [86, 104],
        [86, 120],
        [96, 112]
      ],
      2.4,
      '#ffffff'
    );
  } else if (kind === 'hond') {
    ell(118, 100, 74, 34, soft);
    ell(198, 70, 30, 24, soft);
    ell(222, 78, 18, 12, soft);
    spine(54, 176, 88, 12, 6);
    for (let i = 0; i < 6; i++)
      line(
        [
          [92 + i * 12, 82],
          [88 + i * 12, 116]
        ],
        3.4
      );
    ell(200, 70, 20, 16, 'rgba(232,240,245,.55)');
    line(
      [
        [206, 82],
        [232, 84]
      ],
      5
    );
    for (const x of [62, 80, 150, 168])
      line(
        [
          [x, 110],
          [x, 160]
        ],
        4.5
      );
    line(
      [
        [48, 86],
        [26, 74]
      ],
      4
    );
    // the rubber duck it swallowed: round, bright, its beak and its eye
    ell(124, 112, 16, 12, '#ffffff');
    ell(138, 98, 9, 9, '#ffffff');
    line(
      [
        [146, 98],
        [154, 100]
      ],
      4,
      '#ffffff'
    );
    ell(140, 96, 1.8, 1.8, '#16253a');
  } else {
    ell(116, 100, 66, 32, soft);
    line(
      [
        [166, 86],
        [196, 50]
      ],
      22,
      soft
    );
    ell(206, 50, 22, 15, soft, -0.3);
    spine(58, 168, 90, 11, 8);
    for (let i = 0; i < 6; i++)
      line(
        [
          [92 + i * 12, 84],
          [88 + i * 12, 116]
        ],
        3.4
      );
    line(
      [
        [170, 84],
        [194, 54]
      ],
      6
    );
    ell(206, 50, 15, 10, 'rgba(232,240,245,.6)', -0.3);
    // its horn, a bone too, and its heart a heart
    line(
      [
        [200, 38],
        [214, 6]
      ],
      5,
      '#ffffff'
    );
    for (let i = 0; i < 4; i++)
      line(
        [
          [201 + i * 3.4, 32 - i * 7],
          [207 + i * 3.4, 34 - i * 7]
        ],
        1.6,
        '#16253a'
      );
    g.fillStyle = 'rgba(255,170,200,.9)';
    g.beginPath();
    g.moveTo(140, 116);
    g.bezierCurveTo(124, 104, 128, 88, 140, 96);
    g.bezierCurveTo(152, 88, 156, 104, 140, 116);
    g.fill();
    for (const x of [66, 84, 146, 164])
      line(
        [
          [x, 112],
          [x + 2, 162]
        ],
        4.5
      );
    line(
      [
        [54, 92],
        [30, 112],
        [36, 130]
      ],
      5
    );
  }
  g.filter = 'none';
  return c;
}

/** The operator's own hand, held behind the screen: its bones, bright on dark blue, with the soft of the hand round them.
 *  kind 'zwaai' (f 0 and 1: it waves), 'duim' (a thumb up), 'hond' (a dog's head, as on a wall with a lamp: f 0 its mouth
 *  shut, 1 open) */
export function scanHand(kind, f = 0) {
  const c = mk(),
    g = c.getContext('2d'),
    bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d3352');
  bg.addColorStop(1, '#0e1a2e');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const SOFT = '#33557a',
    BONE = '#eef4f7',
    soft = [],
    bones = [];
  // a bone: a shaft with a knob at both ends
  const bone = (x0, y0, x1, y1, r) => bones.push([x0, y0, x1, y1, r]);
  const flesh = (x0, y0, x1, y1, r) => soft.push([x0, y0, x1, y1, r]);
  /** a finger from (x, y): `as` the angle of each of its bones, `ls` how long */
  const finger = (x, y, as, ls, r) => {
    as.forEach((a, i) => {
      const x1 = x + Math.cos(a) * ls[i],
        y1 = y + Math.sin(a) * ls[i],
        u = 5 / ls[i];
      flesh(x, y, x1, y1, r + 15 - i * 2);
      bone(x + (x1 - x) * u, y + (y1 - y) * u, x + (x1 - x) * (1 - u), y + (y1 - y) * (1 - u), r - i * 1.2);
      x = x1;
      y = y1;
    });
  };
  const wrist = pts => {
    for (const [x, y] of pts) bones.push([x - 3, y, x + 3, y + 1, 10]);
  };
  g.save();
  const D = Math.PI / 180;
  if (kind === 'hond') {
    // (the hand comes in from her side of the screen, the right)
    g.translate(W, -34);
    g.scale(-1, 1);
    // the arm from the left; two fingers the upper jaw, two the lower, the thumb an ear
    const open = f ? 1 : 0;
    flesh(-20, 226, 170, 214, 48);
    flesh(170, 206, 262, 200, 62);
    bone(-20, 208, 138, 200, 12);
    bone(-20, 244, 138, 232, 10);
    wrist([
      [160, 194],
      [162, 218],
      [182, 204],
      [184, 226]
    ]);
    finger(196, 184, [-6 * D, 2 * D, 8 * D, 14 * D], [84, 66, 46, 34], 11);
    finger(200, 200, [0, 6 * D, 10 * D, 14 * D], [84, 72, 50, 34], 11);
    finger(200, 218, [8 * D, (12 + open * 34) * D, (4 + open * 32) * D, (-4 + open * 24) * D], [78, 58, 42, 30], 10);
    finger(192, 234, [16 * D, (18 + open * 36) * D, (4 + open * 34) * D, (-8 + open * 26) * D], [74, 48, 36, 26], 9.5);
    finger(178, 184, [-62 * D, -74 * D, -86 * D], [58, 50, 40], 12);
  } else if (kind === 'duim') {
    flesh(246, 420, 250, 300, 50);
    flesh(238, 270, 280, 250, 64);
    bone(232, 400, 232, 320, 12);
    bone(268, 400, 264, 320, 10);
    wrist([
      [234, 298],
      [258, 300],
      [240, 280],
      [264, 282]
    ]);
    // four fingers folded in, and the thumb straight up
    for (let i = 0; i < 4; i++)
      finger(262 - i * 2, 206 + i * 27, [2 * D, 148 * D, 176 * D], [74 - i * 3, 52 - i * 3, 30], 10);
    for (let i = 0; i < 4; i++) bone(214, 262 - i * 4, 252, 208 + i * 24, 8);
    finger(216, 248, [-112 * D, -88 * D, -84 * D], [62, 64, 48], 13);
  } else {
    // open, all five fingers spread; waving, it tips from side to side
    g.translate(256, 380);
    g.rotate((f ? 13 : -13) * D);
    g.translate(-256, -380);
    flesh(254, 440, 256, 300, 48);
    flesh(232, 262, 282, 262, 62);
    bone(238, 430, 240, 322, 12);
    bone(274, 430, 270, 322, 10);
    wrist([
      [236, 300],
      [258, 304],
      [278, 300],
      [246, 284],
      [268, 284]
    ]);
    finger(232, 276, [-104 * D, -108 * D, -108 * D, -108 * D], [70, 52, 36, 26], 11);
    finger(250, 270, [-92 * D, -92 * D, -92 * D, -92 * D], [74, 58, 40, 28], 11.5);
    finger(268, 272, [-80 * D, -77 * D, -77 * D, -77 * D], [70, 52, 38, 26], 11);
    finger(284, 280, [-66 * D, -61 * D, -60 * D, -60 * D], [62, 42, 30, 22], 10);
    finger(224, 290, [-142 * D, -128 * D, -120 * D], [56, 46, 34], 12);
  }
  g.lineCap = 'round';
  g.strokeStyle = SOFT;
  for (const [x0, y0, x1, y1, r] of soft) {
    g.lineWidth = r * 2;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  // (each bone cut from paper: a dark rim, so that crossing ones read apart)
  for (const [col, d] of [
    ['#1d3352', 3],
    [BONE, 0]
  ])
    for (const [x0, y0, x1, y1, r] of bones) {
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = r * 1.35 + d * 2;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      for (const [x, y] of [
        [x0, y0],
        [x1, y1]
      ]) {
        g.beginPath();
        g.arc(x, y, r + d, 0, Math.PI * 2);
        g.fill();
      }
    }
  g.restore();
  return c;
}
