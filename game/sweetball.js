// The sweet works' ball: how the dough rolls through the bakery and what each machine does to it (circles on lines, in a flat
// measure of 750 x 1036, y down). No drawing and no page in here: set-snoepwerk.js builds the bakery round these lines, and
// tests can run it by itself. Its measures and its pace were tuned by playing: TEMPO, LONG, the dishes' width, and every gap
// wider than a full star. Whoever draws it draws from these numbers, never the other way round.
//   a sweet = { paint: red, yellow, blue drops; len; air; choc; sprinkles; baked; wet }
import { TAU } from './cut.js';
import { wake, sfx } from './workssnd.js';
const CREAM = '#f7f1e5';
/** the picture over the building: y its top, h its height, look: how long it stays where she dragged it */
export const view = { y: 0, h: 313, look: 0, foot: 1036 };
const W = 750,
  H = 1036,
  R0 = 13,
  T = 4, // half a plank's thickness
  TEMPO = 1.7, // how much faster than the first try everything rolls and falls (the paths stay the same)
  LONG = 1.7, // no sweet gets longer than this: it would run through the planks
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k;

/* ---- the wall: lines a ball rolls on ---- */
const L = (x1, y1, x2, y2, o = {}) => ({ x1, y1, x2, y2, ...o });
const lines = [
  L(66, 56, 332, 92),
  L(345, 204, 172, 246),
  L(405, 204, 584, 246),
  L(92, 226, 92, 352, { bare: 1 }),
  L(100, 342, 334, 396),
  L(716, 240, 716, 346, { bare: 1 }),
  L(708, 338, 416, 396),
  L(345, 466, 152, 508),
  L(405, 466, 560, 500),
  L(92, 488, 92, 556, { bare: 1 }),
  L(100, 548, 334, 608),
  L(690, 548, 416, 608),
  L(345, 682, 246, 706),
  L(405, 682, 632, 738, { bars: 1 }),
  L(716, 720, 716, 780, { bare: 1 }),
  L(708, 772, 416, 826),
  L(140, 770, 334, 826),
  L(345, 897, 84, 953),
  L(405, 897, 456, 910)
];
/** a dish holds a ball till she taps it (its bottom drops open), or, after a while, by itself */
const dish = (x, y, w, wait) => ({
  x,
  y,
  w,
  wait,
  open: 0,
  lips: [L(x - w / 2 - 15, y - 26, x - w / 2, y), L(x + w / 2, y, x + w / 2 + 15, y - 26)],
  floor: L(x - w / 2, y, x + w / 2, y)
});
const cup = dish(375, 118, 58, 0),
  bell = dish(623, 292, 58, 4),
  shak = dish(200, 740, 58, 4),
  dishes = [cup, bell, shak];
const plate = { x: 505, y: 936, lips: [L(462, 914, 474, 936), L(536, 936, 548, 914)], floor: L(474, 936, 536, 936) };
const flap = (x, y, side) => ({ x, y, side, a: side * 0.38, hold: null });
const flaps = [flap(375, 166, -1), flap(375, 435, 1), flap(375, 647, -1), flap(375, 866, 1)];
const FL = 47;
const knobs = [
  { x: 303, y: 28, c: 0 },
  { x: 375, y: 22, c: 1 },
  { x: 447, y: 28, c: 2 }
];
const PAINT = ['#e8505b', '#f2c14e', '#4fa3d8'];
const bellows = { x: 676, y: 306, k: 0 },
  shaker = { x: 200, y: 655, k: 0 },
  oven = { x: 628, y: 516, ball: null, t: 0, glow: 0 },
  rolls = { x: 134, y: 288, ball: null, t: 0, a: 0 },
  lift = { x: 44, y: 966, ball: null, t: 0 },
  curtain = { x0: 206, x1: 284, y0: 420, y1: 522 };

/* ---- the sweets ---- */
let balls = [],
  drops = [],
  bits = [],
  seed = 1;
