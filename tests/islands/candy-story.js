// Pictures for the plan of the candy island's story: mood and ideas, not the game's camera. Drawn with the party plan's kit.
import * as K from './regenboog-party-kit.js';
import { RACCOON, OCTO, GINGER, PELICAN, SLOTH, ARMADILLO } from './candy-story-cast.js';
import { COATS, tail, leg, headAt } from '../../game/figures.js';
const { E, S, C, U, P, TAU, piece, put, kid, baby, beast, c3, flat, ground, R, sky, glow, dusk, finish, COL, CREAM, bow, confetti, streamer, lolly, cloud, cane, flossTree, hatOn, thought, star, HAT, shade, foot, hoof, rng, fig, biscuit, BIS, card } = K;
const G = () => K.g, PINK = '#f3d3d3', SAND = '#f6e2bf', SAND2 = '#d9b487';
const who = (spec, name, f = 0) => fig({ border: 5, ...spec }, name, f);
const cot = (x, y, h, roof, wall, blur = 0.6) => put(biscuit('cot' + roof + wall, () => BIS.cottage(1, roof, wall)), x, y, h, { blur, floor: false });
/** any figure from behind: blank card with a strut and two bits of tape */
const blanks = new Map();
function blank(c, key) {
  if (blanks.has(key)) return blanks.get(key);
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.lw = c.lw; o.lh = c.lh;
  const q = o.getContext('2d'), k = c.width / c.lw; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f1eadc'; q.fillRect(0, 0, o.width, o.height);
  q.globalCompositeOperation = 'source-atop'; const r = rng(4); for (let i = 0; i < 260; i++) { q.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.7)' : 'rgba(150,130,110,.14)'; q.lineWidth = k * 0.7; q.beginPath(); const x = r() * o.width, y = r() * o.height; q.moveTo(x, y); q.lineTo(x + (r() - 0.5) * 16 * k, y + (r() - 0.5) * 8 * k); q.stroke(); }
  q.globalCompositeOperation = 'source-over'; q.scale(k, k); const m = c.lw / 2, h = c.lh;
  q.shadowColor = 'rgba(70,45,50,.35)'; q.shadowBlur = 5; q.shadowOffsetX = 3; q.shadowOffsetY = 3; q.fillStyle = '#d9c7a8'; q.beginPath(); q.moveTo(m - 7, h * 0.46); q.lineTo(m + 7, h * 0.46); q.lineTo(m + 13, h * 0.965); q.lineTo(m - 13, h * 0.965); q.fill();
  q.shadowColor = 'transparent'; q.fillStyle = 'rgba(190,215,220,.75)'; q.save(); q.translate(m, h * 0.49); q.rotate(-0.08); q.fillRect(-19, -5, 38, 10); q.restore();
  blanks.set(key, o); return o;
}
const back = (c, key, x, y, h, o) => put(blank(c, key), x, y, h, o);
/** somebody's shadow on the wall, with whatever they hold behind them */
function shade2(c, x, y, h, o = {}) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.lw = c.lw; d.lh = c.lh; const q = d.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#4a3350'; q.fillRect(0, 0, d.width, d.height); put(d, x, y, h, { sh: 0, floor: false, blur: 1.2, ...o }); }
const letter = (t, x, y) => { const g = G(); g.save(); flat('#fffaf0', E(x, y, 15, 15), { lift: 0.6 }); g.fillStyle = '#7a5a5e'; g.font = '700 15px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillText(t, x, y + 5.5); g.restore(); };
const eyes = (x, y, s, { rot = 0, look = 0, col = '#fff8e8', gap = 1.25, shut = false } = {}) => { const g = G(); g.save(); g.translate(x, y); g.rotate(rot); for (const k of [-1, 1]) { if (shut) { g.strokeStyle = col; g.lineWidth = s * 0.3; g.lineCap = 'round'; g.beginPath(); g.arc(k * s * gap, -s * 0.2, s * 0.8, 0.4, Math.PI - 0.4); g.stroke(); continue; } g.fillStyle = col; g.beginPath(); g.ellipse(k * s * gap, 0, s, s * 1.15, 0, 0, TAU); g.fill(); g.fillStyle = '#241a2c'; g.beginPath(); g.ellipse(k * s * gap + look * s * 0.35, s * 0.1, s * 0.56, s * 0.66, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(k * s * gap + look * s * 0.35 + s * 0.2, -s * 0.15, s * 0.18, 0, TAU); g.fill(); } g.restore(); };
const uni = COATS[0];
/** the unicorn, being a flamingo */
const ONELEG = { w: 220, h: 210, border: 5, draw(g) { tail(g, uni, 40, 96, 0.2); piece(g, uni.shade, C(78, 128, 58, 150, 10)); piece(g, uni.hoof2, E(56, 154, 10, 7, 0.5)); piece(g, uni.body, E(98, 106, 56, 37, -0.12)); piece(g, uni.body, C(132, 124, 156, 142, 11)); piece(g, uni.hoof, E(160, 146, 11, 7.5, 0.7)); piece(g, uni.body, C(118, 122, 136, 152, 10)); piece(g, uni.hoof, E(138, 157, 11, 7.5, 0.3)); leg(g, uni, 98, 130, 100, 196); headAt(g, uni, 146, 74, -0.12, 'shut'); } };
const weed = (x, y, l, a = 0) => { const g = G(); g.save(); g.translate(x, y); g.rotate(a); for (const [d, c] of [[-4, '#5f8f78'], [3, '#79a886']]) { const pts = []; for (let i = 0; i <= 8; i++) pts.push([d + Math.sin(i * 1.3 + d) * 4, (i * l) / 8]); flat(c, q => { for (let i = 0; i < 8; i++) C(...pts[i], ...pts[i + 1], 3.4 - i * 0.3, 3.1 - i * 0.3)(q); }, { lift: 0.5 }); } g.restore(); };
const pics = {};

/* the four who could have the star */
pics.cast = () => {
  K.scene(750, 300); const g = G(); g.fillStyle = '#f3e3cf'; g.fillRect(0, 0, 750, 300); g.fillStyle = 'rgba(214,150,120,.16)'; for (let i = 0; i < 25; i += 2) g.fillRect(i * 31, 0, 31, 226);
  ground(PINK, '#c98f95', R(-10, 226, 770, 90), 0);
  put(kid('anna', { view: 'side' }), 62, 270, 124);
  shade2(who(RACCOON, 'ras', 0), 250, 238, 172, { alpha: 0.2 }); shade2(star(), 330, 146, 58, { rot: 0.3, alpha: 0.2 });
  put(star(), 224, 208, 44, { floor: false, rot: 0.3 }); put(who(RACCOON, 'ras', 0), 200, 272, 142);
  put(who(OCTO, 'octo', 0), 376, 272, 146);
  glow(531, 222, 62, '255,222,140', 0.7); put(who(GINGER, 'ging', 0), 530, 272, 148); glow(530, 224, 26, '255,232,150', 0.55);
  put(who(PELICAN, 'pel', 0), 668, 272, 146); glow(700, 194, 40, '255,232,150', 0.35);
  letter('7A', 200, 30); letter('7B', 376, 30); letter('7C', 530, 30); letter('7D', 668, 30); finish(0.12);
};

/* the fifth flamingo */
pics.flamingos = () => {
  K.scene(750, 340); sky('#c4cfd3', '#eadfd6'); const g = G();
  flat('#9fb5b8', R(-10, 118, 770, 60), { lift: 0 }); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo((i * 97) % 750, 126 + (i * 13) % 40); g.lineTo(((i * 97) % 750) + 34, 126 + (i * 13) % 40); g.stroke(); }
  // big sweets out of the mist
  flat('#d3b9b4', q => { E(110, 104, 78, 84)(q); q.moveTo(136, 108); q.ellipse(110, 108, 26, 30, 0, 0, TAU, true); }, { edge: 2, blur: 1, ecol: '#e6e0da' });
  cane(596, 182, 150, { rot: 0.34, blur: 1, floor: false, alpha: 0.6 });
  ground('#e3d3bb', '#b99c7d', q => { q.moveTo(-20, 172); q.quadraticCurveTo(220, 156, 380, 168); q.quadraticCurveTo(560, 180, 770, 160); q.lineTo(770, 360); q.lineTo(-20, 360); }, 0);
  g.save(); g.globalAlpha = 0.4; const m = g.createLinearGradient(0, 90, 0, 200); m.addColorStop(0, 'rgba(235,232,228,0)'); m.addColorStop(0.6, 'rgba(238,234,230,1)'); m.addColorStop(1, 'rgba(235,232,228,0)'); g.fillStyle = m; g.fillRect(0, 90, 750, 110); g.restore();
  // hoofprints: four feet, then one
  for (let i = 0; i < 5; i++) for (const [a, b] of [[0, 0], [9, 7], [17, -3], [26, 5]]) hoof(176 + i * 38 + a, 300 - i * 6 + b, 4.2, 1.4, 'rgba(120,88,70,.42)');
  for (let i = 0; i < 6; i++) hoof(384 + i * 39, 280 - Math.sin(i * 1.2) * 3, 5.4, 1.4, 'rgba(120,88,70,.5)');
  const f = [[352, 244, 132, 0], [420, 256, 140, 0], [494, 246, 134, 3], [562, 258, 138, 0]]; for (const [x, y, h, k] of f) put(beast('flamingo', k), x, y, h);
  put(who(ONELEG, 'oneleg', 0), 646, 270, 88);
  put(kid('anna', { view: 'side', pose: 'think' }), 92, 312, 104); weed(30, 232, 50, 0.2); flat('#e08a6a', P(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, k = i % 2 ? 5 : 12; return [236 + Math.cos(a) * k, 324 + Math.sin(a) * k * 0.6]; })), { lift: 0.4 });
  // the buttons of whoever is missing: holes
  for (const [x, pony] of [[640, 0], [702, 1]]) { const y = 38, r = 25; g.save(); g.fillStyle = '#8d8288'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.clip(); g.shadowColor = 'rgba(40,25,40,.8)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = '#6c5f68'; const e = (a, b, c, d) => { g.beginPath(); g.ellipse(x + a, y + b, c, d, 0, 0, TAU); g.fill(); }; if (pony) { e(-2, 1, 12, 11); e(8, 6, 8, 7); g.beginPath(); g.moveTo(x - 1, y - 8); g.lineTo(x + 7, y - 21); g.lineTo(x + 7, y - 7); g.fill(); } else { e(0, 0, 12, 12); e(-15, 3, 5, 9); e(0, 22, 12, 11); } g.restore(); g.save(); g.setLineDash([5, 4]); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 3, 0, TAU); g.stroke(); g.restore(); }
  dusk('#e4e2e6'); finish(0.2);
};

