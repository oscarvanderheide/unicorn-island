// The paper kit for figures: paper grain, the shapes a pair of scissors makes, pieces that cast a small shadow on the
// piece below, and cutout(), which glues a drawing onto a white backing card.
// Every draw function is called twice by cutout(): once for the outline (g.colour false: no shadows, no ink) and once in colour.
// So anything that sticks out of the figure must be a piece(); ink() and line() only show inside the outline.

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
export const lerp = (a, b, t) => a + (b - a) * t;

/** a tileable sheet of paper: soft clouds of value noise plus little fibres, near white */
export function paperCanvas(size, seed, fibres = 900, contrast = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const R = rng(seed),
    img = g.createImageData(size, size),
    d = img.data;
  const octs = [
    [6, 0.34],
    [14, 0.26],
    [34, 0.2],
    [80, 0.12],
    [170, 0.08]
  ].map(([n, w]) => {
    const a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++) a[i] = R();
    return { n, w, a };
  });
  const sm = t => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0;
      for (const o of octs) {
        const fx = (x / size) * o.n,
          fy = (y / size) * o.n,
          ix = Math.floor(fx),
          iy = Math.floor(fy),
          tx = sm(fx - ix),
          ty = sm(fy - iy);
        const i0 = ix % o.n,
          i1 = (ix + 1) % o.n,
          j0 = (iy % o.n) * o.n,
          j1 = ((iy + 1) % o.n) * o.n;
        v += o.w * lerp(lerp(o.a[j0 + i0], o.a[j0 + i1], tx), lerp(o.a[j1 + i0], o.a[j1 + i1], tx), ty);
      }
      const k = (y * size + x) * 4,
        val = 238 + (v - 0.5) * 46 * contrast;
      d[k] = val + 3;
      d[k + 1] = val + 1;
      d[k + 2] = val - 4;
      d[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < fibres; i++) {
    const x = R() * size,
      y = R() * size,
      a = R() * Math.PI * 2,
      l = 3 + R() * 16;
    g.strokeStyle = R() < 0.6 ? `rgba(255,255,250,${0.35 * contrast})` : `rgba(110,90,70,${0.12 * contrast})`;
    g.lineWidth = 0.5 + R() * 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(a + 1) * l * 0.5,
      y + Math.sin(a + 1) * l * 0.5,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l
    );
    g.stroke();
  }
  return c;
}

/* ---------- shapes ---------- */
export const TAU = Math.PI * 2;
/** an ellipse */
export const E =
  (x, y, rx, ry, rot = 0) =>
  g => {
    g.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
    g.ellipse(x, y, rx, ry, rot, 0, TAU);
  };
/** a smooth closed shape through the midpoints of `pts` (the points pull the curve like a hand cutting round them) */
export const S = pts => g => {
  const n = pts.length,
    m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  g.moveTo(...m(n - 1));
  for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...m(i));
  g.closePath();
};
/** a rounded limb from (x1, y1) to (x2, y2), r1 thick at the start, r2 at the end */
export const C =
  (x1, y1, x2, y2, r1, r2 = r1) =>
  g => {
    const a = Math.atan2(y2 - y1, x2 - x1),
      q = Math.PI / 2;
    g.moveTo(x1 + Math.cos(a + q) * r1, y1 + Math.sin(a + q) * r1);
    g.arc(x1, y1, r1, a + q, a + 3 * q);
    g.arc(x2, y2, r2, a - q, a + q);
    g.closePath();
  };
export const U =
  (...bs) =>
  g =>
    bs.forEach(b => b(g));
/** a shape with straight cut edges (a crown, a star) */
export const P = pts => g => {
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.closePath();
};
/** one piece of paper: in colour it casts a soft shadow on what lies under it */
export function piece(g, col, build, lift = 1) {
  g.save();
  if (g.colour && lift) {
    g.shadowColor = 'rgba(70,45,50,.30)';
    g.shadowBlur = 3 + 2 * lift;
    g.shadowOffsetX = 1 + lift;
    g.shadowOffsetY = 1.5 + 1.5 * lift;
  }
  g.fillStyle = col;
  g.beginPath();
  build(g);
  g.fill();
  g.restore();
}
/** flat ink: eyes, cheeks, stripes (printed on, no thickness) */
export function ink(g, col, build) {
  if (!g.colour) return;
  g.save();
  g.fillStyle = col;
  g.beginPath();
  build(g);
  g.fill();
  g.restore();
}
export function line(g, col, w, pts) {
  if (!g.colour) return;
  g.save();
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.stroke();
  g.restore();
}
export function eye(g, x, y, r = 4.6) {
  ink(g, '#33262e', E(x, y, r * 0.86, r * 1.08));
  ink(g, '#fff', E(x + r * 0.3, y - r * 0.4, r * 0.32, r * 0.32));
}

/** a walk is WALK drawings (frames 1..WALK after the standing frame 0); s swings from -1 to 1 and back over one cycle of two steps */
export const WALK = 12;
export const swing = f => (f ? Math.sin(((f - 1) / WALK) * TAU) : 0);

/** Where drawing `v` of D ({ w, h, draw(g, v) }) has its foot, in the drawing's units:
 *    low   how far its lowest paper, its white rim along, is above the bottom of the card; under 0: it runs off the card
 *    pad   how much longer the card has to be below for the whole rim to be on it
 *  Every card maker asks this (treeCard and makeFigure in paper.js, cardField and standCard in cardfield.js), so whatever they
 *  make stands on its own lowest paper, and nobody types a height for it. Only the outline of the lower part is drawn, small */