const dough = (x, y) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  a: 0,
  paint: [0, 0, 0],
  len: 0,
  air: 0,
  choc: 0,
  spr: [],
  baked: 0,
  wet: 0,
  st: 'free',
  still: 0,
  id: seed++
});
// (as big as it is drawn, points and all: a full star is 37 across, and the narrowest gap on the wall is wider)
const rad = b => R0 * (1 + 0.42 * b.air) * (b.len ? 0.92 : 1);
/** paint mixes as paint does: red and yellow orange, blue and yellow green, red and blue violet */
const CORN = [
  [247, 227, 192],
  [232, 84, 96],
  [246, 203, 84],
  [242, 150, 66],
  [84, 164, 220],
  [168, 112, 204],
  [104, 188, 116],
  [138, 94, 84]
];
export function colourOf(p) {
  const m = Math.max(...p),
    s = Math.min(1, m / 0.55),
    [r, y, b] = p.map(v => (m ? (v / m) * s : 0));
  return [0, 1, 2].map(i =>
    Math.round(
      [0, 1, 2, 3, 4, 5, 6, 7].reduce(
        (q, k) => q + CORN[k][i] * (k & 1 ? r : 1 - r) * (k & 2 ? y : 1 - y) * (k & 4 ? b : 1 - b),
        0
      )
    )
  );
}
const css = c => `rgb(${c.map(Math.round).join(',')})`;
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const dark = (c, k) => c.map(v => v * (1 - k));
/** its outline round its own middle; u runs -1..1 along it */
export function outline(b, r) {
  const pts = [],
    n = 44,
    lx = r * (1 + 0.55 * b.len),
    ly = r * (1 - 0.2 * Math.min(1.6, b.len));
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU,
      puff = (1 + b.air * 0.15 * Math.cos(t * 6)) / (1 + b.air * 0.15);
    const x = Math.cos(t) * lx * puff,
      y = Math.sin(t) * ly * puff;
    pts.push([x, y + bend(b, x / lx, r)]);
  }
  return pts;
}
const bend = (b, u, r) => (b.len ? Math.sin(u * 3.4) * r * 0.34 * Math.min(1, b.len) : 0);
function trace(g, pts) {
  g.beginPath();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n],
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]);
  }
  const a = pts[0],
    b = pts[1];
  g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  g.closePath();
}
const SPR = ['#fff6ea', '#ef6f8e', '#8fd0c2', '#f2ca62', '#8fbfe8'];
export function drawSweet(g, b, x, y, r, a = 0) {
  const base = dark(colourOf(b.paint), 0),
    bk = Math.min(1.6, b.baked),
    col = bk ? [mix(base[0], 190, 0.34 * bk), mix(base[1], 112, 0.4 * bk), mix(base[2], 48, 0.44 * bk)] : base,
    pts = outline(b, r),
    lx = r * (1 + 0.55 * b.len),
    ly = r * (1 - 0.2 * Math.min(1.6, b.len));
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.shadowColor = 'rgba(60,35,50,.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 3;
  trace(g, pts);
  g.lineJoin = 'round';
  g.lineWidth = 3;
  g.strokeStyle = CREAM;
  g.stroke();
  g.shadowColor = 'transparent';
  g.fillStyle = css(col);
  g.fill();
  g.save();
  trace(g, pts);
  g.clip();
  if (bk) {
    g.strokeStyle = css(dark(col, 0.24));
    g.lineWidth = r * 0.11;
    for (const u of b.len ? [-0.5, 0, 0.5] : [-0.35, 0.2]) {
      g.beginPath();
      g.moveTo(u * lx - r * 0.2, -ly * 0.75 + bend(b, u, r));
      g.lineTo(u * lx + r * 0.22, -ly * 0.1 + bend(b, u, r));
      g.stroke();
    }
  }
  if (b.choc > 0.04) {
    const k = Math.min(1, b.choc);
    g.fillStyle = '#7a4630';
    g.beginPath();
    g.moveTo(-lx * 1.4, -ly * 3);
    g.lineTo(lx * 1.4, -ly * 3);
    const m = 8;
    for (let i = m; i >= 0; i--) {
      const u = -1.25 + (2.5 * i) / m;
      g.lineTo(u * lx, mix(-1.1, 1.5, k) * ly + bend(b, u, r) + (i % 2 ? 0.26 * r : 0) * (k < 1 ? 1 : 0));
    }
    g.closePath();
    g.fill();
  }
  g.fillStyle = b.wet > 0 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.26)';
  g.beginPath();
  g.ellipse(-lx * 0.36, -ly * 0.46 + bend(b, -0.36, r), r * 0.32, r * 0.13, -0.5, 0, TAU);
  g.fill();
  for (const [u, v, c, q] of b.spr) {
    g.save();
    g.translate(u * lx * 0.86, v * ly * 0.8 + bend(b, u, r));
    g.rotate(q);
    g.fillStyle = SPR[c];
    g.fillRect(-r * 0.16, -r * 0.06, r * 0.32, r * 0.12);
    g.restore();
  }
  g.restore();
  g.restore();
}