/* the doors, from the ground */
pics.doors = () => {
  K.scene(750, 440); sky('#a9bcc4', '#e6d8cb'); const g = G();
  for (const [x, w] of [[-20, 176], [594, 180]]) { flat('#b97f4d', R(x, -20, w, 400), { edge: 2 }); for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) flat(['#c98d58', '#d49a64', '#c4864f'][(r * 3 + i) % 3], R(x + 6 + i * 44 - (r % 2) * 22, 6 + r * 56, 40, 50, 6), { lift: 0.4 }); }
  // the two leaves, running up out of the picture
  for (const s of [-1, 1]) { const x0 = 375, x1 = 375 + s * 208; flat('#a8683c', P([[x0, -20], [x1, -20], [x1 + s * 14, 380], [x0, 380]]), { edge: 2.4, lift: 1.6 }); for (let i = 0; i < 4; i++) { const a = x0 + s * (10 + i * 51), b = a + s * 43; flat(i % 2 ? '#c4824c' : '#cf8f58', P([[a, -20], [b, -20], [b + s * (i + 1) * 3, 372], [a + s * i * 3, 372]]), { lift: 0.5 }); }
    for (const y of [70, 268]) { flat('#fff3e2', P([[x0 + s * 6, y], [x1 - s * 4, y + 4], [x1 - s * 2, y + 26], [x0 + s * 6, y + 22]]), { edge: 0, lift: 0.8 }); for (let i = 0; i < 5; i++) flat(COL[(i + (s > 0 ? 2 : 0)) % 6], E(x0 + s * (28 + i * 40), y + 13, 9, 9), { edge: 1, lift: 0.7 }); }
    flat('#e6b748', q => { q.arc(x0 + s * 40, 214, 25, 0, TAU); q.moveTo(x0 + s * 40 + 15, 214); q.arc(x0 + s * 40, 214, 15, 0, TAU, true); }, { edge: 1, lift: 1.2 }); }
  g.fillStyle = 'rgba(60,30,30,.55)'; g.fillRect(373.5, -20, 3, 400);
  // the hatch and who looks out
  flat('#7d4a2c', R(446, 112, 92, 44, 8), { edge: 2 }); flat('#2c1d2a', R(451, 117, 82, 34, 6), { lift: 0 }); eyes(492, 135, 12.5, { look: -0.6, gap: 1.35 });
  // the very small door
  flat('#6e3f26', q => { q.moveTo(398, 374); q.lineTo(398, 332); q.arc(420, 332, 22, Math.PI, 0); q.lineTo(442, 374); }, { edge: 2 }); flat('#ffd98a', q => { q.moveTo(402, 374); q.lineTo(402, 333); q.arc(420, 333, 18, Math.PI, 0); q.lineTo(438, 374); }, { lift: 0 }); glow(420, 354, 50, '255,214,130', 0.35); flat('#d4965e', P([[402, 334], [402, 374], [388, 382], [388, 326]]), { edge: 1 });
  ground('#e3d0b4', '#b99c7d', q => { q.moveTo(-20, 376); q.quadraticCurveTo(375, 364, 770, 376); q.lineTo(770, 460); q.lineTo(-20, 460); }, 0);
  g.save(); const sh = g.createLinearGradient(0, 368, 0, 440); sh.addColorStop(0, 'rgba(70,40,60,.4)'); sh.addColorStop(1, 'rgba(70,40,60,0)'); g.fillStyle = sh; g.fillRect(0, 368, 750, 72); g.restore();
  // the bell rope and the tower of three
  g.strokeStyle = '#fff3e2'; g.lineWidth = 6; g.beginPath(); g.moveTo(252, -10); g.quadraticCurveTo(249, 100, 249, 262); g.stroke(); g.strokeStyle = '#ef6f8e'; g.lineWidth = 4; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(252, -10); g.quadraticCurveTo(249, 100, 249, 262); g.stroke(); g.setLineDash([]); flat('#ef6f8e', E(249, 268, 12, 12), { edge: 1.4 });
  put(kid('fenna', { view: 'back', pose: 'stand' }), 228, 396, 72, { floor: false }); put(baby(0), 236, 424, 66); put(kid('anna', { view: 'back', pose: 'up' }), 230, 334, 64, { floor: false });
  weed(612, 40, 90, 0.05); weed(132, -4, 74, -0.08); put(beast('krab', 0), 566, 408, 26); finish(0.3);
};

