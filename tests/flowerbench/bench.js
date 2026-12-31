// A sketch of the flower table as a place (docs/islands/dorp-flowertable-plan.md): she stands in the glass house, a pot with her flower before
// her. The sun shines in through an arch of coloured panes, and what its light falls on takes that colour. No words, nothing to get right.
//   the panes       a tap: the top ring takes that colour. Dragged onto the flower: the light goes along, one petal at a time
//   the odd flower  every petal another kind: a tap, or dragged over, and a whole ring of them grows on hers
//   the window      a push, and the wind blows the top ring off
//   her flower      a ring turns, spins on, and is pulled longer; a tap on the heart: another heart
//   her hand        tapped, or the flower carried there by its stalk: ready, o.done(word, flower)
// Takes the same o and gives back the same handle as game/flowertable.js
import { PAPER } from '../../game/kit.js';
import { piece, ink, line, E, C, P, S, U, TAU } from '../../game/cut.js';
import { KID } from '../../game/kids.js';
import { PETALS, TRAY, PAPERS, MOST, petal, reach, drawHeart, word } from '../../game/ownflower.js';

const CSS = `
#flowertable{position:fixed;inset:0;z-index:10;background:#cfe3e0;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;animation:fbin .3s ease-out}
@keyframes fbin{0%{opacity:0;transform:translateY(24px)}100%{opacity:1;transform:none}}
#flowertable>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:pointer}
.fb-x{position:absolute;top:10px;right:max(12px,env(safe-area-inset-right));width:48px;height:48px;border:0;border-radius:50%;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
`;
const X =
  '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5 5 17" stroke="#6b5a4a" stroke-width="3.4" stroke-linecap="round"/></svg>';

// The scene's measure: 400 high, x = 0 in the middle, at least 940 wide
const H = 400,
  WIDE = 940,
  F = { x: 0, y: 186 }, // her flower's heart, in the middle of the arch
  K = 0.98, // how large it is drawn
  IN = 126,
  OUT = 180,
  SPAN = (205 * Math.PI) / 180,
  STEP = SPAN / PAPERS.length,
  BENCH = 352,
  POT = 308,
  ODD = { x: -335, y: 176, r: 96 },
  SMALL = { x: -238, y: 270, r: 46 },
  WIN = { x: 236, y: 92, w: 92, h: 116 },
  HAND = { x: 342, y: 300 },
  STALK = 122, // from the heart to where her fingers close round it
  WOOD = '#c4925f',
  FRAME = '#fbf5e8',
  // (the arch in the green of the glass house's own doors, so that the white pane shows too)
  ARCH = '#7fb8ae',
  ARCH2 = '#6da79d',
  LEAF = '#7f9d5e',
  STEM = '#6f8f55',
  NOTE = [523.3, 587.3, 659.3, 784, 880, 987.8, 1046.5, 1174.7],
  // (each paper's shade, as in ownflower.js)
  SHADE = ['#e58fb0', '#cd5f5c', '#d97b3c', '#e0b041', '#84c5ba', '#74acce', '#a48ddb', '#e9e0d0'];
// (the broad petals, a little smaller on the odd flower, or they lie over their neighbours)
const BROAD = [2, 3, 4, 7, 8, 11];
const box =
  (x, y, w, h, r = 0) =>
  g =>
    g.roundRect(x, y, w, h, r);
const spot = (a, r) => [F.x + Math.sin(a) * r, F.y - Math.cos(a) * r];
const from = i => -SPAN / 2 + i * STEP;
/** a pane of the arch, `d` smaller all round */
const pane =
  (i, d = 0) =>
  g => {
    const a = from(i),
      b = a + STEP,
      q = r => d / r;
    g.arc(F.x, F.y, OUT - d, a + q(OUT) - Math.PI / 2, b - q(OUT) - Math.PI / 2);
    g.arc(F.x, F.y, IN + d, b - q(IN) - Math.PI / 2, a + q(IN) - Math.PI / 2, true);
    g.closePath();
  };
const mitt = (g, o) => {
  piece(g, o.dress, C(150, 74, 74, 40, 27, 23), 1);
  piece(g, o.skin, C(84, 42, 22, 16, 15, 16), 0.8);
  piece(g, o.skin, U(C(20, 14, -16, 2, 13, 9), C(20, 24, -12, 18, 11, 8)), 0.6);
};
const thumb = (g, o) => piece(g, o.skin, C(26, 8, 4, -9, 10, 8), 0.7);
const leaf = (x, y, s, w, c) =>
  [c, S([[x, y + 5 * w], [x + s * 14 * w, y - 8 * w], [x + s * 34 * w, y - 14 * w], [x + s * 28 * w, y + w], [x + s * 10 * w, y + 9 * w]])]; // prettier-ignore

