// The mud kitchen's bowl and cake, for the design drawings (docs/islands/dorp-mudkitchen-plan.md). One rule draws every
// picture: a mix says how wet it is, what colours went in, how far it was stirred and what lies in it; the bowl and the
// cake are drawn from that and nothing else.
//   mix = { wet: 0 dough .. 1 soup, stains: [[colour, how much]], stir: 0 just dropped in .. 1 one colour, things: [...], seed }
import { E, S, C, P, U, piece, ink, line, rng, cutout, paperCanvas, TAU } from '../../game/cut.js';
import { THINGS } from '../../game/things.js';
import { DAISY, TULIP, BLOOM_COLS } from '../../game/bloomcards.js';

export const GRAIN = paperCanvas(512, 7);
const EARTH = [122, 84, 58],
  WETEARTH = [150, 112, 80];
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const css = (c, k = 1) => `rgb(${c.map((v, i) => Math.round(Math.max(0, Math.min(255, k > 1 ? v + ([255, 222, 180][i] - v) * (k - 1) : v * k)))).join()})`;
export const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** the mud's own colour: earth, paler with water, pulled to what was stirred in */
export function mudColour(m) {
  let c = mixed(EARTH, WETEARTH, m.wet);
  for (const [h, k] of m.stains || []) c = mixed(c, hex(h), k * (0.25 + 0.75 * m.stir));
  return c;
}

/* ---------- small pieces that are not in the game yet ---------- */
const leaf = (col, vein) => ({
  w: 60, h: 84,
  draw(g) {
    piece(g, vein, C(30, 78, 30, 56, 2.4));
    piece(g, col, S([[30, 8], [50, 26], [48, 52], [30, 66], [12, 52], [10, 26]]));
    line(g, vein, 2, [[30, 16], [30, 62]]);
    for (const y of [30, 42]) { line(g, vein, 1.4, [[30, y + 8], [41, y]]); line(g, vein, 1.4, [[30, y + 8], [19, y]]); }
  }
});
const SNAIL = {
  w: 130, h: 96,
  draw(g) {
    piece(g, '#E9CFA6', S([[14, 88], [40, 74], [84, 74], [94, 48], [112, 40], [122, 56], [112, 88], [60, 92]]));
    piece(g, '#E9CFA6', C(106, 48, 102, 24, 2.6)); piece(g, '#E9CFA6', C(114, 48, 118, 26, 2.6));
    piece(g, '#D98C6A', E(54, 50, 34, 32));
    piece(g, '#EDB08F', E(56, 52, 23, 21), 0.6);
    piece(g, '#D98C6A', E(58, 54, 12, 11), 0.5);
    ink(g, '#33262e', E(102, 23, 3.4, 3.8)); ink(g, '#33262e', E(118, 25, 3.4, 3.8));
    line(g, '#33262e', 2, [[108, 64], [112, 67], [117, 65]]);
    ink(g, 'rgba(240,120,150,.4)', E(104, 62, 5, 3.6));
  }
};
const PEBBLE = { w: 70, h: 54, draw(g) { piece(g, '#B9B4AE', S([[8, 34], [16, 12], [42, 8], [62, 22], [60, 44], [30, 48]])); ink(g, '#CFCAC2', E(30, 20, 13, 6, -0.3)); } };
const GRASS = {
  w: 80, h: 90,
  draw(g) { for (const [x, tx, ty, c] of [[34, 10, 26, '#7f9d5e'], [38, 26, 8, '#93B565'], [42, 50, 6, '#7f9d5e'], [46, 70, 22, '#93B565']]) piece(g, c, S([[x - 5, 84], [(x + tx) / 2 - 5, 50], [tx, ty], [tx, ty], [(x + tx) / 2 + 6, 50], [x + 5, 84]]), 0.6); }
};
const flower = (B, v) => ({ w: B.w, h: B.h, draw: g => B.draw(g, v), border: 3 });
const KIND = {
  apple: THINGS.appel, pear: THINGS.peer, cone: THINGS.denappel, snail: SNAIL, pebble: PEBBLE, grass: GRASS,
  leaf: leaf('#8FB05E', '#6f8f55'), redleaf: leaf('#E08A4F', '#B9683A'), yellowleaf: leaf('#EDC25A', '#C79636'),
  daisy: flower(DAISY, 0), pinkdaisy: flower(DAISY, 1), yellowdaisy: flower(DAISY, 2), lilacdaisy: flower(DAISY, 3),
  tulip: flower(TULIP, 1), pinktulip: flower(TULIP, 2), lilactulip: flower(TULIP, 3)
};
const cache = {};
export function cardOf(kind, f = 0) {
  const D = KIND[kind], k = kind + f;
  return (cache[k] ||= { c: cutout(D.w, D.h, g => D.draw(g, f), GRAIN, 3, D.border || 4), a: D.w / D.h });
}
export const cardFrom = (key, w, h, draw, sc = 3, border = 5) => (cache[key] ||= { c: cutout(w, h, draw, GRAIN, sc, border), a: w / h });

