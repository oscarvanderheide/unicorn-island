// Sketches for the ride for the star: our own boat on the rails of the roller coaster. Ideas, not the game's camera.
import * as K from './regenboog-party-kit.js';
import { UNICORN_STARS } from '../../game/constellation.js';
const { E, S, C, P, TAU, put, kid, baby, beast, flat, R, sky, glow, dusk, finish, COL, star, rng } = K;
const G = () => K.g;
const pics = {};
const night = (seed, n, h, a = '#39447f', b = '#8f7fb8') => {
  sky(a, b);
  const g = G(), r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,246,214,${0.35 + r() * 0.5})`; g.beginPath(); g.arc(r() * K.W, r() * h, 0.8 + r() * 1.3, 0, TAU); g.fill(); }
};
/** the rails: f(x) is their height; posts below them down to y1 */
function track(f, x0, x1, y1, o = {}) {
  const g = G(), k = o.k || 1, line = (d, w, col, sh) => { g.save(); if (sh) { g.shadowColor = 'rgba(40,25,60,.45)'; g.shadowBlur = 6; g.shadowOffsetY = 5; } g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let x = x0; x <= x1; x += 3) g.lineTo(x, f(x) + d); g.stroke(); g.restore(); };
  for (let x = x0 + 14 * k; x < x1; x += 46 * k) flat('#c9a9e0', R(x - 3 * k, f(x) + 9 * k, 6 * k, Math.max(4, y1 - f(x) - 9 * k)), { lift: 0.5 });
  for (let x = x0 + 14 * k; x < x1 - 46 * k; x += 46 * k) { const a = Math.max(f(x), f(x + 46 * k)) + 16 * k; if (y1 - a > 40) flat('#b796d2', P([[x, a], [x + 5 * k, a], [x + 46 * k, Math.min(y1, a + 60 * k)], [x + 41 * k, Math.min(y1, a + 60 * k)]]), { lift: 0.3 }); }
  line(8 * k, 13 * k, '#f7f1e5', true); line(8 * k, 9 * k, '#ef6f8e'); line(5 * k, 2 * k, 'rgba(255,255,255,.4)');
}
/** our boat on wheels, with who sits in it; (x, y) is on the rail */
function boat(x, y, rot, k, crew, alpha = 1) {
  const g = G(); g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.globalAlpha = alpha;
  crew?.();
  const hull = S([[-92, -62], [-60, -53], [0, -50], [60, -54], [100, -70], [88, -34], [62, -14], [0, -10], [-62, -13], [-84, -34]]);
  flat('#8fc3e0', hull, { edge: 2.6, lift: 1.4 });
  g.save(); g.beginPath(); hull(g); g.clip(); g.strokeStyle = '#6ea3c4'; g.lineWidth = 1.6; for (const d of [16, 27]) { g.beginPath(); g.moveTo(-96, -60 + d); g.quadraticCurveTo(0, -42 + d, 104, -66 + d); g.stroke(); }
  g.strokeStyle = '#fbf5ea'; g.lineWidth = 15; g.beginPath(); g.moveTo(-96, -62); g.quadraticCurveTo(0, -42, 104, -70); g.stroke(); g.fillStyle = '#f4a6c4'; for (let i = -7; i < 8; i++) { g.beginPath(); g.arc(i * 12.4, -51.5 - (i * i) * 0.16, 2.4, 0, TAU); g.fill(); } g.restore();
  for (const w of [-46, 46]) { flat('#f2ca62', E(w, -9, 12, 12), { edge: 1.8 }); flat('#b98a2e', E(w, -9, 4, 4), { lift: 0.3 }); }
  g.restore();
}
const sit = (who, x, pose, o = {}) => put(kid(who, { view: 'side', pose }), x, o.y ?? -31, o.h ?? (who === 'anna' ? 82 : 94), { floor: false, sh: 0.6, ...o });
const crew = (pose, o = {}) => () => { sit('fenna', -46, pose); if (!o.fly) put(baby(0), 6, -36, 64, { floor: false, sh: 0.6 }); sit('anna', 54, o.anna || pose); };
const theStar = (x, y, h, r = 90, rot = 0.1) => { glow(x, y, r, '255,226,130', 0.85); put(star(), x, y, h, { floor: false, ay: 0.5, rot }); glow(x, y, r * 0.4, '255,240,180', 0.35); };
const lamps = (f, x0, x1, step, r = 9) => { for (let x = x0; x < x1; x += step) { flat('#fff2b8', E(x, f(x) + 9, 2.6, 2.6), { lift: 0 }); glow(x, f(x) + 9, r, '255,210,120', 0.6); } };

/* 1: up the hill like a swing: a bit higher every time */
pics.ride1 = () => {
  K.scene(750, 420); night(4, 70, 260);
  const f = x => (x < 300 ? 170 + 168 * (0.5 - 0.5 * Math.cos((Math.PI * Math.max(0, x - 20)) / 280)) : 338 - 236 * (0.5 - 0.5 * Math.cos((Math.PI * Math.min(330, x - 300)) / 330)));
  glow(120, 400, 260, '255,180,130', 0.35); glow(560, 420, 260, '255,180,130', 0.3);
  flat('#8d6fa8', q => { q.moveTo(-20, 384); q.quadraticCurveTo(375, 366, 770, 384); q.lineTo(770, 440); q.lineTo(-20, 440); }, { lift: 0 });
  track(f, -10, 762, 392); lamps(f, 6, 760, 34);
  const slope = x => Math.atan2(f(x + 6) - f(x - 6), 12);
  for (const [x, a] of [[232, 0.16], [366, 0.24]]) boat(x, f(x) + 4, slope(x), 0.8, null, a);
  boat(452, f(452) + 4, slope(452), 0.8, crew('whee'));
  theStar(636, 56, 60, 120);
  put(beast('flamingo', 2), 66, 408, 92); put(beast('papegaai', 1), 170, 402, 58);
  finish(0.3);
};

/* 2: at the top: the star in her hands, and mama in the sky */
pics.ride2 = () => {
  K.scene(750, 460); night(9, 120, 460, '#2c3672', '#8a78b4');
  const g = G(), k = 0.98, q = UNICORN_STARS.map(([x, y]) => [440 + x * k, 26 + y * k]);
  g.save(); g.fillStyle = 'rgba(214,220,255,.13)'; g.beginPath(); q.forEach(p => g.lineTo(...p)); g.fill(); g.strokeStyle = 'rgba(236,238,255,.55)'; g.lineWidth = 1.6; g.beginPath(); q.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); g.setLineDash([3, 6]); g.beginPath(); g.moveTo(...q[1]); g.lineTo(...q[0]); g.lineTo(...q[q.length - 1]); g.stroke(); g.setLineDash([3, 4]); g.beginPath(); g.arc(...q[0], 9, 0, TAU); g.stroke(); g.restore();
  // (the star at the tip of her horn is the one they are holding)
  for (const [x, y] of q.slice(1)) { glow(x, y, 13, '226,232,255', 0.8); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
  const f = x => 372 + Math.pow((x - 300) / 300, 2) * 92;
  track(f, -10, 762, 480, { k: 1.4 }); lamps(f, 10, 760, 52, 13);
  boat(290, f(290) + 6, 0.02, 1.36, () => { sit('fenna', -50, 'stand'); put(baby(0), 0, -38, 64, { floor: false, sh: 0.6 }); sit('anna', 54, 'up', { y: -42 }); });
  theStar(378, 178, 56, 120);
  finish(0.34);
};

/* 3: the drop: the baby comes loose from her seat; the sea is waiting */
pics.ride3 = () => {
  K.scene(750, 460); night(12, 60, 200, '#46508f', '#d79ab0');
  const g = G(); flat('#5b8fb4', R(-10, 348, 770, 120), { lift: 0 }); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 34; i++) g.fillRect((i * 137) % 740, 358 + ((i * 29) % 94), 20 + (i % 4) * 8, 2.2);
  const f = x => (x < 150 ? 92 + Math.pow((150 - x) / 150, 2) * 26 : 92 + 284 * (0.5 - 0.5 * Math.cos((Math.PI * Math.min(390, x - 150)) / 390)));
  track(f, -10, 560, 400); lamps(f, 8, 556, 34);
  for (let i = 0; i < 4; i++) flat(['#6fa3c6', '#7fb2d2', '#629abf', '#74a9cb'][i], q => { const y = 384 + i * 20; q.moveTo(-10, y); for (let x = -10; x < 760; x += 38) q.quadraticCurveTo(x + 19, y - 9, x + 38, y); q.lineTo(770, 480); q.lineTo(-10, 480); }, { lift: 0.6 });
  // the jetty beside the park
  for (const x of [640, 690, 736]) flat('#7d5f48', R(x, 352, 9, 70), { edge: 1 }); flat('#b98f68', R(616, 342, 150, 14), { edge: 1.4 });
  const x = 306, a = Math.atan2(f(x + 6) - f(x - 6), 12);
  boat(x, f(x) + 4, a, 0.92, () => { sit('fenna', -46, 'whee'); sit('anna', 48, 'whee'); });
  glow(424, 84, 80, '255,226,130', 0.55); put(baby('topple'), 424, 84, 84, { floor: false, ay: 0.5, rot: -0.35 }); put(star(), 441, 103, 17, { floor: false, ay: 0.5 });
  g.save(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x0, y0, l] of [[176, 48, 46], [214, 34, 38], [150, 74, 30]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + l * 0.75, y0 + l * 0.62); g.stroke(); } g.restore();
  finish(0.28);
};
const n = new URLSearchParams(location.search).get('pic') || 'ride1';
pics[n]();
window.ready = true;
