// The bakery's cake game (Oscar, 2026-11-30: "in the meadow the bakery house should have a sort of game where we can make
// our own cake. pixel art version had some thing like this": js/act-bakkerij.js). A tap on the bakery: she goes to its door,
// it opens, and a big paper sheet opens over the game, as the shop's does. No words:
//   left     the cake stand, the cake growing on it, cut from paper like the figures
//   right    three rows of round cards: the layers (five flavours; three at most, each smaller, dropping onto the last),
//            the icing (six pots; it runs over the top and drips down) and the things to put on (strawberries, cherries,
//            hearts, stars, sprinkles, candles, flowers). A tap on one of those drops one onto the top at once and picks it;
//            then a tap on the cake puts another just there
//   the bin  starts again; the green tick: done. The sheet closes and her cake hops out of the door to the long table in the
//            yard, onto the next empty stand (yardfeast.js). Only with no stand free it stands on a little table by the door:
//            a tap on it and she takes a bite, her baby too, crumbs fly, until it is all gone
//   closing  the round ✕, a tap beside the sheet, or Escape (her cake, if any, is still put out)
import { piece, ink, line, E, S as Sh, C, U, P, rng } from './cut.js';

export const FLAVOURS = [
  ['#f4a6c4', '#f8c6d8'],
  ['#9a6a4c', '#b07f5e'],
  ['#f6e3a8', '#fbefc8'],
  ['#b9a3e0', '#cdbcea'],
  ['#f2d86b', '#f7e79a']
]; // strawberry, chocolate, vanilla, blueberry, lemon: side, top
export const ICINGS = ['#f48fb8', '#fcf8f1', '#7a4a34', '#9ed9cf', '#a6cdf0', '#c9b4ee'];
export const TOPS = ['aardbei', 'kers', 'hart', 'ster', 'spikkels', 'kaars', 'bloem'];
const CREAM = '#fbf3e6',
  SPRINKLES = ['#e8524f', '#f2a64a', '#f2d86b', '#8fd0a0', '#7fb6e8', '#b9a3e0', '#fcf8f1'];

/* ---------- the drawing (in a 220 × 250 space: the table at the bottom, the stand, the cake) ---------- */
const CX = 110,
  LW = [146, 114, 86],
  LH = [40, 34, 30],
  BASE = 184;
/** where each layer is: [left, top, right, bottom] */
function layerBoxes(cake) {
  const out = [];
  let b = BASE;
  cake.layers.forEach((f, i) => {
    const w = LW[i],
      h = LH[i],
      dy = cake.drop && i === cake.layers.length - 1 ? cake.drop : 0;
    out.push([CX - w / 2, b - h + dy, CX + w / 2, b + dy]);
    b -= h;
  });
  return out;
}
export const cakeTop = cake => {
  const bx = layerBoxes(cake);
  return bx.length ? bx[bx.length - 1] : null;
};
/** is a point (drawing units) on the cake? */
export function onCake(cake, x, y) {
  return layerBoxes(cake).some(([l, t, r, b]) => x >= l - 2 && x <= r + 2 && y >= t - 10 && y <= b + 6);
}
/** a spot on the top of the cake, for a thing dropped on without aiming */
export function spotOnTop(cake, R = Math.random) {
  const t = cakeTop(cake);
  if (!t) return null;
  const w = t[2] - t[0];
  return [CX + (R() - 0.5) * w * 0.72, t[1] + (R() - 0.5) * 9];
}

function rounded(l, t, r, b, k = 6) {
  return g => {
    g.moveTo(l + k, t);
    g.lineTo(r - k, t);
    g.quadraticCurveTo(r, t, r, t + k);
    g.lineTo(r, b - k);
    g.quadraticCurveTo(r, b, r - k, b);
    g.lineTo(l + k, b);
    g.quadraticCurveTo(l, b, l, b - k);
    g.lineTo(l, t + k);
    g.quadraticCurveTo(l, t, l + k, t);
    g.closePath();
  };
}
const star = (x, y, r1, r2) =>
  P(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? r2 : r1;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    })
  );

