// Behind the beach bar (docs/islands/strand-drinks-plan.md): one paper scene over the whole screen, looking out over the sand to the sea.
// No words, no order, nothing to get right. One rule: what she drops in gives the colour, and the button makes it whirl.
//   the fruit     a tap: one piece of it springs out, flies over the rim, falls in and lies there. Eight pieces and it is full
//   the button    large, on the blender under the glass. Dull until the glass is full; then the lid (half a coconut) comes down and it is bright
//                 yellow. A tap whirls until no piece is whole, held down it goes on: the pieces tumble and get smaller, their colours run into
//                 each other and really mix, and it foams. Pushed too early: the fruits hop, it wants more of them
//   too much      pop: the lid flies up on its cord, foam spouts out, and the crab has a hat of it. A little less is left
//   straws, umbrellas   once it has been whirled: a tap, and one lifts out of its jar, slides into the glass and (the umbrella) opens there; the next
//                 tap, the next one, and the first goes back. Before the lid comes down they go home. Earlier they only hop in their jar
//   the tick      a round button: ready, o.done(drink), once something has been whirled. Closing it: all stands there the next time
//   the hand      a paper hand taps a fruit, then the button, as long as nobody has done so
import { PAPER } from './kit.js';
import { cutout, piece, ink, line, E, C, P, S, U } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { FRUIT, PIECES, FULL, EACH, RIM, FOOT, half, FOAM, colourOf, fresh, pour, mix, unlike, surface, head, drawGlass, drawJuice, drawLid, drawStraw, drawUmb, straws, umbs, STRAW, UMB } from './owndrink.js'; // prettier-ignore

const CSS = `
#drinkbar{position:fixed;inset:0;z-index:10;background:#bfe3ea;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;animation:dbin .3s ease-out}
@keyframes dbin{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:none}}
#drinkbar>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:pointer}
.db-x{position:absolute;top:10px;right:max(12px,env(safe-area-inset-right));width:48px;height:48px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
.db-done{position:absolute;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border:0;padding:0;border-radius:50%;background:#9cc76b;box-shadow:0 5px 0 #739a49,0 9px 14px rgba(60,60,50,.22);display:grid;place-items:center;cursor:pointer;touch-action:none;transition:opacity .2s,filter .2s}
.db-done svg{width:62%;pointer-events:none}
.db-done:active{transform:translateY(2px)}
.db-done.off{opacity:.45;filter:grayscale(.6)}
.db-p{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border:0;border-radius:50%;background:none;pointer-events:none}
`;
const X =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>',
  TICK =
    '<svg viewBox="0 0 48 48"><path d="M9 26l11 11L40 13" fill="none" stroke="#fcf8f1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The scene's measure: 400 high, x = 0 in the middle, at least 940 wide.
const H = 400,
  WIDE = 940,
  COUNTER = 334,
  // the blender: how high its foot is, and the glass on it (its size, and where it stands)
  BASE = 82,
  K = 1,
  HOME = [0, COUNTER - BASE],
  // the button on it: its middle and its size. The whole foot works as the button
  KNOB = { x: 0, y: COUNTER - 39, r: 31 },
  // the lid hangs here on its cord, its underside
  LID = 42,
  // a piece of fruit: how large, and how many slices of juice are in it
  BIT = 16.5,
  WORTH = EACH / 2,
  // (x, y, size, how far a finger may be beside it, how far above its foot its middle is)
  AT = [
    { x: -404, y: COUNTER, s: 0.68, rx: 58, ry: 48, up: 34 },
    { x: -306, y: COUNTER, s: 0.74, rx: 42, ry: 80, up: 70 },
    { x: -218, y: COUNTER, s: 0.72, rx: 46, ry: 60, up: 50 },
    { x: -134, y: COUNTER, s: 0.76, rx: 40, ry: 50, up: 30 }
  ],
  CRAB = { x: 112, y: COUNTER + 2, s: 0.44 },
  JAR = { x: 192, y: COUNTER, s: 0.74 },
  CUP = { x: 299, y: COUNTER, s: 0.66 },
  // straws and umbrellas, [x, y, lean] of the foot: each at home, and the way from there, up and over the rim, [when, x, y, lean]
  STICKS = {
    straw: { home: [-15, 0, 15].map((x, i) => [JAR.x + x, COUNTER - 12, [-0.15, 0, 0.15][i]]), up: [-8, -66, 0.35], over: [56, 92, 1.15], end: STRAW },
    umb: { home: [-17, 0, 17].map((x, i) => [CUP.x + x, COUNTER - 20, [-0.28, 0, 0.28][i]]), up: [-12, -52, 0.1], over: [74, 96, 0.8], end: UMB }
  },
  FOLDED = 0.26,
  DONE = { x: 412, y: 226, s: 100 },
  // how everything falls, on its way and in the glass; over the rim it comes in here, and so much higher is the top of its way
  FALL = 1500,
  OVER = [-24, -RIM - 18],
  ARC = 34,
  TUNE = [262, 330, 392, 523],
  box =
    (x, y, w, h, r = 0) =>
    g =>
      g.roundRect(x, y, w, h, r);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** one palm leaf: a bent spine with a fringe of points under it */