const cobble = (x, y, rx, ry, col = SAND) => { ground(col, SAND2, E(x, y, rx, ry), 5); const g = G(); g.save(); g.strokeStyle = 'rgba(200,150,100,.35)'; g.lineWidth = 2; for (const k of [0.82, 0.6]) { g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); g.stroke(); } g.restore(); };
const street = () => { cot(70, 138, 128, '#c9605e', '#f0b97a'); cot(214, 124, 106, '#7fbdb0', '#f3c9b0'); cot(548, 124, 108, '#a88fd8', '#efc08a'); cot(690, 140, 130, '#d77f8f', '#f2b98a'); };
const guests = [ // [card, key, x, y, height, flip]
  [() => c3('suikerspin', 0), 'spin', 66, 226, 104], [() => c3('alpaca', 0), 'alp', 158, 208, 92], [() => beast('flamingo', 0), 'fl0', 238, 194, 84], [() => beast('flamingo', 0), 'fl0', 282, 200, 80, true],
  [() => c3('alpaca', 0), 'alp', 610, 212, 90, true], [() => beast('spekschaap', 0), 'schaap', 690, 240, 60, true], [() => c3('kind', 0), 'kind', 524, 196, 72], [() => beast('lollyslak', 0), 'slak', 120, 266, 44]
];
/* the empty town, and the one who was too late */
pics.empty = () => {
  K.scene(750, 350); sky('#c3d3d6', '#efdfd2'); street(); ground(PINK, '#c98f95', q => { q.moveTo(-20, 128); q.quadraticCurveTo(375, 98, 770, 128); q.lineTo(770, 360); q.lineTo(-20, 360); }, 0); cobble(375, 236, 310, 86);
  for (const [c, k, x, y, h, flip] of guests) back(c(), k, x, y, h, { flip });
  // a cup, still steaming
  const g = G(); flat('#c79a66', R(642, 262, 5, 36)); flat('#c79a66', R(690, 262, 5, 36)); flat('#fffaf0', E(668, 262, 38, 11), { edge: 1 }); flat('#8fd0c2', q => { q.moveTo(656, 240); q.lineTo(680, 240); q.lineTo(677, 260); q.lineTo(659, 260); }, { edge: 1.2, lift: 0.7 }); flat('#7a4630', E(668, 240, 11, 3), { lift: 0 }); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.lineCap = 'round'; for (const d of [-5, 4]) { g.beginPath(); g.moveTo(668 + d, 233); g.bezierCurveTo(660 + d, 224, 676 + d, 218, 667 + d, 206); g.stroke(); }
  put(who(SLOTH, 'luiaard', 1), 456, 210, 74); const m = who(RACCOON, 'ras', 1);
  put(star(), 418, 268, 36, { floor: false, rot: 0.35 }); put(m, 392, 306, 122);
  put(kid('anna', { view: 'back' }), 196, 330, 92); put(kid('fenna', { view: 'back' }), 254, 334, 102); put(baby('peer'), 130, 334, 70); dusk('#eae6ea'); finish(0.2);
};