/* ---- who is waiting below ---- */
const folk = [
  { id: 'baby', x: 578, y: 1012, h: 60, mouth: 34 },
  { id: 'girl', x: 626, y: 1016, h: 112, mouth: 70 },
  { id: 'bear', x: 697, y: 1014, h: 150, mouth: 86 }
].map(f => ({
  ...f,
  tint: null,
  choc: 0,
  up: 0,
  air: 0,
  len: 0,
  long: 0,
  sneeze: 0,
  hap: 0,
  chew: 0,
  look: 0,
  spr: []
}));

/* ---- time passes ---- */
const G = 560;
let now = 0,
  focus = null,
  idle = 0,
  upAt = 0;
function hit(b, l, dt) {
  const dx = l.x2 - l.x1,
    dy = l.y2 - l.y1,
    k = clamp(((b.x - l.x1) * dx + (b.y - l.y1) * dy) / (dx * dx + dy * dy), 0, 1),
    px = b.x - l.x1 - dx * k,
    py = b.y - l.y1 - dy * k,
    d = Math.hypot(px, py) || 0.001,
    need = rad(b) + (l.bare ? 1 : T);
  if (d >= need) return false;
  const nx = px / d,
    ny = py / d;
  b.x += nx * (need - d);
  b.y += ny * (need - d);
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    if (vn < -90) sfx.thud(Math.min(1, -vn / 300));
    b.vx -= nx * vn * 1.14;
    b.vy -= ny * vn * 1.14;
  }
  // rolling resistance along the plank
  const tx = -ny,
    ty = nx,
    vt = b.vx * tx + b.vy * ty,
    q = 1 - Math.exp(-(l.drag || 0.85) * dt);
  b.vx -= tx * vt * q;
  b.vy -= ty * vt * q;
  b.on = Math.atan2(dy, dx);
  b.roll = vt;
  return true;
}
const flapLine = f => ({
  x1: f.x - Math.cos(f.a) * FL,
  y1: f.y - Math.sin(f.a) * FL,
  x2: f.x + Math.cos(f.a) * FL,
  y2: f.y + Math.sin(f.a) * FL,
  drag: 1.5
});
function solids() {
  const all = [...lines, ...flaps.map(flapLine), ...plate.lips, plate.floor];
  for (const d of dishes) all.push(...d.lips, ...(d.open > 0 ? [] : [d.floor]));
  return all;
}
function step(dt) {
  now += dt;
  for (const f of flaps) {
    const to = f.hold ? clamp(f.hold.a, -0.38, 0.38) : f.side * 0.38;
    f.a += clamp(to - f.a, -5 * dt, 5 * dt);
  }
  for (const d of dishes) {
    d.open = Math.max(0, d.open - dt);
    d.k = mix(d.k || 0, d.open > 0 ? 1 : 0, 1 - Math.exp(-14 * dt));
  }
  const solid = solids();
  for (const b of balls) {
    if (b.st !== 'free') continue;
    const fast = dt * TEMPO;
    b.vy += G * (1 - 0.4 * b.air) * fast;
    const thin = Math.exp(-(0.15 + 0.5 * b.air) * fast);
    b.vx *= thin;
    b.vy *= thin;
    b.x += b.vx * fast;
    b.y += b.vy * fast;
    b.touch = false;
    for (const l of solid) if (hit(b, l, fast)) b.touch = true;
    b.x = clamp(b.x, 14, 736);
    if (b.y > 1008 - rad(b)) {
      b.y = 1008 - rad(b);
      b.vy *= -0.2;
      b.vx *= 1 - 2 * fast;
      b.touch = true;
    }
    const v = Math.hypot(b.vx, b.vy);
    // a long one lies along the plank, a round one turns
    if (b.len > 0.4) {
      if (inDish(b)) b.on = 0;
      if (b.touch)
        b.a += Math.atan2(Math.sin(2 * (b.on - b.a)), Math.cos(2 * (b.on - b.a))) * 0.5 * (1 - Math.exp(-12 * fast));
    } else b.a += (b.touch ? b.roll : b.vx) * (fast / rad(b));
    // a dish is a little hollow: what lies in it comes to rest in the middle
    const bed =
      b.touch && [...dishes, plate].find(d => !d.open && Math.abs(b.x - d.x) < 36 && b.y > d.y - 50 && b.y < d.y);
    if (bed) b.vx += ((bed.x - b.x) * 9 - b.vx * 2) * fast;
    b.still = v < 9 ? b.still + dt : 0;
    b.wet = Math.max(0, b.wet - dt * 0.04);
    if (b.x > curtain.x0 && b.x < curtain.x1 && b.y > curtain.y0 && b.y < curtain.y1) {
      b.choc = Math.min(1.1, b.choc + dt * 1.05);
      b.wet = 1;
      b.under = true;
    } else b.under = false;
    // the xylophone in the long way round
    if (b.touch && b.x > 412 && b.x < 640 && b.y > 660 && b.y < 740) {
      const i = Math.floor((b.x - 412) / 38);
      if (i !== b.bar) {
        b.bar = i;
        sfx.note(i);
        ring[i] = 1;
      }
    }
    for (const d of dishes)
      if (d.wait && b.still > 0 && Math.abs(b.x - d.x) < d.w / 2 + 6 && Math.abs(b.y - d.y + rad(b)) < 12) {
        b.rest = (b.rest || 0) + dt;
        if (b.rest > d.wait) drop(d, b);
      }
    if (!rolls.ball && b.x < 176 && b.x > 96 && b.y > 256 && b.y < 292) take(rolls, b, 'rolls');
    if (!oven.ball && !(b.hot > now) && b.x > 566 && b.x < 690 && b.y > 480 && b.y < 540) take(oven, b, 'oven');
    if (!lift.ball && lift.y > 960 && b.x < 78 && b.y > 930 && b.y < 990) take(lift, b, 'lift');
    // nothing gets stuck for good: one that lies still where it should roll gives a little hop
    if (b.still > 3 && !inDish(b) && b.y < 990) {
      b.vy = -120;
      b.vx = (Math.random() - 0.5) * 90;
      b.still = 0;
    }
  }
  for (let i = 0; i < balls.length; i++)
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i],
        b = balls[j];
      if (a.st !== 'free' || b.st !== 'free') continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 1,
        n = rad(a) + rad(b);
      if (d < n) {
        const q = (n - d) / 2 / d;
        a.x -= dx * q;
        a.y -= dy * q;
        b.x += dx * q;
        b.y += dy * q;
        const v = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / d;
        if (v < 0) {
          a.vx += (dx / d) * v * 0.55;
          a.vy += (dy / d) * v * 0.55;
          b.vx -= (dx / d) * v * 0.55;
          b.vy -= (dy / d) * v * 0.55;
        }
      }
    }
  machines(dt);
  crumbs(dt);
}
const ring = [0, 0, 0, 0, 0, 0];
const take = (m, b, st) => {
  m.ball = b;
  m.t = 0;
  m.from = [b.x, b.y];
  b.st = st;
  b.rest = 0;
};
const free = (b, x, y, vx = 0, vy = 0) => Object.assign(b, { x, y, vx, vy, st: 'free', still: 0, rest: 0 });
const inDish = b =>
  dishes.some(d => Math.abs(b.x - d.x) < d.w / 2 + 14 && b.y > d.y - 60 && b.y < d.y + 4) ||
  (Math.abs(b.x - plate.x) < 46 && b.y > plate.y - 70);