/** one thing on the cake, its middle at x, y */
export function drawTop(g, kind, x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (kind === 'aardbei') {
    piece(
      g,
      '#e8524f',
      Sh([
        [0, 10],
        [-9, -1],
        [-6, -8],
        [6, -8],
        [9, -1]
      ]),
      0.7
    );
    piece(
      g,
      '#6fae5c',
      P([
        [-6, -8],
        [-2, -12],
        [0, -8],
        [2, -12],
        [6, -8],
        [0, -5]
      ]),
      0.4
    );
    for (const [a, b] of [
      [-3, -2],
      [3, -1],
      [0, 3],
      [-4, 3],
      [4, 4]
    ])
      ink(g, '#f7e1a0', E(a, b, 1, 1.3));
  } else if (kind === 'kers') {
    line(g, '#4f7a3e', 1.6, [
      [0, -5],
      [3, -11],
      [6, -15]
    ]);
    piece(g, '#c9344a', E(0, 0, 6.5, 6.5), 0.7);
    ink(g, 'rgba(255,255,255,.6)', E(-2.2, -2.4, 1.8, 1.4));
  } else if (kind === 'hart')
    piece(
      g,
      '#f06f9a',
      U(
        E(-4, -2, 5.2, 5.2),
        E(4, -2, 5.2, 5.2),
        P([
          [-8.8, 0],
          [8.8, 0],
          [0, 9.5]
        ])
      ),
      0.7
    );
  else if (kind === 'ster') piece(g, '#f2c65c', star(0, 0, 10, 4.4), 0.7);
  else if (kind === 'spikkels') {
    const R = rng(Math.round(x * 31 + y * 17) + 5);
    for (let i = 0; i < 6; i++) {
      const a = R() * 6.28,
        px = (R() - 0.5) * 16,
        py = (R() - 0.5) * 8;
      piece(
        g,
        SPRINKLES[Math.floor(R() * SPRINKLES.length)],
        C(px - Math.cos(a) * 2.6, py - Math.sin(a) * 2.6, px + Math.cos(a) * 2.6, py + Math.sin(a) * 2.6, 1.3),
        0.3
      );
    }
  } else if (kind === 'kaars') {
    piece(g, '#9ed9cf', rounded(-2.8, -20, 2.8, 2, 2), 0.6);
    for (const k of [-15, -8, -1])
      ink(
        g,
        '#f4a6c4',
        P([
          [-2.8, k],
          [2.8, k - 3],
          [2.8, k - 1],
          [-2.8, k + 2]
        ])
      );
    line(g, '#4b3d3d', 1, [
      [0, -20],
      [0, -23]
    ]);
    piece(
      g,
      '#f2a64a',
      Sh([
        [0, -33],
        [3.6, -26],
        [0, -22],
        [-3.6, -26]
      ]),
      0.3
    );
    ink(g, '#fff3c4', E(0, -26, 1.5, 2.6));
  } else if (kind === 'bloem') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 - Math.PI / 2;
      piece(g, '#fcf8f1', E(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 3.8, 3.8), 0.5);
    }
    piece(g, '#f2c65c', E(0, 0, 3, 3), 0.3);
  }
  g.restore();
}

/** a cake with slices cut out of it: `cake.cut` (0 .. 1) of it is gone, one straight wedge that opens at the front and grows
 *  round the back. The two cuts go to the middle and show what is inside: sponge, cream, icing. Angles are seen from above,
 *  0 towards us, to the right */
