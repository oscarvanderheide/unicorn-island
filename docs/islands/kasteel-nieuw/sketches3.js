// The first step of the story, drawn again: the landing among the mountains, how they meet the princess, and what she could look like.
import * as T from './stage.js';
import { PRINCESSES } from './princesses.js';
const { E, S, C, U, P, piece, ink, line, COL: K, FIGS, CAST, set, card, castleDraw, cloudShape, curve, thought, sky, finish, banner, words, cutout, grain } = T;
Object.assign(CAST, PRINCESSES);
const W = 1500, TOP = 92, H = 718;
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** a row of paper mountains with snow on them: peaks [x, y, half its width] standing on `low` */
function range(g, peaks, low, col, col2, snow = '#FCF8F1') {
  for (const [x, y, w] of peaks) {
    const h = low - y;
    piece(g, col, P([[x - w, low], [x - w * 0.62, low - h * 0.42], [x - w * 0.4, low - h * 0.52], [x - w * 0.12, low - h * 0.93], [x, y], [x + w * 0.15, low - h * 0.9], [x + w * 0.38, low - h * 0.55], [x + w * 0.66, low - h * 0.38], [x + w, low]]), 1);
    ink(g, col2, P([[x, y], [x + w * 0.15, low - h * 0.9], [x + w * 0.38, low - h * 0.55], [x + w * 0.66, low - h * 0.38], [x + w, low], [x + w * 0.2, low], [x + w * 0.06, low - h * 0.5]]));
    piece(g, snow, P([[x - w * 0.2, low - h * 0.8], [x - w * 0.12, low - h * 0.93], [x, y], [x + w * 0.15, low - h * 0.9], [x + w * 0.24, low - h * 0.76], [x + w * 0.12, low - h * 0.8], [x + w * 0.04, low - h * 0.7], [x - w * 0.08, low - h * 0.8]]), 0.5);
  }
}
/** real soft mist: many large faint rounds, thick below */
function mist(g, y0, y1, n, seed, a = 0.5, x0 = -60, x1 = W + 60) {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + Math.pow(R(), 0.8) * (y1 - y0), r = 60 + R() * 110, q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(250,250,250,${a})`); q.addColorStop(0.55, `rgba(248,249,250,${a * 0.55})`); q.addColorStop(1, 'rgba(248,249,250,0)');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
const white = (g, y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(246,248,249,0)'); q.addColorStop(1, 'rgba(246,248,249,1)'); g.fillStyle = q; g.fillRect(0, y0, W, H - y0); };
const frame = (g, n, t, sub) => { finish(g, W, H - TOP, TOP); banner(g, W, 0, n, t, sub); };
const tuft = (g, x, y, c = '#7DB56A') => { for (const a of [-0.5, 0, 0.5]) piece(g, c, C(x, y, x + a * 14, y - 16 + Math.abs(a) * 5, 3, 1), 0.3); };
const daisy = (g, x, y) => { for (let i = 0; i < 6; i++) piece(g, '#fff', E(x + Math.cos(i * 1.047) * 5, y + Math.sin(i * 1.047) * 4, 3.4, 3), 0.2); ink(g, K.gold, E(x, y, 3, 2.6)); };

/* a. over the rim: a bowl of mountains, full of mist */
function bowl(g) {
  sky(g, W, H, '#8CCFD8', '#E4F1EA');
  range(g, [[120, 300, 210], [330, 232, 190], [560, 274, 170], [760, 246, 180], [980, 270, 170], [1190, 222, 200], [1400, 290, 210]], 440, '#A9B7C6', '#98A8BA');
  // the castle in it, only its tips
  card(g, 760, 900, castleDraw({ hat: true }), 1000 - 380 * 0.46, 640 - 880 * 0.46, { t: [0.46, 0, 0, 0.46, 0, 0], border: 9 });
  white(g, 368, 500);
  mist(g, 410, 700, 150, 77, 0.55);
  // the one green hill
  piece(g, '#8FBF74', S([[330, 600], [360, 548], [440, 520], [540, 520], [620, 548], [652, 600], [600, 640], [490, 654], [380, 640]]), 2);
  piece(g, '#A9D68E', S([[356, 574], [384, 540], [450, 520], [530, 520], [600, 542], [626, 576], [560, 600], [490, 606], [410, 600]]), 0.6);
  for (const [x, y] of [[420, 556], [560, 562], [500, 584]]) tuft(g, x, y);
  mist(g, 632, 720, 46, 31, 0.6, 180, 820);
  // near mountains left and right: they come over the rim
  range(g, [[40, 420, 230], [1470, 400, 250]], 740, '#8496AB', '#74879D');
  range(g, [[250, 616, 190], [1230, 610, 210]], 760, '#8FA0B3', '#7F91A6');
  mist(g, 690, 730, 12, 5, 0.35);
  // the three in the air
  const p = set(g, 88);
  p('baby', 742, 330, { rot: 0.1, k: 1.5, f: 1 });
  p('fenna', 726, 288, { pose: 'sit', k: 0.78 }); p('anna', 768, 292, { pose: 'sit', k: 0.78 });
  frame(g, 'a', 'A bowl of mountains, full of mist', 'Now they can fly, and over the mountains lies this: all white, a few castle tips, and one green hill to land on.');
}

/* b. in with three, out with four */
function four(g) {
  sky(g, W, H, '#A9D7DC', '#EDF4F0');
  range(g, [[100, 210, 220], [360, 168, 210], [640, 214, 190], [900, 176, 210], [1170, 206, 200], [1420, 160, 230]], 440, '#B7C3CF', '#A8B6C5');
  card(g, 760, 900, castleDraw({ hat: true }), 1190 - 380 * 0.4, 560 - 880 * 0.4, { t: [0.4, 0, 0, 0.4, 0, 0], border: 9 });
  white(g, 320, 450);
  mist(g, 360, 560, 110, 41, 0.55);
  // the hill's top
  piece(g, '#8FBF74', P([[-20, H + 20], ...curve([[-20, 560], [200, 514], [560, 492], [940, 494], [1290, 520], [1530, 566]]), [W + 20, H + 20]]), 2);
  piece(g, '#A9D68E', P([[-20, H + 20], ...curve([[-20, 590], [240, 540], [600, 520], [940, 522], [1260, 546], [1530, 596]]), [W + 20, H + 20]]), 0.6);
  for (const [x, y] of [[160, 640], [1180, 690], [1330, 610], [560, 560], [980, 700]]) tuft(g, x, y);
  for (const [x, y] of [[1090, 612], [1240, 660], [1400, 690], [250, 702], [700, 706]]) daisy(g, x, y);
  // the row: each holds on to the one in front
  const p = set(g, 176);
  p('fenna', 930, 684, { pose: 'walk' });
  p('anna', 796, 682, { pose: 'wijs' });
  p('bed', 628, 684, { f: 1 });
  // the unicorn has the belt of the dressing gown in its mouth
  line(g, '#F2C14E', 7, curve([[476, 592], [516, 618], [560, 600], [594, 588]]));
  p('baby', 374, 680, { k: 1.2 });
  // the edge of the mist, where they come out
  mist(g, 430, 760, 60, 9, 0.5, -140, 110);
  mist(g, 480, 760, 16, 19, 0.3, 90, 290);
  frame(g, 'b', 'In with three, out with four', 'They hold on to each other, so nobody gets lost. When they come out there is somebody in the row they do not know.');
}

/* c. what she could look like */
function looks(g) {
  g.fillStyle = '#DCCAA9'; g.fillRect(0, 0, W, H);
  const p = set(g, 200), base = 610;
  const items = [['fenna', 100, 'the sisters'], ['anna', 232, ''], ['fairyNow', 0, '']];
  p('fenna', 104, base); p('anna', 232, base);
  words(g, 'the sisters', 168, 660, 23, { a: 'center', c: '#6A5238' });
  for (const [n, x, t, s] of [['bed', 520, '1  Just out of bed', 'dressing gown, slippers, toothbrush'], ['curls', 880, '2  One shoe', 'dark curls, ball gown, the other shoe is lost'], ['armour', 1240, '3  Half a knight', 'breastplate, tutu, a pan lid for a shield']]) {
    p(n, x, base, { k: 1.12 });
    words(g, t, x, 658, 27, { a: 'center', w: 700 });
    words(g, s, x, 688, 19, { a: 'center', c: '#7A6146', w: 500 });
  }
  frame(g, 'c', 'Who is she?', 'Three new looks, all far from the fairy: no red buns, no big boots.');
}
export const SKETCHES3 = { bowl, four, looks };
