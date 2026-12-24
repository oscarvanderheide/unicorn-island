import { paperCanvas, rng } from './cut.js';
import { inPoly, edgeDist } from './kit.js';

// Captain Ko's treasure map: an old sheet of parchment, drawn in brown ink with a few washes that have faded. One unit on it
// is one unit on the beach, on both axes, and it is framed on the island: of the way over from the meadow only the last
// planks show. Everything on it really stands there, in its own order of size. The cross lies alone, without a trail: where
// it is, between the red parasol and the castle, is the clue. It is the only strong colour. No letters, also not on the
// compass: a lily points north.
export function beachChart({ sand, lagoon, rock, seal, dune, green, zc, ways, landing, boat, ship, spot, palms }) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    rand = rng(784);
  c.width = 1620;
  c.height = 1020;
  const K = 31,
    X0 = -24.9,
    Y0 = -12.5,
    X1 = X0 + c.width / K,
    Y1 = Y0 + c.height / K;
  g.scale(K, K);
  g.translate(-X0, -Y0);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const INK = '#4a3021',
    SOFT = '#7d5c3d',
    PALE = '#efdcb0';
  const trace = (pts, shut) => {
    g.beginPath();
    for (const p of pts) g.lineTo(p[0], p[1]);
    if (shut) g.closePath();
  };
  const wash = (pts, col, a = 1) => {
    trace(pts, true);
    g.globalAlpha = a;
    g.fillStyle = col;
    g.fill();
    g.globalAlpha = 1;
  };
  /** a pen line: it wavers a little, and is thick and thin as the pen is pressed */
  const pen = (pts, w = 0.11, col = INK, shut = false) => {
    const all = shut ? [...pts, pts[0]] : pts;
    g.strokeStyle = col;
    let px = null,
      py = 0,
      n = rand() * 9;
    for (let i = 1; i < all.length; i++) {
      const [ax, ay] = all[i - 1],
        [bx, by] = all[i],
        steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.45));
      for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
        n += 0.55;
        const x = ax + ((bx - ax) * j) / steps + Math.sin(n * 1.3) * 0.035,
          y = ay + ((by - ay) * j) / steps + Math.cos(n * 1.7) * 0.035;
        if (px !== null) {
          g.lineWidth = w * (0.95 + 0.4 * Math.sin(n * 0.9));
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(x, y);
          g.stroke();
        }
        px = x;
        py = y;
      }
    }
  };
  /** a shape with its own pale ground, so that what is behind it does not show through its lines */
  const drawn = (pts, col = PALE, w = 0.11) => {
    wash(pts, col);
    pen(pts, w, INK, true);
  };
  const oval = (x, y, rx, ry = rx, n = 18) =>
    Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * rx, y + Math.sin((i / n) * 6.2832) * ry]);
  const box = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h]
  ];
  const at = (x, y, draw, scale = 1, angle = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale, scale);
    draw();
    g.restore();
  };
  const blot = (x, y, r, col, a) => {
    const b = g.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, `rgba(${col},${a})`);
    b.addColorStop(0.65, `rgba(${col},${a * 0.7})`);
    b.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = b;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };

  /* ---------- the parchment, and the sea on it ---------- */
  g.fillStyle = '#dcc08c';
  g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  for (let i = 0; i < 70; i++)
    blot(X0 + rand() * 53, Y0 + rand() * 33, 2 + rand() * 6, rand() < 0.5 ? '247,228,184' : '176,132,78', 0.13);
  // (a thin blue wash that has nearly gone, strongest along the shore)
  g.save();
  trace(sand, true);
  for (const [w, a] of [
    [7, 0.09],
    [4.4, 0.13],
    [2.2, 0.16]
  ]) {
    g.lineWidth = w;
    g.strokeStyle = `rgba(92,132,132,${a})`;
    g.stroke();
  }
  g.restore();
  wash(lagoon, '#7fa39a', 0.3);
  const rose = [-19.6, 14.6];
  // the lines a sailor steers by, out from the compass over the whole sheet
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + 0.0001;
    g.globalAlpha = i % 2 ? 0.2 : 0.38;
    pen(
      [
        [rose[0] + Math.cos(a) * 3, rose[1] + Math.sin(a) * 3],
        [rose[0] + Math.cos(a) * 60, rose[1] + Math.sin(a) * 60]
      ],
      0.05,
      SOFT
    );
  }
  g.globalAlpha = 1;
  // the edge of the lagoon: a row of dots, as shallows are drawn
  for (let i = 0; i < lagoon.length; i++) {
    const [ax, ay] = lagoon[i],
      [bx, by] = lagoon[(i + 1) % lagoon.length],
      n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.5));
    for (let j = 0; j < n; j++) {
      const x = ax + ((bx - ax) * j) / n,
        y = ay + ((by - ay) * j) / n;
      if (!inPoly(sand, x, y)) wash(oval(x, y, 0.075, 0.075, 7), INK, 0.75);
    }
  }
  // the shore's shading: short level strokes out into the sea, longer and shorter by turns
  for (let y = Y0 + 0.4, k = 0; y < Y1; y += 0.27, k++) {
    const cross = [];
    for (let i = 0; i < sand.length; i++) {
      const [ax, ay] = sand[i],
        [bx, by] = sand[(i + 1) % sand.length];
      if (ay > y !== by > y) cross.push(ax + ((bx - ax) * (y - ay)) / (by - ay));
    }
    for (const x of cross) {
      const out = inPoly(sand, x + 0.05, y) ? -1 : 1,
        l = (k % 2 ? 0.55 : 1.05) + rand() * 0.35;
      pen(
        [
          [x + out * 0.12, y],
          [x + out * l, y]
        ],
        0.05,
        SOFT
      );
    }
  }
  // little waves, far apart
  for (let i = 0; i < 90; i++) {
    const x = X0 + 1.5 + rand() * 48,
      y = Y0 + 1.5 + rand() * 29;
    if (inPoly(sand, x, y) || edgeDist(sand, x, y) < 1.8 || Math.hypot(x - rose[0], y - rose[1]) < 4.6) continue;
    if (Math.hypot(x - 21.9, y - 7.4) < 3.4) continue;
    pen(
      [
        [x - 0.5, y],
        [x - 0.25, y - 0.17],
        [x, y],
        [x + 0.25, y - 0.17],
        [x + 0.5, y]
      ],
      0.055,
      SOFT
    );
  }

  /* ---------- the island ---------- */
  wash(sand, '#ecd5a0');
  g.save();
  trace(sand, true);
  g.clip();
  for (let i = 0; i < 26; i++) blot(-23 + rand() * 39, -11 + rand() * 21, 1.5 + rand() * 3, '190,142,80', 0.12);
  g.lineWidth = 1.3;
  g.strokeStyle = 'rgba(150,104,56,.22)';
  trace(sand, true);
  g.stroke();
  wash(green, '#8f9a5c', 0.42);
  wash(dune, '#c79d5c', 0.3);
  for (let i = 0; i < 260; i++) wash(oval(-23 + rand() * 39, -11 + rand() * 21, 0.04, 0.04, 5), SOFT, 0.55);
  // the dunes as hills on an old map: a round back, and strokes down its shadow side
  const hill = (x, y, w, h) => {
    const back = [];
    for (let i = -14; i <= 14; i++) back.push([x + (i / 14) * w, y - h * Math.pow(Math.cos((i / 28) * Math.PI), 0.8)]);
    wash(back, '#e6ca92');
    for (let i = 13; i <= 27; i++) {
      const [bx, by] = back[i],
        l = (y - by) * (0.5 + rand() * 0.3);
      pen(
        [
          [bx, by + 0.08],
          [bx + 0.12 + (i - 13) * 0.035, by + l]
        ],
        0.06,
        SOFT
      );
    }
    pen(back, 0.12);
  };
  for (const [x, y, w, h] of [
    [-19.6, -7.2, 2.3, 2.1],
    [-16.4, -5.6, 2.2, 2.2],
    [-19.4, -3.2, 2.9, 2.6],
    [-19.8, 3.6, 2.7, 2.4],
    [-16.4, 5.2, 2.3, 2.1],
    [-18.8, 7.3, 2.6, 2.2]
  ])
    hill(x, y, w, h);
  g.restore();
  pen(sand, 0.17, INK, true);
  for (const r of [rock, seal]) {
    drawn(r, '#b9a98a', 0.13);
    g.save();
    trace(r, true);
    g.clip();
    const xs = r.map(p => p[0]),
      ys = r.map(p => p[1]),
      y1 = Math.max(...ys);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.36)
      pen(
        [
          [x, y1],
          [x + 0.35, y1 - 0.5 - rand() * 0.7]
        ],
        0.055,
        SOFT
      );
    g.restore();
  }
  // the ways of planks: two lines with rungs between
  const planks = (pts, w) => {
    g.lineCap = 'butt';
    for (const [col, k] of [
      [INK, w + 0.2],
      ['#d9b880', w]
    ]) {
      trace(pts);
      g.strokeStyle = col;
      g.lineWidth = k;
      g.stroke();
    }
    g.setLineDash([0.07, 0.36]);
    g.strokeStyle = SOFT;
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'round';
  };
  const [toWater, toBar, long] = ways,
    mid = (landing.x0 + landing.x1) / 2,
    head = (landing.z0 + landing.z1) / 2;
  planks(
    [
      [X0, zc],
      [-12.55, zc]
    ],
    0.7
  );
  planks(toWater, 0.45);
  planks(toBar, 0.45);
  planks([...long, [14, 0], [boat, 0]], 0.45);
  planks(
    [
      [mid, 0],
      [mid, head]
    ],
    0.5
  );
  planks(
    [
      [landing.x0, head],
      [landing.x1, head]
    ],
    0.9
  );
  planks(
    [
      [11.6, 4.9],
      [14.2, 8.7]
    ],
    0.45
  );

  /* ---------- what stands on it ---------- */
  const palm = () => {
    pen(
      [
        [-0.18, 0],
        [0.1, -1.1],
        [0, -2.1]
      ],
      0.2
    );
    for (const [dx, dy] of [
      [-1.25, 0.25],
      [-1.05, -0.55],
      [-0.2, -0.95],
      [0.85, -0.65],
      [1.25, 0.2]
    ]) {
      const tip = [dx, -2.1 + dy + 0.35],
        top = [dx * 0.5, -2.45 + dy * 0.6];
      wash([[0, -2.1], top, tip, [dx * 0.45, -2.0 + dy * 0.45]], '#7d8a55', 0.75);
      pen([[0, -2.1], top, tip], 0.1);
    }
  };
  for (const [x, y] of palms) at(x, y, palm, 0.82);
  const parasol = col => {
    pen(
      [
        [0, 0.35],
        [0, -2.35]
      ],
      0.14
    );
    const rim = [
      [-1.5, -0.95],
      [-1.2, -1.65],
      [-0.6, -2.1],
      [0, -2.22],
      [0.6, -2.1],
      [1.2, -1.65],
      [1.5, -0.95],
      [1, -0.78],
      [0.5, -0.95],
      [0, -0.78],
      [-0.5, -0.95],
      [-1, -0.78]
    ];
    drawn(rim, '#ecd9ae');
    for (const s of [-1, 1])
      wash(
        [
          [0, -2.2],
          [s * 0.5, -0.95],
          [s * 1, -0.78],
          [s * 0.8, -1.75]
        ],
        col,
        0.85
      );
    for (const x of [-0.5, 0.5])
      pen(
        [
          [0, -2.2],
          [x, -0.95]
        ],
        0.07
      );
    pen(rim, 0.11, INK, true);
  };
  at(-12.15, 1.9, () => parasol('#b0604a'), 0.95, 0.13);
  at(5.4, 1.9, () => parasol('#6f8a66'), 0.95, -0.16);
  // the bar: a hut with a striped awning
  at(0, -6.8, () => {
    drawn(box(-1.9, -1.4, 3.8, 2.2), '#d9b880');
    drawn(box(-2.05, -0.3, 4.1, 0.4), '#c9a26a');
    for (let i = 0; i < 6; i++)
      drawn(
        [
          [-1.9 + i * 0.63, -2.45],
          [-1.27 + i * 0.63, -2.45],
          [-1.13 + i * 0.69 - 0.14, -1.35],
          [-1.82 + i * 0.69 - 0.24, -1.35]
        ],
        i % 2 ? '#ecd9ae' : '#bd8060',
        0.08
      );
  });
  // Ko's ship, aground: masts, a patched sail, planks along her side
  at(
    ship[0] - 0.7,
    ship[1],
    () => {
      pen(
        [
          [-0.3, -0.9],
          [-0.25, -5]
        ],
        0.18
      );
      pen(
        [
          [1.5, -0.9],
          [1.55, -3.5]
        ],
        0.14
      );
      drawn(
        [
          [-0.25, -5],
          [1.2, -4.72],
          [0.75, -4.5],
          [1.2, -4.2],
          [-0.25, -4.25]
        ],
        '#8b93a0'
      );
      drawn(
        [
          [-1.9, -3.8],
          [1.1, -3.75],
          [1.35, -2.7],
          [1.2, -1.5],
          [-1.75, -1.6],
          [-1.5, -2.7]
        ],
        '#ecdcb6'
      );
      drawn(box(-0.6, -3, 0.75, 0.7), '#c9b283', 0.07);
      drawn(
        [
          [-3, -1.75],
          [-2.1, -1],
          [1.9, -1],
          [2.3, -1.65],
          [2.95, -1.65],
          [2.3, 0.1],
          [1.6, 0.55],
          [-1.6, 0.55],
          [-2.4, -0.1]
        ],
        '#b98a5a',
        0.14
      );
      for (const y of [-0.5, 0.02])
        pen(
          [
            [-2.35, y],
            [2.3, y]
          ],
          0.06
        );
      for (const x of [-1.3, 0, 1.3]) drawn(oval(x, -0.25, 0.2), '#4a3021', 0.06);
    },
    0.86
  );
  // the lighthouse, with its light going out over the sea
  at(
    11.5,
    -3.6,
    () => {
      for (const s of [-1, 1])
        for (const d of [-0.5, 0, 0.5])
          pen(
            [
              [s * 1.3, -4.1 + d * 0.5],
              [s * 2.7, -4.1 + d * 2.2]
            ],
            0.07,
            SOFT
          );
      drawn(
        [
          [-1.05, 0],
          [-0.62, -3.55],
          [0.62, -3.55],
          [1.05, 0]
        ],
        '#ecdcb6',
        0.13
      );
      for (const k of [0.2, 0.6]) {
        const w = u => 1.05 - 0.43 * u;
        wash(
          [
            [-w(k), -3.55 * k],
            [-w(k + 0.2), -3.55 * (k + 0.2)],
            [w(k + 0.2), -3.55 * (k + 0.2)],
            [w(k), -3.55 * k]
          ],
          '#b56b52',
          0.8
        );
      }
      for (let i = 0; i < 9; i++)
        pen(
          [
            [0.4, -0.3 - i * 0.36],
            [0.92 - i * 0.045, -0.3 - i * 0.36]
          ],
          0.05,
          SOFT
        );
      drawn(box(-0.85, -3.75, 1.7, 0.22), '#c9a26a');
      drawn(box(-0.5, -4.5, 1, 0.75), '#e6c36c');
      drawn(
        [
          [-0.75, -4.5],
          [0, -5.35],
          [0.75, -4.5]
        ],
        '#9c6a52'
      );
      drawn(
        [
          [-0.25, 0],
          [-0.25, -0.6],
          [0, -0.85],
          [0.25, -0.6],
          [0.25, 0]
        ],
        INK
      );
    },
    1.12
  );
  // the boat at the jetty's end
  at(
    boat + 1.7,
    0,
    () => {
      const hull = [
        [-1.35, -0.5],
        [0.9, -0.5],
        [1.6, 0],
        [0.9, 0.5],
        [-1.35, 0.5]
      ];
      drawn(hull, '#c9a26a', 0.13);
      for (const x of [-0.7, 0.2])
        pen(
          [
            [x, -0.45],
            [x, 0.45]
          ],
          0.12
        );
    },
    0.85
  );
  // the sandcastle
  at(
    -3.4,
    3.2,
    () => {
      const tower = (x, y, w) => {
        drawn(
          [
            [x - w, 0.9],
            [x - w, y],
            [x - w * 0.45, y],
            [x - w * 0.45, y + 0.28],
            [x + w * 0.45, y + 0.28],
            [x + w * 0.45, y],
            [x + w, y],
            [x + w, 0.9]
          ],
          '#d6ab67',
          0.15
        );
      };
      tower(0, -1.7, 0.72);
      tower(-1.25, -0.9, 0.62);
      tower(1.25, -0.9, 0.62);
      drawn(
        [
          [-0.35, 0.9],
          [-0.35, 0.25],
          [0, -0.1],
          [0.35, 0.25],
          [0.35, 0.9]
        ],
        INK
      );
      pen(
        [
          [0, -1.45],
          [0, -2.9]
        ],
        0.13
      );
      drawn(
        [
          [0, -2.9],
          [1.1, -2.55],
          [0, -2.2]
        ],
        '#b0604a'
      );
    },
    0.72
  );
  // a whale far out, blowing
  at(21.9, 7.4, () => {
    drawn(
      [
        [-2.1, 0.55],
        [-2.15, -0.25],
        [-1.5, -0.85],
        [-0.5, -0.95],
        [0.5, -0.55],
        [1.3, -0.1],
        [1.75, -0.7],
        [1.45, -1.35],
        [2.05, -1.15],
        [2.55, -1.45],
        [2.3, -0.65],
        [1.9, 0.55]
      ],
      '#a9a68c',
      0.13
    );
    wash(oval(-1.45, -0.15, 0.1), INK);
    pen(
      [
        [-2.1, 0.2],
        [-1.6, 0.32],
        [-1.2, 0.15]
      ],
      0.08
    );
    for (const s of [-1, 1])
      pen(
        [
          [-1, -1],
          [-1 + s * 0.1, -1.7],
          [-1 + s * 0.5, -1.95],
          [-1 + s * 0.75, -1.6]
        ],
        0.09
      );
    for (const x of [-2.4, -1.2, 0, 1.2])
      pen(
        [
          [x, 0.62],
          [x + 0.6, 0.45],
          [x + 1.2, 0.62]
        ],
        0.09
      );
  });
  // the compass: eight points, each half dark, and a lily to the north
  at(...rose, () => {
    pen(oval(0, 0, 2.5, 2.5, 40), 0.1, INK, true);
    pen(oval(0, 0, 2.25, 2.25, 40), 0.05, SOFT, true);
    for (const [turn, long2, wide, dark] of [
      [Math.PI / 4, 2.2, 0.5, SOFT],
      [0, 3.1, 0.62, INK]
    ])
      for (let i = 0; i < 4; i++)
        at(
          0,
          0,
          () => {
            drawn(
              [
                [0, 0],
                [-wide, -wide],
                [0, -long2]
              ],
              PALE,
              0.07
            );
            drawn(
              [
                [0, 0],
                [wide, -wide],
                [0, -long2]
              ],
              dark,
              0.07
            );
          },
          1,
          turn + (i * Math.PI) / 2
        );
    at(0, -3.15, () => {
      drawn(
        [
          [0, 0],
          [-0.24, -0.5],
          [0, -1.15],
          [0.24, -0.5]
        ],
        INK,
        0.06
      );
      for (const s of [-1, 1])
        pen(
          [
            [0, -0.05],
            [s * 0.35, -0.35],
            [s * 0.5, -0.75],
            [s * 0.75, -0.55]
          ],
          0.13
        );
    });
  });

  /* ---------- the cross ---------- */
  at(...spot, () => {
    // (two strokes of a broad brush, full where they start and dry where they end)
    const stroke = (ax, ay, bx, by) => {
      const L = Math.hypot(bx - ax, by - ay),
        nx = -(by - ay) / L,
        ny = (bx - ax) / L,
        up = [],
        down = [];
      for (let i = 0; i <= 16; i++) {
        const k = i / 16,
          w = 0.33 * (1 - 0.5 * k) * Math.min(1, k * 8 + 0.45) + (rand() - 0.5) * 0.06,
          x = ax + (bx - ax) * k + Math.sin(k * 3) * 0.07,
          y = ay + (by - ay) * k;
        up.push([x + nx * w, y + ny * w]);
        down.unshift([x - nx * w, y - ny * w]);
      }
      wash([...up, ...down], '#a8241b');
    };
    stroke(-1.12, -1, 1.15, 1.02);
    stroke(1.1, -1.05, -1.1, 1.05);
  });

  /* ---------- a frame, and what the years did to it ---------- */
  pen(box(X0 + 1.1, Y0 + 1.1, X1 - X0 - 2.2, Y1 - Y0 - 2.2), 0.12, SOFT, true);
  pen(box(X0 + 1.45, Y0 + 1.45, X1 - X0 - 2.9, Y1 - Y0 - 2.9), 0.05, SOFT, true);
  g.resetTransform();
  const W = c.width,
    H = c.height;
  // folded in eight and carried in a pocket: each crease a worn pale line with its shadow, the fields not quite equally light
  const folds = [W * 0.252, W * 0.497, W * 0.748];
  [0, ...folds].forEach((x, i) => {
    const to = folds[i] ?? W;
    for (const row of [0, 1]) {
      g.fillStyle = (i + row) % 2 ? 'rgba(80,48,20,.075)' : 'rgba(255,240,205,.06)';
      g.fillRect(x, (row * H) / 2, to - x, H / 2);
    }
  });
  const crease = (x, y, w, h) => {
    const across = w < h,
      f = g.createLinearGradient(
        x - (across ? 16 : 0),
        y - (across ? 0 : 16),
        x + (across ? 16 : 0),
        y + (across ? 0 : 16)
      );
    f.addColorStop(0, 'rgba(84,50,22,0)');
    f.addColorStop(0.46, 'rgba(84,50,22,.3)');
    f.addColorStop(0.5, 'rgba(255,244,214,.6)');
    f.addColorStop(0.56, 'rgba(255,244,214,.18)');
    f.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = f;
    if (across) g.fillRect(x - 16, 0, 32, H);
    else g.fillRect(0, y - 16, W, 32);
  };
  for (const x of folds) crease(x, 0, 1, H);
  crease(0, H * 0.505, W, 1);
  // water stains, with a darker rim
  for (const [x, y, r] of [
    [1330, 850, 120],
    [250, 130, 90]
  ]) {
    const b = g.createRadialGradient(x, y, r * 0.2, x, y, r);
    b.addColorStop(0, 'rgba(120,76,34,.1)');
    b.addColorStop(0.88, 'rgba(120,76,34,.13)');
    b.addColorStop(0.95, 'rgba(100,60,26,.32)');
    b.addColorStop(1, 'rgba(100,60,26,0)');
    g.fillStyle = b;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.85;
  g.fillStyle = g.createPattern(paperCanvas(512, 321, 1350, 3), 'repeat');
  g.fillRect(0, 0, W, H);
  // its edge: ragged, a few bites and one tear, brown and dark towards the outside
  const edge = [],
    side = (ax, ay, bx, by, nx, ny) => {
      const n = Math.round(Math.hypot(bx - ax, by - ay) / 9);
      for (let i = 0; i < n; i++) {
        const k = i / n,
          p = k * 21 + ax * 0.01 + by * 0.02;
        let d = 13 + Math.sin(p) * 6 + Math.sin(p * 2.7 + 1) * 4 + rand() * 5;
        for (const [at0, wide, deep] of [
          [0.31, 0.014, 34],
          [0.72, 0.03, 20]
        ])
          d += Math.max(0, 1 - Math.abs(k - at0) / wide) * deep;
        edge.push([ax + (bx - ax) * k + nx * d, ay + (by - ay) * k + ny * d]);
      }
    };
  side(16, 0, W - 16, 0, 0, 1);
  side(W, 16, W, H - 16, -1, 0);
  side(W - 16, H, 16, H, 0, -1);
  side(0, H - 16, 0, 16, 1, 0);
  g.globalAlpha = 1;
  for (const [w, a] of [
    [150, 0.07],
    [96, 0.09],
    [56, 0.12],
    [28, 0.2],
    [11, 0.4]
  ]) {
    trace(edge, true);
    g.lineWidth = w;
    g.strokeStyle = `rgba(104,62,26,${a})`;
    g.stroke();
  }
  g.globalCompositeOperation = 'destination-in';
  trace(edge, true);
  g.fillStyle = '#000';
  g.fill();
  return c;
}