/** a card standing at x, y (its foot), h high */
export function stand(g, card, x, y, h, rot = 0, flip = 1, shadow = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip, 1);
  if (shadow) { g.shadowColor = 'rgba(60,40,40,.32)'; g.shadowBlur = 10 * shadow; g.shadowOffsetX = 5 * shadow; g.shadowOffsetY = 5 * shadow; }
  g.drawImage(card.c, (-h * card.a) / 2, -h, h * card.a, h); g.restore();
}

/** the same card stuck in mud: the part under the line is gone, mud clings to it above the line, a lip of mud in front */
export function stuck(g, card, x, y, h, rot, sink, mud, coat = 0.16, R = rng(5), wet = 0.3) {
  const w = h * card.a, W = card.c.width, H = card.c.height, t = document.createElement('canvas');
  t.width = W; t.height = H;
  const q = t.getContext('2d'); q.drawImage(card.c, 0, 0);
  q.globalCompositeOperation = 'source-atop';
  const top = H * (1 - sink - coat);
  q.fillStyle = css(mud, 0.94); q.beginPath(); q.moveTo(0, H); q.lineTo(0, top);
  for (let i = 1; i <= 6; i++) q.quadraticCurveTo(((i - 0.5) / 6) * W, top + (i % 2 ? -1 : 1.4) * H * 0.07 * (0.5 + R()), (i / 6) * W, top + (R() - 0.5) * H * 0.05);
  q.lineTo(W, H); q.fill();
  const lw = w * 0.5 * Math.min(1, 0.72 + 0.4 * Math.abs(Math.sin(rot)));
  ink2(g, 'rgba(50,30,20,.35)', E(x + 3, y + 2, lw * 1.12, lw * 0.36));
  g.save(); g.beginPath(); g.rect(x - 900, y - 900, 1800, 900); g.ellipse(x, y, lw * 1.05, lw * 0.3, 0, 0, Math.PI); g.clip();
  g.translate(x, y); g.rotate(rot);
  g.shadowColor = 'rgba(60,40,40,.35)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 2;
  g.drawImage(t, -w / 2, -h * (1 - sink), w, h); g.restore();
  // the lip in front
  const a = 0.12, pts = [];
  for (let i = 0; i <= 14; i++) { const u = a + (i / 14) * (Math.PI - 2 * a); pts.push([x + Math.cos(u) * lw * 1.12, y - 2 + Math.sin(u) * lw * 0.3]); }
  for (let i = 14; i >= 0; i--) { const u = a + (i / 14) * (Math.PI - 2 * a), k = (0.5 - 0.35 * wet) * Math.sin((i / 14) * Math.PI); pts.push([x + Math.cos(u) * lw * 1.2, y - 2 + Math.sin(u) * lw * (0.32 + k * 0.62)]); }
  piece2(g, css(mud, 1.13), P(pts), 0.6);
}
const on = g => ((g.colour = true), g);
export const piece2 = (g, c, s, l = 1) => piece(on(g), c, s, l);
export const ink2 = (g, c, s) => ink(on(g), c, s);
export const line2 = (g, c, w, p) => line(on(g), c, w, p);

