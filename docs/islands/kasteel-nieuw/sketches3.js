// The first step of the story, drawn again: the landing among the mountains, how they meet the princess, and what she could look like.
import * as T from './stage.js';
import { PRINCESSES, slippers } from './princesses.js';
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

/** the cushion: as big as a paddling pool, purple velvet with tassels, a pink neck like a balloon's to the right.
 *  Card of 560 x 250, its underside at y 236. `flat`: 0 full, 1 sat upon */
const cushion = (flat = 0) => g => {
  const t = 70 + flat * 66;
  piece(g, '#E9849F', S([[384, 166], [440, 158], [492, 134], [540, 112], [552, 150], [552, 196], [538, 226], [492, 206], [440, 190], [384, 196]]));
  piece(g, '#F4A6C4', S([[534, 110], [550, 106], [556, 164], [550, 230], [532, 222], [526, 166]]), 0.6);
  ink(g, '#B9536F', S([[540, 124], [548, 130], [550, 166], [546, 208], [538, 212], [534, 166]]));
  for (const x of [404, 424]) line(g, 'rgba(160,60,90,.4)', 4, [[x, 165], [x, 192]]);
  piece(g, '#8069BE', S([[18, 186], [40, 214], [200, 238], [360, 216], [390, 184], [360, 160], [200, 150], [40, 160]]));
  piece(g, '#9E86D6', S([[18, 184], [30, 130], [90, t + 12], [200, t], [312, t + 12], [374, 130], [390, 182], [330, 200], [200, 208], [70, 200]]), 1);
  piece(g, '#B9A5E6', S([[70, 130], [110, t + 26], [200, t + 16], [260, t + 24], [200, t + 34], [120, 134 + flat * 20]]), 0.2);
  line(g, K.gold2, 6, curve([[20, 186], [70, 203], [200, 212], [330, 203], [388, 184]]));
  piece(g, K.gold, E(200, t + 6, 13, 7), 0.5);
  for (const [x, s] of [[20, -1], [386, 1]]) { piece(g, K.gold, E(x, 188, 11, 11), 0.5); for (const a of [-0.35, 0, 0.35]) piece(g, K.gold2, C(x, 196, x + s * 6 + a * 18, 226, 4, 3), 0.3); }
};
/* a. from the air: a bowl of mountains, full of mist to the brim; only its front side is open */
function bowl(g) {
  sky(g, W, H, '#8CCFD8', '#E4F1EA');
  range(g, [[120, 300, 210], [330, 232, 190], [560, 274, 170], [760, 246, 180], [980, 270, 170], [1190, 222, 200], [1400, 290, 210]], 440, '#A9B7C6', '#98A8BA');
  card(g, 760, 900, castleDraw({ hat: true }), 830 - 380 * 0.46, 640 - 880 * 0.46, { t: [0.46, 0, 0, 0.46, 0, 0], border: 9 });
  white(g, 368, 480);
  mist(g, 400, 560, 150, 77, 0.55);
  // the open side: a meadow that runs out to the front, to us
  const m = curve([[330, H + 20], [372, 640], [470, 580], [640, 552], [820, 548], [1000, 572], [1110, 628], [1160, H + 20]]);
  piece(g, '#8FBF74', P(m), 2);
  piece(g, '#A9D68E', P(m.map(([x, y]) => [750 + (x - 750) * 0.93, y + 16])), 0.6);
  for (const [x, y] of [[480, 660], [980, 660], [900, 606], [1050, 700], [560, 700]]) tuft(g, x, y);
  for (const [x, y] of [[520, 630], [940, 690], [460, 704], [1010, 632]]) daisy(g, x, y);
  // the mist comes as far as its edge
  mist(g, 560, 720, 60, 31, 0.55, -80, 330); mist(g, 560, 720, 60, 33, 0.55, 1190, 1580); mist(g, 490, 526, 26, 35, 0.5, 340, 1160);
  card(g, 560, 250, cushion(0.1), 610, 548, { t: [0.4, 0, 0, 0.4, 0, 0], border: 7 });
  range(g, [[40, 420, 230], [1470, 400, 250]], 740, '#8496AB', '#74879D');
  range(g, [[205, 640, 150], [1310, 634, 160]], 760, '#8FA0B3', '#7F91A6');
  const p = set(g, 88);
  p('baby', 330, 330, { rot: 0.1, k: 1.5, f: 1 }); p('fenna', 314, 288, { pose: 'sit', k: 0.78 }); p('anna', 356, 292, { pose: 'sit', k: 0.78 });
  frame(g, 'a', 'One side is open', 'Mist all round the castle, so nobody can fly to it. Only this meadow is clear, and something is lying there.');
}