/** the flower itself, its heart at (0, 0). `grow(ring, i, j)`: how far a petal has come out */
export function drawFlower(g, f, grow = () => 1, beat = 0) {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.5;
    piece(g, i % 2 ? LEAF : '#8dab67', petal(1, 0, 0, a, 33), 0.4);
  }
  f.rings.forEach((r, i) => {
    const n = PETALS[r.s].n;
    for (let j = 0; j < n; j++) {
      const u = grow(r, i, j);
      if (u > 0.02) piece(g, (j % 2 ? SHADE : PAPERS)[r.cs[j]], petal(r.s, 0, 0, r.a + (j / n) * TAU, reach(i, r.l) * K * u), 0.45);
    }
  });
  drawHeart(g, f.heart, 0, 0, K * (f.rings.length > 2 ? 0.85 : 1) * (1 + 0.35 * Math.sin(beat * Math.PI)));
}
/** its stalk, from the heart down to y, the foot dx aside */
export function drawStalk(g, y, dx = 0) {
  piece(g, ...leaf(dx * 0.8, y * 0.86, -1, 1.15, LEAF), 0.5);
  piece(g, ...leaf(dx * 0.8, y * 0.94, 1, 1.15, '#8dab67'), 0.5);
  piece(g, STEM, C(dx, y, 0, 0, 5, 4), 0.5);
}

/** everything that never moves, drawn once */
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
  // the garden through the glass, pale and far
  g.fillStyle = '#d3e8ea';
  g.fillRect(L, -up, W, HH);
  piece(g, '#c6dcc2', S([[L - 80, 500], [L - 80, 236], [-330, 208], [-120, 262], [90, 226], [300, 214], [W / 2 + 80, 252], [W / 2 + 80, 500]]), 0); // prettier-ignore
  piece(g, '#b3cfa8', S([[L - 80, 500], [L - 80, 288], [-260, 276], [-30, 300], [220, 268], [W / 2 + 80, 292], [W / 2 + 80, 500]]), 0); // prettier-ignore
  // the frame of the house: thin white bars, none behind the arch
  for (let x = 118; x < W / 2 + 60; x += 118)
    for (const s of [-1, 1]) if (x > 200) piece(g, FRAME, box(s * x - 4, -up - 10, 8, HH + 20), 0.5);
  piece(g, FRAME, box(L - 10, 66, W + 20, 8), 0.5);
  // the arch: a pale sheet of sky, and round it the eight panes in their white wood
  piece(g, ARCH, g => {
    g.arc(F.x, F.y, OUT + 11, 0, TAU);
    g.rect(-OUT - 11, F.y, 2 * OUT + 22, BENCH - F.y);
  }, 1.4); // prettier-ignore
  ink(g, '#dcecea', g => {
    g.moveTo(-IN + 1, BENCH);
    g.lineTo(-IN + 1, F.y);
    g.arc(F.x, F.y, IN - 1, Math.PI, 0);
    g.lineTo(IN - 1, BENCH);
  });
  ink(g, '#c9dfc6', g => {
    g.moveTo(-IN + 1, BENCH);
    g.lineTo(-IN + 1, 268);
    g.quadraticCurveTo(-20, 232, IN - 1, 262);
    g.lineTo(IN - 1, BENCH);
  });
  PAPERS.forEach((c, i) => ink(g, c, pane(i, 3.5)));
  // under the arch's feet the white wood goes on as a small panel
  for (const s of [-1, 1]) ink(g, ARCH2, box(s > 0 ? IN + 11 : -OUT + 1, F.y + 62, OUT - IN - 12, BENCH - F.y - 90, 4));
  // the bench
  piece(g, '#b27f4f', box(L - 10, BENCH + 14, W + 20, 60), 0);
  for (let x = Math.floor(L / 94) * 94; x < W / 2; x += 94) ink(g, 'rgba(90,55,30,.16)', box(x, BENCH + 14, 4, 60));
  piece(g, WOOD, box(L - 10, BENCH - 14, W + 20, 30), 2);
  ink(g, 'rgba(255,236,200,.45)', box(L, BENCH - 14, W, 4));
  for (let x = L + 30; x < W / 2; x += 118) line(g, 'rgba(110,70,40,.25)', 1.6, [[x, BENCH - 2], [x + 70, BENCH - 1]]); // prettier-ignore
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = g.createPattern(PAPER, 'repeat');
  g.fillRect(0, 0, cv.width, cv.height);
  return cv;
}

