// The sweet works on the candy island (docs/islands/regenboog-party-plan.md, step 5): a wall over the whole picture, seen from
// the front. A ball of dough really rolls (circles on lines); what it passes changes it, in the order it passes. Every plank tips
// under a finger. Any ball can be picked up and dropped anywhere, so nothing is ever lost. Who eats a sweet becomes a bit like it.
//   a sweet = { paint: red, yellow, blue drops; len; air; choc; sprinkles; baked; wet }
// Its measures and its pace were tuned by playing: TEMPO, LONG, the dishes' width, and every gap wider than a full star.
// The way out: the round x at the top right, or Escape. What lies on the wall lies there the next time; the sweets that have come all
// the way down go out with her, to the party table (partytable.js), and what they ate shows outside for a while (sweetmood.js).
import * as K from './worksdraw.js';
import { E, U, P, S, C, TAU, rng } from './cut.js';
import { wake, sfx } from './workssnd.js';
const { R, flat, shade } = K,
  CREAM = '#f7f1e5';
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
  camY = 0,
  look = 0, // seconds the picture stays where she dragged it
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
  F.scroll = camY;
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

/* ---- the drawing: the wall once, the rest each frame ---- */
let cv = null,
  g = null,
  who = { kid: 'fenna', wear: {}, look: {} },
  DPR = 1,
  k = 1,
  vh = 313,
  ox = 0,
  wall = null;
