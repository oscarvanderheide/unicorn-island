// Rough pictures of what could be on the shore after the eruption (docs/islands/regenboog-shore-ideas.md), put into the real set as paper cards.
// Nothing of it is in the game. tests/t-shore-ideas.mjs takes the pictures.
import { THREE, slab, blob, ribbon, paper, whiteEdge } from '/game/kit.js';
import { piece, ink, line, rng, eye, E, S, C, U } from '/game/cut.js';
import { picture } from '/game/fair-jungle.js';
import { drawKid } from '/game/kids.js';
import { tuft } from '/game/lion-suit.js';
import { PROPS } from '/game/people.js';
import { JET } from '/game/fair-ashore.js';
import { SPOTS } from '/game/fair.js';

const GROUND = -0.215,
  GREENS = ['#7da06a', '#6b8f5e', '#93b56f'],
  REDS = ['#b9636f', '#a04f63', '#cf7d78'],
  BROWNS = ['#a39445', '#857838', '#b9aa5c'];
let all = null,
  n = 0;
export const clear = () => {
  all?.removeFromParent();
  all = new THREE.Group();
  all.position.set(155.05, 0, 53.53);
  window.__p.gfx().scene.add(all);
};
const stand = (D, high, x, z, { flip = 1, y = 0, rot = 0, key = 'idea' + n++ } = {}) => {
  const m = picture(key, D, high, 4, 2, !y);
  m.position.set(x, GROUND + y, z);
  m.scale.x = flip;
  m.rotation.z = rot;
  all.add(m);
  return m;
};
const lie = (pts, top, col, edge = whiteEdge, thick = 0.04) => {
  const m = slab(pts, GROUND + top, thick, paper(col), edge);
  all.add(m);
  return m;
};
/** a strand of weed from (x, y), `l` long, turned to `a`, curling by `c` */
const strand = (g, col, x, y, a, l, r, c = 0.5, lift = 0.5) => {
  const q = [[x, y]];
  for (let i = 1; i <= 9; i++) {
    const b = a + c * Math.sin(i * 0.75);
    q.push([q[i - 1][0] + (Math.cos(b) * l) / 9, q[i - 1][1] + (Math.sin(b) * l) / 9]);
  }
  piece(g, col, U(...q.slice(1).map((p, i) => C(...q[i], ...p, r * (1 - i * 0.06), r * (1 - (i + 1) * 0.06)))), lift);
};
/** a soft heap of weed */
const heap = (cols, seed, tail) => ({
  w: 340,
  h: 190,
  draw(g) {
    const R = rng(seed);
    if (tail) {
      piece(g, '#8fae5a', U(C(250, 120, 282, 84, 6), C(282, 84, 292, 58, 6)), 0.6);
      tuft(g, 293, 64, 0.15, 1.7);
    }
    // (limp: no water holds it up. A low mound, and strands that lie over it and hang down to both sides)
    piece(g, cols[1], S([[20, 186], [46, 142], [104, 106], [170, 92], [238, 108], [292, 144], [320, 186]]), 0.4);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 8; i++) {
        const u = (i + 0.5) / 8 - 0.5,
          d = u < 0 ? -1 : 1,
          x = 170 + u * 130,
          y = 112 + k * 24 + Math.abs(u) * 34;
        strand(g, cols[(i + k) % 3], x, y, d > 0 ? 0.12 + R() * 0.3 : Math.PI - 0.12 - R() * 0.3, 74 + k * 18 + R() * 20, 14 - k, d * (0.35 + R() * 0.3));
      }
    for (let i = 0; i < 5; i++) ink(g, cols[2], E(110 + i * 30, 150 - (i % 2) * 22, 6, 5));
  }
});
/** one loose strand, flying */
const bit = (col, c) => ({ w: 120, h: 60, draw: g => strand(g, col, 14, 30, 0, 92, 9, c) });
const kid = (o, more, before) => ({
  w: 240,
  h: 250,
  draw(g) {
    g.save();
    g.translate(20, 20);
    before?.(g);
    drawKid(g, 'anna', o);
    more?.(g);
    g.restore();
  }
});
const HIGH = (1.24 * 250) / 222,
  girl = (x, z, o, opt = {}, more, before) => stand(kid(o, more, before), HIGH, x, z, opt);

/* what hangs on her after a heap */
const wig = g => {
    for (const [x, a, c] of [[64, 1.9, 0.3], [76, 1.75, -0.3], [124, 1.4, 0.3], [136, 1.25, -0.3]]) strand(g, GREENS[(x / 4) % 3 | 0], x, 62, a, 96, 10, c); // prettier-ignore
    for (const [x, a] of [[100, 2.7], [100, 0.45], [98, 2.4], [102, 0.75]]) strand(g, GREENS[a > 1 ? 0 : 2], x, 52, a, 46, 11, 0.3); // prettier-ignore
  },
  beard = g => {
    for (const [x, a, l] of [[72, 1.8, 50], [84, 1.7, 62], [100, 1.57, 70], [116, 1.44, 62], [128, 1.34, 50]]) strand(g, REDS[(x / 4) % 3 | 0], x, 116, a, l, 10, 0.35); // prettier-ignore
    for (const s of [-1, 1]) strand(g, REDS[2], 100 + s * 2, 113, s > 0 ? 0.25 : Math.PI - 0.25, 30, 8, s * -0.6);
  };

