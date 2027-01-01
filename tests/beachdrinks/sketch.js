// Sketches for making drinks at the beach bar and giving them away (docs/islands/strand-drinks-plan.md): the scene at a phone's size
// (750 x 313), halfway through shaking, with a strip of what the glass does; and who does what with a drink. Nothing of it is in the game.
// Figures are the game's own drawings where it has them.
import { cutout, paperCanvas, drawKid, kidPoints } from '/game/figures.js';
import { E, C, S, U, P, piece, ink, line } from '/game/cut.js';
import { head, hairTop, SKIN, eyeAt } from '/game/people2.js';
import { CARDS3 } from '/game/cards3.js';
import { CARDS4 } from '/game/cards4.js';
import { ANIMALS2, SEAL_NOSE } from '/game/animals2.js';

const grain = paperCanvas(256, 7, 400),
  big = paperCanvas(512, 3, 1200, 1.2),
  TAU = Math.PI * 2,
  PI = Math.PI;
const RED = '#E8707A', YEL = '#F4CB5C', BLUE = '#7FA6DE', WHITE = '#FCF8F1', ORANGE = '#F2A052', GREEN = '#9CC77A', LILAC = '#B79BDD',
  GLASSY = '#E4F0EE', WOOD = '#BD794F', WOOD2 = '#E1A863', DARK = '#733F38';

/** a drawing with its bottom middle (or `mid`: its middle) at (x, y), k px to a unit */
function put(g, D, x, y, k, { flip = 1, rot = 0, mid = false, shade = 1 } = {}) {
  const c = cutout(D.w, D.h, q => D.draw(q, D.f || 0), grain, 3, D.border ?? 5);
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip * k, k);
  if (shade) {
    g.shadowColor = 'rgba(40,30,50,.35)';
    g.shadowBlur = 9;
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 6;
  }
  g.drawImage(c, -D.w / 2, mid ? -D.h / 2 : -D.h, D.w, D.h);
  g.restore();
}
const flat = (g, col, build, sh = 6) => {
  g.save();
  g.shadowColor = 'rgba(40,30,50,.3)';
  g.shadowBlur = sh;
  g.shadowOffsetY = sh / 2;
  g.fillStyle = col;
  g.beginPath();
  build(g);
  g.fill();
  g.restore();
};
const wave = (x0, x1, y, a, n, bottom, ph = 0) => g => {
  g.moveTo(x0, bottom);
  for (let i = 0; i <= 80; i++) g.lineTo(x0 + ((x1 - x0) * i) / 80, y + Math.sin((i / 80) * n * TAU + ph) * a);
  g.lineTo(x1, bottom);
  g.closePath();
};
const ribbon = (pts, w0, w1, n = 40) => {
  const at = t => {
    const q = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i,
      p = j => pts[Math.max(0, Math.min(pts.length - 1, j))], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return [0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
  };
  return U(...[...Array(n)].map((_, i) => C(...at(i / n), ...at((i + 1) / n), w0 + ((w1 - w0) * i) / n, w0 + ((w1 - w0) * (i + 1)) / n)));
};
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}
const arrow = (g, x, y) => {
  g.save();
  g.strokeStyle = '#a08a6a'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x + 3, y - 6); g.lineTo(x + 9, y); g.lineTo(x + 3, y + 6);
  g.stroke();
  g.restore();
};
/** a paper bubble: a pale disc with a ring of its colour */
const bubble = (g, x, y, r, c) => {
  flat(g, WHITE, E(x, y, r + 1.6, r + 1.6), 4);
  flat(g, c, E(x, y, r, r), 0);
  flat(g, 'rgba(255,255,255,.42)', E(x, y, r * 0.66, r * 0.66), 0);
};