const FROM = -0.62;
function drawCut(g, cake, boxes) {
  const TAU = 6.2832,
    to = FROM + cake.cut * TAU,
    // (round the rim from a to b)
    arc = (w, h, y, a, b) =>
      Array.from({ length: 17 }, (_, i) => {
        const q = a + ((b - a) * i) / 16;
        return [CX + Math.sin(q) * w, y + Math.cos(q) * h];
      }),
    // (what is left of its outside, as far as we see it)
    walls = [
      [to, TAU / 4],
      [Math.max(-TAU / 4, to - TAU), FROM]
    ].filter(([a, b]) => b - a > 0.03),
    cuts = [FROM, to].filter((q, i) => (i ? Math.sin(q) > 0.03 && q < TAU / 2 : true)),
    band = (w, h, y0, y1, a, b) => P([...arc(w, h, y0, a, b), ...arc(w, h, y1, a, b).reverse()]),
    side = (w, h, y0, y1, q) => {
      const x = CX + Math.sin(q) * w,
        d = Math.cos(q) * h;
      return P([
        [CX, y0],
        [x, y0 + d],
        [x, y1 + d],
        [CX, y1]
      ]);
    },
    iced = cake.icing != null ? ICINGS[cake.icing] : null;
  boxes.forEach(([l, t, r, b], i) => {
    const [out, top] = FLAVOURS[cake.layers[i]],
      w = (r - l) / 2,
      m = t + (b - t) * 0.45,
      last = i === boxes.length - 1;
    for (const q of cuts) {
      piece(g, out, side(w, 7, t, b, q), 0.5);
      // (the crumb inside is lighter than the crust)
      ink(g, 'rgba(255,248,230,.42)', side(w - 3, 7, t, b - 2, q));
      ink(g, CREAM, side(w - 1, 7, m, m + 5, q));
      if (last && iced) ink(g, iced, side(w, 7, t, t + 5, q));
    }
    for (const [a, z] of walls) {
      piece(g, out, band(w, 7, t, b, a, z), 0.8);
      ink(g, CREAM, band(w, 7, m, m + 5, a, z));
    }
    const lid = (rw, rh) => P([[CX, t], ...arc(rw, rh, t, to, FROM + TAU)]);
    if (!last || !iced) return piece(g, top, lid(w, 7), 0.4);
    // the icing, with the drips where there is still a side to run down
    const R = rng(cake.seed || 7);
    for (const [a, z] of walls) piece(g, iced, band(w + 1, 7.5, t, t + 7, a, z), 0.4);
    for (let x = l + 6; x < r - 4; x += 9 + R() * 5) {
      const q = Math.asin((x - CX) / w),
        len = 6 + R() * 16,
        rr = 3.2 + R() * 2;
      if (walls.some(([a, z]) => q > a + 0.08 && q < z - 0.08)) ink(g, iced, C(x, t + 8, x, t + 9 + len, rr));
    }
    piece(g, iced, lid(w + 2, 8.5), 0.4);
  });
  // what lies on it goes with the slice it lies on; what stands in the middle stays till half of it is gone
  const [l, t, r] = boxes[boxes.length - 1],
    w = (r - l) / 2;
  for (const o of [...cake.tops].sort((a, b) => a.y - b.y)) {
    const u = (o.x - CX) / w,
      v = (o.y - t) / 8.5,
      q = v > 1.2 ? Math.asin(Math.max(-1, Math.min(1, u))) : Math.atan2(u, v),
      turn = (((q - FROM) % TAU) + TAU) % TAU;
    if (Math.abs(u) < 0.2 && v <= 1.2 ? cake.cut < 0.5 : turn > cake.cut * TAU) drawTop(g, o.kind, o.x, o.y);
  }
}

