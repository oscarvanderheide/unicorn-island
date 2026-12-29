// Sketches of the story's moments, in the shape of a phone lying down, made from the game's own figures and the new ones.
import * as T from './stage.js';
const { E, S, C, U, P, piece, ink, line, COL: K, set, put, card, castleDraw, pufferDraw, cloudShape, curve, coin, mattress, thought, cypress, roundTree, sky, hill, finish, banner, cutout, grain } = T;
const W = 1500, TOP = 92, H = 718;

const sea = (g, y, h) => {
  const c = ['#6DB7BF', '#5FA9B6', '#549CAC'];
  for (let i = 0; i < 3; i++) {
    const p = [];
    for (let x = -10; x <= W + 10; x += 12) p.push([x, y + (i * h) / 3 + Math.sin(x / 46 + i * 1.7) * 4]);
    piece(g, c[i], P([...p, [W + 10, y + h + 20], [-10, y + h + 20]]), 1);
  }
};
const cloud = (g, x, y, w, h, seed = 3, col = '#FDFBF5') => piece(g, col, cloudShape(x, y, w, h, seed), 2);
const gust = (g, pts, w, col = 'rgba(255,255,255,.85)') => {
  const c = curve(pts, 16);
  for (let i = 0; i < c.length - 1; i++) line(g, col, w * Math.sin((Math.PI * (i + 1)) / (c.length + 1)) + 1, [c[i], c[i + 1]]);
};
const frame = (g, n, t, sub) => {
  finish(g, W, H - TOP, TOP);
  banner(g, W, 0, n, t, sub);
};
/** a card laid down on the ground: row by row, narrower the further it lies away */
export function lay(g, c, cx, y0, w0, y1, w1, up = 1) {
  const n = 420, h = c.height;
  for (let i = 0; i < n; i++) {
    const t = i / n, v = Math.pow(t, up), y = y0 + (y1 - y0) * v, y2 = y0 + (y1 - y0) * Math.pow((i + 1) / n, up), w = w0 + (w1 - w0) * v;
    g.drawImage(c, 0, h * (1 - (i + 1) / n), c.width, h / n, cx - w / 2, y2, w, y - y2 + 1);
  }
}
const lawn = (g, y, col = '#A7D28A') => hill(g, col, curve([[-20, y + 22], [260, y + 4], [620, y - 6], [980, y - 2], [1300, y + 8], [1530, y + 24]]), H + 20);
const tuft = (g, x, y, c = '#7DB56A') => { for (const a of [-0.5, 0, 0.5]) piece(g, c, C(x, y, x + a * 14, y - 16 + Math.abs(a) * 5, 3, 1), 0.3); };

/* 1. the jump too many */
function blow(g) {
  sky(g, W, H, '#8CCFD8', '#D7EFE6');
  piece(g, '#F7D774', E(1330, 180, 46, 46), 1);
  sea(g, 372, 90);
  lawn(g, 440, '#9CCB84');
  for (const [x, h] of [[640, 84], [700, 92], [1330, 96], [1400, 88]]) cypress(g, x, 474, h);
  // the castle leans over backwards: shorter, its foot coming up, the towers trailing
  const lean = (x, y) => { const t = (880 - y) / 750; return [x + 70 * t * t - 10 * Math.sin(t * 6), y]; };
  card(g, 1000, 900, castleDraw({ bend: lean }), 1000, 606 - 880 * 0.47, { t: [0.68, -0.1, -0.33, 0.47, 0, 0], border: 7 });
  // dust at its foot
  for (const [x, y, w, h, s] of [[770, 560, 170, 50, 5], [1010, 566, 200, 44, 8], [1220, 556, 190, 54, 11]]) cloud(g, x, y, w, h, s, '#F3E8CF');
  // the mist rolls off at both sides
  cloud(g, 50, 330, 330, 170, 21); cloud(g, 240, 420, 260, 100, 27); cloud(g, 1450, 430, 260, 170, 33); cloud(g, 1330, 500, 200, 80, 39);
  lawn(g, 556, '#A9D68E');
  // the wind
  gust(g, [[640, 470], [760, 430], [900, 420], [1010, 372], [1030, 312], [980, 300], [968, 338]], 15);
  gust(g, [[650, 510], [790, 500], [980, 508], [1160, 450], [1210, 380], [1168, 350], [1140, 388]], 13);
  gust(g, [[640, 440], [740, 370], [820, 330], [850, 280], [815, 262]], 11);
  // everything that was inside
  const p = set(g, 62);
  p('queenTub', 1022, 236, { rot: 0.24, k: 1.1 });
  p('koningMuts', 890, 226, { rot: -0.3, f: 1 });
  p('nar', 1150, 196, { rot: 0.5, f: 2 });
  p('crownBasket', 1300, 330, { rot: -0.2, k: 0.95 });
  p('ghost', 1408, 300, { f: 1, rot: 0.3 });
  mattress(g, 760, 210, 96, 24, 0.5, '#F4A6C4', '#fff'); mattress(g, 1230, 128, 92, 22, -0.4, '#8CC3C9', '#fff'); mattress(g, 1420, 170, 88, 21, 0.3, '#F2C14E', '#fff');
  for (const [x, y, r, k] of [[820, 270, 10, 1], [960, 138, 10, 0.6], [1110, 130, 11, 1], [1130, 292, 9, 0.5], [930, 280, 9, 0.8], [1350, 232, 10, 0.7], [700, 290, 9, 1], [1330, 140, 9, 1]]) coin(g, x, y, r, k);
  p('quail', 706, 180, { rot: -0.4 }); p('quail', 1236, 300, { flip: true, rot: 0.3, k: 0.8 });
  // the machine and the three on it
  card(g, 630, 330, pufferDraw(0.86, 1), 40, 390, { t: [0.96, 0, 0, 0.96, 0, 0], border: 6 });
  const q = set(g, 96);
  q('fenna', 122, 486, { pose: 'sprong' }); q('princess', 226, 462, { f: 1 }); q('anna', 322, 492, { pose: 'up' });
  q('baby', 520, 706, { flip: false }); tuft(g, 640, 690); tuft(g, 900, 660); tuft(g, 1240, 680); tuft(g, 60, 700);
  frame(g, '1', 'One jump too many', 'The mist is gone, but the three of them are having far too much fun. The castle goes over backwards, and everything that was in it flies out.');
}