/* ---------- the glass ---------- */
const umbrella = (g, x, y, k = 1, rot = 0.35, a = '#F4A6C4', b = '#F8DDE4') => {
  g.save();
  g.translate(x, y); g.rotate(rot); g.scale(k, k);
  piece(g, '#C79A66', C(0, 0, 0, 46, 2.4), 0.4);
  piece(g, a, P([[-34, 4], [0, -24], [34, 4], [22, 0], [11, 5], [0, 0], [-11, 5], [-22, 0]]), 0.7);
  ink(g, b, P([[0, -24], [-11, 5], [-22, 0]]));
  ink(g, b, P([[0, -24], [11, 5], [22, 0]]));
  g.restore();
};
const BODY = P([[16, 62], [104, 62], [92, 214], [28, 214]]), IN = P([[22, 62], [98, 62], [87, 207], [33, 207]]);
/** o: layers (colours from the bottom), swirl 0..1, foam (height), lid, straw, umb, full (0..1) */
const glass = o => ({
  w: 190, h: 232, border: 5,
  draw(g) {
    g.save();
    g.translate(35, 6);
    const top = 207 - 133 * (o.full ?? 1);
    if (o.straw) {
      piece(g, WHITE, U(C(70, 190, 80, 26, 4.5), C(80, 26, 106, 14, 4.5)), 0.5);
      for (const t of [0.1, 0.35]) ink(g, RED, C(80 - 10 * t, 26 + 164 * t, 79 - 10 * t, 38 + 164 * t, 4.5));
    }
    if (o.umb) umbrella(g, 22, 36, 0.95, -0.4);
    if (o.foam) piece(g, WHITE, U(...[[24, 0], [42, -8], [60, -12], [78, -8], [96, 0], [50, 4], [72, 4]].map(([x, y], i) => E(x, 62 - o.foam * 0.5 + y * (o.foam / 16), 15 + (i % 3) * 2, 12 + o.foam * 0.3))), 0.6);
    piece(g, GLASSY, BODY);
    within(g, IN, () => {
      const L = o.layers, h = (207 - top) / L.length;
      L.forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        wave(10, 110, 207 - h * (i + 1), i < L.length - 1 ? 2.5 : 1.5, 1.5, 212 - h * i, i)(g);
        g.fill();
      });
      if (o.swirl) {
        for (const [pts, c, w] of [[[[16, 186], [56, 170], [92, 146], [70, 118], [34, 108]], ORANGE, 11], [[[100, 190], [64, 190], [36, 156], [60, 132], [96, 104]], YEL, 7], [[[24, 150], [50, 132], [84, 128], [88, 92]], RED, 6]]) {
          g.fillStyle = c; g.beginPath(); ribbon(pts, w, w * 0.6)(g); g.fill();
        }
      }
      g.fillStyle = 'rgba(255,255,255,.75)';
      for (const [x, y, r] of o.fizz || []) { g.beginPath(); E(x, y, r, r)(g); g.fill(); }
    });
    if (o.lid) {
      piece(g, '#8D6A48', S([[10, 64], [14, 36], [38, 18], [60, 14], [82, 18], [106, 36], [110, 64]]), 0.9);
      piece(g, '#F4ECDC', C(12, 64, 108, 64, 5), 0.5);
      for (const [x, y] of [[40, 34], [62, 26], [82, 38]]) line(g, '#6E4A2C', 2.2, [[x - 5, y + 2], [x + 4, y - 2]]);
    }
    g.restore();
  }
});
const FIZZ = [[40, 180, 3.4], [66, 190, 2.6], [78, 160, 3.8], [48, 146, 3], [62, 120, 4], [84, 112, 2.8], [38, 104, 3.2], [70, 88, 3.4]];

