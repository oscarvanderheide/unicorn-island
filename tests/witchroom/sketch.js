// Sketches for a game inside the witch's hut: the room as the game's camera would show it (750 x 313, 100 px to a step), the
// girls, the witch and the broom from the game's own drawings, and under each picture a strip of what can happen.
import { cutout, paperCanvas, drawKid, FIGS } from '/game/figures.js';
import { E, C, S, U, P, piece, ink, line, eye } from '/game/cut.js';
import { STORY } from '/game/story.js';
import { BITS } from '/game/potion.js';
import * as CARDS from '/game/wandcards.js';

const grain = paperCanvas(256, 7, 400);
const big = paperCanvas(512, 3, 1200, 1.2);
const TAU = Math.PI * 2;

/** put a drawing down: its bottom middle at (x, y), `tall` px high */
function put(g, D, x, y, tall, { flip = 1, rot = 0, shade = true, mid = false } = {}) {
  const c = cutout(D.w, D.h, q => D.draw(q, D.f || 0), grain, 3, D.border ?? 5),
    k = tall / D.h;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip, 1);
  if (shade) {
    g.shadowColor = 'rgba(20,10,25,.45)';
    g.shadowBlur = 8;
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 5;
  }
  g.drawImage(c, (-D.w * k) / 2, mid ? (-D.h * k) / 2 : -D.h * k, D.w * k, D.h * k);
  g.restore();
}
const kid = (who, o) => ({ w: FIGS[who].w, h: FIGS[who].h, draw: q => drawKid(q, who, o) });
const ANNA = 120,
  FENNA = 138;
const flat = (g, col, build, sh = 6) => {
  g.save();
  g.shadowColor = 'rgba(20,10,25,.4)';
  g.shadowBlur = sh;
  g.shadowOffsetY = sh / 2;
  g.shadowOffsetX = sh / 3;
  g.fillStyle = col;
  g.beginPath();
  build(g);
  g.fill();
  g.restore();
};