/** the whole picture: `table` too (the world's card), or only the stand and the cake (the sheet) */
export function drawCake(g, cake, table = true) {
  if (table) {
    const wood = '#c79a66',
      dark = '#a97a4e';
    piece(g, dark, C(64, 206, 58, 244, 4.5));
    piece(g, dark, C(156, 206, 162, 244, 4.5));
    piece(g, wood, E(CX, 204, 86, 15));
    ink(g, '#d9b27c', E(CX, 201, 80, 10));
  }
  // the stand: a round white plate on a little foot
  piece(
    g,
    '#e2d6c1',
    P([
      [CX - 16, 202],
      [CX + 16, 202],
      [CX + 9, 190],
      [CX - 9, 190]
    ]),
    0.6
  );
  // (its edge a shade darker underneath: an empty plate on the white tablecloth still reads as a plate)
  piece(g, '#d9c8a8', E(CX, BASE + 6, 80, 10), 0.6);
  piece(g, '#fcf8f1', E(CX, BASE + 4, 80, 10), 0.8);
  const boxes = layerBoxes(cake);
  if (cake.cut) return drawCut(g, cake, boxes);
  boxes.forEach(([l, t, r, b], i) => {
    const [side, top] = FLAVOURS[cake.layers[i]],
      w = (r - l) / 2;
    piece(g, side, U(rounded(l, t, r, b, 5), E(CX, b, w, 7)), 1.1);
    ink(
      g,
      CREAM,
      P([
        [l, t + (b - t) * 0.45],
        [r, t + (b - t) * 0.45],
        [r, t + (b - t) * 0.45 + 5],
        [l, t + (b - t) * 0.45 + 5]
      ])
    ); // the filling
    piece(g, top, E(CX, t, w, 7), 0.4);
  });
  // the icing: over the top, running down the sides in drips
  const tp = boxes[boxes.length - 1];
  if (tp && cake.icing != null) {
    const [l, t, r] = tp,
      w = (r - l) / 2,
      k = cake.iceT ?? 1,
      col = ICINGS[cake.icing],
      R = rng(cake.seed || 7),
      drips = [];
    for (let x = l + 6; x < r - 4; x += 9 + R() * 5) drips.push([x, (6 + R() * 16) * k, 3.2 + R() * 2]);
    piece(
      g,
      col,
      U(
        E(CX, t, w + 2, 8.5),
        rounded(l - 1, t, r + 1, t + 7, 3),
        ...drips.map(([x, len, rr]) => C(x, t + 4, x, t + 6 + len, rr))
      ),
      0.6
    );
    ink(g, 'rgba(255,255,255,.35)', E(CX - w * 0.35, t - 2, w * 0.3, 2.2));
  }
  // the things on it, back to front
  for (const o of [...cake.tops].sort((a, b) => a.y - b.y)) drawTop(g, o.kind, o.x, o.y);
  // bites (in the world): taken out of the paper, from the right
  if (cake.bites && tp) {
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let k = 0; k < cake.bites; k++) {
      const x = CX + 78 - k * 30,
        y = boxes[0][1] + (boxes[0][3] - boxes[0][1]) * 0.2 - (boxes.length - 1) * 12;
      g.beginPath();
      g.arc(x, y, 30, 0, 6.283);
      g.arc(x - 10, y + 26, 20, 0, 6.283);
      g.fill();
    }
    g.restore();
  }
}