const FEET = new WeakMap();
let probe = null;
export function footOf(D, v = 0, border = 5) {
  let by = FEET.get(D.draw);
  if (!by) FEET.set(D.draw, (by = new Map()));
  const key = v + '|' + border + '|' + D.w + '|' + D.h;
  if (by.has(key)) return by.get(key);
  probe = probe || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  // (a drawing may leave out what does not reach down to its foot and takes long: a thought's picture, bubble.js)
  probe.feet = true;
  const under = Math.ceil(D.h * 0.2),
    look = part => {
      const top = Math.floor(D.h * (1 - part)),
        // (half as wide is enough to see it)
        w = Math.ceil(D.w / 2),
        h = D.h - top + under,
        c = probe.canvas;
      // (one canvas for all: a new size for each drawing cost most of the time)
      if (c.width < w || c.height < h) {
        c.width = Math.max(c.width, w);
        c.height = Math.max(c.height, h);
      }
      probe.save();
      probe.clearRect(0, 0, w, h);
      probe.beginPath();
      probe.rect(0, 0, w, h);
      probe.clip();
      probe.scale(0.5, 1);
      probe.translate(0, -top);
      probe.colour = false;
      D.draw(probe, v);
      probe.restore();
      const d = new Uint32Array(probe.getImageData(0, 0, w, h).data.buffer);
      for (let i = d.length - 1; i >= 0; i--) if (d[i] >>> 24 > 128) return D.h - top - 1 - Math.floor(i / w);
      return null;
    },
    low = (look(0.12) ?? look(1) ?? border) - border,
    // (a pixel to spare: the rim's edge is soft)
    foot = { low, pad: Math.max(0, Math.ceil(2 - low)) };
  by.set(key, foot);
  return foot;
}

/* Three helpers are used again for every drawing. New ones each time were a thousand canvases in the first seconds on a new island, and though each was
   given back at once Safari took its time over the memory: that was the highest point of a whole trip. A large drawing, or one cut out while another is
   being drawn, still gets its own */
const HELP = { all: [], busy: false, most: 1024 * 1024 };
function helpers(W, H) {
  if (HELP.busy || W * H > HELP.most || !CanvasRenderingContext2D.prototype.reset) return null;
  while (HELP.all.length < 3) HELP.all.push(document.createElement('canvas').getContext('2d'));
  for (const g of HELP.all) {
    const c = g.canvas;
    // (a size of its own for each drawing would be a new canvas again)
    if (c.width < W || c.height < H) {
      c.width = Math.max(c.width, Math.ceil(W / 256) * 256);
      c.height = Math.max(c.height, Math.ceil(H / 256) * 256);
    } else g.reset();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
  }
  HELP.busy = true;
  return HELP.all;
}

/** how many pixels a drawing gets for each of its own units, where nobody asks for more: figures, trees, loose cards. On a phone a third more was not to be
 *  seen, and it was more than half of their memory. What the camera comes close to asks for its own (`res`) */
export const FINE = 5 / 6,
  FINE_CARD = 1.07;
/** draws a figure twice: its outline grown into a white backing card, then the pieces in colour, then paper grain */
export function cutout(w, h, draw, grain, S2 = 2, border = 5) {
  const W = w * S2,
    H = h * S2,
    // (a canvas has whole pixels)
    PW = Math.floor(W),
    PH = Math.floor(H),
    mk = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c;
    },
    help = helpers(PW, PH);
  try {
    return cutWith(help || [mk(), mk(), mk()].map(c => c.getContext('2d')), mk(), { W, H, PW, PH, draw, grain, S2, border });
  } finally {
    if (help) HELP.busy = false;
  }
}
function cutWith([sg, cg, mg], out, { W, H, PW, PH, draw, grain, S2, border }) {
  const shape = sg.canvas,
    col = cg.canvas,
    mask = mg.canvas,
    lay = (g, c, x, y) => PW && PH && g.drawImage(c, 0, 0, PW, PH, x, y, PW, PH);
  sg.scale(S2, S2);
  sg.colour = false;
  draw(sg);
  cg.scale(S2, S2);
  cg.colour = true;
  draw(cg);
  // the backing card: the outline grown by `border` all round (a union of shifted copies)
  const r = border * S2;
  lay(mg, shape, 0, 0);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    lay(mg, shape, Math.cos(a) * r, Math.sin(a) * r);
  }
  const o = out.getContext('2d');
  lay(o, mask, 0, 0);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = '#f7f1e5';
  o.fillRect(0, 0, W, H);
  o.globalCompositeOperation = 'source-over';
  lay(o, col, 0, 0);
  if (grain) {
    o.globalCompositeOperation = 'multiply';
    o.drawImage(grain, 0, 0, Math.min(grain.width, W * 0.8), Math.min(grain.height, H * 0.8), 0, 0, W, H);
  }
  o.globalCompositeOperation = 'destination-in';
  lay(o, mask, 0, 0);
  // (given back now: Safari keeps a canvas nobody uses for many seconds, and thousands of these filled an iPhone's memory)
  if (!HELP.all.includes(sg)) for (const c of [shape, col, mask]) c.width = c.height = 0;
  return out;
}