/** a curved strip of paper that runs round the bowl: from angle a, `turn` radians on, radius r0 to r1, w wide in the middle */
function strand(a, turn, r0, r1, w, wob = 0) {
  const o = [], i2 = [], n = 46;
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = a + turn * t, r = r0 + (r1 - r0) * t + Math.sin(t * 9 + a * 3) * wob, k = (w * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0.0, t))), 0.65)) / 2;
    o.push([Math.cos(q) * (r + k), Math.sin(q) * (r + k)]); i2.unshift([Math.cos(q) * (r - k), Math.sin(q) * (r - k)]);
  }
  return P([...o, ...i2]);
}

/** the mud from above: middle x, y, half as wide R, squashed `sq` */
export function mudTop(g, x, y, R, sq, m) {
  const c = mudColour(m), rand = rng(m.seed || 3), soup = m.wet;
  g.save(); g.beginPath(); g.ellipse(x, y, R, R * sq, 0, 0, TAU); g.clip();
  g.fillStyle = css(c); g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.translate(x, y); g.scale(1, sq);
  // tones of the mud itself, round with the stirring
  for (let i = 0; i < 9; i++) {
    const r = R * (0.16 + 0.098 * i);
    ink2(g, css(c, i % 2 ? 0.93 : 1.07), strand(rand() * 7, 2.2 + rand() * 1.8, r, r + R * 0.07, R * (0.05 + 0.05 * rand()), R * 0.008));
  }
  // what bled into it: blobs at first, then long streaks, then nothing but the colour of the whole
  const st = m.stains || [];
  st.forEach(([h, k], si) => {
    const s = m.stir, n = Math.round(4 + 5 * k * 2), a = Math.sin(Math.min(1, s * 1.05 + 0.12) * Math.PI);
    if (a < 0.08) return;
    for (let i = 0; i < n; i++) {
      const r = R * (0.12 + 0.8 * ((i + rand() * 0.8) / n)), turn = 0.35 + s * 4.2 * (0.7 + 0.5 * rand());
      piece2(g, css(mixed(c, hex(h), 0.35 + 0.6 * a)), strand(rand() * TAU, turn, r, r + R * 0.09 * (rand() - 0.2), R * (0.1 - 0.05 * s) * (0.6 + rand() * 0.8), R * 0.012), soup > 0.7 ? 0 : 0.35);
    }
  });
  // the finger's way: in dough a furrow that stays, with a thrown-up edge; in soup only thin rings of light
  if (soup < 0.72) {
    const d = 1 - soup / 0.72, T = m.trail || { a: 0.4, turn: 8.2, r0: 0.17, r1: 0.76 };
    const w = R * (0.06 + 0.13 * d * d);
    piece2(g, css(c, 1.12 + 0.16 * d), strand(T.a, T.turn, R * T.r0 + w * 0.62, R * T.r1 + w * 0.62, w * (0.5 + d * 0.5), 0), 0.5 + 1.6 * d);
    ink2(g, css(c, 0.66 + 0.2 * (1 - d)), strand(T.a, T.turn, R * T.r0, R * T.r1, w, 0));
    ink2(g, css(c, 0.52 + 0.25 * (1 - d)), strand(T.a + 0.06, T.turn - 0.1, R * T.r0 - w * 0.24, R * T.r1 - w * 0.24, w * 0.35, 0));
    if (d > 0.55) for (let i = 0; i < 9; i++) {
      const q = rand() * TAU, r = R * (0.25 + 0.65 * rand()), z = R * (0.03 + 0.035 * rand());
      piece2(g, css(c, 1.1), S([[-1, 0.2], [-0.4, -0.9], [0.6, -0.8], [1, 0.1], [0.3, 0.9]].map(([u, v]) => [Math.cos(q) * r + u * z, Math.sin(q) * r + v * z])), 0.9);
    }
  } else {
    for (let i = 0; i < 6; i++) ink2(g, 'rgba(255,248,232,.38)', strand(rand() * TAU, 0.7 + rand() * 1.2, R * (0.22 + 0.13 * i), R * (0.22 + 0.13 * i), R * 0.014, 0));
    for (let i = 0; i < 9; i++) {
      const q = rand() * TAU, r = R * (0.3 + 0.6 * rand()), z = R * (0.018 + 0.026 * rand());
      piece2(g, css(c, 1.25), E(Math.cos(q) * r, Math.sin(q) * r, z, z), 0.4); ink2(g, css(c, 1.02), E(Math.cos(q) * r, Math.sin(q) * r, z * 0.68, z * 0.68));
    }
  }
  g.restore();
}

