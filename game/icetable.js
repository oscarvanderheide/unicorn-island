// Soft ice she makes herself, at the ice cream house of the fair (docs/islands/regenboog-icecream.md): what an ice cream is, how it
// flows and how it is drawn, large at the counter (icebar.js) and small in her hand (fair-ice.js).
// The measure of an ice cream: the middle of the cone's mouth is (0, 0), up is minus.
//   ice = { cone, runs: [{ c, c2, pts: [[x, y], ...] }], bits: [[x, y, colour, turn]], dips: [{ n, y }], tops: [[kind, x, y, turn]] }
//   c2: two flavours wound together. A dip: chocolate over the first `n` runs, from height y up
export const FLAVOURS = ['#f4a6c4', '#fbeecb', '#9ed9cf', '#8d6248', '#bba6ea', '#f2b65c'];
export const SHADE = ['#dd84a9', '#e6d3a4', '#7cc0b4', '#6f4a35', '#a08ad6', '#dc9a3c'],
  BITS = ['#e2736f', '#f2c65c', '#8fc3e0', '#fcf8f1', '#8fbf6a'],
  TAU = Math.PI * 2,
  R = 17,
  MOUTH = 60;
export const TALL = 235;
export const fresh = (cone = 0) => ({ cone, runs: [], bits: [], dips: [], tops: [] });

/** the ice as it runs out of the spout: it winds from side to side by itself, narrower the higher it gets */
export function flow(ice) {
  const COL = 6,
    N = 60,
    // how high the ice is above each strip of the mouth; null: nothing to lie on
    high = Array.from({ length: N }, (_, i) => (Math.abs((i - N / 2) * COL) <= MOUTH ? 0 : null)),
    at = x => Math.round(x / COL + N / 2);
  let snap = high.slice(),
    u = 0,
    way = 1,
    run = null,
    last = null,
    side = 0;
  const top = x => {
    let h = null;
    for (let i = at(x - 14); i <= at(x + 14); i++) if (snap[i] != null) h = Math.max(h ?? 0, snap[i]);
    return h;
  };
  return {
    /** the highest point */
    top: () => Math.max(...high.filter(h => h != null)),
    last: () => last,
    /** one step of ice in flavour c, the spout above x: 'on' the ice, 'past' it (it drops), or 'full' */
    step(c, x, dt, c2 = null) {
      const h0 = top(x),
        amp = Math.max(5, 50 * (1 - (h0 ?? 0) / (TALL + 12)));
      if (h0 != null && h0 > TALL) return 'full';
      u += (dt * 300) / (2 * amp + 26);
      const px = x + way * (Math.min(1, u) * 2 - 1) * amp,
        h = top(px);
      if (h == null || Math.abs(px) > 125) {
        if (u >= 1) turn();
        run = null;
        return 'past';
      }
      const y = -(h + 7 + 9 * Math.min(1, u));
      if (!run || run.c !== c || run.c2 !== c2) {
        const from = run && last;
        run = { c, c2, pts: from ? [last] : [] };
        ice.runs.push(run);
      }
      run.pts.push((last = [px, y]));
      for (let i = at(px - 12); i <= at(px + 12); i++) if (i >= 0 && i < N) high[i] = Math.max(high[i] ?? 0, h + 21);
      side = way;
      if (u >= 1) turn();
      return 'on';
    },
    side: () => side
  };
  function turn() {
    u = 0;
    way = -way;
    snap = high.slice();
    // (round the back, unseen, and on in front one lap higher)
    run = null;
  }
}

