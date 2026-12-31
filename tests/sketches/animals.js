// Sketches: who could live in the treehouse instead of the grey squirrel. The room is a picture of the game itself, the
// girl is the game's own drawing, the animals are drawn with the game's paper kit.
import { cutout, paperCanvas, drawKid, FIGS } from '/game/figures.js';
import { E, C, S, U, P, piece, ink, line, eye } from '/game/cut.js';

const grain = paperCanvas(256, 7, 400);
const cheek = (g, x, y, r = 6) => ink(g, 'rgba(240,120,150,.42)', E(x, y, r, r * 0.66));
const shut = (g, x, y, r = 5) => line(g, '#33262e', 2.6, [[x - r, y], [x - r * 0.4, y + r * 0.5], [x + r * 0.4, y + r * 0.5], [x + r, y]]);
const rr = (x, y, w, h, r) => g => g.roundRect(x, y, w, h, r);
const at = (g, x, y, a, k, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(Array.isArray(k) ? k[0] : k, Array.isArray(k) ? k[1] : k); f(); g.restore(); };

/* ================= the pine marten ================= */
const M = { b: '#7B4E33', b2: '#5F3A26', bib: '#F3D48B', ear: '#EBCFAE', nose: '#3F2B2A' };
/** its head, facing right, middle at 0, 0 */
function martenHead(g, o = {}) {
  piece(g, M.b2, E(-15, -21, 10, 11, -0.3), 0.6);
  piece(g, M.b, S([[-32, 2], [-27, -22], [0, -31], [22, -20], [35, -3], [39, 9], [28, 18], [4, 23], [-22, 21]]));
  piece(g, M.b, E(3, -24, 10, 11.5, 0.15), 0.7);
  ink(g, M.ear, E(3.5, -23, 5.6, 7, 0.15));
  piece(g, M.nose, E(37, 5, 5, 4.2), 0.4);
  if (o.shut) shut(g, 14, -4); else eye(g, 14, -4, 4.8);
  cheek(g, 7, 9);
}
/** its tail, from 0, 0 up along +x */
function martenTail(g) {
  piece(g, M.b2, S([[-8, -8], [22, -20], [58, -30], [94, -26], [122, -4], [96, 20], [60, 27], [22, 17], [-8, 8]]), 0.8);
  ink(g, '#4A2C1E', S([[86, -24], [104, -20], [122, -4], [98, 18], [84, 20], [96, -2]]));
}
const MARTEN = {
  w: 350, h: 160,
  draw(g) {
    g.save(); g.translate(20, 8);
    at(g, 80, 88, Math.PI + 0.35, 0.72, () => martenTail(g));
    for (const [x, y] of [[104, 102], [206, 100]]) piece(g, M.b2, C(x, y, x + 6, 128, 9, 8), 0.5);
    piece(g, M.b, S([[66, 92], [74, 68], [116, 58], [164, 66], [200, 60], [226, 34], [252, 44], [250, 84], [226, 108], [180, 106], [130, 104], [84, 112]]));
    piece(g, M.bib, S([[232, 58], [256, 62], [252, 88], [232, 104], [218, 92]]), 0.5);
    for (const [x, y] of [[88, 100], [224, 100]]) piece(g, M.b, C(x, y, x + 6, 130, 10.5, 8.5), 0.6);
    at(g, 254, 44, 0, 1.12, () => martenHead(g));
    g.restore();
  }
};
const MITTEN = {
  w: 90, h: 100,
  draw(g) {
    piece(g, '#4FA79C', C(26, 52, 14, 38, 10, 9), 0.6);
    piece(g, '#4FA79C', S([[24, 72], [22, 34], [30, 12], [50, 6], [70, 14], [76, 38], [72, 72]]), 0.8);
    piece(g, '#F4ECDC', rr(20, 68, 56, 22, 9), 0.6);
    ink(g, '#F2C65C', P([[30, 44], [38, 36], [46, 44], [54, 36], [62, 44], [70, 36], [74, 40], [74, 48], [70, 45], [62, 53], [54, 45], [46, 53], [38, 45], [30, 53], [24, 48], [25, 40]]));
  }
};
/** the chest of drawers; how: 'shut' | 'dive' | 'through' | 'found' */
const CHEST = how => ({
  w: 460, h: 520,
  draw(g) {
    const X = 90, W = 230, Y = 212, R = 66, cols = ['#8FB7A6', '#E3B24C', '#D9807A', '#8FA3CC'];
    if (how === 'shut') at(g, X + W + 52, Y - 152, 0, [-1, 1], () => MARTEN.draw(g));
    // (its feet, the case and its top)
    for (const x of [X + 14, X + W - 34]) piece(g, '#7A5A3E', P([[x, Y + 276], [x + 20, Y + 276], [x + 16, Y + 296], [x + 4, Y + 296]]), 0.4);
    piece(g, '#A97A4E', rr(X, Y, W, 282, 8));
    piece(g, '#C2925F', rr(X - 9, Y - 12, W + 18, 18, 6), 0.7);
    const open = { shut: [], dive: [0], through: [0, 2], found: [0, 3] }[how];
    const front = (r, out) => {
      const y = Y + 12 + r * R + (out ? 25 : 0), e = out ? 5 : 0;
      piece(g, cols[r], rr(X + 13 - e, y, W - 26 + e * 2, 56, 6), out ? 1.3 : 0.4);
      piece(g, '#F4ECDC', E(X + W / 2, y + 28, 8.5, 8.5), 0.5);
    };
    for (let r = 0; r < 4; r++) if (!open.includes(r)) front(r);
    for (let r = 0; r < 4; r++) if (open.includes(r)) {
      ink(g, '#4A342A', rr(X + 11, Y + 10 + r * R, W - 22, 58, 5));
      const y = Y + 40 + r * R;
      if (how === 'dive' || (how === 'through' && r === 0)) {
        // head first in the drawer: its behind, two feet and the tail in the air
        const bx = how === 'dive' ? X + 116 : X + 158, K = how === 'dive' ? 1.25 : 1;
        at(g, bx, y, 0, K, () => {
          for (const q of [-1, 1]) { piece(g, M.b2, C(q * 26, -28, q * 54, -62, 10, 9), 0.6); piece(g, M.b2, E(q * 58, -68, 12, 15, q * 0.6), 0.6); ink(g, M.ear, E(q * 59, -67, 6, 8, q * 0.6)); }
          piece(g, M.b, S([[-34, 22], [-42, -24], [-30, -62], [0, -74], [30, -62], [42, -24], [34, 22]]));
          at(g, 0, -50, -1.95, 1, () => martenTail(g));
        });
      }
      if (how === 'through' && r === 2) {
        // and out of the third one looks its own head
        piece(g, M.b, C(X + 72, y + 10, X + 54, y - 30, 30, 28));
        piece(g, M.bib, E(X + 42, y - 14, 16, 22, -0.2), 0.5);
        at(g, X + 42, y - 62, -0.08, [-1.4, 1.4], () => martenHead(g));
      }
      if (how === 'found' && r === 0) {
        piece(g, M.b, C(X + 88, y + 8, X + 74, y - 58, 33, 30));
        piece(g, M.bib, E(X + 60, y - 32, 18, 32, -0.12), 0.5);
        at(g, X + 60, y - 98, 0.06, [-1.45, 1.45], () => martenHead(g));
      }
      if (how === 'found' && r === 3) {
        at(g, X + 170, y + 18, -0.78, 1.08, () => martenTail(g));
        at(g, X + 266, y - 82, 0.75, 0.86, () => { g.translate(-46, -84); MITTEN.draw(g); });
      }
      front(r, true);
    }
    if (how === 'dive' || how === 'through')
      for (const [x, y, c, a] of how === 'dive' ? [[60, 130, '#F4A6C4', 0.4], [330, 110, '#9ED9CF', -0.5]] : [[56, 90, '#BBA6EA', -0.4], [340, 170, '#F4A6C4', 0.7]])
        at(g, x, y, a, 1, () => { piece(g, c, U(C(-14, -20, -14, 10, 9), C(-14, 12, 10, 16, 9, 8)), 0.8); piece(g, '#F4ECDC', rr(-24, -34, 20, 12, 4), 0.4); });
  }
});