/* a flatfish on the sand: the same paper as the sand, two eyes, a fin all round */
const fish2 = (x, z, k, look = 1) => {
  const at = ([u, v]) => [x + u * k, z + v * k],
    fin = [],
    body = blob(x, z, 1.15 * k, 0.62 * k, 77, 60, 0.02);
  for (let i = 0; i < 88; i++) {
    const a = (i / 88) * Math.PI * 2,
      r = i % 2 ? 1.13 : 1.24;
    fin.push(at([Math.cos(a) * 1.15 * r, Math.sin(a) * 0.62 * r]));
  }
  lie([[-1.1, -0.1], [-1.75, -0.42], [-1.62, 0], [-1.75, 0.42], [-1.1, 0.1]].map(at), 0.05, '#cdb487'); // prettier-ignore
  lie(fin, 0.06, '#d2ba90');
  lie(body, 0.1, '#e0caa2');
  for (const [u, v, r] of [[-0.6, 0.15, 0.1], [-0.25, -0.25, 0.13], [0.1, 0.28, 0.09], [-0.1, 0.05, 0.07], [0.35, -0.3, 0.07]]) lie(blob(...at([u, v]), r * k, r * 0.75 * k, 7, 20, 0.05), 0.112, '#c9ad7d', paper('#c9ad7d'), 0.01); // prettier-ignore
  for (const [u, v] of [[0.72, -0.16], [0.86, 0.12]]) eyeCard(...at([u, v]), 0.3 * k, look); // prettier-ignore
};
const eyeCard = (x, z, h, look = 1) =>
  stand({ w: 60, h: 60, draw(g) { piece(g, '#d2ba90', E(30, 32, 24, 24)); piece(g, '#fffaf0', E(30, 28, 15, 15), 0.3); ink(g, '#33262E', E(30 + look * 5, 28, 8, 8)); ink(g, '#fff', E(33 + look * 5, 25, 2.6, 2.6)); } }, h, x, z); // prettier-ignore
const shell = {
  w: 110,
  h: 90,
  draw(g) {
    piece(g, '#f0b7a4', S([[55, 84], [14, 60], [12, 30], [36, 10], [74, 10], [98, 30], [96, 60]]));
    for (const x of [-30, -16, 0, 16, 30]) line(g, '#d98f80', 4, [[55, 80], [55 + x, 20 + Math.abs(x) * 0.3]]);
    piece(g, '#e59c8a', E(55, 80, 15, 8), 0.5);
  }
};
const puff = (x, z, y, cols, k = 1) =>
  [[-0.7, 0.5, 0.5], [-0.35, 0.95, -0.7], [0.3, 1.1, 0.4], [0.75, 0.6, -0.4], [0.05, 0.7, 1.2]].forEach(([u, v, r], i) => stand(bit(cols[i % 3], i % 2 ? 0.8 : -0.8), 0.3 * k, x + u * k, z + 0.05 * i, { y: y + v * k, rot: r })); // prettier-ignore
const ropeCol = '#c9a667';
/** a rope through points in the picture's plane, at depth z */
const rope = (pts, z, frayed) => {
  const k = 100,
    xs = pts.map(p => p[0]),
    x0 = Math.min(...xs) - 0.5,
    w = (Math.max(...xs) - x0 + 0.5) * k,
    h = 200;
  const q = pts.map(([x, y]) => [(x - x0) * k, h - y * k]);
  const m = stand({ w, h, draw(g) { piece(g, ropeCol, U(...q.slice(1).map((p, i) => C(...q[i], ...p, 4.5))), 0.6); q.slice(1).forEach((p, i) => { for (let s = 0.2; s < 1; s += 0.3) ink(g, '#a9854b', E(q[i][0] + (p[0] - q[i][0]) * s, q[i][1] + (p[1] - q[i][1]) * s, 2, 4)); }); if (frayed) tuft(g, ...q[0], frayed, 1.1); } }, h / k, x0 + w / k / 2, z, { y: 0.001 }); // prettier-ignore
  return m;
};

const WX = -21.5,
  WZ = 46,
  HX = -11.4;