const sprites = new Map();
function sprite(key, w, h, draw) {
  if (!sprites.has(key)) {
    const c = document.createElement('canvas'),
      s = 3;
    c.width = w * s;
    c.height = h * s;
    const q = c.getContext('2d');
    q.scale(s, s);
    q.translate(w / 2, h / 2);
    q.colour = true;
    K.use(q, w, h);
    draw(q);
    c.lw = w;
    c.lh = h;
    sprites.set(key, c);
  }
  return sprites.get(key);
}
const stamp = (c, x, y, a = 0, sx = 1, sy = 1) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(sx, sy);
  g.drawImage(c, -c.lw / 2, -c.lh / 2, c.lw, c.lh);
  g.restore();
};
const plank = (l, c1 = '#c9605e', c2 = '#fbe3b4') => {
  const dx = l.x2 - l.x1,
    dy = l.y2 - l.y1,
    n = Math.hypot(dx, dy),
    ux = (-dy / n) * T,
    uy = (dx / n) * T,
    s = uy < 0 ? -1 : 1;
  flat(
    c1,
    P([
      [l.x1 - ux * s, l.y1 - uy * s],
      [l.x2 - ux * s, l.y2 - uy * s],
      [l.x2 + ux * s * 1.6, l.y2 + uy * s * 1.6],
      [l.x1 + ux * s * 1.6, l.y1 + uy * s * 1.6]
    ]),
    { edge: 1.4 }
  );
  flat(
    c2,
    P([
      [l.x1 - ux * s, l.y1 - uy * s],
      [l.x2 - ux * s, l.y2 - uy * s],
      [l.x2, l.y2],
      [l.x1, l.y1]
    ]),
    { lift: 0 }
  );
};
function drawWall() {
  const s = Math.min(2, Math.max(1, k * DPR));
  wall = document.createElement('canvas');
  wall.width = W * s;
  wall.height = H * s;
  const q = wall.getContext('2d');
  q.scale(s, s);
  q.colour = true;
  K.use(q, W, H);
  K.sky('#f9dfbd', '#f1c296');
  for (let i = 0; i < 16; i++) {
    q.fillStyle = i % 2 ? 'rgba(255,240,215,.35)' : 'rgba(230,160,110,.10)';
    q.fillRect(i * 48, 0, 48, H);
  }
  // each storey of the wall has a tint of its own, so that she sees how far down it is
  [
    ['#f7c9c4', 0, 226],
    ['#cfe6da', 226, 446],
    ['#f3dfa6', 446, 660],
    ['#d9cdf0', 660, 872]
  ].forEach(([c, a, b]) => {
    q.globalAlpha = 0.3;
    q.fillStyle = c;
    q.fillRect(70, a, 670, b - a);
    q.globalAlpha = 1;
  });
  K.ground('#d99a62', '#a8683c', R(-10, 996, 770, 60), 0);
  // the lift's shaft
  flat('#e9b98a', R(16, 14, 56, 984, 10), { edge: 1.4 });
  flat('#8a5a3c', R(20, 18, 48, 976, 8), { lift: 0 });
  for (const x of [28, 60]) flat('#c98f62', R(x - 1.5, 20, 3, 972), { lift: 0.2 });
  // the pipe from the three taps
  flat('#8fbfa9', U(R(300, 40, 150, 9, 4), R(367, 40, 16, 24, 3)), { edge: 1.4 });
  flat('#fbf5ea', R(364, 58, 22, 9, 3), { edge: 1 });
  // oven
  flat(
    '#a86a5a',
    q2 => {
      q2.moveTo(564, 556);
      q2.lineTo(564, 500);
      q2.arc(628, 500, 64, Math.PI, 0);
      q2.lineTo(692, 556);
      q2.closePath();
    },
    { edge: 1.8 }
  );
  for (const [x, y] of [
    [584, 466],
    [612, 448],
    [646, 448],
    [674, 466]
  ])
    flat('#c08470', R(x - 10, y - 4, 20, 8, 2), { lift: 0.2 });
  flat('#a86a5a', R(618, 412, 22, 30, 3), { edge: 1.4 });
  flat(
    '#4a2a2c',
    q2 => {
      q2.moveTo(584, 548);
      q2.lineTo(584, 516);
      q2.arc(628, 516, 44, Math.PI, 0);
      q2.lineTo(672, 548);
      q2.closePath();
    },
    { lift: 0 }
  );
  // the trough the chocolate falls from, the pan it falls in
  flat('#8a5238', R(198, 408, 94, 15, 5), { edge: 1.5 });
  flat(
    '#8a5238',
    S([
      [196, 524],
      [294, 524],
      [288, 540],
      [202, 540]
    ]),
    { edge: 1.4 }
  );
  for (const l of lines) if (!l.bare && !l.bars) plank(l);
  for (const l of lines) if (l.bare) flat('#c9605e', R(l.x1 - 4, l.y1, 6, l.y2 - l.y1, 3), { edge: 1.2 });
  const b = lines.find(l => l.bars);
  plank(b, '#8a5a3c', '#a87650');
  for (const d of [...dishes, plate]) for (const l of d.lips) plank(l, '#8fbfa9', '#b9dccb');
  // the table with the plate
  flat('#c79a66', R(468, 950, 6, 58), { edge: 0.6 });
  flat('#c79a66', R(536, 950, 6, 58), { edge: 0.6 });
  flat(
    '#fffaf0',
    q2 => {
      q2.moveTo(452, 940);
      q2.lineTo(558, 940);
      q2.lineTo(560, 958);
      for (let i = 8; i > 0; i--) q2.quadraticCurveTo(450 + (110 * (i - 0.5)) / 8, 970, 450 + (110 * (i - 1)) / 8, 958);
      q2.closePath();
    },
    { edge: 1.2 }
  );
  flat('#9ed9cf', E(505, 939, 36, 6), { edge: 1.2 });
  // where the dough comes from
  flat(
    '#f3c0cd',
    S([
      [66, 8],
      [128, 8],
      [120, 30],
      [104, 40],
      [80, 40]
    ]),
    { edge: 1.5 }
  );
  flat('#f7e3c0', E(97, 10, 26, 6), { lift: 0.3 });
  K.finish(0.08);
}
/** what a sweet does to the drawing of a sister (kids.js `wear`): her hair its colour, chocolate round her mouth */
export const mood = f => ({
  ...(f.tint ? { verf: [hex(f.tint), hex(dark(f.tint, 0.16))] } : {}),
  ...(f.choc > 0 ? { baard: 1 } : {})
});
const kidCard = f => {
  return K.kid(who.kid, {
    view: f.hap > 0 ? 'front' : 'side',
    pose: f.up > 0.3 || f.hap > 4.4 ? 'up' : 'stand',
    wear: { ...who.wear, ...mood(f) },
    look: who.look
  });
};
const tinted = new Map();
/** a figure that takes a colour all over, its face still showing */
function tintCard(key, c, tint, how) {
  if (!tint) return c;
  const q = key + hex(tint);
  if (!tinted.has(q)) {
    const n = document.createElement('canvas');
    n.width = c.width;
    n.height = c.height;
    const t = n.getContext('2d');
    t.drawImage(c, 0, 0);
    t.globalCompositeOperation = 'multiply';
    t.fillStyle = css(tint.map(v => mix(255, v, how)));
    t.fillRect(0, 0, n.width, n.height);
    t.globalCompositeOperation = 'destination-in';
    t.drawImage(c, 0, 0);
    n.lw = c.lw;
    n.lh = c.lh;
    if (tinted.size > 40) tinted.clear();
    tinted.set(q, n);
  }
  return tinted.get(q);
}
function drawFolk(f) {
  const bob = f.up > 0.05 ? Math.sin(now * 2.2 + f.x) * 4 * f.up : 0,
    y = f.y - up(f) + bob,
    hop = f.hap > 0 && f.up < 0.05 && f.chew <= 0 && f.hap < 1.2 ? Math.abs(Math.sin(f.hap * 5.2)) * 9 : 0;
  let c;
  if (f.id === 'girl') c = kidCard(f);
  else if (f.id === 'baby')
    c = tintCard('baby', K.baby(f.sneeze > 0 ? 'shake' : f.chew > 0 ? 'nose' : 'peer'), f.tint, 0.75);
  else
    c = f.tint
      ? tintCard('bear' + (f.hap > 0), K.bear(f.hap > 0 ? 13 : 12), f.tint, 1)
      : K.bear(f.hap > 0 && f.chew <= 0 ? 1 : 0);
  const chew = f.chew > 0 ? Math.sin(now * 26) * 0.02 : 0,
    pre = f.sneeze > 0 ? (f.sneeze < 1 ? (1 - f.sneeze) * 0.16 : 0) : 0,
    tall = 1 + chew + f.long * 0.42 * (f.much || 1) * (1 + 0.05 * Math.sin(now * 9)),
    w = (f.h * c.lw) / c.lh;
  g.save();
  g.fillStyle = 'rgba(70,40,60,.25)';
  g.beginPath();
  g.ellipse(f.x, f.y, w * (0.36 - 0.12 * f.up), 5, 0, 0, TAU);
  g.fill();
  g.translate(f.x, y - hop);
  g.rotate(pre * 1.2 + (f.up > 0.05 ? Math.sin(now * 1.7 + f.x) * 0.07 * f.up : 0));
  const flip = f.id !== 'bear' && !(f.id === 'girl' && f.hap > 0) ? -1 : 1;
  g.scale(flip / Math.sqrt(tall), tall);
  g.drawImage(c, -w / 2, -f.h * 0.97, w, f.h);
  // (hers is in her own drawing)
  if (f.choc > 0 && f.id !== 'girl') {
    g.globalAlpha = Math.min(1, f.choc * 4);
    const [mx, my, s] = f.id === 'bear' ? [0, f.h * 0.555, 13] : [w * 0.37, f.h * 0.29, 6];
    g.fillStyle = '#7a4630';
    g.beginPath();
    for (let i = 0; i <= 6; i++) g.lineTo(mx + (i / 3 - 1) * s, -my - s * 0.25);
    for (let i = 6; i >= 0; i--)
      g.quadraticCurveTo(
        mx + ((i + 0.5) / 3 - 1) * s,
        -my + s * (0.9 + 0.5 * Math.sin((i / 6) * Math.PI)),
        mx + (i / 3 - 1) * s,
        -my + s * 0.35 * Math.sin((i / 6) * Math.PI)
      );
    g.fill();
    g.strokeStyle = '#4a2320';
    g.lineWidth = 1.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(mx, -my - s * 0.05, s * 0.4, 0.3, 2.8);
    g.stroke();
  }
  g.restore();
}
function curtainDraw() {
  g.save();
  g.fillStyle = '#7a4630';
  g.beginPath();
  g.moveTo(206, 420);
  g.lineTo(284, 420);
  const n = 7;
  for (let i = n; i >= 0; i--) {
    const x = 206 + (78 * i) / n;
    g.lineTo(x, 526 + (i % 2 ? 4 : 0) + Math.sin(now * 6 + i) * 1.5);
  }
  g.closePath();
  g.globalAlpha = 0.93;
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,235,215,.2)';
  for (let i = 0; i < 6; i++) {
    const x = 212 + i * 12.5,
      y = 424 + ((now * 90 + i * 37) % 70);
    g.fillRect(x, y, 3, 28);
  }
  g.restore();
}
function draw() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = '#f1c296';
  g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(DPR * k, 0, 0, DPR * k, ox * DPR, -camY * k * DPR);
  g.drawImage(wall, 0, 0, W, H);
  // the lift's bucket
  stamp(
    sprite('bucket', 50, 44, () => {
      flat(
        '#b8a0e6',
        S([
          [-19, -10],
          [19, -10],
          [14, 14],
          [-14, 14]
        ]),
        { edge: 1.4 }
      );
      flat(shade('#b8a0e6', 0.25), R(-20, -13, 40, 6, 2), { edge: 0.8, lift: 0.3 });
    }),
    lift.x,
    lift.y + 4
  );
  g.strokeStyle = '#fbe3b4';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(lift.x, 16);
  g.lineTo(lift.x, lift.y - 9);
  g.stroke();
  // taps
  for (const q of knobs)
    stamp(
      sprite('knob' + q.c, 64, 64, () => {
        flat('#fbf5ea', R(-4, 10, 8, 16, 2), { edge: 0.8 });
        flat(
          PAINT[q.c],
          U(
            ...[0, 1, 2, 3, 4, 5].map(i => E(Math.cos((i * TAU) / 6) * 15, Math.sin((i * TAU) / 6) * 15, 8, 8)),
            E(0, 0, 17, 17)
          ),
          { edge: 1.6 }
        );
        flat(shade(PAINT[q.c], 0.35), E(0, 0, 8, 8), { lift: 0.3 });
      }),
      q.x,
      q.y + (q.down ? 3 : 0),
      q.down ? 0.5 : 0,
      q.down ? 0.93 : 1,
      q.down ? 0.93 : 1
    );
  for (const d of drops) {
    g.fillStyle = PAINT[d.c];
    g.beginPath();
    g.ellipse(d.x, d.y, 3.2, 5, 0, 0, TAU);
    g.fill();
  }
  // the dishes' floors
  for (const d of dishes)
    stamp(
      sprite('floor' + d.w, d.w + 14, 24, () => flat('#8fbfa9', R(-d.w / 2 - 1, -4, d.w + 2, 8, 3), { edge: 1.2 })),
      d.x - (d.w / 2) * (1 - Math.cos(d.k * 1.5)),
      d.y + (d.w / 2) * Math.sin(d.k * 1.5),
      (d.k || 0) * 1.5
    );
  // oven's fire
  g.save();
  g.globalCompositeOperation = 'lighter';
  const q = g.createRadialGradient(628, 540, 4, 628, 530, 54);
  q.addColorStop(0, `rgba(255,160,70,${0.75 * oven.glow + 0.08 * Math.sin(now * 9)})`);
  q.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(584, 548);
  g.lineTo(584, 516);
  g.arc(628, 516, 44, Math.PI, 0);
  g.lineTo(672, 548);
  g.fill();
  g.restore();
  // the xylophone in the long way
  const bl = lines.find(l => l.bars),
    ba = Math.atan2(bl.y2 - bl.y1, bl.x2 - bl.x1);
  for (let i = 0; i < 6; i++) {
    const m = (i + 0.5) / 6;
    stamp(
      sprite('bar' + i, 44, 22, () =>
        flat(['#e98f7e', '#f0b070', '#f2d86b', '#a8d8a0', '#8fbfe8', '#b8a0e6'][i], R(-17, -5, 34, 10, 4), {
          edge: 1.2
        })
      ),
      mix(bl.x1, bl.x2, m),
      mix(bl.y1, bl.y2, m) + 1 + ring[i] * 2.5,
      ba
    );
  }
  stamp(
    sprite('pipe', 80, 40, () =>
      flat(
        '#fbf5ea',
        P([
          [-34, -8],
          [22, 0],
          [22, 9],
          [-34, 0]
        ]),
        { edge: 1.2 }
      )
    ),
    654,
    304
  );
  for (const s of bits) if (s.dish || s.y < 1000) crumb(s);
  // the rollers' back
  for (const b of balls) if (b.st !== 'held' && b.st !== 'lift' && !b.under) ball(b);
  if (lift.ball) (ball(lift.ball), stamp(sprites.get('bucket'), lift.x, lift.y + 4));
  curtainDraw();
  for (const b of balls) if (b.under) ((g.globalAlpha = 0.35), ball(b), (g.globalAlpha = 1));
  for (const s of [-1, 1])
    stamp(
      sprite('roller', 54, 54, () => {
        flat('#d9a066', E(0, 0, 21, 21), { edge: 1.6 });
        flat('#b97a48', E(0, 0, 7, 7), { lift: 0.3 });
        for (let i = 0; i < 6; i++)
          flat('#c48a54', E(Math.cos((i * TAU) / 6) * 14, Math.sin((i * TAU) / 6) * 14, 2.6, 2.6), { lift: 0 });
      }),
      rolls.x + s * (rolls.ball ? 28 : 25),
      rolls.y,
      -s * rolls.a
    );
  for (const f of flaps)
    stamp(
      sprite('flap', 130, 60, () => {
        flat('#f2ca62', R(-FL - 4, -T, FL * 2 + 8, T * 2.6, 4), { edge: 1.8 });
        flat('#fbe9a8', R(-FL - 2, -T, FL * 2 + 4, T, 2), { lift: 0 });
        flat('#ef8fae', E(0, 2, 14, 14), { edge: 1.6 });
        flat(shade('#ef8fae', 0.4), E(0, 2, 5, 5), { lift: 0.3 });
      }),
      f.x,
      f.y,
      f.a
    );
  // bellows under the dish: press, and it breathes
  const sq = 1 - 0.42 * Math.sin(bellows.k * Math.PI * 0.5);
  stamp(
    sprite('bellows', 84, 84, () => {
      flat('#c9605e', R(-25, -26, 50, 52, 8), { edge: 1.8 });
      for (let i = 0; i < 3; i++) flat(shade('#c9605e', -0.18), R(-25, -15 + i * 13, 50, 4), { lift: 0 });
      flat('#8a5a3c', R(-29, -32, 58, 10, 4), { edge: 1.4 });
      flat('#8a5a3c', R(-29, 22, 58, 10, 4), { edge: 1.4 });
      flat('#f2ca62', E(0, -34, 9, 6), { edge: 1 });
    }),
    bellows.x + 6,
    bellows.y + 30 * (1 - sq) + 6,
    0,
    1,
    sq
  );
  if (bellows.k > 0.2) {
    g.strokeStyle = `rgba(255,255,255,${bellows.k * 0.9})`;
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (const i of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(bell.x + i * 13, bell.y - 34 - (1 - bellows.k) * 40);
      g.lineTo(bell.x + i * 13, bell.y - 48 - (1 - bellows.k) * 50);
      g.stroke();
    }
  }
  stamp(
    sprite('shaker', 90, 90, () => {
      flat('#f7f1e5', R(-22, -26, 44, 40, 8), { edge: 1.8 });
      const r = rng(5);
      for (let i = 0; i < 26; i++) flat(SPR[1 + (i % 4)], R(-17 + r() * 31, -20 + r() * 27, 6, 2.6, 1), { lift: 0 });
      flat(
        '#8fd0c2',
        S([
          [-24, 12],
          [24, 12],
          [17, 25],
          [-17, 25]
        ]),
        { edge: 1.4 }
      );
      for (const x of [-9, 0, 9]) flat('#4a2a2c', E(x, 20, 1.7, 1.7), { lift: 0 });
    }),
    shaker.x,
    shaker.y + Math.sin(shaker.k * 12) * 4 * shaker.k,
    Math.sin(shaker.k * 14) * 0.2 * shaker.k
  );
  for (const f of folk) drawFolk(f);
  for (const s of bits) if (!s.dish && s.y >= 1000) crumb(s);
  for (const b of balls) if (b.st === 'held') ball(b);
  for (const f of folk) if (f.chew > 0) ball({ ...f.meal, x: f.x, y: f.y - f.mouth - 6, a: 0 }, f.chew / 0.9);
}
const crumb = s => {
  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.a);
  g.fillStyle = SPR[s.c];
  g.fillRect(-3, -1.2, 6, 2.4);
  g.restore();
};
const ball = (b, k2 = 1) =>
  drawSweet(g, b, b.x, b.y - (b.still > 5 && Math.sin(now * 2.2) > 0.93 ? 2 : 0), rad(b) * k2, b.a);