/** things in the mud, far ones first. t: { k: kind, x, y (-1..1 in the bowl), h, rot, sink, flat } */
export function inMud(g, x, y, R, sq, m, sc = 1) {
  const c = mudColour(m), rand = rng(9);
  for (const t of [...(m.things || [])].sort((a, b) => a.y - b.y)) {
    const px = x + t.x * R, py = y + t.y * R * sq;
    if (t.petal) { petal(g, px, py, R * 0.075 * (t.s || 1), t.rot, t.petal); continue; }
    if (t.flat) { g.save(); g.translate(px, py); g.scale(1, 0.62); g.rotate(t.rot || 0); stand(g, cardOf(t.k), 0, (t.h * sc) / 2, t.h * sc, 0, 1, 0.5); g.restore(); continue; }
    stuck(g, cardOf(t.k), px, py, t.h * sc, t.rot || 0, t.sink ?? 0.35, c, t.coat ?? 0.14, rand, m.wet);
  }
}
export function petal(g, x, y, r, rot, col) {
  g.save(); g.translate(x, y); g.scale(1, 0.7); g.rotate(rot);
  piece2(g, '#f7f1e5', E(0, 0, r * 1.22, r * 0.78), 0.8); piece2(g, col, E(0, 0, r, r * 0.55), 0); ink2(g, 'rgba(255,255,255,.35)', E(-r * 0.3, -r * 0.1, r * 0.35, r * 0.12)); g.restore();
}

/** the old enamel bowl: cream, a blue rim with two chips out of it. x, y: the middle of its opening; R half as wide */
export function bowl(g, x, y, R, sq, m, sc = 1, o = {}) {
  const H = R * (o.deep || 0.62), r = R * sq;
  g.save(); g.shadowColor = 'rgba(50,35,30,.35)'; g.shadowBlur = R * 0.07; g.shadowOffsetX = R * 0.05; g.shadowOffsetY = R * 0.04;
  const body = q => { q.moveTo(x - R, y); q.bezierCurveTo(x - R * 0.97, y + H * 0.75, x - R * 0.7, y + H * 1.04, x - R * 0.46, y + H * 1.12); q.quadraticCurveTo(x, y + H * 1.24, x + R * 0.46, y + H * 1.12); q.bezierCurveTo(x + R * 0.7, y + H * 1.04, x + R * 0.97, y + H * 0.75, x + R, y); q.closePath(); };
  g.fillStyle = '#f7f1e5'; g.lineWidth = R * 0.035; g.strokeStyle = '#f7f1e5'; g.lineJoin = 'round'; g.beginPath(); body(g); g.fill(); g.stroke(); g.restore();
  ink2(g, '#EFE4CF', body);
  g.save(); g.beginPath(); body(g); g.clip();
  ink2(g, '#DFD1B8', q => { q.moveTo(x + R * 1.1, y); q.bezierCurveTo(x + R * 0.8, y + H * 0.7, x + R * 0.5, y + H, x - R * 0.2, y + H * 1.3); q.lineTo(x + R * 1.1, y + H * 1.4); q.closePath(); });
  // mud that ran over the edge
  const c = mudColour(m), rd = rng((m.seed || 3) + 8);
  for (const a of o.drips || [0.62, 1.9]) { const dx = x + Math.cos(a) * R, dy = y + Math.sin(a) * r, l = R * (0.13 + 0.16 * rd()) * (0.6 + m.wet); piece2(g, css(c, 1.05), U(C(dx, dy, dx, dy + l, R * 0.045, R * 0.036), E(dx, dy + l, R * 0.045, R * 0.055)), 0.8); }
  g.restore();
  piece2(g, '#f7f1e5', E(x, y, R * 1.055, r * 1.075), 1.4);
  piece2(g, '#6E9DC4', E(x, y, R * 1.035, r * 1.05), 0);
  piece2(g, '#D9CBB2', E(x, y, R * 0.95, r * 0.935), 0);
  g.save(); g.beginPath(); g.ellipse(x, y, R * 0.95, r * 0.935, 0, 0, TAU); g.clip();
  ink2(g, '#C6B69B', E(x, y + r * 0.03, R * 0.95, r * 0.95));
  ink2(g, '#EFE4CF', E(x, y + r * 0.1, R * 0.94, r * 0.95));
  mudTop(g, x, y + r * 0.12, R * 0.91, sq * 0.93, m);
  g.restore();
  ink2(g, '#8A7F78', E(x + R * 0.9, y + r * 0.52, R * 0.03, R * 0.014, -0.7)); ink2(g, '#8A7F78', E(x - R * 0.72, y + r * 0.72, R * 0.024, R * 0.012, 0.6));
  inMud(g, x, y + r * 0.12, R * 0.91, sq * 0.93, m, sc);
}