/* ================= the pangolin ================= */
const G = { s: ['#C4925E', '#B07D4B', '#D3A673'], skin: '#EFCFB2', skin2: '#DDB594' };
/** one scale: a round-tipped leaf of paper hanging along angle a */
const scale = (g, x, y, a, k, c) => at(g, x, y, a, k, () => { piece(g, c, S([[-13, -9], [13, -9], [15, 7], [0, 21], [-15, 7]]), 0.55); });
/** its small face, facing right; the forehead's scales at the left */
function pangHead(g, o = {}) {
  piece(g, G.skin, S([[-24, -8], [-10, -24], [16, -18], [38, 0], [46, 11], [38, 19], [12, 22], [-18, 19]]));
  piece(g, '#6A4A3E', E(45, 10, 4.6, 4), 0.4);
  scale(g, -16, -8, 0.9, 0.85, G.s[1]); scale(g, -6, -15, 1.25, 0.8, G.s[0]); scale(g, 7, -16, 1.65, 0.68, G.s[2]);
  if (o.shut) shut(g, 16, 0); else eye(g, 16, -1, 4.6);
  cheek(g, 8, 10);
}
const shell = (g, k = 1) => {
  piece(g, '#E9A0AE', S([[-22 * k, 14 * k], [-24 * k, -8 * k], [-6 * k, -24 * k], [16 * k, -18 * k], [24 * k, 2 * k], [34 * k, 14 * k], [16 * k, 20 * k]]), 0.7);
  piece(g, '#F8DDE4', E(0, 0, 18 * k, 17 * k), 0.4);
  if (g.colour) { g.save(); g.strokeStyle = '#C9707F'; g.lineWidth = 3.4 * k; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.29, r = k * (1 + i * 0.36); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); g.restore(); }
};
const SHELL = { w: 90, h: 70, draw(g) { at(g, 38, 38, 0, 1, () => shell(g)); } };
/** upright on its hind legs, facing right, its little hands together */
const PANG = (o = {}) => ({
  w: 240, h: 230,
  draw(g) {
    // the tail along the ground
    piece(g, G.s[1], S([[92, 160], [60, 184], [24, 190], [12, 204], [40, 214], [84, 212], [120, 200]]), 0.7);
    for (const [x, y, a] of [[34, 200, 1.7], [56, 196, 1.5], [78, 190, 1.3]]) scale(g, x, y, a, 0.8, G.s[(x / 11) & 1 ? 0 : 2]);
    piece(g, G.skin2, C(138, 190, 152, 208, 13, 10), 0.5);
    piece(g, G.skin, S([[100, 100], [130, 74], [156, 92], [166, 140], [156, 190], [126, 204], [98, 190]]));
    // the coat of scales down its back, row over row
    piece(g, G.s[1], S([[134, 66], [104, 82], [80, 122], [76, 168], [92, 202], [124, 204], [126, 150], [142, 100]]), 0.8);
    let n = 0;
    for (const [x, y, a] of [[90, 186, 0.1], [112, 188, -0.1], [86, 162, 0.2], [108, 164, 0], [90, 138, 0.35], [111, 140, 0.1], [99, 115, 0.5], [119, 116, 0.2], [112, 94, 0.7], [131, 94, 0.4], [128, 78, 0.9]]) scale(g, x, y, a, 1, G.s[n++ % 3]);
    piece(g, G.skin2, C(122, 196, 146, 212, 15, 10), 0.6);
    at(g, 152, 66, 0.1, 1.05, () => pangHead(g, o));
    if (o.holds) { at(g, 190, 128, 0, 0.62, () => shell(g)); }
    piece(g, G.skin, C(136, 118, o.holds ? 172 : 164, o.holds ? 138 : 130, 9, 7.5), 0.8);
    piece(g, G.skin, C(140, 108, o.holds ? 176 : 168, 122, 9, 7.5), 0.5);
  }
});
/** rolled up tight */
const BALL = {
  w: 170, h: 170,
  draw(g) {
    piece(g, G.s[1], E(85, 88, 58, 58));
    let n = 0;
    for (const [r, k, q] of [[48, 12, 1.05], [28, 7, 1], [8, 3, 0.9]]) for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2 + r; scale(g, 85 + Math.cos(a) * r, 88 + Math.sin(a) * r, a + 0.25, q, G.s[n++ % 3]); }
  }
};
/** a round wicker basket; `back`: only the inside, behind whoever is in it */
const BASKET = (full, inside) => ({
  w: 260, h: 260,
  draw(g) {
    piece(g, '#8D6A48', E(130, 132, 82, 20), 0.6);
    if (full) { piece(g, '#D9807A', E(88, 122, 24, 24), 0.6); line(g, '#F4ECDC', 3, [[68, 118], [108, 116]]); line(g, '#F4ECDC', 3, [[72, 128], [106, 128]]);
      piece(g, '#8FB7A6', E(168, 120, 27, 27), 0.6); ink(g, '#F4ECDC', P([[142, 114], [194, 114], [194, 124], [142, 124]])); piece(g, '#E3B24C', E(128, 116, 20, 20), 0.7); }
    if (inside) inside(g);
    piece(g, '#C79A66', S([[46, 132], [48, 132], [90, 150], [170, 150], [212, 132], [214, 132], [208, 200], [186, 244], [130, 250], [74, 244], [52, 200]]));
    for (const y of [168, 190, 212, 232]) line(g, '#A97A4E', 3, [[56 + (y - 168) * 0.18, y - 6], [100, y + 3], [160, y + 3], [204 - (y - 168) * 0.18, y - 6]]);
    for (const x of [78, 104, 130, 156, 182]) line(g, '#A97A4E', 2.4, [[x, 150], [130 + (x - 130) * 0.86, 246]]);
  }
});
/** hanging by its tail, head down, arms out below; the tail's hook at the top of the card */
const HANG = {
  w: 220, h: 500,
  draw(g) {
    piece(g, G.s[1], S([[96, 40], [98, 8], [128, 4], [140, 26], [134, 110], [156, 220], [104, 240], [104, 130]]), 0.8);
    let n = 0;
    for (const y of [214, 188, 162, 136, 110, 84, 58, 32]) scale(g, 118 + Math.max(0, y - 130) * 0.1, y, Math.PI, 0.95, G.s[n++ % 3]);
    // (the upright drawing's body turned over: belly to the left, to her)
    piece(g, G.skin2, C(84, 222, 60, 192, 14, 11), 0.6);
    piece(g, G.skin, S([[130, 210], [90, 206], [66, 244], [62, 300], [78, 344], [120, 350]]));
    piece(g, G.s[1], S([[88, 372], [122, 362], [152, 322], [160, 266], [146, 220], [104, 210], [106, 270], [92, 330]]), 0.8);
    for (const [x, y, a] of [[116, 228, 0.1], [138, 234, -0.1], [118, 252, 0], [141, 258, -0.1], [117, 277, 0], [140, 284, -0.2], [113, 302, 0.1], [133, 310, -0.3], [107, 328, 0.2], [124, 336, -0.4], [106, 352, -0.5]]) scale(g, x, y, Math.PI + a, 1.05, G.s[n++ % 3]);
    piece(g, G.skin, C(92, 318, 108, 420, 9.5, 8), 0.6);
    at(g, 80, 380, 0.5, [-1.05, 1.05], () => pangHead(g));
    piece(g, G.skin, C(86, 316, 128, 420, 9.5, 8), 0.8);
  }
};