function leaf(x, y, len, a0, bend, wide) {
  const up = [],
    low = [];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9,
      a = a0 + bend * t,
      px = x + Math.cos(a0 + (bend * t) / 2) * len * t,
      py = y + Math.sin(a0 + (bend * t) / 2) * len * t,
      w = wide * Math.sin(Math.PI * (0.12 + 0.86 * t));
    up.push([px + Math.sin(a) * w * 0.55, py - Math.cos(a) * w * 0.55]);
    low.push([px - Math.sin(a) * w, py + Math.cos(a) * w], [px + Math.cos(a) * len * 0.045 - Math.sin(a) * w * 0.35, py + Math.sin(a) * len * 0.045 + Math.cos(a) * w * 0.35]); // prettier-ignore
  }
  return P([...up, ...low.reverse()]);
}
// (its crown at (110, 74))
const PALM = {
  w: 400,
  h: 350,
  draw(g) {
    const trunk = [...Array(12)].map((_, i) => {
      const t = i / 11;
      return [58 + 46 * t ** 1.6, 350 - 262 * t, 21 - 7 * t];
    });
    piece(g, '#a9774c', U(...trunk.slice(1).map((p, i) => C(trunk[i][0], trunk[i][1], p[0], p[1], trunk[i][2], p[2]))));
    for (const [x, y, r] of trunk.slice(1, -2)) line(g, '#8d5f3a', 3, [[x - r + 2, y + 3], [x + r - 3, y - 2]]); // prettier-ignore
    for (const [l, a, b, w, c] of [[176, -0.5, 1.3, 31, '#5e9a63'], [112, 2.5, -1.1, 27, '#5e9a63'], [206, 0, 1.1, 33, '#7fb573'], [146, 0.55, 1, 29, '#6ba868']]) // prettier-ignore
      piece(g, c, leaf(108, 76, l, a, b, w), 0.9);
    for (const [x, y] of [[96, 102], [138, 106]]) { piece(g, '#8d6a48', E(x, y, 24, 24), 0.9); for (const d of [-7, 7]) ink(g, '#5e4630', E(x + d, y - 2, 2.9, 2.9)); ink(g, '#5e4630', E(x, y + 7, 2.9, 2.9)); } // prettier-ignore
  }
};
/** the blender's foot: it stands on (0, 0), the glass on top of it */
function drawFoot(g) {
  piece(g, '#c94f40', U(box(-66, -9, 26, 9, 4), box(40, -9, 26, 9, 4)), 0.4);
  piece(g, '#e76d57', P([[-52, -78], [52, -78], [74, -6], [-74, -6]])); // prettier-ignore
  piece(g, '#f6e3bd', box(-56, -84, 112, 12, 5), 0.6);
}
const drawKnob = (g, edge = '#f2b93f', top = '#fbd66d', sign = FOAM) => {
  piece(g, edge, E(0, 0, 31, 31), 0.9);
  ink(g, top, E(0, -1, 26, 26));
  // what it does: round and round
  for (const a of [0, 2.094, 4.189]) {
    g.save();
    g.rotate(a);
    piece(g, sign, S([[2, -3], [5, -14], [15, -19], [20, -12], [13, -10], [9, -3], [4, 2]]), 0.3); // prettier-ignore
    g.restore();
  }
};
/** the hand that shows it, as on the rides: the tip of its finger at (21, 6) */
const drawHand = (g, skin) => {
  piece(g, skin, S([[14, 14], [21, 5], [28, 14], [29, 36], [44, 36], [55, 44], [54, 62], [47, 78], [22, 78], [10, 62], [4, 47], [9, 42], [15, 48]])); // prettier-ignore
  for (const [x, y] of [[37, 38], [46, 41]]) line(g, 'rgba(120,70,50,.35)', 2, [[x, y], [x, y + 11]]); // prettier-ignore
};
/** what is in front of whatever is in the glass: its sides, its foot and a strip of light */
const drawFront = g => {
  ink(g, '#dcebe9', U(P([[-57, -RIM], [-50, -RIM], [-40, -FOOT], [-45, 0]]), P([[57, -RIM], [50, -RIM], [40, -FOOT], [45, 0]]), P([[-45.5, -FOOT], [45.5, -FOOT], [45, 0], [-45, 0]]))); // prettier-ignore
  ink(g, 'rgba(255,255,255,.34)', P([[-42, -RIM + 8], [-34, -RIM + 8], [-29, -36], [-35, -36]])); // prettier-ignore
};
const drawJar = g => {
  piece(g, '#9ed9cf', P([[-44, -76], [44, -76], [34, 0], [-34, 0]])); // prettier-ignore
  piece(g, '#7cc0b4', C(-44, -74, 44, -74, 5), 0.4);
};
const drawCup = g => {
  piece(g, '#8d6a48', S([[-61, -70], [-55, -38], [-34, -10], [0, 0], [34, -10], [55, -38], [61, -70]])); // prettier-ignore
  piece(g, '#f4ecdc', C(-60, -70, 60, -70, 6), 0.5);
};
/** the way of a straw or an umbrella at `k` (0 at home, 1 in the glass): one smooth line through its four places */
function wayOf(way, i, k) {
  const [hx, hy, ha] = way.home[i],
    keys = [
      [0, hx, hy, ha],
      [0.3, hx + way.up[0], hy + way.up[1], way.up[2]],
      [0.6, ...way.over],
      [1, way.end[0], HOME[1] + way.end[1], way.end[2]]
    ];
  let n = 0;
  while (n < 2 && k > keys[n + 1][0]) n++;
  const a = keys[n],
    b = keys[n + 1],
    w = b[0] - a[0],
    u = clamp((k - a[0]) / w, 0, 1),
    slope = (m, c) => (m === 0 || m === 3 ? 0 : (keys[m + 1][c] - keys[m - 1][c]) / (keys[m + 1][0] - keys[m - 1][0]));
  return [1, 2, 3].map(c => {
    const p = slope(n, c) * w,
      q = slope(n + 1, c) * w;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * a[c] + (u ** 3 - 2 * u ** 2 + u) * p + (3 * u ** 2 - 2 * u ** 3) * b[c] + (u ** 3 - u ** 2) * q;
  });
}
const hills = (L, W, y, a, n, ph) => g => {
  g.moveTo(L, H + 40);
  for (let i = 0; i <= 60; i++) g.lineTo(L + (W * i) / 60, y + Math.sin((i / 60) * n * 6.283 + ph) * a);
  g.lineTo(L + W, H + 40);
  g.closePath();
};
/** everything that never moves, drawn once: [W] wide, `k` pixels to a unit */
function room(W, HH, k) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(W * k);
  cv.height = Math.ceil(HH * k);
  const g = cv.getContext('2d'),
    L = -W / 2 - 10,
    R = W + 20,
    up = HH - H;
  g.scale(k, k);
  g.translate(W / 2, up);
  g.colour = true;
  g.fillStyle = '#bfe3ea';
  g.fillRect(L, -up, R, HH);
  piece(g, '#fcf8f1', U(E(200, 118, 46, 14), E(180, 107, 20, 15), E(214, 103, 26, 19)), 0.8);
  // out over the sand to the sea, as the bar sees it
  piece(g, '#8cc6cf', hills(L, R, 164, 3, 7, 0), 0.8);
  piece(g, '#74b5c2', hills(L, R, 190, 4, 5, 1), 0.8);
  piece(g, '#9ed5d2', hills(L, R, 220, 5, 4, 2), 0.8);
  piece(g, '#eed9a8', hills(L, R, 248, 5, 1.6, 2), 0.9);
  const stamp = (D, x, y, s, border = 5) => {
    const c = cutout(D.w, D.h, D.draw, PAPER, 2, border);
    g.save();
    g.shadowColor = 'rgba(70,45,50,.3)';
    g.shadowBlur = 6 * k;
    g.shadowOffsetX = 2 * k;
    g.shadowOffsetY = 4 * k;
    g.drawImage(c, x, y, D.w * s, D.h * s);
    g.restore();
    c.width = c.height = 0;
  };
  stamp(PALM, -540, -14, 1);
  // the counter
  piece(g, '#e1a863', box(L, COUNTER + 8, R, 90), 0);
  for (let x = Math.floor(L / 58) * 58; x < W / 2; x += 58) line(g, '#d0935a', 2.6, [[x, COUNTER + 20], [x, H + 20]]); // prettier-ignore
  piece(g, '#733f38', box(L, COUNTER - 20, R, 34), 2);
  ink(g, '#8e5346', box(L, COUNTER - 20, R, 8));
  // the awning's edge, seen from behind it
  for (let i = Math.floor(L / 76); i * 76 < W / 2; i++)
    piece(g, i % 2 ? '#fff0cc' : '#e76d57', U(box(i * 76, -up - 12, 76, up + 26), E(i * 76 + 38, 13, 38, 18)), 0.9);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.8;
  g.fillStyle = g.createPattern(PAPER, 'repeat');
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