export const SCENES = {
  // 1: weed that sticks
  'weed-1': { at: [WX, WZ], draw() {
    stand(heap(GREENS, 3), 0.95, WX - 3.1, WZ - 0.5); stand(heap(REDS, 8), 0.85, WX + 2.5, WZ - 0.9, { flip: -1 });
    stand(heap(GREENS, 5), 0.9, WX - 0.1, WZ + 0.35);
    girl(WX, WZ + 0.1, { view: 'side', pose: 'walk', f: 3 }, { flip: -1 }); puff(WX, WZ + 0.4, 0.45, GREENS, 1);
  } },
  'weed-2': { at: [WX, WZ], draw() {
    stand(heap(GREENS, 3), 0.95, WX - 3.1, WZ - 0.5); stand(heap(REDS, 8), 0.85, WX + 2.9, WZ - 0.9, { flip: -1 });
    girl(WX - 0.75, WZ + 0.2, { view: 'front', pose: 'up' }, {}, wig); girl(WX + 1.0, WZ + 0.2, { view: 'front' }, {}, beard);
  } },
  'weed-3': { at: [WX, WZ], draw() {
    stand(heap(BROWNS, 5, true), 0.95, WX - 1.9, WZ + 0.1);
    stand(heap(REDS, 8), 0.85, WX + 3.2, WZ - 0.9, { flip: -1 });
    girl(WX + 0.9, WZ + 0.3, { view: 'side', pose: 'up', wear: { leeuw: 's' } }, {});
    puff(WX - 0.3, WZ + 0.35, 0.2, BROWNS, 0.7);
  } },
  // 2: the holes that swallow
  'hole-1': { at: [HX - 0.4, 45.9], draw() {
    girl(HX + 1.15, 45.55, { view: 'side', pose: 'hold' }, { flip: -1 });
    stand(shell, 0.42, HX + 0.1, 45.55, { y: 0.55, rot: 0.5 });
    for (const [x, z, k] of [[-12.3, 46.0, 0.34], [-12.85, 46.35, 0.5]]) { lie(blob(x, z, k, k * 0.62, 5, 40, 0.05), 0.07, '#eee0c6', whiteEdge, 0.1); lie(blob(x, z, k * 0.6, k * 0.34, 6, 30, 0.05), 0.12, '#f4e9d3', whiteEdge, 0.06); } // prettier-ignore
  } },
  'hole-2': { at: [HX - 0.4, 45.9], draw() {
    girl(HX + 0.2, 45.6, { view: 'side', pose: 'up' }, { flip: -1 });
    stand(JET, 1.35, -14, 47.02, { y: 0.06 });
    stand(shell, 0.42, -14.05, 47.06, { y: 1.28, rot: -0.4 });
    stand(bit(GREENS[0], 0.8), 0.26, -13.6, 47.08, { y: 1.15, rot: 0.6 });
  } },
  'hole-3': { at: [HX - 0.4, 45.9], draw() {
    girl(HX + 1.35, 45.55, { view: 'side', pose: 'hold' }, { flip: -1, rot: -0.2 });
    rope([[HX + 2.05, 0.2], [HX + 1.75, 0.36], [HX + 1.35, 0.46], [HX + 0.9, 0.48], [HX + 0.45, 0.42], [HX + 0.05, 0.4], [HX - 0.3, 0.5]], 45.68, 2.4);
    stand({ ...PROPS.vis, draw: PROPS.vis.draw }, 0.3, HX - 0.48, 45.72, { y: 0.36, rot: 0.2, flip: 1 });
  } },
  // 3: the sand that looks back
  'flat-1': { at: [WX + 1, WZ], draw() {
    eyeCard(WX + 0.1, WZ + 0.45, 0.3); eyeCard(WX + 0.42, WZ + 0.66, 0.3);
    lie(ribbon([[WX - 2.1, WZ + 0.35], [WX - 1.4, WZ + 0.02], [WX - 0.6, WZ + 0.0], [WX + 0.3, WZ + 0.1]], 0.07, 4), 0.02, '#d9c4a2', whiteEdge, 0.01); // prettier-ignore
    lie(ribbon([[WX - 1.9, WZ + 0.9], [WX - 1.1, WZ + 1.16], [WX - 0.2, WZ + 1.15], [WX + 0.5, WZ + 1.0]], 0.07, 5), 0.02, '#d9c4a2', whiteEdge, 0.01); // prettier-ignore
    girl(WX + 1.9, WZ + 0.5, { view: 'side' }, { flip: -1 });
  } },
  'flat-2': { at: [WX + 1, WZ], draw() {
    for (const d of [-0.35, 0, 0.35]) lie(ribbon([[WX - 4.2, WZ + 0.1 + d], [WX - 3, WZ + 0.6 + d], [WX - 1.8, WZ + 0.35 + d], [WX - 0.6, WZ + 0.55 + d]], 0.08, 6 + d), 0.02, '#cdb48c', whiteEdge, 0.01); // prettier-ignore
    fish2(WX + 1.0, WZ + 0.5, 0.95);
    girl(WX + 0.75, WZ + 0.55, { view: 'side', pose: 'up' }, { flip: 1, y: 0.1, rot: 0.1 });
  } },
  'flat-3': { at: [WX + 1, WZ], draw() {
    fish2(WX + 3.0, WZ + 0.5, 0.95);
    girl(WX + 0.9, WZ + 0.2, { view: 'side' }, { flip: -1 });
    lie(blob(WX - 0.7, WZ + 0.5, 1.15, 0.6, 9, 50, 0.03), 0.012, '#d6bf97', whiteEdge, 0.01);
    rope([[WX - 1.15, 0.12], [WX - 0.8, 0.06], [WX - 0.45, 0.1], [WX - 0.1, 0.06]], WZ + 0.6, -1.3);
  } }
};
export const draw = name => {
  clear();
  SCENES[name].draw();
};
