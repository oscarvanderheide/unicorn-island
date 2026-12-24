// One sweet from the bears' bakery on the candy island (sweetroad.js), drawn: on the road, on the party table (partytable.js).
//   a sweet = { paint: red, yellow, blue; air: how far it puffed up; len; choc; baked; spr: sprinkles }
const CREAM = '#f7f1e5',
  TAU = Math.PI * 2,
  mix = (a, b, k) => a + (b - a) * k;
/** paint mixes as paint does: red and yellow orange, blue and yellow green, red and blue violet */
const CORN = [
  [247, 227, 192],
  [232, 84, 96],
  [246, 203, 84],
  [242, 150, 66],
  [84, 164, 220],
  [168, 112, 204],
  [104, 188, 116],
  [138, 94, 84]
];
export function colourOf(p) {
  const m = Math.max(...p),
    s = Math.min(1, m / 0.55),
    [r, y, b] = p.map(v => (m ? (v / m) * s : 0));
  return [0, 1, 2].map(i =>
    Math.round(
      [0, 1, 2, 3, 4, 5, 6, 7].reduce(
        (q, k) => q + CORN[k][i] * (k & 1 ? r : 1 - r) * (k & 2 ? y : 1 - y) * (k & 4 ? b : 1 - b),
        0
      )
    )
  );
}
export const css = c => `rgb(${c.map(Math.round).join(',')})`;
export const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export const dark = (c, k) => c.map(v => v * (1 - k));
/** its outline round its own middle; u runs -1..1 along it */
export function outline(b, r) {
  const pts = [],
    n = 44,
    lx = r * (1 + 0.55 * b.len),
    ly = r * (1 - 0.2 * Math.min(1.6, b.len));
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU,
      puff = (1 + b.air * 0.15 * Math.cos(t * 6)) / (1 + b.air * 0.15);
    const x = Math.cos(t) * lx * puff,
      y = Math.sin(t) * ly * puff;
    pts.push([x, y + bend(b, x / lx, r)]);
  }
  return pts;
}
const bend = (b, u, r) => (b.len ? Math.sin(u * 3.4) * r * 0.34 * Math.min(1, b.len) : 0);
function trace(g, pts) {
  g.beginPath();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]);
  }
  const a = pts[0],
    b = pts[1];
  g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  g.closePath();
}
export const SPR = ['#fff6ea', '#ef6f8e', '#8fd0c2', '#f2ca62', '#8fbfe8'];
export function drawSweet(g, b, x, y, r, a = 0) {
  const base = dark(colourOf(b.paint), 0),
    bk = Math.min(1.6, b.baked),
    col = bk ? [mix(base[0], 190, 0.34 * bk), mix(base[1], 112, 0.4 * bk), mix(base[2], 48, 0.44 * bk)] : base,
    pts = outline(b, r),
    lx = r * (1 + 0.55 * b.len),
    ly = r * (1 - 0.2 * Math.min(1.6, b.len));
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.shadowColor = 'rgba(60,35,50,.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 3;
  trace(g, pts);
  g.lineJoin = 'round';
  g.lineWidth = 3;
  g.strokeStyle = CREAM;
  g.stroke();
  g.shadowColor = 'transparent';
  g.fillStyle = css(col);
  g.fill();
  g.save();
  trace(g, pts);
  g.clip();
  if (bk) {
    g.strokeStyle = css(dark(col, 0.24));
    g.lineWidth = r * 0.11;
    for (const u of b.len ? [-0.5, 0, 0.5] : [-0.35, 0.2]) {
      g.beginPath();
      g.moveTo(u * lx - r * 0.2, -ly * 0.75 + bend(b, u, r));
      g.lineTo(u * lx + r * 0.22, -ly * 0.1 + bend(b, u, r));
      g.stroke();
    }
  }
  if (b.choc > 0.04) {
    const k = Math.min(1, b.choc);
    g.fillStyle = '#7a4630';
    g.beginPath();
    g.moveTo(-lx * 1.4, -ly * 3);
    g.lineTo(lx * 1.4, -ly * 3);
    const m = 8;
    for (let i = m; i >= 0; i--) {
      const u = -1.25 + (2.5 * i) / m;
      g.lineTo(u * lx, mix(-1.1, 1.5, k) * ly + bend(b, u, r) + (i % 2 ? 0.26 * r : 0) * (k < 1 ? 1 : 0));
    }
    g.closePath();
    g.fill();
  }
  g.fillStyle = b.wet > 0 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.26)';
  g.beginPath();
  // (a round one's gleam stays where the light is while it rolls)
  if (b.len) g.ellipse(-lx * 0.36, -ly * 0.46 + bend(b, -0.36, r), r * 0.32, r * 0.13, -0.5, 0, TAU);
  else
    g.ellipse(
      -r * (0.36 * Math.cos(a) + 0.46 * Math.sin(a)),
      r * (0.36 * Math.sin(a) - 0.46 * Math.cos(a)),
      r * 0.26,
      r * 0.13,
      -0.5 - a,
      0,
      TAU
    );
  g.fill();
  for (const [u, v, c, q] of b.spr) {
    g.save();
    g.translate(u * lx * 0.86, v * ly * 0.8 + bend(b, u, r));
    g.rotate(q);
    g.fillStyle = SPR[c];
    g.fillRect(-r * 0.16, -r * 0.06, r * 0.32, r * 0.12);
    g.restore();
  }
  g.restore();
  g.restore();
}

