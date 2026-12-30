// The drawings of tests/shops/look.mjs. 100 of a shop's units are one step in the world (Anna is 1.2 steps tall).
import { cutout, paperCanvas, piece, ink, line, eye, E, S, C, U, P } from '/game/cut.js';
const grain = paperCanvas(512, 7),
  PI = Math.PI;
/** kids.js as it is, with plain suits and dresses in our colours: ears, tails and the rest are drawn round it here */
const SUITS = {
  sheep: ['#F4ECDC', '#E2D6C1', '#FCF8F1'], bee: ['#F0BE45', '#CF9C35', '#F0BE45'], shark: ['#7FA3B8', '#5F8399', '#F4ECDC'],
  fox: ['#E2803E', '#BF6429', '#FCF0DC'], hog: ['#C79A66', '#8D6A48', '#F4E0C0'], clown: ['#FCF8F1', '#E2D6C1', '#FCF8F1']
};
const GOWNS = {
  farm: ['#6C93BE', '#4E759F'], swim: ['#F4ECDC', '#D8574F'], jelly: ['#F4A6C4', '#E58BB0'], cake: ['#F8DDE4', '#F4A6C4'],
  corn: ['#FCF8F1', '#D8574F'], leaf: ['#D98A3A', '#B96A2C']
};
let kids;
async function dolls() {
  if (kids) return kids;
  let src = await (await fetch('/game/kids.js')).text();
  const swap = (a, b) => {
    if (!src.includes(a)) throw new Error('not in kids.js: ' + a);
    src = src.replace(a, b);
  };
  swap('const ONESIE = {', 'const ONESIE = {' + Object.entries(SUITS).map(([k, [c, c2, b]]) => `x${k}:{kind:'bare',c:'${c}',c2:'${c2}',belly:'${b}',btn:'${b}'},`).join(''));
  swap('function hoodTop(g, on, x, y, r, tilt = 0) {', "function hoodTop(g, on, x, y, r, tilt = 0) {\n if (on.kind === 'bare') return;");
  swap('function tail(g, x, y, d, on) {', "function tail(g, x, y, d, on) {\n if (on.kind === 'bare') return;");
  swap("  jurkgeel: ['#F7D04A', '#DDA92A'],", "  jurkgeel: ['#F7D04A', '#DDA92A']," + Object.entries(GOWNS).map(([k, [a, b]]) => `x${k}:['${a}','${b}'],`).join(''));
  src = src.replace(/from '\.\//g, `from '${location.origin}/game/`);
  return (kids = await import(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))));
}
const clip = (g, sh, fn) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  sh(g);
  g.clip();
  fn();
  g.restore();
};
const box = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
/** a dress as kids.js cuts it */
const gown = k => { const w = 29 + (k.hem - k.neck) * 0.07; return S([[84, k.neck - 4], [116, k.neck - 4], [119, k.neck + 10], [100 + w, k.hem - 2], [98 + w, k.hem + 4], [100, k.hem + 8], [102 - w, k.hem + 4], [100 - w, k.hem - 2], [81, k.neck + 10]]); };
/** three little things on a rail: what every shop shows in its doorway */
const rail = (g, x, y, k = 1, cols = ['#F4A6C4', '#FCF8F1', '#9ED9CF']) => {
  line(g, '#7A5A3E', 4 * k, [[x - 60 * k, y], [x + 60 * k, y]]);
  cols.forEach((c, i) => ink(g, c, P([[x - 30 * k + i * 24 * k, y + 2], [x - 18 * k + i * 24 * k, y + 2], [x - 12 * k + i * 24 * k, y + 44 * k], [x - 36 * k + i * 24 * k, y + 44 * k]])));
};
const both = f => [-1, 1].forEach(f);

/* ---------------- the clothes: behind her, what she wears, before her. k: her measures (KID) ---------------- */
const body = (k, w = 26) => S([[84, k.neck - 4], [116, k.neck - 4], [119, k.neck + 10], [100 + w + 2, k.hem - 8], [100 + w - 2, k.hem + 8], [100, k.hem + 12], [102 - w, k.hem + 8], [98 - w, k.hem - 8], [81, k.neck + 10]]);
const OUTFITS = {
  sheep: {
    dress: 'xsheep',
    back(g, k) {
      const y = k.headY;
      for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; piece(g, '#F4ECDC', E(100 + Math.cos(a) * 47, y - 6 + Math.sin(a) * 46, 15, 15), 0.6); }
      both(s => { piece(g, '#4B3D3D', E(100 + s * 62, y - 8, 17, 8.5, s * 0.45), 0.6); ink(g, '#D9A3A0', E(100 + s * 63, y - 7, 10, 4, s * 0.45)); });
    },
    front(g, k) {
      const y = k.headY;
      for (const [x, d] of [[-24, -36], [0, -44], [24, -36]]) piece(g, '#FCF8F1', E(100 + x, y + d, 16, 13), 0.6);
      clip(g, body(k), () => { for (let r = 0; r < 6; r++) for (let i = -2; i < 3; i++) line(g, '#E2D6C1', 2.4, [-4, -2, 0, 2, 4].map(q => [100 + i * 15 + (r % 2) * 7 + q, k.neck + 10 + r * 15 + (4 - Math.abs(q)) * 1.2])); });
    }
  },
  bee: {
    dress: 'xbee',
    back(g, k) {
      both(s => { piece(g, '#DCEBEA', E(100 + s * 42, k.neck + 16, 31, 17, -s * 0.5), 0.7); piece(g, '#EEF5F2', E(100 + s * 37, k.neck + 38, 22, 12, s * 0.25), 0.6); });
      both(s => { piece(g, '#4B3D3D', C(100 + s * 15, k.headY - 40, 100 + s * 26, k.headY - 66, 2.6), 0.5); piece(g, '#4B3D3D', E(100 + s * 27, k.headY - 69, 7.5, 7.5), 0.6); });
    },
    front(g, k) { clip(g, body(k), () => { for (let y = k.neck + 14; y < k.hem + 12; y += 25) ink(g, '#4B3D3D', box(60, y, 140, y + 12)); }); }
  },
  farm: {
    dress: 'xfarm',
    front(g, k) {
      const y = k.headY, n = k.neck;
      piece(g, '#D8574F', box(86, n - 3, 114, n + 14), 0.2);
      for (let i = 0; i < 3; i++) ink(g, '#F4ECDC', box(86, n + i * 6, 114, n + 2 + i * 6));
      piece(g, '#6C93BE', box(85, n + 13, 115, n + 36), 0.5);
      both(s => { piece(g, '#4E759F', C(100 + s * 14, n - 2, 100 + s * 11, n + 17, 3.2), 0.4); piece(g, '#E6B748', E(100 + s * 11, n + 18, 3.6, 3.6), 0.3); });
      piece(g, '#4E759F', box(91, n + 22, 109, n + 34), 0.3);
      piece(g, '#E6B748', box(79, k.hem - 24, 95, k.hem - 9), 0.4);
      piece(g, '#CF9C35', E(100, y - 24, 64, 11), 0.9);
      piece(g, '#E6B748', S([[64, y - 24], [68, y - 58], [84, y - 70], [116, y - 70], [132, y - 58], [136, y - 24], [100, y - 19]]), 0.8);
      piece(g, '#D8574F', S([[63, y - 38], [100, y - 33], [137, y - 38], [138, y - 25], [100, y - 19], [62, y - 25]]), 0.4);
      piece(g, '#FCF8F1', U(...[0, 1, 2, 3, 4].map(i => E(124 + Math.cos(i * 1.257) * 6, y - 38 + Math.sin(i * 1.257) * 6, 5, 5))), 0.5);
      ink(g, '#E6B748', E(124, y - 38, 3.6, 3.6));
    }
  }
  ,
  shark: {
    dress: 'xshark',
    back(g, k) {
      const y = k.headY;
      piece(g, '#5F8399', S([[86, y - 34], [92, y - 84], [122, y - 88], [116, y - 60], [122, y - 34]]), 0.7);
      both(s => piece(g, '#5F8399', S([[100 + s * 12, k.neck + 14], [100 + s * 66, k.neck + 44], [100 + s * 62, k.neck + 62], [100 + s * 20, k.neck + 46]]), 0.6));
      piece(g, '#5F8399', S([[104, k.hem - 14], [140, k.hem + 6], [160, k.hem - 30], [172, k.hem - 24], [160, k.hem + 8], [172, k.hem + 34], [156, k.hem + 34], [134, k.hem + 20], [100, k.hem + 10]]), 0.6);
    },
    front(g, k) {
      const y = k.headY;
      piece(g, '#7FA3B8', S([[56, y - 16], [60, y - 46], [100, y - 66], [140, y - 46], [144, y - 16], [122, y - 24], [100, y - 27], [78, y - 24]]), 0.8);
      both(s => { ink(g, '#33262E', E(100 + s * 28, y - 40, 4.5, 5.5)); ink(g, '#fff', E(101.5 + s * 28, y - 42, 1.6, 1.6)); });
      for (let i = 0; i < 5; i++) piece(g, '#FCF8F1', E(72 + i * 14, y - 23 - Math.sin((i + 0.5) / 5 * PI) * 4, 7, 6), 0.3);
      piece(g, '#F4ECDC', E(100, (k.neck + k.hem) / 2 + 8, 16, (k.hem - k.neck) * 0.38), 0.4);
    }
  },
  swim: {
    dress: 'xswim',
    front(g, k) {
      const sh = gown(k), y = k.headY, r = k.hem - 26;
      clip(g, sh, () => { for (let q = k.neck; q < k.hem + 10; q += 17) ink(g, '#4E759F', box(50, q, 150, q + 8)); });
      piece(g, '#D8574F', S([[56, y - 14], [58, y - 50], [100, y - 64], [142, y - 50], [144, y - 14], [100, y - 27]]), 0.8);
      for (const [x, d, c] of [[-28, -30, '#FCF8F1'], [2, -44, '#F7D04A'], [30, -31, '#FCF8F1']]) { piece(g, c, U(...[0, 1, 2, 3, 4].map(i => E(100 + x + Math.cos(i * 1.257) * 7, y + d + Math.sin(i * 1.257) * 7, 6, 6))), 0.5); ink(g, c === '#F7D04A' ? '#E2803E' : '#E6B748', E(100 + x, y + d, 4, 4)); }
      piece(g, '#E6B748', U(E(100, r, 54, 17)), 0.9);
      ink(g, '#F7D98A', E(96, r - 5, 42, 5));
      piece(g, '#E6B748', C(146, r - 4, 146, r - 28, 9, 13), 0.7); piece(g, '#E2803E', E(163, r - 27, 9, 5), 0.5); eye(g, 149, r - 32, 3.4);
    }
  },
  jelly: {
    dress: 'xjelly',
    back(g, k) {
      const y = k.headY;
      [-58, -46, 46, 58].forEach((x, i) => { const len = [92, 124, 118, 86][i]; for (let q = 0; q < 6; q++) piece(g, i % 2 ? '#BBA6EA' : '#F4A6C4', C(100 + x + Math.sin(q * 1.6) * 5, y - 22 + (q * len) / 6, 100 + x + Math.sin((q + 1) * 1.6) * 5, y - 22 + ((q + 1) * len) / 6, 5.5), 0.3); });
    },
    front(g, k) {
      const y = k.headY;
      const dome = S([[34, y - 18], [36, y - 66], [100, y - 104], [164, y - 66], [166, y - 18], [132, y - 28], [100, y - 24], [68, y - 28]]);
      piece(g, '#F4A6C4', dome, 1);
      for (const [x, d, r] of [[-34, -50, 9], [4, -66, 11], [36, -48, 8]]) ink(g, '#F8DDE4', E(100 + x, y + d, r, r));
      for (let i = 0; i < 9; i++) piece(g, i % 2 ? '#F8DDE4' : '#BBA6EA', E(44 + i * 14, y - 22, 9, 8), 0.4);
      for (let i = 0; i < 5; i++) piece(g, i % 2 ? '#BBA6EA' : '#F8DDE4', E(72 + i * 14, k.hem + 3, 9, 9), 0.4);
    }
  },
  clown: {
    dress: 'xclown',
    back(g, k) { both(s => piece(g, '#D8574F', U(E(100 + s * 47, k.headY - 6, 15, 15), E(100 + s * 52, k.headY + 12, 13, 13), E(100 + s * 40, k.headY - 24, 13, 13)), 0.6)); },
    front(g, k) {
      const y = k.headY, n = k.neck;
      for (const [x, c] of [[-24, '#F4A6C4'], [0, '#E6B748'], [24, '#9ED9CF']]) clip(g, body(k), () => ink(g, c, box(100 + x - 6, n, 100 + x + 6, k.hem + 20)));
      for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = 0.12 * PI + (i / 8) * 0.76 * PI; piece(g, (i + r) % 2 ? '#9ED9CF' : '#FCF8F1', E(100 + Math.cos(a) * (40 - r * 8), n - 6 + Math.sin(a) * (20 - r * 7), 12, 9, a - PI / 2), 0.5); }
      for (let i = 0; i < 2; i++) piece(g, '#D8574F', E(100, n + 34 + i * 26, 8, 8), 0.6);
      piece(g, '#BBA6EA', P([[66, y - 28], [106, y - 112], [136, y - 26], [100, y - 20]]), 0.9);
      ink(g, '#F7D04A', U(E(96, y - 44, 6, 6), E(114, y - 58, 6, 6), E(103, y - 78, 5, 5)));
      piece(g, '#D8574F', E(107, y - 112, 11, 11), 0.6);
      ink(g, '#D8574F', E(100, y + 11, 6, 6));
    }
  },
  cake: {
    dress: 'xcake',
    front(g, k) {
      const y = k.headY, m = (k.neck + k.hem) / 2 + 6;
      piece(g, '#C79A66', box(58, m, 142, k.hem + 4), 0.8); piece(g, '#C79A66', box(74, k.neck + 6, 126, m), 0.6);
      const ice = (x0, x1, top, h, c) => piece(g, c, U(box(x0, top, x1, top + h), ...[...Array(Math.round((x1 - x0) / 14))].map((_, i) => C(x0 + 7 + i * 14, top + h, x0 + 7 + i * 14, top + h + (i % 2 ? 10 : 3), 6.8))), 0.5);
      ice(56, 144, m - 4, 10, '#F4A6C4'); ice(72, 128, k.neck + 2, 8, '#FCF8F1');
      for (let i = 0; i < 6; i++) piece(g, i % 2 ? '#9ED9CF' : '#F7D04A', E(65 + i * 14, k.hem, 6.5, 6.5), 0.4);
      piece(g, '#C79A66', S([[62, y - 24], [66, y - 58], [134, y - 58], [138, y - 24], [100, y - 18]]), 0.8);
      ice(62, 138, y - 64, 12, '#F4A6C4');
      [-22, 0, 22].forEach((x, i) => { piece(g, ['#9ED9CF', '#FCF8F1', '#BBA6EA'][i], C(100 + x, y - 66, 100 + x, y - 90, 4.5), 0.5); piece(g, '#F2994B', S([[94 + x, y - 96], [100 + x, y - 114], [106 + x, y - 96], [100 + x, y - 91]]), 0.4); });
    }
  },
  corn: {
    dress: 'xcorn',
    front(g, k) {
      const y = k.headY, sh = P([[72, k.neck + 6], [128, k.neck + 6], [142, k.hem + 8], [58, k.hem + 8]].map(([a, b]) => [a, b]));
      piece(g, '#FCF8F1', sh, 0.8);
      clip(g, sh, () => { for (let i = 0; i < 4; i++) ink(g, '#D8574F', P([[72 + i * 16, k.neck], [80 + i * 16, k.neck], [70 + i * 24, k.hem + 10], [58 + i * 24, k.hem + 10]])); });
      piece(g, '#E6B748', E(100, (k.neck + k.hem) / 2 + 10, 14, 14), 0.5); ink(g, '#FCF8F1', E(100, (k.neck + k.hem) / 2 + 10, 8, 8));
      const pop = (x, q, r) => { piece(g, '#FCF8F1', U(E(x - r * 0.5, q, r * 0.7, r * 0.7), E(x + r * 0.5, q, r * 0.7, r * 0.7), E(x, q - r * 0.5, r * 0.7, r * 0.7)), 0.5); ink(g, '#F2C65C', E(x, q, r * 0.32, r * 0.32)); };
      for (let i = 0; i < 5; i++) pop(74 + i * 13, k.neck + 3, 9);
      const rim = P([[60, y - 60], [140, y - 60], [134, y - 22], [100, y - 17], [66, y - 22]]);
      for (const [x, d] of [[-30, -68], [-10, -74], [12, -74], [32, -68], [-18, -88], [4, -92], [22, -86]]) pop(100 + x, y + d, 13);
      piece(g, '#FCF8F1', rim, 0.8); clip(g, rim, () => { for (let i = 0; i < 4; i++) ink(g, '#D8574F', box(62 + i * 21, y - 62, 72 + i * 21, y)); });
    }
  },
  fox: {
    dress: 'xfox',
    back(g, k) {
      const y = k.headY;
      const tail = S([[108, k.hem - 6], [138, k.hem + 6], [168, k.hem - 22], [172, k.hem - 72], [152, k.hem - 98], [142, k.hem - 62], [134, k.hem - 34], [112, k.hem - 30]]);
      piece(g, '#E2803E', tail, 0.7); clip(g, tail, () => ink(g, '#FCF0DC', E(158, k.hem - 92, 24, 24)));
      both(s => { piece(g, '#E2803E', S([[100 + s * 10, y - 38], [100 + s * 40, y - 92], [100 + s * 56, y - 18]]), 0.7); ink(g, '#4B3D3D', S([[100 + s * 26, y - 44], [100 + s * 39, y - 78], [100 + s * 48, y - 32]])); });
    },
    front(g, k) {
      const y = k.headY;
      both(s => piece(g, '#FCF0DC', S([[100 + s * 53, y - 6], [100 + s * 62, y + 26], [100 + s * 28, y + 42], [100 + s * 36, y + 26]]), 0.5));
      both(s => ink(g, '#33262E', E(100 + s * 17, y - 42, 3.6, 4.4))); piece(g, '#4B3D3D', E(100, y - 33, 7, 5.5), 0.5);
      piece(g, '#FCF0DC', S([[84, k.neck + 6], [116, k.neck + 6], [118, k.neck + 28], [106, k.neck + 36], [100, k.neck + 50], [94, k.neck + 36], [82, k.neck + 28]]), 0.4);
    }
  },
  hog: {
    dress: 'xhog',
    back(g, k) {
      const y = k.headY, sp = (cx, cy, r, n, a0, a1, c) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / (n - 1), b = 0.13; piece(g, c, P([[cx + Math.cos(a - b) * r * 0.8, cy + Math.sin(a - b) * r * 0.8], [cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2], [cx + Math.cos(a + b) * r * 0.8, cy + Math.sin(a + b) * r * 0.8]]), 0.3); } };
      const by = (k.neck + k.hem) / 2 + 4;
      sp(100, by, 52, 17, -0.7, PI + 0.7, '#7A5A3E'); piece(g, '#7A5A3E', E(100, by, 44, (k.hem - k.neck) * 0.55), 0.4);
      sp(100, y - 4, 62, 21, PI - 0.5, 2 * PI + 0.5, '#7A5A3E'); sp(100, y - 4, 54, 19, PI - 0.4, 2 * PI + 0.4, '#8D6A48');
    },
    front(g, k) {
      const y = k.headY;
      both(s => { piece(g, '#C79A66', E(100 + s * 34, y - 34, 11, 11), 0.6); ink(g, '#E8B9A0', E(100 + s * 34, y - 33, 6, 6)); });
      piece(g, '#4B3D3D', E(100, y - 36, 7, 6), 0.5);
      piece(g, '#F4E0C0', E(100, (k.neck + k.hem) / 2 + 8, 17, (k.hem - k.neck) * 0.38), 0.4);
      piece(g, '#D8574F', E(134, y - 62, 10, 9.5), 0.6); piece(g, '#6f9057', E(141, y - 72, 7, 3.5, -0.5), 0.4);
    }
  },
  leaf: {
    dress: 'xleaf',
    front(g, k) {
      const y = k.headY, leaf = (x, q, l, a, c) => { const m = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, q + Math.sin(a) * u + Math.cos(a) * v]; piece(g, c, S([m(-4, 0), m(l * 0.3, -l * 0.34), m(l * 0.75, -l * 0.24), m(l * 1.12, 0), m(l * 0.75, l * 0.24), m(l * 0.3, l * 0.34)]), 0.5); line(g, 'rgba(90,50,30,.35)', 1.6, [m(2, 0), m(l * 0.86, 0)]); };
      const cs = ['#D8574F', '#E2803E', '#E6B748', '#B96A2C'];
      for (let r = 2; r >= 0; r--) { const q = k.neck + 12 + r * (k.hem - k.neck) * 0.27, n = 3 + r; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - 0.5 : 0; leaf(100 + u * (26 + r * 17), q, 31, PI / 2 - u * 0.5, cs[(i * 3 + r) % 4]); } }
      both(s => leaf(100 + s * 2, k.neck + 2, 28, s > 0 ? 0.35 : PI - 0.35, '#7E9A52'));
      const cap = S([[48, y - 16], [52, y - 56], [100, y - 74], [148, y - 56], [152, y - 16], [100, y - 24]]);
      piece(g, '#7A5A3E', C(100, y - 60, 107, y - 88, 5.5, 4.5), 0.6); piece(g, '#8D6A48', cap, 0.9);
      clip(g, cap, () => { for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) line(g, '#6B4C33', 2, [[46 + i * 14 + (r % 2) * 7, y - 70 + r * 11], [53 + i * 14 + (r % 2) * 7, y - 63 + r * 11], [60 + i * 14 + (r % 2) * 7, y - 70 + r * 11]]); });
    }
  }
};
const KEEPERS = {
  // the hermit crab: every time she looks it has another house on (now a teacup)
  beach: {
    w: 270, h: 230,
    draw(g) {
      piece(g, '#F4ECDC', S([[76, 50], [220, 50], [212, 150], [176, 186], [118, 186], [84, 150]]), 0.8);
      piece(g, '#F4ECDC', (q => { q.moveTo(252, 104); q.ellipse(222, 104, 32, 34, 0, 0, PI * 2); q.moveTo(238, 104); q.ellipse(222, 104, 17, 19, 0, 0, PI * 2, true); }), 0.6);
      clip(g, S([[76, 50], [220, 50], [212, 150], [176, 186], [118, 186], [84, 150]]), () => ink(g, '#5F86A8', box(60, 66, 240, 76))); for (const [x, y] of [[112, 112], [150, 126], [188, 110]]) { ink(g, '#D8574F', U(...[0, 1, 2, 3, 4].map(i => E(x + Math.cos(i * 1.257) * 8, y + Math.sin(i * 1.257) * 8, 6, 6)))); ink(g, '#E6B748', E(x, y, 5, 5)); }
      for (let i = 0; i < 3; i++) piece(g, '#CF6A33', C(74 + i * 26, 184, 58 + i * 30, 212, 8, 5), 0.5);
      piece(g, '#E2803E', E(74, 158, 48, 34), 0.8);
      both(s => { piece(g, '#E2803E', C(70 + s * 14, 134, 70 + s * 18, 104, 5), 0.5); piece(g, '#FCF8F1', E(70 + s * 18, 98, 13, 13), 0.5); ink(g, '#33262E', E(66 + s * 18, 99, 5, 6)); });
      line(g, '#4B3D3D', 3, [[54, 164], [62, 170], [72, 170], [80, 164]]);
      ink(g, 'rgba(240,120,150,.4)', E(98, 164, 9, 6));
      piece(g, '#E2803E', U(E(26, 130, 19, 15, -0.7), C(34, 146, 50, 168, 8)), 0.7); ink(g, '#CF6A33', P([[10, 116], [34, 124], [12, 128]]));
    }
  },
  // the ostrich: three bow ties, for there is so much neck
  fair: {
    w: 260, h: 420,
    draw(g) {
      both(s => piece(g, '#E8A48F', U(C(128 + s * 18, 300, 128 + s * 20, 392, 7), C(120 + s * 20, 396, 150 + s * 20, 396, 8)), 0.5));
      for (const [x, y, r, c] of [[56, 236, 30, '#FCF8F1'], [44, 262, 26, '#F4ECDC'], [70, 270, 30, '#FCF8F1']]) piece(g, c, E(x, y, r, r * 0.8), 0.5);
      piece(g, '#5E4A6E', S([[70, 220], [130, 204], [184, 230], [180, 296], [128, 322], [78, 300]]), 0.8);
      piece(g, '#FCF8F1', U(E(96, 292, 22, 18), E(126, 304, 22, 18), E(154, 294, 20, 17)), 0.5);
      piece(g, '#E8A48F', U(C(162, 248, 166, 96, 14, 11)), 0.7);
      [[164, 208, '#E6B748'], [165, 170, '#9ED9CF'], [166, 132, '#D8574F']].forEach(([x, y, c]) => { both(s => piece(g, c, S([[x, y], [x + s * 27, y - 14], [x + s * 30, y], [x + s * 27, y + 14]]), 0.6)); piece(g, c, E(x, y, 7, 7), 0.6); });
      piece(g, '#E8A48F', E(168, 80, 30, 26), 0.8); piece(g, '#E2803E', S([[186, 76], [232, 80], [234, 92], [186, 98]]), 0.6); line(g, '#B9632E', 2, [[194, 88], [226, 87]]);
      ink(g, '#33262E', E(176, 74, 5.5, 7)); ink(g, '#fff', E(178, 71, 2, 2)); ink(g, 'rgba(240,120,150,.45)', E(164, 92, 9, 6));
      piece(g, '#5E4A6E', E(160, 56, 42, 8), 0.8); piece(g, '#5E4A6E', S([[134, 56], [132, 16], [188, 16], [186, 56]]), 0.7); ink(g, '#D8574F', box(138, 42, 184, 51));
    }
  },
  // the inchworm: its own back is the measuring tape
  forest: {
    w: 300, h: 260,
    draw(g) {
      const pts = [[40, 224], [72, 218], [88, 170], [120, 132], [156, 150], [170, 196], [196, 222], [226, 200], [230, 150], [222, 104]];
      const seg = pts.slice(1).map((p, i) => C(...pts[i], ...p, 20)); piece(g, '#F2C65C', U(...seg), 0.8);
      for (let i = 0; i < 9; i++) for (const u of [0.25, 0.75]) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.hypot(bx - ax, by - ay), x = ax + (bx - ax) * u, y = ay + (by - ay) * u, nx = (by - ay) / n, ny = -(bx - ax) / n, l = u < 0.5 ? 14 : 7; line(g, '#7A5A3E', 3, [[x + nx * 18, y + ny * 18], [x + nx * (18 - l), y + ny * (18 - l)]]); }
      for (const x of [44, 62, 190, 206]) piece(g, '#D8574F', E(x, 242, 11, 7), 0.4);
      piece(g, '#F2C65C', E(224, 82, 38, 36), 0.9);
      both(s => { piece(g, '#7A5A3E', C(224 + s * 14, 50, 224 + s * 22, 26, 2.6), 0.4); piece(g, '#D8574F', E(224 + s * 23, 23, 7, 7), 0.5); });
      both(s => { ink(g, '#FCF8F1', E(228 + s * 15, 80, 12, 12)); eye(g, 229 + s * 15, 81, 5); }); line(g, '#7A5A3E', 3, [[224, 80], [232, 80]]);
      line(g, '#4B3D3D', 3, [[218, 100], [226, 105], [234, 100]]); ink(g, 'rgba(240,120,150,.5)', U(E(198, 95, 8, 5), E(254, 95, 7, 5)));
      piece(g, '#F4A6C4', E(262, 156, 18, 15), 0.7); both(s => piece(g, '#F2C65C', C(232, 140 + s * 8, 252, 150 + s * 8, 5), 0.4)); [[256, 138], [266, 134], [274, 142]].forEach(([x, y]) => { line(g, '#8a8f96', 2, [[262, 154], [x, y]]); piece(g, '#5F86A8', E(x, y, 4, 4), 0.3); });
    }
  },
  // the ewe who knits from her own coat
  meadow: {
    w: 260, h: 290,
    draw(g) {
      both(s => piece(g, '#4B3D3D', C(112 + s * 22, 230, 112 + s * 22, 266, 10), 0.5));
      for (const [x, y, r] of [[70, 200, 34], [156, 200, 34], [82, 158, 32], [144, 158, 32], [112, 218, 40], [112, 180, 44]]) piece(g, '#F4ECDC', E(x, y, r, r), 0.5);
      both(s => piece(g, '#4B3D3D', E(112 + s * 50, 88, 21, 10, s * 0.4), 0.6));
      piece(g, '#5C4B49', S([[78, 70], [112, 52], [146, 70], [150, 112], [112, 142], [74, 112]]), 0.8);
      for (const [x, y] of [[88, 58], [112, 46], [136, 58]]) piece(g, '#FCF8F1', E(x, y, 20, 17), 0.6);
      both(s => { ink(g, '#F4ECDC', E(112 + s * 17, 90, 13, 13)); ink(g, '#33262E', E(112 + s * 16, 91, 4.4, 5.4)); ink(g, '#fff', E(114 + s * 16, 89, 1.6, 1.6)); });
      line(g, '#E6B748', 3, [[108, 90], [116, 90]]);
      ink(g, '#D9A3A0', E(112, 116, 9, 6));
      piece(g, '#D8574F', S([[92, 196], [134, 196], [140, 262], [120, 274], [96, 270]]), 0.7);
      for (let i = 0; i < 4; i++) ink(g, '#F4ECDC', box(96, 208 + i * 15, 134, 214 + i * 15));
      piece(g, '#C79A66', C(64, 168, 128, 204, 3.6), 0.6); piece(g, '#C79A66', C(162, 164, 100, 204, 3.6), 0.6);
      both(s => { piece(g, '#C79A66', E(112 + s * 50, 165, 7, 7), 0.4); piece(g, '#4B3D3D', E(112 + s * 33, 184, 11, 10), 0.6); });
    }
  }
};
const SHOPS = {
  // a changing cabin at the end of the bar, under a piece of the same awning
  beach: {
    set: 'strand', w: 300, h: 330, size: 3.0, at: [67.65, 26.85], girl: [66.2, 30.4], keeper: [68.35, 28.0], keeperSize: 0.72, clothes: ['shark', 'swim', 'jelly'],
    draw(g) {
      const wall = box(48, 96, 252, 306);
      piece(g, '#F4ECDC', wall);
      clip(g, wall, () => { for (let i = 0; i < 4; i++) ink(g, '#4BA79C', box(48 + i * 58, 90, 77 + i * 58, 310)); });
      piece(g, '#986345', box(40, 296, 260, 316), 0.7);
      const door = box(114, 154, 194, 304);
      piece(g, '#986345', box(104, 144, 204, 304), 0.8); piece(g, '#6E4A3C', door, 0.3);
      clip(g, door, () => { ink(g, '#F2C879', E(154, 280, 60, 100)); rail(g, 154, 182, 1.05, ['#D8574F', '#FCF8F1', '#7FA3B8']); });
      // half a door, as a beach cabin has, standing open
      piece(g, '#F8C64E', P([[194, 206], [236, 214], [236, 312], [194, 300]]), 0.9); for (const y of [232, 256, 280]) line(g, '#D9A22F', 3, [[198, y], [232, y + 6]]);
      // a life ring over the door is its round sign
      const roof = P([[28, 104], [150, 14], [272, 104]]);
      piece(g, '#E76D57', roof, 0.9);
      clip(g, roof, () => { for (let i = 0; i < 4; i++) ink(g, '#FFF0CC', P([[150, 14], [60 + i * 62 - 14, 110], [60 + i * 62 + 18, 110]])); });
      for (let i = 0; i < 8; i++) piece(g, i % 2 ? '#FFF0CC' : '#E76D57', E(43 + i * 30.6, 106, 16, 13), 0.5);
      piece(g, '#FCF8F1', E(150, 70, 25, 25), 0.8); ink(g, '#D8574F', U(...[0, 1, 2, 3].map(i => E(150 + Math.cos(i * PI / 2) * 19, 70 + Math.sin(i * PI / 2) * 19, 7, 7)))); ink(g, '#5F86A8', E(150, 70, 12, 12));
      // a board leaning at the side
      piece(g, '#F4A6C4', E(270, 226, 19, 84, 0.07), 0.9); line(g, '#FCF8F1', 4, [[275, 150], [265, 300]]);
    }
  },
  // a tent of great fallen leaves, stitched together over a bent branch
  forest: {
    set: 'bos', w: 400, h: 380, size: 2.45, at: [-20.85, -52.2], girl: [-18.2, -50.6], keeper: [-19.9, -50.5], keeperSize: 0.75, clothes: ['fox', 'hog', 'leaf'],
    hide(p) { for (const q of p.dbg.sets()) for (const t of q.trees) if (q.name === 'bos' && Math.hypot(t.x + q.ox + 20.65, t.z + q.oz + 51.9) < 1.6) t.g.visible = false; },
    draw(g) {
      piece(g, '#6B4C33', U(C(50, 364, 168, 60, 9, 7), C(350, 364, 226, 52, 9, 7), C(196, 100, 206, 22, 7, 5)), 0.8);
      const leaf = (x, y, l, w, a, c, c2) => {
        const m = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
        piece(g, c, S([m(-l * 0.04, 0), m(l * 0.16, -w), m(l * 0.38, -w * 0.82), m(l * 0.52, -w * 1.08), m(l * 0.74, -w * 0.62), m(l * 1.06, 0), m(l * 0.74, w * 0.62), m(l * 0.52, w * 1.08), m(l * 0.38, w * 0.82), m(l * 0.16, w)]), 0.9);
        line(g, c2, 4, [m(4, 0), m(l * 0.92, 0)]); for (const u of [0.28, 0.48, 0.66]) both(s => line(g, c2, 2.6, [m(l * u, 0), m(l * (u + 0.12), s * w * 0.62)]));
      };
      leaf(196, 60, 340, 74, 1.12, '#B96A2C', '#8E4E20'); leaf(204, 60, 340, 74, PI - 1.12, '#B96A2C', '#8E4E20');
      leaf(198, 50, 330, 72, 1.36, '#E2803E', '#B9632E'); 
      // the way in, and what hangs in it
      const door = S([[142, 372], [150, 250], [198, 158], [246, 250], [256, 372], [200, 372]]);
      piece(g, '#5A3D33', door, 0.4); clip(g, door, () => { ink(g, '#F2C879', E(198, 336, 66, 116)); rail(g, 198, 244, 1.1, ['#E2803E', '#7E9A52', '#D8574F']); });
      leaf(188, 52, 340, 62, PI - 1.24, '#D8574F', '#A93F3A'); leaf(212, 52, 336, 60, 1.2, '#E6B748', '#B98A2C');
      // stitches of thick white thread
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = 199 + s * (30 + i * 11.5), y = 146 + i * 29; line(g, '#FCF8F1', 4, [[x - 8, y - s * 3], [x + 8, y + s * 3]]); }
      // acorn cap on top, a row of them to hang hats on
      piece(g, '#8D6A48', S([[168, 58], [174, 30], [200, 20], [228, 30], [234, 58], [200, 66]]), 0.9); piece(g, '#6B4C33', C(202, 26, 206, 6, 5), 0.5);
    }
  },
  // the house by the town hall, dressed up itself: a party hat for a roof, a ruff, a bow, a frilled skirt for an awning
  fair: {
    set: 'regenboog', girl: [153.4, 68.6], crop: [240, 0, 1260], clothes: ['clown', 'cake', 'corn'], house: [156.55, 61.43, -0.55, -0.025], keeper: [154.75, 62.7], keeperSize: 1.75
  },
  // a woolly hat of the giant's, stood on the grass: the door is a slit in its cuff, held open with a knitting needle
  meadow: {
    set: 'wei', w: 470, h: 470, size: 2.95, at: [100.3, 5.6], girl: [103.1, 8.7], keeper: [102.15, 6.7], keeperSize: 1.15, clothes: ['sheep', 'bee', 'farm'],
    draw(g) {
      const top = S([[66, 330], [70, 200], [120, 96], [215, 70], [310, 96], [360, 200], [364, 330], [215, 350]]);
      piece(g, '#5F86A8', top);
      clip(g, top, () => {
        for (const [y, c, n] of [[250, '#F4ECDC', 13], [150, '#F4ECDC', 13]]) for (let i = 0; i < n; i++) ink(g, c, P([[60 + i * 26, y + 20], [73 + i * 26, y - 4], [86 + i * 26, y + 20], [73 + i * 26, y + 12]]));
        ink(g, '#E6B748', box(40, 206, 400, 220));
        for (let r = 0; r < 12; r++) for (let i = 0; i < 26; i++) line(g, 'rgba(40,60,90,.16)', 1.6, [[62 + i * 13, 88 + r * 21], [67 + i * 13, 96 + r * 21], [72 + i * 13, 88 + r * 21]]);
      });
      for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; piece(g, i % 2 ? '#F4ECDC' : '#FCF8F1', E(215 + Math.cos(a) * 26, 52 + Math.sin(a) * 23, 19, 18), 0.4); }
      piece(g, '#FCF8F1', E(215, 52, 27, 25), 0.4);
      // the ribbed cuff
      const cuff = S([[44, 300], [215, 284], [386, 300], [398, 372], [388, 448], [215, 456], [42, 448], [32, 372]]);
      piece(g, '#E6B748', cuff);
      clip(g, cuff, () => { for (let i = 0; i < 25; i++) ink(g, '#CF9C35', box(36 + i * 15, 270, 41 + i * 15, 470)); });
      // inside, warm light and clothes
      const door = S([[168, 460], [166, 320], [215, 214], [264, 320], [262, 460], [215, 460]]);
      piece(g, '#6E4A3C', door, 0.3);
      clip(g, door, () => {
        ink(g, '#F2C879', E(215, 420, 60, 110));
        line(g, '#7A5A3E', 4, [[160, 344], [270, 344]]);
        for (const [x, c] of [[190, '#F4A6C4'], [214, '#FCF8F1'], [238, '#9ED9CF']]) ink(g, c, P([[x - 6, 346], [x + 6, 346], [x + 12, 388], [x - 12, 388]]));
      });
      // the flap, turned aside over a knitting needle
      piece(g, '#F4ECDC', S([[250, 262], [296, 300], [306, 380], [272, 440], [256, 380]]), 0.9);
      piece(g, '#C79A66', C(290, 236, 262, 452, 5), 0.7); piece(g, '#D8574F', E(291, 228, 11, 11), 0.6);
      // a round window
      piece(g, '#F4ECDC', E(106, 376, 28, 28), 0.7); ink(g, '#F2C879', E(106, 376, 20, 20));
      line(g, '#C79A66', 4, [[106, 356], [106, 396]]); line(g, '#C79A66', 4, [[86, 376], [126, 376]]);
      // a ball of wool as big as she is wide, two needles through it
      piece(g, '#C79A66', C(352, 360, 418, 446, 4.5), 0.6); piece(g, '#C79A66', C(436, 356, 376, 446, 4.5), 0.6);
      piece(g, '#7A5A3E', E(351, 358, 8, 8), 0.4); piece(g, '#7A5A3E', E(437, 354, 8, 8), 0.4);
      piece(g, '#D8574F', E(396, 420, 38, 36), 0.9);
      clip(g, E(396, 420, 38, 36), () => { for (let i = 0; i < 6; i++) { line(g, '#B9443E', 3, [[352, 398 + i * 12], [396, 388 + i * 13], [440, 402 + i * 12]]); } });
    }
  }
};

// what the house at the fair wears: [drawing, how far before its front, how high its foot]. Its upper floors start 2 up (SHOP), the eaves are 2.9 above that
const UP = 2.0;
const DRESS = [
  [{ w: 420, h: 330, draw(g) {
    const hat = P([[24, 290], [210, 46], [396, 290]]);
    piece(g, '#BBA6EA', hat); clip(g, hat, () => { for (let i = 0; i < 5; i++) ink(g, i % 2 ? '#F7D04A' : '#F4A6C4', P([[0, 310 - i * 56], [420, 262 - i * 56], [420, 286 - i * 56], [0, 334 - i * 56]])); });
    piece(g, '#D8574F', U(...[0, 1, 2, 3, 4, 5, 6].map(i => E(210 + Math.cos(i * 0.9) * 20, 42 + Math.sin(i * 0.9) * 18, 17, 17))), 0.8);
  } }, 0.32, UP + 2.72],
  [{ w: 460, h: 120, draw(g) { for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) piece(g, (i + r) % 2 ? '#FCF8F1' : '#9ED9CF', E(42 + i * 34, 44 + r * 26, 25, 26), 0.6); } }, 0.4, UP + 2.35],
  [{ w: 200, h: 110, draw(g) { both(s => { piece(g, '#D8574F', S([[100, 55], [100 + s * 78, 12], [100 + s * 88, 55], [100 + s * 78, 98]]), 0.8); ink(g, '#F7D04A', U(E(100 + s * 52, 40, 8, 8), E(100 + s * 62, 70, 8, 8))); }); piece(g, '#B9443E', E(100, 55, 18, 20), 0.8); } }, 0.42, UP + 1.18],
  [{ w: 130, h: 130, draw(g) { piece(g, '#FCF8F1', E(65, 65, 54, 54)); piece(g, '#F58DB9', S([[50, 36], [80, 36], [84, 54], [104, 98], [65, 106], [26, 98], [46, 54]]), 0.7); ink(g, '#F7D04A', E(65, 60, 5, 5)); } }, 0.5, UP + 0.1],
  [{ w: 400, h: 130, draw(g) { for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) piece(g, (i + r) % 2 ? '#F8DDE4' : '#F58DB9', S([[24 + i * 35, 18 + r * 32], [62 + i * 35, 18 + r * 32], [68 + i * 35, 72 + r * 32], [43 + i * 35, 84 + r * 32], [18 + i * 35, 72 + r * 32]]), 0.6); } }, 1.0, UP - 1.0]
];
/** stand the shop as a card on its spot in the running game */
export async function stand(name, at, bare) {
  const D = SHOPS[name], p = window.__p;
  for (const el of document.body.querySelectorAll('*')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas')) el.style.visibility = 'hidden';
  const [gx, gz] = at || D.girl;
  p.placeAt(gx, gz);
  if (bare) return p.info();
  const { THREE } = await import('/game/kit.js');
  if (D.hide) D.hide(p);
  const add = (Q, x, z, size, turn = 0, y = null, lean = 0) => {
    const tx = new THREE.CanvasTexture(cutout(Q.w, Q.h, Q.draw, grain, 2.5));
    tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry((size * Q.w) / Q.h, size), new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide }));
    m.castShadow = m.receiveShadow = true; m.rotation.y = turn; m.rotation.z = lean;
    m.position.set(x, (y ?? p.dbg.heightAt(x, z) ?? 0) + size / 2 - 0.05, z);
    p.dbg.scene.add(m);
  };
  if (D.house) {
    const [x, z, a, lean] = D.house, at = (lx, lz) => [x + Math.cos(a) * lx + Math.sin(a) * lz, z - Math.sin(a) * lx + Math.cos(a) * lz], b = p.dbg.heightAt(gx, gz) ?? 0;
    for (const [Q, lz, y] of DRESS) add(Q, ...at(Q.dx || 0, lz), Q.h / 100, a, b + y, lean);
  } else add(D, ...D.at, D.size || D.h / 100, D.turn || 0, D.y ?? null);
  if (D.keeper) add(KEEPERS[name], ...D.keeper, D.keeperSize || 1.2);
  return { girl: [gx, gz], h: p.dbg.heightAt(gx, gz) };
}

/** the whole sketch: the spot, and under it the keeper and the clothes on both girls */
export async function sheet(name) {
  const K = await dolls(), D = SHOPS[name];
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1500; c.height = 1070; c.style.width = '1500px'; c.style.display = 'block';
  g.fillStyle = '#EFE4CE'; g.fillRect(0, 0, 1500, 1070);
  const im = new Image(); im.src = `/tmp-shots/shop-${name}-spot.png?` + Math.random(); await im.decode();
  const [cx, cy, cw] = (D.crop || [0, 0, 1500]).map(v => (v * im.width) / 1500);
  g.drawImage(im, cx, cy, cw, (cw * 626) / 1500, 0, 0, 1500, 626);
  const put = (w, h, draw, x, y, tall) => {
    const q = cutout(w, h, draw, grain, 3), k = tall / h;
    g.save(); g.shadowColor = 'rgba(70,45,50,.35)'; g.shadowBlur = 9; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
    g.drawImage(q, x - (w * k) / 2, y - h * k, w * k, h * k); g.restore();
  };
  const kp = KEEPERS[name]; put(kp.w, kp.h, kp.draw, 158, 1040, Math.min(380, (285 * kp.h) / kp.w));
  D.clothes.forEach((id, i) => ['anna', 'fenna'].forEach((who, j) => {
    const o = OUTFITS[id], k = K.KID[who];
    put(270, 350, q => {
      q.save(); q.translate(35, 62);
      o.back?.(q, k); K.drawKid(q, who, { view: 'front', wear: { dress: o.dress } }); o.front?.(q, k);
      q.restore();
    }, 432 + i * 392 + j * 180, 1062, 470);
  }));
  return c;
}