/* ---- the picture follows the sweet ---- */
function follow(dt) {
  look = Math.max(0, look - dt);
  if (!balls.includes(focus)) focus = null;
  const held = [...fingers.values()].find(f => f.held),
    max = Math.max(0, H - vh);
  let to = camY;
  if (held) {
    // holding one near the edge of the picture moves it along
    const y = held.y - camY;
    if (y < 60) to = camY - 240 * dt * 6;
    if (y > vh - 60) to = camY + 240 * dt * 6;
  } else if (look > 0) return;
  else if (focus) to = focus.y > 860 ? max : focus.y - vh * 0.4;
  else if (now > upAt) {
    focus = balls.filter(b => b.y < 150)[0] || null;
  }
  to = clamp(to, 0, max);
  const d = (to - camY) * (1 - Math.exp(-(held ? 6 : 5) * dt));
  camY += d;
  if (held) {
    held.y += d;
  }
}
const at = e => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left - ox) / k, (e.clientY - r.top) / k + camY];
};
const listen = () => {
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
    down(e.pointerId, ...at(e));
  });
  cv.addEventListener('pointermove', e => {
    const F = fingers.get(e.pointerId);
    if (!F) return;
    const [x, y] = at(e);
    if (F.scroll !== undefined) {
      camY = clamp(camY + (F.y - y), 0, Math.max(0, H - vh));
      look = 4;
      [F.x, F.y] = at(e);
      return;
    }
    const t = performance.now();
    F.vx = mix(F.vx || 0, ((x - F.x) * 1000) / Math.max(8, t - (F.t || t - 16)), 0.4);
    F.vy = mix(F.vy || 0, ((y - F.y) * 1000) / Math.max(8, t - (F.t || t - 16)), 0.4);
    F.t = t;
    move(e.pointerId, x, y);
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => lifted(e.pointerId));
  cv.addEventListener(
    'wheel',
    e => {
      camY = clamp(camY + e.deltaY / k, 0, Math.max(0, H - vh));
      look = 4;
      e.preventDefault();
    },
    { passive: false }
  );
};
function size() {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = w * DPR;
  cv.height = h * DPR;
  // the whole width of the wall fits; in a tall window all of its height too, when it can
  k = w / W;
  vh = h / k;
  if (vh > H) ((k = h / H), (vh = H), k * W > w && ((k = w / W), (vh = h / k)));
  ox = (w - W * k) / 2;
  camY = clamp(camY, 0, Math.max(0, H - vh));
  drawWall();
}
let last = 0,
  acc = 0,
  running = false;