/** what stood there when she left it, while the game is loaded */
/** the last straw and umbrella that were taken: the next tap, the next one */
const last = { straw: -1, umb: -1 };
let left = null,
  styled = false;
/** what she has done by herself: the hand stays away from it */
const knows = { fruit: false, knob: false };

/** o: { sfx, done(drink), closed() }. Gives back { close, ready(), state(), at(x, y) }, or null when it is open */
export function openDrinkBar(o) {
  if (document.getElementById('drinkbar')) return null;
  if (!styled) {
    styled = true;
    const css = document.createElement('style');
    css.textContent = CSS;
    document.head.append(css);
  }
  const { sfx } = o,
    el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls }),
    veil = el('div', 'padbook'),
    board = el('canvas', ''),
    x = el('button', 'db-x shop-x'),
    tick = el('button', 'db-done padcard');
  veil.id = 'drinkbar';
  x.innerHTML = X;
  tick.innerHTML = TICK;
  veil.append(board, tick, x);
  const g = board.getContext('2d'),
    grain = g.createPattern(PAPER, 'repeat');
  g.colour = true;
  let d = left ? left.d : fresh(),
    // the pieces in the glass: { kind, x, y, vx, vy, a, va, left: slices still in it }, in the measure of the glass
    bits = left ? left.bits : [],
    fly = [], // pieces on their way, in the same measure: { kind, x, y, vx, vy, a, va, age }
    still = 0, // seconds that nothing in the glass has moved
    lain = 9, // seconds since the last one came in
    rest = 0, // time not yet counted in the steps of the falling pieces
    hop = [0, 0, 0, 0], // the fruit itself gives a little jump
    down1 = false, // a finger on the button
    run = 0, // seconds the blender still goes
    spin = 0, // how fast it goes, 0..1
    turn = 0,
    slop = 0,
    slopV = 0,
    jolt = 0,
    lid = { y: LID, v: 0, x: HOME[0], a: 0, on: false, fly: 0 },
    spout = 0,
    idle = 0,
        later = false, // the tick was pushed while one of them was on its way
    crab = { hat: 0, t: 0, up: 0, snap: 0, due: false },
    taken = null,
    shut = false,
    time = 0,
    gy = HOME[1],
    W = WIDE,
    HH = H,
    k = 1,
    wall = null;
  /** straws and umbrellas: which one is out of its jar, how far on its way, which way it goes, which comes after it, `away`: it has to go home; `open` the umbrella, `still`: since it came */
  const stick = {};
  for (const w of ['straw', 'umb']) stick[w] = { i: d[w], k: d[w] == null ? 0 : 1, dir: 0, next: null, away: false, open: d[w] == null ? FOLDED : 1, ov: 0, still: 9, hop: [0, 0, 0] };
  const sticks = Object.entries(stick),
    OPENS = [...Array(11)].map((_, n) => 0.2 + n * 0.1);
  const drops = []; // loose bits of juice and foam: { x, y, vx, vy, r, c, foam }
  const card = (D, res = 2, border = 5) => cutout(D.w, D.h, D.draw, PAPER, res, border);
  const sprites = {
    fruit: FRUIT.map(D => card({ w: D.w, h: D.h, draw: q => (q.save(), q.translate(...D.at), D.draw(q), q.restore()) })),
    bits: PIECES.map(f => card({ w: 52, h: 52, draw: q => (q.save(), q.translate(26, 26), f(q), q.restore()) }, 3, 2.5)),
    front: card({ w: 136, h: 154, draw: q => (q.save(), q.translate(68, 144), drawFront(q), q.restore()) }, 2.5, 0),
    glass: card({ w: 136, h: 154, draw: q => (q.save(), q.translate(68, 144), drawGlass(q), q.restore()) }, 2.5),
    foot: card({ w: 176, h: 106, draw: q => (q.save(), q.translate(88, 96), drawFoot(q), q.restore()) }),
    knob: card({ w: 84, h: 84, draw: q => (q.save(), q.translate(42, 42), drawKnob(q), q.restore()) }, 2.5),
    dull: card({ w: 84, h: 84, draw: q => (q.save(), q.translate(42, 42), drawKnob(q, '#cdb394', '#dac6ab', '#eadfcb'), q.restore()) }, 2.5),
    hand: card({ w: 72, h: 94, draw: q => (q.save(), q.translate(5, 5), drawHand(q, o.skin || '#f0c6a0'), q.restore()) }),
    lid: card({ w: 124, h: 76, draw: q => (q.save(), q.translate(62, 60), drawLid(q), q.restore()) }),
    jar: card({ w: 112, h: 98, draw: q => (q.save(), q.translate(56, 90), drawJar(q), q.restore()) }),
    cup: card({ w: 148, h: 96, draw: q => (q.save(), q.translate(74, 86), drawCup(q), q.restore()) }),
    straw: straws.map((_, i) => card({ w: 54, h: 186, draw: q => (q.save(), q.translate(40, 177), drawStraw(q, i), q.restore()) }, 2, 4)),
    // (each as far open as it can be, step by step)
    umb: umbs.map((_, i) => OPENS.map(o => card({ w: 112, h: 134, draw: q => (q.save(), q.translate(56, 126), drawUmb(q, i, o), q.restore()) }, 2, 4))),
    crab: [0, 1, 2].map(f => card({ w: ANIMALS2.krab.w, h: ANIMALS2.krab.h, draw: q => ANIMALS2.krab.draw(q, f) }, 1.2)),
    hat: card({ w: 130, h: 74, draw: q => piece(q, FOAM, U(E(32, 52, 22, 13), E(65, 54, 32, 13), E(98, 52, 22, 13), E(48, 35, 21, 16), E(82, 35, 21, 16), E(65, 21, 16, 12)), 0.6) }, 1.5) // prettier-ignore
  };

  function size() {
    const r = Math.min(2, devicePixelRatio || 1),
      w = innerWidth,
      h = innerHeight,
      u = Math.min(h / H, w / WIDE);
    W = w / u;
    HH = h / u;
    k = u * r;
    board.width = Math.round(w * r);
    board.height = Math.round(h * r);
    if (wall) wall.width = 0;
    wall = room(W, HH, k);
    tick.style.setProperty('--s', DONE.s * u + 'px');
    [...pads, [DONE, tick]].forEach(([q, b]) => {
      b.style.left = (q.x + W / 2) * u + 'px';
      b.style.top = (q.y + HH - H) * u + 'px';
    });
  }
  const point = e => [(e.clientX / innerWidth) * W - W / 2, (e.clientY / innerHeight) * HH - (HH - H)];
  const inside = () => d.slices.length + (bits.length + fly.length) * WORTH,
    /** no piece fits in any more, or it has been whirled already */
    can = () => d.slices.length > 0 || inside() > FULL - WORTH;
  /** not yet: the fruits hop, one after the other */
  const more = () => {
    for (let i = 0; i < 4; i++) hop[i] = 1 + i * 0.35;
    sfx.squeak();
  };

  /* ---------------- the finger ---------------- */
  const near = (p, q, rx, ry, up = 0) => Math.abs(p[0] - q.x) < rx && Math.abs(p[1] - q.y + up) < ry;
  const ready = () => {
    if (taken) return;
    if (!can()) return more();
    // (whole pieces still in it: the lid is down, the button is what there is to do)
    if (bits.length || fly.length) return void (jolt = 1);
    if (sticks.some(([, q]) => q.dir || q.next != null)) return void (later = true);
    later = false;
    run = 0;
    taken = { t: 0 };
    sfx.chime();
  };
  const down = p => {
    if (taken) return;
    idle = 0;
    if (near(p, KNOB, 80, 48, 2)) {
      if (!can()) return more();
      down1 = true;
      knows.knob = true;
      run = Math.max(run, 1.1);
      return sfx.click();
    }
    const i = AT.findIndex(q => near(p, q, q.rx, q.ry, q.up));
    if (i >= 0) {
      hop[i] = 1;
      if (inside() + WORTH > FULL) {
        // (full: the button is next)
        if (bits.length) knows.knob = false;
        return sfx.squeak();
      }
      knows.fruit = true;
      launch(i);
      return sfx.pop();
    }
    if (near(p, CRAB, 34, 40, 22)) {
      crab.snap = 0.7;
      if (crab.hat) blow();
      return sfx.click();
    }
    const what = near(p, JAR, 46, 78, 62) ? 'straw' : near(p, CUP, 52, 72, 52) ? 'umb' : null;
    if (what) {
      const q = stick[what],
        i = ((q.next ?? q.i ?? last[what]) + 1) % 3;
      if (!d.slices.length || bits.length || fly.length || spin || run) {
        // (not yet: it jumps up in its jar and falls back)
        q.hop[i] = 1;
        last[what] = i;
        return sfx.pop();
      }
      if (q.dir) return;
      q.next = i;
      return sfx.pop();
    }
    // (the glass: what is in it jumps up a little)
    if (near(p, { x: HOME[0], y: HOME[1] }, 62, 76, 66)) {
      for (const b of bits) b.vy -= 110 + Math.random() * 90;
      slopV += 2.4;
      sfx.click();
    }
  };
  const drop = () => (down1 = false);
  tick.onclick = ready;
  let finger = null;
  board.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (finger !== null) return;
    finger = e.pointerId;
    try {
      board.setPointerCapture(finger);
    } catch {}
    down(point(e));
  });
  for (const n of ['pointerup', 'pointercancel'])
    board.addEventListener(n, e => {
      if (e.pointerId !== finger) return;
      finger = null;
      drop();
    });
  // (the controller goes from one part to the next)
  const pads = [...AT.map(q => ({ x: q.x, y: q.y - q.up })), { x: KNOB.x, y: KNOB.y }, ...[JAR, CUP].map(q => ({ x: q.x, y: q.y - 50 }))].map(
    q => {
      const b = el('button', 'db-p padcard');
      b.onclick = () => (down([q.x, q.y]), drop());
      veil.append(b);
      return [q, b];
    }
  );

  /* ---------------- what happens ---------------- */
  /** the foam flies off the crab */
  const blow = () => {
    crab.hat = 0;
    for (let i = 0; i < 9; i++) drops.push({ x: CRAB.x + (i - 4) * 6, y: CRAB.y - 62, vx: (i - 4) * 32, vy: -130 - Math.random() * 90, r: 4 + Math.random() * 3, c: FOAM }); // prettier-ignore
    sfx.puff();
  };
  /** too much: off goes the lid */
  const pop = () => {
    spout = 1;
    lid.on = false;
    lid.fly = 1;
    lid.v = -900;
    d.fizz = 0.5;
    run = 0;
    down1 = false;
    d.slices.length = Math.max(EACH / 2, d.slices.length - 5);
    (sfx.cork || sfx.boing || sfx.pop)();
    sfx.puff();
    setTimeout(() => shut || sfx.giggle(), 750);
  };
  const round = b => BIT * (0.3 + 0.7 * Math.sqrt(b.left / WORTH));
  /** one piece of fruit `i` springs out of it: thrown so that it comes down just inside the rim, and from there it simply falls on */
  const launch = i => {
    const x0 = AT[i].x,
      y0 = AT[i].y - AT[i].up - HOME[1],
      top = OVER[1] - ARC,
      vy = -Math.sqrt(2 * FALL * (y0 - top)),
      t = -vy / FALL + Math.sqrt((2 * ARC) / FALL);
    fly.push({ kind: i, x: x0, y: y0, vx: (OVER[0] + (Math.random() - 0.5) * 8 - x0) / t, vy, a: -0.5 + Math.random() * 0.4, va: 4 + Math.random() * 3, age: 0 });
  };
  /** the pieces, a hundredth of a second further: they fly in, fall, lie on each other, float in the juice, and tumble when the blender goes */
  const H1 = 0.01;
  const tumble = () => {
    for (const f of fly) {
      // (they wait for the lid to be out of the way)
      if (!f.age && (lid.on || spin > 0.1 || lid.y > LID + 12)) continue;
      f.age += H1;
      f.vy += FALL * H1;
      f.x += f.vx * H1;
      f.y += f.vy * H1;
      f.a += f.va * H1;
      if (f.vy < 0 || f.y < OVER[1]) continue;
      f.in = true;
      bits.push({ ...f, left: WORTH, at: Math.random() * 6, way: Math.random() < 0.5 ? -1 : 1, soft: 0.85 + Math.random() * 0.4, fell: false });
    }
    fly = fly.filter(f => !f.in);
    const top = surface(d),
      on = spin > 0.1;
    // (what lies still lies really still, until something comes)
    still = !on && !fly.length && (lid.on || lid.y < LID + 12) && bits.every(b => Math.hypot(b.vx, b.vy) < 32) ? still + H1 : 0;
    if (still > 0.3) return;
    for (const b of bits) {
      const wet = d.slices.length && b.y > top && !on;
      b.vy += (wet ? -500 : FALL) * H1;
      if (wet) ((b.vx *= 0.94), (b.vy *= 0.94), (b.va *= 0.95));
      if (on) {
        b.vx += Math.sin(time * 13 + b.at) * 3000 * spin * H1;
        // (the blades throw it up again)
        if (b.y > -FOOT - 34) b.vy = -(260 + Math.random() * 200) * spin;
        b.va += (b.way * 9 - b.va) * 0.1;
        const v = Math.hypot(b.vx, b.vy);
        if (v > 480) ((b.vx *= 480 / v), (b.vy *= 480 / v));
      }
      b.x += b.vx * H1;
      b.y += b.vy * H1;
      b.a += b.va * H1;
    }
    /** `a` is pushed `over` along (nx, ny), away from `b` or from the glass: a small bounce, and it rolls */
    const hit = (a, b, nx, ny, over) => {
      const share = b ? 0.5 : 1;
      a.x += nx * over * share;
      a.y += ny * over * share;
      if (b) ((b.x -= nx * over * share), (b.y -= ny * over * share));
      const rx = a.vx - (b ? b.vx : 0),
        ry = a.vy - (b ? b.vy : 0),
        vn = rx * nx + ry * ny,
        vt = rx * -ny + ry * nx;
      if (vn < 0) {
        const j = -vn * (vn < -90 ? 1.28 : 1) * share;
        a.vx += nx * j;
        a.vy += ny * j;
        if (b) ((b.vx -= nx * j), (b.vy -= ny * j));
        // (the first thing it falls on)
        for (const q of [a, b])
          if (q && !q.fell && vn < -60) {
            q.fell = true;
            lain = 0;
            jolt = Math.max(jolt, 0.45);
            sfx.note(TUNE[q.kind], 0.12);
          }
      }
      const rub = vt * 0.06 * share;
      a.vx += ny * rub;
      a.vy -= nx * rub;
      a.va += (vt / round(a) - a.va) * 0.12;
      if (b) {
        b.vx -= ny * rub;
        b.vy += nx * rub;
        b.va += (vt / round(b) - b.va) * 0.12;
      }
    };
    for (let n = 0; n < 5; n++) {
      for (let i = 0; i < bits.length; i++)
        for (let j = i + 1; j < bits.length; j++) {
          const a = bits[i],
            b = bits[j],
            dx = a.x - b.x,
            dy = a.y - b.y,
            q = Math.hypot(dx, dy) || 1,
            over = round(a) + round(b) - q;
          if (over > 0) hit(a, b, dx / q, dy / q, over);
        }
      for (const b of bits) {
        const o = round(b),
          w = half(b.y) - o,
          cap = lid.y - HOME[1] + o;
        if (b.x < -w) hit(b, null, 1, 0, -w - b.x);
        if (b.x > w) hit(b, null, -1, 0, b.x - w);
        if (b.y > -FOOT - o) hit(b, null, 0, -1, b.y + FOOT + o);
        // (the lid keeps it in)
        if (b.y < cap) ((b.y = cap), (b.vy = Math.max(0, b.vy)));
      }
    }
  };
  const step = dt => {
    time += dt;
    idle += dt;
    if (taken) {
      // lifted off the blender, for her to see
      taken.t += dt;
      const u = Math.min(1, taken.t / 0.45);
      gy = HOME[1] - 26 * (1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2);
      if (taken.t > 1.1) return finish();
    }
    lain += dt;

    /* the lid comes down its cord first, then the blender goes; it goes up again when it stands still */
    run = down1 || (bits.length && spin > 0) ? Math.max(run, 0.05) : Math.max(0, run - (lid.on ? dt : 0));
    const go = run > 0 && !taken && lid.fly <= 0 && !fly.length,
      // (full: it comes down by itself, and the button is bright)
      full = bits.length > 0 && !fly.length && can() && lain > 0.45;
    // (straws and umbrellas are out of it before the lid comes)
    if (go || full)
      for (const [, q] of sticks) {
        q.next = null;
        q.away = q.i != null;
      }
    const shutIt = spin > 0.25 || ((go || full) && sticks.every(([, q]) => q.i == null));
    if (lid.fly > 0) {
      // (up it goes on its cord, comes down and dances)
      lid.fly -= dt / 1.6;
      lid.v += ((LID - lid.y) * 60 - lid.v * 3) * dt;
      lid.y += lid.v * dt;
      lid.a = Math.sin(time * 15) * 0.5 * Math.max(0, lid.fly);
      lid.on = false;
    } else {
      // (out of the way of a straw or an umbrella)
      const to = shutIt ? HOME[1] - RIM * K : taken || sticks.some(([, q]) => q.i != null) ? -12 : LID;
      lid.y += (to - lid.y) * Math.min(1, dt * (go ? 24 : shutIt ? 11 : 8));
      lid.a *= 1 - Math.min(1, dt * 8);
      lid.v = 0;
      const on = shutIt && Math.abs(lid.y - to) < 4;
      if (on && !lid.on) sfx.click();
      lid.on = on;
    }
    const was = spin;
    spin += ((go && lid.on ? 1 : 0) - spin) * Math.min(1, dt * (go ? 7 : 5));
    if (spin < 0.01) spin = 0;
    turn += spin * dt * 16;
    if (was < 0.1 !== spin < 0.1) sfx.whirr?.(spin >= 0.1);

    /* whirled: the pieces get smaller and become juice, the colours mix, and it foams */
    if (spin > 0.3 && lid.on) {
      for (const b of bits) {
        const n = Math.ceil(b.left);
        b.left = Math.max(0, b.left - dt * spin * (WORTH / 1.7) * b.soft);
        for (let i = Math.ceil(b.left); i < n; i++) pour(d, b.kind);
      }
      bits = bits.filter(b => b.left > 0);
      mix(d, spin * dt * (bits.length ? 0.35 : 0.75));
      if (d.slices.length) d.fizz = Math.min(1, d.fizz + spin * dt * (bits.length ? 0.06 : 0.19));
      crab.up += dt * 6;
      if (d.fizz >= 1) (pop(), sfx.whirr?.(false));
    }
    for (rest += dt; rest >= H1; rest -= H1) tumble();
    slopV += (-slop * 130 - slopV * 5) * dt;
    slop = clamp(slop + slopV * dt, -0.3, 0.3);
    jolt = Math.max(0, jolt - dt * 4);
    for (let i = 0; i < 4; i++) hop[i] = Math.max(0, hop[i] - dt * 3.2);

    /* straws and umbrellas */
    for (const [what, q] of sticks) {
      // (one at a time in the air, or they fly through each other; going home, the umbrella first and the straw after it)
      const o = what === 'umb' ? stick.straw : stick.umb,
        free = q.away ? what === 'umb' || o.i == null || (o.dir < 0 && o.k < 0.4) : !o.dir;
      if (q.away && q.dir > 0) q.dir = -1;
      if (!q.dir && free && q.i != null && (q.away || q.next != null)) q.dir = -1;
      else if (!q.dir && free && q.i == null && q.next != null) {
        ((q.i = last[what] = q.next), (q.next = null), (q.k = 0), (q.dir = 1));
        sfx.swish();
      }
      if (q.dir > 0 && q.k === 1) q.dir = 0;
      if (q.dir) {
        d[what] = null;
        // (it folds up before it leaves)
        if (q.dir > 0 || what === 'straw' || q.open < 0.5) q.k = clamp(q.k + (q.dir * dt) / (q.dir > 0 ? 1 : 0.5), 0, 1);
        if (q.dir > 0 && q.k === 1) {
          q.dir = 0;
          q.still = 0;
          d[what] = q.i;
          slopV += what === 'straw' ? 2.2 : 0.8;
          jolt = Math.max(jolt, 0.35);
          sfx.click();
          if (what === 'umb') sfx.puff();
        } else if (q.dir < 0 && q.k === 0) {
          q.hop[q.i] = 0.35;
          q.i = null;
          q.dir = 0;
          q.away = false;
          sfx.click();
        }
      }
      q.still += dt;
      // (the umbrella springs open, a little too far, and back)
      const wide = q.i != null && !q.dir && q.still > 0.08 ? 1 : FOLDED;
      q.ov += ((wide - q.open) * 300 - q.ov * 15) * dt;
      q.open += q.ov * dt;
      for (let i = 0; i < 3; i++) q.hop[i] = Math.max(0, q.hop[i] - dt * 2.8);
    }
    if (later) ready();

    /* foam out of the top, some of it onto the crab */
    if (spout > 0) {
      spout -= dt / 0.9;
      for (let i = 0; i < 2; i++) {
        const c = Math.random() < 0.3 && d.slices.length ? colourOf(d.slices.at(-1)) : FOAM;
        drops.push({ x: (Math.random() - 0.5) * 60, y: gy - RIM * K, vx: (Math.random() - 0.5) * 300, vy: -260 - Math.random() * 300 * spout, r: 5 + Math.random() * 8, c }); // prettier-ignore
      }
      if (spout < 0.35 && !crab.hat && !crab.due) {
        crab.due = true;
        drops.push({ hat: true, x: 0, y: gy - RIM * K - 90, vx: CRAB.x / 0.6, vy: 60, r: 0 });
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const p = drops[i];
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.hat) {
        if (Math.abs(p.x - CRAB.x) < 6) ((p.x = CRAB.x), (p.vx = 0));
        if (p.y > CRAB.y - 56) {
          drops.splice(i, 1);
          crab.hat = 1;
          crab.t = 0;
          crab.due = false;
          crab.snap = 0.8;
          sfx.plop ? sfx.plop() : sfx.blub();
        }
      } else if (p.y > COUNTER + (p.r % 1) * 20) drops.splice(i, 1);
    }
    crab.snap = Math.max(0, crab.snap - dt);
    if (crab.hat && (crab.t += dt) > 9) blow();
  };

  /* ---------------- drawn ---------------- */
  const shade = (b = 5, y = 3) => {
    g.shadowColor = 'rgba(70,45,50,.3)';
    g.shadowBlur = b * k;
    g.shadowOffsetX = 2 * k;
    g.shadowOffsetY = y * k;
  };
  /** a sprite of `res` pixels a unit, its own point (ox, oy) at (0, 0) */
  const stamp = (cv, res, ox, oy) => g.drawImage(cv, -ox, -oy, cv.width / res, cv.height / res);
  const at = (px, py, a, s, fn) => {
    g.save();
    g.translate(px, py);
    g.rotate(a);
    g.scale(s, s);
    fn();
    g.restore();
  };
  /** straw or umbrella `i` with its foot at (x, y) */
  const oneStick = (what, i, x, y, a, open) =>
    at(x, y, a, STICKS[what].end[3], () => {
      shade(4, 2);
      if (what === 'straw') stamp(sprites.straw[i], 2, 40, 177);
      else stamp(sprites.umb[i][clamp(Math.round((open - 0.2) * 10), 0, OPENS.length - 1)], 2, 56, 126);
    });
  /** the one that is out of its jar; it swings a little after it has landed, and goes along with what is in the glass */
  const drawStick = (what, q, dy = 0) => {
    const [x, y, a] = wayOf(STICKS[what], q.i, q.k);
    oneStick(what, q.i, x, y + dy, a + (q.k === 1 ? Math.sin(q.still * 15) * 0.1 * Math.exp(-q.still * 5) + slop * 0.25 : 0), q.open);
  };
  const theGlass = (py, sx) =>
    at(0, py, 0, K, () => {
      g.scale(sx, 2 - sx);
      g.save();
      shade(4);
      shade();
      stamp(sprites.glass, 2.5, 68, 144);
      g.restore();
      // (in the glass: behind the juice and the foam)
      for (const [what, q] of sticks) if (q.i != null && q.k > 0.72) drawStick(what, q, -HOME[1]);
      const h = !lid.on && head(d, time);
      if (h) piece(g, FOAM, h, 0.8);
      // the blades, seen from the side: wide and narrow as they turn
      if (!taken) {
        const w = spin > 0.5 ? 26 : 8 + 16 * Math.abs(Math.cos(turn));
        ink(g, '#a9b4b8', U(C(-w, -FOOT - 9, 0, -FOOT - 4, 3.4), C(w, -FOOT - 9, 0, -FOOT - 4, 3.4), box(-4, -FOOT - 7, 8, 8, 2)));
      }
      drawJuice(g, d, { lean: slop, swirl: spin, t: time, shut: lid.on ? 1 : 0, paper: grain });
      for (const b of bits)
        at(b.x, b.y, b.a, round(b) / 16, () => {
          shade(3, 2);
          stamp(sprites.bits[b.kind], 3, 26, 26);
        });
      // (the glass is in front of them)
      stamp(sprites.front, 2.5, 68, 144);
    });
  /** the paper hand taps here */
  const point2 = (px, py) => {
    const c = (time % 1.3) / 1.3,
      push = c < 0.2 ? c / 0.2 : c < 0.35 ? 1 : Math.max(0, 1 - (c - 0.35) / 0.25);
    at(px + (1 - push) * 9, py + (1 - push) * 15, (1 - push) * 0.16 - 0.24, 1, () => (shade(), stamp(sprites.hand, 2, 26, 11)));
    return push;
  };
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'transparent';
    g.drawImage(wall, 0, 0);
    g.setTransform(k, 0, 0, k, (W / 2) * k, (HH - H) * k);
    const tight = lid.on ? clamp((d.fizz - 0.72) / 0.28, 0, 1) : 0,
      // the whole blender hums along, more so when there is nearly too much
      hum = Math.sin(time * 70) * (1.1 * spin + 1.6 * tight);
    // a piece springs out from behind its fruit, and comes down in front of everything
    const flying = up => {
      for (const f of fly)
        if (f.age && f.vy < 0 === up) at(f.x, HOME[1] + f.y, f.a, (BIT / 16) * Math.min(1, 0.6 + f.age * 3), () => (shade(4), stamp(sprites.bits[f.kind], 3, 26, 26)));
    };
    flying(true);
    // the fruit in its place, with a little jump when it gives a piece
    for (let i = 0; i < 4; i++)
{
      const h = clamp(hop[i], 0, 1) % 1;
      at(AT[i].x, AT[i].y - Math.sin(h * Math.PI) * 13, Math.sin(h * 6.28) * 0.06, AT[i].s, () => {
        shade();
        stamp(sprites.fruit[i], 2, ...FRUIT[i].at);
      });
    }
    // the crab: it dances along with the blender
    const f = crab.snap > 0 ? 0 : spin > 0.15 ? 1 + (Math.floor(crab.up) % 2) : 0,
      jump = spin > 0.15 ? Math.abs(Math.sin(crab.up * Math.PI)) * 5 : crab.snap > 0 ? Math.sin(crab.snap * 9) * 3 : 0;
    at(CRAB.x, CRAB.y - jump, 0, CRAB.s, () => {
      shade(5 / CRAB.s);
      stamp(sprites.crab[f], 1.2, ANIMALS2.krab.w / 2, ANIMALS2.krab.h - 8);
      if (crab.hat) at(0, -88, 0, 1.25, () => stamp(sprites.hat, 1.5, 65, 60));
    });
    // the straws and umbrellas in their jars, also the one that is just being lifted out
    for (const [what, q] of sticks) {
      STICKS[what].home.forEach(([hx, hy, ha], i) => {
        if (q.i !== i) oneStick(what, i, hx + Math.sin(ha) * 22 * Math.sin(q.hop[i] * Math.PI), hy - Math.cos(ha) * 22 * Math.sin(q.hop[i] * Math.PI), ha, FOLDED);
      });
      if (q.i != null && q.k <= 0.27) drawStick(what, q);
    }
    at(JAR.x, JAR.y, 0, JAR.s, () => (shade(5 / JAR.s), stamp(sprites.jar, 2, 56, 90)));
    at(CUP.x, CUP.y, 0, CUP.s, () => (shade(5 / CUP.s), stamp(sprites.cup, 2, 74, 86)));
    // the lid on its cord
    const cord = () => {
      line(g, '#c79a66', 2.4, [[0, -HH], [0, 16], [Math.sin(lid.a) * 46, lid.y - 50]]); // prettier-ignore
      at(hum, lid.y - tight * 3.5 * Math.abs(Math.sin(time * 41)), lid.a, 1.16, () => {
        shade();
        stamp(sprites.lid, 2, 62, 60);
      });
    };
    if (!lid.on) cord();
    // the blender: its foot, the glass on it, and the button. That one breathes while there is something whole to whirl
    const wants = bits.length && lid.on && spin < 0.1 && !taken,
      bright = can() && !fly.length,
      pressed = down1 || spin > 0.4,
      show = taken ? null : !can() ? (idle > (knows.fruit ? 5 : 2.2) ? 'fruit' : null) : wants && idle > (knows.knob ? 6 : 1.5) ? 'knob' : null;
    ink(g, 'rgba(50,25,25,.22)', E(0, COUNTER + 1, 80, 5));
    at(hum * 0.7, COUNTER, 0, 1, () => (shade(), stamp(sprites.foot, 2, 88, 96)));
    g.save();
    g.translate(hum, 0);
    theGlass(gy, 1 + Math.sin(jolt * 9) * 0.025 * jolt);
    g.restore();
    const push = show === 'knob' && (time % 1.3) / 1.3 < 0.45 ? 0.92 : 1;
    at(KNOB.x + hum * 0.7, KNOB.y + (pressed ? 2 : 0), turn, (pressed ? 0.9 : wants ? 1.05 + Math.sin(time * 6) * 0.07 : 1) * push, () => {
      shade(pressed ? 2 : 5, pressed ? 1 : 3);
      stamp(bright ? sprites.knob : sprites.dull, 2.5, 42, 42);
    });
    if (lid.on) cord();
    for (const [what, q] of sticks) if (q.i != null && q.k > 0.27 && q.k <= 0.72) drawStick(what, q);
    flying(false);
    for (const p of drops)
      if (p.hat) at(p.x, p.y, p.y * 0.02, 0.5, () => stamp(sprites.hat, 1.5, 65, 40));
      else piece(g, p.c, E(p.x, p.y, p.r, p.r * 0.9), 0.3);
    if (show === 'fruit') point2(AT[0].x + 6, AT[0].y - 34);
    if (show === 'knob') point2(KNOB.x + 8, KNOB.y + 2);
  }
  let was = performance.now();
  const loop = now => {
    if (shut) return;
    step(Math.min(0.04, (now - was) / 1000));
    was = now;
    if (shut) return;
    tick.classList.toggle('off', !d.slices.length || bits.length + fly.length > 0);
    draw();
    requestAnimationFrame(loop);
  };
  const esc = e => e.key === 'Escape' && close();
  function finish() {
    const made = d;
    close(true);
    o.done(made);
  }
  function close(done) {
    if (shut) return;
    shut = true;
    sfx.whirr?.(false);
    left = done === true ? null : { d, bits: [...bits, ...fly.map(f => ({ ...f, x: 0, y: -RIM, vx: 0, vy: 0, left: WORTH, at: 1, way: 1, soft: 1 }))] };
    veil.remove();
    removeEventListener('keydown', esc);
    removeEventListener('resize', size);
    // (given back now: Safari keeps a canvas nobody uses for many seconds)
    for (const q of [board, wall, ...Object.values(sprites).flat(2)]) q.width = q.height = 0;
    if (done !== true) sfx.page();
    if (o.closed) o.closed();
  }
  addEventListener('keydown', esc);
  addEventListener('resize', size);
  x.onclick = () => close();
  document.body.append(veil);
  size();
  requestAnimationFrame(loop);
  return {
    close,
    ready,
    /** (for the tests) where a point of the scene is on the screen */
    at: (px, py) => [((px + W / 2) / W) * innerWidth, ((py + HH - H) / HH) * innerHeight],
    state: () => ({ slices: d.slices.length, bits: bits.length, fly: fly.length, can: can(), lie: bits.map(b => [b.x, b.y, b.a]), top: Math.round(Math.min(0, ...bits.map(b => b.y - round(b)))), fast: Math.round(Math.max(0, ...bits.map(b => Math.hypot(b.vx, b.vy)))), unlike: +unlike(d).toFixed(2), fizz: +d.fizz.toFixed(2), colour: d.slices[0] && colourOf(d.slices[0]), spin: +spin.toFixed(2), lid: lid.on, hat: crab.hat, straw: d.straw, umb: d.umb }) // prettier-ignore
  };
}