/* 2. flat on its back */
function flat(g) {
  sky(g, W, H, '#8CCFD8', '#D7EFE6');
  sea(g, 176, 160);
  hill(g, '#B79B74', curve([[-20, 306], [300, 286], [620, 282], [1000, 284], [1300, 292], [1530, 316]]), H + 20);
  hill(g, '#9CCB84', curve([[-20, 292], [300, 272], [620, 268], [1000, 270], [1300, 278], [1530, 300]]), H + 20);
  // left the lake, right the wood
  piece(g, '#6DB3BE', S([[60, 326], [250, 316], [400, 340], [420, 400], [330, 456], [120, 462], [10, 420], [10, 356]]));
  const far = set(g, 58);
  far('monster', 92, 388, { k: 0.72 }); for (const [x, k] of [[158, 0.62], [212, 0.56], [260, 0.48]]) far('monster', x, 390, { f: 1, k });
  far('queenTub', 300, 430);
  for (const [x, y, r, c] of [[1120, 330, 24, '#7DB56A'], [1450, 340, 30, '#7DB56A'], [1190, 316, 22, '#5F9A66'], [1400, 318, 24, '#5F9A66']]) roundTree(g, x, y, r, c);
  piece(g, '#8D6A48', C(1296, 440, 1296, 300, 15, 11));
  piece(g, '#4F8F62', U(E(1296, 238, 78, 50), E(1240, 262, 48, 34), E(1352, 262, 48, 34)));
  line(g, '#F6F1E6', 14, curve([[1300, 292], [1326, 336], [1306, 384], [1340, 430], [1392, 424]]));
  far('koningMuts', 1298, 306, { k: 0.95 });
  // the castle: a carpet with creases, its tower out over the sea
  const c = cutout(760, 900, castleDraw(), grain, 2, 7), sh = document.createElement('canvas');
  sh.width = c.width; sh.height = c.height;
  const s = sh.getContext('2d'); s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgba(50,50,60,.3)'; s.fillRect(0, 0, sh.width, sh.height);
  lay(g, sh, 763, 608, 930, 158, 560, 0.86);
  lay(g, c, 756, 598, 930, 146, 560, 0.86);
  // a bubble of air under the wall: the castle's own picture, bulging
  const me = g.canvas, [bx, by, rx, ry] = [566, 474, 112, 50], big = document.createElement('canvas');
  big.width = W; big.height = H;
  big.getContext('2d').drawImage(me, 0, 0);
  ink(g, 'rgba(60,45,40,.28)', E(bx + 10, by + 16, rx * 1.05, ry));
  g.save();
  g.beginPath(); g.ellipse(bx, by - 16, rx, ry * 1.15, 0, 0, 7); g.clip();
  g.drawImage(big, bx - 90, by - 45, 180, 90, bx - rx * 1.05, by - 16 - ry * 1.2, rx * 2.1, ry * 2.4);
  const lit = g.createRadialGradient(bx - 34, by - 48, 6, bx, by - 10, rx * 1.1);
  lit.addColorStop(0, 'rgba(255,252,240,.62)'); lit.addColorStop(0.45, 'rgba(255,250,235,.08)'); lit.addColorStop(1, 'rgba(80,50,30,.42)');
  g.fillStyle = lit; g.fillRect(bx - rx, by - ry * 1.5, rx * 2, ry * 3);
  g.restore();
  for (const q of [[[690, 402], [760, 392], [830, 406]], [[930, 398], [990, 388], [1040, 402]], [[452, 560], [540, 550], [620, 562]]]) { line(g, 'rgba(90,60,40,.28)', 4, curve(q)); line(g, 'rgba(255,255,255,.4)', 3, curve(q.map(([x, y]) => [x, y + 5]))); }
  const p = set(g, 84);
  p('anna', 566, 404, { pose: 'sprong' }); p('fenna', 884, 470, { view: 'back', pose: 'walk' });
  far('baby', 850, 190, { flip: true, k: 1.05 });
  thought(g, 1010, 178, 210, 140, 878, 150, () => {
    card(g, 760, 900, castleDraw(), 962, 130, { t: [0.11, 0, 0, 0.11, 0, 0], blur: 1, border: 0 });
    far('grown', 1042, 168, { k: 0.5, flip: true });
  });
  lawn(g, 624, '#EBDDBB');
  const n = set(g, 112);
  n('princess', 170, 706, { f: 2 }); n('moneypig', 1330, 706, { f: 1 }); coin(g, 1210, 694, 13); coin(g, 1160, 702, 13); n('quail', 1060, 704);
  mattress(g, 420, 690, 150, 30, -0.06, '#F4A6C4', '#fff'); mattress(g, 432, 662, 150, 30, 0.05, '#8CC3C9', '#fff'); n('ermine', 430, 646, { f: 1 });
  frame(g, '2', 'Flat on its back', 'Now she can walk all over the castle. The baby stands on the tip of the tower, but mama lives high in the sky, above a tower that stands.');
}