function drop(d, b) {
  d.open = 0.85;
  sfx.hatch();
  if (b) ((b.rest = 0), (focus = b));
}
function machines(dt) {
  const r = rolls.ball;
  if (r) {
    rolls.t += dt / 0.8;
    rolls.a += dt * 10;
    const k = rolls.t;
    if (k < 0.2) {
      r.x = mix(rolls.from[0], rolls.x, k / 0.2);
      r.y = mix(rolls.from[1], rolls.y - 26, k / 0.2);
    } else {
      if (r.len0 === undefined) ((r.len0 = r.len), sfx.roll());
      r.len = Math.min(LONG, r.len0 + 0.85 * Math.min(1, (k - 0.2) / 0.7));
      r.air *= 1 - dt * 1.2;
      r.a = Math.PI / 2;
      r.y = mix(rolls.y - 26, rolls.y + 28, (k - 0.2) / 0.8);
    }
    if (k >= 1) {
      delete r.len0;
      free(r, rolls.x, rolls.y + 30, 10, 20);
      rolls.ball = null;
    }
  }
  const o = oven.ball;
  oven.glow = mix(oven.glow, o ? 1 : 0.25, 1 - Math.exp(-4 * dt));
  if (o) {
    oven.t += dt;
    if (oven.t < 0.35) {
      o.x = mix(oven.from[0], oven.x, oven.t / 0.35);
      o.y = mix(oven.from[1], oven.y + 6, oven.t / 0.35);
    }
    if (oven.t > 1.4) {
      o.baked = Math.min(1.6, o.baked + 0.8);
      o.wet = 0;
      free(o, oven.x - 6, oven.y + 6, -60, 0);
      o.y = 540;
      o.hot = now + 3;
      oven.ball = null;
      sfx.ding();
    }
  }
  const l = lift.ball;
  if (l) {
    lift.t += dt / 2.4;
    const k = clamp((lift.t - 0.08) / 0.84, 0, 1),
      e = k * k * (3 - 2 * k);
    lift.y = mix(966, 44, e);
    l.x = mix(lift.from[0], lift.x, Math.min(1, lift.t * 12));
    l.y = lift.y - 12;
    if (lift.t >= 1) {
      free(l, 72, 38, 70, 0);
      lift.ball = null;
      sfx.tick();
    }
  } else lift.y = mix(lift.y, 966, 1 - Math.exp(-3 * dt));
  bellows.k = Math.max(0, bellows.k - dt * 3.4);
  shaker.k = Math.max(0, shaker.k - dt * 4);
  ring.forEach((v, i) => (ring[i] = Math.max(0, v - dt * 2.2)));
  for (const k of knobs)
    if (k.down) {
      k.t = (k.t || 0) - dt;
      if (k.t <= 0) {
        k.t = 0.1;
        drops.push({ x: 375 + (Math.random() - 0.5) * 7, y: 72, vy: 40, c: k.c });
      }
    }
  // a new ball of dough whenever the top is empty
  if (
    !balls.some(b => b.y < 150) &&
    !lift.ball &&
    balls.length < 6 &&
    !(focus && focus.st !== 'gone' && balls.length > 2)
  ) {
    const b = dough(84, 30);
    b.vx = 50;
    balls.push(b);
    if (!focus) focus = b;
  }
  for (const f of folk) {
    f.up = mix(f.up, f.air > 0 ? 1 : 0, 1 - Math.exp(-(f.air > 0 ? 1.6 : 1.1) * dt));
    f.air = Math.max(0, f.air - dt / 9);
    f.long = mix(f.long, f.len > 0 ? 1 : 0, 1 - Math.exp(-5 * dt));
    f.len = Math.max(0, f.len - dt / 6);
    f.choc = Math.max(0, f.choc - dt / 9);
    f.hap = Math.max(0, f.hap - dt);
    if (f.chew > 0) {
      f.chew -= dt;
      if (f.chew <= 0) after(f);
    }
    if (f.sneeze > 0) {
      f.sneeze -= dt;
      if (f.sneeze <= 0) {
        sfx.sneeze();
        for (const s of f.spr)
          bits.push({
            x: f.x - 10,
            y: f.y - f.mouth - up(f),
            vx: -40 - Math.random() * 190,
            vy: -60 - Math.random() * 150,
            c: s[2],
            a: s[3],
            w: 9
          });
        f.spr = [];
      }
    }
  }
}
const up = f => f.up * 74 * (0.6 + 0.4 * Math.min(1, f.big || 1)) * (f.id === 'bear' ? 0.35 : 1);
function crumbs(dt) {
  for (const d of drops) {
    d.vy += 700 * dt;
    d.y += d.vy * dt;
    for (const b of balls)
      if (b.st === 'free' && Math.hypot(b.x - d.x, b.y - d.y) < rad(b) + 4) {
        d.gone = true;
        b.paint[d.c] += 0.12;
        const m = b.paint[0] + b.paint[1] + b.paint[2];
        if (m > 1.6) b.paint = b.paint.map(v => (v * 1.6) / m);
        b.wet = 1;
        sfx.drip();
      }
    if (d.y > 112 && d.y < 130) d.gone = true;
    if (d.y > H) d.gone = true;
  }
  drops = drops.filter(d => !d.gone);
  for (const s of bits) {
    if (s.rest) {
      if (s.dish && s.dish.open > 0) ((s.rest = 0), (s.dish = null), (s.vy = 0), (s.fell = 1));
      continue;
    }
    s.vy += 620 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.a += dt * 7;
    for (const b of balls)
      if (!s.fell && b.st === 'free' && Math.hypot(b.x - s.x, b.y - s.y) < rad(b) + 3) {
        if (b.wet > 0.05 && b.spr.length < 60) {
          // where it lands on the sweet as it lies: anywhere on the side that is up, and the shake turns it a little
          const t = -Math.PI * (0.08 + 0.84 * Math.random()) - b.a,
            q = 0.25 + 0.68 * Math.sqrt(Math.random());
          b.spr.push([Math.cos(t) * q, Math.sin(t) * q, s.c, s.a]);
          if (b.len < 0.4) b.a += (Math.random() - 0.3) * 0.22;
          s.gone = true;
        } else {
          // dry: they bounce off
          const n = Math.hypot(s.x - b.x, s.y - b.y) || 1;
          s.vx = ((s.x - b.x) / n) * 120 + (Math.random() - 0.5) * 90;
          s.vy = -90 - Math.random() * 90;
          s.y -= 4;
        }
        break;
      }
    if (
      !s.fell &&
      s.vy > 0 &&
      Math.abs(s.x - shak.x) < shak.w / 2 + 4 &&
      s.y > shak.y - 7 &&
      s.y < shak.y + 6 &&
      !shak.open
    ) {
      s.y = shak.y - 5 - Math.random() * 3;
      s.rest = 1;
      s.dish = shak;
    }
    if (s.y > 1006 + (s.w || 4)) ((s.rest = 1), (s.y = 1006 + (s.w || 4) + Math.random() * 14));
  }
  bits = bits.filter(s => !s.gone);
  if (bits.length > 260) bits.splice(0, bits.length - 260);
}