/** the cake out of that bowl: upside down, so what sank is on top now. x, y: middle of its foot */
export function cake(g, x, y, R, m, sc = 1, o = {}) {
  const c = mudColour(m), rand = rng((m.seed || 3) + 40), w = m.wet, lean = (o.lean || 0) * R,
    H = R * (1.0 - 0.62 * w), top = R * (0.56 + 0.1 * w), foot = R * (0.98 + 0.42 * w), sq = 0.3, ty = y - H;
  const lump = i => 1 + (rand() - 0.5) * 0.05 * (1 + 2 * w);
  ink2(g, 'rgba(50,32,24,.28)', E(x + R * 0.1, y + R * 0.07, foot * 1.08, foot * sq));
  // the skirt that sagged
  const sk = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, k = foot * (1.0 + 0.1 * w * Math.sin(i * 2.3)) * lump(); sk.push([x + Math.cos(a) * k, y + Math.sin(a) * k * sq]); }
  piece2(g, css(c, 0.9), S(sk), 1.2);
  const body = q => { const b = R * (0.94 + 0.2 * w); q.moveTo(x - b, y); q.bezierCurveTo(x - b * (1 + 0.05 * w), y - H * 0.55, x - top * 1.12 + lean * 0.6, ty + H * 0.12, x - top + lean, ty); q.lineTo(x + top + lean, ty); q.bezierCurveTo(x + top * 1.12 + lean * 0.6, ty + H * 0.12, x + b * (1 + 0.05 * w), y - H * 0.55, x + b, y); q.ellipse(x, y, b, b * sq, 0, 0, Math.PI); q.closePath(); };
  piece2(g, css(c), body, 1);
  // things stuck in the far edge
  const T = m.cake || []; const put = back => T.filter(t => !!t.back === back).sort((a, b) => a.y - b.y).forEach(t => {
    const u = t.on === 'top' ? [x + lean + t.x * top, ty + t.y * top * sq] : [x + t.x * R * 0.9 + lean * 0.3, y - t.y * H];
    if (t.petal) return petal(g, u[0], u[1], R * 0.07 * (t.s || 1), t.rot, t.petal);
    if (t.flat) return stand(g, cardOf(t.k), u[0], u[1] + (t.h * sc) / 2, t.h * sc, t.rot, 1, 0.5);
    stuck(g, cardOf(t.k), u[0], u[1], t.h * sc, t.rot || 0, t.sink ?? 0.35, c, t.coat ?? 0.12, rand, w);
  });
  g.save(); g.beginPath(); body(g); g.clip();
  ink2(g, css(c, 0.88), q => { q.moveTo(x + R * 1.3, y + R); q.lineTo(x + R * 1.3, ty); q.lineTo(x + top * 0.75 + lean, ty); q.bezierCurveTo(x + R * 0.7, y - H * 0.4, x + R * 0.6, y, x + R * 0.3, y + R * 0.4); q.closePath(); });
  // the grain of the mud: lumps when it is dry, soft folds when it is wet
  for (let i = 0; i < 26; i++) { const u = (rand() - 0.5) * 2.4, h = rand(), z = R * (0.03 + 0.05 * rand()); ink2(g, css(c, i % 2 ? 0.9 : 1.09), E(x + Math.sin(u) * R * (0.95 - 0.3 * h), y - H * h + Math.cos(u) * R * 0.25, z * (1 + 1.6 * w), z * (0.7 - 0.4 * w), Math.sin(u) * -0.3)); }
  const bands = (m.stains || []).flatMap(([h, k]) => Array.from({ length: m.stir > 0.93 ? 0 : 2 + Math.round(k * 3) }, () => h));
  bands.forEach((h, i) => {
    const v = (i + 0.6) / (bands.length + 0.2), yy = y - H * v + R * 0.05, a = (i % 2 ? -0.35 : -1.25) + rand() * 0.6, b = a + 0.8 + rand() * 0.9, hw = R * (0.03 + 0.035 * rand()), pU = [], pD = [];
    for (let k = 0; k <= 24; k++) { const t = k / 24, u = a + (b - a) * t, px = x + Math.sin(u) * R * (1.0 - 0.32 * v) + lean * v, py = yy + Math.cos(u) * R * 0.27 + Math.sin(t * 7 + i * 2) * R * 0.02, z = hw * Math.pow(Math.sin(Math.PI * t), 0.6); pU.push([px, py - z]); pD.unshift([px, py + z]); }
    piece2(g, css(mixed(c, hex(h), 0.8)), P([...pU, ...pD]), 0.35);
  });
  g.restore();
  const tp = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, k = top * lump() * 1.03; tp.push([x + lean + Math.cos(a) * k, ty + Math.sin(a) * k * sq]); }
  piece2(g, css(c, 1.13), S(tp), 0.6);
  g.save(); g.beginPath(); S(tp)(g); g.clip(); g.translate(x + lean, ty); g.scale(1, sq);
  (m.stains || []).forEach(([h, k]) => { if (m.stir < 0.93) for (let i = 0; i < 3; i++) ink2(g, css(mixed(c, hex(h), 0.72)), strand(rand() * TAU, 1.5 + rand() * 2, top * (0.2 + 0.25 * i), top * (0.3 + 0.25 * i), top * 0.11, 0)); });
  g.restore();
  put(true); put(false);
}