/* ---------- things ---------- */
const FEATHER = {
  w: 60, h: 100,
  draw(g) {
    piece(g, '#6FA8DC', S([[30, 6], [50, 30], [46, 66], [30, 84], [14, 66], [12, 30]]), 0.6);
    line(g, '#F4ECDC', 3, [[30, 16], [30, 94]]);
    piece(g, '#F4ECDC', C(30, 80, 30, 95, 2.5), 0.2);
  }
};
const SOCK = {
  w: 90, h: 96,
  draw(g) {
    const sh = U(C(34, 16, 34, 62, 15), C(34, 66, 64, 76, 15, 13));
    piece(g, '#F4ECDC', sh, 0.6);
    if (!g.colour) return;
    g.save(); g.beginPath(); sh(g); g.clip();
    for (let i = 0; i < 5; i++) ink(g, '#D8574F', P([[10, 8 + i * 17], [92, 8 + i * 17], [92, 16 + i * 17], [10, 16 + i * 17]]));
    g.restore();
  }
};
const PUMP = {
  w: 110, h: 90,
  draw(g) {
    piece(g, '#6f9057', C(55, 28, 60, 11, 5, 4), 0.5);
    for (const [dx, rx, c] of [[-26, 20, '#d9782f'], [26, 20, '#d9782f'], [-11, 22, '#e8893a'], [11, 22, '#e8893a'], [0, 18, '#ef9a4c']])
      piece(g, c, E(55 + dx, 54, rx, 26), 0.5);
  }
};
const GLOW = {
  w: 80, h: 100,
  draw(g) {
    piece(g, '#a9cfc4', U(C(40, 40, 40, 68, 26), P([[24, 14], [56, 14], [56, 34], [24, 34]])), 0.6);
    piece(g, '#8d6a48', P([[22, 8], [58, 8], [56, 20], [24, 20]]), 0.5);
    ink(g, 'rgba(255,240,150,.55)', E(40, 58, 22, 22));
    for (const [x, y] of [[32, 52], [50, 62], [38, 72]]) ink(g, '#FFE873', E(x, y, 5, 5));
  }
};
const POT = {
  w: 200, h: 190,
  draw(g) {
    for (const x of [58, 100, 142]) piece(g, '#5e4a6e', P([[x - 9, 166], [x + 9, 166], [x + 6, 185], [x - 6, 185]]), 0.5);
    const half = (rx, ry, cy, w) => [...Array(13)].map((_, k) => { const a = ((w > 0 ? k : 12 - k) * Math.PI) / 12; return [100 + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    piece(g, '#8a6f9c', P([...half(84, 24, 30, 1), [10, 80], [22, 128], [56, 168], [144, 168], [178, 128], [190, 80]]), 1);
    ink(g, 'rgba(255,245,255,.22)', E(60, 86, 15, 27, -0.3));
    ink(g, '#86bd8c', P(half(69, 14.5, 35, 1)));
    piece(g, '#6f5a80', P([...half(84, 24, 30, 1), ...half(72, 18, 32, -1)]), 0.8);
  }
};
const POTBACK = {
  w: 200, h: 190,
  draw(g) {
    piece(g, '#6f5a80', E(100, 30, 84, 24), 0.8);
    ink(g, '#4a3a5c', E(100, 32, 72, 18));
    ink(g, '#86bd8c', E(100, 35, 69, 14.5));
  }
};
/** the little one that lives in the pot; o: what has gone in */
const brew = (o = {}) => ({
  w: 220, h: 220, f: 0,
  draw(g) {
    const fat = o.pumpkin ? 1.28 : 1, cy = o.legs ? 104 : 142 - (fat - 1) * 50, r = 48,
      c = o.pumpkin ? '#EE9A4C' : '#8FC48A', c2 = o.pumpkin ? '#D9782F' : '#6FA873';
    if (o.wings) for (const s of [-1, 1]) {
      piece(g, '#5B8FD0', E(110 + s * (r * fat + 20), cy - 20, 34, 15, -s * 0.6), 0.6);
      piece(g, '#86B5E6', E(110 + s * (r * fat + 14), cy - 6, 26, 12, -s * 0.2), 0.5);
    }
    if (o.legs) for (const s of [-1, 1]) {
      const leg = C(110 + s * 20, cy + 36, 110 + s * 22, 196, 9);
      piece(g, '#F4ECDC', leg, 0.5);
      for (let i = 0; i < 4; i++) ink(g, '#D8574F', P([[101 + s * 21, cy + 46 + i * 14], [119 + s * 21, cy + 46 + i * 14], [119 + s * 21, cy + 53 + i * 14], [101 + s * 21, cy + 53 + i * 14]]));
      piece(g, '#D8574F', E(112 + s * 28, 202, 16, 8), 0.5);
    } else for (const s of [-1, 1]) piece(g, c2, E(110 + s * 24, 200, 17, 9), 0.5);
    piece(g, '#6f9057', C(110, cy - r + 4, 116, cy - r - 16, 4, 3), 0.4);
    piece(g, '#86ad6e', E(126, cy - r - 18, 13, 6, -0.4), 0.4);
    if (o.pumpkin) for (const [dx, rx, k] of [[-34, 28, c2], [34, 28, c2], [-14, 30, c], [14, 30, c]]) piece(g, k, E(110 + dx, cy, rx, r), 0.5);
    else piece(g, c, E(110, cy, r, r * 0.98), 1);
    if (o.spots) for (const [x, y, q] of [[-30, -22, 8], [26, -28, 9], [-36, 12, 7], [36, 8, 8], [-4, -36, 6], [16, 34, 7], [-18, 34, 6]]) ink(g, '#FBF3E6', E(110 + x * fat, cy + y, q, q));
    eye(g, 97, cy - 4, 5.4); eye(g, 125, cy - 4, 5.4);
    line(g, '#33262e', 3, [[105, cy + 9], [111, cy + 12], [117, cy + 9]]);
    ink(g, 'rgba(240,120,150,.45)', E(86, cy + 7, 8, 5)); ink(g, 'rgba(240,120,150,.45)', E(136, cy + 7, 8, 5));
  }
});
const TEAPOT = {
  w: 150, h: 110,
  draw(g) {
    piece(g, '#C9789A', C(104, 66, 136, 34, 10, 7), 0.5);
    piece(g, '#C9789A', E(26, 60, 20, 22), 0.4); ink(g, '#6d5a78', E(26, 60, 10, 12));
    piece(g, '#E09AB6', E(70, 66, 44, 36), 0.9);
    piece(g, '#C9789A', E(70, 32, 24, 8), 0.5); piece(g, '#F2D06B', E(70, 21, 7, 7), 0.4);
  }
};
const ELEPOT = {
  w: 190, h: 140,
  draw(g) {
    line(g, '#C9789A', 5, [[32, 70], [18, 84]]); piece(g, '#C9789A', C(36, 66, 20, 86, 4), 0.3);
    for (const x of [58, 104]) piece(g, '#C9789A', C(x, 96, x, 122, 12), 0.4);
    piece(g, '#E09AB6', E(82, 74, 50, 38), 0.9);
    for (const x of [70, 116]) piece(g, '#E09AB6', C(x, 98, x, 124, 12), 0.5);
    piece(g, '#E09AB6', U(C(142, 70, 164, 50, 11, 8), C(164, 50, 166, 26, 8, 7)), 0.5);
    piece(g, '#E09AB6', E(124, 60, 29, 27), 0.7);
    piece(g, '#C9789A', E(106, 60, 17, 23, 0.15), 0.8);
    piece(g, '#C9789A', E(82, 36, 24, 7), 0.5); piece(g, '#F2D06B', E(82, 26, 7, 7), 0.4);
    eye(g, 134, 54, 4.8); ink(g, 'rgba(240,90,130,.4)', E(136, 70, 7, 4.5));
  }
};
const BOOKBIRD = {
  w: 170, h: 120,
  draw(g) {
    piece(g, '#4F7F86', P([[84, 78], [10, 40], [22, 14], [86, 56]]), 0.6);
    piece(g, '#F4ECDC', P([[84, 70], [20, 34], [30, 14], [86, 52]]), 0.4);
    piece(g, '#4F7F86', P([[84, 78], [132, 22], [152, 42], [90, 84]]), 0.6);
    piece(g, '#FCF8F1', P([[84, 70], [128, 18], [146, 36], [90, 76]]), 0.4);
    piece(g, '#D8574F', P([[60, 82], [36, 104], [48, 106], [70, 90]]), 0.4);
    piece(g, '#4F7F86', E(92, 82, 30, 15), 0.7); piece(g, '#E6B748', P([[134, 72], [154, 78], [134, 84]]), 0.4);
    piece(g, '#4F7F86', E(122, 74, 17, 16), 0.6); eye(g, 126, 70, 4.4);
  }
};
const FROG = {
  w: 170, h: 150,
  draw(g) {
    piece(g, '#D4A648', S([[44, 40], [10, 50], [14, 92], [34, 100], [40, 70]]), 0.6);
    piece(g, '#6FA873', E(44, 116, 30, 22, -0.4), 0.5); piece(g, '#6FA873', E(126, 116, 30, 22, 0.4), 0.5);
    piece(g, '#F4A6C4', S([[56, 78], [114, 78], [132, 132], [85, 142], [38, 132]]), 0.7);
    for (const s of [-1, 1]) piece(g, '#8FC48A', E(85 + s * 40, 138, 18, 8), 0.5);
    for (const s of [-1, 1]) piece(g, '#8FC48A', E(85 + s * 26, 30, 17, 17), 0.6);
    piece(g, '#8FC48A', E(85, 58, 50, 33), 0.9);
    piece(g, '#EEC363', S([[50, 38], [66, 20], [104, 20], [120, 38], [98, 34], [84, 40], [68, 34]]), 0.5);
    eye(g, 60, 46, 5.6); eye(g, 110, 46, 5.6);
    line(g, '#33262e', 3, [[62, 68], [85, 76], [108, 68]]);
    ink(g, 'rgba(240,120,150,.5)', E(48, 64, 8, 5)); ink(g, 'rgba(240,120,150,.5)', E(122, 64, 8, 5));
  }
};
const STOOL = {
  w: 110, h: 90,
  draw(g) {
    for (const [a, b] of [[30, 20], [55, 55], [80, 90]]) piece(g, '#7a5a3e', C(a, 26, b, 80, 5), 0.5);
    piece(g, '#a9825c', E(55, 24, 44, 13), 0.8);
  }
};
const TORTOISE = {
  w: 150, h: 100,
  draw(g) {
    for (const x of [44, 92]) piece(g, '#7f9a62', C(x, 70, x, 86, 10), 0.4);
    piece(g, '#93ae73', E(124, 60, 18, 15), 0.6); eye(g, 129, 56, 4.2);
    piece(g, '#a9825c', S([[16, 74], [24, 30], [66, 14], [106, 30], [116, 74]]), 0.9);
    ink(g, '#8d6a48', E(48, 48, 10, 8)); ink(g, '#8d6a48', E(74, 38, 11, 8)); ink(g, '#8d6a48', E(88, 58, 10, 7));
  }
};
const HERBS = c => ({
  w: 60, h: 100,
  draw(g) {
    piece(g, '#8d6a48', C(30, 4, 30, 30, 3), 0.3);
    for (const [x, y, a] of [[20, 52, 0.3], [40, 52, -0.3], [14, 70, 0.5], [46, 70, -0.5], [30, 62, 0], [30, 82, 0]]) piece(g, c, E(x, y, 9, 18, a), 0.4);
    piece(g, '#D8B26A', P([[20, 28], [40, 28], [38, 38], [22, 38]]), 0.4);
  }
});
const SOOT = {
  w: 160, h: 110,
  draw(g) { for (const [x, y, r] of [[44, 66, 30], [84, 48, 34], [120, 66, 28], [82, 78, 30]]) piece(g, x > 80 ? '#7b7282' : '#8d8494', E(x, y, r, r * 0.85), 0.6); }
};

/* ---------- the room ---------- */
const L = 96, R = 654, TOP = 14, FLOOR = 212, FRONT = 292;
function star(g, x, y, r, c) {
  g.save(); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 8; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, q = i % 2 ? r * 0.36 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.fill(); g.restore();
}
function room(g, { hearth = true, witch = false } = {}) {
  g.fillStyle = '#251e30'; g.fillRect(0, 0, 750, 313);
  // side walls, back wall of crooked boards
  flat(g, '#54456a', P([[L - 34, TOP + 12], [L, TOP], [L, FLOOR], [L - 34, FRONT]]), 4);
  flat(g, '#4c3e61', P([[R + 34, TOP + 12], [R, TOP], [R, FLOOR], [R + 34, FRONT]]), 4);
  flat(g, '#3f3352', P([[L, TOP], [R, TOP], [R, FLOOR], [L, FLOOR]]), 0);
  const B = ['#76648f', '#6b5a84', '#7d6b97', '#705f8a'], W = [50, 38, 56, 44, 40, 52, 36, 48, 54, 42, 48, 50];
  let x = L;
  W.forEach((w, i) => { flat(g, i === 3 || i === 9 ? '#8f7052' : B[i % 4], P([[x + 1.5, TOP + (i % 3) * 2], [x + w - 1.5, TOP + ((i + 1) % 3) * 2], [x + w - 1, FLOOR], [x + 1, FLOOR]]), 2); x += w; });
  // window: pines and green light
  flat(g, '#c9a77c', P([[262, 52], [334, 48], [338, 118], [266, 122]]), 6);
  g.save(); g.beginPath(); P([[269, 58], [328, 55], [331, 112], [272, 115]])(g); g.clip();
  g.fillStyle = '#a9cda0'; g.fillRect(260, 45, 80, 80);
  for (const [px, c] of [[276, '#5f8a55'], [300, '#4d7549'], [326, '#5f8a55']]) for (let k = 0; k < 3; k++) flat(g, c, P([[px, 58 + k * 16], [px + 14 + k * 3, 84 + k * 16], [px - 14 - k * 3, 84 + k * 16]]), 2);
  if (witch) put(g, { ...STORY.heks, f: 3 }, 292, 176, 150, { shade: false });
  g.restore();
  flat(g, '#c9a77c', P([[298, 54], [302, 54], [304, 116], [300, 116]]), 2);
  // beam, and where the pumpkin came through the roof
  flat(g, '#5a4433', P([[L - 20, TOP - 2], [R + 20, TOP - 6], [R + 20, TOP + 8], [L - 20, TOP + 11]]), 6);
  put(g, PUMP, 604, 52, 54, { rot: 0.1 });
  flat(g, '#5a4433', P([[566, 2], [646, 0], [640, 20], [624, 12], [606, 23], [588, 12], [572, 21]]), 4);
  // floor
  flat(g, '#6d5140', P([[L, FLOOR], [R, FLOOR], [R + 34, FRONT], [L - 34, FRONT]]), 0);
  for (let i = 0; i < 4; i++) { const y0 = FLOOR + i * 20, y1 = y0 + 19, d = q => ((q - FLOOR) / 80) * 34; flat(g, ['#a07a58', '#93704f', '#a5805e', '#987351'][i], P([[L - d(y0), y0], [R + d(y0), y0], [R + d(y1), y1], [L - d(y1), y1]]), 1); }
  flat(g, '#f4ecdc', P([[L - 34, FRONT], [R + 34, FRONT], [R + 34, FRONT + 4], [L - 34, FRONT + 4]]), 6);
}
function finish(g, w, h) {
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.75;
  g.fillStyle = g.createPattern(big, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
function light(g, x, y, r, c) { g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
function shelf(g, x0, x1, y) { flat(g, '#a9825c', P([[x0, y], [x1, y - 3], [x1, y + 5], [x0, y + 8]]), 6); }
function dots(g, pts, c = 'rgba(255,248,220,.85)') { for (const [x, y] of pts) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); } }
const curve = (a, b, c, n) => [...Array(n)].map((_, i) => { const t = i / (n - 1), u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
function flames(g, x, y, k = 1) { for (const [dx, h, c] of [[-14, 22, '#f2b56b'], [2, 30, '#f2d86b'], [16, 20, '#e98f8f']]) flat(g, c, S([[x + dx * k - 8 * k, y], [x + dx * k - 5 * k, y - h * 0.5 * k], [x + dx * k, y - h * 1.3 * k], [x + dx * k + 6 * k, y - h * 0.5 * k], [x + dx * k + 8 * k, y]]), 2); }

/* ---------- the three pictures ---------- */
const STRIP = 118;
function strip(g, items) {
  g.fillStyle = '#efe4cf'; g.fillRect(0, 313, 750, STRIP);
  const w = 750 / items.length;
  items.forEach((f, i) => f(w * (i + 0.5), 313 + STRIP - 14));
}
const arrow = (g, x, y) => { g.save(); g.strokeStyle = '#a08a6a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x + 3, y - 6); g.lineTo(x + 9, y); g.lineTo(x + 3, y + 6); g.stroke(); g.restore(); };

export const PICS = {
  pot(g) {
    room(g, { witch: true });
    put(g, HERBS('#7f9a62'), 226, 76, 58); put(g, HERBS('#9a86b8'), 376, 72, 54);
    shelf(g, 112, 238, 128);
    put(g, FEATHER, 134, 129, 42); put(g, BITS.paddenstoel, 172, 128, 36); put(g, GLOW, 212, 127, 38);
    put(g, SOCK, 130, 240, 36); put(g, PUMP, 174, 248, 38);
    // pot over its fire on a round stone
    flat(g, '#8d9488', E(462, 272, 64, 12), 5);
    put(g, POTBACK, 462, 270, 80);
    put(g, brew({ spots: true }), 462, 222, 78);
    put(g, POT, 462, 270, 80);
    flames(g, 462, 276, 0.62);
    dots(g, curve([344, 196], [392, 88], [446, 166], 9));
    put(g, FEATHER, 394, 134, 36, { rot: 1.0, mid: true });
    put(g, kid('fenna', { view: 'side', pose: 'hold' }), 300, 282, FENNA);
    put(g, kid('anna', { view: 'side', pose: 'stand' }), 574, 278, ANNA, { flip: -1 });
    light(g, 462, 240, 150, 'rgba(255,190,110,.34)'); light(g, 300, 84, 110, 'rgba(180,230,170,.2)');
    strip(g, [
      (x, y) => put(g, brew(), x, y, 92),
      (x, y) => { put(g, FEATHER, x - 48, y - 8, 40); arrow(g, x - 22, y - 32); put(g, brew({ wings: true }), x + 26, y, 92); },
      (x, y) => { put(g, SOCK, x - 48, y - 8, 36); arrow(g, x - 20, y - 32); put(g, brew({ legs: true }), x + 26, y, 98); },
      (x, y) => { put(g, PUMP, x - 48, y - 8, 36); arrow(g, x - 18, y - 32); put(g, brew({ pumpkin: true }), x + 30, y, 92); },
      (x, y) => put(g, brew({ pumpkin: true, wings: true, legs: true, spots: true }), x, y, 106)
    ]);
  },
  wand(g) {
    room(g, {});
    put(g, HERBS('#7f9a62'), 226, 76, 58);
    shelf(g, 380, 520, 128);
    put(g, ELEPOT, 424, 128, 48);
    put(g, { w: 90, h: 100, draw(q) { [['#4F7F86', 14], ['#D8574F', 34], ['#E6B748', 54]].forEach(([c, x], i) => piece(q, c, P([[x, 14 + i * 6], [x + 17, 14 + i * 6], [x + 17, 94], [x, 94]]), 0.5)); } }, 494, 126, 42);
    put(g, BOOKBIRD, 376, 58, 46, { mid: true, rot: -0.15 });
    // the mirror
    flat(g, '#C9993A', E(148, 128, 30, 48), 7); flat(g, '#cfe3e6', E(148, 128, 23, 41), 0); flat(g, 'rgba(255,255,255,.5)', E(141, 112, 5, 18, 0.3), 0);
    put(g, STOOL, 200, 252, 48);
    put(g, FROG, 510, 280, 74);
    put(g, kid('fenna', { view: 'side', pose: 'hold', wear: { hand: 'toverstaf' } }), 304, 282, FENNA);
    const z = curve([352, 206], [420, 150], [482, 214], 9); dots(g, z, '#F7D76A');
    star(g, 352, 206, 10, '#FFE98A'); star(g, 486, 214, 13, '#FFE98A'); star(g, 540, 206, 8, '#F4A6C4'); star(g, 468, 252, 7, '#9ED9CF'); star(g, 420, 164, 7, '#F4A6C4');
    light(g, 510, 236, 90, 'rgba(255,230,140,.35)'); light(g, 300, 84, 110, 'rgba(180,230,170,.2)');
    strip(g, [
      (x, y) => { put(g, TEAPOT, x - 46, y - 4, 52); arrow(g, x, y - 34); put(g, ELEPOT, x + 52, y, 74); },
      (x, y) => { put(g, STOOL, x - 46, y - 4, 58); arrow(g, x, y - 34); put(g, TORTOISE, x + 52, y, 66); },
      (x, y) => { put(g, kid('anna', { view: 'front', pose: 'stand' }), x - 46, y, 100); arrow(g, x, y - 40); put(g, FROG, x + 52, y, 72); }
    ]);
  },
  broom(g) {
    room(g, { witch: true });
    // hearth at the right
    flat(g, '#7d8578', P([[520, 96], [632, 92], [640, FLOOR + 6], [512, FLOOR + 6]]), 6);
    for (const [a, b, c] of [[528, 104, '#9aa093'], [566, 102, '#8d9488'], [604, 100, '#9aa093'], [516, 140, '#8d9488'], [612, 140, '#8d9488'], [514, 176, '#9aa093'], [614, 176, '#9aa093']]) flat(g, c, P([[a, b], [a + 26, b - 1], [a + 25, b + 26], [a + 1, b + 27]]), 2);
    flat(g, '#2c2433', S([[546, 218], [546, 130], [576, 116], [608, 130], [608, 218]]), 0);
    put(g, HERBS('#7f9a62'), 196, 74, 58, { rot: 0.5 }); put(g, HERBS('#9a86b8'), 236, 74, 54, { rot: 0.3 });
    put(g, STOOL, 142, 262, 48);
    dots(g, [...curve([120, 214], [170, 120], [236, 150], 9), ...curve([470, 128], [540, 60], [574, 150], 9)]);
    const rot = -0.2;
    g.save(); g.translate(356, 176); g.rotate(rot);
    put(g, STORY.bezem, 0, 14, 40, { flip: 1 });
    put(g, kid('anna', { view: 'side', pose: 'ride' }), -22, 46, ANNA);
    put(g, kid('fenna', { view: 'side', pose: 'ride' }), 28, 46, FENNA);
    g.restore();
    flat(g, 'rgba(30,18,30,.35)', E(356, 268, 76, 9), 0);
    light(g, 300, 84, 110, 'rgba(180,230,170,.2)');
    strip(g, [
      (x, y) => { put(g, STORY.bezem, x, y - 28, 32, { rot: -0.4 }); star(g, x + 50, y - 74, 7, '#E6B748'); },
      (x, y) => { put(g, STORY.bezem, x, y - 40, 30, { rot: 0.35, mid: true }); put(g, kid('fenna', { view: 'side', pose: 'ride' }), x, y - 6, 92, { rot: 0.35 }); arrow(g, x - 80, y - 40); },
      (x, y) => { arrow(g, x - 80, y - 40); put(g, SOOT, x - 10, y, 84); put(g, STORY.bezem, x + 40, y - 54, 27, { rot: -0.7, mid: true }); },
      (x, y) => { arrow(g, x - 80, y - 40); put(g, SOOT, x + 8, y + 2, 38); put(g, kid('anna', { view: 'front', pose: 'sit' }), x - 26, y, 88); put(g, kid('fenna', { view: 'front', pose: 'sit' }), x + 40, y, 100); }
    ]);
  }
};

/* ---------- mixing: the wand's animals, and what one gets from another ---------- */
/** where on a body the others' parts go: its back, its eye, its nose, its tail, and how large they are there */
const BODY = {
  ELEPHANT: { back: [84, 66], eye: [142, 80], nose: null, tail: [38, 96], shell: [84, 98, 1.0] },
  TORTOISE: { back: [74, 26], eye: [152, 58], nose: [164, 66], tail: [20, 92], shell: null }
};
const mixed = (name, got) => {
  const D = CARDS[name], b = BODY[name], X = 40, Y = 90;
  return {
    w: D.w + 80, h: D.h + Y,
    draw(g) {
      g.save(); g.translate(X, Y);
      const wing = (dx, k) => {
        const [x, y] = b.back;
        piece(g, '#4F7F86', P([[x + dx - 14, y + 12], [x + dx - 62 * k, y - 62], [x + dx - 24 * k, y - 84], [x + dx + 14, y + 6]]), 0.6);
        piece(g, '#FCF8F1', P([[x + dx - 9, y + 8], [x + dx - 52 * k, y - 57], [x + dx - 26 * k, y - 72], [x + dx + 8, y + 4]]), 0.4);
      };
      if (got.includes('wings')) wing(26, 0.4);
      if (got.includes('tail')) {
        const [x, y] = b.tail;
        piece(g, '#6F9057', U(C(x + 6, y, x - 12, y + 4, 5), C(x - 12, y + 4, x - 18, y - 10, 5), C(x - 18, y - 10, x - 6, y - 14, 4.5)), 0.4);
      }
      D.draw(g, 0);
      if (got.includes('stripes') && name === 'ELEPHANT') for (const dx of [-26, -8, 10]) ink(g, 'rgba(232,137,58,.75)', E(80 + dx, 104, 6, 27));
      if (got.includes('shell') && b.shell) {
        const [x, y] = b.shell;
        piece(g, '#A9825C', S([[x - 54, y + 16], [x - 46, y - 24], [x - 4, y - 48], [x + 28, y - 26], [x + 30, y + 16]]), 0.8);
        for (const [dx, dy] of [[-30, -4], [-8, -24], [10, -4], [-14, 4]]) ink(g, '#8D6A48', E(x + dx, y + dy, 9, 6));
      }
      if (got.includes('wings')) wing(-6, 1);
      if (got.includes('trunk') && b.nose) {
        const [x, y] = b.nose;
        piece(g, '#E09AB6', U(C(x - 4, y, x + 16, y + 14, 9, 7), C(x + 16, y + 14, x + 26, y - 2, 7, 6)), 0.5);
      }
      if (got.includes('eyes')) {
        const [x, y] = b.eye;
        for (const q of [-1, 1]) piece(g, '#7D624D', P([[x + q * 6, y - 14], [x + q * 25, y - 36], [x + q * 25, y - 10]]), 0.4);
        for (const q of [-1, 1]) { piece(g, '#FCF8F1', E(x + q * 14, y, 15, 15), 0.4); eye(g, x + q * 14, y, 5); }
      }
      g.restore();
    }
  };
};
const plus = (g, x, y) => { g.save(); g.strokeStyle = '#a08a6a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); g.restore(); };
PICS.mix = g => {
  room(g, {});
  shelf(g, 380, 520, 128);
  flat(g, '#C9993A', E(148, 128, 30, 48), 7); flat(g, '#cfe3e6', E(148, 128, 23, 41), 0); flat(g, 'rgba(255,255,255,.5)', E(141, 112, 5, 18, 0.3), 0);
  put(g, CARDS.CLOCKOWL, 220, 146, 78);
  put(g, kid('fenna', { view: 'side', pose: 'hold', wear: { hand: 'toverstaf' } }), 232, 284, FENNA);
  put(g, kid('anna', { view: 'side', pose: 'stand' }), 606, 282, ANNA, { flip: -1 });
  // the bird on its way to the elephant, under a finger
  put(g, CARDS.TORTOISE, 520, 262, 50);
  put(g, CARDS.ELEPHANT, 400, 282, 84);
  dots(g, curve([452, 92], [440, 130], [398, 196], 8));
  put(g, { ...CARDS.BOOKBIRD, f: 1 }, 456, 84, 62, { mid: true });
  g.save(); g.fillStyle = 'rgba(255,255,255,.28)'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.arc(456, 84, 23, 0, TAU); g.fill(); g.stroke(); g.restore();
  star(g, 372, 196, 8, '#FFE98A'); star(g, 424, 200, 7, '#F4A6C4'); star(g, 350, 224, 6, '#9ED9CF');
  light(g, 300, 84, 110, 'rgba(180,230,170,.2)');
  strip(g, [
    (x, y) => { put(g, CARDS.ELEPHANT, x - 78, y, 52); plus(g, x - 40, y - 28); put(g, { ...CARDS.BOOKBIRD, f: 1 }, x - 8, y - 4, 48); arrow(g, x + 28, y - 28); put(g, mixed('ELEPHANT', ['wings']), x + 76, y, 82); },
    (x, y) => { put(g, CARDS.TORTOISE, x - 78, y, 40); plus(g, x - 40, y - 28); put(g, CARDS.CLOCKOWL, x - 12, y, 58); arrow(g, x + 22, y - 28); put(g, mixed('TORTOISE', ['eyes']), x + 74, y, 74); },
    (x, y) => put(g, mixed('ELEPHANT', ['wings', 'shell', 'eyes', 'tail']), x - 48, y, 98) || put(g, mixed('TORTOISE', ['wings', 'trunk', 'eyes', 'tail']), x + 58, y, 86)
  ]);
};
export function draw(name) {
  const c = document.createElement('canvas'), h = 313 + STRIP;
  c.width = 1500; c.height = h * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  PICS[name](g);
  finish(g, 750, h);
  return c;
}