/* ================= the bowerbird ================= */
const B = { b: '#3D5290', b2: '#2C3C70', l: '#5A72B4', beak: '#D8E2E2' };
const BIRD = (o = {}) => ({
  w: 260, h: 210,
  draw(g) {
    const legs = [[116, 158], [138, 158]];
    for (const [x, y] of legs) { piece(g, '#C9A86A', C(x, y, x + 2, 190, 4, 3.6), 0.4); piece(g, '#C9A86A', C(x - 4, 192, x + 16, 192, 3.6, 3), 0.4); }
    piece(g, B.b2, S([[70, 118], [22, 136], [14, 158], [44, 162], [92, 148]]), 0.7);
    if (o.dance) piece(g, B.b2, S([[108, 104], [66, 58], [58, 22], [92, 34], [124, 78]]), 0.8);
    piece(g, B.b, S([[66, 124], [84, 90], [126, 76], [160, 90], [166, 128], [138, 164], [96, 162]]));
    if (o.dance) piece(g, B.l, S([[116, 118], [78, 84], [62, 44], [102, 54], [142, 98]]), 0.8);
    else piece(g, B.l, S([[60, 134], [88, 100], [126, 100], [136, 122], [104, 146], [72, 148]]), 0.7);
    const hy = o.down ? 40 : 0, hx = o.down ? 16 : 0;
    piece(g, B.b, E(154 + hx, 74 + hy, 36, 33), 0.9);
    piece(g, B.beak, S([[182 + hx, 62 + hy], [212 + hx, 72 + hy], [216 + hx, 79 + hy], [184 + hx, 86 + hy]]), 0.5);
    eye(g, 166 + hx, 68 + hy, 5);
    cheek(g, 160 + hx, 84 + hy);
    if (o.holds) at(g, 217 + hx, 81 + hy, 0, o.k || 1, () => o.holds(g));
  }
});
const marble = g => { piece(g, '#4F8FD0', E(0, 0, 14, 14), 0.5); ink(g, '#BFE0F2', S([[-10, 4], [-2, -9], [9, -6], [2, 0], [-1, 9]])); };
const MARBLE = { w: 60, h: 60, draw(g) { at(g, 30, 30, 0, 1.55, () => marble(g)); } };
const cup = g => { piece(g, '#6E9BD6', E(26, 2, 13, 13), 0.5); ink(g, '#3D5290', E(26, 2, 6, 6)); piece(g, '#6E9BD6', S([[-26, -24], [24, -24], [24, 10], [12, 26], [-14, 26], [-26, 10]]), 0.8); ink(g, '#F4ECDC', P([[-28, -8], [28, -8], [28, 0], [-28, 0]])); };
const boot = g => { piece(g, '#4470B8', U(C(-10, -40, -10, 14, 19), C(-8, 18, 26, 22, 18, 15)), 0.8); piece(g, '#9FC3EA', rr(-31, -62, 42, 14, 5), 0.5); };
const cap = g => { piece(g, '#5AA6C9', E(0, 0, 20, 20), 0.7); ink(g, '#CFE8EE', E(0, 0, 12, 12)); };
const flower = g => { for (let i = 0; i < 5; i++) { const a = i * 1.257; piece(g, '#86B5E6', E(Math.cos(a) * 11, Math.sin(a) * 11, 9, 9), 0.4); } piece(g, '#F2D06B', E(0, 0, 6, 6), 0.4); };
/** the bower: two leaning rows of twigs, a round doorway between them */
const BOWER = {
  w: 260, h: 270,
  draw(g) {
    const tw = ['#A97A4E', '#C79A66', '#8D6A48', '#B98A5A'];
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = 130 + s * (46 + i * 8.5), top = 130 + s * (10 + i * 7); piece(g, tw[(i + (s > 0)) % 4], C(x, 252, top, 34 + i * 9 + (i % 2) * 12, 5.5, 3.6), 0.6); }
    ink(g, 'rgba(70,45,40,.0)', E(0, 0, 1, 1));
  }
};