/* ---- eating: whoever eats one becomes a bit like it ---- */
function eat(f, b) {
  balls = balls.filter(q => q !== b);
  b.st = 'gone';
  f.meal = b;
  f.ate = true;
  f.chew = 0.9;
  f.hap = 6;
  (b.baked ? sfx.crunch : sfx.gulp)();
  if (b.baked) folk.forEach(q => q !== f && (q.look = 1.4));
  upAt = now + 6.5;
}
function after(f) {
  const b = f.meal;
  if (Math.max(...b.paint) > 0.05) f.tint = colourOf(b.paint);
  else f.tint = null;
  if (b.air > 0.2) ((f.air = 1), (f.big = b.air), sfx.puff());
  if (b.len > 0.4) ((f.len = 1), (f.much = Math.min(1, b.len / 1.7)), sfx.boing());
  if (b.choc > 0.1) f.choc = 1;
  if (b.spr.length > 2) ((f.spr = b.spr), (f.sneeze = 1.5));
}

/* ---- her finger ---- */
let fingers = new Map();
function down(id, x, y) {
  wake();
  idle = 0;
  const near = (p, r) => Math.hypot(p.x - x, p.y - y) < r;
  const b = balls
      .filter(q => q.st === 'free' || q.st === 'lift')
      .sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0],
    onBall = b && near(b, 30);
  const k = knobs.find(q => near(q, 32));
  const F = { x0: x, y0: y, x, y };
  fingers.set(id, F);
  if (k) return ((k.down = true), (k.t = 0), (F.end = () => (k.down = false)));
  if (onBall && b.st === 'free') return ((F.ball = b), (focus = b));
  if (near(shaker, 44)) return shake();
  if (near(bellows, 42) || near({ x: bell.x, y: bell.y + 6 }, 26)) return puff();
  const f = flaps.find(q => near(q, 54));
  if (f) return (F.flap = f);
  const w = folk.find(q => Math.abs(q.x - x) < 34 && y > q.y - q.h - up(q) && y < q.y);
  if (w) return ((w.hap = 1.2), sfx.hop());
  F.scroll = view.y;
}
function move(id, x, y) {
  const F = fingers.get(id);
  if (!F) return;
  F.x = x;
  F.y = y;
  const far = Math.hypot(x - F.x0, y - F.y0);
  if (F.ball && (F.held || far > 9)) {
    F.held = true;
    F.ball.st = 'held';
  }
  if (F.flap && far > 8) {
    const f = F.flap,
      s = Math.sign(F.x0 - f.x || 1);
    f.hold = { a: Math.atan2((y - F.y0) * s * 1.3, Math.abs(F.x0 - f.x) + 16) + f.side * 0.38 };
    F.turned = true;
  }
}
function lifted(id) {
  const F = fingers.get(id);
  if (!F) return;
  fingers.delete(id);
  F.end && F.end();
  if (F.flap) {
    const f = F.flap;
    if (F.turned) f.side = f.a > 0 ? 1 : -1;
    else f.side *= -1;
    f.hold = null;
    sfx.tick();
  }
  if (F.ball) {
    const b = F.ball;
    if (F.held) {
      const f = folk.find(q => Math.abs(q.x - b.x) < 34 && b.y > q.y - q.h - up(q) - 24 && b.y < q.y);
      if (f && f.chew <= 0) return eat(f, b);
      free(b, b.x, b.y, clamp((F.vx || 0) * 0.4, -160, 160), clamp((F.vy || 0) * 0.4, -160, 160));
    } else tapBall(b);
  }
}
function tapBall(b) {
  const d = dishes.find(q => Math.abs(b.x - q.x) < q.w / 2 + 14 && b.y > q.y - 60 && b.y < q.y + 4);
  if (d) return drop(d, b);
  if (Math.abs(b.x - plate.x) < 46 && b.y > plate.y - 70) return eat(folk[1], b);
  b.vy = -150;
  sfx.hop();
}
function puff() {
  bellows.k = 1;
  sfx.puff();
  for (const b of balls)
    if (b.st === 'free' && Math.abs(b.x - bell.x) < 40 && b.y > bell.y - 130 && b.y < bell.y) {
      b.air = Math.min(1, b.air + 0.34);
      b.vy = -90 - 130 * b.air;
      b.rest = 0;
      focus = b;
    }
}
function shake() {
  shaker.k = 1;
  sfx.shake();
  for (let i = 0; i < 14; i++)
    bits.push({
      x: shaker.x + (Math.random() - 0.5) * 34,
      y: shaker.y + 24,
      vx: (Math.random() - 0.5) * 30,
      vy: 20 + Math.random() * 40,
      c: (Math.random() * 5) | 0,
      a: Math.random() * 6
    });
  for (const b of balls)
    if (b.st === 'free' && Math.abs(b.x - shak.x) < 40 && b.y > shak.y - 60 && b.y < shak.y) b.rest = 0;
}

