// Sketches for the park island: who we could meet there, and a map of what there is to do. Ideas, not the game's camera.
import * as K from './regenboog-party-kit.js';
const { E, S, C, U, P, TAU, piece, ink, line, eye, put, kid, baby, beast, c3, fig, flat, ground, R, glow, finish, COL, CREAM, confetti, star, foot, rng, shade } = K;
const G = () => K.g;
const cheek = (g, x, y, r = 8) => ink(g, 'rgba(240,120,150,.42)', E(x, y, r, r * 0.62));
const smile = (g, x, y, w, c = '#8A3D4C') => line(g, c, 3, [[x - w, y], [x - w * 0.4, y + w * 0.4], [x + w * 0.4, y + w * 0.4], [x + w, y]]);
const st5 = (x, y, r, a = 0, k = 0.5) => P(Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + a + (i * Math.PI) / 5, q = i % 2 ? r * k : r; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; }));
/* ---- the fairy whose wand has the hiccups */
const FAIRY = { w: 230, h: 260, draw(g) {
  const skin = '#EDC3A0', hair = '#E58A4E', dress = '#8FD0C2';
  for (const s of [-1, 1]) { piece(g, '#E9DDF6', S([[112 + s * 18, 150], [112 + s * 50, 112], [112 + s * 78, 118], [112 + s * 72, 146], [112 + s * 40, 162]])); piece(g, '#F6EEFB', S([[112 + s * 18, 158], [112 + s * 52, 160], [112 + s * 62, 180], [112 + s * 36, 184]]), 0.5); }
  for (const s of [-1, 1]) { piece(g, skin, C(112 + s * 14, 208, 112 + s * 15, 230, 7)); piece(g, '#EF6F8E', S([[112 + s * 15 - 13, 222], [112 + s * 15 + 13, 222], [112 + s * 15 + 16 + s * 4, 248], [112 + s * 15 - 16 + s * 4, 248]])); piece(g, '#F6B7C6', C(112 + s * 15 - 11, 223, 112 + s * 15 + 11, 223, 4), 0.3); }
  piece(g, dress, S([[92, 132], [132, 132], [146, 178], [164, 210], [112, 222], [60, 210], [78, 178]]));
  for (const [x, y] of [[88, 194], [112, 204], [136, 192], [100, 174], [126, 170]]) ink(g, '#FFF6EA', E(x, y, 5, 5));
  piece(g, skin, C(88, 148, 62, 176, 8, 7)); piece(g, skin, C(136, 146, 172, 126, 8, 7));
  piece(g, hair, U(E(112, 74, 56, 52), E(74, 30, 20, 18), E(150, 30, 20, 18)));
  piece(g, skin, E(112, 88, 44, 40), 0.5); piece(g, hair, S([[66, 82], [70, 44], [112, 30], [154, 44], [158, 82], [140, 62], [112, 58], [92, 72]]), 0.4);
  for (const s of [-1, 1]) { ink(g, '#fff', E(112 + s * 18, 90, 11, 12)); eye(g, 112 + s * 18 + 3, 91, 6.4); }
  piece(g, '#C26E6E', E(114, 114, 6, 7), 0.2); cheek(g, 78, 106, 9); cheek(g, 146, 106, 9);
  piece(g, '#B98F68', C(166, 132, 192, 92, 3.4)); piece(g, '#F2CA62', st5(198, 78, 22, 0.35)); eye(g, 193, 78, 2.6); eye(g, 203, 81, 2.6);
} };
/* ---- the park's director, who is three gnomes in one coat */
const COAT = { w: 210, h: 330, draw(g) {
  const coat = '#5E77B8', coat2 = '#4C639F', skin = '#F0C8A4', red = '#D9605E';
  for (const [x, c] of [[64, '#7A5A48'], [92, '#7A5A48'], [122, '#9A6E50'], [150, '#9A6E50']]) piece(g, c, E(x, 316, 16, 9));
  piece(g, coat, S([[62, 118], [148, 118], [160, 180], [172, 250], [182, 312], [106, 306], [28, 312], [38, 250], [50, 180]]));
  piece(g, coat2, C(62, 140, 26, 200, 14, 13)); piece(g, coat2, C(150, 140, 188, 186, 14, 13)); piece(g, skin, E(22, 212, 10, 10)); piece(g, skin, E(194, 196, 10, 10));
  // the middle one looks out between two buttons, the lowest one's beard and nose hang out
  piece(g, '#2F2A40', S([[82, 184], [106, 172], [132, 184], [128, 206], [106, 212], [84, 206]]), 0); ink(g, skin, S([[86, 206], [90, 188], [106, 182], [124, 188], [126, 206], [106, 211]])); for (const s of [-1, 1]) { ink(g, '#fff', E(106 + s * 9, 193, 6.4, 7)); eye(g, 106 + s * 9 - 2, 194, 4); } piece(g, '#E8A48A', E(105, 204, 6, 5), 0.4);
  piece(g, '#F4ECDC', S([[84, 258], [126, 258], [132, 280], [110, 312], [104, 312], [80, 280]])); piece(g, '#E8A48A', E(105, 260, 9, 7.5), 0.6); for (const s of [-1, 1]) eye(g, 105 + s * 13, 249, 4);
  for (const y of [152, 228]) piece(g, '#F2CA62', E(106, y, 7.5, 7.5), 0.5); line(g, coat2, 3, [[106, 124], [106, 144]]);
  // the top one has a moustache on a string
  piece(g, skin, E(106, 86, 42, 38)); for (const s of [-1, 1]) piece(g, skin, E(106 + s * 42, 88, 9, 10), 0.4);
  for (const s of [-1, 1]) eye(g, 106 + s * 15 + 5, 82, 5.6); piece(g, '#6B4A3A', S([[106, 102], [82, 98], [62, 110], [70, 116], [92, 114], [110, 108]]), 0.6); piece(g, '#6B4A3A', S([[108, 106], [128, 106], [150, 124], [142, 128], [122, 122], [108, 114]]), 0.6); piece(g, '#E8A48A', E(107, 97, 9, 8), 0.5); cheek(g, 76, 98, 8);
  piece(g, '#33405F', S([[62, 58], [70, 14], [106, 8], [142, 14], [150, 58], [106, 66]])); piece(g, red, S([[62, 58], [64, 42], [106, 48], [148, 42], [150, 58], [106, 66]]), 0.3); piece(g, '#33405F', S([[42, 56], [106, 66], [170, 56], [164, 70], [106, 76], [48, 70]]), 0.6); piece(g, '#F2CA62', st5(106, 54, 9), 0.4);
} };
/* ---- the clown in the box who has a secret */
const JACK = { w: 220, h: 300, draw(g) {
  const skin = '#F3CDAE';
  for (let i = 0; i < 6; i++) piece(g, i % 2 ? '#F2CA62' : '#E9B24A', E(112 + Math.sin(i * 0.9) * 5, 212 - i * 13, 27 - i, 9), 0.5);
  piece(g, '#EF6F8E', S([[78, 150], [146, 150], [150, 124], [112, 112], [74, 124]])); for (let i = 0; i < 5; i++) piece(g, i % 2 ? '#FFF6EA' : '#8FBFE8', E(80 + i * 16, 124 + (i % 2) * 4, 12, 10), 0.4);
  piece(g, '#EF6F8E', C(78, 136, 48, 164, 9, 8)); piece(g, '#FFF6EA', E(44, 168, 11, 11));
  piece(g, skin, E(112, 82, 40, 38));
  piece(g, '#8FD0C2', S([[70, 74], [64, 40], [30, 34], [18, 62], [30, 70], [46, 56], [84, 34], [112, 40]])); piece(g, '#B8A0E6', S([[154, 74], [160, 40], [196, 30], [210, 58], [198, 68], [180, 52], [142, 32], [108, 40]])); piece(g, '#F2CA62', S([[74, 68], [84, 34], [112, 4], [140, 34], [150, 68], [112, 56]]), 0.6); for (const [x, y] of [[23, 70], [204, 68], [112, 4]]) piece(g, '#FFF6EA', E(x, y + 3, 9, 9), 0.6);
  for (const s of [-1, 1]) { ink(g, '#fff', E(112 + s * 15, 78, 10, 12)); eye(g, 112 + s * 15 - 4, 77, 5.6); } piece(g, '#EF6F8E', E(111, 92, 8, 7.4), 0.5); cheek(g, 82, 96, 8); cheek(g, 143, 96, 8);
  piece(g, '#EF6F8E', C(148, 138, 134, 118, 9, 8)); // a white glove over the mouth keeps the secret in
  piece(g, '#FFF6EA', U(E(122, 112, 17, 11), E(108, 106, 6, 5), E(107, 113, 6, 5), E(110, 120, 6, 4.6)), 0.8);
  piece(g, '#6E8FCB', P([[48, 208], [176, 208], [176, 292], [48, 292]])); for (let i = 0; i < 3; i++) piece(g, COL[(i * 2 + 1) % 6], P([[62 + i * 36, 250], [80 + i * 36, 224], [98 + i * 36, 250], [80 + i * 36, 276]]), 0.4); piece(g, '#F2CA62', P([[42, 204], [182, 204], [182, 216], [42, 216]]), 0.6); piece(g, '#B98F68', C(176, 252, 196, 252, 4)); piece(g, '#B98F68', C(196, 252, 196, 232, 4)); piece(g, '#EF6F8E', E(196, 228, 8, 8));
} };
const tag = (t, x, y, r = 14) => { const g = G(); flat('#fffaf0', E(x, y, r, r), { edge: 0, lift: 0.8 }); g.fillStyle = '#5c4a5e'; g.font = `700 ${r * 1.15}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1); };
const pics = {};
pics.who = () => {
  K.scene(860, 340); const g = G(); g.fillStyle = '#e9e6e6'; g.fillRect(0, 0, 860, 340); for (let i = 0; i < 28; i += 2) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(i * 31, 0, 31, 260); } ground('#f3efe7', '#cfc7ba', R(-10, 258, 880, 100), 0);
  put(kid('anna'), 58, 306, 112);
  // A: whatever the wand hits by accident loses its colour; the flamingo has half gone
  put(fig(FAIRY, 'fee'), 206, 306, 150); for (const [x, y, c] of [[272, 150, COL[0]], [286, 168, COL[2]], [264, 134, COL[3]], [292, 140, COL[1]], [280, 122, COL[4]]]) flat(c, E(x, y, 4, 4), { lift: 0.4 });
  put(fig(COAT, 'jas'), 392, 308, 224);
  put(fig(JACK, 'doos'), 566, 308, 196);
  // D: the horse that got loose, pole and all
  const hx = 742; flat('#e6c25e', R(hx - 5, 66, 10, 226, 4), { edge: 1.6 }); put(beast('molenpaard', 0), hx, 254, 128, { floor: false }); flat('#ef6f8e', E(hx, 64, 11, 11), { edge: 1.4 }); flat('#e6c25e', E(hx, 294, 15, 6), { edge: 1.2 });
  g.save(); g.strokeStyle = 'rgba(110,90,120,.45)'; g.lineWidth = 2.6; g.setLineDash([5, 6]); for (const x of [676]) { g.beginPath(); g.arc(x, 296, 34, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } g.restore(); for (const [x, c] of [[640, '#4fa3d8'], [806, '#f0b429']]) { g.save(); g.translate(x, 302); g.scale(1, 0.5); g.fillStyle = c; g.beginPath(); st5(0, 0, 15, 0.3)(g); g.fill(); g.restore(); }
  tag('A', 206, 26); tag('B', 392, 26); tag('C', 566, 26); tag('D', 742, 26); finish(0.1);
};
/* ---- the map ---- */
const tree = (x, y, s, i) => { for (let k = -2; k < 3; k++) { const g = G(); g.save(); g.translate(x, y); g.rotate(k * 0.62); flat(['#5f9a6b', '#7bb277', '#4b8462'][(i + k + 6) % 3], S([[0, 3], [-s * 0.26, -s * 0.5], [0, -s * 1.1], [s * 0.26, -s * 0.5]]), { lift: 0.5, edge: 0.7 }); g.restore(); } };
const word = (n, t, x, y, a = 'left') => { const g = G(); g.font = '600 12.5px Georgia,serif'; const w = g.measureText(t).width + 30, x0 = a === 'left' ? x : x - w / 2; flat('#fffaf0', R(x0, y - 10, w, 20, 10), { lift: 0.8 }); flat('#ef6f8e', E(x0 + 11, y, 8.5, 8.5), { lift: 0 }); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 11px Georgia,serif'; g.fillText(n, x0 + 11, y + 0.6); g.fillStyle = '#4b3d4d'; g.textAlign = 'left'; g.font = '600 12.5px Georgia,serif'; g.fillText(t, x0 + 23, y + 0.8); };
pics.map = () => {
  K.scene(960, 720); const g = G(); g.fillStyle = '#7fb4d0'; g.fillRect(0, 0, 960, 720); g.fillStyle = 'rgba(255,255,255,.28)'; const r = rng(4); for (let i = 0; i < 70; i++) g.fillRect(r() * 960, r() * 720, 16 + r() * 18, 2);
  const shore = S([[110, 250], [150, 130], [330, 84], [560, 84], [720, 130], [790, 250], [780, 400], [720, 500], [610, 610], [450, 668], [280, 640], [180, 540], [110, 410]]);
  flat('#a9d3e2', q => { q.save?.(); shore(q); }, { lift: 0, edge: 16, ecol: '#a9d3e2' }); ground('#f0dcb4', '#c9a878', shore, 9);
  // the park's floor and the jungle's
  flat('#f4d9d3', S([[136, 254], [172, 152], [336, 110], [556, 110], [700, 152], [764, 256], [754, 392], [704, 470], [200, 470], [136, 400]]), { lift: 0.3 });
  flat('#a9c98a', S([[176, 498], [708, 498], [640, 570], [600, 596], [446, 646], [290, 620], [206, 550]]), { lift: 0.3 });
  // paths
  g.save(); g.strokeStyle = '#fbeee0'; g.lineCap = 'round'; g.lineWidth = 20; for (const p of [[[440, 470], [440, 410]], [[440, 380], [280, 420], [240, 380]], [[440, 370], [600, 420], [640, 380]], [[440, 340], [440, 260], [440, 220]], [[330, 330], [280, 270], [236, 270]], [[540, 330], [620, 270], [660, 270]]]) { g.beginPath(); g.moveTo(...p[0]); p.length > 2 ? g.quadraticCurveTo(...p[1], ...p[2]) : g.lineTo(...p[1]); g.stroke(); } g.strokeStyle = '#e8d9ad'; g.lineWidth = 15; g.beginPath(); g.moveTo(300, 590); g.bezierCurveTo(360, 540, 420, 640, 470, 580); g.bezierCurveTo(500, 548, 440, 530, 440, 486); g.stroke(); g.restore();
  // 9: the roller coaster along the back, down into the sea in the east
  const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120, x = 300 + t * 560; let y = 150; if (t < 0.22) y = 176 - 40 * Math.sin((t / 0.22) * Math.PI) ** 2; else if (t < 0.6) y = 176 - 118 * (0.5 - 0.5 * Math.cos(((t - 0.22) / 0.38) * Math.PI)); else y = 58 + 300 * (0.5 - 0.5 * Math.cos(((t - 0.6) / 0.4) * Math.PI)); pts.push([x, y]); }
  pts.forEach(([x, y], i) => { if (i % 5 === 0 && i < 104) flat('#c9a9e0', R(x - 2, y, 4, Math.max(6, (i < 72 ? 196 : 196 + (i - 72) * 4.6) - y)), { lift: 0.4 }); }); g.save(); g.shadowColor = 'rgba(50,30,60,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 4; g.lineJoin = 'round'; for (const [c, w] of [['#f7f1e5', 11], ['#ef6f8e', 7.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); g.shadowColor = 'transparent'; } g.restore();
  glow(636, 36, 46, '255,226,130', 0.8); put(star(), 636, 34, 34, { floor: false, ay: 0.5 });
  const hull = (x, y, k, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); flat('#8fc3e0', S([[-46, -24], [0, -18], [50, -28], [34, -4], [0, 0], [-34, -3]]), { edge: 1.6 }); g.restore(); };
  hull(368, 136, 0.7, 0.16);
  // 8: the big wheel
  const wx = 206, wy = 196; flat('#7fa8d8', P([[wx - 4, wy], [wx + 4, wy], [wx + 34, wy + 78], [wx + 24, wy + 78], [wx, wy + 18], [wx - 24, wy + 78], [wx - 34, wy + 78]]), { edge: 0.8 }); g.save(); g.strokeStyle = '#f2ca62'; g.lineWidth = 5; g.beginPath(); g.arc(wx, wy, 56, 0, TAU); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * 56, wy + Math.sin(a) * 56); g.stroke(); } g.restore(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; flat(COL[i % 6], q => { q.arc(wx + Math.cos(a) * 56, wy + Math.sin(a) * 56, 10, 0, Math.PI); q.closePath(); }, { edge: 1 }); }
  // 7: the ball bath under the gumball machine
  flat('#e98a8a', R(646, 236, 44, 24, 4), { edge: 1.2 }); flat('#e4f1f4', E(668, 212, 30, 30), { edge: 1.4 }); const b = rng(8); for (let i = 0; i < 26; i++) { const a = b() * TAU, q = Math.sqrt(b()) * 24; flat(COL[i % 6], E(668 + Math.cos(a) * q, 216 + Math.sin(a) * q * 0.85, 4.6, 4.6), { lift: 0.2 }); } flat('#c96a72', E(660, 282, 66, 22), { edge: 1.4 }); for (let i = 0; i < 80; i++) { const a = b() * TAU, q = Math.sqrt(b()); flat(COL[i % 6], E(660 + Math.cos(a) * q * 58, 280 + Math.sin(a) * q * 16, 5.4, 5.4), { lift: 0.2 }); }
  // 4: the square with the merry-go-round
  const mx = 440, my = 372; flat('#fbeee0', E(mx, my + 6, 92, 34), { lift: 0.2 }); for (const x of [-36, -13, 13, 36]) flat('#fff6ea', R(mx + x - 2, my - 50, 4, 50), { lift: 0.3 }); for (const x of [-24, 24]) put(beast('molenpaard', 0), mx + x, my - 4, 32, { floor: false, sh: 0.4 }); flat('#8fd0c2', E(mx, my + 1, 54, 9), { edge: 1 }); flat('#ef8fae', P([[mx - 58, my - 48], [mx, my - 88], [mx + 58, my - 48]]), { edge: 1.2 }); for (let i = 0; i < 7; i++) flat(i % 2 ? '#fff6ea' : '#f2ca62', q => { q.arc(mx - 50 + i * 16.6, my - 49, 8.3, 0, Math.PI); q.closePath(); }, { lift: 0.4 });
  // 5: the big sheet of paper with paint and prints
  flat('#fffaf0', P([[176, 356], [304, 356], [322, 430], [158, 430]]), { edge: 1.4 }); const q = rng(11), cc = ['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429']; for (let i = 0; i < 12; i++) { g.save(); g.translate(184 + (i % 6) * 20, 372 + Math.floor(i / 6) * 28 + (i % 2) * 9); g.scale(1, 0.7); g.rotate(1.2 + q()); if (i % 3) foot(0, 0, 7, 0, cc[i % 4]); else { g.fillStyle = cc[i % 4]; g.beginPath(); st5(0, 0, 8)(g); g.fill(); } g.restore(); } for (let i = 0; i < 4; i++) { flat('#c9d2d6', R(150 + i * 4 - (i % 2) * 18, 350 + i * 20, 14, 14, 2), { edge: 0.8 }); flat(cc[i], E(157 + i * 4 - (i % 2) * 18, 351 + i * 20, 7, 3), { lift: 0 }); }
  // 6: the garden: flamingos, alpacas, maypole
  flat('#c3d9a0', S([[566, 350], [650, 330], [736, 352], [730, 430], [640, 450], [570, 424]]), { lift: 0.3 }); flat('#9fd0de', E(610, 410, 34, 14), { edge: 1 }); put(beast('flamingo', 0), 598, 412, 44); put(beast('flamingo', 2), 622, 416, 42, { flip: true }); put(c3('alpaca', 0), 706, 426, 46); flat('#fff6ea', R(660, 330, 4, 86), { edge: 0.8 }); for (const [x, c] of [[-28, 0], [-15, 1], [15, 2], [28, 3]]) { g.strokeStyle = COL[c]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(662, 332); g.quadraticCurveTo(662 + x * 0.7, 366, 662 + x, 404); g.stroke(); } flat('#ef8fae', E(662, 330, 9, 7), { edge: 1 });
  // 3: wall and doors
  flat('#c4b59e', S([[104, 470], [134, 452], [300, 462], [400, 462], [480, 462], [600, 462], [742, 450], [768, 470], [742, 502], [440, 512], [134, 502]]), { edge: 1.2 }); for (let i = 0; i < 26; i++) if (i < 11 || i > 14) flat('#b3a48e', R(132 + i * 23.5, 470 + (i % 2) * 14, 17, 9, 3), { lift: 0.2 }); for (const s of [-1, 1]) flat(s < 0 ? '#7f97a0' : '#8ba4ac', P([[440, 420], [440 + s * 42, 426], [440 + s * 42, 510], [440, 510]]), { edge: 1.6 }); flat('#241c2c', R(450, 446, 22, 10, 3), { lift: 0 }); for (const x of [457, 465]) flat('#fff8e8', E(x, 451, 3, 3.4), { lift: 0 }); flat('#fff6df', q => { q.moveTo(446, 510); q.arc(453, 498, 7, Math.PI, 0); q.lineTo(460, 510); }, { lift: 0 }); flat('#7d5f48', R(378, 440, 5, 66), { edge: 0.8 }); flat('#7d5f48', R(362, 438, 22, 5), { edge: 0.8 }); flat('#e6b748', S([[356, 462], [362, 444], [370, 444], [376, 462]]), { edge: 1 });
  // 1 and 2: the jungle
  const j = rng(3); [[200, 540], [232, 574], [250, 520], [330, 536], [370, 520], [352, 618], [400, 640], [404, 568], [510, 536], [540, 590], [520, 632], [580, 560], [610, 530], [650, 528], [590, 604], [300, 626], [470, 636]].forEach(([x, y], i) => tree(x, y + 8, 28 + j() * 14, i)); put(kid('anna', { pose: 'sit' }), 286, 604, 44); put(beast('papegaai', 1), 372, 572, 30, { flip: true, floor: false });
  g.save(); g.lineCap = 'round'; for (const [c, w, d] of [[CREAM, 8, []], ['#ec8a5e', 6, []], ['#f6d28a', 6, [4, 8]]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d); g.lineCap = d.length ? 'butt' : 'round'; g.beginPath(); g.moveTo(512, 612); g.bezierCurveTo(520, 598, 530, 620, 540, 608); g.bezierCurveTo(548, 598, 556, 612, 562, 602); g.stroke(); } g.restore(); flat('#ec8a5e', E(565, 600, 6, 5), { edge: 1 });
  // 10: the jetty and what lies out at sea
  flat('#b98f68', P([[770, 330], [842, 398], [832, 408], [762, 342]]), { edge: 1.2 }); hull(884, 420, 0.85); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.setLineDash([3, 8]); g.lineCap = 'round'; g.lineWidth = 3; for (const p of [[[892, 396], [930, 320], [900, 262]], [[896, 434], [930, 500], [890, 540]], [[880, 436], [860, 560], [800, 620]]]) { g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); } g.restore();
  flat('#c8c2cf', S([[854, 236], [868, 180], [890, 160], [914, 180], [934, 236], [894, 246]]), { edge: 1 }); flat('#efe6ee', R(882, 112, 24, 58), { edge: 1 }); flat('#a88fd8', P([[876, 114], [894, 82], [912, 114]]), { edge: 1 });
  flat('#f3d9a1', E(890, 572, 38, 13), { edge: 1.2 }); flat('#8d6a4c', C(896, 570, 902, 536, 3), { lift: 0.4 }); tree(902, 538, 24, 1); flat('#9a6e50', R(864, 558, 18, 13, 2), { edge: 1 }); flat('#f2ca62', R(864, 562, 18, 3), { lift: 0 });
  flat('#b9c98a', E(780, 664, 40, 13), { edge: 1.2 }); flat('#b98f68', R(772, 642, 16, 13, 2), { edge: 1 }); g.strokeStyle = '#7a5a5e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(773, 643); g.lineTo(764, 616); g.moveTo(787, 643); g.lineTo(796, 616); g.stroke(); flat('#ef8fae', S([[780, 634], [756, 612], [752, 588], [780, 572], [808, 588], [804, 612]]), { edge: 1.4 }); flat('#fff6ea', S([[780, 634], [772, 606], [772, 586], [780, 572], [788, 586], [788, 606]]), { lift: 0 });
  word('1', 'landing, alone', 196, 640); word('2', 'follow the parrot', 566, 640); word('3', 'big doors, bell, tiny door', 488, 520); word('4', 'square with merry-go-round', 440, 398, 'mid'); word('5', 'making the paper', 160, 444); word('6', 'garden: flamingos, alpacas, maypole', 536, 446); word('7', 'ball bath', 612, 314); word('8', 'big wheel', 164, 284); word('9', 'roller coaster, star on top', 408, 216); word('10', 'jetty', 800, 372);
  word('a', 'castle', 860, 258); word('b', 'treasure', 846, 596); word('c', 'balloon', 742, 690); finish(0.14);
};
/* ---- the roller coaster round the whole fair: hills at the back, low along the sides, on top of the wall in front ---- */
const smooth = (p, n = 14) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(p[p.length - 1]); return o; };
const rail = (g, pts, col = '#ef6f8e') => { g.save(); g.shadowColor = 'rgba(50,30,60,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 4; g.lineJoin = g.lineCap = 'round'; for (const [c, w] of [['#f7f1e5', 11], [col, 7.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); g.shadowColor = 'transparent'; } g.restore(); };
const posts = (pts, step, to) => pts.forEach(([x, y], i) => { if (i % step === step >> 1) { const h = to(x, y) - y; if (h > 5) flat('#c9a9e0', R(x - 2, y, 4, h), { lift: 0.4 }); } });
const arrow = (x, y, a) => { const g = G(); g.save(); g.translate(x, y); g.rotate(a); flat('#fffaf0', P([[11, 0], [-7, -8], [-3, 0], [-7, 8]]), { lift: 0.6 }); g.restore(); };
const BACK = smooth([[136, 372], [128, 300], [138, 236], [176, 168], [236, 118], [300, 104], [360, 134], [410, 160], [460, 128], [505, 118], [548, 146], [584, 140], [620, 92], [662, 64], [704, 92], [738, 160]]);
const SEA = smooth([[738, 160], [776, 268], [812, 360], [848, 402], [872, 408]]), HOME = smooth([[738, 160], [756, 232], [762, 320], [764, 400], [752, 442], [700, 448]]);
const FRONT = smooth([[700, 448], [600, 456], [520, 446], [478, 416], [440, 408], [402, 416], [360, 446], [290, 456], [190, 452], [148, 428], [136, 372]]);
function loopBack(g) {
  posts(BACK, 7, (x, y) => (x < 170 ? y + 14 : x < 600 ? 196 : 204)); posts(SEA, 9, (x, y) => (x < 800 ? y + 60 : y)); posts(HOME, 9, (x, y) => y + 16);
  rail(g, SEA, '#6fa8d6'); rail(g, HOME); rail(g, BACK); flat('#f2ca62', E(738, 160, 8, 8), { edge: 1.4 });
  glow(662, 32, 42, '255,226,130', 0.8); put(star(), 662, 32, 32, { floor: false, ay: 0.5 });
}
function loopFront(g) {
  posts(FRONT, 8, (x, y) => (x > 396 && x < 484 ? y : 464)); rail(g, FRONT);
  for (const [x, y, a] of [[134, 262, -1.45], [268, 106, -0.35], [483, 119, -0.25], [600, 110, -1.1], [765, 384, 1.5], [640, 453, 3.0], [250, 457, 3.15]]) arrow(x, y, a); arrow(812, 360, 1.0);
  station();
}
/** where the ride begins, just past the switch: the last parcel stands on the rails here, later the ordinary cart */
function station() {
  const g = G(), x = 762, y = 316; for (const d of [-44, 40]) flat('#fff6ea', R(x + d, y - 46, 4, 50), { lift: 0.4 }); flat('#f2ca62', R(x - 50, y + 2, 100, 10, 2), { edge: 1 });
  const hull = S([[x - 44, y - 34], [x - 26, y - 18], [x, y - 14], [x + 26, y - 18], [x + 44, y - 34], [x + 34, y - 4], [x, y + 4], [x - 34, y - 4]]); flat('#fffaf0', hull, { edge: 1.6 }); const q = rng(6), cc = ['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429']; for (let i = 0; i < 7; i++) { g.save(); g.translate(x - 27 + i * 9, y - 9 + (i % 2) * 6); g.rotate(q() * 6); foot(0, 0, 4, 0, cc[i % 4]); g.restore(); }
  flat('#ef8fae', P([[x - 58, y - 44], [x, y - 70], [x + 58, y - 44]]), { edge: 1.2 }); K.bow(x, y - 16, 11, '#8a5fd0');
}
/** the ribbon she winds in, past everything there is, to the bow of the last parcel */
function ribbon(g) {
  const p = smooth([[398, 432], [366, 400], [352, 350], [312, 310], [316, 262], [380, 244], [470, 256], [540, 300], [580, 344], [640, 362], [694, 350], [712, 320], [660, 306], [604, 290], [622, 262], [680, 272], [724, 296], [758, 300]]); g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(50,30,60,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 2; g.strokeStyle = '#8a5fd0'; g.lineWidth = 5; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.stroke(); g.restore();
  put(kid('fenna', { view: 'side' }), 386, 446, 42, { sh: 0.5 });
}
pics.loop = () => {
  K.scene(960, 720); const g = G(); g.fillStyle = '#7fb4d0'; g.fillRect(0, 0, 960, 720); g.fillStyle = 'rgba(255,255,255,.28)'; const r = rng(4); for (let i = 0; i < 70; i++) g.fillRect(r() * 960, r() * 720, 16 + r() * 18, 2);
  const shore = S([[110, 250], [150, 130], [330, 84], [560, 84], [720, 130], [790, 250], [780, 400], [720, 500], [610, 610], [450, 668], [280, 640], [180, 540], [110, 410]]);
  flat('#a9d3e2', q => { q.save?.(); shore(q); }, { lift: 0, edge: 16, ecol: '#a9d3e2' }); ground('#f0dcb4', '#c9a878', shore, 9);
  // the park's floor and the jungle's
  flat('#f4d9d3', S([[136, 254], [172, 152], [336, 110], [556, 110], [700, 152], [764, 256], [754, 392], [704, 470], [200, 470], [136, 400]]), { lift: 0.3 });
  flat('#a9c98a', S([[176, 498], [708, 498], [640, 570], [600, 596], [446, 646], [290, 620], [206, 550]]), { lift: 0.3 });
  // paths
  g.save(); g.strokeStyle = '#fbeee0'; g.lineCap = 'round'; g.lineWidth = 20; for (const p of [[[440, 470], [440, 410]], [[440, 380], [280, 420], [240, 380]], [[440, 370], [600, 420], [640, 380]]]) { g.beginPath(); g.moveTo(...p[0]); p.length > 2 ? g.quadraticCurveTo(...p[1], ...p[2]) : g.lineTo(...p[1]); g.stroke(); } g.strokeStyle = '#e8d9ad'; g.lineWidth = 15; g.beginPath(); g.moveTo(300, 590); g.bezierCurveTo(360, 540, 420, 640, 470, 580); g.bezierCurveTo(500, 548, 440, 530, 440, 486); g.stroke(); g.restore();
  const hull = (x, y, k, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); flat('#8fc3e0', S([[-46, -24], [0, -18], [50, -28], [34, -4], [0, 0], [-34, -3]]), { edge: 1.6 }); g.restore(); };
  loopBack(g);
  // 8: the big wheel
  const wx = 206, wy = 196; flat('#7fa8d8', P([[wx - 4, wy], [wx + 4, wy], [wx + 34, wy + 78], [wx + 24, wy + 78], [wx, wy + 18], [wx - 24, wy + 78], [wx - 34, wy + 78]]), { edge: 0.8 }); g.save(); g.strokeStyle = '#f2ca62'; g.lineWidth = 5; g.beginPath(); g.arc(wx, wy, 56, 0, TAU); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * 56, wy + Math.sin(a) * 56); g.stroke(); } g.restore(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; flat(COL[i % 6], q => { q.arc(wx + Math.cos(a) * 56, wy + Math.sin(a) * 56, 10, 0, Math.PI); q.closePath(); }, { edge: 1 }); }
  // 7: the ball bath under the gumball machine
  flat('#e98a8a', R(646, 236, 44, 24, 4), { edge: 1.2 }); flat('#e4f1f4', E(668, 212, 30, 30), { edge: 1.4 }); const b = rng(8); for (let i = 0; i < 26; i++) { const a = b() * TAU, q = Math.sqrt(b()) * 24; flat(COL[i % 6], E(668 + Math.cos(a) * q, 216 + Math.sin(a) * q * 0.85, 4.6, 4.6), { lift: 0.2 }); } flat('#c96a72', E(660, 282, 66, 22), { edge: 1.4 }); for (let i = 0; i < 80; i++) { const a = b() * TAU, q = Math.sqrt(b()); flat(COL[i % 6], E(660 + Math.cos(a) * q * 58, 280 + Math.sin(a) * q * 16, 5.4, 5.4), { lift: 0.2 }); }
  // 4: the square with the merry-go-round
  const mx = 440, my = 372; flat('#fbeee0', E(mx, my + 6, 92, 34), { lift: 0.2 }); for (const x of [-36, -13, 13, 36]) flat('#fff6ea', R(mx + x - 2, my - 50, 4, 50), { lift: 0.3 }); for (const x of [-24, 24]) put(beast('molenpaard', 0), mx + x, my - 4, 32, { floor: false, sh: 0.4 }); flat('#8fd0c2', E(mx, my + 1, 54, 9), { edge: 1 }); flat('#ef8fae', P([[mx - 58, my - 48], [mx, my - 88], [mx + 58, my - 48]]), { edge: 1.2 }); for (let i = 0; i < 7; i++) flat(i % 2 ? '#fff6ea' : '#f2ca62', q => { q.arc(mx - 50 + i * 16.6, my - 49, 8.3, 0, Math.PI); q.closePath(); }, { lift: 0.4 });
  // 5: the big sheet of paper with paint and prints
  flat('#fffaf0', P([[176, 356], [304, 356], [322, 430], [158, 430]]), { edge: 1.4 }); const q = rng(11), cc = ['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429']; for (let i = 0; i < 12; i++) { g.save(); g.translate(184 + (i % 6) * 20, 372 + Math.floor(i / 6) * 28 + (i % 2) * 9); g.scale(1, 0.7); g.rotate(1.2 + q()); if (i % 3) foot(0, 0, 7, 0, cc[i % 4]); else { g.fillStyle = cc[i % 4]; g.beginPath(); st5(0, 0, 8)(g); g.fill(); } g.restore(); } for (let i = 0; i < 4; i++) { flat('#c9d2d6', R(190 + i * 28, 334, 14, 14, 2), { edge: 0.8 }); flat(cc[i], E(197 + i * 28, 335, 7, 3), { lift: 0 }); }
  // 6: the garden: flamingos, alpacas, maypole
  flat('#c3d9a0', S([[566, 350], [650, 330], [736, 352], [730, 430], [640, 450], [570, 424]]), { lift: 0.3 }); flat('#9fd0de', E(610, 410, 34, 14), { edge: 1 }); put(beast('flamingo', 0), 598, 412, 44); put(beast('flamingo', 2), 622, 416, 42, { flip: true }); put(c3('alpaca', 0), 706, 426, 46); flat('#fff6ea', R(660, 330, 4, 86), { edge: 0.8 }); for (const [x, c] of [[-28, 0], [-15, 1], [15, 2], [28, 3]]) { g.strokeStyle = COL[c]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(662, 332); g.quadraticCurveTo(662 + x * 0.7, 366, 662 + x, 404); g.stroke(); } flat('#ef8fae', E(662, 330, 9, 7), { edge: 1 });
  // 3: wall and doors
  flat('#c4b59e', S([[104, 470], [134, 452], [300, 462], [400, 462], [480, 462], [600, 462], [742, 450], [768, 470], [742, 502], [440, 512], [134, 502]]), { edge: 1.2 }); for (let i = 0; i < 26; i++) if (i < 11 || i > 14) flat('#b3a48e', R(132 + i * 23.5, 470 + (i % 2) * 14, 17, 9, 3), { lift: 0.2 }); for (const s of [-1, 1]) flat(s < 0 ? '#7f97a0' : '#8ba4ac', P([[440, 420], [440 + s * 42, 426], [440 + s * 42, 510], [440, 510]]), { edge: 1.6 }); flat('#241c2c', R(450, 446, 22, 10, 3), { lift: 0 }); for (const x of [457, 465]) flat('#fff8e8', E(x, 451, 3, 3.4), { lift: 0 }); flat('#fff6df', q => { q.moveTo(446, 510); q.arc(453, 498, 7, Math.PI, 0); q.lineTo(460, 510); }, { lift: 0 }); flat('#7d5f48', R(378, 440, 5, 66), { edge: 0.8 }); flat('#7d5f48', R(362, 438, 22, 5), { edge: 0.8 }); flat('#e6b748', S([[356, 462], [362, 444], [370, 444], [376, 462]]), { edge: 1 });
  loopFront(g);
  // 1 and 2: the jungle
  const j = rng(3); [[200, 540], [232, 574], [250, 520], [330, 536], [370, 520], [352, 618], [400, 640], [404, 568], [510, 536], [540, 590], [520, 632], [580, 560], [610, 530], [650, 528], [590, 604], [300, 626], [470, 636]].forEach(([x, y], i) => tree(x, y + 8, 28 + j() * 14, i)); put(kid('anna', { pose: 'sit' }), 286, 604, 44); put(beast('papegaai', 1), 372, 572, 30, { flip: true, floor: false });
  g.save(); g.lineCap = 'round'; for (const [c, w, d] of [[CREAM, 8, []], ['#ec8a5e', 6, []], ['#f6d28a', 6, [4, 8]]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d); g.lineCap = d.length ? 'butt' : 'round'; g.beginPath(); g.moveTo(512, 612); g.bezierCurveTo(520, 598, 530, 620, 540, 608); g.bezierCurveTo(548, 598, 556, 612, 562, 602); g.stroke(); } g.restore(); flat('#ec8a5e', E(565, 600, 6, 5), { edge: 1 });
  // 10: the jetty and what lies out at sea
  flat('#b98f68', P([[792, 350], [846, 398], [836, 408], [782, 360]]), { edge: 1.2 }); hull(884, 420, 0.85); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.setLineDash([3, 8]); g.lineCap = 'round'; g.lineWidth = 3; for (const p of [[[892, 396], [930, 320], [900, 262]], [[896, 434], [930, 500], [890, 540]], [[880, 436], [860, 560], [800, 620]]]) { g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); g.stroke(); } g.restore();
  flat('#c8c2cf', S([[854, 236], [868, 180], [890, 160], [914, 180], [934, 236], [894, 246]]), { edge: 1 }); flat('#efe6ee', R(882, 112, 24, 58), { edge: 1 }); flat('#a88fd8', P([[876, 114], [894, 82], [912, 114]]), { edge: 1 });
  flat('#f3d9a1', E(890, 572, 38, 13), { edge: 1.2 }); flat('#8d6a4c', C(896, 570, 902, 536, 3), { lift: 0.4 }); tree(902, 538, 24, 1); flat('#9a6e50', R(864, 558, 18, 13, 2), { edge: 1 }); flat('#f2ca62', R(864, 562, 18, 3), { lift: 0 });
  flat('#b9c98a', E(780, 664, 40, 13), { edge: 1.2 }); flat('#b98f68', R(772, 642, 16, 13, 2), { edge: 1 }); g.strokeStyle = '#7a5a5e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(773, 643); g.lineTo(764, 616); g.moveTo(787, 643); g.lineTo(796, 616); g.stroke(); flat('#ef8fae', S([[780, 634], [756, 612], [752, 588], [780, 572], [808, 588], [804, 612]]), { edge: 1.4 }); flat('#fff6ea', S([[780, 634], [772, 606], [772, 586], [780, 572], [788, 586], [788, 606]]), { lift: 0 });
  ribbon(g);
  word('1', 'landing, alone', 196, 640); word('2', 'follow the parrot', 566, 640); word('3', 'big doors, bell, tiny door', 488, 520); word('4', 'square with merry-go-round', 440, 398, 'mid'); word('5', 'making the paper', 166, 434); word('6', 'garden: flamingos, alpacas, maypole', 536, 430); word('7', 'ball bath', 612, 314); word('8', 'big wheel', 164, 286); word('9', 'wrapped boat', 818, 296); word('10', 'the last hill, with the star', 400, 66); word('11', 'jetty', 806, 446);
  word('a', 'castle', 860, 258); word('b', 'treasure', 846, 596); word('c', 'balloon', 742, 690); finish(0.14);
};
/* ---- the fair as three places: the square, the workshop behind its fronts, the water garden over the bridge ---- */
pics.areas = () => {
  K.scene(960, 640); const g = G();
  // ?mirror: as it is built, the garden and the jetty in the west, where the boat comes from
  const mirror = new URLSearchParams(location.search).has('mirror'); if (mirror) { g.save(); g.translate(960, 0); g.scale(-1, 1); }
  g.fillStyle = '#7fb4d0'; g.fillRect(0, 0, 960, 640); g.fillStyle = 'rgba(255,255,255,.28)'; const r = rng(4); for (let i = 0; i < 60; i++) g.fillRect(r() * 960, r() * 640, 16 + r() * 18, 2);
  const shore = S([[36, 260], [90, 140], [300, 104], [640, 104], [840, 140], [914, 270], [912, 440], [880, 560], [860, 700], [100, 700], [70, 560], [36, 420]]); flat('#a9d3e2', shore, { lift: 0, edge: 16, ecol: '#a9d3e2' }); ground('#f0dcb4', '#c9a878', shore, 9);
  // three grounds: boards, paving, grass with water
  flat('#d9b98f', S([[84, 252], [180, 226], [318, 232], [322, 380], [318, 528], [180, 532], [90, 526], [72, 400]]), { edge: 1.2, lift: 0.5 }); g.save(); g.strokeStyle = 'rgba(120,80,50,.22)'; g.lineWidth = 1.6; for (let y = 258; y < 526; y += 17) { g.beginPath(); g.moveTo(92, y); g.lineTo(310, y); g.stroke(); } g.restore();
  flat('#f6e3dc', S([[326, 236], [470, 214], [618, 236], [626, 380], [618, 530], [470, 536], [326, 530]]), { edge: 1.2, lift: 0.5 }); g.save(); g.strokeStyle = 'rgba(200,130,130,.35)'; g.lineWidth = 2; for (const k of [1, 1.45, 1.9]) { g.beginPath(); g.ellipse(470, 462, 74 * k, 30 * k, 0, 0, TAU); g.stroke(); } g.restore();
  flat('#b5d298', S([[660, 236], [760, 214], [868, 240], [886, 380], [866, 528], [760, 536], [660, 530], [652, 380]]), { edge: 1.2, lift: 0.5 });
  flat('#8fcadb', S([[634, 226], [664, 236], [700, 268], [790, 262], [836, 300], [812, 346], [720, 352], [672, 370], [664, 440], [668, 536], [632, 536], [636, 420], [630, 320]]), { edge: 2 }); g.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y] of [[700, 300], [780, 326], [640, 470], [642, 290], [740, 338]]) g.fillRect(x, y, 18, 2);
  // the rails: hills at the back, low at the sides, on the wall in front
  const back = smooth([[60, 440], [52, 330], [70, 238], [130, 160], [210, 118], [290, 128], [370, 160], [440, 122], [520, 112], [590, 146], [650, 142], [700, 96], [752, 64], [808, 100], [856, 190]]), sea = smooth([[856, 190], [890, 290], [916, 360], [946, 392]]), home = smooth([[856, 190], [880, 262], [888, 380], [884, 480], [864, 530], [790, 540]]), frontR = smooth([[790, 540], [640, 542], [540, 532], [470, 520], [400, 532], [300, 542], [130, 540], [74, 512], [60, 440]]);
  posts(back, 7, (x, y) => (x < 100 ? y + 14 : 222)); posts(home, 9, (x, y) => y + 14); rail(g, sea, '#6fa8d6'); rail(g, home); rail(g, back); flat('#f2ca62', E(856, 190, 8, 8), { edge: 1.4 }); glow(752, 32, 42, '255,226,130', 0.8); put(star(), 752, 32, 32, { floor: false, ay: 0.5 });
  // the workshop: a shed, the sheet on the floor, paint, the backs of the fronts, card folk waiting
  flat('#a9764f', R(102, 214, 128, 74, 3), { edge: 2 }); for (let i = 0; i < 6; i++) flat(i % 2 ? '#b98560' : '#b07c57', R(105 + i * 21, 216, 18, 70), { lift: 0.2 }); flat('#6f8fb8', P([[90, 218], [118, 180], [214, 180], [242, 218]]), { edge: 2 }); flat('#4d3a3c', R(138, 236, 56, 52, 2), { lift: 0 }); for (let i = 0; i < 4; i++) flat(['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429'][i], R(143 + i * 12, 268, 9, 11, 1), { edge: 0.8 });
  flat('#fffaf0', P([[112, 372], [262, 372], [282, 474], [90, 474]]), { edge: 1.6 }); const q = rng(11), cc = ['#4fa3d8', '#ef6f8e', '#5dbb8a', '#f0b429']; for (let i = 0; i < 15; i++) { g.save(); g.translate(124 + (i % 5) * 30, 390 + Math.floor(i / 5) * 32 + (i % 2) * 7); g.scale(1, 0.7); g.rotate(1.2 + q()); if (i % 3) foot(0, 0, 9, 0, cc[i % 4]); else { g.fillStyle = cc[i % 4]; g.beginPath(); st5(0, 0, 10)(g); g.fill(); } g.restore(); }
  flat('#fffaf0', C(116, 352, 258, 352, 10), { edge: 1.2 }); flat('#e3d6c0', E(258, 352, 5, 10), { lift: 0.2 }); flat('#e6c25e', R(219, 372, 4, 62, 2), { edge: 0.8 }); put(beast('molenpaard', 0), 221, 424, 42, { floor: false }); const blank = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.lw = c.lw; o.lh = c.lh; const z = o.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#f3eee4'; z.fillRect(0, 0, o.width, o.height); return o; };
  put(blank(beast('pauw', 0)), 262, 300, 38); put(blank(c3('kind', 0)), 290, 316, 38);
  // the square: a ring of fronts, the gumball machine in the middle of them, its bath at its feet, the merry-go-round
  const f = (x, y, wall, roof, w = 50, h = 58) => K.house(x, y, w, h, wall, roof, { eyes: false });
  f(352, 268, '#f3c9b0', '#c9605e'); f(408, 256, '#cfe3d6', '#7fbdb0'); f(532, 256, '#f3dca6', '#d98f5a'); f(588, 268, '#ded0ee', '#a88fd8');
  flat('#e07f86', R(446, 208, 48, 60, 5), { edge: 1.6 }); flat('#e4f1f4', E(470, 190, 38, 38), { edge: 1.6 }); const b = rng(8); for (let i = 0; i < 40; i++) { const a = b() * TAU, z = Math.sqrt(b()) * 31; flat(COL[i % 6], E(470 + Math.cos(a) * z, 195 + Math.sin(a) * z * 0.85, 5.2, 5.2), { lift: 0.2 }); } flat('#f2ca62', E(470, 236, 9, 9), { edge: 1 });
  flat('#c96a72', E(470, 300, 78, 24), { edge: 1.6 }); for (let i = 0; i < 100; i++) { const a = b() * TAU, z = Math.sqrt(b()); flat(COL[i % 6], E(470 + Math.cos(a) * z * 69, 297 + Math.sin(a) * z * 17, 5.8, 5.8), { lift: 0.2 }); }
  f(334, 344, '#dfe6c0', '#8fae74', 38, 50); f(610, 344, '#f6cfd9', '#d9708f', 38, 50);
  const mx = 470, my = 470; for (const x of [-40, -14, 14, 40]) flat('#fff6ea', R(mx + x - 2, my - 56, 4, 56), { lift: 0.3 }); for (const x of [-27, 27]) put(beast('molenpaard', 0), mx + x, my - 5, 36, { floor: false, sh: 0.4 }); flat('#8fd0c2', E(mx, my + 1, 60, 10), { edge: 1 }); flat('#ef8fae', P([[mx - 64, my - 54], [mx, my - 98], [mx + 64, my - 54]]), { edge: 1.2 }); for (let i = 0; i < 7; i++) flat(i % 2 ? '#fff6ea' : '#f2ca62', z => { z.arc(mx - 55 + i * 18.3, my - 55, 9.1, 0, Math.PI); z.closePath(); }, { lift: 0.4 });
  // the stage door in the west, the bridge in the east
  flat('#8a5a4c', z => { z.moveTo(312, 424); z.lineTo(312, 392); z.arc(324, 392, 12, Math.PI, 0); z.lineTo(336, 424); }, { edge: 1.8 }); f(330, 500, '#f3c9b0', '#c9605e', 38, 48);
  f(612, 500, '#cfe3d6', '#7fbdb0', 38, 48); flat('#c98d58', S([[606, 416], [650, 396], [694, 416], [694, 430], [650, 412], [606, 430]]), { edge: 1.8 }); g.save(); g.strokeStyle = '#6da05e'; g.lineWidth = 8; g.beginPath(); g.moveTo(700, 420); g.lineTo(700, 384); g.arc(716, 384, 16, Math.PI, 0); g.lineTo(732, 420); g.stroke(); g.restore(); for (const [x, y] of [[700, 396], [704, 374], [718, 368], [730, 378], [732, 402]]) flat('#ef8fae', E(x, y, 4.4, 4.4), { lift: 0.4 });
  // the water garden: the wheel turned by the water, flamingos, the maypole on the lawn, alpacas, the station by the sea
  const wx = 756, wy = 244; flat('#7fa8d8', P([[wx - 4, wy], [wx + 4, wy], [wx + 36, wy + 70], [wx + 26, wy + 70], [wx, wy + 18], [wx - 26, wy + 70], [wx - 36, wy + 70]]), { edge: 0.8 }); g.save(); g.strokeStyle = '#f2ca62'; g.lineWidth = 5; g.beginPath(); g.arc(wx, wy, 60, 0, TAU); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * 60, wy + Math.sin(a) * 60); g.stroke(); } g.restore(); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.2; flat(COL[i % 6], z => { z.arc(wx + Math.cos(a) * 60, wy + Math.sin(a) * 60, 11, 0, Math.PI); z.closePath(); }, { edge: 1 }); }
  put(beast('flamingo', 0), 700, 340, 42); put(beast('flamingo', 2), 812, 338, 42, { flip: true }); flat('#fff6ea', R(774, 392, 4, 92), { edge: 0.8 }); for (const [x, c] of [[-32, 0], [-17, 1], [17, 2], [32, 3]]) { g.strokeStyle = COL[c]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(776, 394); g.quadraticCurveTo(776 + x * 0.7, 430, 776 + x, 474); g.stroke(); } flat('#ef8fae', E(776, 392, 9, 7), { edge: 1 }); put(c3('alpaca', 0), 716, 494, 46); put(c3('alpaca', 0), 838, 500, 42, { flip: true });
  flat('#fff6ea', R(850, 364, 4, 42), { lift: 0.4 }); flat('#fff6ea', R(914, 364, 4, 42), { lift: 0.4 }); flat('#f2ca62', R(842, 402, 84, 9, 2), { edge: 1 }); flat('#fffaf0', S([[848, 374], [864, 388], [884, 391], [904, 388], [920, 374], [912, 400], [884, 406], [856, 400]]), { edge: 1.4 }); flat('#ef8fae', P([[836, 366], [884, 342], [932, 366]]), { edge: 1.2 }); K.bow(884, 390, 9, '#8a5fd0'); flat('#b98f68', P([[916, 408], [956, 440], [948, 450], [908, 418]]), { edge: 1.2 });
  // wall and doors
  flat('#c4b59e', S([[36, 566], [70, 540], [300, 548], [470, 548], [640, 548], [870, 540], [914, 566], [890, 606], [470, 616], [60, 606]]), { edge: 1.2 }); for (let i = 0; i < 32; i++) if (Math.abs(76 + i * 25 - 470) > 60) flat('#b3a48e', R(68 + i * 25, 562 + (i % 2) * 16, 18, 10, 3), { lift: 0.2 }); for (const k of [-1, 1]) flat(k < 0 ? '#7f97a0' : '#8ba4ac', P([[470, 528], [470 + k * 40, 533], [470 + k * 40, 612], [470, 612]]), { edge: 1.6 }); flat('#fff6df', z => { z.moveTo(476, 612); z.arc(483, 600, 7, Math.PI, 0); z.lineTo(490, 612); }, { lift: 0 }); rail(g, frontR);
  for (let i = 0; i < 15; i++) tree(60 + i * 62, 644, 32, i); put(kid('anna'), 470, 520, 34, { sh: 0.4 });
  if (mirror) g.restore();
  const big = (t, name, x0, y) => { const x = mirror ? 960 - x0 : x0; g.font = '700 16px Georgia,serif'; const w = g.measureText(name).width + 46; flat('#fffaf0', R(x - w / 2, y - 15, w, 30, 15), { lift: 1 }); flat('#ef6f8e', E(x - w / 2 + 16, y, 12, 12), { lift: 0 }); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(t, x - w / 2 + 16, y + 1); g.fillStyle = '#4b3d4d'; g.textAlign = 'left'; g.fillText(name, x - w / 2 + 34, y + 1); };
  big('1', 'the square', 470, 356); big('2', 'the workshop', 186, 324); big('3', 'the water garden', 770, 516); finish(0.14);
};
const n = new URLSearchParams(location.search).get('pic') || 'who';
pics[n]();
window.ready = true;