function frame(t) {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  tick(dt);
  draw();
}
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
const CSS = `
#sweetworks{position:fixed;inset:0;z-index:10;background:#f1c296;touch-action:none;user-select:none;-webkit-user-select:none}
#sweetworks canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
#sweetworks button{position:absolute;top:8px;right:8px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
#sweetworks svg{width:22px;height:22px}`;
/** she steps in. o: { kid, wear, look } her own drawing, done() when she goes out again */
export function openWorks(o) {
  if (document.getElementById('sweetworks')) return;
  who = o;
  // (coming in she looks as she does outside)
  folk[1].tint = o.tint || null;
  if (!document.getElementById('workscss')) {
    const st = document.createElement('style');
    st.id = 'workscss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const room = document.createElement('div');
  room.id = 'sweetworks';
  room.className = 'padbook';
  cv = document.createElement('canvas');
  g = cv.getContext('2d');
  const out = document.createElement('button');
  out.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#6b5a4a" stroke-width="4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  room.append(cv, out);
  document.body.appendChild(room);
  const close = () => {
      running = false;
      for (const id of [...fingers.keys()]) lifted(id);
      removeEventListener('resize', size);
      removeEventListener('keydown', key, true);
      room.remove();
      // (still chewing: it works outside)
      for (const f of folk)
        if (f.chew > 0) {
          f.chew = 0;
          after(f);
        }
      const made = b =>
          b.len > 0.1 ||
          b.air > 0.1 ||
          b.choc > 0.1 ||
          b.baked > 0.1 ||
          b.spr.length > 2 ||
          Math.max(...b.paint) > 0.05,
        ready = balls.filter(b => b.st === 'free' && b.y > 880 && made(b));
      balls = balls.filter(b => !ready.includes(b));
      const ate = folk
        .filter(f => f.ate)
        .map(f => ({
          id: f.id,
          tint: f.tint,
          ...mood({ tint: f.tint }),
          air: f.meal.air,
          len: f.meal.len,
          choc: f.meal.choc
        }));
      for (const f of folk) f.ate = false;
      o.done?.(
        ready.map(({ paint, len, air, choc, baked, spr }) => ({ paint, len, air, choc, baked, spr, wet: 0 })),
        ate
      );
    },
    key = e => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
    };
  out.addEventListener('click', close);
  addEventListener('keydown', key, true);
  addEventListener('resize', size);
  size();
  listen();
  running = true;
  requestAnimationFrame(t => ((last = t), frame(t)));
}
// for the checks: the state, and time by hand
export const works = {
  // what is drawn of a sweet, in the wall's own measure, and what it may not run through
  shape: b =>
    outline(b, rad(b)).map(([x, y]) => [
      b.x + x * Math.cos(b.a) - y * Math.sin(b.a),
      b.y + x * Math.sin(b.a) + y * Math.cos(b.a)
    ]),
  solid: () => solids(),
  get balls() {
    return balls;
  },
  get cam() {
    return camY;
  },
  get k() {
    return k;
  },
  get ox() {
    return ox;
  },
  folk,
  flaps,
  dishes,
  bits: () => bits,
  knobs,
  bellows,
  shaker,
  plate,
  lift,
  oven,
  stop: () => (running = false),
  tick,
  step,
  open: b => drop(cup, b),
  lose: q => {
    balls = balls.filter(b => b !== q);
  },
  draw,
  dough,
  size,
  drop: o => {
    const b = Object.assign(dough(0, 0), o);
    balls.push(b);
    focus = b;
    return b;
  },
  eat,
  clear: () => {
    balls = [];
    bits = [];
    focus = null;
  }
};