/* ---- the picture follows the sweet ---- */
function follow(dt) {
  view.look = Math.max(0, view.look - dt);
  if (!balls.includes(focus)) focus = null;
  const held = [...fingers.values()].find(f => f.held),
    max = Math.max(0, view.foot - view.h);
  let to = view.y;
  if (held) {
    // holding one near the edge of the picture moves it along
    const y = held.y - view.y;
    if (y < 60) to = view.y - 240 * dt * 6;
    if (y > view.h - 60) to = view.y + 240 * dt * 6;
  } else if (view.look > 0) return;
  else if (focus) to = focus.y > 860 ? max : focus.y - view.h * 0.48;
  else if (now > upAt) {
    focus = balls.filter(b => b.y < 150)[0] || null;
  }
  to = clamp(to, 0, max);
  const d = (to - view.y) * (1 - Math.exp(-(held ? 6 : 5) * dt));
  view.y += d;
  if (held) {
    held.y += d;
  }
}
let acc = 0;
function tick(dt) {
  acc += dt;
  while (acc > 0) {
    step(1 / 240);
    acc -= 1 / 240;
  }
  for (const F of fingers.values())
    if (F.held)
      ((F.ball.x += (F.x - F.ball.x) * (1 - Math.exp(-22 * dt))),
        (F.ball.y += (F.y - 14 - F.ball.y) * (1 - Math.exp(-22 * dt))),
        (F.ball.vx = F.ball.vy = 0));
  follow(dt);
}
/** what lies finished at the bottom (it leaves with her), and what each of them has eaten since the last time */
export function collect() {
  for (const id of [...fingers.keys()]) lifted(id);
  // (still chewing: it works outside)
  for (const f of folk)
    if (f.chew > 0) {
      f.chew = 0;
      after(f);
    }
  const made = b =>
      b.len > 0.1 || b.air > 0.1 || b.choc > 0.1 || b.baked > 0.1 || b.spr.length > 2 || Math.max(...b.paint) > 0.05,
    ready = balls.filter(b => b.st === 'free' && b.y > 880 && made(b));
  balls = balls.filter(b => !ready.includes(b));
  const ate = folk
    .filter(f => f.ate)
    .map(f => ({ id: f.id, tint: f.tint, air: f.meal.air, len: f.meal.len, choc: f.meal.choc }));
  for (const f of folk) f.ate = false;
  return [ready.map(({ paint, len, air, choc, baked, spr }) => ({ paint, len, air, choc, baked, spr, wet: 0 })), ate];
}
/** for the checks, and for a scene set by hand */
export const by = {
  open: b => drop(cup, b),
  lose: q => (balls = balls.filter(b => b !== q)),
  drop: o => {
    const b = Object.assign(dough(0, 0), o);
    balls.push(b);
    focus = b;
    return b;
  },
  clear: () => {
    balls = [];
    bits = [];
    focus = null;
  }
};
export {
  W,
  H,
  T,
  FL,
  CREAM,
  PAINT,
  SPR,
  lines,
  dishes,
  cup,
  bell,
  shak,
  plate,
  flaps,
  knobs,
  bellows,
  shaker,
  oven,
  rolls,
  lift,
  curtain,
  balls,
  drops,
  bits,
  folk,
  fingers,
  now,
  focus,
  ring,
  rad,
  css,
  hex,
  dark,
  up,
  solids,
  step,
  tick,
  down,
  move,
  lifted,
  eat,
  dough,
  clamp,
  mix
};
