// Rough pictures of a better roller coaster (docs/islands/regenboog-garden.md), drawn with the game's own figures on a plain page:
// ?boat the wrapped boat and its place, ?ride the way it goes and its four big moments, ?fire the paper fireworks, ?star how the star gets there.
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { drawKid } from '../../game/kids.js';
import { FOLK } from '../../game/fair-folk.js';
import { drawLostStar } from '../../game/loststar.js';
import { UNICORN_STARS } from '../../game/constellation.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  W = 740,
  H = 416,
  TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  PLUM = '#4a3550',
  PURPLE = '#8d5cc4',
  HUES = ['#f0608f', '#ffc53d', '#3fc4a0', '#58a6f2', '#f2705a', '#a577ea'];
let U = 88;
const card = (w, h, draw, s = 2) => cutout(w, h, draw, grain, s, 4),
  sized = (im, size, w, h) => ({ im, size, wide: (size * w) / h });
const kid = (who, how) =>
    sized(
      card(FIGS[who].w, FIGS[who].h, q => drawKid(q, who, how)),
      FIGS[who].size,
      FIGS[who].w,
      FIGS[who].h
    ),
  beast = (sp, f = 0, size = sp.size, draw = sp.draw) =>
    sized(
      card(sp.w, sp.h, q => draw(q, f)),
      size,
      sp.w,
      sp.h
    );
