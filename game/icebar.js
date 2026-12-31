// Behind the counter of the ice cream house (fair-ice.js; docs/islands/regenboog-icecream.md): one paper scene over the whole screen, worked
// with one finger. No words, no order, nothing to get right. One rule: she carries the cone, and where she brings it something happens.
//   the taps      under a tap ice runs out as long as she holds the cone up there; further along the next flavour. Between two
//                 taps both run, wound together. A finger on the machine: the cone comes to that tap by itself
//   the pot       the cone turns over and goes head down into the warm chocolate, as deep as she pushes it
//   the shelf     sprinkles, cherries, wafers: dragged, they land where she lets go; a tap, and they come by themselves
//   the cones     another cone or a cup; the old one tumbles off
//   what is spilt the baby unicorn comes up from below the counter and licks it away
//   the tick      a round button: ready, o.done(ice). No hand or arm reaching in (creepy). Closing it: it stands there the next time
import { PAPER } from './kit.js';
import { cutout, piece, ink, line, E, C, P, S, U, TAU } from './cut.js';
import { babySpec, coatIndex } from './figures.js';
import { FLAVOURS, SHADE, BITS, TOPS, bit, fresh, flow, drawIce, drawCone, heightOf } from './icetable.js';

const CSS = `
#icetable{position:fixed;inset:0;z-index:10;background:#bfe0d8;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;animation:ibin .3s ease-out}
@keyframes ibin{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:none}}
#icetable>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:pointer}
.ib-x{position:absolute;top:10px;right:max(12px,env(safe-area-inset-right));width:48px;height:48px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
.ib-done{position:absolute;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border:0;padding:0;border-radius:50%;background:#9cc76b;box-shadow:0 5px 0 #739a49,0 9px 14px rgba(60,60,50,.22);display:grid;place-items:center;cursor:pointer;touch-action:none;transition:opacity .2s,filter .2s}
.ib-done svg{width:62%;pointer-events:none}
.ib-done:active{transform:translateY(2px)}
.ib-done.off{opacity:.45;filter:grayscale(.6)}
.ib-done.full{animation:ibfull 1.6s ease-in-out infinite}
@keyframes ibfull{0%,100%{transform:scale(1)}50%{transform:scale(1.1);filter:brightness(1.08) drop-shadow(0 0 9px #ffe08a)}}
.ib-p{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border:0;border-radius:50%;background:none;pointer-events:none}
`;
const X =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>',
  TICK =
    '<svg viewBox="0 0 48 48"><path d="M9 26l11 11L40 13" fill="none" stroke="#fcf8f1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// The scene's measure: 400 high, x = 0 in the middle, at least 940 wide.
const H = 400,
  WIDE = 940,
  // how large the ice cream is drawn
  K = 0.6,
  TAPS = FLAVOURS.map((_, i) => -225 + i * 78),
  SPOUT = 108,
  COUNTER = 352,
  POT = { x: -385, top: 286, half: 52 },
  // (the button that says it is ready, and how far to the right the cone goes)
  DONE = { x: 348, y: 264, s: 100 },
  FAR = 236,
  SHELF = 172,
  SHAKER = { x: 292, y: SHELF },
  KERS = { x: 362, y: SHELF },
  WAFEL = { x: 428, y: SHELF },
  CONES = [
    { x: -418, y: SHELF - 6, cone: 0 },
    { x: -346, y: SHELF - 6, cone: 1 }
  ],
  // (the stand the cone comes back to)
  HOME = -36,
  TUNE = [262, 294, 330, 392, 440, 523],
  RED = '#e2736f',
  RED2 = '#c65a58',
  CREAM = '#fcf4e2',
  WOOD = '#c4925f',
  CHOC = '#6b4030';
const box =
  (x, y, w, h, r = 0) =>
  g =>
    g.roundRect(x, y, w, h, r);