/* b. the cushion, before anybody knows what it is for */
function puff(g) {
  sky(g, W, H, '#A9D7DC', '#EDF4F0');
  range(g, [[100, 210, 220], [360, 168, 210], [640, 214, 190], [900, 176, 210], [1170, 206, 200], [1420, 160, 230]], 440, '#B7C3CF', '#A8B6C5');
  card(g, 760, 900, castleDraw({ hat: true }), 1190 - 380 * 0.4, 560 - 880 * 0.4, { t: [0.4, 0, 0, 0.4, 0, 0], border: 9 });
  white(g, 320, 450);
  mist(g, 360, 560, 110, 41, 0.55);
  piece(g, '#8FBF74', P([[-20, H + 20], ...curve([[-20, 540], [200, 510], [560, 492], [940, 494], [1290, 520], [1530, 566]]), [W + 20, H + 20]]), 2);
  piece(g, '#A9D68E', P([[-20, H + 20], ...curve([[-20, 566], [240, 536], [600, 520], [940, 522], [1260, 546], [1530, 596]]), [W + 20, H + 20]]), 0.6);
  for (const [x, y] of [[60, 640], [700, 700], [240, 566]]) tuft(g, x, y);
  for (const [x, y] of [[90, 704], [640, 566], [770, 640]]) daisy(g, x, y);
  // inside the hole: somebody goes by. Only the feet show
  tuft(g, 1010, 640, '#6FA65C'); tuft(g, 1270, 634, '#6FA65C');
  card(g, 130, 130, q => { piece(q, '#946040', U(C(38, 0, 38, 108, 9, 9), C(74, 0, 80, 108, 9, 9))); slippers(q, 32, 122, 42); }, 1080, 486, { border: 6 });
  // the mist, with a hole blown in it
  const m = document.createElement('canvas');
  m.width = W; m.height = H;
  const q = m.getContext('2d');
  white2(q); mist(q, 330, 730, 150, 13, 0.6, 860, 1600);
  q.globalCompositeOperation = 'destination-out';
  const h = q.createRadialGradient(0, 0, 60, 0, 0, 150);
  h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.7, 'rgba(0,0,0,.92)'); h.addColorStop(1, 'rgba(0,0,0,0)');
  q.save(); q.translate(1135, 590); q.scale(1.25, 0.72); q.fillStyle = h; q.fillRect(-160, -160, 320, 320); q.restore();
  g.drawImage(m, 0, 0);
  mist(g, 470, 500, 16, 23, 0.55, 1060, 1210);
  // the cushion, the two on it, the puff
  card(g, 560, 250, cushion(0.75), 190, 440, { t: [1.12, 0, 0, 1.12, 0, 0], border: 6 });
  const p = set(g, 160);
  p('fenna', 330, 520, { pose: 'sprong' }); p('anna', 500, 596, { pose: 'up' });
  for (const [a, b, c] of [[600, 560, 12], [630, 614, 15], [662, 660, 12]]) { const l = curve([[838, a], [890, b - 14], [956, b + 4], [1000, b - 10]]); for (let i = 0; i < l.length - 1; i++) line(g, 'rgba(255,255,255,.95)', c * Math.sin((Math.PI * (i + 1)) / (l.length + 1)) + 1, [l[i], l[i + 1]]); }
  p('baby', 110, 700, { k: 0.95 });
  frame(g, 'b', 'Pffrrrt', 'A cushion as big as a paddling pool. One jump blows a hole in the mist, just long enough to see two rabbits hurry by.');
}
const white2 = g => { const q = g.createLinearGradient(820, 0, 1010, 0); q.addColorStop(0, 'rgba(246,248,249,0)'); q.addColorStop(1, 'rgba(246,248,249,.97)'); g.fillStyle = q; g.fillRect(0, 380, W, H); };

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
  p('royal', 628, 684, { f: 1 });
  // the unicorn has the hem of her gown in its mouth
  p('baby', 446, 686, { k: 1.05 });
  // the edge of the mist, where they come out
  mist(g, 430, 760, 60, 9, 0.5, -140, 110);
  mist(g, 480, 760, 16, 19, 0.3, 90, 290);
  frame(g, 'c', 'In with three, out with four', 'They hold on to each other, so nobody gets lost. When they come out there is somebody in the row they do not know.');
}

/* d. what she looks like */
function looks(g) {
  g.fillStyle = '#DCCAA9'; g.fillRect(0, 0, W, H);
  const p = set(g, 212), base = 616;
  p('fenna', 130, base); p('anna', 280, base);
  words(g, 'the sisters', 205, 668, 23, { a: 'center', c: '#6A5238' });
  p('royal', 620, base, { k: 1.14 }); p('royal', 880, base - 34, { k: 1.14, f: 2 });
  words(g, '1  Dark curls', 750, 668, 27, { a: 'center', w: 700 });
  p('royal2', 1250, base, { k: 1.14 });
  words(g, '2  Hair she slept on', 1250, 668, 27, { a: 'center', w: 700 });
  frame(g, 'd', 'The princess', 'The blue gown, and rabbit slippers under it.');
}
export const SKETCHES3 = { bowl, puff, four, looks };