/* ================= the pictures ================= */
const room = await new Promise((r, no) => { const i = new Image(); i.onload = () => r(i); i.onerror = no; i.src = '/tests/sketches/room.jpg'; });
const kid = (who, o) => ({ w: FIGS[who].w, h: FIGS[who].h, draw: q => drawKid(q, who, o) });
/** put a drawing down: its foot at (x, y) of the room's picture, k room pixels to a unit */
function put(g, D, x, y, k, { flip = 1, rot = 0, shade = true, top = false } = {}) {
  const c = cutout(D.w, D.h, q => D.draw(q, 0), grain, 3, 5);
  g.save(); g.translate(x, y);
  if (shade) { g.save(); g.fillStyle = 'rgba(60,35,20,.28)'; g.filter = 'blur(7px)'; g.beginPath(); g.ellipse(14, -4, D.w * k * 0.32, 13, 0, 0, 7); g.fill(); g.restore(); }
  g.rotate(rot); g.scale(flip, 1);
  g.shadowColor = 'rgba(50,25,15,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 4;
  g.drawImage(c, (-D.w * k) / 2, top ? 0 : -D.h * k, D.w * k, D.h * k); g.restore();
}
const girl = (g, x, y, o = {}) => put(g, kid('fenna', { view: 'side', ...o }), x, y, 285 / FIGS.fenna.h);
const IDEAS = {
  marter: {
    who: MARTEN, thing: MITTEN, close: [1285, 110, 580],
    scene(g, b) { put(g, CHEST(['shut', 'dive', 'through', 'found'][b]), 1650, 652, 0.86, { shade: false }); girl(g, 1375, 668); }
  },
  schubdier: {
    who: PANG(), thing: SHELL, close: [1130, 10, 750],
    scene(g, b) {
      const bx = 1610, by = 672;
      if (b === 0) { put(g, BASKET(true), bx + 30, by - 20, 0.85); put(g, PANG(), 1500, 690, 1.05, { flip: -1 }); girl(g, 1300, 676); return; }
      girl(g, 1330, 676);
      if (b === 1) { put(g, { w: 260, h: 260, draw: q => BASKET(true).draw(q) }, bx, by, 0.9); put(g, HANG, bx - 6, 24, 1.13, { top: true, shade: false });
        // (its hands are down in the basket: the basket's front once more, over them)
        g.save(); g.beginPath(); g.rect(bx - 120, by - 112, 240, 130); g.clip(); put(g, BASKET(true), bx, by, 0.9, { shade: false }); g.restore(); }
      if (b === 2) { put(g, BASKET(false, q => { at(q, 130, 118, 0, 1, () => { for (const [x, a] of [[-44, -0.5], [-22, -0.2], [0, 0], [22, 0.2], [44, 0.5]]) scale(q, x, 6, Math.PI + a, 1.5, G.s[(x / 22 + 4) % 3 | 0]); piece(q, G.s[1], S([[20, 14], [30, -40], [16, -78], [30, -96], [50, -76], [56, -30], [52, 14]]), 0.8); for (const y of [-64, -42, -20, 2]) scale(q, 40, y, Math.PI, 0.85, G.s[(-y / 22 + 5) % 3 | 0]); }); }), bx + 12, by, 0.9, { rot: 0.1 }); 
        put(g, { w: 60, h: 60, draw: q => piece(q, '#D9807A', E(30, 30, 20, 20)) }, 1480, 700, 0.95); put(g, { w: 60, h: 60, draw: q => piece(q, '#E3B24C', E(30, 30, 18, 18)) }, 1750, 712, 0.95); }
      if (b === 3) { put(g, BASKET(false), bx + 70, by - 40, 0.8, { rot: 0 }); put(g, PANG({ holds: true }), 1530, 712, 1.12, { flip: -1 }); }
    }
  },
  prieelvogel: {
    who: BIRD(), thing: MARBLE, close: [1200, 180, 580],
    scene(g, b) {
      put(g, BOWER, 1640, 600, 0.98, { shade: false });
      const row = [[boot, 1.0, 1440], [cup, 0.95, 1530], [cap, 1, 1604], [flower, 0.95, 1664], [marble, 0.8, 1712]];
      row.forEach(([d, k, x], i) => { if ((b === 2 && i === 1) || (b === 3 && i === 4)) return; put(g, { w: 100, h: 130, draw: q => at(q, 48, i === 0 ? 84 : i === 1 ? 96 : i === 4 ? 108 : 100, 0, 1, () => d(q)) }, x, 728, k, { shade: false }); });
      if (b === 0) put(g, BIRD(), 1640, 640, 0.86, { flip: -1 });
      if (b === 1) put(g, BIRD({ down: true }), 1610, 650, 0.86, { flip: -1 });
      if (b === 2) put(g, BIRD({ holds: cup, k: 1 }), 1600, 650, 0.86, { flip: -1 });
      if (b === 3) put(g, BIRD({ dance: true, holds: marble, k: 1 }), 1560, 650, 0.86, { flip: -1 });
      girl(g, 1290, 676);
    }
  }
};
function bubble(g, x, y, w, h, who, thing) {
  g.save(); g.shadowColor = 'rgba(40,20,20,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = '#FCF8F1'; g.beginPath();
  for (const [a, b, r, q] of [[0.5, 0.5, 0.4, 0.33], [0.2, 0.5, 0.17, 0.24], [0.8, 0.5, 0.17, 0.24], [0.34, 0.3, 0.2, 0.22], [0.62, 0.28, 0.22, 0.24], [0.36, 0.72, 0.2, 0.2], [0.66, 0.72, 0.2, 0.2]]) { g.moveTo(x + w * (a + r), y + h * b); g.ellipse(x + w * a, y + h * b, w * r, h * q, 0, 0, 7); }
  g.fill(); g.restore();
  const s1 = Math.min(125 / who.w, 116 / who.h), s2 = Math.min(76 / thing.w, 84 / thing.h), foot = y + h * 0.69;
  const pic = (D, cx, s) => g.drawImage(cutout(D.w, D.h, q => D.draw(q, 0), grain, 3, 4), cx - (D.w * s) / 2, foot - D.h * s, D.w * s, D.h * s);
  pic(who, x + w * 0.32, s1); pic(thing, x + w * 0.78, s2);
  g.fillStyle = '#E0625C'; g.beginPath(); const ax = x + w * 0.53, ay = y + h * 0.53; for (const [a, b] of [[0, -6], [18, -6], [18, -15], [36, 0], [18, 15], [18, 6], [0, 6]]) g.lineTo(ax + a, ay + b); g.fill();
}
export function sheet(name) {
  const I = IDEAS[name], W = 1500, TOP = 640, LOW = 372, c = document.createElement('canvas'); c.width = W; c.height = TOP + LOW + 14;
  const g = c.getContext('2d'); g.fillStyle = '#2E2320'; g.fillRect(0, 0, W, c.height);
  /** a window (x, y, w, h) on the sheet, showing the room from (rx, ry) at scale k */
  const win = (b, x, y, w, h, rx, ry, k) => { g.save(); g.beginPath(); g.roundRect(x, y, w, h, 14); g.clip(); g.translate(x, y); g.scale(k, k); g.translate(-rx, -ry); g.drawImage(room, 0, 0); I.scene(g, b); g.restore(); };
  win(0, 0, 0, W, TOP, 330, 60, W / 1680);
  for (let i = 1; i < 4; i++) { const [rx, ry, rw] = I.close; win(i, (i - 1) * 377, TOP + 12, 367, LOW, rx, ry, 367 / rw); }
  bubble(g, 1131, TOP + 40, 369, 310, I.who, I.thing);
  return c;
}
/** each figure by itself, big, beside the baby unicorn: to judge the faces */
export function faces() {
  const c = document.createElement('canvas'); c.width = 1500; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#d9c7a7'; g.fillRect(0, 0, 1500, 640);
  put(g, MARTEN, 260, 300, 1.4); put(g, PANG(), 640, 310, 1.3); put(g, BIRD(), 960, 300, 1.3); const u = Object.entries(FIGS).find(([k]) => /baby|klein|veulen/.test(k)) || ['', null];
  if (u[1]) put(g, { w: u[1].w, h: u[1].h, draw: q => u[1].draw(q, 0) }, 1300, 310, 260 / u[1].h);
  put(g, BALL, 150, 600, 1.2); put(g, HANG, 420, 620, 0.72); put(g, PANG({ holds: true }), 660, 620, 1.1); put(g, BIRD({ dance: true, holds: marble }), 940, 610, 1.2); put(g, MITTEN, 1140, 600, 1); put(g, SHELL, 1260, 600, 1.2); put(g, MARBLE, 1380, 600, 1.2);
  return c;
}