/* a street of paper */
pics.paper = () => {
  K.scene(750, 380); sky('#bfe0e0', '#f6e6d6'); const g = G(); cloud(380, 60, 40, { blur: 1.4, alpha: 0.9 });
  ground(PINK, '#c98f95', q => { q.moveTo(-20, 150); q.quadraticCurveTo(375, 92, 770, 150); q.lineTo(770, 400); q.lineTo(-20, 400); }, 0);
  cot(268, 132, 70, '#7fbdb0', '#f3c9b0'); cot(484, 132, 70, '#a88fd8', '#efc08a'); cot(180, 172, 112, '#d77f8f', '#f2b98a'); cot(576, 172, 112, '#c9605e', '#f0b97a'); cot(60, 246, 176, '#a88fd8', '#efc08a'); cot(696, 246, 176, '#7fbdb0', '#f3c9b0');
  // the sheet runs down the lane and its roll lies at our feet
  const at = (u, v) => { const t = v * v * 0.55 + v * 0.45, y = 112 + 218 * t, w = 34 + 196 * t; return [375 + (u - 0.5) * 2 * w, y]; };
  flat('#fffaf0', q => { q.moveTo(...at(0, 0)); q.lineTo(...at(1, 0)); q.lineTo(...at(1, 1)); q.lineTo(...at(0, 1)); }, { edge: 1.5, lift: 1.4 });
  const mark = (u, v, draw) => { const [x, y] = at(u, v), k = 0.28 + 0.9 * v; g.save(); g.translate(x, y); g.scale(k, k * 0.62); draw(); g.restore(); };
  const stamp = (kind, col) => () => { g.fillStyle = col; g.beginPath(); if (kind === 0) P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 8 : 18; return [Math.cos(a) * r, Math.sin(a) * r]; }))(g); else if (kind === 1) { g.moveTo(0, 15); g.bezierCurveTo(-26, -4, -12, -20, 0, -8); g.bezierCurveTo(12, -20, 26, -4, 0, 15); } else { for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; g.moveTo(Math.cos(a) * 10 + 7, Math.sin(a) * 10); g.arc(Math.cos(a) * 10, Math.sin(a) * 10, 7, 0, TAU); } } g.fill(); };
  [[0.2, 0.1, 0, 0], [0.7, 0.16, 1, 1], [0.4, 0.24, 2, 3], [0.82, 0.32, 0, 2], [0.62, 0.42, 0, 4], [0.52, 0.55, 0, 4], [0.66, 0.64, 0, 4], [0.86, 0.56, 1, 0], [0.12, 0.36, 2, 5]].forEach(([u, v, k, c]) => mark(u, v, stamp(k, COL[c])));
  for (let i = 0; i < 13; i++) mark(0.24 + i * 0.012 + (i % 2 ? 0.045 : -0.045), 0.3 + i * 0.05, () => foot(0, 0, 11, Math.PI, '#4fa3d8'));
  // the tail's long curl
  g.save(); g.strokeStyle = 'rgba(184,160,230,.9)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, [x, y] = at(0.9 - t * 0.34 + Math.sin(t * 13) * 0.05, 0.98 - t * 0.2 + Math.cos(t * 13) * 0.05); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(143,208,194,.95)'; g.lineWidth = 4; g.stroke(); g.restore();
  // the pots that fell over
  for (const [x, y, c, s, f] of [[122, 292, '#4fa3d8', 1, 1], [626, 276, '#ef6f8e', 0.95, -1], [212, 208, '#f0b429', 0.62, 1]]) { flat(c, S([[x - 10 * s, y + 4], [x + f * 20 * s, y - 6 * s], [x + f * 62 * s, y + 2], [x + f * 70 * s, y + 14 * s], [x + f * 24 * s, y + 18 * s]]), { lift: 0.3 }); g.save(); g.translate(x, y - 6 * s); g.rotate(f * 1.35); flat('#c9d2d6', R(-15 * s, -20 * s, 30 * s, 38 * s, 3), { edge: 1.5 }); flat(c, R(-15 * s, -8 * s, 30 * s, 12 * s), { lift: 0 }); g.restore(); }
  // the roll
  flat('#efe6d6', q => { q.moveTo(142, 330); q.lineTo(608, 330); q.lineTo(608, 366); q.lineTo(142, 366); q.closePath(); }, { edge: 0, lift: 1.4 }); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(142, 332, 466, 9); for (const x of [142, 608]) { flat('#fffaf0', E(x, 348, 12, 19), { edge: 1 }); g.strokeStyle = '#d9c7a8'; g.lineWidth = 1.2; for (const r of [0.75, 0.5, 0.25]) { g.beginPath(); g.ellipse(x, 348, 12 * r, 19 * r, 0, 0, TAU); g.stroke(); } }
  // who prints: the pogo stick, her sister's feet, the tail
  g.save(); g.fillStyle = 'rgba(70,40,60,.22)'; g.beginPath(); g.ellipse(410, 226, 22, 6, 0, 0, TAU); g.fill(); g.restore();
  flat('#e6b748', R(407, 104, 6, 96, 2), { edge: 1 }); flat('#7f9ed8', R(394, 100, 32, 6, 3), { edge: 1 }); flat('#ef6f8e', R(396, 176, 28, 6, 3), { edge: 1 }); flat('#8a6250', R(402, 198, 16, 5, 2), { edge: 0.8 }); flat('#f0a070', R(398, 203, 24, 7, 2), { edge: 1 }); put(kid('anna', { view: 'side', pose: 'hold' }), 402, 181, 82, { floor: false });
  put(kid('fenna', { view: 'side', pose: 'up' }), 330, 318, 100); put(baby('nose'), 520, 326, 72, { flip: true }); finish(0.16);
};

