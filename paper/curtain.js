// The curtains open on the game (Oscar, 2026-11-29: "when the game starts can we have like thick red curtains open to
// 'reveal' the game"; 2026-11-30: "should be like paper style and not just horizontally sliding but like they are
// pushed to the side in the middle and at the top they bend").
// Two drapes of folded red sugar paper under a scalloped valance, drawn on a canvas over the page. A plain script, run
// as soon as the page is parsed so they hang closed from the first paint while the world is built; the module after
// paper.js calls openCurtain(). Opening: a gold tie gathers each drape at its waist and pulls it to the side, so its
// inner edge bends from the top in an arch, and the hem lifts a little; they hold a moment, then the whole curtain
// flies up out of sight and is taken off the page.
(() => {
  const cv = document.getElementById('curtain');
  if (!cv) return;
  const g = cv.getContext('2d');
  const RED = ['#c94f5f', '#b44356'],
    CREST = '#dc6c7a',
    GOLD = '#e6b748',
    GOLD2 = '#cf9c35',
    VAL = '#a33a4c',
    CREAM = '#fcf8f1';
  const FOLDS = 8;
  let W = 0,
    H = 0,
    dpr = 1,
    grain = null;

  // a little sheet of paper grain (soft blotches and fibres, near white), laid over every piece with multiply
  function makeGrain() {
    const n = 192,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const q = c.getContext('2d');
    let s = 7;
    const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const img = q.createImageData(n, n),
      d = img.data,
      m = 12,
      a = Array.from({ length: m * m }, R);
    const sm = t => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const fx = (x / n) * m,
          fy = (y / n) * m,
          ix = fx | 0,
          iy = fy | 0,
          tx = sm(fx - ix),
          ty = sm(fy - iy);
        const at = (i, j) => a[(j % m) * m + (i % m)];
        const v =
          (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) +
          (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
        const k = (y * n + x) * 4,
          val = 236 + (v - 0.5) * 30 + (R() - 0.5) * 14;
        d[k] = val + 3;
        d[k + 1] = val + 1;
        d[k + 2] = val - 3;
        d[k + 3] = 255;
      }
    q.putImageData(img, 0, 0);
    for (let i = 0; i < 260; i++) {
      const x = R() * n,
        y = R() * n,
        t = R() * 6.3,
        l = 3 + R() * 12;
      q.strokeStyle = R() < 0.6 ? 'rgba(255,255,250,.4)' : 'rgba(110,90,70,.14)';
      q.lineWidth = 0.6;
      q.beginPath();
      q.moveTo(x, y);
      q.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l);
      q.stroke();
    }
    return g.createPattern(c, 'repeat');
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }

  // one piece of paper: a soft shadow on what lies under it, then the grain on top of the colour
  function piece(col, path, lift = 1) {
    g.save();
    g.shadowColor = 'rgba(60,30,40,.38)';
    g.shadowBlur = (4 + 3 * lift) * dpr;
    g.shadowOffsetX = (1.5 + 1.5 * lift) * dpr;
    g.shadowOffsetY = (2 + 2 * lift) * dpr;
    g.fillStyle = col;
    g.fill(path);
    g.restore();
    paperOn(path);
  }
  function paperOn(path) {
    g.save();
    g.clip(path);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = grain;
    g.fillRect(-W, -H, 3 * W, 3 * H);
    g.restore();
  }

  const cub = (a, b, c, d, t) => {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  };

  /* One drape, the left one (the right is drawn mirrored). p: 0 hanging closed, 1 tied back. sway: how much it moves now. */
  function drape(p, sway, time) {
    const out = -14,
      top = 0,
      yTie = H * 0.6,
      hem = H + 4;
    const xTop = W / 2 + 10 - p * W * 0.08,
      xTie = W / 2 + 10 - p * (W / 2 - W * 0.1),
      xBot = W / 2 + 10 - p * (W / 2 - W * 0.19);
    const lift = p * H * 0.07; // (the inner corner of the hem rises as it is pulled)
    // the inner edge, top to hem: it falls nearly straight from the top, bends out to the tie, flares below it
    const inner = [];
    const N1 = 22,
      N2 = 14;
    for (let i = 0; i <= N1; i++) {
      const t = i / N1;
      inner.push([cub(xTop, xTop, xTie + (xTop - xTie) * 0.12, xTie, t), cub(top, yTie * 0.38, yTie * 0.82, yTie, t)]);
    }
    for (let i = 1; i <= N2; i++) {
      const t = i / N2;
      inner.push([
        cub(xTie, xTie, xBot, xBot, t),
        cub(yTie, yTie + (hem - yTie) * 0.35, hem - (hem - yTie) * 0.2, hem - lift, t)
      ]);
    }
    // a fold line u (0 at the outer edge, 1 at the inner): the inner edge squeezed towards the outer one; the hem
    // follows the lift so the bottom slopes up to the inner corner
    const fold = u =>
      inner.map(([x, y], k) => {
        const v = y / H,
          w = Math.sin(v * 7 + u * 9 + time * 3) * sway * 6 * u;
        const yy = k === inner.length - 1 ? hem - lift * u * u : y;
        return [out + (x - out) * u + w, yy];
      });
    const lines = [];
    for (let i = 0; i <= FOLDS; i++) lines.push(fold(i / FOLDS));
    const strip = (a, b, ov) => {
      // the piece between fold lines a and b (b a little wider to overlap), with a rounded bottom
      const L = lines[a],
        Rr = lines[b],
        P = new Path2D();
      P.moveTo(L[0][0] - ov, -10);
      for (const [x, y] of L) P.lineTo(x - ov, y);
      const l = L[L.length - 1],
        r = Rr[Rr.length - 1],
        drop = 10 + 8 * (1 - p);
      P.bezierCurveTo(l[0], l[1] + drop, r[0], r[1] + drop, r[0] + ov, r[1]);
      for (let k = Rr.length - 1; k >= 0; k--) P.lineTo(Rr[k][0] + ov, Rr[k][1]);
      P.lineTo(Rr[0][0] + ov, -10);
      P.closePath();
      return P;
    };
    // the folds, inner to outer so each casts its shadow onto the one inside it
    for (let i = FOLDS - 1; i >= 0; i--) {
      const P = strip(i, i + 1, 1.5);
      piece(RED[i % 2], P, i === FOLDS - 1 ? 2 : 1);
      // a lighter crest glued down the middle of every other fold, and the gold hem along the bottom
      g.save();
      g.clip(P);
      if (i % 2 === 0) {
        const a = lines[i].map((q, k) => [q[0] + (lines[i + 1][k][0] - q[0]) * 0.34, q[1]]),
          b = lines[i].map((q, k) => [q[0] + (lines[i + 1][k][0] - q[0]) * 0.58, q[1]]);
        const C = new Path2D();
        C.moveTo(a[0][0], -10);
        for (const q of a) C.lineTo(...q);
        C.lineTo(b[b.length - 1][0], b[b.length - 1][1] + 30);
        for (let k = b.length - 1; k >= 0; k--) C.lineTo(...b[k]);
        C.lineTo(b[0][0], -10);
        C.closePath();
        g.fillStyle = CREST;
        g.fill(C);
      }
      const l = lines[i][lines[i].length - 1],
        r = lines[i + 1][lines[i + 1].length - 1],
        band = Math.max(9, H * 0.028);
      const B = new Path2D();
      B.moveTo(l[0] - 30, l[1] - band);
      B.lineTo(r[0] + 30, r[1] - band);
      B.lineTo(r[0] + 30, H + 60);
      B.lineTo(l[0] - 30, H + 60);
      B.closePath();
      g.shadowColor = 'rgba(60,30,40,.3)';
      g.shadowBlur = 3 * dpr;
      g.shadowOffsetY = -1.5 * dpr;
      g.fillStyle = GOLD;
      g.fill(B);
      g.restore();
    }
    // the tie: a gold band round the waist and a tassel hanging from its inner end
    if (p > 0.05) {
      const k = Math.min(1, (p - 0.05) / 0.3),
        wx = xTie + 4,
        wy = yTie,
        th = Math.max(10, H * 0.03) * k;
      const T = new Path2D();
      T.moveTo(out, wy - th * 0.9);
      T.quadraticCurveTo((out + wx) / 2, wy + th * 0.6, wx, wy - th * 0.5);
      T.lineTo(wx, wy + th * 0.5);
      T.quadraticCurveTo((out + wx) / 2, wy + th * 1.7, out, wy + th * 0.2);
      T.closePath();
      piece(GOLD, T, 1.5);
      const s = Math.max(14, H * 0.045) * k,
        tx = wx - s * 0.2,
        ty = wy + th * 0.3;
      const tas = new Path2D();
      tas.moveTo(tx - s * 0.18, ty + s * 0.5);
      tas.lineTo(tx + s * 0.18, ty + s * 0.5);
      tas.lineTo(tx + s * 0.42, ty + s * 1.7);
      tas.quadraticCurveTo(tx, ty + s * 1.85, tx - s * 0.42, ty + s * 1.7);
      tas.closePath();
      piece(GOLD2, tas, 1.2);
      g.save();
      g.clip(tas);
      g.strokeStyle = 'rgba(120,80,20,.45)';
      g.lineWidth = 1.2;
      for (let j = -3; j <= 3; j++) {
        g.beginPath();
        g.moveTo(tx + j * s * 0.05, ty + s * 0.55);
        g.lineTo(tx + j * s * 0.12, ty + s * 1.9);
        g.stroke();
      }
      g.restore();
      const knob = new Path2D();
      knob.arc(tx, ty + s * 0.35, s * 0.3, 0, 6.283);
      piece(GOLD, knob, 1.4);
    }
  }

  function valance(time) {
    const h = Math.max(44, Math.min(H * 0.15, 110)),
      r = Math.max(16, Math.min(W / 22, h * 0.42)),
      n = Math.ceil(W / (2 * r)) + 1;
    const base = h - r * 0.5,
      P = new Path2D();
    P.moveTo(-20, -20);
    P.lineTo(W + 20, -20);
    P.lineTo(W + 20, base);
    for (let i = n; i >= 0; i--) {
      const cx = i * 2 * r - r * 0.5;
      P.lineTo(cx + r, base);
      P.arc(cx, base, r, 0, Math.PI);
    }
    P.lineTo(-20, base);
    P.closePath();
    piece(VAL, P, 2.5);
    const band = new Path2D();
    band.rect(-20, base - r * 0.62, W + 40, r * 0.34);
    piece(GOLD, band, 0.8);
    for (let i = 0; i <= n; i++) {
      const d = new Path2D();
      d.arc(i * 2 * r - r * 0.5, base + r * 0.45, r * 0.17, 0, 6.283);
      piece(CREAM, d, 0.6);
    }
    const rod = new Path2D();
    rod.rect(-20, -20, W + 40, 20 + h * 0.16);
    piece('#7a5a3e', rod, 1);
  }

  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const settle = t => {
    const c = 1.25;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  }; // (a little past, and back)

  function draw(p, rise, sway, time) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr, 0, 0, dpr, 0, -rise * (H + 40) * dpr);
    g.save();
    drape(p, sway, time);
    g.restore();
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    drape(p, sway, time + 1.7);
    g.restore();
    valance(time);
  }

  size();
  grain = makeGrain();
  draw(0, 0, 0, 0);
  addEventListener('resize', () => {
    if (!cv.isConnected) return;
    size();
    if (!opening) draw(0, 0, 0, 0);
  });

  const GATHER = 2.1,
    HOLD = 0.75,
    RISE = 1.1;
  let opening = false;
  function frame(t0) {
    const t = (performance.now() - t0) / 1000;
    const pg = Math.min(1, t / GATHER),
      p = settle(ease(pg));
    const sway = Math.sin(Math.min(1, t / (GATHER + HOLD)) * Math.PI);
    const rt = Math.max(0, Math.min(1, (t - GATHER - HOLD) / RISE)),
      rise = rt * rt * (3 - 2 * rt) * rt;
    draw(p, rise, sway, t);
    if (rt < 1) requestAnimationFrame(() => frame(t0));
    else cv.remove();
  }
  window.openCurtain = () => {
    if (opening || !cv.isConnected) return;
    opening = true;
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => frame(performance.now()), 450)));
  };
  window.__curtainAt = (p, rise = 0) => draw(p, rise, 0, 0); // (for a look at one moment while testing)
})();