/* ---------- the sheet ---------- */
const CSS = `
#bakebook{position:fixed;inset:0;z-index:10;background:rgba(40,52,60,.55);display:grid;place-items:center;touch-action:none}
.bake-sheet{position:relative;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:22px;background:#f7f1e5;box-shadow:0 6px 0 #d8ccb4,0 14px 30px rgba(0,0,0,.35);max-width:calc(100vw - 20px);max-height:calc(100vh - 16px);box-sizing:border-box}
.bake-stand{flex:0 0 auto;width:min(46vh,300px,40vw);aspect-ratio:220/215;border-radius:18px;background:radial-gradient(ellipse at 50% 40%,#fffdf7,#efe3cb);box-shadow:inset 0 0 0 3px #e8d5b0;touch-action:none}
.bake-rows{display:flex;flex-direction:column;gap:min(1.6vh,10px)}
.bake-row{display:flex;gap:min(1vw,8px);align-items:center;transition:opacity .3s}
.bake-row.off{opacity:.3;pointer-events:none}
.bake-card{width:min(13vh,58px);height:min(13vh,58px);border:0;border-radius:50%;background:#fffdf7;box-shadow:0 3px 0 #d8ccb4;padding:0;display:grid;place-items:center;cursor:pointer}
.bake-card canvas{width:86%;height:86%}
.bake-card:active{transform:translateY(2px);box-shadow:0 1px 0 #d8ccb4}
.bake-card.pick{background:#fff6cf;box-shadow:0 0 0 4px #f2c65c,0 3px 0 #d8ccb4}
.bake-card.no{animation:bakeno .4s}
@keyframes bakeno{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
.bake-ends{display:flex;gap:14px;justify-content:flex-end;margin-top:2px}
.bake-end{width:min(14vh,62px);height:min(14vh,62px);border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.bake-end svg{width:58%;height:58%}
.bake-end.done{background:#bfe9c9}
.bake-end.done.ready{animation:bakeready 1.4s ease-in-out infinite}
@keyframes bakeready{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.bake-end.bin{background:#f3ead8}
.bake-x{position:absolute;top:-12px;right:-12px;width:44px;height:44px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;font:700 22px/44px system-ui;color:#7a5a3e;cursor:pointer}
`;
function icon(draw, w = 64, h = 64) {
  const c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  g.colour = true;
  draw(g);
  return c;
}