/** a figure with its feet at (x, y), in the measure U */
const put = (o, x, y, { face = 1, turn = 0, k = 1, shade = false } = {}) => {
  if (shade) {
    g.fillStyle = 'rgba(40,30,60,.22)';
    g.beginPath();
    g.ellipse(x, y, o.wide * U * k * 0.36, o.size * U * k * 0.07, 0, 0, 7);
    g.fill();
  }
  g.save();
  g.translate(x, y - (o.size * U * k) / 2);
  g.rotate(turn);
  g.scale(face * k, k);
  g.shadowColor = 'rgba(30,20,50,.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 3;
  g.drawImage(o.im, (-o.wide * U) / 2, (-o.size * U) / 2, o.wide * U, o.size * U);
  g.restore();
};
const path = (pts, shut = true) => {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (shut) p.closePath();
    return p;
  },
  /** a line through the points, rounded */
  soft = (pts, shut = true) => {
    const p = new Path2D(),
      n = pts.length,
      mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (shut) {
      p.moveTo(...mid(pts[n - 1], pts[0]));
      for (let i = 0; i < n; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
      p.closePath();
    } else {
      p.moveTo(...pts[0]);
      for (let i = 1; i < n - 1; i++)
        p.quadraticCurveTo(...pts[i], ...(i === n - 2 ? pts[n - 1] : mid(pts[i], pts[i + 1])));
    }
    return p;
  },
  /** a piece of cut card: shadow, pale cut edge, colour */
  cut = (p, col, { edge = 5, lift = 4, rim = CREAM } = {}) => {
    g.save();
    g.lineJoin = 'round';
    g.shadowColor = 'rgba(30,20,50,.4)';
    g.shadowBlur = lift * 1.6;
    g.shadowOffsetY = lift;
    g.fillStyle = rim;
    g.strokeStyle = rim;
    g.lineWidth = edge;
    g.stroke(p);
    g.fill(p);
    g.restore();
    g.fillStyle = col;
    g.fill(p);
  },
  starPts = (x, y, r, n = 5, inner = 0.5, a0 = -Math.PI / 2) =>
    Array.from({ length: n * 2 }, (_, i) => {
      const a = a0 + (i * Math.PI) / n,
        q = i % 2 ? r * inner : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }),
  heartPts = (x, y, r) =>
    Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * TAU;
      return [
        x + (16 * Math.sin(a) ** 3 * r) / 17,
        y - ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r) / 17
      ];
    }),
  glow = (x, y, r, col = '255,232,160', k = 0.55) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${col},${k})`);
    q.addColorStop(0.5, `rgba(${col},${k * 0.35})`);
    q.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- the world ---------- */
const sky = (a = '#262f78', b = '#4a55ad') => {
    const q = g.createLinearGradient(0, 0, 0, H);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(-900, -900, 3000, 3000);
  },
  tiny = (n, seed, y1) => {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(255,246,214,${0.35 + r() * 0.5})`;
      g.fill(path(starPts(r() * W, r() * y1, 2 + r() * 2.5)));
    }
  },
  /** strips of paper sea from y0 down, each before the last */
  sea = (y0, step = 34, seed = 1, y1 = H + 40, x0 = -60, x1 = W + 60) => {
    for (let y = y0, n = 0; y < y1; y += step * (1 + n * 0.12), n++) {
      const pts = [[x0, y1 + 60]];
      for (let x = x0; x <= x1; x += 12) pts.push([x, y + Math.sin(x / (30 + n * 4) + n * 2.1 + seed) * (4 + n)]);
      pts.push([x1, y1 + 60]);
      cut(path(pts), ['#3f7f9b', '#4a8ea6', '#5a9db2', '#69abbd'][Math.min(3, n)], { edge: 3, lift: 3 });
    }
  },
  /** boards seen a little from above, between two lines of the picture */
  boards = (quad, n, along = false) => {
    cut(path(quad), '#d79c5f', { edge: 5, lift: 6 });
    const [a, b, d, e] = quad,
      at = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    g.strokeStyle = 'rgba(255,240,215,.8)';
    g.lineWidth = 2;
    for (let i = 1; i < n; i++) {
      const [p, q] = along ? [at(a, b, i / n), at(e, d, i / n)] : [at(a, e, i / n), at(b, d, i / n)];
      g.beginPath();
      g.moveTo(...p);
      g.lineTo(...q);
      g.stroke();
    }
  },
  /** the rails along the points, on their purple trestles down to `foot` (a height, or null: none) */
  rails = (pts, foot = null, wide = 1, every = 46) => {
    const many = [];
    pts.slice(1).forEach((q, i) => {
      const p = pts[i],
        n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6));
      for (let k = 0; k < n; k++) many.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
    });
    many.push(pts[pts.length - 1]);
    if (foot !== null) {
      let last = null;
      g.lineCap = 'round';
      many.forEach(([x, y]) => {
        if (last && Math.abs(x - last[0]) < every) return;
        const bottom = typeof foot === 'function' ? foot(x) : foot;
        if (y > bottom - 14) return;
        g.strokeStyle = '#7d5a9e';
        g.lineWidth = 6 * wide;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, bottom);
        if (last) {
          g.moveTo(last[0], last[1]);
          g.lineTo(x, Math.min(bottom, y + 90));
        }
        g.stroke();
        last = [x, y];
      });
    }
    g.lineCap = 'butt';
    g.lineJoin = 'round';
    const l = path(many, false);
    for (const [w, col] of [
      [19, 'rgba(30,20,50,.25)'],
      [17, CREAM],
      [12, '#cf3f57'],
      [4, '#f7b7c4']
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w * wide;
      g.stroke(l);
    }
    let gone = 0;
    many.forEach((q, i) => {
      if (i) gone += Math.hypot(q[0] - many[i - 1][0], q[1] - many[i - 1][1]);
      if (gone < 44) return;
      gone = 0;
      glow(q[0], q[1], 16 * wide, '255,226,150', 0.5);
      g.fillStyle = '#fff0b8';
      g.beginPath();
      g.arc(q[0], q[1], 4 * wide, 0, 7);
      g.fill();
    });
  },
  /** through some points, a smooth line */
  curve = (pts, n = 14) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, d, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        out.push(
          b.map(
            (_, m) =>
              0.5 *
              (2 * b[m] +
                (d[m] - a[m]) * t +
                (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t +
                (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t ** 3)
          )
        );
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };

/* ---------- the boat, from the side, its bow to the right; y up ---------- */
const HULL = [
    [-0.9, 0.46],
    [-0.5, 0.37],
    [0, 0.35],
    [0.45, 0.42],
    [0.78, 0.56],
    [1.06, 0.8],
    [1.0, 0.46],
    [0.84, 0.16],
    [0.6, -0.04],
    [0.3, -0.1],
    [-0.7, -0.1],
    [-0.86, -0.02],
    [-0.94, 0.2]
  ],
  // tight in its paper: the same shape, a little fuller, drawn up over the seats
  WRAP = [
    [-1.06, 0.54],
    [-1.02, 0.55],
    [-0.6, 0.42],
    [-0.1, 0.36],
    [0.4, 0.43],
    [0.82, 0.64],
    [1.24, 1.06],
    [1.27, 1.06],
    [1.14, 0.56],
    [0.92, 0.12],
    [0.6, -0.12],
    [0.3, -0.15],
    [-0.7, -0.15],
    [-0.92, -0.12],
    [-1.0, 0.1]
  ],
  up = pts => pts.map(([x, y]) => [x * U, -y * U]);
const bow = (x, y, k = 1, turn = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(k, k);
  for (const s of [-1, 1])
    cut(
      soft([
        [0, 0],
        [s * 10, 30],
        [s * 26, 48],
        [s * 34, 40],
        [s * 18, 14]
      ]),
      '#7b4bb3',
      { edge: 3, lift: 2 }
    );
  for (const s of [-1, 1]) {
    cut(
      soft([
        [0, 0],
        [s * 20, -30],
        [s * 50, -30],
        [s * 54, 2],
        [s * 26, 12]
      ]),
      PURPLE,
      { edge: 4, lift: 3 }
    );
    g.fillStyle = '#6f41a5';
    g.fill(
      soft([
        [s * 10, -2],
        [s * 26, -17],
        [s * 40, -14],
        [s * 40, 0],
        [s * 24, 4]
      ])
    );
  }
  cut(
    soft([
      [-11, -11],
      [11, -11],
      [13, 10],
      [-13, 10]
    ]),
    '#a274d6',
    { edge: 3, lift: 2 }
  );
  g.restore();
};
/** her own paper, inside the path: cream, with her prints and some folds */
const prints = (p, seed = 5, n = 30, box = [-1.3, -1, 1.4, 0.5]) => {
  const r = rnd(seed);
  g.save();
  g.clip(p);
  const pts = [];
  for (let i = 0; i < n * 12 && pts.length < n; i++) {
    const x = (box[0] + r() * (box[2] - box[0])) * U,
      y = (box[1] + r() * (box[3] - box[1])) * U;
    if (pts.some(q => Math.hypot(q[0] - x, q[1] - y) < 0.2 * U)) continue;
    pts.push([x, y]);
    g.fillStyle = HUES[pts.length % 6];
    const q = 0.075 * U;
    g.fill(
      path(
        pts.length % 3 === 0
          ? heartPts(x, y, q)
          : pts.length % 3 === 1
            ? starPts(x, y, q * 1.1)
            : starPts(x, y, q, 9, 0.86)
      )
    );
  }
  g.restore();
};
/** at (x, y) its keel, turned by `a`. `wrap`: in its paper. `who`: those in it, [figure, along, lift, turn] */
const boat = (x, y, a = 0, { wrap = false, who = [], face = 1, wagon = false, k = 1, flag = true } = {}) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(face * k, k);
  if (wagon) {
    cut(
      path(
        up([
          [-0.62, -0.1],
          [0.62, -0.1],
          [0.55, -0.24],
          [-0.55, -0.24]
        ])
      ),
      PLUM,
      { edge: 3, lift: 2 }
    );
    for (const q of [-0.42, 0.42]) {
      cut(path(starPts(q * U, 0.27 * U, 0.17 * U, 14, 0.94)), '#f0b03c', { edge: 3, lift: 2 });
      g.fillStyle = PLUM;
      g.beginPath();
      g.arc(q * U, 0.27 * U, 0.05 * U, 0, 7);
      g.fill();
    }
  }
  if (wrap) {
    // the oar under the paper too: its blade stands out behind
    const oar = soft(
      up([
        [0.2, 0.36],
        [-0.95, 0.72],
        [-1.12, 0.86],
        [-1.6, 1.04],
        [-1.78, 0.98],
        [-1.72, 0.8],
        [-1.24, 0.66],
        [-1.0, 0.62],
        [0.2, 0.2]
      ])
    );
    cut(oar, '#fbf1dc', { edge: 4, lift: 4 });
    prints(oar, 11, 9, [-1.8, -1.1, -0.8, -0.5]);
    const p = soft(up(WRAP));
    cut(p, '#fbf1dc', { edge: 5, lift: 6 });
    prints(p, 5, 34);
    g.save();
    g.clip(p);
    // folds, where the paper is drawn tight
    for (const [m, n, o, dark] of [
      [[-1.06, 0.54], [-0.7, 0.16], [-0.96, -0.1], 1],
      [[1.27, 1.06], [0.72, 0.3], [0.95, 0.1], 1],
      [[-0.4, 0.42], [-0.24, 0.1], [-0.1, 0.4], 0],
      [[0.12, 0.42], [0.3, 0.12], [0.42, 0.46], 0]
    ]) {
      g.fillStyle = dark ? 'rgba(120,80,110,.16)' : 'rgba(120,80,110,.12)';
      g.fill(path(up([m, n, o])));
    }
    g.fillStyle = 'rgba(120,80,110,.14)';
    g.fill(
      path(
        up([
          [-1.1, 0.02],
          [0.8, 0.02],
          [0.6, -0.2],
          [-1, -0.2]
        ])
      )
    );
    // its ribbon: twice round, and along the top
    for (const q of [-0.5, 0.62]) {
      g.fillStyle = PURPLE;
      g.fill(
        path(
          up([
            [q - 0.055, 0.8],
            [q + 0.055, 0.8],
            [q + 0.07, -0.3],
            [q - 0.04, -0.3]
          ])
        )
      );
    }
    g.restore();
    bow(0.68 * U, -0.56 * U, U / 170, 0.35);
  } else {
    if (flag) {
      g.strokeStyle = CREAM;
      g.lineWidth = 0.05 * U;
      g.beginPath();
      g.moveTo(-0.8 * U, -0.3 * U);
      g.lineTo(-0.84 * U, -1.15 * U);
      g.stroke();
      cut(
        path(
          up([
            [-0.84, 1.15],
            [-1.22, 1.02],
            [-0.83, 0.88]
          ])
        ),
        '#e0465a',
        { edge: 2, lift: 2 }
      );
    }
    for (const [f, along, lift = 0.02, turn = 0, face2 = 1] of who) put(f, along * U, -lift * U, { turn, face: face2 });
    const p = path(up(HULL));
    cut(p, '#8fc3e0', { edge: 5, lift: 5 });
    g.save();
    g.clip(p);
    g.fillStyle = CREAM;
    const top = HULL.slice(0, 6);
    g.fill(path(up([...top, ...top.map(([q, r]) => [q, r - 0.13]).reverse()])));
    g.fillStyle = '#f4a6c4';
    curve(top, 3).forEach(([q, r]) => {
      g.beginPath();
      g.arc(q * U, -(r - 0.065) * U, 0.025 * U, 0, 7);
      g.fill();
    });
    g.strokeStyle = '#6ea3c4';
    g.lineWidth = 0.02 * U;
    for (const r of [0.16, 0.05]) {
      g.beginPath();
      g.moveTo(-U, -r * U);
      g.lineTo(0.5 * U, -r * U);
      g.lineTo(1.1 * U, -(r + 0.3) * U);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
};
/** on the rails: the boat's keel a wagon's height above point `k` (0 to 1) of the line */
const riding = (l, k, o = {}) => {
  const i = Math.max(1, Math.min(l.length - 2, Math.round(k * (l.length - 1)))),
    [a, b] = [l[i - 1], l[i + 1]],
    s = o.face === -1 ? -1 : 1,
    turn = s === 1 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : Math.atan2(a[1] - b[1], a[0] - b[0]),
    h = 0.48 * U * (o.k || 1);
  boat(l[i][0] + Math.sin(turn) * h, l[i][1] - Math.cos(turn) * h, turn, { wagon: true, ...o });
};
const splash = (x, y, n = 9, r = 90, from = Math.PI * 1.12, to = Math.PI * 1.88) => {
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / (n - 1),
      l = r * (0.75 + 0.35 * Math.sin(i * 2.7) ** 2),
      w = r * 0.13;
    g.save();
    g.translate(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.1);
    g.rotate(a + Math.PI / 2);
    cut(
      soft([
        [-w, 0],
        [-w * 0.9, -l * 0.6],
        [0, -l],
        [w * 0.9, -l * 0.6],
        [w, 0]
      ]),
      i % 2 ? '#bfe0ea' : '#e9f6f8',
      { edge: 3, lift: 2, rim: '#fff' }
    );
    g.restore();
  }
};
const theStar = (x, y, r, turn = 0, light = 1) => {
  if (light) glow(x, y, r * 3.6 * light, '255,230,150', 0.7);
  const im = card(140, 140, q => drawLostStar(q, 70, 74, 64));
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.drawImage(im, -r * 1.08, -r * 1.12, r * 2.16, r * 2.16);
  g.restore();
};
const mama = (x, y, k) => {
  const p = UNICORN_STARS.map(([a, b]) => [x + a * k, y + b * k]);
  g.strokeStyle = 'rgba(214,222,255,.5)';
  g.lineWidth = 2;
  g.stroke(path(p));
  p.forEach(([a, b], i) => {
    if (!i) return;
    glow(a, b, 12, '230,236,255', 0.5);
    g.fillStyle = '#fffbe8';
    g.fill(path(starPts(a, b, 5)));
  });
  g.strokeStyle = 'rgba(255,240,190,.9)';
  g.setLineDash([4, 5]);
  g.beginPath();
  g.arc(p[0][0], p[0][1], 11, 0, 7);
  g.stroke();
  g.setLineDash([]);
};
const castle = (x, y, k, col = '#8d97d8') => {
  const b = (a, h, w, roof) => {
    cut(
      path([
        [x + a * k, y],
        [x + a * k, y - h * k],
        [x + (a + w) * k, y - h * k],
        [x + (a + w) * k, y]
      ]),
      col,
      { edge: 2, lift: 1 }
    );
    if (roof)
      cut(
        path([
          [x + (a - 3) * k, y - h * k],
          [x + (a + w / 2) * k, y - (h + roof) * k],
          [x + (a + w + 3) * k, y - h * k]
        ]),
        '#6f79c4',
        { edge: 2, lift: 1 }
      );
  };
  cut(
    soft([
      [x - 95 * k, y + 14 * k],
      [x - 60 * k, y - 16 * k],
      [x + 60 * k, y - 16 * k],
      [x + 95 * k, y + 14 * k]
    ]),
    '#7580c8',
    { edge: 2, lift: 1 }
  );
  b(-44, 34, 88, 0);
  b(-50, 50, 18, 20);
  b(32, 50, 18, 20);
  b(-10, 96, 22, 30);
};
const label = (n, text, x = 16, y = 16) => {
  g.font = '600 23px Avenir Next, Helvetica, sans-serif';
  const w = g.measureText(text).width + (n ? 54 : 28);
  g.fillStyle = 'rgba(255,246,228,.95)';
  g.beginPath();
  g.roundRect(x, y, w, 40, 20);
  g.fill();
  if (n) {
    g.fillStyle = PURPLE;
    g.beginPath();
    g.arc(x + 20, y + 20, 15, 0, 7);
    g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.fillText(n, x + 20, y + 28);
    g.textAlign = 'left';
  }
  g.fillStyle = PLUM;
  g.fillText(text, x + (n ? 42 : 14), y + 28);
};
const frame = (x, y, draw, w = W, h = H) => {
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.roundRect(0, 0, w, h, 16);
  g.clip();
  draw();
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.5;
  for (let a = 0; a < w; a += 512) for (let b = 0; b < h; b += 512) g.drawImage(grain, a, b);
  g.restore();
};
const uni = beast(FIGS.baby),
  sitA = kid('anna', { pose: 'sit' }),
  upA = kid('anna', { pose: 'up' }),
  upF = kid('fenna', { pose: 'up' }),
  zoefA = kid('anna', { pose: 'zoef0' }),
  zoefF = kid('fenna', { pose: 'zoef1' }),
  sitF = kid('fenna', { pose: 'sit' }),
  A = kid('anna', {}),
  F = kid('fenna', {}),
  backA = kid('anna', { view: 'back' }),
  backF = kid('fenna', { view: 'back' }),
  backU = beast(FIGS.baby, 0, FIGS.baby.size, FIGS.baby.back);
const calm = [
    [sitF, -0.52, 0.12],
    [uni, 0.02, 0.06],
    [sitA, 0.55, 0.16]
  ],
  wild = [
    [zoefF, -0.52, 0.12],
    [uni, 0.02, 0.16, -0.12],
    [zoefA, 0.56, 0.18]
  ];

/** the rails end in the air, and off they fly */
const leap = () => {
  U = 80;
  sky('#1c2466', '#4a55ad');
  tiny(50, 12, 260);
  sea(338, 26, 2);
  const l = curve([
    [-40, 60],
    [40, 150],
    [130, 254],
    [206, 262],
    [286, 206]
  ]);
  rails(l, 440, 1.1, 46);
  g.strokeStyle = 'rgba(255,246,214,.8)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.setLineDash([2, 13]);
  g.stroke(
    soft(
      [
        [300, 194],
        [380, 140],
        [470, 128],
        [600, 150],
        [690, 250],
        [716, 330]
      ],
      false
    )
  );
  g.setLineDash([]);
  theStar(588, 128, 32, 0.35);
  boat(446, 216, -0.2, {
    who: [
      [upF, -0.56, 0.42, -0.1],
      [uni, 0.0, 0.5, -0.15],
      [upA, 0.6, 0.46, 0.12]
    ]
  });
};

const SHEETS = {
  boat() {
    const GRASS = '#86b878';
    // 1. as large as the game shows it
    frame(0, 0, () => {
      U = 66;
      sky('#33409a', '#5b69bd');
      sea(96, 30, 2);
      cut(
        path([
          [520, H + 20],
          [470, 210],
          [W + 20, 190],
          [W + 20, H + 20]
        ]),
        GRASS,
        { edge: 6 }
      );
      cut(
        soft([
          [W + 40, 300],
          [640, 318],
          [560, 330],
          [560, 372],
          [650, 368],
          [W + 40, 350]
        ]),
        '#f3cdb4',
        { edge: 5, lift: 0 }
      );
      boards(
        [
          [470, 168],
          [560, 168],
          [592, H + 20],
          [470, H + 20]
        ],
        15
      );
      boards(
        [
          [130, 290],
          [480, 290],
          [480, 356],
          [104, 356]
        ],
        20,
        true
      );
      // the slip beside it
      cut(
        path([
          [196, 262],
          [452, 214],
          [464, 246],
          [200, 300]
        ]),
        '#b98a5c',
        { edge: 4 }
      );
      boat(338, 236, -0.17, { wrap: true, face: -1 });
      // the ribbon, on over the boards to its bow
      const rib = soft(
        [
          [W + 30, 326],
          [640, 344],
          [560, 346],
          [470, 330],
          [380, 322],
          [310, 302],
          [292, 204]
        ],
        false
      );
      for (const [w, col] of [
        [13, CREAM],
        [9, PURPLE]
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.stroke(rib);
      }
      put(F, 455, 352, { face: -1, shade: true });
      put(A, 402, 350, { face: -1, shade: true });
      put(uni, 520, 366, { face: -1, shade: true });
      label('1', 'The ribbon ends on the jetty');
    });
    // 2. near by
    frame(W + 20, 0, () => {
      U = 205;
      sky('#33409a', '#5b69bd');
      sea(150, 44, 4);
      cut(
        path([
          [30, 400],
          [720, 322],
          [740, 440],
          [20, 460]
        ]),
        '#b98a5c',
        { edge: 5 }
      );
      boat(395, 330, -0.1, { wrap: true });
      label('2', 'Wrapped tight in its own shape, oar and all');
    });
    // 3. off it slides
    frame(0, H + 20, () => {
      U = 96;
      sky('#33409a', '#5b69bd');
      sea(130, 34, 1);
      cut(
        path([
          [330, 300],
          [W + 20, 176],
          [W + 20, 232],
          [330, 346]
        ]),
        '#b98a5c',
        { edge: 5 }
      );
      splash(250, 330, 11, 120);
      boat(300, 296, 0.2, { face: -1 });
      sea(330, 40, 5);
      const r = rnd(8);
      for (let i = 0; i < 9; i++) {
        g.save();
        g.translate(330 + r() * 330, 60 + r() * 130);
        g.rotate(r() * 6);
        const p = path([
          [-26, -14],
          [20, -20],
          [28, 12],
          [-6, 20],
          [-22, 10]
        ]);
        cut(p, '#fbf1dc', { edge: 3, lift: 4 });
        g.fillStyle = HUES[i % 6];
        g.fill(path(i % 2 ? heartPts(0, 0, 9) : starPts(0, 0, 10)));
        g.restore();
      }
      put(upA, 560, 250, { face: -1 });
      put(upF, 640, 238, { face: -1 });
      put(uni, 700, 246, { face: -1 });
      label('3', 'The paper flies off, and it slides into the sea');
    });
    // 4. and the rails take it
    frame(W + 20, H + 20, () => {
      U = 84;
      sky('#2b3587', '#5360b5');
      tiny(26, 3, 170);
      sea(230, 34, 3);
      const l = curve([
        [-40, 392],
        [130, 384],
        [270, 340],
        [420, 254],
        [600, 130],
        [790, -10]
      ]);
      rails(l, 420, 1.1);
      riding(l, 0.55, { who: calm });
      const drops = rnd(4);
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? '#d8eef4' : '#fff';
        g.beginPath();
        g.ellipse(250 + drops() * 90, 300 + drops() * 70, 4, 7, 0.4, 0, 7);
        g.fill();
      }
      sea(364, 40, 6);
      label('4', 'The rails come up out of the sea and take it: click');
    });
    return 2 * H + 20;
  },
  ride() {
    // the way it goes, from above
    frame(
      0,
      0,
      () => {
        const X = x => (x + 74) * 13.9,
          Z = z => (z + 17) * 13.2,
          at = l => l.map(([x, z]) => [X(x), Z(z)]);
        g.fillStyle = '#6ba3b0';
        g.fillRect(0, 0, 1500, 800);
        const wob = rnd(3);
        g.strokeStyle = 'rgba(255,250,235,.28)';
        g.lineWidth = 2;
        for (let i = 0; i < 90; i++) {
          const x = wob() * 1500,
            y = wob() * 800;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + 14, y - 8, x + 28, y);
          g.quadraticCurveTo(x + 42, y + 8, x + 56, y);
          g.stroke();
        }
        cut(
          soft(
            at([
              [-48, 0.5],
              [-40, -1.8],
              [-14, -1.6],
              [6, -1.4],
              [22, 0],
              [27, 8],
              [27, 24],
              [26, 34],
              [14, 41],
              [-6, 42],
              [-20, 38],
              [-26, 31],
              [-44, 28.5],
              [-50, 24],
              [-50, 8]
            ])
          ),
          '#a7cf97',
          { edge: 8, lift: 6 }
        );
        cut(
          path(
            at([
              [-12.6, 1],
              [7, 1],
              [7, 26],
              [-12.6, 26]
            ])
          ),
          '#efc0ae',
          { edge: 4, lift: 0 }
        );
        cut(
          path(
            at([
              [8, 9],
              [22, 9],
              [22, 26],
              [8, 26]
            ])
          ),
          '#c98f62',
          { edge: 4, lift: 3 }
        );
        cut(
          path(
            at([
              [-14.4, -1.4],
              [-12.6, -1.4],
              [-12.6, 27],
              [-14.4, 27]
            ])
          ),
          '#8fd0e0',
          { edge: 3, lift: 0 }
        );
        g.strokeStyle = '#f3cdb4';
        g.lineWidth = 26;
        g.lineCap = 'round';
        g.stroke(
          soft(
            at([
              [-13, 17],
              [-24, 16.9],
              [-36, 16.6],
              [-49, 20]
            ]),
            false
          )
        );
        cut(
          path(
            at([
              [-51.8, 4],
              [-48.9, 4],
              [-48.9, 25],
              [-51.8, 25]
            ])
          ),
          '#d79c5f',
          { edge: 4, lift: 3 }
        );
        cut(
          path(
            at([
              [-58, 19.2],
              [-51.8, 19.2],
              [-51.8, 21],
              [-58, 21]
            ])
          ),
          '#d79c5f',
          { edge: 4, lift: 3 }
        );
        const place = (x, z, q, col, text) => {
          cut(path(starPts(X(x), Z(z), q * 13, 20, 0.96)), col, { edge: 4, lift: 3 });
          g.font = '600 17px Avenir Next, Helvetica';
          g.textAlign = 'center';
          g.fillStyle = '#fff';
          text.split('|').forEach((q2, i, l) => g.fillText(q2, X(x), Z(z) + 6 + (i - (l.length - 1) / 2) * 19));
          g.textAlign = 'left';
        };
        place(-41.6, 5, 4, '#a98be0', 'teacups');
        place(-31, 5, 3.4, '#ee9a5c', 'swing ride');
        place(-19.4, 7, 3.6, '#5b86c4', 'big wheel');
        place(-31.6, 22.4, 3, '#e8798f', 'ball pit');
        place(-3, 5.4, 2.8, '#58a08a', 'clock');
        g.font = '600 19px Avenir Next, Helvetica';
        g.fillStyle = PLUM;
        g.fillText('town square', X(-9), Z(16));
        g.fillStyle = '#fff';
        g.fillText('paper workshop', X(9.2), Z(18));
        g.fillText('jetty', X(-64), Z(20.8));
        g.fillStyle = PLUM;
        g.fillText('big doors', X(-10.4), Z(30.8));
        // the rails: [x, z, height, how fast: 0 slow .. 1 fast]
        const turn = Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI / 2 + (i / 10) * TAU;
            return [0 + Math.cos(a) * 6.2, -8 + Math.sin(a) * 5.6, 6.2 - 5.4 * (i / 10), 0.55 + 0.35 * (i / 10)];
          }),
          R = curve(
            [
              [-55.5, 22.4, -0.5, 0],
              [-58.5, 25, -0.5, 0.05],
              [-55, 29.5, 0.6, 0.15],
              [-46, 31, 1.6, 0.3],
              [-36, 29.4, 1.7, 0.3],
              [-27, 28, 2.2, 0.15],
              [-15, 27.4, 5.8, 0.05],
              [-5, 27.3, 9, 0.02],
              [0.5, 27.3, 9.2, 0.02],
              [8, 27.3, 5.6, 0.7],
              [16, 27, 1.7, 1],
              [23, 24.5, 1.4, 1],
              [25.2, 17, 1.6, 0.95],
              [24.6, 9, 2.6, 0.8],
              [20.6, 2.6, 5, 0.5],
              [12, -1.4, 6.5, 0.4],
              [6, -2.2, 6.4, 0.45],
              ...turn,
              [-7, -2, 1.1, 0.95],
              [-18, -0.6, 1.6, 0.8],
              [-32, -0.6, 1.5, 0.75],
              [-39, -0.6, 5.4, 0.3],
              [-43, -0.6, 9.4, 0.3],
              [-46.6, -0.5, 6.4, 0.9],
              [-49.4, -0.4, 5.2, 1],
              [-52.4, -0.2, 6.6, 0.8],
              [-56, 0.4, 8, 0.1],
              [-60, 2, 5.4, 0.3],
              [-62.4, 5, -0.5, 0.6],
              [-61.5, 11, -0.5, 0.15],
              [-56, 18.4, -0.5, 0]
            ],
            12
          ),
          tone = k => {
            const a = [74, 124, 214],
              b = [232, 52, 78];
            return `rgb(${a.map((q, i) => Math.round(q + (b[i] - q) * Math.max(0, Math.min(1, k)))).join()})`;
          };
        const draw = l => {
          for (const [w, col] of [
            [17, 'rgba(30,20,50,.2)'],
            [15, CREAM],
            [9, null]
          ]) {
            g.lineCap = 'round';
            g.lineWidth = w;
            for (let i = 1; i < l.length; i++) {
              const wet = l[i][2] < -0.35 || (l[i][0] < -52.6 && l[i][1] < 5);
              if (wet && w !== 9) continue;
              g.setLineDash(wet ? [2, 12] : []);
              g.lineWidth = wet ? 5 : w;
              g.strokeStyle = wet ? '#fff' : col || tone(l[i][3]);
              g.beginPath();
              g.moveTo(X(l[i - 1][0]), Z(l[i - 1][1]));
              g.lineTo(X(l[i][0]), Z(l[i][1]));
              g.stroke();
            }
          }
          g.setLineDash([]);
        };
        draw(R);
        const mark = (n, x, z) => {
          cut(path(starPts(X(x), Z(z), 25, 24, 0.98)), PURPLE, { edge: 6, lift: 4 });
          g.font = '700 28px Avenir Next, Helvetica';
          g.fillStyle = '#fff';
          g.textAlign = 'center';
          g.fillText(n, X(x), Z(z) + 10);
          g.textAlign = 'left';
        };
        mark('1', -0.5, 30.6);
        mark('2', 28.4, 17);
        mark('3', 0, -8);
        mark('4', -53, -5);
        theStar(X(-57) - 6, Z(-1.6), 20, 0.2, 0.7);
        label('', 'The way it goes: blue is slow, red is fast', 16, 16);
        // how high
        const y0 = 800,
          len = [0];
        R.forEach((q, i) => i && len.push(len[i - 1] + Math.hypot(q[0] - R[i - 1][0], q[1] - R[i - 1][1])));
        g.fillStyle = '#f7efdf';
        g.fillRect(0, y0, 1500, 260);
        const px = i => 60 + (len[i] / len[len.length - 1]) * 1380,
          py = h => y0 + 205 - h * 15.5;
        g.fillStyle = '#8fc4d0';
        g.fillRect(0, py(-0.4), 1500, 100);
        const fill = R.map((q, i) => [px(i), py(q[2])]);
        g.fillStyle = 'rgba(125,90,158,.22)';
        g.fill(path([[fill[0][0], py(-0.4)], ...fill, [fill[fill.length - 1][0], py(-0.4)]]));
        for (let i = 1; i < R.length; i++) {
          const air = R[i][0] < -52.6 && R[i][1] < 5 && R[i][2] > -0.3;
          g.setLineDash(air ? [1, 11] : []);
          g.strokeStyle = air ? PURPLE : tone(R[i][3]);
          g.lineWidth = air ? 5 : 9;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(...fill[i - 1]);
          g.lineTo(...fill[i]);
          g.stroke();
        }
        g.setLineDash([]);
        const near = (x, z) =>
          R.reduce((m, q, i) => (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(R[m][0] - x, R[m][1] - z) ? i : m), 0);
        for (const [n, x, z, dy] of [
          ['1', -1.5, 27.3, 34],
          ['2', 25.2, 17, 42],
          ['3', 0, -13.6, 42],
          ['4', -55.5, 0.3, 0]
        ]) {
          const i = near(x, z),
            X0 = px(i) - (n === '4' ? 40 : 0),
            Y0 = py(R[i][2]) - (n === '4' ? 4 : dy) + (n === '1' ? 72 : 0);
          cut(path(starPts(X0, Y0, 19, 24, 0.98)), PURPLE, { edge: 4, lift: 2 });
          g.font = '700 22px Avenir Next, Helvetica';
          g.fillStyle = '#fff';
          g.textAlign = 'center';
          g.fillText(n, X0, Y0 + 8);
          g.textAlign = 'left';
        }
      },
      1500,
      1038
    );
    const y1 = 1058;
    // 1. the breath at the top
    frame(0, y1, () => {
      U = 78;
      sky('#1f286c', '#4a55ad');
      tiny(46, 9, 250);
      sea(250, 22, 3, 330);
      // the fair far below, all its lamps on
      cut(
        soft([
          [-60, 460],
          [-40, 322],
          [200, 300],
          [520, 304],
          [W + 60, 330],
          [W + 60, 460]
        ]),
        '#5f9270',
        { edge: 4 }
      );
      cut(
        path([
          [250, 420],
          [310, 312],
          [430, 312],
          [500, 420]
        ]),
        '#d9a093',
        { edge: 3, lift: 0 }
      );
      const house = (x, y, w, h, col, roof) => {
        cut(
          path([
            [x, y],
            [x, y - h],
            [x + w, y - h],
            [x + w, y]
          ]),
          col,
          { edge: 3, lift: 2 }
        );
        cut(
          path([
            [x - 4, y - h],
            [x + w / 2, y - h - 18],
            [x + w + 4, y - h]
          ]),
          roof,
          { edge: 3, lift: 2 }
        );
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++) {
            glow(x + w * (0.3 + i * 0.4), y - h * (0.35 + j * 0.35), 12, '255,214,130', 0.6);
            g.fillStyle = '#ffe49a';
            g.fillRect(x + w * (0.3 + i * 0.4) - 4, y - h * (0.35 + j * 0.35) - 5, 8, 10);
          }
      };
      house(232, 392, 44, 56, '#e8798f', '#58a08a');
      house(262, 350, 36, 44, '#f0c04e', '#e8798f');
      house(470, 392, 44, 56, '#7fcabb', '#ee9a5c');
      house(440, 350, 36, 44, '#b79be3', '#58a6f2');
      house(346, 326, 44, 52, '#f2e2c4', '#58a08a');
      g.strokeStyle = '#f0c04e';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(120, 330, 34, 0, 7);
      for (let i = 0; i < 4; i++) {
        g.moveTo(120 - 34 * Math.cos((i * Math.PI) / 4), 330 - 34 * Math.sin((i * Math.PI) / 4));
        g.lineTo(120 + 34 * Math.cos((i * Math.PI) / 4), 330 + 34 * Math.sin((i * Math.PI) / 4));
      }
      g.stroke();
      for (let i = 0; i < 8; i++)
        glow(120 + 34 * Math.cos(i * 0.785), 330 + 34 * Math.sin(i * 0.785), 12, '255,214,130', 0.7);
      const l = curve([
        [-30, 420],
        [120, 330],
        [260, 236],
        [370, 196],
        [450, 200],
        [520, 250],
        [580, 350],
        [620, 460]
      ]);
      rails(l, 440, 1.1, 52);
      riding(l, 0.6, {
        who: [
          [sitF, -0.52, 0.12],
          [uni, 0.02, 0.06],
          [sitA, 0.55, 0.16]
        ]
      });
      label('1', 'Clack, clack, up. Then quiet, and they look down');
    });
    // 2. through her paper
    frame(W + 20, y1, () => {
      U = 92;
      sky('#33409a', '#6a74c4');
      cut(
        path([
          [-40, 300],
          [W + 40, 270],
          [W + 40, 460],
          [-40, 460]
        ]),
        '#86b878',
        { edge: 5 }
      );
      // the workshop's back
      cut(
        path([
          [-30, 330],
          [-30, 96],
          [70, 30],
          [172, 96],
          [172, 322]
        ]),
        '#b5764c',
        { edge: 5 }
      );
      for (let i = 0; i < 5; i++) {
        g.fillStyle = 'rgba(80,40,40,.16)';
        g.fillRect(-24 + i * 40, 70, 4, 250);
      }
      const l = curve([
        [-40, 330],
        [160, 342],
        [420, 336],
        [W + 60, 300]
      ]);
      rails(l, 420, 1.1, 60);
      const sheet = (x, col, form, torn, seed) => {
        const w = 104,
          y = 74,
          h = 256;
        g.strokeStyle = PLUM;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x - w * 0.62, 346);
        g.lineTo(x - w * 0.62, 60);
        g.moveTo(x + w * 0.62, 340);
        g.lineTo(x + w * 0.62, 54);
        g.moveTo(x - w * 0.62, 72);
        g.lineTo(x + w * 0.62, 66);
        g.stroke();
        const p = new Path2D();
        p.addPath(
          path([
            [x - w / 2, y],
            [x + w / 2, y - 4],
            [x + w / 2 + 6, y + h - 8],
            [x - w / 2 - 4, y + h]
          ])
        );
        if (torn) {
          const q = rnd(seed);
          p.addPath(
            path(
              Array.from({ length: 30 }, (_, i) => {
                const a = (i / 30) * TAU,
                  m = i % 2 ? 0.86 : 1.06;
                return [x + Math.cos(-a) * 43 * m * (0.95 + q() * 0.1), y + 152 + Math.sin(-a) * 82 * m];
              })
            )
          );
        }
        g.save();
        g.shadowColor = 'rgba(30,20,50,.4)';
        g.shadowBlur = 8;
        g.shadowOffsetY = 4;
        g.fillStyle = col;
        g.fill(p, 'evenodd');
        g.restore();
        g.strokeStyle = CREAM;
        g.lineWidth = 4;
        g.stroke(p);
        g.save();
        g.clip(p, 'evenodd');
        const q = rnd(seed + 5);
        for (let i = 0; i < 16; i++) {
          g.fillStyle = 'rgba(255,250,235,.75)';
          const a = x - w / 2 + 14 + (i % 4) * 26,
            b = y + 22 + Math.floor(i / 4) * 62 + q() * 8;
          g.fill(
            path(
              form === 'heart' ? heartPts(a, b, 9) : form === 'star' ? starPts(a, b, 11) : starPts(a, b, 9, 10, 0.86)
            )
          );
        }
        g.restore();
      };
      sheet(262, '#f0608f', 'heart', true, 3);
      sheet(676, '#3fc4a0', 'star', false, 7);
      riding(l, 0.62, { who: wild, face: 1 });
      sheet(560, '#ffc53d', 'dot', true, 12);
      riding(l, 0.62, { who: wild, face: 1 });
      const r = rnd(21);
      for (let i = 0; i < 26; i++) {
        g.save();
        g.translate(330 + r() * 330, 76 + r() * 250);
        g.rotate(r() * 6);
        const q = 6 + r() * 11;
        cut(
          path([
            [-q, -q * 0.6],
            [q * 0.9, -q],
            [q, q * 0.7],
            [-q * 0.5, q]
          ]),
          ['#f0608f', '#ffc53d', '#ffc53d', '#f7a1bd'][i % 4],
          { edge: 2, lift: 3 }
        );
        g.restore();
      }
      label('2', 'Down, and right through her painted paper: RRRIP');
    });
    // 3. round over the sea
    frame(0, y1 + H + 20, () => {
      U = 88;
      sky('#26307c', '#5460b6');
      tiny(24, 5, 120);
      sea(120, 30, 2, 330);
      const back = curve([
          [W + 40, 96],
          [560, 92],
          [330, 112],
          [150, 168],
          [66, 236]
        ]),
        front = curve([
          [66, 236],
          [60, 300],
          [170, 356],
          [340, 372],
          [540, 346],
          [790, 270]
        ]);
      rails(back, x => 150 + (W - x) * 0.1 + 40, 0.75, 44);
      rails(front, 430, 1.35, 60);
      // a fan of water where the boat's low side touches
      splash(300, 392, 13, 128, Math.PI * 1.02, Math.PI * 1.62);
      g.save();
      g.translate(382, 336);
      g.rotate(0.02);
      g.transform(1, 0, 0.62, 0.9, 0, 0);
      boat(0, 0, -0.06, {
        who: [
          [zoefF, -0.52, 0.12, -0.22],
          [uni, 0.02, 0.16, -0.28],
          [zoefA, 0.56, 0.18, -0.22]
        ],
        wagon: true
      });
      g.restore();
      sea(396, 30, 7);
      const r = rnd(33);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = i % 2 ? '#d8eef4' : '#fff';
        g.beginPath();
        g.ellipse(120 + r() * 130, 250 + r() * 110, 4 + r() * 3, 7 + r() * 4, 0.6, 0, 7);
        g.fill();
      }
      label('3', 'On its side, once round, skimming the sea');
    });
    // 4. the leap
    frame(W + 20, y1 + H + 20, () => {
      leap();
      label('4', 'The rails end in the air: they leap, and float');
    });
    return y1 + 2 * H + 20;
  },
  fire() {
    /** a paper fan at (x, y), folded open as far as `k` (1: all the way round) */
    const fan = (x, y, r, k, col, dark, tilt = 0) => {
      const n = Math.max(2, Math.round(20 * k)),
        a0 = -Math.PI / 2 - Math.PI * k + tilt;
      glow(x, y, r * 1.7, '255,226,190', 0.3 * k);
      const rim = [[x, y]];
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i / n) * TAU * k;
        rim.push([x + Math.cos(a) * r * (i % 2 ? 0.95 : 1.04), y + Math.sin(a) * r * (i % 2 ? 0.95 : 1.04)]);
      }
      cut(path(rim), CREAM, { edge: 5, lift: 5 });
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU * k,
          b = a0 + ((i + 1) / n) * TAU * k,
          at = (q, m) => [x + Math.cos(q) * r * m, y + Math.sin(q) * r * m];
        g.fillStyle = i % 2 ? dark : col;
        g.fill(path([[x, y], at(a, 0.86), at(b, 0.86)]));
        g.fillStyle = i % 2 ? 'rgba(255,244,226,.75)' : CREAM;
        g.fill(path([at(a, 0.62), at(b, 0.62), at(b, 0.54), at(a, 0.54)]));
        g.fillStyle = '#ffd466';
        g.beginPath();
        g.arc(...at((a + b) / 2, 0.74), r * 0.035, 0, 7);
        g.fill();
      }
      cut(path(starPts(x, y, r * 0.2, 5, 0.5, tilt - Math.PI / 2)), '#ffd466', { edge: 3, lift: 2 });
    };
    /** a flower of cut card in rings, each ring opened as far as its `k` */
    const flower = (x, y, r, rings) => {
      glow(x, y, r * 1.5, '255,214,190', 0.4);
      rings.forEach(([m, n, k, col, hole], j) => {
        for (let i = 0; i < n; i++) {
          const a = ((i + (j % 2) / 2) / n) * TAU,
            l = r * m * k,
            w = r * m * 0.36 * Math.min(1, 10 / n) * (0.4 + 0.6 * k);
          g.save();
          g.translate(x, y);
          g.rotate(a + Math.PI / 2);
          cut(
            soft([
              [0, 0],
              [-w * 0.9, -l * 0.45],
              [-w, -l * 0.8],
              [0, -l * 1.08],
              [w, -l * 0.8],
              [w * 0.9, -l * 0.45]
            ]),
            col,
            { edge: 4, lift: 4 }
          );
          g.fillStyle = hole;
          g.fill(path(j % 2 ? starPts(0, -l * 0.72, w * 0.42) : heartPts(0, -l * 0.72, w * 0.42)));
          g.restore();
        }
      });
      cut(path(starPts(x, y, r * 0.13, 12, 0.9)), '#ffd466', { edge: 4, lift: 3 });
    };
    frame(0, 0, () => {
      U = 58;
      sky('#1f286c', '#4a55ad');
      tiny(30, 9, 250);
      const l = curve([
        [-40, 430],
        [150, 372],
        [360, 290],
        [560, 190],
        [790, 60]
      ]);
      rails(l, 460, 0.95, 50);
      riding(l, 0.42, { who: calm });
      fan(70, 268, 44, 1, '#f0608f', '#cf4673', 0.1);
      fan(190, 176, 54, 1, '#3fc4a0', '#2c9c80', 0.3);
      fan(334, 142, 58, 0.62, '#f2a03c', '#d9812a', -0.1);
      fan(480, 142, 62, 0.24, '#58a6f2', '#3f86cf', 0.05);
      // the last one is still a folded stick
      g.save();
      g.translate(590, 74);
      g.rotate(0.12);
      cut(
        path([
          [-6, -46],
          [6, -46],
          [7, 14],
          [-7, 14]
        ]),
        '#a577ea',
        { edge: 4, lift: 3 }
      );
      g.restore();
      label('1', 'Going up: a folded fan opens at every clack');
    });
    frame(W + 20, 0, () => {
      U = 74;
      sky('#26307c', '#5460b6');
      sea(290, 28, 3);
      const l = curve([
        [-40, 60],
        [80, 96],
        [240, 220],
        [420, 318],
        [600, 336],
        [790, 316]
      ]);
      rails(l, 460, 1.05, 54);
      // streamers folded like an accordion, that shoot out along with them
      const streamer = (pts, col, dark) => {
        const m = curve(pts, 9);
        for (let i = m.length - 2; i >= 0; i--) {
          const [a, b] = [m[i], m[i + 1]],
            t = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2,
            w = 15 * (0.45 + (0.55 * i) / m.length),
            q = i % 2 ? 6 : -6;
          cut(
            path([
              [a[0] + Math.cos(t) * w, a[1] + Math.sin(t) * w - q],
              [b[0] + Math.cos(t) * w, b[1] + Math.sin(t) * w + q],
              [b[0] - Math.cos(t) * w, b[1] - Math.sin(t) * w + q],
              [a[0] - Math.cos(t) * w, a[1] - Math.sin(t) * w - q]
            ]),
            i % 2 ? dark : col,
            { edge: 2, lift: 2 }
          );
        }
        const e = m[m.length - 1];
        cut(path(starPts(e[0] + 8, e[1], 24, 5, 0.5, 0.2)), '#ffd466', { edge: 4, lift: 4 });
      };
      streamer(
        [
          [60, 20],
          [230, 92],
          [400, 200],
          [560, 226],
          [690, 190]
        ],
        '#f0608f',
        '#cf4673'
      );
      streamer(
        [
          [190, 10],
          [330, 90],
          [480, 140],
          [610, 130]
        ],
        '#3fc4a0',
        '#2c9c80'
      );
      riding(l, 0.52, { who: wild });
      streamer(
        [
          [30, 180],
          [140, 280],
          [300, 372],
          [450, 392]
        ],
        '#ffc53d',
        '#e09a2a'
      );
      label('2', 'Going down: paper streamers race along with them');
    });
    frame(0, H + 20, () => {
      U = 40;
      sky('#1c2466', '#46519f');
      tiny(24, 14, 280);
      const ROSE = [
        [1, 14, 1, '#f0608f', '#ffd9e4'],
        [0.76, 12, 1, '#fff1d6', '#f0608f'],
        [0.54, 10, 1, '#a577ea', '#efe2ff'],
        [0.34, 8, 1, '#ffc53d', '#f2705a']
      ];
      flower(560, 178, 160, ROSE);
      flower(96, 226, 64, [
        [1, 12, 0.34, '#3fc4a0', '#dff6ee'],
        [0.6, 8, 0.4, '#fff1d6', '#3fc4a0']
      ]);
      flower(258, 140, 92, [
        [1, 14, 0.8, '#58a6f2', '#ddeeff'],
        [0.76, 12, 0.72, '#fff1d6', '#58a6f2'],
        [0.5, 8, 0.6, '#f2705a', '#ffe1d6']
      ]);
      sea(370, 26, 4);
      U = 62;
      theStar(300, 262, 15, 0.2, 0.9);
      boat(300, 326, -0.12, {
        who: [
          [upF, -0.52, 0.2],
          [uni, 0.02, 0.16],
          [upA, 0.55, 0.26]
        ]
      });
      label('3', 'As they float with the star: flowers, ring after ring');
    });
    frame(W + 20, H + 20, () => {
      U = 58;
      sky('#141b56', '#3d489a');
      tiny(40, 17, 260);
      castle(372, 322, 0.72);
      mama(306, 78, 0.46);
      sea(322, 24, 4);
      // gold strips, hung from on high, drawn aside
      for (const s of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const x0 = 370 + s * (128 + i * 36),
            y1 = 236 + ((i * 53) % 90) + i * 8,
            b = s * (16 - i);
          for (let j = 0; j < 7; j++) {
            const y = -10 + (j * (y1 + 10)) / 7,
              h = (y1 + 10) / 7 - 7,
              bend = b * (j / 7) ** 2 * 2.4,
              w = 8 - j * 0.6;
            cut(
              path([
                [x0 + bend - w, y],
                [x0 + bend + w, y],
                [x0 + bend + w + b * 0.1, y + h],
                [x0 + bend - w + b * 0.1, y + h]
              ]),
              (i + j) % 3 ? '#ffc53d' : '#ffe9b8',
              { edge: 2, lift: 2 }
            );
          }
          cut(path(starPts(x0 + b * 2.4, y1 + 8, 10)), '#ffe9b8', { edge: 2, lift: 2 });
        }
      U = 66;
      put(backF, 312, 404);
      put(backU, 372, 402);
      put(backA, 432, 402);
      // (the boat from behind: it lies still on the water)
      cut(
        soft([
          [256, 366],
          [372, 380],
          [488, 366],
          [476, 440],
          [268, 440]
        ]),
        '#8fc3e0',
        { edge: 5 }
      );
      cut(
        soft([
          [256, 362],
          [372, 376],
          [488, 362],
          [486, 376],
          [372, 390],
          [258, 376]
        ]),
        CREAM,
        { edge: 2, lift: 1 }
      );
      label('4', 'In the calm water: a gold curtain parts, and there is mama');
    });
    return 2 * H + 20;
  },
  star() {
    const folk = (n, x, y, o = {}) => put(beast(FOLK[n]), x, y, { shade: true, ...o });
    const front = (x, y, w, h, col, roof, white) => {
      cut(
        path([
          [x, y],
          [x, y - h],
          [x + w, y - h],
          [x + w, y]
        ]),
        col,
        { edge: 5, lift: 4 }
      );
      cut(
        path([
          [x - 8, y - h],
          [x + w / 2, y - h - w * 0.42],
          [x + w + 8, y - h]
        ]),
        roof,
        { edge: 5, lift: 3 }
      );
      for (let i = 0; i < 2; i++) {
        if (!white) glow(x + w * (0.3 + 0.4 * i), y - h * 0.68, 26, '255,214,130', 0.5);
        g.fillStyle = white ? '#dfe3ee' : '#ffe49a';
        g.fillRect(x + w * (0.3 + 0.4 * i) - 9, y - h * 0.68 - 12, 18, 24);
      }
      g.fillStyle = white ? '#d5dae8' : 'rgba(74,53,80,.6)';
      g.beginPath();
      g.roundRect(x + w / 2 - 14, y - h * 0.36, 28, h * 0.36, [14, 14, 0, 0]);
      g.fill();
    };
    const cart = (l, k, star = true) => {
      const i = Math.round(k * (l.length - 1)),
        a = Math.atan2(l[i + 1][1] - l[i - 1][1], l[i + 1][0] - l[i - 1][0]);
      g.save();
      g.translate(l[i][0] + Math.sin(a) * 34, l[i][1] - Math.cos(a) * 34);
      g.rotate(a);
      if (star) theStar(0, -42, 34, 0.3);
      cut(
        soft(
          up([
            [-0.66, 0.5],
            [-0.6, 0.5],
            [0.6, 0.5],
            [0.66, 0.5],
            [0.56, -0.12],
            [-0.56, -0.12]
          ])
        ),
        PURPLE,
        { edge: 5, lift: 4 }
      );
      for (const q of [-0.36, 0.36])
        cut(path(starPts(q * U, 0.24 * U, 0.17 * U, 14, 0.94)), '#f0b03c', { edge: 3, lift: 2 });
      g.fillStyle = '#ffd466';
      for (const q of [-0.3, 0, 0.3]) g.fill(path(heartPts(q * U, -0.2 * U, 7)));
      g.restore();
    };
    // A. it comes floating down, and they leap for it
    frame(0, 0, () => {
      U = 62;
      sky('#1f286c', '#4a55ad');
      tiny(34, 6, 200);
      cut(
        path([
          [-40, 300],
          [W + 40, 300],
          [W + 40, 460],
          [-40, 460]
        ]),
        '#e6b3a3',
        { edge: 4 }
      );
      front(-20, 312, 116, 150, '#e8798f', '#58a08a');
      front(106, 306, 96, 122, '#f0c04e', '#e8798f');
      front(556, 306, 96, 122, '#7fcabb', '#ee9a5c');
      front(662, 312, 116, 150, '#b79be3', '#58a6f2');
      g.strokeStyle = 'rgba(255,240,190,.6)';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.setLineDash([2, 13]);
      g.stroke(
        soft(
          [
            [560, -10],
            [660, 40],
            [600, 84],
            [440, 92],
            [300, 104],
            [290, 136],
            [372, 154]
          ],
          false
        )
      );
      g.setLineDash([]);
      theStar(396, 160, 34, 0.35);
      folk('olifant', 184, 362);
      folk('zebra', 566, 366, { face: -1 });
      put(backF, 330, 398, { shade: true });
      put(backU, 392, 404, { shade: true });
      put(backA, 456, 398, { shade: true });
      label('A', 'At last it comes floating down, slow as a leaf');
    });
    frame(W + 20, 0, () => {
      leap();
      label('A', 'They leap off the rails and catch it in the air');
    });
    // B. white like all the rest
    frame(0, H + 20, () => {
      U = 62;
      sky('#8f9ac4', '#c3cbe2');
      const l = curve([
        [-40, 286],
        [120, 270],
        [250, 210],
        [360, 164],
        [470, 204],
        [600, 276],
        [790, 290]
      ]);
      for (let x = 30; x < 740; x += 38) {
        const y = l.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m), l[0])[1];
        g.strokeStyle = '#d9deec';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, 330);
        g.lineTo(x + 38, y + 30);
        g.stroke();
      }
      for (const [w, col] of [
        [16, '#b4bdd6'],
        [12, '#f5f7fc']
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.stroke(path(l, false));
      }
      cut(path(starPts(362, 124, 32, 5, 0.52, -Math.PI / 2 + 0.35)), '#f7f8fc', { edge: 5, lift: 4, rim: '#d5dae8' });
      cut(
        path([
          [-40, 312],
          [W + 40, 312],
          [W + 40, 460],
          [-40, 460]
        ]),
        '#eceff6',
        { edge: 4, rim: '#d5dae8' }
      );
      front(-20, 330, 130, 150, '#f3f5fa', '#e6eaf4', true);
      front(620, 330, 130, 150, '#f3f5fa', '#e6eaf4', true);
      put(backA, 320, 402, { shade: true });
      label('B', 'White, like all the fair: nobody notices it');
    });
    frame(W + 20, H + 20, () => {
      U = 96;
      sky('#1c2466', '#4a55ad');
      tiny(40, 41, 330);
      const l = curve([
        [-40, 420],
        [160, 376],
        [370, 356],
        [580, 376],
        [790, 430]
      ]);
      rails(l, 460, 1.3, 60);
      const [x, y, r] = [520, 186, 96],
        whole = starPts(x, y, r, 5, 0.5, -Math.PI / 2 + 0.2);
      glow(x, y, 230, '255,230,150', 0.5);
      cut(path(whole), '#eef1f8', { edge: 7, lift: 6 });
      for (const i of [0, 3, 4]) {
        const q = i * 2;
        g.fillStyle = '#ffc53d';
        g.fill(path([[x, y], whole[(q + 9) % 10], whole[q], whole[q + 1]]));
        g.fillStyle = '#ffdf86';
        g.fill(path([[x, y], whole[(q + 9) % 10], whole[q]]));
      }
      boat(300, 320, 0, {
        wagon: true,
        who: [
          [upF, -0.52, 0.12],
          [uni, 0.02, 0.2],
          [upA, 0.62, 0.2]
        ]
      });
      label('B', 'Each touch gives one point its gold back');
    });
    // C. it rides ahead of them
    frame(0, 2 * H + 40, () => {
      U = 72;
      sky('#1f286c', '#4a55ad');
      tiny(34, 31, 240);
      sea(330, 28, 2);
      const l = curve([
        [-40, 430],
        [120, 392],
        [300, 326],
        [470, 240],
        [600, 186],
        [790, 140]
      ]);
      rails(l, 440, 1.1, 52);
      cart(l, 0.74);
      riding(l, 0.36, {
        who: [
          [upF, -0.52, 0.12],
          [uni, 0.02, 0.14],
          [upA, 0.56, 0.18]
        ]
      });
      label('C', 'It fell into the little cart, and off that rolls');
    });
    frame(W + 20, 2 * H + 40, () => {
      U = 84;
      sky('#1c2466', '#4a55ad');
      tiny(40, 51, 260);
      sea(350, 26, 3);
      const l = curve([
        [-40, 420],
        [120, 330],
        [280, 262],
        [430, 244],
        [580, 262],
        [790, 370]
      ]);
      rails(l, 440, 1.1, 52);
      cart(l, 0.72, false);
      riding(l, 0.46, {
        who: [
          [upF, -0.52, 0.12],
          [uni, 0.02, 0.14],
          [upA, 0.5, 0.18]
        ]
      });
      g.strokeStyle = CREAM;
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (const a of [-2.1, -1.57, -1.04]) {
        g.beginPath();
        g.moveTo(476 + Math.cos(a) * 26, 196 + Math.sin(a) * 26);
        g.lineTo(476 + Math.cos(a) * 46, 196 + Math.sin(a) * 46);
        g.stroke();
      }
      g.strokeStyle = 'rgba(255,246,214,.8)';
      g.lineWidth = 4;
      g.setLineDash([2, 12]);
      g.stroke(
        soft(
          [
            [548, 168],
            [520, 92],
            [440, 76],
            [376, 100]
          ],
          false
        )
      );
      g.setLineDash([]);
      theStar(372, 104, 32, -0.4);
      label('C', 'They catch up. Bump! It tumbles into their boat');
    });
    return 3 * H + 40;
  }
};
const which = location.search.slice(1) || 'boat';
const TALL = { boat: 852, ride: 1910, fire: 852, star: 1288 };
c.width = 1500;
c.height = TALL[which];
window.ready = Math.round(SHEETS[which]());