/* only their eyes */
pics.dark = () => {
  K.scene(750, 320); const g = G(); const q = g.createRadialGradient(375, 200, 30, 375, 180, 460); q.addColorStop(0, '#2b2140'); q.addColorStop(1, '#120d1e'); g.fillStyle = q; g.fillRect(0, 0, 750, 320);
  eyes(250, 214, 9); eyes(312, 204, 9.5); eyes(204, 240, 12, { gap: 1.5 }); eyes(424, 206, 12, { look: -0.8, gap: 1.5 });
  flat('#5b1d30', E(372, 246, 10, 6), { lift: 0 }); flat('#d8324f', E(372, 243, 8.5, 5), { lift: 0 }); glow(372, 243, 30, '255,70,90', 0.4);
  for (const [x, y, s, r, l] of [[90, 176, 7, 0, 1], [148, 150, 5, 0, 1], [540, 170, 6, 0, -1], [602, 196, 7.5, 0, -1], [668, 158, 5, 0, -1], [476, 142, 4.5, 0, -1], [376, 126, 5, 0, 0], [300, 138, 4, 0, 0.5], [640, 52, 8, 0, -0.6], [212, 60, 6, Math.PI, 0.4], [50, 246, 4, 0, 1], [700, 246, 5, 0, -1], [420, 90, 3, 0, 0], [440, 96, 3, 0, 0], [462, 91, 3, 0, 0]]) eyes(x, y, s, { rot: r, look: l, col: '#f3ead2' }); eyes(560, 236, 6, { shut: true, col: '#cfc3b0' });
};

