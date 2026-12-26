import * as K from './regenboog-party-kit.js';
const { E, S, C, U, P, TAU, put, kid, baby, bear, beast, c3, flat, ground, R, sky, glow, dusk, finish, COL, CREAM, bunting, balloon, gift, bow, confetti, streamer, cake, tier, stand, house, lolly, cloud, cane, flossTree, hatOn, thought, panel, star, candle, HAT, shade, printed, prints, foot, hoof, rng, TIERS, fig, biscuit, BIS } = K;
const G = () => K.g;
const PINK = '#f3d3d3', SAND = '#f6e2bf', SAND2 = '#d9b487';
const cubc = (sad, col = '#e9a25c') => biscuit('cub' + col + sad, () => BIS.cub(col, sad));
/** the gummy bear hiding: eyes shut behind a lolly far too thin */
function hidingBear(x, y, h, v = 0, f = 8) { put(bear(f), x, y, h); flat('#fbf5ea', R(x - h * 0.025, y - h * 1.1, h * 0.05, h * 1.12, 2), { edge: 0.8 }); const c = K.card('disc' + v, 100, 100, q => K.swirlDisc(q, 50, 50, 42, [['#f4a6c4', '#fbf5ea'], ['#9ed9cf', '#fbf5ea']][v]), 4); put(c, x, y - h * 0.93, h * 0.5, { floor: false }); }
const cot = (x, y, h, roof, wall, blur = 0.9) => put(biscuit('cot' + roof + wall, () => BIS.cottage(1, roof, wall)), x, y, h, { blur, floor: false });
function table(x, y, w, h, items = true) {
  const g = G(); flat('#c79a66', R(x - w / 2 + 8, y - h * 0.4, 6, h * 0.42)); flat('#c79a66', R(x + w / 2 - 14, y - h * 0.4, 6, h * 0.42));
  flat('#fffaf0', q => { q.moveTo(x - w / 2, y - h); q.lineTo(x + w / 2, y - h); q.lineTo(x + w / 2 + 4, y - h * 0.35); const n = 9; for (let i = n; i > 0; i--) { const a = x - w / 2 - 4 + ((w + 8) * i) / n, b = x - w / 2 - 4 + ((w + 8) * (i - 1)) / n; q.quadraticCurveTo((a + b) / 2, y - h * 0.15, b, y - h * 0.35); } q.closePath(); }, { edge: 1.2 });
  flat('#fbeedd', P([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 8, y - h * 1.18], [x - w / 2 + 8, y - h * 1.18]]), { lift: 0.3 });
}
function etagere(x, y, s, full) { for (const [dy, r] of [[0, 1], [0.62, 0.7], [1.15, 0.45]]) { flat('#9ed9cf', E(x, y - dy * s, r * s, r * s * 0.22), { edge: 1, lift: 0.6 }); if (full) for (let i = 0; i < 5 - Math.round(dy * 2); i++) { const n = 5 - Math.round(dy * 2); flat(COL[(i * 2 + Math.round(dy * 3)) % 6], E(x + ((i + 0.5) / n - 0.5) * 1.6 * r * s, y - dy * s - s * 0.15, s * 0.15, s * 0.17), { edge: 0.8, lift: 0.4 }); } } flat('#c9908e', R(x - s * 0.04, y - s * 1.5, s * 0.08, s * 1.5), { lift: 0.3 }); }
const cobble = (x, y, rx, ry) => { ground(SAND, SAND2, E(x, y, rx, ry), 5); const g = G(); g.save(); g.strokeStyle = 'rgba(200,150,100,.35)'; g.lineWidth = 2; for (const k of [0.82, 0.6]) { g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); g.stroke(); } g.restore(); };
function street() { cot(66, 136, 118, '#c9605e', '#f0b97a'); cot(188, 120, 100, '#7fbdb0', '#f3c9b0'); cot(566, 120, 102, '#a88fd8', '#efc08a'); cot(692, 138, 122, '#d77f8f', '#f2b98a'); }
const pics = {};
/* the square on arrival: everything ready to begin, nobody to be seen */
pics.square = () => {
  K.scene(750, 330); sky('#bfe0e0', '#f3e3d2'); for (const [x, y] of [[120, 50], [420, 36], [640, 60]]) cloud(x, y + 30, 40, { blur: 1.5, alpha: 0.9 });
  flat('#e8b7bd', S([[-60, 120], [40, 70], [160, 84], [300, 60], [440, 78], [600, 58], [810, 90], [810, 180], [-60, 180]]), { blur: 1.5 });
  street(); ground(PINK, '#c98f95', q => { q.moveTo(-20, 126); q.quadraticCurveTo(375, 96, 770, 126); q.lineTo(770, 340); q.lineTo(-20, 340); }, 0);
  cobble(375, 232, 300, 82);
  // the bunting, hung up at one end only, and the ladder left standing
  cane(112, 190, 130); cane(640, 186, 130, { flip: true }); bunting(118, 74, 470, 92, 34, 15, 15); { const g = G(); g.save(); g.strokeStyle = '#8a6250'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(470, 92); g.quadraticCurveTo(486, 130, 480, 176); g.stroke(); g.restore(); for (let i = 0; i < 4; i++) flat(COL[(i + 3) % 6], P([[480 + (i % 2), 108 + i * 17], [482, 122 + i * 17], [494, 113 + i * 17]]), { edge: 1, lift: 0.5 }); }
  put(biscuit('ladder', () => BIS.ladder()), 520, 184, 86, { rot: 0.1 });
  // the table with three empty places, and somebody's legs under the cloth
  put(c3('alpaca', 0), 222, 196, 64, { sh: 0.3 }); table(226, 196, 170, 46); etagere(164, 144, 19, false); { const g = G(); flat('#d9b48a', R(226, 108, 5, 40), { edge: 0.8, lift: 0.4 }); for (const a of [-1, 0, 1]) flat('#d9b48a', C(228, 108, 228 + a * 14, 96, 1.8), { lift: 0.3 }); flat('#ef8fae', E(278, 141, 11, 5), { edge: 0.8 }); flat('#ef8fae', R(267, 131, 22, 10), { lift: 0 }); flat('#fbe1e8', E(278, 131, 11, 4.4), { lift: 0.2 }); streamer(290, 138, 26, '#ef8fae', 3, 2); }
  // three small hats, for whoever it may be: one has a hole in it, just right for a horn
  hatOn(193, 159, 23, -0.06, '#4fa3d8'); hatOn(213, 160, 20, 0.05, '#f2ca62'); hatOn(248, 160, 20, 0.03, '#8fd0c2'); flat('#6a4038', E(248, 150, 3, 3.6), { lift: 0 });
  // the little folded cake with the star on it
  stand(392, 246, 46, 26); const top = cake(392, 219, 37, { open: 0, wins: false }); put(star(), 392, top + 2, 34, { floor: false }); glow(392, top - 14, 44, '255,226,150', 0.5);
  hidingBear(598, 254, 112, 0);
  // flamingos being lollies; a present on two feet
  put(beast('flamingo', 0), 690, 222, 74); lolly(1, 716, 222, 66); lolly(3, 664, 218, 58);
  put(kid('anna', { view: 'side', pose: 'stand' }), 314, 292, 84); put(kid('fenna', { view: 'side', pose: 'stand' }), 262, 288, 97); put(baby('peer'), 446, 290, 66, { flip: true });
  lolly(2, 26, 352, 170, { blur: 3 }); flat('#8fcfa6', U(E(735, 330, 50, 34), E(690, 340, 40, 26)), { blur: 3 }); finish();
};
/* the running joke */
pics.gag = () => {
  K.scene(750, 268); G().fillStyle = '#efe6d3'; G().fillRect(0, 0, 750, 268);
  const bg = () => { sky('#bfe0e0', '#f3e3d2'); cot(34, 128, 116, '#c9605e', '#f0b97a'); cot(208, 126, 108, '#a88fd8', '#efc08a'); ground(PINK, '#c98f95', R(-10, 116, 260, 160), 0); cobble(118, 200, 130, 46); };
  panel(12, 12, 232, 244, () => { bg(); stand(140, 206, 40, 24); const t = cake(140, 181, 32, { open: 0, wins: false }); put(star(), 140, t + 2, 30, { floor: false }); put(kid('anna', { pose: 'hold' }), 78, 222, 86); put(baby(0), 206, 226, 58, { flip: true }); });
  panel(259, 12, 232, 244, () => { bg(); stand(140, 210, 40, 24); const t = cake(140, 185, 34, { open: [1, 0.62, 0, 0], wins: false }); put(star(), 144, t - 6, 30, { floor: false, rot: 0.3 }); const g = G(); g.save(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(140 + s * (44 + i * 7), 160 - i * 8); g.lineTo(140 + s * (44 + i * 7), 128 - i * 10); g.stroke(); } g.restore(); put(kid('anna', { pose: 'up' }), 66, 230, 86, { rot: -0.12 }); put(baby('start'), 214, 232, 60, { flip: true }); });
  panel(506, 12, 232, 244, () => { bg(); hidingBear(190, 208, 96, 0); stand(96, 212, 40, 24); const t = cake(96, 187, 32, { open: 0, wins: false }); put(star(), 96, t + 2, 30, { floor: false }); put(kid('anna', {}), 30, 228, 86); put(baby('freeze'), 142, 236, 56); });
};
/* the high point: the party, the cake at its full height */
pics.party = () => {
  K.scene(750, 430); sky('#6a74b8', '#e8a9a6'); flat('#8c86c8', S([[-60, 330], [80, 250], [220, 300], [380, 240], [560, 300], [700, 250], [820, 320], [820, 440], [-60, 440]]), { blur: 2 });
  cot(62, 334, 130, '#c9605e', '#f0b97a'); cot(692, 332, 134, '#a88fd8', '#efc08a');
  ground('#e6bcc4', '#a06a80', q => { q.moveTo(-20, 326); q.quadraticCurveTo(375, 296, 770, 326); q.lineTo(770, 440); q.lineTo(-20, 440); }, 0); cobble(375, 380, 330, 70);
  const back = () => rail([[640, 250], [560, 214], [470, 196], [375, 190], [290, 196]], 9);
  back(); const top = cake(375, 372, 118, { open: 1, lit: true, th: 0.56 });
  // the rails wind once round it and away
  rail([[212, 206], [230, 236], [300, 262], [400, 266], [500, 246], [600, 262], [668, 312], [640, 352], [560, 366]], 11);
  for (const [x, y] of [[214, 210], [600, 262], [668, 312]]) cane(x, 372, 372 - y + 14, { alpha: 1 });
  dusk('#8f8fd0');
  // light: windows, bulbs, star
  const g = G(); glow(375, 210, 250, '255,180,110', 0.2); [[375, 372, 118, 0], [375, 0, 0, 0]].slice(0, 0);
  let y = 372, rr = 118; for (let i = 0; i < 4; i++) { const h = rr * 2 * 0.56 * 0.62; for (let j = 0; j < 9; j++) { const a = (Math.PI * (j + 0.5)) / 9, bx = 375 - rr * 1.02 * Math.cos(a), by = y - h + rr * 0.2 * Math.sin(a) + 3; flat('#fff2b8', E(bx, by, 2.6, 2.6), { lift: 0 }); glow(bx, by, 9, '255,200,100', 0.5); } for (let k = 0; k < [5, 4, 3, 2][i]; k++) { const n = [5, 4, 3, 2][i], a = Math.PI * ((k + 1) / (n + 1)), wx = 375 - rr * 0.96 * Math.cos(a); glow(wx, y - h * 0.42 + rr * 0.18 * Math.sin(a), h * 0.5, '255,190,90', 0.35); } y -= h; rr *= 0.76; }
  glow(375, top - 24, 100, '255,210,120', 0.6); put(star(), 375, top + 4, 50, { floor: false });
  train(286, 258, 0.22, 1.15, true);
  bunting(-10, 60, 300, 40, 40, 14, 16); bunting(450, 40, 760, 60, 40, 14, 16);
  balloon(120, 120, 20, COL[0], 100, 330); balloon(152, 146, 18, COL[1], 100, 330, 'bear'); balloon(88, 156, 17, COL[2], 96, 330, 'star'); balloon(632, 126, 20, COL[3], 652, 330, 'heart'); balloon(668, 150, 18, COL[4], 654, 330); 
  // the guests
  put(bear(7), 610, 412, 150); hatOn(609, 288, 28, 0.06, '#4fa3d8'); put(cubc(false), 520, 398, 60); hatOn(520, 345, 16); put(cubc(false, '#f0b36a'), 476, 410, 56); hatOn(476, 358, 15, -0.1, '#8fd0c2');
  put(c3('alpaca', 0), 170, 400, 92); hatOn(188, 322, 17, 0.1, '#f2ca62'); put(beast('spekschaap', 0), 252, 414, 58); hatOn(271, 372, 13, 0.2, '#b8a0e6'); put(beast('flamingo', 2), 116, 404, 88); put(c3('aapje', 1), 310, 416, 62); put(c3('suikerspin', 0), 46, 420, 104); put(beast('lollyslak', 0), 398, 424, 50); put(beast('papegaai', 1), 700, 300, 50, { floor: false, flip: true });
  confetti(80, 0, 0, 750, 330, 9); streamer(210, -6, 120, COL[1]); streamer(560, -6, 100, COL[0]); finish(0.34);
};
/** striped party-paper rails on two edges */
function rail(pts, w = 9) {
  const g = G(), path = q => { q.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) q.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); q.lineTo(...pts[pts.length - 1]); };
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; g.shadowColor = 'rgba(50,30,60,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 5; g.strokeStyle = CREAM; g.lineWidth = w + 3; g.beginPath(); path(g); g.stroke(); g.shadowColor = 'transparent'; g.strokeStyle = '#ef6f8e'; g.lineWidth = w; g.beginPath(); path(g); g.stroke(); g.strokeStyle = '#fff6ea'; g.setLineDash([w * 0.8, w * 0.8]); g.beginPath(); path(g); g.stroke(); g.restore();
}
/** the train of macarons; k its size */
function train(x, y, a, k = 1, folk = false) {
  const g = G(); g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k);
  const car = (cx, col) => { for (const s of [-1, 1]) { flat('#d89a54', E(cx + s * 13, 0, 6.5, 6.5), { edge: 0.8, lift: 0.4 }); g.strokeStyle = '#a86a34'; g.lineWidth = 0.8; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(cx + s * 13 - 5, i * 3); g.lineTo(cx + s * 13 + 5, i * 3); g.moveTo(cx + s * 13 + i * 3, -5); g.lineTo(cx + s * 13 + i * 3, 5); g.stroke(); } } flat(col, q => { q.moveTo(cx - 24, -6); q.quadraticCurveTo(cx - 24, 2, cx - 12, 2); q.lineTo(cx + 12, 2); q.quadraticCurveTo(cx + 24, 2, cx + 24, -6); q.closePath(); }, { edge: 1 }); flat('#fff3dd', R(cx - 24, -12, 48, 6, 3), { lift: 0.3 }); flat(shade(col, 0.12), q => { q.moveTo(cx - 24, -12); q.lineTo(cx + 24, -12); q.lineTo(cx + 23, -20); q.lineTo(cx - 23, -20); q.closePath(); }, { edge: 0.8, lift: 0.3 }); };
  flat('#8a6250', R(-54, -8, 108, 2.4), { lift: 0.2 });
  if (folk) { put(kid('anna', { pose: 'up', wear: HAT }), 52, 4, 62, { floor: false }); put(kid('fenna', { pose: 'up', wear: HAT }), 0, 6, 70, { floor: false }); put(baby('nose'), -54, 0, 48, { floor: false }); }
  car(-54, '#8fd0c2'); car(0, '#b8a0e6'); car(54, '#ef8fae'); g.restore();
}
pics._lib = { cot, hidingBear, table, etagere, cobble, rail, train, cubc };
const n = new URLSearchParams(location.search).get('pic') || 'square';
await import('./regenboog-party-more.js').then(m => m.more(pics, K, pics._lib)).catch(e => { if (!pics[n]) throw e; console.error('' + e); });
await pics[n](); window.ready = true;