/* 3. all together */
function rise(g) {
  sky(g, W, H, '#8CCFD8', '#D7EFE6');
  piece(g, '#F7D774', E(150, 190, 44, 44), 1);
  cloud(g, 1130, 176, 420, 84, 5); cloud(g, 420, 200, 260, 60, 9);
  sea(g, 400, 80);
  lawn(g, 452, '#9CCB84');
  for (const [x, h] of [[640, 84], [1420, 96]]) cypress(g, x, 486, h);
  // half blown up: it bulges, and the tower does not stand yet
  const puff = (x, y) => {
    if (y < 470 && x > 430 && x < 566) {
      const u = (470 - y) / 340, n = 30; let px = 500, py = 470, a = 0;
      for (let i = 0; i < n; i++) { a = 1.9 * Math.sin(u * (i / n) * 1.9) * 0.95; px += (Math.sin(a) * 340 * u) / n; py -= (Math.cos(a) * 340 * u) / n; }
      return [px + (x - 500) * Math.cos(a), py + (x - 500) * Math.sin(a)];
    }
    const t = Math.min(1, (880 - y) / 440);
    return [380 + (x - 380) * (1 + 0.13 * Math.sin(Math.PI * t)), y + 14 * Math.sin(x / 90) * t];
  };
  card(g, 1050, 900, castleDraw({ bend: puff }), 740, 612 - 880 * 0.62, { t: [0.8, 0, 0, 0.62, 0, 0], border: 7 });
  const p = set(g, 74);
  p('quail', 1040, 226, { rot: -0.4 }); for (const [x, y] of [[1004, 246], [1066, 256], [990, 214]]) piece(g, '#fff', E(x, y, 7, 4, 0.6), 0.4);
  lawn(g, 600, '#EBDDBB');
  card(g, 630, 330, pufferDraw(0.35), 60, 334, { t: [1.48, 0, 0, 1.1, 0, 0], border: 6 });
  // the whole court on the cushion
  const q = set(g, 86);
  q('koning', 138, 418, { f: 2 }); q('ridder', 214, 366, { f: 1 }); q('queenTub', 330, 420, { rot: -0.08, k: 0.92 }); q('nar', 420, 330, { f: 2 }); q('ghost', 494, 410, { f: 2 });
  q('fenna', 258, 300, { pose: 'sprong' }); q('princess', 556, 400, { f: 1 }); q('anna', 398, 446, { pose: 'up' });
  q('ermine', 78, 372, { f: 1 }); q('pup', 172, 306); q('dormouse', 470, 292); q('frog', 604, 334, { rot: 0.3 });
  const n = set(g, 104);
  n('baby', 120, 706); n('snail', 700, 708, { k: 0.8 }); n('quail', 330, 706); n('quail', 400, 700, { flip: true }); n('moneypig', 1320, 706);
  frame(g, '3', 'Everybody jumps', 'Whoever she helped in the gardens comes to jump with her. With all of them together the castle fills and stands up in one go.');
}
export { sea, cloud, gust, frame, lawn, tuft };
export const SKETCHES = { blow, flat, rise };