/* everybody turns round */
const chain = (x0, y0, x1, y1, sag, n) => { const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag], s = 1;
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n), k = i % 3, c = [COL[0], COL[3], '#fff6ea'][k], g = G(); g.save(); g.translate(x, y); g.scale(s, s);
    if (k < 2) flat(c, U(E(0, -13, 8, 8), E(k ? -9 : 9, -15, 4, 6), P([[-4, -7], [4, -7], [11, 14], [-11, 14]]), C(-4, -3, -17, -9, 2.6), C(4, -3, 17, -9, 2.6), C(-4, 13, -4, 20, 2.4), C(4, 13, 4, 20, 2.4)), { edge: 1.2, lift: 0.8 });
    else flat(c, U(E(-1, 2, 11, 8), E(9, -7, 7.5, 7), P([[9, -13], [15, -25], [14, -11]]), C(-8, 6, -8, 19, 2.6), C(-2, 6, -2, 19, 2.6), C(5, 6, 5, 19, 2.6), C(-10, -1, -17, -9, 2.6), C(10, -5, 17, -9, 2.4)), { edge: 1.2, lift: 0.8 }); g.restore(); } };
pics.surprise = () => {
  K.scene(750, 400); sky('#5e68b0', '#e2a3a8'); street(); ground('#eec3ca', '#a06a80', q => { q.moveTo(-20, 128); q.quadraticCurveTo(375, 98, 770, 128); q.lineTo(770, 420); q.lineTo(-20, 420); }, 0); cobble(375, 262, 330, 108, '#f7dcae'); dusk('#b9b4e4');
  const g = G(); for (const [x, y] of [[70, 96], [214, 92], [548, 92], [690, 98]]) glow(x, y, 80, '255,190,100', 0.5); glow(375, 250, 330, '255,205,120', 0.35);
  chain(-20, 26, 770, 26, 42, 21); g.strokeStyle = '#8a6250'; for (let i = 0; i < 17; i++) { const x = 20 + i * 45, y = 118 - Math.sin((i / 16) * Math.PI) * 14; flat('#fff2b8', E(x, y, 3, 3.6), { lift: 0 }); glow(x, y, 15, '255,205,110', 0.6); }
  for (const [c, k, x, y, h, flip] of guests) { if (k === 'fl0') { put(beast('flamingo', 2), x, y + 8, h * 1.05, { flip }); continue; } put(c(), x, y + 10, h, { flip }); } hatOn(172, 140, 16, 0.1, '#f2ca62'); hatOn(599, 145, 16, -0.1, '#8fd0c2');
  back(who(SLOTH, 'luiaard', 0), 'luiaard', 456, 216, 76); put(who(ARMADILLO, 'gord', 0), 640, 316, 48, { flip: true }); put(who(RACCOON, 'ras', 2), 470, 344, 132, { flip: true });
  put(kid('anna', { view: 'side', pose: 'up' }), 300, 352, 98); put(kid('fenna', { view: 'side', pose: 'up' }), 230, 350, 110); put(baby('start'), 160, 356, 78);
  // the present, in the paper they made
  K.gift(400, 316, 40, 34, '#fffaf0', '#ef6f8e', 3); glow(400, 298, 46, '255,226,140', 0.4);
  confetti(110, 0, 0, 750, 380, 12, 3.6); streamer(40, -8, 86, COL[1]); streamer(712, -8, 96, COL[2]); finish(0.3);
};