/** opens the sheet. `sfx`: the game's sounds; `done(cake)` when it closes with a cake on the stand (null: none) */
export function openBakery({ sfx, done }) {
  if (document.getElementById('bakebook')) return;
  if (!document.getElementById('bakecss')) {
    const st = document.createElement('style');
    st.id = 'bakecss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const cake = { layers: [], icing: null, tops: [], seed: Math.floor(Math.random() * 1e6), drop: 0, iceT: 1 };
  let pick = null,
    anim = null;
  const veil = document.createElement('div');
  veil.id = 'bakebook';
  veil.className = 'padbook';
  const sheet = document.createElement('div');
  sheet.className = 'bake-sheet';
  veil.appendChild(sheet);
  const stand = document.createElement('canvas');
  stand.className = 'bake-stand';
  sheet.appendChild(stand);
  const rows = document.createElement('div');
  rows.className = 'bake-rows';
  sheet.appendChild(rows);
  const draw = () => {
    const r = stand.getBoundingClientRect(),
      dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    stand.width = Math.round(r.width * dpr);
    stand.height = Math.round(r.height * dpr);
    const g = stand.getContext('2d');
    g.colour = true;
    const k = stand.width / 220;
    g.setTransform(k, 0, 0, k, 0, -18 * k);
    drawCake(g, cake, false);
    doneBtn.classList.toggle('ready', cake.layers.length > 0);
    rowIce.classList.toggle('off', !cake.layers.length);
    rowTop.classList.toggle('off', !cake.layers.length);
  };
  const tick = () => {
    if (!anim) return;
    const t = (performance.now() - anim.t0) / 1000;
    if (anim.kind === 'drop') {
      const k = Math.min(1, t / 0.45);
      cake.drop = -120 * (1 - k * k);
      if (k >= 1) {
        cake.drop = 0;
        anim = null;
        sfx.hop();
      }
    } else if (anim.kind === 'ice') {
      cake.iceT = Math.min(1, t / 0.8);
      if (cake.iceT >= 1) anim = null;
    }
    draw();
    if (anim) requestAnimationFrame(tick);
  };
  const start = kind => {
    anim = { kind, t0: performance.now() };
    requestAnimationFrame(tick);
  };
  const card = (row, pic, fn) => {
    const b = document.createElement('button');
    b.className = 'bake-card';
    b.appendChild(pic);
    b.addEventListener('click', () => fn(b));
    row.appendChild(b);
    return b;
  };
  const no = b => {
    b.classList.remove('no');
    void b.offsetWidth;
    b.classList.add('no');
    sfx.peep();
  };
  // the layers
  const rowLay = document.createElement('div');
  rowLay.className = 'bake-row';
  rows.appendChild(rowLay);
  FLAVOURS.forEach(([side, top], i) =>
    card(
      rowLay,
      icon(g => {
        piece(g, side, U(rounded(10, 26, 54, 46, 5), E(32, 46, 22, 6)));
        ink(
          g,
          CREAM,
          P([
            [10, 34],
            [54, 34],
            [54, 38],
            [10, 38]
          ])
        );
        piece(g, top, E(32, 26, 22, 6), 0.4);
      }),
      b => {
        if (cake.layers.length >= 3 || anim) return no(b);
        cake.layers.push(i);
        cake.icing = null;
        cake.tops = []; // (a new layer goes on top: the icing and the things were on the old top)
        sfx.whoosh();
        start('drop');
      }
    )
  );
  // the icing
  const rowIce = document.createElement('div');
  rowIce.className = 'bake-row off';
  rows.appendChild(rowIce);
  ICINGS.forEach((c, i) =>
    card(
      rowIce,
      icon(g => {
        piece(g, '#e2d6c1', rounded(16, 30, 48, 54, 6));
        piece(g, c, U(E(32, 30, 17, 9), C(24, 32, 24, 42, 3.4), C(38, 32, 38, 39, 3)));
        ink(g, 'rgba(255,255,255,.4)', E(27, 27, 6, 2));
      }),
      b => {
        if (!cake.layers.length || anim) return no(b);
        cake.icing = i;
        cake.seed = Math.floor(Math.random() * 1e6);
        cake.iceT = 0;
        sfx.splash();
        start('ice');
      }
    )
  );
  // the things to put on
  const rowTop = document.createElement('div');
  rowTop.className = 'bake-row off';
  rows.appendChild(rowTop);
  const topCards = TOPS.map(kind =>
    card(
      rowTop,
      icon(g => drawTop(g, kind, 32, kind === 'kaars' ? 44 : 33, 2.1)),
      b => {
        if (!cake.layers.length) return no(b);
        pick = kind;
        topCards.forEach(q => q.classList.toggle('pick', q === b));
        const at = spotOnTop(cake);
        if (at) put(kind, ...at);
      }
    )
  );
  const put = (kind, x, y) => {
    if (cake.tops.length > 60) cake.tops.shift();
    cake.tops.push({ kind, x, y });
    kind === 'ster' || kind === 'kaars' ? sfx.chime() : sfx.click();
    draw();
  };
  // a tap on the cake: the picked thing just there
  stand.addEventListener('pointerdown', e => {
    if (!pick || !cake.layers.length || anim) return;
    const r = stand.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 220,
      y = ((e.clientY - r.top) / r.width) * 220 + 18;
    if (onCake(cake, x, y)) put(pick, x, y);
  });
  // start again, and done
  const ends = document.createElement('div');
  ends.className = 'bake-ends';
  rows.appendChild(ends);
  const bin = document.createElement('button');
  bin.className = 'bake-end bin';
  bin.setAttribute('aria-label', 'opnieuw');
  bin.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M9 11h14l-1.4 16H10.4z" fill="#e98f8f" stroke="#a85a5a" stroke-width="1.6"/><path d="M7 8h18M13 8V5h6v3" stroke="#a85a5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  bin.addEventListener('click', () => {
    if (!cake.layers.length) return;
    cake.layers = [];
    cake.icing = null;
    cake.tops = [];
    pick = null;
    topCards.forEach(q => q.classList.remove('pick'));
    sfx.thud();
    draw();
  });
  const doneBtn = document.createElement('button');
  doneBtn.className = 'bake-end done';
  doneBtn.setAttribute('aria-label', 'klaar');
  doneBtn.innerHTML =
    '<svg viewBox="0 0 32 32"><path d="M7 17l6 6L25 9" stroke="#3f8a55" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  ends.appendChild(bin);
  ends.appendChild(doneBtn);
  const x = document.createElement('button');
  x.className = 'bake-x';
  x.textContent = '✕';
  x.setAttribute('aria-label', 'dicht');
  sheet.appendChild(x);
  const close = () => {
    veil.remove();
    removeEventListener('keydown', key);
    removeEventListener('resize', draw);
    done(cake.layers.length ? { ...cake, drop: 0, iceT: 1, tops: cake.tops.slice() } : null);
  };
  const key = e => {
    if (e.key === 'Escape') close();
  };
  doneBtn.addEventListener('click', () => {
    if (!cake.layers.length) return no(doneBtn);
    sfx.chime();
    close();
  });
  x.addEventListener('click', close);
  veil.addEventListener('pointerdown', e => {
    if (e.target === veil) close();
  });
  addEventListener('keydown', key);
  addEventListener('resize', draw);
  document.body.appendChild(veil);
  requestAnimationFrame(draw);
  sfx.chime();
}