/** what each flavour is made of, on the knob of its tap */
const FRUIT = [
  g => {
    piece(g, '#e0525c', S([[-10, -6], [0, -10], [10, -6], [7, 5], [0, 13], [-7, 5]]), 0.3); // prettier-ignore
    piece(g, '#7fae58', P([[-8, -7], [-3, -6], [0, -13], [3, -6], [8, -7], [0, -2]]), 0.2); // prettier-ignore
    for (const [x, y] of [[-3, 0], [3, 1], [0, 5]]) ink(g, '#fbe6b8', E(x, y, 1, 1.5)); // prettier-ignore
  },
  g => {
    for (let i = 0; i < 5; i++)
      piece(g, '#fff8e4', E(Math.cos(i * 1.257 - 1.57) * 6.5, Math.sin(i * 1.257 - 1.57) * 6.5, 5, 5), 0.2);
    ink(g, '#eebb4d', E(0, 0, 3.6, 3.6));
  },
  g => {
    piece(g, '#5fae8c', S([[-11, 4], [-6, -8], [9, -11], [8, 3], [-3, 9]]), 0.3); // prettier-ignore
    line(g, '#d6f0e2', 1.6, [[-8, 5], [5, -6]]); // prettier-ignore
  },
  g => {
    piece(g, '#7a4c38', box(-10, -10, 20, 20, 3), 0.3);
    for (const [x, y] of [[-8, -8], [1, -8], [-8, 1], [1, 1]]) ink(g, '#96634a', box(x, y, 7, 7, 1.5)); // prettier-ignore
  },
  g => {
    piece(g, '#7f6cc4', E(-4, 3, 8, 8), 0.3);
    piece(g, '#9583d6', E(5, -2, 7.5, 7.5), 0.3);
    ink(g, '#5d4c9e', E(6, -4, 2.4, 2.4));
  },
  g => {
    piece(g, '#ee9a3c', E(0, 0, 11, 11), 0.3);
    ink(g, '#fbd595', E(0, 0, 8.6, 8.6));
    for (let i = 0; i < 6; i++) line(g, '#ee9a3c', 1.4, [[0, 0], [Math.cos(i * 1.047) * 8.6, Math.sin(i * 1.047) * 8.6]]); // prettier-ignore
  }
];
const shaker = g => {
  piece(g, '#8fc3e0', box(-20, -58, 40, 58, 8), 0.8);
  ink(g, CREAM, box(-20, -44, 40, 27));
  [[-10, -36, 0, 0.6], [2, -26, 1, 2], [11, -36, 4, 1.2]].forEach(b => g.colour && bit(g, ...b)); // prettier-ignore
  piece(g, RED, S([[-24, -54], [-17, -82], [17, -82], [24, -54]]), 0.8); // prettier-ignore
  for (const [x, y] of [[-8, -64], [0, -70], [8, -64]]) ink(g, CREAM, E(x, y, 2.6, 2.6)); // prettier-ignore
};
/** everything that never moves, drawn once: [w] wide, `k` pixels to a unit */
function room(W, HH, k) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(W * k);
  cv.height = Math.ceil(HH * k);
  const g = cv.getContext('2d'),
    L = -W / 2,
    up = HH - H;
  g.scale(k, k);
  g.translate(W / 2, up);
  g.colour = true;
  // the wall, in strips of two mint papers
  g.fillStyle = '#cfe9e2';
  g.fillRect(L, -up, W, HH);
  for (let x = Math.floor(L / 88) * 88; x < W / 2; x += 88) ink(g, '#c0e0d7', box(x, -up, 44, HH));
  // (behind the taps a sheet of its own, quiet: that is where one looks)
  piece(g, '#e9f3ec', box(-268, 60, 482, COUNTER - 60), 0.6);
  // two shelves on the wall
  for (const [x, w] of [
    [-466, 164],
    [246, 226]
  ]) {
    // prettier-ignore
    piece(g, '#a97748', box(x + 18, SHELF + 8, 10, 22, 3), 0.6);
    piece(g, '#a97748', box(x + w - 28, SHELF + 8, 10, 22, 3), 0.6);
    piece(g, WOOD, box(x, SHELF, w, 11, 4), 1.4);
  }
  // the counter, and tiles down its front
  piece(g, '#b27f4f', box(L - 10, COUNTER + 14, W + 20, 60), 0);
  for (let x = Math.floor(L / 40) * 40, i = 0; x < W / 2; x += 40, i++)
    ink(g, i % 2 ? RED : CREAM, box(x, COUNTER + 14, 40, 60));
  piece(g, WOOD, box(L - 10, COUNTER - 14, W + 20, 30), 2);
  ink(g, 'rgba(255,236,200,.45)', box(L, COUNTER - 14, W, 4));
  for (let x = L + 30; x < W / 2; x += 118) line(g, 'rgba(110,70,40,.25)', 1.6, [[x, COUNTER - 2], [x + 70, COUNTER - 1]]); // prettier-ignore
  // the machine: a red body on two posts, a tank with a window for every flavour
  for (const x of [-281, 209]) {
    piece(g, RED2, box(x, 60, 18, COUNTER - 58, 4), 1);
    piece(g, RED2, box(x - 12, COUNTER - 12, 42, 13, 5), 0.8);
  }
  if (up > 1) piece(g, RED2, box(-262, -up - 10, 452, up + 20), 0);
  piece(g, RED, box(-286, -14, 518, 108, 16), 2.4);
  piece(g, CREAM, box(-286, 64, 518, 7), 0.4);
  TAPS.forEach((x, i) => {
    piece(g, CREAM, box(x - 33, 2, 66, 56, 13), 0.8);
    ink(g, '#dff1ee', box(x - 28, 7, 56, 46, 9));
    g.save();
    g.beginPath();
    box(x - 28, 7, 56, 46, 9)(g);
    g.clip();
    for (const [dy, c] of [[0, SHADE[i]], [4, FLAVOURS[i]]]) // prettier-ignore
      ink(g, c, S([[x - 60, 80], [x - 60, 22 + dy], [x - 20, 17 + dy], [x - 4, 28 + dy], [x + 14, 18 + dy], [x + 60, 25 + dy], [x + 60, 80]])); // prettier-ignore
    ink(g, 'rgba(255,255,255,.5)', C(x - 19, 15, x - 19, 38, 2.6));
    g.restore();
    piece(g, '#e8dcc4', P([[x - 17, 90], [x + 17, 90], [x + 10, SPOUT - 2], [x + 5, SPOUT - 6], [x, SPOUT], [x - 5, SPOUT - 6], [x - 10, SPOUT - 2]]), 0.8); // prettier-ignore
  });
  // what stands ready on the shelves: a stack of cones and one of cups, a bowl of cherries, a glass of wafers
  for (const q of CONES)
    for (let i = 2; i >= 0; i--) {
      g.save();
      g.translate(q.x + (i - 1) * 3, q.y - 46 - i * 9 + (q.cone ? 0 : -10));
      if (!q.cone) g.scale(0.92, 0.92);
      g.scale(0.5, 0.5);
      g.shadowColor = 'rgba(70,45,50,.3)';
      g.shadowBlur = 5;
      g.shadowOffsetY = 3;
      drawCone(g, q.cone);
      g.restore();
    }
  // (the cones stand in a rack)
  piece(g, CREAM, box(CONES[0].x - 24, SHELF - 26, 48, 9, 3), 0.8);
  piece(g, CREAM, box(CONES[0].x - 22, SHELF - 18, 5, 18), 0.4);
  piece(g, CREAM, box(CONES[0].x + 17, SHELF - 18, 5, 18), 0.4);
  const put = (kind, x, y, s, a = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    TOPS[kind](g);
    g.restore();
  };
  for (const [x, y] of [[-15, -28], [13, -28], [-1, -38]]) put('kers', KERS.x + x, KERS.y + y, 0.68); // prettier-ignore
  piece(g, '#8fc3e0', S([[KERS.x - 32, SHELF - 30], [KERS.x + 32, SHELF - 30], [KERS.x + 17, SHELF], [KERS.x - 17, SHELF]]), 0.8); // prettier-ignore
  for (const [x, a] of [[-10, -0.2], [2, 0.03], [13, 0.25]]) put('wafel', WAFEL.x + x, SHELF - 34, 0.75, a); // prettier-ignore
  piece(g, '#f4a6c4', P([[WAFEL.x - 21, SHELF - 38], [WAFEL.x + 21, SHELF - 38], [WAFEL.x + 16, SHELF], [WAFEL.x - 16, SHELF]]), 0.8); // prettier-ignore
  // the inside of the pot
  piece(g, '#8f5a44', E(POT.x, POT.top, POT.half + 6, 13), 0.6);
  // paper
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = g.createPattern(PAPER, 'repeat');
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