/* the broom */
pics.broom = () => {
  K.scene(750, 330); sky('#4a538f', '#c794a6'); street(); ground('#dcb3bf', '#a06a80', q => { q.moveTo(-20, 128); q.quadraticCurveTo(375, 98, 770, 128); q.lineTo(770, 350); q.lineTo(-20, 350); }, 0); cobble(375, 236, 310, 86, '#ecd2ac'); dusk('#a9a6d8'); const g = G(); glow(70, 90, 80, '255,190,100', 0.4); glow(690, 92, 80, '255,190,100', 0.4);
  confetti(60, 80, 214, 330, 90, 8, 3.4); confetti(80, 400, 286, 76, 22, 3, 3.6);
  put(who(RACCOON, 'ras', 3), 520, 312, 130);
  put(kid('fenna', { view: 'side', pose: 'think' }), 216, 306, 108); put(kid('anna', { view: 'side', pose: 'think' }), 292, 310, 96); put(baby('peer'), 142, 314, 76); thought(300, 118, 130, 70, 262, 196, () => { for (const d of [-22, 0, 22]) { g.fillStyle = '#7a5a5e'; g.beginPath(); g.arc(300 + d, 118, 6, 0, TAU); g.fill(); } }); finish(0.26);
};
const n = new URLSearchParams(location.search).get('pic') || 'cast';
await pics[n](); window.ready = true;
