import { paperCanvas, rng } from './cut.js';

// One coordinate unit on the chart is one world unit on the beach, on both axes.
// The paper is framed on the island: of the long way over from the meadow only the last planks show, in the west
// (Oscar, 2026-12-21: "too much focus on the bridge to get to the island. proportions feel off"), and things keep their
// order of size from the beach: the lighthouse and the ship big, the castle and the ice-cream cart small.
export function beachChart({ sand, lagoon, rock, seal, dune, green, zc, pier, boat, ship, spot, palms }) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    rand = rng(784);
  c.width = 1620;
  c.height = 1020;
  g.scale(34, 34);
  g.translate(25.7, 12.2);
  const ink = '#393332',
    cream = '#fff9e9',
    sea = '#96cbe1',
    jade = '#348467',
    lime = '#a6bf69',
    coral = '#e86548',
    gold = '#ffd029',
    wood = '#b66b43',
    navy = '#315677';
  const shape = (pts, fill, stroke, w = 0.12) => {
    g.beginPath();
    for (const p of pts) g.lineTo(...p);
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.lineWidth = w;
      g.strokeStyle = stroke;
      g.stroke();
    }
  };
  const line = (pts, col = ink, w = 0.12) => shape(pts, null, col, w);
  function oval(x, y, r, h, col, stroke, w = 0.12) {
    g.beginPath();
    g.ellipse(x, y, r, h, 0, 0, 7);
    g.fillStyle = col;
    g.fill();
    if (stroke) {
      g.lineWidth = w;
      g.strokeStyle = stroke;
      g.stroke();
    }
  }
  const rect = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  function at(x, y, draw, scale = 1, angle = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale, scale);
    draw();
    g.restore();
  }
  g.lineCap = 'round';
  g.lineJoin = 'round';
  rect(-26, -13, 49, 32, '#f8ebcd');
  // A cut-paper sea, leaving a torn cream margin.
  const rim = [];
  for (const [a, b, u, v] of [
    [-25, -11.5, 21.2, -11.5],
    [21.2, -11.5, 21.2, 17.1],
    [21.2, 17.1, -25, 17.1],
    [-25, 17.1, -25, -11.5]
  ]) {
    for (let j = 0; j < 180; j++)
      rim.push([a + ((u - a) * j) / 180 + rand() * 0.16, b + ((v - b) * j) / 180 + rand() * 0.16]);
  }
  shape(rim, sea);
  g.save();
  g.clip();
  shape(lagoon, '#67c7c1', cream, 0.16);
  for (let i = 0; i < 100; i++) {
    const x = rand() * 46 - 25,
      y = rand() * 28 - 11;
    if (i % 3 === 0)
      line(
        [
          [x, y],
          [x + 0.32, y - 0.25],
          [x + 0.64, y],
          [x + 0.96, y - 0.25],
          [x + 1.28, y]
        ],
        '#579ab8',
        0.09
      );
    else
      line(
        [
          [x, y],
          [x + 0.33 + rand() * 0.75, y]
        ],
        '#d2eef1',
        0.1
      );
  }
  for (let i = 0; i < lagoon.length; i += 6) {
    const [x, y] = lagoon[i];
    if (y > 9.6) oval(x, y, 0.19, 0.19, i % 12 ? coral : cream);
  }
  shape(sand, '#f9df9e', cream, 0.62);
  shape(sand, '#fbe6b2', '#ce9e63', 0.09);
  g.save();
  g.clip();
  for (let i = 0; i < 490; i++) oval(-23 + rand() * 39, -11 + rand() * 21, 0.06, 0.045, '#b9854544');
  // The green dune under the kite, and the long smooth one that fills the west: rounded rises one before the other from
  // the north shore to the south, lower where the planks cross.
  shape(green, lime);
  shape(dune, '#edc983');
  const rise = (x, y, w, h) => {
    const top = u => y - h * Math.pow(Math.cos((u * Math.PI) / 2), 0.75),
      hill = (from, base) => {
        const pts = [];
        for (let i = from; i <= 24; i++) pts.push([x + (i / 24) * w, top(i / 24)]);
        // (the foot is round as well, so no rise stands on a straight line)
        for (let i = 24; i >= from; i--) pts.push([x + (i / 24) * w, y + base * Math.cos(((i / 24) * Math.PI) / 2)]);
        return pts;
      };
    shape(hill(-24, 0.55), '#f8dc98');
    shape(hill(7, 0.55), '#ecc47c');
    line(hill(-24, 0.55).slice(0, 49), '#c9974f', 0.1);
    for (const u of [-0.62, -0.3, 0.04, 0.36, 0.66]) {
      const a = x + u * w,
        b = top(u) + h * (0.3 + rand() * 0.4);
      for (const d of [-0.34, 0, 0.34])
        line(
          [
            [a, b],
            [a + d, b - 0.72 + Math.abs(d) * 0.6]
          ],
          '#6d9a50',
          0.14
        );
    }
  };
  for (const [x, y, w, h] of [
    [-18.1, -6.2, 3.5, 3.4],
    [-18.4, -3.1, 4.2, 3.2],
    [-18.6, 3.2, 4.2, 3.4],
    [-18.1, 6.9, 3.7, 3.4]
  ])
    rise(x, y, w, h);
  g.restore();
  shape(rock, '#a59d91');
  shape(seal, '#858893');
  function boards(pts, w) {
    line(pts, '#936143', w + 0.16);
    line(pts, '#dfac77', w);
    g.save();
    g.lineCap = 'butt';
    g.setLineDash([0.1, 0.51]);
    line(pts, '#a86940', w * 0.96);
    g.restore();
  }
  boards(
    [
      [-26, zc],
      [-12.55, zc]
    ],
    1.1
  );
  boards(
    [
      [-12.55, zc],
      [-6.3, -1.95],
      [0.3, -2],
      [7.4, -1.3],
      [14, 0],
      [boat, 0]
    ],
    0.67
  );
  boards(
    [
      [0.3, -2],
      [0.1, 1.6],
      [-1, pier]
    ],
    0.8
  );
  boards(
    [
      [-2.5, pier],
      [0.5, pier]
    ],
    1.25
  );
  function palm() {
    line(
      [
        [-0.22, 0],
        [0.09, -1.55],
        [0, -2.36]
      ],
      wood,
      0.32
    );
    for (let i = 0; i < 5; i++)
      at(
        0,
        -2.3,
        () =>
          shape(
            [
              [0, 0],
              [-0.64, -0.25],
              [-1.42, 0.19],
              [-0.95, -0.62],
              [-0.33, -0.66]
            ],
            i % 2 ? jade : '#539d62'
          ),
        1,
        i * 1.257
      );
  }
  for (const [x, y] of palms) at(x, y, palm, 0.95);
  function shade(color) {
    line(
      [
        [0, 0.3],
        [0, -1.55]
      ],
      ink,
      0.17
    );
    for (let i = 0; i < 5; i++) {
      const a = -2 + i * 0.8;
      shape(
        [
          [0, -2.18],
          [a, -1],
          [a + 0.4, -0.78],
          [a + 0.8, -1]
        ],
        i % 2 ? cream : color
      );
    }
    oval(0, -2.2, 0.15, 0.15, ink);
  }
  at(-12.15, 1.9, () => shade(coral), 0.98, 0.13);
  at(7.4, 1.2, () => shade(jade), 0.98, -0.16);
  // Striped beach bar, ice-cream cart and kite.
  at(0, -6.8, () => {
    rect(-2, -0.18, 4, 1.36, wood);
    rect(-1.78, -0.2, 3.56, 1.15, '#edb573');
    for (const a of [-1.9, 1.9]) rect(a, -2.1, 0.17, 2, ink);
    for (let i = 0; i < 9; i++) {
      const x = i * 0.54 - 2.43,
        col = i % 2 ? cream : coral;
      rect(x, -2.46, 0.55, 1.1, col);
      oval(x + 0.27, -1.36, 0.27, 0.25, col);
    }
  });
  at(
    2.45,
    0.5,
    () => {
      for (const a of [-0.65, 0.65]) oval(a, 0.48, 0.32, 0.32, ink);
      rect(-1, -0.55, 2, 1, '#e68c90');
      shape(
        [
          [-0.55, -1.49],
          [0.55, -1.49],
          [0, -0.55]
        ],
        wood
      );
      oval(0, -1.56, 0.56, 0.52, '#f49b9b', cream, 0.18);
    },
    0.8
  );
  at(
    -9.45,
    -6.5,
    () => {
      line(
        [
          [0, 0],
          [-0.3, 1],
          [0.3, 1.6],
          [0, 2.38]
        ],
        ink,
        0.1
      );
      shape(
        [
          [-1, -1],
          [0, -2],
          [1, -1],
          [0, 0.58]
        ],
        coral
      );
      shape(
        [
          [-1, -1],
          [0, -2],
          [0, 0.58]
        ],
        gold
      );
      shape(
        [
          [-0.48, 1],
          [0.48, 1.45],
          [0.48, 0.78],
          [-0.48, 1.45]
        ],
        navy
      );
    },
    1,
    -0.35
  );
  // The captain's patched sail and fish pennant.
  at(...ship, () => {
    rect(-0.42, -4.75, 0.22, 4.5, ink);
    rect(-0.28, -4.65, 1.9, 0.97, navy);
    oval(0.55, -4.16, 0.38, 0.22, gold);
    shape(
      [
        [0.8, -4.16],
        [1.25, -4.46],
        [1.25, -3.86]
      ],
      gold
    );
    shape(
      [
        [-1.86, -3.53],
        [1.62, -3.53],
        [2, -1.13],
        [-1.58, -1.31]
      ],
      cream,
      ink,
      0.1
    );
    rect(-0.25, -2.8, 0.74, 0.72, '#78b6ac');
    shape(
      [
        [-2.8, -0.98],
        [2.65, -0.98],
        [1.78, 0.52],
        [-1.65, 0.52]
      ],
      wood,
      ink,
      0.15
    );
    for (const a of [-1.3, 0, 1.3]) oval(a, -0.32, 0.22, 0.22, cream);
  });
  at(
    11.5,
    -3.6,
    () => {
      for (let i = 0; i < 5; i++) {
        const a = 0.97 - i * 0.09;
        rect(-a, -0.7 * (i + 1), 2 * a, 0.73, i % 2 ? cream : coral);
      }
      rect(-0.77, -4.48, 1.54, 1.05, ink);
      rect(-0.47, -4.28, 0.94, 0.68, gold);
      shape(
        [
          [-1.15, -4.47],
          [0, -5.56],
          [1.15, -4.47]
        ],
        coral
      );
      rect(-0.27, -0.88, 0.54, 0.88, ink);
    },
    1.12
  );
  at(
    boat + 1.7,
    0,
    () => {
      oval(0, 0, 1.2, 2.25, cream, navy, 0.19);
      oval(0, 0, 0.8, 1.85, '#82b5d7');
      rect(-0.85, -0.22, 1.7, 0.45, wood);
    },
    0.6,
    Math.PI / 2
  );
  at(
    -3.4,
    3.2,
    () => {
      line([
        [0, -1],
        [0, -2.84]
      ]);
      shape(
        [
          [0, -2.84],
          [1.34, -2.47],
          [0, -2.12]
        ],
        coral
      );
      for (const a of [-1.2, 1.2, 0]) {
        const y = a ? -0.91 : -1.55;
        rect(a - 0.64, y, 1.28, 1 - y, '#cf8744');
        for (const b of [-0.45, 0, 0.45]) rect(a + b - 0.18, y - 0.38, 0.36, 0.4, '#cf8744');
        rect(a - 0.56, y + 0.06, 1.12, 0.24, '#edb363');
      }
      oval(0, 0.41, 0.42, 0.49, ink);
      rect(-0.42, 0.45, 0.84, 0.56, ink);
    },
    0.62
  );
  // Golden trail and dashed stitching, ending just above the shells.
  const [sx, sy] = spot;
  g.beginPath();
  g.moveTo(ship[0] - 1.5, ship[1] + 0.6);
  g.bezierCurveTo(3, -3, -0.4, -3.2, -2, -1.14);
  g.bezierCurveTo(-3.48, 0.35, -8, -1.55, sx, sy - 2.72);
  for (const [col, w] of [
    ['#fff4cf', 1.23],
    ['#ffbf05', 0.9],
    [cream, 0.14]
  ]) {
    if (w < 0.2) g.setLineDash([0.28, 0.57]);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  }
  g.setLineDash([]);
  at(sx, sy, () => {
    for (let i = -2; i <= 2; i++)
      at(
        i * 0.83,
        -1.94 + i * i * 0.135,
        () => {
          const col = i % 2 ? cream : '#f89282';
          oval(0, 0, 0.4, 0.46, col, wood, 0.1);
          for (const a of [-0.18, 0.18])
            line(
              [
                [0, 0.32],
                [a, -0.22]
              ],
              wood,
              0.07
            );
        },
        1,
        i * 0.33
      );
    for (const d of [-1, 1])
      line(
        [
          [-1.08, -d * 0.92],
          [1.08, d * 0.92]
        ],
        '#df3729',
        0.61
      );
  });
  boards(
    [
      [11.6, 5.9],
      [14.2, 9.8]
    ],
    0.75
  );
  // Duck in the lagoon and striped ball on the pier.
  at(5, 14.6, () => {
    oval(0, 0, 1.18, 0.68, gold);
    oval(0.52, -0.72, 0.69, 0.69, gold);
    oval(0.66, -0.83, 0.12, 0.12, ink);
    oval(1.24, -0.56, 0.39, 0.18, coral);
  });
  oval(-1, 15, 0.72, 0.72, cream);
  shape(
    [
      [-1, 15],
      [-1.64, 14.69],
      [-1.39, 14.4],
      [-1, 15],
      [-0.36, 15.31],
      [-0.61, 15.6]
    ],
    coral
  );
  // Ink compass in the open sea, south-west of the pier.
  at(
    -15.5,
    13.2,
    () => {
      oval(0, 0, 3.18, 3.18, '#f7eaca', ink, 0.14);
      oval(0, 0, 2.74, 2.74, cream, ink, 0.09);
      for (let i = 0; i < 8; i++) {
        g.rotate(Math.PI / 4);
        const r = i % 2 ? 3.92 : 3.06;
        shape(
          [
            [-0.65, 0],
            [0, -r],
            [0.65, 0]
          ],
          cream,
          ink,
          0.12
        );
        shape(
          [
            [0, 0],
            [0, -r],
            [0.65, 0]
          ],
          ink
        );
      }
      oval(0, 0, 1.04, 1.04, '#f59358', ink, 0.16);
    },
    0.68
  );
  g.restore();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.72;
  g.fillStyle = g.createPattern(paperCanvas(512, 321, 1350, 2.4), 'repeat');
  g.resetTransform();
  g.fillRect(0, 0, c.width, c.height);
  return c;
}