const path = (g, pts, dx = 0, dy = 0) => {
  g.beginPath();
  g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
  for (const [x, y] of pts.slice(1)) g.lineTo(x + dx, y + dy);
  if (pts.length === 1) g.lineTo(pts[0][0] + dx + 0.1, pts[0][1] + dy);
};
export const coneBuild = kind => g => {
  if (kind) {
    // (a paper cup)
    g.moveTo(-66, -6);
    g.lineTo(66, -6);
    g.lineTo(48, 92);
    g.lineTo(-48, 92);
  } else {
    g.moveTo(-64, -4);
    g.lineTo(64, -4);
    g.lineTo(9, 122);
    g.quadraticCurveTo(0, 132, -9, 122);
  }
  g.closePath();
};
export function drawCone(g, kind) {
  g.save();
  g.beginPath();
  coneBuild(kind)(g);
  g.fillStyle = kind ? '#fcf8f1' : '#e2b46a';
  g.fill();
  g.clip();
  if (kind)
    for (let i = -3; i <= 3; i += 2) {
      g.fillStyle = '#e2736f';
      g.beginPath();
      g.moveTo(i * 19 - 9.5, -8);
      g.lineTo(i * 19 + 9.5, -8);
      g.lineTo(i * 14 + 7, 94);
      g.lineTo(i * 14 - 7, 94);
      g.fill();
    }
  else {
    g.strokeStyle = '#c79346';
    g.lineWidth = 4;
    for (let i = -7; i < 8; i++)
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(i * 26, -10);
        g.lineTo(i * 26 + s * 72, 134);
        g.stroke();
      }
  }
  g.restore();
}
/** the whole ice cream; `tip`: let go, with its little curl on top; `rim`: on a white card */
export function drawIce(g, ice, { tip = true, rim = 0, cone = true } = {}) {
  g.save();
  g.lineCap = g.lineJoin = 'round';
  const end = ice.runs.length && ice.runs[ice.runs.length - 1],
    [ex, ey] = end ? end.pts[end.pts.length - 1] : [0, 0],
    curl = () => {
      g.beginPath();
      g.moveTo(ex - 15, ey - 3);
      g.bezierCurveTo(ex - 11, ey - 20, ex - 5, ey - 24, ex + 3, ey - 40);
      g.quadraticCurveTo(ex + 13, ey - 34, ex + 11, ey - 23);
      g.quadraticCurveTo(ex + 17, ey - 14, ex + 15, ey - 2);
      g.closePath();
    };
  if (rim) {
    g.strokeStyle = g.fillStyle = '#f7f1e5';
    if (cone) {
      g.lineWidth = rim * 2;
      g.beginPath();
      coneBuild(ice.cone)(g);
      g.stroke();
    }
    g.lineWidth = R * 2 + rim * 2;
    for (const r of ice.runs) (path(g, r.pts), g.stroke());
    if (end && tip) ((g.lineWidth = rim * 2), curl(), g.stroke());
    for (const [kind, x, y, a] of ice.tops) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.lineWidth = rim * 2;
      g.beginPath();
      if (kind === 'kers') g.arc(0, 1, 16, 0, TAU);
      else g.rect(-10, -44, 19, 58);
      g.stroke();
      g.restore();
    }
  }
  if (cone) drawCone(g, ice.cone);
  const dips = [...ice.dips];
  ice.runs.forEach((r, i) => {
    ribbon(g, r.pts, SHADE[r.c2 ?? r.c], FLAVOURS[r.c], r.c2 == null ? null : FLAVOURS[r.c2]);
    if (r === end && tip) {
      curl();
      g.fillStyle = FLAVOURS[end.c];
      g.fill();
    }
    while (dips.length && dips[0].n === i + 1) shell(dips.shift(), r === end && tip);
  });
  for (const [x, y, c, a] of ice.bits) bit(g, x, y, c, a);
  for (const [kind, x, y, a] of ice.tops) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    TOPS[kind](g);
    g.restore();
  }
  g.restore();
  /** the chocolate: it goes round every winding above its edge, and the edge hangs down in drips */
  function shell(d, all) {
    g.save();
    g.beginPath();
    g.moveTo(-220, -420);
    g.lineTo(-220, d.y);
    for (let i = -10; i < 11; i++) {
      const x = i * 14,
        down = DRIPS[(i + 20) % DRIPS.length];
      g.quadraticCurveTo(x, d.y + down * 2, x + 7, d.y + down * 0.35);
    }
    g.lineTo(220, -420);
    g.closePath();
    g.clip();
    for (const r of ice.runs.slice(0, d.n)) ribbon(g, r.pts, '#4b2c20', '#6b4030', null, 'rgba(255,240,220,.34)');
    if (all) {
      curl();
      g.fillStyle = '#6b4030';
      g.fill();
    }
    g.restore();
  }
}
const DRIPS = [3, 15, 6, 22, 4, 11, 19];
/** one winding: its shade below, the ridges the star of the spout makes in it, and a second flavour in its lower half */
function ribbon(g, pts, shade, col, col2, shine = 'rgba(255,255,255,.38)') {
  const at = (w, c, dy) => {
    g.lineWidth = w;
    g.strokeStyle = c;
    path(g, pts, 0, dy);
    g.stroke();
  };
  at(R * 2, shade, 3);
  at(R * 2 - 5, col, -1);
  if (col2) at(R - 1, col2, 6);
  g.globalAlpha = 0.45;
  at(2.6, shade, 4);
  g.globalAlpha = 1;
  at(3.4, shine, -9);
}
/** what goes on top of it: a cherry, a wafer */
export const TOPS = {
  kers(g) {
    g.strokeStyle = '#6f8f4a';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -12);
    g.quadraticCurveTo(3, -30, 14, -36);
    g.stroke();
    g.fillStyle = '#b93a4c';
    g.beginPath();
    g.arc(0, 2, 17, 0, TAU);
    g.fill();
    g.fillStyle = '#dc5263';
    g.beginPath();
    g.arc(-1, 0, 15, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.beginPath();
    g.ellipse(-7, -6, 3.4, 5, 0.6, 0, TAU);
    g.fill();
  },
  wafel(g) {
    g.fillStyle = '#c8924a';
    g.beginPath();
    g.roundRect(-10, -44, 20, 60, 4);
    g.fill();
    g.fillStyle = '#e8bd78';
    g.beginPath();
    g.roundRect(-10, -45, 17, 58, 4);
    g.fill();
    g.strokeStyle = '#c8924a';
    g.lineWidth = 2;
    for (let y = -36; y < 12; y += 9) {
      g.beginPath();
      g.moveTo(-9, y);
      g.lineTo(6, y);
      g.stroke();
    }
  }
};
export function bit(g, x, y, c, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = BITS[c];
  g.lineCap = 'round';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-5, 0);
  g.lineTo(5, 0);
  g.stroke();
  g.restore();
}
/** a lick off the top of it: a third of what there was at first (`whole`: how high). False when nothing is left */
export function lick(ice, whole) {
  const top = heightOf(ice) - whole / 3 - 1,
    old = ice.runs;
  for (const r of old) r.pts = r.pts.filter(p => -p[1] <= top);
  ice.runs = old.filter(r => r.pts.length);
  ice.dips = ice.dips
    .map(d => ({ n: old.slice(0, d.n).filter(r => r.pts.length).length, y: d.y }))
    .filter(d => d.n && -d.y < top);
  ice.bits = ice.bits.filter(b => -b[1] <= top + 8);
  ice.tops = ice.tops.filter(b => -b[2] <= top + 8);
  return ice.runs.length > 0;
}
export const heightOf = ice => ice.runs.reduce((h, r) => r.pts.reduce((m, p) => Math.max(m, -p[1]), h), 0);
/** its colours, from the top down, each once */
export const coloursOf = ice => [
  ...new Set([
    ...(ice.dips.length ? ['#6b4030'] : []),
    ...ice.runs.flatMap(r => (r.c2 == null ? [FLAVOURS[r.c]] : [FLAVOURS[r.c2], FLAVOURS[r.c]])).reverse()
  ])
];

/** one made ahead, for the machine in the window and the buttons: a list of [flavour, seconds, where the spout goes from, to] */
export function made(cone, plan, bits = 0) {
  const ice = fresh(cone),
    f = flow(ice);
  for (const [c, secs, a = 0, b = a] of plan)
    for (let t = 0; t < secs; t += 1 / 60) f.step(c, a + ((b - a) * t) / secs, 1 / 60);
  const pts = ice.runs.flatMap(r => r.pts);
  for (let i = 0; i < bits; i++) {
    const [x, y] = pts[Math.floor(((i * 0.618) % 1) * pts.length)];
    ice.bits.push([x + ((i * 7) % 17) - 8, y + ((i * 5) % 13) - 6, i % 5, i * 1.9]);
  }
  return ice;
}