/** one piece of a cake on its side, whole (0) or with one or two bites out of it (1, 2): what everybody eats at the feast */
export const sliceCard = cake => ({
  w: 110,
  h: 100,
  frames: 3,
  size: 0.34,
  thing: true,
  draw(g, k = 0) {
    const n = cake.layers.length,
      h = n > 1 ? 58 / n : 36,
      col = cake.icing != null ? ICINGS[cake.icing] : FLAVOURS[cake.layers[n - 1]][1];
    cake.layers.forEach((q, i) => {
      const b = 88 - i * h;
      piece(g, FLAVOURS[q][0], rounded(18, b - h, 92, b, 5), 0.8);
      ink(g, CREAM, rounded(20, b - h * 0.55, 90, b - h * 0.55 + 5, 2));
    });
    const t = 88 - n * h;
    piece(
      g,
      col,
      U(rounded(14, t - 7, 96, t + 5, 5), C(28, t, 28, t + 11, 4), C(52, t, 52, t + 7, 4), C(80, t, 80, t + 13, 4)),
      0.7
    );
    piece(g, '#e8524f', E(36, t - 13, 8, 8), 0.6);
    if (!k) return;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let i = 0; i < k; i++) {
      g.beginPath();
      g.arc(98 - i * 30, t + 8, 19, 0, 6.283);
      g.arc(96 - i * 30, t + 34, 19, 0, 6.283);
      g.arc(98 - i * 30, t + 60, 19, 0, 6.283);
      g.fill();
    }
    g.restore();
  }
});

/** the bakery in the world: `at` is the set's spot for the little table with the cake (the set's measure). tap() is the
 *  house's tap: she walks to the door, it opens, and the sheet opens; `house` the cottage (props.js), `door` its doorstep.
 *  (only the cakes the long table has no room for: up to three, each on a table of its own) */
