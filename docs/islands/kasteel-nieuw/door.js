// The front door: the castle falls first, and that blows the mist away. Four frames on one sheet: view.html?door
import * as T from './stage.js';
import { lay } from './sketches.js';
import { PRINCESSES } from './princesses.js';
const { E, S, C, U, P, piece, ink, line, COL: K, CAST, set, card, castleDraw, curve, sky, finish, words, cutout, grain, cypress, roundTree } = T;
Object.assign(CAST, PRINCESSES);
export const DOOR = { w: 1540, h: 1130 };
const PW = 740, PH = 470;
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const mist = (g, x0, x1, y0, y1, n, seed, a = 0.5, r0 = 40, r1 = 70) => {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = r0 + R() * r1, q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(251,251,251,${a})`); q.addColorStop(0.55, `rgba(249,250,251,${a * 0.55})`); q.addColorStop(1, 'rgba(249,250,251,0)');
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
};
const veil = (g, a) => { g.fillStyle = `rgba(247,249,250,${a})`; g.fillRect(0, 0, PW, PH); };
const mount = (g, x, y, w, low) => { const h = low - y; piece(g, '#B1BECB', P([[x - w, low], [x - w * 0.4, low - h * 0.52], [x, y], [x + w * 0.38, low - h * 0.55], [x + w, low]]), 1); piece(g, '#FCF8F1', P([[x - w * 0.16, low - h * 0.81], [x, y], [x + w * 0.16, low - h * 0.81], [x + w * 0.06, low - h * 0.74], [x - w * 0.05, low - h * 0.84]]), 0.4); };
const mounts = g => { for (const [a, b, w] of [[60, 70, 120], [230, 40, 130], [420, 76, 110], [600, 46, 130], [740, 84, 110]]) mount(g, a, b, w, 230); };
const ground = (g, y, c1 = '#8FBF74', c2 = '#A9D68E') => { piece(g, c1, P([[-20, 560], ...curve([[-20, y + 8], [200, y - 4], [460, y - 6], [760, y + 6]]), [760, 560]]), 1); piece(g, c2, P([[-20, 560], ...curve([[-20, y + 26], [200, y + 14], [460, y + 12], [760, y + 24]]), [760, 560]]), 0.4); };
const strokes = (g, l, col = 'rgba(80,60,60,.55)') => { for (const q of l) line(g, col, 4, curve(q)); };

const FRAMES = [
  ['The front door, at last', g => {
    sky(g, PW, PH, '#DDEBEC', '#F1F5F3'); ground(g, 370, '#BFD9AE', '#C9E0B8');
    card(g, 760, 900, castleDraw({ hat: true }), 470 - 380 * 1.15, 424 - 880 * 1.15, { t: [1.15, 0, 0, 1.15, 0, 0], border: 4 });
    veil(g, 0.42); mist(g, -40, 280, -20, 420, 60, 5, 0.55); mist(g, 640, 800, -20, 460, 46, 8, 0.55); mist(g, 200, 800, -40, 120, 40, 12, 0.55); mist(g, 0, 760, 440, 490, 26, 17, 0.4);
    const p = set(g, 118);
    p('royal', 372, 452, { f: 1 }); p('anna', 262, 454, { pose: 'wijs' }); p('fenna', 160, 456, { pose: 'wijs' }); p('baby', 60, 456, { k: 0.86 });
  }],
  ['It sticks. So they push', g => {
    sky(g, PW, PH, '#CFE4E7', '#EEF4F1'); mounts(g); ground(g, 372, '#B2D29E', '#BFDDAA');
    const lean = (x, y) => { const t = (880 - y) / 750; return [x + 96 * t * t + 34 * t, y]; };
    card(g, 1000, 900, castleDraw({ bend: lean, hat: true }), 470 - 380 * 0.46, 420 - 880 * 0.42, { t: [0.46, 0, 0, 0.42, 0, 0], border: 8 });
    mist(g, -40, 260, 120, 360, 50, 25, 0.5); mist(g, 640, 800, 150, 400, 44, 28, 0.55); mist(g, 200, 700, 170, 250, 22, 31, 0.3); mist(g, 0, 760, 450, 490, 20, 37, 0.4);
    strokes(g, [[[610, 92], [634, 112], [642, 142]], [[640, 78], [668, 106], [676, 146]]]);
    const p = set(g, 92);
    p('royal', 424, 430, { f: 1 }); p('anna', 354, 432, { pose: 'duw' }); p('fenna', 280, 434, { pose: 'duw' }); p('baby', 190, 436, { k: 0.95 });
  }],
  ['Whoomp', g => {
    sky(g, PW, PH, '#8CCFD8', '#D7EFE6'); piece(g, '#F7D774', E(650, 66, 30, 30), 1); mounts(g); ground(g, 262, '#9CCB84', '#A7D28A');
    const c = cutout(760, 900, castleDraw(), grain, 2, 7); lay(g, c, 380, 366, 430, 170, 270, 0.86);
    // the wind goes off to every side, the mist with it
    for (const [x, y, dx, dy] of [[150, 330, -96, 18], [150, 270, -92, -20], [610, 330, 96, 18], [610, 270, 92, -20], [240, 392, -66, 46], [520, 392, 66, 46]]) { const q = curve([[x, y], [x + dx * 0.4, y + dy * 0.4 - 8], [x + dx * 0.75, y + dy * 0.75 + 5], [x + dx, y + dy]]); for (let i = 0; i < q.length - 1; i++) line(g, 'rgba(255,255,255,.95)', 11 * Math.sin((Math.PI * (i + 1)) / (q.length + 1)) + 1, [q[i], q[i + 1]]); }
    mist(g, -60, 36, 150, 480, 50, 41, 0.6); mist(g, 710, 810, 150, 480, 50, 43, 0.6); mist(g, 40, 720, 470, 520, 34, 47, 0.5);
    const p = set(g, 62);
    p('queenTub', 236, 128, { rot: -0.25, k: 1.05 }); p('koningMuts', 470, 116, { rot: 0.3, k: 1.05 });
    line(g, '#F6F1E6', 10, curve([[474, 92], [520, 120], [556, 96], [604, 132], [640, 122]]));
    p('nar', 356, 90, { rot: 0.5, f: 2 }); p('crownBasket', 590, 190, { rot: 0.2, k: 0.9 }); p('quail', 150, 176, { rot: -0.3 }); p('quail', 300, 160, { flip: true, rot: 0.3 });
    const n = set(g, 84);
    n('royal', 430, 452, { f: 1 }); n('anna', 358, 454, { pose: 'up' }); n('fenna', 290, 456, { pose: 'sprong' }); n('baby', 206, 458, { k: 0.95 });
  }],
  ['Oops', g => {
    sky(g, PW, PH, '#8CCFD8', '#D7EFE6'); mounts(g);
    ground(g, 226, '#9CCB84', '#A7D28A');
    piece(g, '#6DB3BE', S([[24, 262], [110, 250], [186, 268], [190, 300], [120, 320], [40, 312], [8, 288]]));
    const f = set(g, 40); f('queenTub', 126, 296); f('monster', 58, 296, { k: 0.66 });
    piece(g, '#8D6A48', C(660, 318, 660, 240, 9, 7)); piece(g, '#4F8F62', U(E(660, 206, 48, 32), E(624, 222, 30, 22), E(698, 222, 30, 22))); f('koningMuts', 660, 248);
    line(g, '#F6F1E6', 9, curve([[664, 240], [682, 290], [650, 334], [590, 356], [566, 388], [540, 420], [506, 436], [548, 446]]));
    const c = cutout(760, 900, castleDraw(), grain, 2, 7); lay(g, c, 372, 372, 400, 172, 250, 0.86);
    piece(g, '#EBDDBB', P([[-20, 560], ...curve([[-20, 412], [240, 396], [500, 396], [760, 410]]), [760, 560]]), 0.6);
    const p = set(g, 128);
    p('fenna', 128, 462, { pose: 'stand' }); p('anna', 232, 462, { pose: 'stand' }); p('baby', 672, 464, { flip: true, k: 0.92 }); p('royal', 390, 462, { f: 1 });
    // the door's handle is still in her hand
    on(g, 474, 366);
  }]
];
const on = (g, x, y) => card(g, 80, 80, q => { piece(q, '#B9763A', P([[14, 20], [30, 12], [44, 18], [62, 10], [68, 34], [62, 52], [66, 68], [44, 64], [30, 70], [16, 60], [20, 42]])); piece(q, K.gold2, E(42, 40, 15, 15), 0.6); piece(q, K.gold, E(42, 39, 11, 11), 0.6); }, x - 34, y - 42, { border: 4 });
function door(g) {
  g.fillStyle = '#FBF6EA'; g.fillRect(0, 0, DOOR.w, DOOR.h);
  FRAMES.forEach(([t, draw], i) => {
    const x = 20 + (i % 2) * 760, y = 12 + Math.floor(i / 2) * 560;
    g.fillStyle = '#3B2F36'; g.beginPath(); g.arc(x + 30, y + 34, 27, 0, 7); g.fill();
    words(g, String(i + 1), x + 30, y + 35, 30, { a: 'center', b: 'middle', c: '#fff', w: 700 }); words(g, t, x + 70, y + 47, 36, { w: 700 });
    // (each on a sheet of its own: a card laid down reads the picture under it)
    g.save(); g.beginPath(); g.roundRect(x, y + 72, PW, PH, 14); g.clip(); g.translate(x, y + 72); draw(g); finish(g, PW, PH, 0); g.restore();
  });
}
export const SKETCHES5 = { door };