/** what stood there when she left it, while the page is loaded */
let left = null,
  styled = false;

export function openFlowerTable(o) {
  if (document.getElementById('flowertable')) return null;
  if (!styled) {
    styled = true;
    const css = document.createElement('style');
    css.textContent = CSS;
    document.head.append(css);
  }
  const { sfx } = o,
    kid = KID[o.kid] || KID.anna,
    kinds = TRAY.slice(0, o.petals || 8),
    el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls }),
    veil = el('div', 'padbook'),
    board = el('canvas', ''),
    x = el('button', 'fb-x shop-x');
  veil.id = 'flowertable';
  x.innerHTML = X;
  veil.append(board, x);
  const g = board.getContext('2d'),
    // (for asking whether a point lies on a petal, in the scene's own measure)
    ask = document.createElement('canvas').getContext('2d');
  g.colour = true;
  let f = left ? left.f : { rings: [], heart: 0 },
    light = left ? left.light : 0,
    potC = left ? left.potC : null,
    W = WIDE,
    HH = H,
    k = 1,
    wall = null,
    hold = null,
    taken = null,
    shut = false,
    time = 0,
    beat = 0,
    glow = 0, // the light swells when a pane is touched
    sway = 0,
    swayV = 0,
    gust = 0,
    ajar = 0.22,
    laugh = 0,
    look = [0, 0],
    hx = F.x, // where her flower's heart is
    hy = F.y,
    paint = null; // the light, led by her finger
  const loose = [], // petals in the air
    flying = [], // a petal on its way to her flower
    // the odd flower's petals: which kind, where, what colour the light gave it, how far it has grown back
    odd = kinds.map((s, i) => {
      const b = i < 8 ? ODD : SMALL;
      return { s, b, a: ((i % 8) / Math.min(8, i < 8 ? kinds.length : kinds.length - 8)) * TAU, c: null, u: 1, hop: 0 };
    });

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
  }
  const point = e => [(e.clientX / innerWidth) * W - W / 2, (e.clientY / innerHeight) * HH - (HH - H)];
  const on = (build, x, y) => {
    ask.beginPath();
    build(ask);
    return ask.isPointInPath(x, y);
  };
  const paneAt = ([px, py]) => {
    const r = Math.hypot(px - F.x, py - F.y),
      a = Math.atan2(px - F.x, F.y - py);
    // (a little wider than the glass, outward)
    if (r < IN - 2 || r > OUT + 16 || Math.abs(a) > SPAN / 2) return -1;
    return Math.min(PAPERS.length - 1, Math.floor((a + SPAN / 2) / STEP));
  };
  const oddAt = ([px, py]) => {
    for (const b of [SMALL, ODD]) {
      const mine = odd.filter(q => q.b === b),
        r = Math.hypot(px - b.x, py - b.y);
      if (!mine.length || r > b.r + 8) continue;
      if (r < b.r * 0.28) return b;
      const a = Math.atan2(px - b.x, b.y - py);
      return mine.reduce((m, q) => (Math.cos(q.a - a) > Math.cos(m.a - a) ? q : m));
    }
    return null;
  };

  /* ---------------- what is done to the flower ---------------- */
  const blow = i => {
    const [r] = f.rings.splice(i, 1),
      n = PETALS[r.s].n;
    for (let j = 0; j < n; j++) {
      const a = r.a + (j / n) * TAU;
      loose.push({ s: r.s, c: r.cs[j], x: hx + Math.sin(a) * 40, y: hy - Math.cos(a) * 40, vx: -170 - Math.random() * 250 + Math.sin(a) * 50, vy: -90 - Math.random() * 130 - Math.cos(a) * 40, a, va: (Math.random() - 0.5) * 9, L: reach(i, r.l) * K * 0.9 }); // prettier-ignore
    }
  };
  const add = s => {
    if (f.rings.length >= MOST) blow(MOST - 1);
    const n = PETALS[s].n;
    f.rings.push({ s, cs: Array(n).fill(light), a: f.rings.length % 2 ? Math.PI / n : 0, l: 1, v: 0, age: 0, said: 0 });
    swayV += 1.2;
    sfx.swish(1);
  };
  /** the whole top ring takes the light's colour, one petal after another */
  const blush = () => {
    glow = 1;
    const r = f.rings[f.rings.length - 1];
    if (r) r.wave = { t: 0, c: light, done: 0 };
  };
  const shine = i => {
    light = i;
    glow = Math.max(glow, 0.6);
    sfx.note(NOTE[i]);
  };
  const wind = () => {
    gust = 1;
    sfx.puff();
    setTimeout(() => !shut && f.rings.length && blow(f.rings.length - 1), 180);
  };
  const ready = () => {
    if (taken) return;
    if (!f.rings.length) return ((swayV += 2.5), sfx.squeak());
    taken = { t: 0, x: hx, y: hy };
    hold = null;
    f.rings.forEach(r => (r.v = 0));
    sfx.chime();
  };
  const word1 = () => {
    // (a ring's paper: the one most of its petals have)
    const most = cs => cs.reduce((m, c) => (cs.filter(q => q === c).length > cs.filter(q => q === m).length ? c : m));
    return word({ heart: f.heart, rings: f.rings.map(r => ({ ...r, c: most(r.cs) })) });
  };

  /* ---------------- the finger ---------------- */
  const polar = p => ({ a: Math.atan2(p[0] - hx, hy - p[1]), r: Math.hypot(p[0] - hx, p[1] - hy) / K });
  const down = p => {
    if (taken) return;
    look = p;
    const i = paneAt(p),
      q = oddAt(p);
    if (i >= 0) {
      shine(i);
      hold = { what: 'light', p, t: 0, far: 0 };
    } else if (q === ODD || q === SMALL) {
      laugh = 1.2;
      sfx.giggle();
    } else if (q) {
      hold = { what: 'petal', q, p, at: p, far: 0 };
      q.hop = 1;
      sfx.pop();
    } else if (p[0] > WIN.x - 8 && p[0] < WIN.x + WIN.w + 8 && p[1] > WIN.y - 8 && p[1] < WIN.y + WIN.h + 8) wind();
    else if (p[0] > HAND.x - 60 && p[1] > 236) ready();
    else {
      const c = polar(p);
      if (Math.abs(p[0] - hx) < 58 && p[1] > hy + 100) {
        hold = { what: 'stalk', p, dx: hx - p[0], dy: hy - p[1] };
        sfx.pop();
        return;
      }
      if (c.r > IN) return;
      let i = -1;
      if (c.r > 17) for (let j = f.rings.length - 1; j >= 0 && i < 0; j--) if (c.r < reach(j, f.rings[j].l) + 3) i = j;
      if (i < 0 && c.r > 17 && f.rings.length) i = f.rings.reduce((m, r, j) => (reach(j, r.l) > reach(m, f.rings[m].l) ? j : m), 0);
      hold = { what: 'ring', i, c, p, t: performance.now(), click: 0, moved: false };
      if (i >= 0) f.rings[i].v = 0;
    }
  };
  const move = p => {
    look = p;
    if (!hold) return;
    const d = Math.hypot(p[0] - hold.p[0], p[1] - hold.p[1]);
    if (hold.what === 'light') {
      hold.far = Math.max(hold.far, d);
      if (hold.far < 14) return;
      const i = paneAt(p);
      // (along the arch: the next pane. Into the room: the light goes with her finger)
      if (i >= 0 && !hold.out) {
        if (i !== light) shine(i);
        return;
      }
      hold.out = true;
      paint = p;
      dab(p);
    } else if (hold.what === 'petal') {
      hold.far = Math.max(hold.far, d);
      hold.at = p;
    } else if (hold.what === 'stalk') hold.p = p;
    else if (hold.i >= 0 && f.rings[hold.i]) {
      if (!hold.moved && d < 8) return;
      const c = polar(p),
        r = f.rings[hold.i],
        now = performance.now(),
        dt = Math.max(0.008, (now - hold.t) / 1000);
      let da = c.a - hold.c.a;
      if (da > Math.PI) da -= TAU;
      if (da < -Math.PI) da += TAU;
      if (hold.moved && c.r > 8) {
        r.a += da;
        r.v += (Math.max(-14, Math.min(14, da / dt)) - r.v) * 0.4;
        r.l = Math.max(0.68, Math.min(1.25, r.l + (c.r - hold.c.r) / 86));
        if ((hold.click += Math.abs(da)) > TAU / PETALS[r.s].n) ((hold.click = 0), sfx.tick());
      }
      hold.moved = true;
      hold.c = c;
      hold.t = now;
    }
  };
  /** the light falls at p: what is there takes its colour */
  const dab = p => {
    for (let i = f.rings.length - 1; i >= 0; i--) {
      const r = f.rings[i],
        n = PETALS[r.s].n;
      for (let j = n - 1; j >= 0; j--) {
        if (!on(petal(r.s, hx, hy, r.a + (j / n) * TAU, reach(i, r.l) * K), ...p)) continue;
        if (r.cs[j] !== light) {
          r.cs[j] = light;
          (r.pop ||= [])[j] = 1;
          sfx.note(NOTE[light] * (1 + (j % 3) * 0.25));
        }
        return;
      }
    }
    const q = oddAt(p);
    if (q && q !== ODD && q !== SMALL && q.c !== light) ((q.c = light), (q.hop = 1), sfx.note(NOTE[light]));
    if (Math.abs(p[0]) < 44 && p[1] > POT - 8 && potC !== light) ((potC = light), sfx.note(NOTE[light] / 2));
  };
  const up = ok => {
    const h = hold;
    hold = paint = null;
    if (!h || !ok) return;
    if (h.what === 'light' && !h.out && !h.sent) blush();
    if (h.what === 'petal' && (h.far < 12 || Math.hypot(h.at[0] - F.x, h.at[1] - F.y) < IN + 24)) {
      h.q.u = 0;
      laugh = 1.2;
      flying.push({ s: h.q.s, x: h.at[0], y: h.at[1], a: h.q.a, t: 0, long: h.far < 12 ? 0.42 : 0.14 });
      sfx.giggle();
    }
    if (h.what === 'stalk' && hx > HAND.x - 130) ready();
    if (h.what === 'ring') {
      if (h.moved) {
        if (f.rings[h.i] && performance.now() - h.t > 90) f.rings[h.i].v = 0;
      } else if (h.c.r <= 19 || !f.rings.length) {
        f.heart = (f.heart + 1) % 4;
        beat = 1;
        sfx.pop();
      } else if (h.i >= 0) ((f.rings[h.i].v += 5), sfx.tick());
    }
  };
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
  board.addEventListener('pointermove', e => (finger === null || e.pointerId === finger) && move(point(e)));
  for (const n of ['pointerup', 'pointercancel'])
    board.addEventListener(n, e => {
      if (e.pointerId !== finger) return;
      finger = null;
      up(n === 'pointerup');
    });

  /* ---------------- what happens ---------------- */
  const step = dt => {
    time += dt;
    beat = Math.max(0, beat - dt * 3.5);
    glow = Math.max(0, glow - dt * 1.1);
    laugh = Math.max(0, laugh - dt);
    gust = Math.max(0, gust - dt * 0.9);
    ajar += ((gust > 0.25 ? 1 : 0.22 + 0.05 * Math.sin(time * 1.7)) - ajar) * Math.min(1, dt * (gust > 0.25 ? 13 : 4));
    swayV += (-sway * 60 - swayV * 5 - gust * 34) * dt;
    sway = Math.max(-0.5, Math.min(0.5, sway + swayV * dt));
    if (hold && hold.what === 'light' && !hold.out && hold.far < 14 && !hold.sent && (hold.t += dt) > 0.35) ((hold.sent = true), blush());
    if (taken) {
      taken.t += dt;
      const u = Math.min(1, taken.t / 0.55),
        e = u * u * (3 - 2 * u);
      hx = taken.x + (HAND.x - taken.x) * e + Math.max(0, taken.t - 0.95) ** 2 * 1500;
      hy = taken.y + (HAND.y + 6 - STALK - taken.y) * e - Math.sin(u * Math.PI) * 40;
      if (taken.t > 1.6) return finish();
    } else {
      const pull = hold && hold.what === 'stalk',
        tx = pull ? Math.max(-120, Math.min(HAND.x, hold.p[0] + hold.dx)) : F.x + sway * 26,
        ty = pull ? Math.min(F.y, hold.p[1] + hold.dy) : F.y,
        e = pull || Math.abs(hx - F.x) > 20 ? Math.min(1, dt * 15) : 1;
      hx += (tx - hx) * e;
      hy += (ty - hy) * Math.min(1, dt * 15);
    }
    f.rings.forEach((r, i) => {
      r.age += dt;
      const n = PETALS[r.s].n,
        out = Math.min(n, Math.floor(r.age / 0.045));
      if (out > r.said) {
        if (r.said % 2 === 0) sfx.note(NOTE[Math.min(7, Math.floor((r.said / n) * 5) + i * 2)]);
        r.said = out;
      }
      if (r.wave) {
        r.wave.t += dt;
        while (r.wave && r.wave.done < Math.min(n, r.wave.t / 0.05)) {
          const j = r.wave.done++;
          r.cs[j] = r.wave.c;
          (r.pop ||= [])[j] = 1;
          if (j === n - 1) r.wave = null;
        }
      }
      if (r.pop) r.pop = r.pop.map(v => Math.max(0, v - dt * 3.2));
      if (!(hold && hold.what === 'ring' && hold.i === i)) {
        r.a += r.v * dt;
        r.v *= Math.exp(-0.9 * dt);
        if (Math.abs(r.v) < 0.03) r.v = 0;
      }
    });
    for (const q of odd) {
      q.u = Math.min(1, q.u + dt * 1.6);
      q.hop = Math.max(0, q.hop - dt * 3);
    }
    // (nothing made yet: now and then one of the odd flower's petals stirs)
    if (!f.rings.length && !hold && Math.floor(time / 1.6) !== Math.floor((time - dt) / 1.6)) odd[Math.floor(time / 1.6) % odd.length].hop = 1;
    for (let i = flying.length - 1; i >= 0; i--) {
      const p = flying[i];
      if ((p.t += dt) < p.long) continue;
      flying.splice(i, 1);
      add(p.s);
    }
    for (let i = loose.length - 1; i >= 0; i--) {
      const p = loose[i];
      p.vy += 330 * dt;
      p.vx *= Math.exp(-0.6 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      if (p.y > H + 90) loose.splice(i, 1);
    }
  };

  /* ---------------- drawn ---------------- */
  /** a flat sheet of light, from pane i to a round spot */
  const beam = (i, tx, ty, r, alpha) => {
    const a = from(i),
      // (a corner of the pane, and where its line touches the spot: `s` the side)
      side = (c, s) => {
        const d = Math.hypot(c[0] - tx, c[1] - ty);
        return Math.atan2(c[1] - ty, c[0] - tx) + s * Math.acos(Math.min(1, r / Math.max(d, r)));
      },
      A = spot(a + 0.03, IN + 2),
      B = spot(a + STEP - 0.03, IN + 2);
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = PAPERS[i];
    g.beginPath();
    g.moveTo(...B);
    g.arc(tx, ty, r, side(B, 1), side(A, -1));
    g.lineTo(...A);
    g.closePath();
    g.fill();
    g.restore();
  };
  const bloom = b => {
    const mine = odd.filter(q => q.b === b);
    if (!mine.length) return;
    const lean = -gust * 0.22 + Math.sin(time * 1.3 + b.r) * 0.02,
      s = b.r / 96;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(lean);
    for (const q of mine) {
      const u = (1 + 1.9 * (q.u - 1) ** 3 + 0.9 * (q.u - 1) ** 2) * (1 + 0.14 * Math.sin(q.hop * Math.PI)),
        away = hold && hold.what === 'petal' && hold.q === q && hold.far >= 12;
      if (u > 0.03 && !away) piece(g, q.c == null ? '#fdf7ea' : PAPERS[q.c], petal(q.s, 0, 0, q.a, (BROAD.includes(q.s) ? 62 : 70) * s * u, 25 * s), 0.8);
    }
    piece(g, '#e9a93c', E(0, 0, 30 * s, 30 * s), 0.8);
    piece(g, '#f6d684', E(0, 0, 26 * s, 26 * s), 0.3);
    const dx = look[0] - b.x,
      dy = look[1] - b.y,
      far = Math.hypot(dx, dy) || 1,
      ex = (dx / far) * 2.6 * s,
      ey = (dy / far) * 2.2 * s;
    for (const e of [-1, 1]) {
      if (laugh > 0 || gust > 0.4) line(g, '#33262e', 2.4 * s, [[(e * 8 - 3.6) * s, -2 * s], [e * 8 * s, -5.5 * s], [(e * 8 + 3.6) * s, -2 * s]]); // prettier-ignore
      else ink(g, '#33262e', E(e * 7.6 * s + ex, -3 * s + ey, 2.9 * s, 3.7 * s));
      ink(g, 'rgba(240,120,150,.45)', E(e * 14 * s, 5 * s, 3.8 * s, 2.7 * s));
    }
    ink(g, '#8a4a46', q => {
      const w = 6.5 * s,
        h = (laugh > 0 ? 15 : 10) * s;
      q.moveTo(-w, 4 * s);
      q.quadraticCurveTo(0, h + 5 * s, w, 4 * s);
      q.quadraticCurveTo(0, (laugh > 0 ? 5 : 10) * s, -w, 4 * s);
    });
    g.restore();
  };
  const potOf = (x, y, w, h, c, c2) => {
    piece(g, c, P([[x - w * 0.86, y + 8], [x + w * 0.86, y + 8], [x + w * 0.64, y + h], [x - w * 0.64, y + h]]), 1); // prettier-ignore
    piece(g, c2, box(x - w, y - 4, 2 * w, 16, 4), 0.8);
  };
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.shadowColor = 'transparent';
    g.drawImage(wall, 0, 0);
    g.setTransform(k, 0, 0, k, (W / 2) * k, (HH - H) * k);

    // the window that stands ajar: outside through it, and its sash on the hinge at the right
    piece(g, FRAME, box(WIN.x - 8, WIN.y - 8, WIN.w + 16, WIN.h + 16, 5), 1.2);
    ink(g, '#bcdde6', box(WIN.x, WIN.y, WIN.w, WIN.h, 2));
    g.save();
    g.beginPath();
    box(WIN.x, WIN.y, WIN.w, WIN.h, 2)(g);
    g.clip();
    piece(g, '#a9cb97', S([[WIN.x - 30, 260], [WIN.x - 20, WIN.y + 86], [WIN.x + 40, WIN.y + 74], [WIN.x + 130, WIN.y + 92], [WIN.x + 130, 260]]), 0); // prettier-ignore
    const cx = WIN.x + 34 - gust * 30;
    piece(g, '#fcf8f1', U(E(cx, WIN.y + 38, 17, 9), E(cx + 13, WIN.y + 33, 13, 11), E(cx + 28, WIN.y + 39, 14, 8)), 0.6);
    g.restore();
    const wide = WIN.w * (1 - ajar * 0.72),
      slant = ajar * 15,
      sash = d => {
        const a = WIN.x + WIN.w - d,
          b = WIN.x + WIN.w - wide + d;
        return P([[b, WIN.y + d + slant], [a, WIN.y + d], [a, WIN.y + WIN.h - d], [b, WIN.y + WIN.h - d + slant]]); // prettier-ignore
      };
    g.save();
    g.globalAlpha = 0.5;
    ink(g, '#eaf5f4', sash(4));
    g.restore();
    g.save();
    g.shadowColor = 'rgba(70,45,50,.3)';
    g.shadowBlur = 5;
    g.shadowOffsetY = 3;
    g.strokeStyle = FRAME;
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.beginPath();
    sash(5)(g);
    g.stroke();
    g.restore();
    const l = WIN.x + WIN.w - wide + 5,
      e = WIN.x + WIN.w - 5,
      m = (l + e) / 2;
    ink(g, FRAME, U(P([[m - 2.5, WIN.y + 6 + slant / 2], [m + 2.5, WIN.y + 6 + slant / 2], [m + 2.5, WIN.y + WIN.h - 5 + slant / 2], [m - 2.5, WIN.y + WIN.h - 5 + slant / 2]]), P([[l, WIN.y + 48 + slant], [e, WIN.y + 48], [e, WIN.y + 53], [l, WIN.y + 53 + slant]]))); // prettier-ignore
    piece(g, '#d9a441', C(l, WIN.y + 74 + slant, l, WIN.y + 86 + slant, 3, 2.4), 0.5);

    // the pane the sun comes through, lit, and its light
    const s = 1 + glow * 0.05;
    g.save();
    g.translate(F.x, F.y);
    g.scale(s, s);
    g.translate(-F.x, -F.y);
    piece(g, '#fffdf6', pane(light, -1.5), 1.6);
    ink(g, PAPERS[light], pane(light, 5));
    g.globalAlpha = 0.45;
    ink(g, '#ffffff', g => {
      const a = from(light);
      g.moveTo(...spot(a + STEP * 0.2, IN + 8));
      g.lineTo(...spot(a + STEP * 0.2, OUT - 8));
      g.lineTo(...spot(a + STEP * 0.55, OUT - 8));
      g.lineTo(...spot(a + STEP * 0.4, IN + 8));
    });
    g.restore();
    if (paint) beam(light, paint[0], paint[1], 30, 0.5);
    else if (!taken) beam(light, F.x, F.y, 98, 0.3 + glow * 0.4);

    // the odd flower: one pot, and a second, smaller bloom once there are more than eight
    const bend = -gust * 20;
    if (odd.length > 8) piece(g, STEM, U(C(ODD.x + 14, POT + 6, ODD.x + 52, POT - 14, 4.5, 4.5), C(ODD.x + 52, POT - 14, SMALL.x, SMALL.y, 4.5, 4)), 0.5);
    piece(g, STEM, C(ODD.x, POT + 6, ODD.x + bend, ODD.y, 6, 5), 0.5);
    piece(g, ...leaf(ODD.x, 298, -1, 1.3, LEAF), 0.5);
    if (odd.length <= 8) piece(g, ...leaf(ODD.x, 304, 1, 1.3, '#8dab67'), 0.5);
    potOf(ODD.x, POT, 34, 52, '#8fb7c4', '#7fa9b8');
    bloom(ODD);
    bloom(SMALL);

    // her flower in its pot
    const out = taken || (hold && hold.what === 'stalk') || Math.abs(hx - F.x) > 22 || hy < F.y - 6;
    ink(g, '#6b4a3a', E(F.x, POT - 2, 38, 7));
    const flower = () => {
      g.save();
      g.translate(hx, hy);
      drawStalk(g, out ? STALK + 34 : POT + 8 - hy, out ? 0 : F.x - hx);
      g.save();
      g.rotate(sway * 0.3);
      drawFlower(
        g,
        f,
        (r, i, j) => {
          const u = Math.min(1, Math.max(0, (r.age - j * 0.045) / 0.3)),
            v = (r.pop && r.pop[j]) || 0;
          return Math.max(0, 1 + 1.9 * (u - 1) ** 3 + 0.9 * (u - 1) ** 2) * (1 + 0.13 * Math.sin(v * Math.PI));
        },
        beat
      );
      g.restore();
      g.restore();
    };
    if (!out) flower();
    const c = potC == null ? '#d08259' : SHADE[potC],
      c2 = potC == null ? '#de946b' : PAPERS[potC];
    potOf(F.x, POT, 42, 56, c, c2);
    if (paint) beam(light, paint[0], paint[1], 30, 0.16);

    // her hand, the stalk between palm and thumb. Three rings on it: it nods
    const nod = !taken && f.rings.length ? Math.sin(time * 3.4) * (f.rings.length >= MOST ? 6 : 2.5) : 0,
      gone = taken ? Math.max(0, taken.t - 0.95) ** 2 * 1500 : 0;
    const palm = fn => {
      g.save();
      g.translate(HAND.x + gone, HAND.y + nod);
      if (fn === mitt) piece(g, kid.dress, C(150, 74, W / 2, 130, 27), 1);
      fn(g, kid);
      g.restore();
    };
    palm(mitt);
    if (out) flower();
    palm(thumb);

    for (const p of flying) {
      const u = p.t / p.long,
        e = u * u * (3 - 2 * u);
      piece(g, PAPERS[light], petal(p.s, p.x + (hx - p.x) * e, p.y + (hy - p.y) * e - Math.sin(u * Math.PI) * (p.long > 0.2 ? 50 : 6), p.a * (1 - e), 74, -30), 1.6); // prettier-ignore
    }
    if (hold && hold.what === 'petal' && hold.far >= 12) piece(g, PAPERS[light], petal(hold.q.s, hold.at[0], hold.at[1], Math.sin(time * 5) * 0.08, 92, -16), 2.4); // prettier-ignore
    for (const p of loose) piece(g, PAPERS[p.c], petal(p.s, p.x, p.y, p.a, p.L, -p.L / 2), 1);
    // the wind itself: strips of pale paper
    if (gust > 0.05)
      for (let i = 0; i < 4; i++) {
        const u = (1 - gust) * 1.5 - i * 0.09;
        if (u < 0 || u > 1) continue;
        const wx = WIN.x + 20 - u * 700,
          wy = WIN.y + 24 + i * 26;
        g.save();
        g.globalAlpha = Math.sin(u * Math.PI) * 0.85;
        line(g, '#ffffff', 5, Array.from({ length: 14 }, (_, j) => [wx + j * 9, wy + Math.sin(j * 0.5 + u * 9 + i) * 6])); // prettier-ignore
        g.restore();
      }
  }
  let was = performance.now();
  const loop = now => {
    if (shut) return;
    step(Math.max(0, Math.min(0.05, (now - was) / 1000)));
    was = now;
    if (shut) return;
    draw();
    requestAnimationFrame(loop);
  };
  const esc = e => e.key === 'Escape' && close();
  function finish() {
    const w = word1(),
      made = { heart: f.heart, rings: f.rings.map(r => ({ s: r.s, cs: r.cs, a: r.a, l: r.l })) };
    f = { rings: [], heart: 0 };
    close(true);
    left = { f, light, potC };
    o.done(w, made);
  }
  function close(done) {
    if (shut) return;
    shut = true;
    f.rings.forEach(r => ((r.v = 0), (r.wave = null)));
    left = { f, light, potC };
    veil.remove();
    removeEventListener('keydown', esc);
    removeEventListener('resize', size);
    for (const q of [board, wall]) q.width = q.height = 0;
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
    add,
    ready,
    color: i => (shine(i), blush()),
    /** (for the tests) where a point of the scene is on the screen */
    at: (px, py) => [((px + W / 2) / W) * innerWidth, ((py + HH - H) / HH) * innerHeight],
    state: () => ({ rings: f.rings.map(r => ({ s: r.s, cs: r.cs.join(''), a: +r.a.toFixed(2), l: +r.l.toFixed(2) })), heart: f.heart, light, pot: potC, petals: kinds.length, taken: !!taken }) // prettier-ignore
  };
}
