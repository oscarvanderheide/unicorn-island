// The candy island's and the castle's things cut from paper, for cardfield.js and standCard (Oscar, 2026-12-01: "i usually
// prefer the paper style ... make everything but the world itself paper style", then "just do it all"). Drawn as the
// figures are (STYLE.md): few clean pieces on a white backing card. Each drawing stands on the bottom of its canvas with a
// margin of about 10 units, and draws the same every time (no randomness inside).
import { E, C, P, piece, ink, line } from './cut.js';

const TAU = Math.PI * 2;

/** a soft cloud resting on the ground: four or five round lumps of cream paper, a little shade under the bottom ones */
export const CLOUD = {
  w: 220,
  h: 120,
  size: 0.95,
  n: 2,
  border: 4,
  draw(g, v) {
    const L = v
      ? [
          [70, 78, 46, 36],
          [150, 80, 50, 38],
          [110, 56, 52, 44],
          [176, 92, 32, 22],
          [40, 94, 30, 20]
        ]
      : [
          [62, 82, 44, 32],
          [158, 80, 48, 36],
          [108, 60, 56, 46],
          [38, 96, 28, 18],
          [186, 96, 26, 18]
        ];
    piece(g, '#e9e1d6', E(110, 98, 92, 14), 0.4);
    for (const [x, y, rx, ry] of L) piece(g, '#fbf7ee', E(x, y, rx, ry), 0.7);
    ink(g, 'rgba(255,255,255,.55)', E(96, 40, 22, 9, -0.2));
    ink(g, 'rgba(255,255,255,.4)', E(150, 58, 14, 6, -0.2));
  }
};

/** a puff of cloud the rainbow's foot stands in, or one she hops up by: the same lumps, smaller */
export const PUFF = {
  w: 150,
  h: 90,
  size: 0.55,
  n: 1,
  border: 4,
  draw(g) {
    piece(g, '#e9e1d6', E(75, 72, 62, 10), 0.4);
    for (const [x, y, rx, ry] of [
      [48, 58, 34, 24],
      [104, 58, 36, 26],
      [76, 42, 40, 30]
    ])
      piece(g, '#fbf7ee', E(x, y, rx, ry), 0.7);
    ink(g, 'rgba(255,255,255,.55)', E(66, 26, 16, 6, -0.2));
  }
};

const SWIRL = [
  ['#f4a6c4', '#fbf5ea'],
  ['#bba6ea', '#fbf5ea'],
  ['#9ed9cf', '#fbf5ea'],
  ['#f2d86b', '#e98f8f']
];
/** a swirl lollipop on a pale stick: a round sweet with a stripe winding in from its edge, a shine on top */
export function swirlDisc(g, cx, cy, r, [a, b]) {
  piece(g, a, E(cx, cy, r, r), 0.9);
  if (g.colour) {
    g.save();
    g.beginPath();
    g.arc(cx, cy, r - 1, 0, TAU);
    g.clip();
    g.strokeStyle = b;
    g.lineWidth = r * 0.17;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * TAU * 2.6,
        rr = r * 0.06 + (i / 120) * r * 0.9;
      g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr);
    }
    g.stroke();
    g.restore();
  }
  ink(g, 'rgba(255,255,255,.45)', E(cx - r * 0.42, cy - r * 0.45, r * 0.22, r * 0.12, -0.6));
}
export const LOLLY = {
  w: 110,
  h: 230,
  size: 2.15,
  n: 4,
  border: 4,
  draw(g, v) {
    piece(g, '#fbf5ea', C(55, 220, 55, 90, 4.5, 4), 0.5);
    swirlDisc(g, 55, 55, 44, SWIRL[v % 4]);
  }
};

/** a candy cane: a cream stick with a hook at the top and red stripes winding round it */
export const CANE = {
  w: 110,
  h: 220,
  size: 1.9,
  n: 1,
  border: 4,
  draw(g) {
    const shape = q => {
      q.moveTo(30, 210);
      q.lineTo(30, 62);
      q.arc(56, 62, 26, Math.PI, 0);
      q.lineTo(82, 84);
      q.arc(91, 84, 9, Math.PI, 0, true);
      q.lineTo(100, 62);
      q.arc(56, 62, 44, 0, Math.PI, true);
      q.lineTo(12, 210);
      q.arc(21, 210, 9, Math.PI, 0, true);
      q.closePath();
    };
    piece(g, '#fbf5ea', shape, 0.8);
    if (g.colour) {
      g.save();
      g.beginPath();
      shape(g);
      g.clip();
      g.fillStyle = '#e9636f';
      for (let y = -40; y < 240; y += 26) g.fill(new Path2D(`M0 ${y} L110 ${y - 34} L110 ${y - 22} L0 ${y + 12} Z`));
      g.restore();
    }
    line(g, 'rgba(255,255,255,.5)', 3, [
      [16, 196],
      [16, 70]
    ]);
  }
};

/** the maypole's pompom: a round lump of pink wool, a lighter tuft on it */
export const POMPOM_TOP = {
  w: 80,
  h: 80,
  border: 4,
  draw(g) {
    const pts = [...Array(18)].map((_, i) => {
      const a = (i / 18) * TAU,
        r = i % 2 ? 26 : 31;
      return [40 + Math.cos(a) * r, 40 + Math.sin(a) * r];
    });
    piece(g, '#f4a6c4', P(pts), 0.8);
    piece(g, '#f8c6da', E(34, 33, 14, 11), 0.4);
    ink(g, 'rgba(255,255,255,.4)', E(30, 28, 6, 3.5, -0.5));
  }
};

/* ---------------- the castle ---------------- */
const BUDS = ['#e98f8f', '#d9706c', '#f4a6c4', '#f8dde4'];
/** a rose on the clipped hedges round the castle's front: a round head of petals, two little leaves */
export const BUD = {
  w: 60,
  h: 52,
  size: 0.17,
  n: 4,
  border: 3,
  draw(g, v) {
    const c = BUDS[v % 4];
    piece(g, '#4f7656', E(18, 34, 12, 6, 0.4), 0.4);
    piece(g, '#4f7656', E(42, 34, 12, 6, -0.4), 0.4);
    piece(g, c, E(30, 24, 15, 13), 0.8);
    piece(g, 'rgba(255,255,255,.28)', E(30, 21, 8, 6), 0.3);
    line(g, 'rgba(120,40,50,.35)', 1.6, [
      [26, 20],
      [30, 17],
      [34, 21],
      [30, 25],
      [27, 22]
    ]);
  }
};