/** soup tipped out: a splash that runs over the table */
export function splat(g, x, y, R, m, sc = 1) {
  const c = mudColour(m), rand = rng(21), pts = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, k = R * (1.28 + 0.26 * Math.sin(i * 2.6) + 0.22 * rand()); pts.push([x + Math.cos(a) * k, y + Math.sin(a) * k * 0.3]); }
  piece2(g, css(c, 0.9), S(pts), 1);
  g.save(); g.beginPath(); S(pts)(g); g.clip(); mudTop(g, x, y - 3, R * 1.55, 0.29, { ...m }); g.restore();
  for (let i = 0; i < 11; i++) { const a = rand() * TAU, k = R * (1.65 + rand() * 0.35), z = R * (0.03 + 0.05 * rand()); piece2(g, css(c), E(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.3, z, z * 0.55), 0.7); }
  for (const t of m.cake || []) { const px = x + t.x * R, py = y + t.y * R * 0.3; if (t.petal) petal(g, px, py, R * 0.075 * (t.s || 1), t.rot, t.petal); else if (t.flat) stand(g, cardOf(t.k), px, py + t.h * sc * 0.5, t.h * sc, t.rot, 1, 0.5); else stuck(g, cardOf(t.k), px, py, t.h * sc, t.rot || 0, t.sink ?? 0.2, c, 0.1, rand, 0.9); }
}
export { BLOOM_COLS };