/** what stood there when she left it, while the game is loaded */
let left = null,
  styled = false;

/** o: { sfx, done(ice), closed() }. Gives back { close, ready(), state(), at(x, y) }, or null when it is open */
export function openIceBar(o) {
  if (document.getElementById('icetable')) return null;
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
    x = el('button', 'ib-x shop-x'),
    tick = el('button', 'ib-done padcard');
  veil.id = 'icetable';
  x.innerHTML = X;
  tick.innerHTML = TICK;
  veil.append(board, tick, x);
  const g = board.getContext('2d');
  g.colour = true;
  let ice = left ? left.ice : fresh(0),
    f = left ? left.f : flow(ice),
    // the cone: where its mouth is, how far it is turned over (0..1), and how it swings behind her finger
    cx = HOME,
    cy = 0,
    vx = 0,
    over = 0,
    sway = 0,
    swayV = 0,
    deep = null,
    hold = null, // { dx, dy } to her finger, { at: [x, y] }
    pour = null, // { taps: [i, j?], on }
    carry = null, // a thing off the shelf: { kind, x, y, went, from, own }
    full = false,
    jolt = 0,
    said = 0,
    taken = null,
    shut = false,
    time = 0,
    W = WIDE,
    HH = H,
    k = 1,
    wall = null,
    can = null,
    stale = true;
  const blobs = [], // spilt on the counter: { x, c, s, t }
    rain = [],
    gone = [],
    drips = [],
    lever = TAPS.map(() => 0),
    baby = { x: 0, up: 0, goal: 0, wait: 0, c: null, lick: 0 };
  const sprites = {
    shaker: cutout(70, 100, c => (c.translate(35, 92), shaker(c)), PAPER, 3, 3),
    baby: (() => {
      const q = babySpec(coatIndex());
      return Object.assign(
        cutout(q.front.w || q.w, q.front.h || q.h, c => (q.front.draw || q.front)(c, 0), PAPER, 1.6, 5),
        { u: 1.6 }
      );
    })()
  };
  const rest = () => COUNTER - 10 - (ice.cone ? 92 : 126) * K,
    // (the mouth of the cone can go no higher: its ice is at the spout)
    high = () => SPOUT + 18 + heightOf(ice) * K;
  cy = rest();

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
    if (!can) can = document.createElement('canvas');
    can.width = Math.ceil(340 * K * k);
    can.height = Math.ceil(480 * K * k);
    stale = true;
    tick.style.setProperty('--s', DONE.s * u + 'px');
    [...pads, [DONE, tick]].forEach(([q, b]) => {
      b.style.left = (q.x + W / 2) * u + 'px';
      b.style.top = (q.y + HH - H) * u + 'px';
    });
  }
  const point = e => [(e.clientX / innerWidth) * W - W / 2, (e.clientY / innerHeight) * HH - (HH - H)];

  /* ---------------- the finger ---------------- */
  const near = (p, q, rx, ry, dy = 0) => Math.abs(p[0] - q.x) < rx && Math.abs(p[1] - q.y - dy) < ry;
  const change = cone => {
    if (ice.runs.length) gone.push({ ice, x: cx, y: cy, vx: 90, vy: -190, a: 0 });
    ice = fresh(cone);
    f = flow(ice);
    cx = HOME;
    cy = rest() - 40;
    full = false;
    stale = true;
    sfx.swish();
  };
  const ready = () => {
    if (taken) return;
    if (!ice.runs.length) return sfx.squeak();
    taken = { t: 0, x: cx, y: cy };
    hold = null;
    sfx.chime();
  };
  const down = p => {
    if (taken) return;
    full = false;
    for (const [q, kind] of [
      [SHAKER, 'strooi'],
      [KERS, 'kers'],
      [WAFEL, 'wafel']
    ])
      // prettier-ignore
      if (near(p, q, 34, 52, -36)) return void ((carry = { kind, x: p[0], y: p[1], went: 0, far: 0 }), sfx.pop());
    for (const q of CONES) if (near(p, q, 35, 56, -34)) return change(q.cone);
    const onIt = Math.abs(p[0] - cx) < 48 && p[1] > cy - heightOf(ice) * K - 24 && p[1] > SPOUT;
    hold = { at: p, dx: onIt ? cx - p[0] : 0, dy: onIt ? cy - p[1] : 0, up: !onIt && p[0] > POT.x + 75 };
    if (onIt) sfx.pop();
  };
  const move = p => {
    if (hold) hold.at = p;
    if (!carry) return;
    const d = Math.hypot(p[0] - carry.x, p[1] - carry.y);
    [carry.x, carry.y] = p;
    carry.far += d;
    if (carry.kind !== 'strooi' || carry.far < 14) return;
    carry.went += d;
    while (carry.went > 9) {
      carry.went -= 9;
      sprinkle(carry.x + (Math.random() - 0.5) * 26, carry.y + 8);
      if (Math.random() < 0.4) sfx.tick();
    }
  };
  const drop = () => {
    hold = null;
    full = false;
    const c = carry;
    carry = null;
    if (!c) return;
    if (c.kind === 'strooi') {
      if (c.far < 14) carry = { kind: 'strooi', own: 1.1, x: SHAKER.x, y: SHAKER.y - 40, went: 0, far: 99 };
      return;
    }
    // (a tap: it hops onto the top by itself. Let go anywhere else it falls)
    if (c.far < 14) rain.push({ top: c.kind, x: c.x, y: c.y, hop: 0, from: [c.x, c.y], a: 0 });
    else rain.push({ top: c.kind, x: c.x, y: c.y, vx: 0, vy: 0, a: 0 });
  };
  const sprinkle = (bx, by) => rain.push({ x: bx, y: by, vx: (Math.random() - 0.5) * 40, vy: 30, c: Math.floor(Math.random() * 5), a: Math.random() * 6, deep: Math.random() }); // prettier-ignore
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
  board.addEventListener('pointermove', e => e.pointerId === finger && move(point(e)));
  for (const n of ['pointerup', 'pointercancel'])
    board.addEventListener(n, e => {
      if (e.pointerId !== finger) return;
      finger = null;
      drop();
    });
  // (the controller goes from one part to the next: a press is a second or so of a finger there)
  const pads = [...TAPS.map(t => ({ x: t, y: 60 })), { x: POT.x, y: 300 }, ...CONES, SHAKER, KERS, WAFEL].map(
    q => {
      const b = el('button', 'ib-p padcard');
      b.onclick = () => {
        const p = [q.x, q.y === SHELF || q.cone != null ? q.y - 34 : q.y];
        down(p);
        setTimeout(drop, hold ? 900 : 0);
      };
      veil.append(b);
      return [q, b];
    }
  );

  /* ---------------- what happens ---------------- */
  /** a point of the scene in the ice cream's own measure */
  const own = (px, py) => {
    const a = over * Math.PI,
      X0 = (px - cx) / K,
      Y0 = (py - cy) / K;
    return [X0 * Math.cos(a) + Y0 * Math.sin(a), -X0 * Math.sin(a) + Y0 * Math.cos(a)];
  };
  const hits = (X0, Y0, r) => ice.runs.some(q => q.pts.some(p => Math.hypot(p[0] - X0, p[1] - Y0) < r));
  const spill = (bx, c, s = 0.35) => {
    const b = blobs.find(q => Math.abs(q.x - bx) < 26 && q.c === c && !q.eaten);
    if (b) ((b.s = Math.min(1.1, b.s + s * 0.15)), (b.t = 0));
    else blobs.push({ x: bx, c, s, t: 0 });
  };
  const step = dt => {
    time += dt;
    jolt = Math.max(0, jolt - dt * 2);
    pour = null;
    if (taken) {
      // out of its stand with a hop, and there it is: a moment to look at it
      taken.t += dt;
      const u = Math.min(1, taken.t / 0.4),
        e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
      over += (0 - over) * Math.min(1, dt * 14);
      sway *= Math.exp(-dt * 12);
      cx = taken.x + (HOME - taken.x) * e;
      cy = taken.y + (rest() - 24 - taken.y) * e;
      if (taken.t > 1.05) finish();
      return;
    }
    const was = cx,
      overPot = hold && !hold.up && cx < POT.x + 70;
    let tx = HOME,
      ty = rest();
    if (hold) {
      tx = Math.max(POT.x, Math.min(FAR, hold.at[0] + hold.dx));
      ty = hold.up ? high() : hold.at[1] + hold.dy;
      if (tx < POT.x + 70) tx = POT.x;
      ty = Math.max(ty, overPot || tx === POT.x ? 60 : high());
      if (over > 0.5) ty = Math.min(ty, POT.top - 16);
      else ty = Math.min(ty, rest());
    }
    over += ((overPot ? 1 : 0) - over) * Math.min(1, dt * 9);
    if (over < 0.002) over = 0;
    // (out of the pot she goes up first, and only then along)
    const stuck = over > 0.35 && !overPot && cy > 150;
    cx += (stuck ? 0 : tx - cx) * Math.min(1, dt * 15);
    cy += ((stuck ? 110 : ty) - cy) * Math.min(1, dt * (hold ? 15 : 9));
    vx = (cx - was) / Math.max(dt, 0.001);
    // it swings behind her finger, and is still again
    swayV += (-sway * 190 - swayV * 11 - vx * 0.13) * dt;
    sway = Math.max(-0.26, Math.min(0.26, sway + swayV * dt));

    /* the chocolate */
    const h = heightOf(ice);
    if (over > 0.85 && h) {
      // (how much of it is under)
      const under = (cy + (h + 20) * K - POT.top) / K;
      if (under > 6) {
        if (deep === null) sfx.blub();
        deep = Math.max(deep || 0, under);
      }
    }
    if (deep !== null && (over < 0.8 || cy + h * K < POT.top - 14)) {
      const y = Math.min(-4, -(h + 20 - deep));
      // (deeper than before: only the deepest counts)
      ice.dips = ice.dips.filter(d => d.n < ice.runs.length || d.y > y);
      if (!ice.dips.some(d => d.n === ice.runs.length)) ice.dips.push({ n: ice.runs.length, y });
      // (what stuck there is under the chocolate now)
      ice.bits = ice.bits.filter(b => b[1] > y);
      for (let i = 0; i < 6; i++)
        drips.push({ x: cx + (Math.random() - 0.5) * 40, y: cy + h * K * Math.random(), v: 0 });
      deep = null;
      stale = true;
      sfx.gulp();
    }

    /* the taps */
    if (hold && !overPot && over < 0.1 && (hold.up || cy < rest() - 7 || h > 200)) {
      const by = TAPS.map((t, i) => [Math.abs(t - cx), i]).sort((a, b) => a[0] - b[0]);
      if (by[0][0] < 42) {
        const two = by[1][0] - by[0][0] < 22,
          i = by[0][1],
          off = (TAPS[i] - cx) / K;
        pour = two
          ? { taps: [i, by[1][1]].sort((a, b) => a - b), x: 0 }
          : { taps: [i], x: Math.sign(off) * Math.max(0, Math.abs(off) - 8) * 0.8 };
        for (hold.owe = (hold.owe || 0) + dt; hold.owe > 1 / 60; hold.owe -= 1 / 60) {
          if (full) {
            // (it cannot get any higher: it runs down along the side)
            if (Math.random() < 0.035)
              drips.push({
                x: cx + (Math.random() < 0.5 ? -1 : 1) * (34 + Math.random() * 8),
                y: cy - h * K * 0.4,
                v: 0,
                c: i
              });
            continue;
          }
          const r = f.step(pour.taps[0], pour.x, 1 / 60, two ? pour.taps[1] : null);
          hold.on = r !== 'past';
          if (r === 'full') {
            full = true;
            jolt = 1;
            sfx.puff();
          } else if (r === 'past') spill(TAPS[i], i);
          else stale = true;
        }
        pour.on = hold.on ?? true;
        if (full) pour = null;
        else if ((said -= dt) < 0) {
          said = 0.14;
          sfx.note(TUNE[i] * (1 + Math.round((f.top() / 235) * 4) / 4));
        }
      }
    }
    lever.forEach((v, i) => (lever[i] += ((pour && pour.taps.includes(i) ? 1 : 0) - v) * Math.min(1, dt * 18)));

    /* the shaker, by itself */
    if (carry && carry.own) {
      carry.own -= dt;
      const to = [cx + Math.sin(time * 26) * 20, Math.max(56, cy - h * K - 62)],
        e = Math.min(1, dt * 11);
      carry.x += (to[0] - carry.x) * e;
      carry.y += (to[1] - carry.y) * e;
      if (carry.own < 0.8 && Math.random() < dt * 34)
        (sprinkle(carry.x + (Math.random() - 0.5) * 40, carry.y + 8), sfx.tick());
      if (carry.own <= 0) carry = null;
    }
    /* what falls */
    for (let i = rain.length - 1; i >= 0; i--) {
      const p = rain[i];
      if (p.hop != null) {
        p.hop = Math.min(1, p.hop + dt / 0.5);
        const last = f.last() || [0, 0],
          to = [cx + last[0] * K, cy - (h + 22) * K];
        p.x = p.from[0] + (to[0] - p.from[0]) * p.hop;
        p.y = p.from[1] + (to[1] - p.from[1]) * p.hop - Math.sin(p.hop * Math.PI) * 60;
        if (p.hop < 1) continue;
        p.hop = null;
        p.vx = p.vy = 0;
      }
      p.vy += 820 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.top) p.a += dt * 6;
      const [X0, Y0] = own(p.x, p.y);
      if (p.top) {
        if (hits(X0, Y0 + 14, 17)) {
          ice.tops.push([p.top, X0, Math.max(-262, Y0), Math.max(-0.5, Math.min(0.5, X0 / 90))]);
          if (ice.tops.length > 9) ice.tops.shift();
          rain.splice(i, 1);
          swayV += 1.6;
          stale = true;
          sfx.squeak();
          continue;
        }
      } else if (hits(X0, Y0, 13) && (p.stuck = (p.stuck || 0) + (p.vy * dt) / K) > p.deep * 130) {
        ice.bits.push([X0, Y0, p.c, p.a]);
        if (ice.bits.length > 140) ice.bits.shift();
        rain.splice(i, 1);
        stale = true;
        continue;
      }
      if (p.y > H + 40) rain.splice(i, 1);
    }
    for (let i = gone.length - 1; i >= 0; i--) {
      const p = gone[i];
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += dt * 2;
      if (p.y > 640) gone.splice(i, 1);
    }
    for (let i = drips.length - 1; i >= 0; i--) {
      const p = drips[i];
      p.v += 700 * dt;
      p.y += p.v * dt;
      if (p.y > (p.x < POT.x + POT.half ? POT.top : COUNTER)) {
        if (p.c != null) spill(p.x, p.c, 0.8);
        drips.splice(i, 1);
      }
    }

    /* the baby unicorn: something was spilt, and nobody is spilling now */
    for (const b of blobs) b.t += dt;
    baby.wait = Math.max(0, baby.wait - dt);
    const next = blobs.find(b => b.t > 0.5);
    if (!baby.goal && next && baby.up < 0.03) Object.assign(baby, { x: next.x, goal: 1, b: next, lick: 0, c: null });
    baby.up += (baby.goal - baby.up) * Math.min(1, dt * 7);
    if (baby.goal && baby.up > 0.85) {
      const n = Math.floor(baby.lick / 0.3);
      baby.lick += dt;
      if (Math.floor(baby.lick / 0.3) > n && baby.lick < 1.1) {
        sfx.lick();
        baby.c = baby.b.c;
        baby.b.s *= 0.6;
      }
      if (baby.lick > 1.1) {
        const at = blobs.indexOf(baby.b);
        if (at >= 0) blobs.splice(at, 1);
      }
      if (baby.lick > 1.7) baby.goal = 0;
    }
  };

  /* ---------------- drawn ---------------- */
  const sprite = (cv, u, sx, sy, a = 0) => {
    g.save();
    g.translate(sx, sy);
    g.rotate(a);
    g.shadowColor = 'rgba(70,45,50,.3)';
    g.shadowBlur = 5 * k;
    g.shadowOffsetY = 3 * k;
    g.drawImage(cv, -cv.width / u / 2, -cv.height / u, cv.width / u, cv.height / u);
    g.restore();
  };
  const theIce = () => {
    if (stale) {
      stale = false;
      const c = can.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, can.width, can.height);
      c.scale(K * k, K * k);
      c.translate(170, 332);
      drawIce(c, ice, { tip: !pour, rim: 6 });
    }
    g.save();
    g.translate(cx, cy);
    g.rotate(over * Math.PI);
    // (it bends from the cone's mouth up)
    g.transform(1, 0, sway * (1 - over), 1, 0, 0);
    g.shadowColor = 'rgba(70,45,50,.32)';
    g.shadowBlur = 6 * k;
    g.shadowOffsetX = 3 * k;
    g.shadowOffsetY = 4 * k;
    g.drawImage(can, -170 * K, -332 * K, 340 * K, 480 * K);
    g.restore();
  };
  let poured = false;
  function draw() {
    if (!!pour !== poured) ((poured = !!pour), (stale = true));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'transparent';
    g.drawImage(wall, 0, 0);
    g.setTransform(k, 0, 0, k, (W / 2 + Math.sin(jolt * 40) * 3 * jolt) * k, (HH - H) * k);
    // the knobs of the taps: down while the ice runs
    TAPS.forEach((t, i) => {
      piece(g, CREAM, C(t, 72, t, 76 + lever[i] * 7, 4.5), 0.5);
      piece(g, CREAM, E(t, 79 + lever[i] * 7, 16.5, 16.5), 0.9);
      g.save();
      g.translate(t, 79 + lever[i] * 7);
      FRUIT[i](g);
      g.restore();
    });
    if (!(carry && carry.kind === 'strooi')) sprite(sprites.shaker, 3, SHAKER.x, SHAKER.y + 5);
    const dipping = over > 0.3 && cx < POT.x + 60;
    if (dipping) {
      // (what is under the chocolate does not show)
      g.save();
      g.beginPath();
      g.rect(-W, -HH, 2 * W, HH + COUNTER - 16);
      g.clip();
      theIce();
      g.restore();
    }
    // the pot: its chocolate, and the front of it before what is in it
    piece(g, CHOC, E(POT.x, POT.top + 4, POT.half - 2, 9), 0);
    const ring = deep !== null ? Math.sin(time * 9) * 3 : 0;
    if (dipping) line(g, '#8a5642', 2.4, Array.from({ length: 13 }, (_, i) => [POT.x + Math.cos((i / 12) * Math.PI) * (34 + ring), POT.top + 6 + Math.sin((i / 12) * Math.PI) * 6])); // prettier-ignore
    piece(g, '#f2b65c', g => {
      g.moveTo(POT.x - POT.half - 6, POT.top);
      g.ellipse(POT.x, POT.top, POT.half + 6, 13, 0, Math.PI, 0, true);
      g.lineTo(POT.x + POT.half - 4, COUNTER - 6);
      g.quadraticCurveTo(POT.x, COUNTER + 8, POT.x - POT.half + 4, COUNTER - 6);
      g.closePath();
    }, 1.2); // prettier-ignore
    ink(g, CHOC, S([[POT.x + 8, POT.top + 12], [POT.x + 34, POT.top + 8], [POT.x + 31, POT.top + 34], [POT.x + 24, POT.top + 24], [POT.x + 16, POT.top + 42], [POT.x + 10, POT.top + 24]])); // prettier-ignore
    ink(g, 'rgba(255,255,255,.35)', C(POT.x - 38, POT.top + 22, POT.x - 34, COUNTER - 22, 3));
    // what is spilt
    for (const b of blobs) {
      const s = b.s;
      piece(g, SHADE[b.c], E(b.x, COUNTER - 3, 34 * s, 9 * s), 0.5);
      piece(g, FLAVOURS[b.c], U(E(b.x, COUNTER - 6, 30 * s, 8 * s), E(b.x - 4, COUNTER - 12 * s, 16 * s, 9 * s)), 0);
    }
    for (const p of gone) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.scale(K, K);
      drawIce(g, p.ice, { rim: 6 });
      g.restore();
    }
    // the ice that runs out: behind what lies there already, in ridges
    if (pour) {
      const [lx, ly] = f.last() || [0, 0];
      g.save();
      g.beginPath();
      g.rect(-W, SPOUT - 4, 2 * W, H);
      g.clip();
      for (const i of pour.taps) {
        const t = TAPS[i],
          end = pour.on
            ? [cx + (lx + (pour.taps.length > 1 ? Math.sign(t - cx) * 6 : 0)) * K, cy + ly * K]
            : [t, COUNTER - 4],
          wide = pour.taps.length > 1 ? 13 : 21;
        g.lineCap = 'round';
        for (const [w, c, dx] of [
          [wide, SHADE[i], 1],
          [wide - 3.5, FLAVOURS[i], 0],
          [2, 'rgba(255,255,255,.4)', -4]
        ]) {
          // prettier-ignore
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(t + dx, SPOUT - 5);
          g.quadraticCurveTo(t + dx, (SPOUT + end[1]) / 2, end[0] + dx, end[1]);
          g.stroke();
        }
      }
      g.restore();
    }
    piece(g, '#a97748', E(HOME, COUNTER - 24, 25, 6), 0.4);
    if (!dipping) theIce();
    // (the stand's front, before the cone's tip)
    piece(g, WOOD, g => {
      g.moveTo(HOME - 25, COUNTER - 24);
      g.ellipse(HOME, COUNTER - 24, 25, 6, 0, Math.PI, 0, true);
      g.lineTo(HOME + 30, COUNTER + 2);
      g.quadraticCurveTo(HOME, COUNTER + 8, HOME - 30, COUNTER + 2);
      g.closePath();
    }, 0.9); // prettier-ignore
    for (const p of drips)
      piece(g, p.c == null ? CHOC : FLAVOURS[p.c], E(p.x, p.y, p.c == null ? 3.4 : 6, p.c == null ? 5 : 9), 0);
    for (const p of rain) {
      g.save();
      g.translate(p.x, p.y);
      g.scale(K, K);
      if (p.top) TOPS[p.top](g);
      else bit(g, 0, 0, p.c, p.a);
      g.restore();
    }
    // the baby unicorn, from below the counter
    if (baby.up > 0.02) {
      const s = sprites.baby,
        tall = 190,
        u = s.height / tall,
        top = H + 8 - baby.up * 148,
        bob = baby.goal && baby.up > 0.85 ? Math.abs(Math.sin(baby.lick * 10)) * 5 : 0;
      sprite(s, u, baby.x, top + tall - bob);
      // (her tongue, in the colour of what she licks)
      if (baby.c != null && baby.up > 0.6) {
        const y = top + 121 - bob,
          l = 9 + bob * 1.4;
        piece(g, '#e98fa6', g => g.roundRect(baby.x - 6, y, 12, l + 4, [2, 2, 6, 6]), 0.4);
        ink(g, FLAVOURS[baby.c], g => g.roundRect(baby.x - 6, y + l * 0.4, 12, l * 0.6 + 4, [2, 2, 6, 6]));
      }
    }
    if (carry) {
      if (carry.kind === 'strooi') {
        g.save();
        g.translate(carry.x, carry.y - 26);
        g.rotate(Math.PI - 0.25 + Math.sin(carry.own ? time * 26 : carry.far * 0.09) * 0.16);
        g.drawImage(sprites.shaker, -35, -48, 70, 100);
        g.restore();
      } else {
        g.save();
        g.translate(carry.x, carry.y);
        g.shadowColor = 'rgba(70,45,50,.3)';
        g.shadowBlur = 5 * k;
        g.shadowOffsetY = 4 * k;
        TOPS[carry.kind](g);
        g.restore();
      }
    }
  }
  let was = performance.now();
  const loop = now => {
    if (shut) return;
    step(Math.min(0.05, (now - was) / 1000));
    was = now;
    if (shut) return;
    const tall = heightOf(ice);
    tick.classList.toggle('off', !ice.runs.length);
    tick.classList.toggle('full', tall > 170 && !taken);
    draw();
    requestAnimationFrame(loop);
  };
  const esc = e => e.key === 'Escape' && close();
  function finish() {
    const made = ice;
    close(true);
    o.done(made);
  }
  function close(done) {
    if (shut) return;
    shut = true;
    left = done === true ? null : { ice, f };
    veil.remove();
    removeEventListener('keydown', esc);
    removeEventListener('resize', size);
    // (given back now: Safari keeps a canvas nobody uses for many seconds)
    for (const q of [board, wall, can, ...Object.values(sprites)]) q.width = q.height = 0;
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
    state: () => ({ cx: Math.round(cx), cy: Math.round(cy), top: Math.round(heightOf(ice)), runs: ice.runs.length, twist: ice.runs.filter(r => r.c2 != null).length, bits: ice.bits.length, dips: ice.dips.length, tops: ice.tops.length, blobs: blobs.length, baby: +baby.up.toFixed(1) }) // prettier-ignore
  };
}
