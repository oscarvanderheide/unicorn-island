// Ten things that could blow the mist away, on one sheet: view.html?ten. Each a quick mock-up, 740 x 356 under its title.
import * as T from './stage.js';
import { PRINCESSES } from './princesses.js';
import { drawWing } from '../../../game/wing.js';
const { E, S, C, U, P, piece, ink, line, COL: K, CAST, set, card, castleDraw, curve, sky, finish, words, cypress } = T;
Object.assign(CAST, PRINCESSES);
export const TEN = { w: 1540, h: 2260 };
const PW = 740, PH = 356, WOOD = '#A97B50', WOOD2 = '#8D6A48';
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const wind = (g, pts, w = 11) => { const c = curve(pts, 14); for (let i = 0; i < c.length - 1; i++) line(g, 'rgba(255,255,255,.95)', w * Math.sin((Math.PI * (i + 1)) / (c.length + 1)) + 1, [c[i], c[i + 1]]); };
const gusts = (g, x, y, k = 1) => { for (const [dy, l, w] of [[-34, 74, 9], [0, 104, 12], [34, 80, 9]]) wind(g, [[x, y + dy * k], [x + l * 0.35, y + dy * k - 11], [x + l * 0.7, y + dy * k + 5], [x + l, y + dy * k - 7]], w); };
const mist = (g, x0, x1, y0, y1, n, seed, a = 0.5, r0 = 34, r1 = 60) => {
  const R = rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = r0 + R() * r1, q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(251,251,251,${a})`); q.addColorStop(0.55, `rgba(249,250,251,${a * 0.55})`); q.addColorStop(1, 'rgba(249,250,251,0)');
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
};
const mount = (g, x, y, w, low) => {
  const h = low - y;
  piece(g, '#B1BECB', P([[x - w, low], [x - w * 0.4, low - h * 0.52], [x, y], [x + w * 0.38, low - h * 0.55], [x + w, low]]), 1);
  piece(g, '#FCF8F1', P([[x - w * 0.16, low - h * 0.81], [x, y], [x + w * 0.16, low - h * 0.81], [x + w * 0.06, low - h * 0.74], [x - w * 0.05, low - h * 0.84]]), 0.4);
};
/** folds of card between two lines: (x0..x1) at y0 to y1, n of them */
const foldsUp = (g, x0, x1, y0, y1, n, a = '#E9849F', b = '#F6E2B8', out = 14) => { const h = (y1 - y0) / n; for (let i = n - 1; i >= 0; i--) { const y = y0 + i * h; piece(g, i % 2 ? b : a, P([[x0 + out, y], [x0, y + h / 2], [x0 + out, y + h], [x1 - out, y + h], [x1, y + h / 2], [x1 - out, y]]), 0.6); } };
const horn = (g, x, y, l, r, a = K.gold, b = K.gold2) => { piece(g, a, S([[x, y - 9], [x + l * 0.5, y - 14], [x + l * 0.85, y - r * 0.8], [x + l, y - r], [x + l, y + r], [x + l * 0.85, y + r * 0.8], [x + l * 0.5, y + 14], [x, y + 9]])); piece(g, b, E(x + l, y, r * 0.24, r * 1.02), 0.5); ink(g, '#8A6426', E(x + l + 1, y, r * 0.13, r * 0.8)); };
const on = (g, w, h, x, y, draw, o) => card(g, w, h, draw, x, y, { border: 4, ...o });

const ITEMS = [
  ['Foot blower', (g, p) => {
    on(g, 420, 190, 60, 160, q => {
      horn(q, 262, 130, 130, 52);
      foldsUp(q, 34, 276, 62, 168, 4);
      piece(q, WOOD2, P([[26, 166], [284, 166], [288, 182], [22, 182]]));
      const c = ['#F4A6C4', '#F2C65C', '#9ED9CF', '#BBA6EA', '#F2B56B', '#9ED9A0'];
      piece(q, '#F2C65C', E(155, 48, 136, 24)); c.concat(c).forEach((v, i) => { const a = (i / 12) * 6.283; piece(q, v, E(155 + Math.cos(a) * 122, 48 + Math.sin(a) * 17, 24, 8), 0.3); });
      piece(q, '#5F6F9A', E(155, 47, 108, 14), 0.3);
    });
    p('fenna', 160, 166, { pose: 'sprong' }); p('anna', 262, 212, { pose: 'up' }); p('baby', 60, 344, { k: 0.8 });
    gusts(g, 470, 290);
  }],
  ['Seesaw with two bellows', (g, p) => {
    on(g, 440, 200, 40, 146, q => {
      foldsUp(q, 24, 116, 74, 186, 4, '#8CC3C9'); foldsUp(q, 316, 408, 128, 186, 4, '#8CC3C9');
      piece(q, WOOD2, P([[196, 186], [216, 100], [230, 100], [250, 186]]));
      piece(q, K.rose, P([[10, 62], [12, 48], [430, 114], [428, 130]]));
      piece(q, K.gold, E(223, 92, 11, 11), 0.5);
    });
    p('fenna', 92, 206, { pose: 'sit' }); p('anna', 432, 262, { pose: 'sit', flip: true });
    on(g, 150, 90, 452, 264, q => horn(q, 8, 45, 110, 34));
    p('royal', 262, 344, { f: 2, k: 0.86 });
    gusts(g, 578, 306, 0.8);
  }],
  ['Swing with a sail', (g, p) => {
    on(g, 420, 330, 40, 18, q => {
      for (const [a, b] of [[40, 90], [330, 280]]) piece(q, WOOD, C(a, 316, b, 24, 7, 7));
      piece(q, WOOD, C(74, 24, 300, 24, 8, 8));
      // the sail hangs behind the seat and swings along
      piece(q, '#FCF8F1', S([[196, 40], [250, 70], [330, 150], [366, 246], [300, 262], [236, 236], [206, 150]]));
      for (const [a, b, c, d] of [[214, 60, 262, 246], [244, 72, 318, 256]]) line(q, K.rose, 15, curve([[a, b], [(a + c) / 2 + 8, (b + d) / 2 - 14], [c, d]]));
      line(q, WOOD2, 5, [[176, 26], [252, 232]]); line(q, WOOD2, 5, [[196, 26], [276, 226]]);
      piece(q, K.gold2, P([[238, 236], [290, 220], [293, 230], [241, 246]]));
    });
    p('fenna', 306, 262, { pose: 'sit', rot: -0.28 }); p('anna', 92, 344); p('royal', 176, 344, { k: 0.9 });
    gusts(g, 452, 230);
  }],
  ['Bicycle for three', (g, p) => {
    on(g, 500, 220, 26, 130, q => {
      for (const x of [76, 330]) { piece(q, '#5B5566', E(x, 164, 44, 44)); piece(q, '#EBDDBB', E(x, 164, 34, 34), 0.3); for (let i = 0; i < 4; i++) line(q, '#5B5566', 2.4, [[x + Math.cos(i * 0.785) * 34, 164 + Math.sin(i * 0.785) * 34], [x - Math.cos(i * 0.785) * 34, 164 - Math.sin(i * 0.785) * 34]]); }
      piece(q, K.rose, U(C(76, 164, 110, 104, 7, 7), C(104, 118, 350, 118, 8, 8), C(330, 164, 350, 92, 7, 7), C(130, 118, 180, 166, 6, 6), C(180, 166, 330, 164, 6, 6), C(350, 104, 424, 104, 7, 7)));
      for (const x of [112, 200, 288]) { piece(q, K.gold2, E(x, 100, 24, 7), 0.5); line(q, '#5B5566', 5, [[x + 26, 162], [x + 44, 156]]); }
      for (const a of [-1.25, 0.85, 2.95]) piece(q, K.mint, S([[430, 104], [430 + Math.cos(a - 0.3) * 60, 104 + Math.sin(a - 0.3) * 72], [430 + Math.cos(a) * 74, 104 + Math.sin(a) * 88], [430 + Math.cos(a + 0.35) * 56, 104 + Math.sin(a + 0.35) * 68]]), 0.7);
      piece(q, K.gold, E(430, 104, 13, 13), 0.6);
    });
    p('royal', 142, 254, { k: 0.82 }); p('anna', 230, 250, { pose: 'sit' }); p('fenna', 320, 250, { pose: 'sit' });
    gusts(g, 520, 236);
  }],
  ['Enormous accordion', (g, p) => {
    on(g, 330, 220, 108, 112, q => {
      const n = 9, w = 23; for (let i = n - 1; i >= 0; i--) { const x = 62 + i * w; piece(q, i % 2 ? '#F6E2B8' : '#E9849F', P([[x, 24], [x + w / 2, 10], [x + w, 24], [x + w, 196], [x + w / 2, 210], [x, 196]]), 0.6); }
      for (const [x, c] of [[12, '#9E86D6'], [268, '#9E86D6']]) { piece(q, c, S([[x, 18], [x + 50, 12], [x + 50, 208], [x, 202]])); ink(q, K.gold, U(...[0, 1, 2].map(i => E(x + 25, 54 + i * 22, 7, 7)))); for (let i = 0; i < 4; i++) piece(q, '#FCF8F1', P([[x + 9, 122 + i * 19], [x + 41, 122 + i * 19], [x + 41, 136 + i * 19], [x + 9, 136 + i * 19]]), 0.3); }
    });
    p('fenna', 74, 344, { pose: 'trek', flip: false }); p('royal', 474, 344, { f: 1, flip: true, k: 0.92 }); p('anna', 556, 344, { pose: 'trek', flip: true });
    gusts(g, 440, 164, 0.8);
  }],
  ['Organ with four pipes', (g, p) => {
    on(g, 470, 330, 40, 18, q => {
      const c = ['#D9594C', '#F2C14E', '#6FBFB3', '#9E86D6'];
      c.forEach((v, i) => { const x = 74 + i * 84, y = 40 + i * 24; piece(q, K.gold, C(x, 250, x, y + 34, 21, 21)); piece(q, K.gold, S([[x - 21, y + 46], [x - 8, y + 8], [x + 34, y - 14], [x + 66, y - 6], [x + 60, y + 44], [x + 30, y + 40], [x + 21, y + 60]])); piece(q, K.gold2, E(x + 63, y + 19, 9, 26, -0.12), 0.5); piece(q, v, P([[x - 21, 178], [x + 21, 178], [x + 21, 200], [x - 21, 200]]), 0.3); });
      piece(q, WOOD2, P([[34, 236], [380, 236], [388, 268], [26, 268]]));
      c.forEach((v, i) => piece(q, v, P([[36 + i * 88, 274], [116 + i * 88, 274], [122 + i * 90, 310], [28 + i * 90, 310]]), 0.8));
    });
    p('fenna', 122, 300, { pose: 'sprong' }); p('anna', 300, 316, { pose: 'up' }); p('royal', 392, 316, { f: 2, k: 0.86 });
    gusts(g, 468, 150);
  }],
  ["The unicorn's own wings", (g, p) => {
    // the far wing behind her, the near one in front, both high up
    on(g, 190, 170, 396, 44, q => drawWing(q, 14, 152, 116, -1, K.lilac, '#FFFDF8'));
    p('baby', 402, 318, { k: 1.95 });
    on(g, 200, 170, 214, 60, q => drawWing(q, 184, 152, 128, 1, K.lilac, '#FFFDF8'));
    // all three hold on to her, or she takes off
    line(g, '#8D6A48', 6, curve([[326, 268], [286, 290], [200, 292], [100, 290]]));
    p('fenna', 66, 346, { pose: 'trek' }); p('anna', 146, 346, { pose: 'trek' }); p('royal', 236, 346, { f: 1, k: 0.92 });
    gusts(g, 520, 236);
  }],
  ['Big drum', (g, p) => {
    on(g, 340, 200, 90, 150, q => {
      piece(q, '#D9594C', P([[22, 48], [318, 48], [300, 176], [40, 176]])); piece(q, '#D9594C', E(170, 174, 131, 20), 0);
      for (let i = 0; i < 6; i++) line(q, '#FCF8F1', 6, [[30 + i * 50, 58], [54 + i * 48, 170]]), line(q, '#FCF8F1', 6, [[54 + i * 48, 170], [80 + i * 48, 58]]);
      piece(q, K.gold, E(170, 46, 154, 28)); piece(q, '#FBF3E0', E(170, 43, 138, 21), 0.4);
    });
    p('fenna', 180, 168, { pose: 'sprong' }); p('royal', 268, 150, { f: 2, k: 0.9 }); p('anna', 350, 178, { pose: 'sprong' }); p('baby', 52, 344, { k: 0.75 });
    for (const [r, a] of [[60, 0.9], [100, 0.75], [140, 0.6]]) { const q = []; for (let i = -6; i <= 6; i++) q.push([410 + Math.cos(i * 0.13) * r, 232 + Math.sin(i * 0.13) * r * 1.1]); line(g, `rgba(255,255,255,${a})`, 9, q); }
  }],
  ["Dryer for the king's beard", (g, p) => {
    on(g, 440, 310, 60, 36, q => {
      piece(q, WOOD2, U(C(176, 176, 176, 286, 12, 12), P([[108, 280], [246, 280], [258, 300], [96, 300]])));
      piece(q, '#6FBFB3', S([[62, 104], [92, 48], [176, 34], [262, 50], [372, 72], [380, 140], [262, 166], [172, 180], [92, 164]]));
      piece(q, K.gold, S([[366, 58], [392, 54], [394, 158], [366, 152]]), 0.6); ink(q, '#5A4A3A', E(393, 106, 5, 42));
      piece(q, '#9ED9CF', E(150, 106, 46, 46), 0.4); for (let i = -2; i <= 2; i++) line(q, '#3F8A80', 5, [[122, 106 + i * 14], [178, 106 + i * 14]]);
      piece(q, K.gold, P([[214, 60], [208, 34], [224, 46], [236, 26], [248, 46], [264, 34], [258, 62]]), 0.6);
      // the knob: 1, 2, 3
      piece(q, '#FCF8F1', E(262, 118, 34, 30), 0.5); piece(q, '#D9594C', E(262, 118, 16, 15), 0.5); line(q, '#fff', 4, [[262, 118], [270, 107]]);
      words(q, '1', 240, 112, 15, { a: 'center', w: 700 }); words(q, '2', 262, 101, 15, { a: 'center', w: 700 }); words(q, '3', 285, 112, 15, { a: 'center', w: 700 });
    });
    p('royal', 356, 344, { k: 0.95, f: 2 }); p('anna', 120, 344, { pose: 'up' }); p('fenna', 440, 344, { pose: 'stand' });
    gusts(g, 466, 146);
  }],
  ['Three giant pinwheels', (g, p) => {
    for (const [x, y, r, a, b, t] of [[104, 126, 84, '#F4A6C4', '#FCF8F1', 0.2], [266, 104, 92, '#F2C65C', '#E2803E', 0.7], [428, 130, 84, '#9ED9CF', '#9E86D6', 0.45]]) {
      on(g, 220, 346, x - 110, y - 104, q => {
        piece(q, WOOD, C(110, 104, 110, 104 + (340 - y), 6, 6));
        for (let i = 0; i < 4; i++) { const u = t + i * 1.571, c = (k, w) => [110 + Math.cos(u + w) * r * k, 104 + Math.sin(u + w) * r * k]; piece(q, a, P([[110, 104], c(1.12, 0), c(1, 0.8)]), 0.6); piece(q, b, P([[110, 104], c(1, 0.8), c(0.6, 0.98)]), 0.4); }
        piece(q, K.gold, E(110, 104, 10, 10), 0.6);
      });
    }
    p('fenna', 52, 346, { pose: 'up' }); p('royal', 206, 346, { f: 2, k: 0.92 }); p('anna', 368, 346, { pose: 'up' });
    gusts(g, 526, 170);
  }]
];
function ten(g) {
  g.fillStyle = '#FBF6EA'; g.fillRect(0, 0, TEN.w, TEN.h);
  ITEMS.forEach(([t, draw], i) => {
    const x = 20 + (i % 2) * 760, y = 16 + Math.floor(i / 2) * 448;
    g.fillStyle = '#3B2F36'; g.beginPath(); g.arc(x + 30, y + 34, 27, 0, 7); g.fill();
    words(g, String(i + 1), x + 30, y + 35, 30, { a: 'center', b: 'middle', c: '#fff', w: 700 }); words(g, t, x + 70, y + 47, 36, { w: 700 });
    g.save(); g.beginPath(); g.roundRect(x, y + 72, PW, PH, 14); g.clip(); g.translate(x, y + 72);
    sky(g, PW, PH, '#9FD4DB', '#EAF3EE');
    for (const [a, b, w] of [[70, 60, 120], [250, 40, 130], [430, 66, 110], [690, 56, 120]]) mount(g, a, b, w, 230);
    card(g, 760, 900, castleDraw({ hat: true }), 606 - 380 * 0.25, 300 - 880 * 0.25, { t: [0.25, 0, 0, 0.25, 0, 0], border: 10 });
    mist(g, -20, 760, 160, 210, 46, 11 + i, 0.4);
    piece(g, '#8FBF74', P([[-20, 400], ...curve([[-20, 256], [180, 236], [440, 232], [760, 254]]), [760, 400]]), 1);
    piece(g, '#A9D68E', P([[-20, 400], ...curve([[-20, 272], [180, 252], [440, 248], [760, 270]]), [760, 400]]), 0.4);
    mist(g, 610, 800, 150, 380, 56, 31 + i, 0.55);
    draw(g, set(g, 84));
    finish(g, PW, PH, 0);
    g.restore();
  });
}
export const SKETCHES4 = { ten };