export function bakeryGame(S, house, door, at) {
  const { girl, sfx } = S,
    [dx, dz] = S.at(door);
  let made = 0,
    eaten = 0,
    open = false,
    // the long table in the yard (yardfeast.js): put(cake, from) -> false when it has no stand free
    big = null;
  const spots = [
    [0, 0],
    [3.6, 0.05],
    [4.8, 0.2]
  ].map(([a, b], i) => {
    const o = { cake: null };
    const f = (o.f = S.figure(i ? 'taart' + (i + 1) : 'taart', {
      w: 220,
      h: 250,
      frames: 1,
      size: 1.25,
      thing: true,
      draw: g => drawCake(g, o.cake || { layers: [], tops: [] }, true)
    }));
    [f.x, f.z] = S.at([at[0] + a, at[1] + b]);
    f.y = S.heightAt(f.x, f.z) ?? 0;
    f.face = 1;
    // (a table stands there only with a cake on it)
    f.g.visible = false;
    f.act = () => {
      f.setFrame(0);
      f.tilt = 0;
      f.g.visible = !!o.cake;
    };
    return o;
  });
  const finish = c => {
    made++;
    if (big?.put(c, [dx, (S.heightAt(dx, dz) ?? 0) + 0.2, dz])) return;
    // (all three tables full: the last one makes room)
    const o = spots.find(q => !q.cake) || spots[2],
      { f } = o;
    o.cake = { ...c, bites: 0 };
    f.redress();
    f.g.visible = true;
    f.hopV = 2;
    sfx.hop();
    S.confetti(f.x, (f.y || 0) + 1.0, f.z, ['#f4a6c4', '#fbf5ea', '#f2c65c'], 14, S.starGeo, 2);
  };
  // on her way there, as long as she comes nearer (a tap somewhere else and she walks off)
  let least = null;
  const going = () => {
    if (least === null) return false;
    const d = Math.hypot(girl.x - dx, girl.z - dz);
    if (d > least + 0.4) least = null;
    else least = Math.min(least, d);
    return least !== null;
  };
  const tap = () => {
    if (S.playing() || open) return;
    least = Math.hypot(girl.x - dx, girl.z - dz) + 0.6;
    S.walkThen(
      dx,
      dz,
      () => {
        if (open) return;
        open = true;
        girl.view = 'back';
        if (!house.open) house.toggle();
        openBakery({
          sfx,
          done: c => {
            open = false;
            least = null;
            if (house.open) house.toggle();
            girl.view = 'side';
            if (c) finish(c);
          }
        });
      },
      0.5
    );
  };
  // a bite: she walks to the table and takes one; her baby, when it is with her, hops for its own
  for (const o of spots) {
    const { f } = o;
    f.onTap = () => {
      if (S.playing() || !o.cake) {
        f.hopV = 1.2;
        sfx.click();
        return;
      }
      const side = girl.x < f.x ? -1 : 1;
      S.walkThen(
        f.x + side * 0.7,
        f.z + 0.15,
        () => {
          const { cake } = o;
          if (!cake) return;
          girl.face = -side;
          girl.view = 'side';
          girl.hopV = 1.6;
          sfx.munch();
          const col = FLAVOURS[cake.layers[0]][0];
          S.confetti(
            f.x + 0.2,
            (f.y || 0) + 0.75,
            f.z + 0.1,
            [col, CREAM, cake.icing != null ? ICINGS[cake.icing] : col],
            10,
            undefined,
            1.6
          );
          const u = S.uni;
          if (u && !u.away && Math.hypot(u.x - f.x, u.z - f.z) < 3.5) {
            u.hopV = 2;
            u.face = Math.sign(f.x - u.x) || 1;
            setTimeout(() => sfx.neigh(), 300);
          }
          cake.bites++;
          if (cake.bites >= 5) {
            o.cake = null;
            eaten++;
            sfx.chime();
            S.confetti(f.x, (f.y || 0) + 1.0, f.z, ['#f4a6c4', '#e98f8f', '#f8c6d8'], 10, S.heartGeo || S.starGeo, 1.8);
          }
          f.redress();
        },
        0.5
      );
    };
  }
  return {
    tap,
    f: spots[0].f,
    /** the long table: { put(cake, from) -> has it a stand free? } */
    serve: o => (big = o),
    /** (for tests) a cake baked at once */
    bakeOne: (layers = [0, 2], icing = 0) =>
      finish({ layers, icing, tops: [{ kind: 'kers', x: 100, y: layers.length > 1 ? 108 : 142 }], seed: 5 }),
    /** she is on her way to the door to bake, or the sheet is open */
    baking: () => open || going(),
    state: () => ({
      made,
      eaten,
      doors: spots.filter(o => o.cake).length,
      cake: (c => (c ? { layers: c.layers.length, icing: c.icing, tops: c.tops.length, bites: c.bites } : null))(
        spots[0].cake
      ),
      open
    })
  };
}