/* ---------- what stands round it ---------- */
const MELON = { w: 170, h: 120, draw(g) {
  piece(g, '#6FA96B', gg => { gg.moveTo(162, 24); gg.arc(85, 24, 77, 0, PI); gg.closePath(); });
  ink(g, '#DDE8B8', gg => { gg.moveTo(153, 24); gg.arc(85, 24, 68, 0, PI); gg.closePath(); });
  ink(g, RED, gg => { gg.moveTo(146, 24); gg.arc(85, 24, 61, 0, PI); gg.closePath(); });
  for (const [x, y] of [[52, 42], [84, 38], [116, 42], [68, 62], [102, 62], [85, 78]]) ink(g, '#4B3D3D', E(x, y, 3.2, 5));
} };
const PINE = { w: 120, h: 210, draw(g) {
  for (const [x, y, c] of [[22, 30, '#5E9A63'], [98, 30, '#5E9A63'], [38, 14, '#7FB573'], [82, 14, '#7FB573'], [60, 10, '#5E9A63']]) piece(g, c, S([[50, 84], [x - 4, y + 20], [x, y], [x + 9, y + 22], [70, 84]]), 0.7);
  piece(g, YEL, S([[60, 72], [98, 92], [108, 138], [94, 188], [60, 202], [26, 188], [12, 138], [22, 92]]));
  within(g, S([[60, 72], [98, 92], [108, 138], [94, 188], [60, 202], [26, 188], [12, 138], [22, 92]]), () => {
    for (let i = -3; i < 8; i++) { line(g, '#D9A53E', 3, [[i * 24 - 20, 70], [i * 24 + 70, 204]]); line(g, '#D9A53E', 3, [[i * 24 + 50, 70], [i * 24 - 40, 204]]); }
  });
} };
const GRAPES = { w: 130, h: 150, draw(g) {
  piece(g, '#7A5A3E', C(66, 36, 72, 12, 4), 0.5);
  piece(g, '#7FB573', S([[70, 30], [88, 12], [116, 14], [110, 34], [90, 42]]), 0.6);
  for (const [r, n] of [[0, 4], [1, 4], [2, 3], [3, 2], [4, 1]]) for (let i = 0; i < n; i++) piece(g, (i + r) % 2 ? BLUE : '#6A90CC', E(65 + (i - (n - 1) / 2) * 25, 48 + r * 20, 14.5, 14), 0.5);
} };
/** one palm leaf from (x, y): a bent spine with a fringe of points under it */
const leaf = (x, y, len, a0, bend, wide) => {
  const up = [], low = [];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9, a = a0 + bend * t, px = x + Math.cos(a0 + (bend * t) / 2) * len * t, py = y + Math.sin(a0 + (bend * t) / 2) * len * t, w = wide * Math.sin(PI * (0.12 + 0.86 * t));
    up.push([px + Math.sin(a) * w * 0.55, py - Math.cos(a) * w * 0.55]);
    low.push([px - Math.sin(a) * w, py + Math.cos(a) * w], [px + Math.cos(a) * len * 0.045 - Math.sin(a) * w * 0.35, py + Math.sin(a) * len * 0.045 + Math.cos(a) * w * 0.35]);
  }
  return P([...up, ...low.reverse()]);
};
const PALM = { w: 360, h: 330, draw(g) {
  piece(g, '#A9774C', ribbon([[40, 330], [52, 210], [84, 96]], 19, 14));
  for (let i = 0; i < 6; i++) line(g, '#8D5F3A', 3, [[28 + i * 7, 300 - i * 36], [62 + i * 6, 296 - i * 36]]);
  for (const [l, a, b, w, c] of [[170, -0.5, 1.3, 30, '#5E9A63'], [110, 2.5, -1.1, 26, '#5E9A63'], [205, 0.0, 1.1, 32, '#7FB573'], [140, 0.55, 1.0, 28, '#6BA868']]) piece(g, c, leaf(88, 84, l, a, b, w), 0.9);
  for (const [x, y] of [[74, 106], [116, 112], [92, 134]]) { piece(g, '#8D6A48', E(x, y, 23, 23), 0.9); for (const d of [-7, 2, 9]) ink(g, '#5E4630', E(x + d, y + (d === 2 ? 8 : -1), 2.8, 2.8)); }
} };
const JAR = { w: 120, h: 190, draw(g) {
  for (const [x, c, r] of [[34, RED, -0.14], [52, BLUE, -0.04], [70, YEL, 0.06]]) { piece(g, WHITE, C(x + 6, 150, x + 6 + Math.sin(r) * 130, 30, 5), 0.5); for (let i = 0; i < 4; i++) ink(g, c, C(x + 6 + Math.sin(r) * (30 + i * 24), 124 - i * 24, x + 6 + Math.sin(r) * (40 + i * 24), 115 - i * 24, 5)); }
  piece(g, '#9ED9CF', P([[16, 104], [104, 104], [94, 180], [26, 180]]));
  piece(g, '#7CC0B4', C(16, 106, 104, 106, 5), 0.4);
} };
const CUPOF = { w: 170, h: 170, draw(g) {
  umbrella(g, 52, 50, 1, -0.3, '#F4A6C4', '#F8DDE4');
  umbrella(g, 112, 46, 1, 0.3, '#9ED9CF', '#D9EEEA');
  piece(g, '#8D6A48', S([[24, 90], [34, 136], [60, 158], [84, 161], [108, 158], [134, 136], [144, 90]]));
  piece(g, '#F4ECDC', C(26, 90, 142, 90, 6), 0.5);
} };
const krab = { ...ANIMALS2.krab, f: 0 };
const FOAMHAT = { w: 120, h: 70, draw(g) { piece(g, WHITE, U(E(30, 48, 22, 14), E(60, 50, 30, 14), E(90, 48, 22, 14), E(46, 32, 20, 15), E(74, 32, 20, 15), E(60, 20, 15, 12))); } };
function button(g, x, y, r, col, under, sign) {
  flat(g, under, E(x, y + 4, r, r), 6); flat(g, col, E(x, y, r, r), 0);
  g.save(); g.strokeStyle = sign === 'tick' ? '#fff' : '#6E5A4A'; g.lineWidth = r * 0.2; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (sign === 'tick') { g.moveTo(x - r * 0.42, y + r * 0.02); g.lineTo(x - r * 0.1, y + r * 0.34); g.lineTo(x + r * 0.46, y - r * 0.34); }
  else { const q = r * 0.27; g.moveTo(x - q, y - q); g.lineTo(x + q, y + q); g.moveTo(x + q, y - q); g.lineTo(x - q, y + q); }
  g.stroke(); g.restore();
}

