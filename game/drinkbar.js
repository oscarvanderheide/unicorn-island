// Behind the beach bar (docs/islands/strand-drinks-plan.md): one paper scene over the whole screen, looking out over the sand to the sea.
// No words, no order, nothing to get right. One rule: what she drops in gives the colour, and shaking makes it fizz.
//   the fruit     a tap: it hops over the glass, squeezes itself out and hops back. Its juice lies on top, a layer of its own; four and it is full
//   the glass     picked up and shaken: half a coconut drops on as a lid, the layers run into each other and really mix, and it foams.
//                 A tap on it is one short shake, by itself
//   too much      pop: the lid flies up on its cord, foam spouts out, and the crab has a hat of it. A little less is left
//   straws, umbrellas   a tap, and one goes in; the next tap, the next one
//   the empty glass       begin again
//   the tick      a round button: ready, o.done(drink). Closing it: the drink stands there the next time
import { PAPER } from './kit.js';
import { cutout, piece, ink, line, E, C, P, U } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { FRUIT, FULL, EACH, RIM, FOAM, colourOf, fresh, pour, mix, unlike, surface, head, drawGlass, drawJuice, drawLid, drawStraw, drawUmb, straws, umbs } from './owndrink.js'; // prettier-ignore

const CSS = `
#drinkbar{position:fixed;inset:0;z-index:10;background:#bfe3ea;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;animation:dbin .3s ease-out}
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
  // how large the glass is drawn, and where it stands
  K = 1.1,
  HOME = [-6, COUNTER - 2],
  // the lid hangs here on its cord, its underside
  LID = 92,
  // (x, y, size, how far a finger may be beside it, how far above its foot its middle is)
  AT = [
    { x: -384, y: COUNTER, s: 0.84, rx: 68, ry: 46, up: 40 },
    { x: -258, y: COUNTER, s: 0.84, rx: 50, ry: 84, up: 78 },
    { x: -157, y: COUNTER, s: 0.8, rx: 48, ry: 62, up: 56 },
    { x: -398, y: 138, s: 1.05, rx: 78, ry: 62, up: 30 }
  ],
  CRAB = { x: 94, y: COUNTER + 2, s: 0.44 },
  JAR = { x: 164, y: COUNTER, s: 0.72 },
  CUP = { x: 238, y: COUNTER, s: 0.66 },
  NEW = { x: 318, y: COUNTER },
  DONE = { x: 412, y: 226, s: 100 },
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
  // the jar of straws, the coconut with umbrellas, the empty glass
  stamp({ w: 120, h: 200, draw(q) {
    q.translate(60, 190);
    for (const [i, x, a] of [[0, -18, -0.14], [1, 0, 0], [2, 18, 0.12]]) { const q2 = [x + Math.sin(a) * 150, -Math.cos(a) * 150]; piece(q, FOAM, C(x, -20, ...q2, 6), 0.5); for (let n = 0; n < 5; n++) ink(q, straws[i], C(x + (q2[0] - x) * (0.5 + n * 0.1), -20 + (q2[1] + 20) * (0.5 + n * 0.1), x + (q2[0] - x) * (0.545 + n * 0.1), -20 + (q2[1] + 20) * (0.545 + n * 0.1), 6)); } // prettier-ignore
    piece(q, '#9ed9cf', P([[-44, -76], [44, -76], [34, 0], [-34, 0]])); // prettier-ignore
    piece(q, '#7cc0b4', C(-44, -74, 44, -74, 5), 0.4);
    q.translate(-60, -190);
  } }, JAR.x - 60 * JAR.s, JAR.y - 190 * JAR.s, JAR.s); // prettier-ignore
  stamp({ w: 190, h: 190, draw(q) {
    for (const [i, x, a] of [[0, 62, -0.4], [2, 96, 0], [1, 130, 0.4]]) { q.save(); q.translate(x, 130); q.rotate(a); drawUmb(q, i); q.restore(); } // prettier-ignore
    piece(q, '#8d6a48', P([[35, 110], [44, 150], [68, 175], [96, 181], [124, 175], [148, 150], [157, 110]])); // prettier-ignore
    piece(q, '#f4ecdc', C(36, 110, 156, 110, 6), 0.5);
  } }, CUP.x - 96 * CUP.s, CUP.y - 181 * CUP.s, CUP.s); // prettier-ignore
  stamp({ w: 110, h: 176, draw: q => { q.save(); q.translate(55, 166); drawGlass(q); q.restore(); } }, NEW.x - 55 * 0.6, NEW.y - 166 * 0.6, 0.6); // prettier-ignore
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.8;
  g.fillStyle = g.createPattern(PAPER, 'repeat');
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

/** what stood there when she left it, while the game is loaded */
let left = null,
  styled = false;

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
  let d = left || fresh(),
    // the glass: where its foot is, how fast it goes, how far it leans, and what is in it: how far that leans behind, how wild it whirls
    gx = HOME[0],
    gy = HOME[1],
    vx = 0,
    vy = 0,
    lean = 0,
    leanV = 0,
    slop = 0,
    slopV = 0,
    swirl = 0,
    dir = 0,
    hold = null, // { at, dx, dy, far }
    self = 0, // a shake by itself, after a tap: seconds to go
    jobs = [], // fruit on its way: { kind, t, n }
    lid = { y: LID, v: 0, x: HOME[0], a: 0, on: false, fly: 0 },
    spout = 0,
    old = null, // the glass that goes: { d, x, v }
    putIn = null, // { what, i, t }
    crab = { hat: 0, t: 0, up: 0, snap: 0 },
    taken = null,
    shut = false,
    time = 0,
    W = WIDE,
    HH = H,
    k = 1,
    wall = null;
  const drops = []; // loose bits of juice and foam: { x, y, vx, vy, r, c, foam }
  const card = (D, res = 2, border = 5) => cutout(D.w, D.h, D.draw, PAPER, res, border);
  const sprites = {
    fruit: FRUIT.map(D => card({ w: D.w, h: D.h, draw: q => (q.save(), q.translate(...D.at), D.draw(q), q.restore()) })),
    glass: card({ w: 110, h: 176, draw: q => (q.save(), q.translate(55, 166), drawGlass(q), q.restore()) }, 2.5),
    lid: card({ w: 124, h: 76, draw: q => (q.save(), q.translate(62, 60), drawLid(q), q.restore()) }),
    straw: straws.map((_, i) => card({ w: 80, h: 214, draw: q => (q.save(), q.translate(30, 200), drawStraw(q, i), q.restore()) })),
    umb: umbs.map((_, i) => card({ w: 104, h: 136, draw: q => (q.save(), q.translate(52, 124), drawUmb(q, i), q.restore()) })),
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
  const full = () => d.slices.length + jobs.reduce((n, j) => n + (j.skip ? 0 : EACH - j.n), 0) >= FULL;

  /* ---------------- the finger ---------------- */
  const near = (p, q, rx, ry, up = 0) => Math.abs(p[0] - q.x) < rx && Math.abs(p[1] - q.y + up) < ry;
  const again = () => {
    if (jobs.length) return;
    if (d.slices.length || d.straw != null || d.umb != null) old = { d, x: gx, y: gy, v: 120 };
    d = fresh();
    [gx, gy] = [HOME[0], HOME[1] - 70];
    vy = 0;
    sfx.swish();
  };
  const ready = () => {
    if (taken || jobs.length) return;
    if (!d.slices.length) return sfx.squeak();
    taken = { t: 0, x: gx, y: gy };
    hold = null;
    self = 0;
    sfx.chime();
  };
  const down = p => {
    if (taken) return;
    // (the glass goes before what stands behind it)
    if (Math.abs(p[0] - gx) < 62 && p[1] > gy - RIM * K - 34 && p[1] < gy + 22) {
      hold = { at: p, dx: gx - p[0], dy: gy - p[1], far: 0, t: 0 };
      self = 0;
      return sfx.pop();
    }
    const i = AT.findIndex(q => near(p, q, q.rx, q.ry, q.up));
    if (i >= 0) {
      if (jobs.length < 4) jobs.push({ kind: i, t: 0, n: 0, skip: full() });
      return sfx.pop();
    }
    if (near(p, CRAB, 44, 40, 22)) {
      crab.snap = 0.7;
      if (crab.hat) blow();
      return sfx.click();
    }
    for (const [q, what, list] of [[JAR, 'straw', straws], [CUP, 'umb', umbs]]) // prettier-ignore
      if (near(p, q, 40, 74, 56)) {
        if (!putIn) putIn = { what, i: d[what] == null ? 0 : (d[what] + 1) % list.length, t: 0, from: [q.x, q.y - 60] };
        return sfx.pop();
      }
    if (near(p, NEW, 40, 58, 46)) again();
  };
  const move = p => {
    if (!hold) return;
    hold.far += Math.hypot(p[0] - hold.at[0], p[1] - hold.at[1]);
    hold.at = p;
  };
  const drop = () => {
    // (only a tap: it gives itself one short shake)
    if (hold && hold.far < 12 && hold.t < 0.4) self = 0.75;
    hold = null;
  };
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
  // (the controller goes from one part to the next)
  const pads = [...AT.map(q => ({ x: q.x, y: q.y - q.up })), { x: HOME[0], y: HOME[1] - 80 }, ...[JAR, CUP, NEW].map(q => ({ x: q.x, y: q.y - 50 }))].map(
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
    swirl = 1;
    self = 0;
    d.slices.length = Math.max(EACH / 2, d.slices.length - 5);
    (sfx.cork || sfx.boing || sfx.pop)();
    sfx.puff();
    setTimeout(() => shut || sfx.giggle(), 750);
  };
  const step = dt => {
    time += dt;
    const was = [gx, gy];
    if (taken) {
      taken.t += dt;
      const u = Math.min(1, taken.t / 0.4),
        e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
      gx = taken.x + (HOME[0] - taken.x) * e;
      gy = taken.y + (HOME[1] - 30 - taken.y) * e;
      if (taken.t > 1.05) return finish();
    } else if (hold) {
      hold.t += dt;
      // (close behind her finger, or a quick shake would be half lost)
      const e = 1 - Math.exp(-dt * 34);
      gx += (clamp(hold.at[0] + hold.dx, -350, 350) - gx) * e;
      gy += (clamp(hold.at[1] + hold.dy, 212, HOME[1]) - gy) * e;
    } else if (self > 0) {
      self -= dt;
      const a = Math.min(1, self * 4);
      gx = HOME[0] + Math.sin(time * 27) * 24 * a;
      gy = HOME[1] - 26 * a;
    } else {
      const e = 1 - Math.exp(-dt * 10);
      gx += (HOME[0] - gx) * e;
      gy += (HOME[1] - gy) * e;
    }
    const nx = (gx - was[0]) / Math.max(dt, 0.001),
      ny = (gy - was[1]) / Math.max(dt, 0.001),
      ax = nx - vx;
    vx = nx;
    vy = ny;
    const wild = clamp((Math.hypot(vx, vy) - 240) / 900, 0, 1.3),
      shaking = (hold || self > 0) && wild > 0 && d.slices.length > 0;
    // it leans behind her finger, and what is in it goes on when the glass stops
    leanV += (-lean * 210 - leanV * 15 + vx * 0.16) * dt;
    lean = clamp(lean + leanV * dt, -0.42, 0.42);
    slopV += (-slop * 130 - slopV * 5) * dt - ax * 0.0035;
    slop = clamp(slop + slopV * dt, -0.5, 0.5);
    swirl += ((shaking ? Math.min(1, 0.25 + wild) : 0) - swirl) * Math.min(1, dt * (shaking ? 9 : 2.6));

    /* the lid comes down its cord when the glass is picked up, and goes up again when it stands */
    const lifted = !!d.slices.length && !taken && !jobs.length && lid.fly <= 0 && ((hold && (hold.far > 12 || hold.t > 0.25)) || self > 0);
    if (lid.fly > 0) {
      // (up it goes on its cord, comes down and dances)
      lid.fly -= dt / 1.6;
      lid.v += ((LID - lid.y) * 60 - lid.v * 3) * dt;
      lid.y += lid.v * dt;
      lid.x += (HOME[0] - lid.x) * Math.min(1, dt * 5);
      lid.a = Math.sin(time * 15) * 0.5 * Math.max(0, lid.fly);
    } else {
      const to = lifted ? [gx + Math.sin(lean) * RIM * K, gy - Math.cos(lean) * RIM * K] : [HOME[0], LID],
        e = lid.on && lifted ? 1 : Math.min(1, dt * (lifted ? 22 : 7));
      lid.x += (to[0] - lid.x) * e;
      lid.y += (to[1] - lid.y) * e;
      lid.a += ((lifted ? lean : 0) - lid.a) * e;
      lid.v = 0;
      const on = lifted && Math.abs(lid.y - to[1]) < 5;
      if (on && !lid.on) sfx.click();
      lid.on = on;
    }

    /* shaken */
    if (shaking) {
      mix(d, wild * dt * 2.2);
      d.fizz = Math.min(1, d.fizz + wild * dt * 0.34);
      crab.up += dt * 7;
      const s = Math.sign(vx);
      if (s && s !== dir && Math.abs(vx) > 240) {
        dir = s;
        // (the more fizz, the higher it sounds)
        sfx.note(260 + d.fizz * 520, 0.06);
      }
      if (d.fizz >= 1 && lid.on) pop();
    }

    /* fruit: over the glass, squeezed out, and back to its place */
    const j = jobs[0];
    if (j) {
      const was2 = j.t;
      j.t += dt * (jobs.length > 1 ? 1.5 : 1);
      if (j.skip) {
        if (was2 < 0.4 && j.t >= 0.4) (sfx.squeak(), (leanV += 2.4));
        if (j.t > 0.85) jobs.shift();
      } else {
        if (was2 < 0.4 && j.t >= 0.4) sfx.blub();
        const want = clamp(Math.floor(((j.t - 0.5) / 0.55) * EACH), 0, EACH);
        while (j.n < want) {
          // (fruit in a mixed drink: a little less fizz)
          j.n++;
          pour(d, j.kind);
          d.fizz *= 0.985;
          if (j.n % 2) sfx.note(TUNE[j.kind] * (1 + (j.n / EACH) * 0.5), 0.09);
          slopV += (Math.random() - 0.5) * 1.6;
        }
        if (j.t > 1.5) jobs.shift();
      }
    }

    /* a straw or an umbrella */
    if (putIn) {
      putIn.t += dt / 0.45;
      if (putIn.t >= 1) {
        d[putIn.what] = putIn.i;
        putIn = null;
        leanV += 1.6;
        sfx.click();
      }
    }

    /* foam out of the top, some of it onto the crab */
    if (spout > 0) {
      spout -= dt / 0.9;
      for (let i = 0; i < 2; i++) {
        const c = Math.random() < 0.3 && d.slices.length ? colourOf(d.slices.at(-1)) : FOAM;
        drops.push({ x: gx + Math.sin(lean) * RIM * K + (Math.random() - 0.5) * 40, y: gy - RIM * K, vx: (Math.random() - 0.5) * 300, vy: -260 - Math.random() * 300 * spout, r: 5 + Math.random() * 8, c }); // prettier-ignore
      }
      if (spout < 0.35 && !crab.hat && !crab.due) {
        crab.due = true;
        drops.push({ hat: true, x: gx, y: gy - RIM * K - 120, vx: (CRAB.x - gx) / 0.6, vy: 60, r: 0 });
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
    if (old) {
      old.v += 900 * dt;
      old.x += old.v * dt;
      if (old.x > W) old = null;
    }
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
  const fruit = (i, px, py, sx = 1, sy = 1, a = 0) =>
    at(px, py, a, AT[i].s, () => {
      g.scale(sx, sy);
      shade();
      stamp(sprites.fruit[i], 2, ...FRUIT[i].at);
    });
  const theGlass = (q, px, py, a, live) =>
    at(px, py, a, K, () => {
      g.save();
      shade(4);
      if (q.straw != null) at(20, -10, 0, 1, () => stamp(sprites.straw[q.straw], 2, 30, 200));
      if (q.umb != null) at(-20, -88, -0.35, 1, () => stamp(sprites.umb[q.umb], 2, 52, 124));
      const h = (!live || !lid.on) && head(q, time);
      if (h) piece(g, FOAM, h, 0.8);
      shade();
      stamp(sprites.glass, 2.5, 55, 166);
      g.restore();
      // (the lid holds the foam down: it shivers when there is nearly too much)
      drawJuice(g, q, { lean: live ? a + slop : 0, swirl: live ? swirl : 0, t: time, shut: live && lid.on ? 1 : 0, paper: grain });
    });
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'transparent';
    g.drawImage(wall, 0, 0);
    g.setTransform(k, 0, 0, k, (W / 2) * k, (HH - H) * k);
    const tight = lid.on ? clamp((d.fizz - 0.72) / 0.28, 0, 1) : 0,
      shiver = Math.sin(time * 60) * 2.2 * tight;
    // the fruit in its place
    const j = jobs[0];
    for (let i = 0; i < 4; i++) if (!j || j.kind !== i) fruit(i, AT[i].x, AT[i].y + (i === 3 ? 0 : 1));
    // the crab: it dances along with the shaking
    const f = crab.snap > 0 ? 0 : swirl > 0.15 ? 1 + (Math.floor(crab.up) % 2) : 0,
      hop = swirl > 0.15 ? Math.abs(Math.sin(crab.up * Math.PI)) * 5 : crab.snap > 0 ? Math.sin(crab.snap * 9) * 3 : 0;
    at(CRAB.x, CRAB.y - hop, 0, CRAB.s, () => {
      shade(5 / CRAB.s);
      stamp(sprites.crab[f], 1.2, ANIMALS2.krab.w / 2, ANIMALS2.krab.h - 8);
      if (crab.hat) at(0, -88, 0, 1.25, () => stamp(sprites.hat, 1.5, 65, 60));
    });
    // the lid on its cord
    const cord = () => {
      line(g, '#c79a66', 2.4, [[lid.x, -HH], [lid.x, 16], [lid.x + Math.sin(lid.a) * 46, lid.y - 46 * K]]); // prettier-ignore
      at(lid.x + shiver, lid.y - tight * 3 * Math.abs(Math.sin(time * 41)), lid.a, K, () => {
        shade();
        stamp(sprites.lid, 2, 62, 60);
      });
    };
    if (!lid.on) cord();
    if (old) theGlass(old.d, old.x, old.y, 0.1, false);
    if (gy > HOME[1] - 120) ink(g, 'rgba(50,25,25,.22)', E(gx, COUNTER + 1, 40, 5));
    theGlass(d, gx + shiver * 0.5, gy, lean, true);
    if (lid.on) cord();
    if (putIn) {
      const u = Math.min(1, putIn.t),
        straw = putIn.what === 'straw',
        to = straw ? [gx + 20 * K, gy - 10 * K] : [gx - 20 * K, gy - 88 * K],
        high = u < 0.7 ? u / 0.7 : 1,
        px = putIn.from[0] + (to[0] - putIn.from[0]) * high,
        py = u < 0.7 ? putIn.from[1] + (to[1] - 130 - putIn.from[1]) * high - Math.sin(high * 3.14) * 30 : to[1] - 130 * (1 - (u - 0.7) / 0.3);
      at(px, py, straw ? 0 : -0.35, K, () => (shade(4), straw ? stamp(sprites.straw[putIn.i], 2, 30, 200) : stamp(sprites.umb[putIn.i], 2, 52, 124)));
    }
    // the fruit that is on its way
    if (j) {
      const q = AT[j.kind],
        over = [gx, gy - RIM * K - 8],
        ease = u => u * u * (3 - 2 * u),
        go = u => [q.x + (over[0] - q.x) * ease(u), q.y + (over[1] - q.y) * ease(u) - Math.sin(u * Math.PI) * 46];
      let p,
        sx = 1,
        sy = 1;
      if (j.skip) p = go(j.t < 0.42 ? j.t / 0.42 : Math.max(0, 1 - (j.t - 0.42) / 0.42));
      else if (j.t < 0.42) p = go(j.t / 0.42);
      else if (j.t < 1.1) {
        // squeezed: flat and wide, twice
        p = over;
        const u = (j.t - 0.42) / 0.68,
          s = Math.sin(u * Math.PI) * (0.3 + 0.06 * Math.sin(u * 19));
        sy = 1 - s;
        sx = 1 + s * 0.5;
        const c = colourOf([0, 1, 2, 3].map(i => +(i === j.kind)));
        if (u > 0.08 && u < 0.95) {
          const low = gy + surface(d) * K;
          piece(g, c, C(gx, over[1] - 6, gx + Math.sin(time * 30) * 1.5, low, 9 * Math.sin(u * Math.PI) + 2), 0);
        }
      } else p = go(Math.max(0, 1 - (j.t - 1.1) / 0.4));
      fruit(j.kind, p[0], p[1], sx, sy, j.t < 0.42 ? j.t * 0.4 : 0);
    }
    for (const p of drops)
      if (p.hat) at(p.x, p.y, p.y * 0.02, 0.5, () => stamp(sprites.hat, 1.5, 65, 40));
      else piece(g, p.c, E(p.x, p.y, p.r, p.r * 0.9), 0.3);
  }
  let was = performance.now();
  const loop = now => {
    if (shut) return;
    step(Math.min(0.04, (now - was) / 1000));
    was = now;
    if (shut) return;
    tick.classList.toggle('off', !d.slices.length);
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
    left = done === true ? null : d;
    veil.remove();
    removeEventListener('keydown', esc);
    removeEventListener('resize', size);
    // (given back now: Safari keeps a canvas nobody uses for many seconds)
    for (const q of [board, wall, ...Object.values(sprites).flat()]) q.width = q.height = 0;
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
    state: () => ({ x: Math.round(gx), y: Math.round(gy), slices: d.slices.length, unlike: +unlike(d).toFixed(2), fizz: +d.fizz.toFixed(2), colour: d.slices[0] && colourOf(d.slices[0]), lid: lid.on, hat: crab.hat, straw: d.straw, umb: d.umb }) // prettier-ignore
  };
}