/* ---------- picture 1: behind the bar ---------- */
function make(g) {
  g.fillStyle = '#BFE3EA'; g.fillRect(0, 0, 750, 313);
  flat(g, WHITE, U(E(520, 92, 38, 12), E(504, 83, 17, 13), E(532, 80, 21, 16)), 4);
  // out over the sand to the sea, as the bar sees it
  flat(g, '#8CC6CF', wave(-10, 760, 128, 2.5, 7, 330), 4);
  flat(g, '#74B5C2', wave(-10, 760, 148, 3.5, 5, 330, 1), 4);
  flat(g, '#9ED5D2', wave(-10, 760, 172, 4, 4, 330, 2), 4);
  flat(g, '#EED9A8', wave(-10, 760, 194, 4, 1.6, 330, 2), 5);
  put(g, PALM, 130, 252, 0.8);
  // the awning's edge and its lamps, from behind
  for (let i = 0; i < 13; i++) { const x = i * 60 - 12, c = i % 2 ? '#FFF0CC' : '#E76D57'; flat(g, c, U(P([[x, -6], [x + 60, -6], [x + 60, 16], [x, 16]]), E(x + 30, 16, 30, 15)), 5); }
  // the counter
  flat(g, WOOD2, P([[-10, 252], [760, 252], [760, 330], [-10, 330]]), 9);
  for (let x = 6; x < 750; x += 47) flat(g, '#D0935A', C(x, 282, x, 330, 1.2), 0);
  flat(g, DARK, P([[-10, 246], [760, 246], [760, 272], [-10, 272]]), 8);
  flat(g, '#8E5346', P([[-10, 246], [760, 246], [760, 252], [-10, 252]]), 0);
  put(g, MELON, 74, 262, 0.68);
  put(g, PINE, 174, 262, 0.66);
  put(g, GRAPES, 252, 262, 0.62);
  put(g, JAR, 502, 262, 0.56);
  put(g, CUPOF, 574, 262, 0.56);
  // the glass, lifted off the counter and shaken
  flat(g, 'rgba(60,30,30,.25)', E(372, 259, 40, 5), 0);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.lineCap = 'round';
  for (const [s, r] of [[1, 86], [1, 102], [-1, 86], [-1, 102]]) { g.beginPath(); g.arc(378, 150, r, s > 0 ? -0.34 : PI - 0.2, s > 0 ? 0.2 : PI + 0.34); g.stroke(); }
  g.restore();
  put(g, glass({ layers: [RED, YEL], swirl: 1, fizz: FIZZ, lid: 1 }), 378, 146, 0.9, { rot: 0.3, mid: true });
  // the finger
  g.save(); g.fillStyle = 'rgba(255,255,255,.35)'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(374, 166, 21, 0, TAU); g.fill(); g.stroke(); g.restore();
  put(g, krab, 444, 264, 0.34);
  button(g, 714, 40, 24, '#F3EAD8', '#B9A888', 'x');
  button(g, 680, 192, 40, '#9FCB6B', '#7AA64B', 'tick');
  // what the glass does
  g.fillStyle = '#EFE4CF'; g.fillRect(0, 313, 750, 150);
  const y = 452, k = 0.56, at = [94, 282, 470, 652];
  put(g, glass({ layers: [RED, YEL] }), at[0], y, k);
  arrow(g, 188, 396);
  put(g, glass({ layers: [RED, YEL], swirl: 1, fizz: FIZZ.slice(0, 4), foam: 8 }), at[1], y, k);
  arrow(g, 376, 396);
  put(g, glass({ layers: [ORANGE], fizz: FIZZ, foam: 16, straw: 1, umb: 1 }), at[2], y, k);
  arrow(g, 556, 396);
  put(g, { w: 200, h: 200, draw: q => piece(q, WHITE, U(ribbon([[100, 190], [98, 130], [60, 90], [34, 130]], 13, 9), ribbon([[100, 190], [102, 120], [140, 84], [168, 126]], 13, 9), ribbon([[100, 190], [100, 130], [100, 78]], 15, 17), E(100, 66, 24, 20))) }, at[3], 392, 0.5);
  put(g, { w: 130, h: 80, draw: q => { piece(q, '#8D6A48', S([[15, 60], [19, 32], [43, 14], [65, 10], [87, 14], [111, 32], [115, 60]])); piece(q, '#F4ECDC', C(17, 60, 113, 60, 5), 0.5); } }, at[3] + 36, 334, 0.42, { rot: 0.7, mid: true });
  put(g, glass({ layers: [ORANGE], fizz: FIZZ, foam: 12, full: 0.8 }), at[3], y, k);
  put(g, krab, at[3] + 58, y, 0.27);
  put(g, FOAMHAT, at[3] + 58, y - 24, 0.36);
}

/* ---------- picture 2: who does what ---------- */
const small = (o, k = 1) => ({ ...glass(o), k });
const CASTLE = cols => ({ w: 240, h: 190, draw(g) {
  const SANDS = ['#E6C98F', '#DCBB7C'];
  piece(g, SANDS[1], E(120, 168, 108, 15));
  const tower = (x, w, h) => {
    const sh = P([[x - w, 164], [x - w * 0.88, 164 - h], [x + w * 0.88, 164 - h], [x + w, 164]]);
    for (const d of [-0.62, 0, 0.62]) piece(g, cols[0], P([[x + d * w - w * 0.2, 164 - h + 4], [x + d * w - w * 0.2, 164 - h - 12], [x + d * w + w * 0.2, 164 - h - 12], [x + d * w + w * 0.2, 164 - h + 4]]), 0.5);
    piece(g, SANDS[0], sh);
    within(g, sh, () => cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); wave(x - w - 4, x + w + 4, 164 - h + (h / cols.length) * i - 2, 2, 2, 164 - h + (h / cols.length) * (i + 1) + 4, i)(g); g.fill(); }));
  };
  tower(120, 30, 118);
  piece(g, SANDS[1], P([[56, 164], [56, 122], [184, 122], [184, 164]]), 0.8);
  tower(52, 25, 74);
  tower(188, 25, 74);
  ink(g, '#A98A5A', gg => { gg.moveTo(108, 164); gg.lineTo(108, 146); gg.arc(120, 146, 12, PI, 0); gg.lineTo(132, 164); gg.closePath(); });
} });
const lady = { w: 430, h: 270, draw(g) {
  g.save(); g.translate(10, 100);
  CARDS3.zonnebader.draw(g, CARDS3.zonnebader.does.indexOf('in0'));
  g.restore();
  // what she blows in her sleep, and her book on top of it
  piece(g, '#F6B9CB', E(304, 158, 46, 44), 0.8);
  ink(g, '#FBDDE4', E(304, 158, 32, 30));
  g.save(); g.translate(304, 110); g.rotate(-0.16);
  piece(g, WHITE, P([[-29, 12], [0, -6], [29, 12], [25, 16], [0, 2], [-25, 16]]), 0.6);
  piece(g, '#4F86C6', P([[-32, 8], [0, -15], [32, 8], [29, 14], [0, -7], [-29, 14]]), 0.8);
  g.restore();
} };
const OCTO = { w: 330, h: 330, draw(g) {
  g.save(); g.translate(165, 0);
  const B = P([[-74, 128], [74, 128], [56, 318], [-56, 318]]), I = P([[-66, 128], [66, 128], [49, 309], [-49, 309]]), arm = (pts, w = 11) => piece(g, '#D9655A', ribbon(pts, w, w * 0.55), 0.7);
  piece(g, GLASSY, B);
  within(g, I, () => {
    g.fillStyle = GREEN; g.beginPath(); wave(-80, 80, 236, 3, 2, 330)(g); g.fill();
    for (const [x, b] of [[-34, -10], [-12, 8], [12, -8], [34, 10]]) { g.fillStyle = '#C9655F'; g.beginPath(); ribbon([[x, 150], [x + b, 200], [x - b, 240], [x + b, 280]], 11, 6)(g); g.fill(); }
  });
  piece(g, '#EE7F6E', U(E(0, 74, 56, 50), E(0, 116, 46, 26)));
  for (const s of [-1, 1]) { arm([[s * 34, 126], [s * 66, 112], [s * 92, 132], [s * 90, 168], [s * 104, 182]]); arm([[s * 20, 134], [s * 46, 128], [s * 62, 158], [s * 54, 192]]); }
  eyeAt(g, -17, 92, 8, 'glad'); eyeAt(g, 17, 92, 8, 'glad');
  ink(g, 'rgba(255,220,210,.6)', U(E(-33, 107, 8, 6), E(33, 107, 8, 6)));
  line(g, '#8A3D4C', 3, [[-7, 108], [0, 113], [7, 108]]);
  umbrella(g, 18, 26, 1, 0.3, '#F2C65C', '#FBEBC0');
  g.restore();
} };
/** the two of the bar, cheeks full, each on a straw of one glass */
const TWO = { w: 420, h: 250, draw(g) {
  const she = { sk: ['#AE7653', '#94603F'], hair: '#4B3D3D', top: '#8CCFC2' }, he = { sk: SKIN.sun, hair: '#7A4B32', top: '#E88A76' };
  for (const [o, x, flip] of [[she, 118, 1], [he, 302, -1]]) {
    g.save(); g.translate(x, 0); g.scale(flip, 1);
    piece(g, o.top, S([[-50, 250], [-46, 178], [-20, 158], [22, 158], [44, 180], [50, 250]]));
    head(g, 2, 108, 0.1, {
      skin: o.sk, r: 52, ear: true, eyes: 'glad', mouth: 'none', puff: true,
      back: (_, r) => (o === she ? piece(g, o.hair, U(E(-32, -r + 2, 23, 21), E(-8, -3, r + 1, r - 1))) : piece(g, o.hair, E(-7, -2, r, r - 3))),
      top: (_, r) => { hairTop(g, o.hair, r); if (o === he) { piece(g, '#E6B748', S([[-34, -26], [-35, -50], [-18, -62], [0, -57], [18, -62], [35, -50], [34, -26]])); piece(g, '#6FA9B8', C(-33, -34, 33, -34, 5.5), 0.4); piece(g, '#F4ECDC', C(-54, -25, 54, -25, 6), 0.5); } }
    });
    piece(g, o === she ? RED : '#6A90CC', ribbon([[28, 134], [58, 128], [78, 146], [84, 200]], 5, 5), 0.5);
    g.restore();
  }
} };
/** a sister with a drink in her fist, leaning away from her face */
const girl = (who, o) => ({ w: 300, h: 290, draw(g) {
  const h = who === 'anna' ? 240 : 276;
  g.save(); g.translate(20, 286 - h);
  const [hx, hy] = kidPoints(who, 'side', 'hold').hold;
  drawKid(g, who, { view: 'side', pose: 'hold', eyes: 'glad' });
  g.save(); g.translate(hx + 8, hy + 20); g.rotate(0.3); g.scale(0.36, 0.36); g.translate(-95, -190);
  glass(o).draw(g);
  g.restore();
  piece(g, who === 'anna' ? '#F4CDB0' : '#F4CDB0', E(hx + 4, hy + 2, 10, 9), 0.7);
  g.restore();
} });
function who(g, shot) {
  // the real picture at Captain Ko's ship; only the bubbles are drawn over it
  g.drawImage(shot, 0, 0, 750, 313);
  const col = [ORANGE, '#F6BE7E', YEL];
  [[541, 150, 10], [556, 131, 13], [532, 124, 8], [577, 108, 16], [548, 98, 11], [520, 84, 14], [590, 76, 11], [556, 64, 17], [488, 62, 10], [524, 46, 12], [590, 36, 15], [470, 32, 13], [430, 54, 9], [552, 22, 10], [404, 24, 12], [502, 17, 8], [346, 40, 10], [300, 20, 8], [612, 120, 8], [376, 72, 7]].forEach(([x, y, r], i) => bubble(g, x, y, r, col[i % 3]));
  put(g, small({ layers: [ORANGE], foam: 14, straw: 1, full: 0.7 }), 411, 162, 0.13);
  const W = 187.5, H = 148;
  const cell = (i, fn) => {
    const x = (i % 4) * W, y = 313 + Math.floor(i / 4) * H;
    g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
    g.fillStyle = (i + Math.floor(i / 4)) % 2 ? '#F3E3BC' : '#EFE4CF'; g.fillRect(x, y, W, H);
    g.translate(x, y); fn(); g.restore();
  };
  // the castle in the colours of her drink
  cell(0, () => {
    put(g, CASTLE([YEL, RED, YEL, RED]), 70, 138, 0.56);
    put(g, { ...CARDS4.peuter, f: 3 }, 146, 140, 0.4, { flip: -1 });
  });
  // the seal
  cell(1, () => {
    const s = { ...ANIMALS2.zeehond, f: 2 }, k = 0.56, x = 84, y = 140;
    put(g, s, x, y, k);
    const nx = x + (SEAL_NOSE[0] - s.w / 2) * k, ny = y - (s.h - SEAL_NOSE[1]) * k;
    put(g, small({ layers: [LILAC], foam: 12, straw: 1 }), nx + 5, ny + 1, 0.26, { rot: 0.1 });
    for (const [a, b, r] of [[40, -12, 5], [52, -32, 7], [38, -48, 4]]) bubble(g, nx + a, ny + b, r, LILAC);
  });
  // the lifeguard: her whistle is full of bubbles
  cell(2, () => {
    put(g, { ...CARDS3.badmeester, f: 0 }, 58, 262, 0.58);
    put(g, { w: 40, h: 30, border: 3, draw: q => piece(q, '#E6B748', U(E(14, 17, 8, 8), C(14, 12, 31, 12, 4))) }, 79, 88, 0.5, { flip: -1, mid: true });
    for (const [x, y, r] of [[92, 76, 5], [104, 66, 7], [120, 74, 9], [130, 52, 8], [150, 64, 12], [162, 36, 9], [140, 28, 7], [170, 90, 7]]) bubble(g, x, y, r, GREEN);
  });
  // the turtle and its captain
  cell(3, () => {
    for (const [x, y, r] of [[14, 118, 9], [30, 104, 7], [38, 124, 6], [22, 88, 5], [48, 110, 5]]) bubble(g, x, y, r, BLUE);
    for (const y of [84, 100, 130]) flat(g, '#C9AE78', C(20, y, 52, y, 1.6, 0.8), 0);
    put(g, { ...ANIMALS2.kapiteinkrab, f: 3 }, 104, 86, 0.36, { rot: -0.14 });
    put(g, { ...ANIMALS2.schildpad, f: 1 }, 112, 138, 0.62, { rot: -0.1 });
  });
  // the sunbather: a bubble lifts her book
  cell(4, () => {
    put(g, lady, 90, 142, 0.42);
    put(g, small({ layers: [RED, WHITE], straw: 1, full: 0.6 }), 164, 142, 0.24, { flip: -1 });
  });
  cell(5, () => { put(g, TWO, 94, 150, 0.44); put(g, small({ layers: [RED, YEL], full: 0.75 }), 94, 156, 0.27); });
  cell(6, () => {
    put(g, OCTO, 94, 146, 0.42);
  });
  cell(7, () => {
    put(g, girl('fenna', { layers: [BLUE, WHITE], umb: 1, foam: 10 }), 60, 142, 0.4);
    put(g, girl('anna', { layers: [ORANGE], straw: 1, foam: 12 }), 134, 142, 0.4, { flip: -1 });
  });
}
export async function draw(name) {
  const c = document.createElement('canvas'), h = name === 'make' ? 463 : 609;
  c.width = 1500; c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  if (name === 'make') make(g);
  else { const shot = new Image(); shot.src = '/tmp-shots/look-strand-captain.png'; await shot.decode(); who(g, shot); }
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6;
  g.fillStyle = g.createPattern(big, 'repeat');
  if (name === 'make') g.fillRect(0, 0, 750, h); else g.fillRect(0, 313, 750, h - 313);
  return c;
}
