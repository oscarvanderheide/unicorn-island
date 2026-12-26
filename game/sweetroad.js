// The bears' bakery on the candy island (docs/islands/regenboog-party-plan.md, step 5): one long road seen from the front, and on it one
// sweet that really rolls. In every picture there is one thing only: the bear with the chocolate, the oven, the bear with the
// sprinkles, and at the end the plate where she and her baby wait. The sweet comes to rest in a hollow under each of them.
//   a tap on the bear or the oven   does it, as often as she likes, also when no sweet lies there
//   a tap on the sweet              it hops out and rolls on; on the plate: whoever is nearest eats it
//   a finger on the sweet           picks it up, and it flies on as it is let go, also back up the road
//   a finger anywhere else          slides the picture
// Who eats a sweet becomes a bit like it, here and for a while outside (sweetmood.js). What lies on the plate when she leaves goes out
// with her, to the party table (partytable.js). The way out: the round x at the top right, or Escape.
import * as K from './worksdraw.js';
import { cutout, paperCanvas, piece, ink, line, E, U, P, C, TAU } from './cut.js';
import { colourOf, drawSweet, SPR, css, hex, dark } from './sweet.js';
import { wake, sfx } from './workssnd.js';

const W = 750,
  H = 313,
  R0 = 29,
  G = 640,
  STEP = 750, // from one thing to the next
  FIRST = 452,
  STOPS = [0, 1, 2].map(i => FIRST + i * STEP),
  [CHOC, OVEN, SPRINKLE] = STOPS,
  // the plate, wide enough for three big ones
  PLATE = { x0: 2562, x1: 2838 },
  END = 2700 + W / 2,
  FULL = 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = v => v * v * (3 - 2 * v),
  near = (to, dt, how) => to * (1 - Math.exp(-how * dt));

/* ---- the road: a gentle slope with three hollows, and the plate at its end ---- */
const slope = x => 216 + 0.13 * (x - FIRST);
const LOW = slope(PLATE.x0) + 24;
export function road(x) {
  if (x > PLATE.x0 - 50) {
    if (x > PLATE.x1) return LOW - 58 * ease(Math.min(1, (x - PLATE.x1) / 50));
    if (x > PLATE.x0) return LOW;
    return mix(slope(PLATE.x0 - 50), LOW, ease((x - PLATE.x0 + 50) / 50));
  }
  let y = slope(x);
  for (const s of STOPS) {
    const d = Math.abs(x - s) / 60;
    if (d < 1) y += 30 * (0.5 + 0.5 * Math.cos(Math.PI * d));
  }
  return y;
}

/* ---- the sweets ---- */
// (each comes in another colour)
const COLOURS = [
  [0.3, 0, 0],
  [0, 0.5, 0],
  [0, 0, 0.4],
  [0.28, 0, 0.3],
  [0, 0.3, 0.3],
  [0.3, 0.3, 0]
];
let balls = [],
  bits = [],
  puffs = [],
  seed = 0,
  now = 0,
  nextAt = 0,
  focus = null;
const dough = (x = 0, y = 0) => ({
  x,
  y,
  vx: 0,
  vy: 0,
  a: 0,
  paint: COLOURS[seed % COLOURS.length],
  len: 0,
  air: 0,
  choc: 0,
  spr: [],
  baked: 0,
  st: 'free',
  still: 0,
  id: seed++
});
const rad = b => R0 * (1 + 0.36 * b.air);
const stopAt = x => STOPS.find(s => Math.abs(x - s) < 40);
const inStop = s => balls.find(b => b.st === 'free' && Math.abs(b.x - s) < 46 && b.y > road(s) - 110);
const onPlate = b => b.x > PLATE.x0 - 40 && b.st === 'free';
/** it lies as it lies now, but its own top is up again: what is poured on it runs down from there */
function upright(b) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a);
  if (!b.choc) {
    b.spr = b.spr.map(([x, y, k, q]) => [x * c - y * s, x * s + y * c, k, q + b.a]);
    b.a = 0;
  }
}

/* ---- the things along the road ---- */
const pan = { t: 0, a: 0, puddle: 0 },
  oven = { t: 0, ball: null, shut: 0, glow: 0.25, from: 0, burst: false },
  jar = { t: 0, n: 0 };
/** a finger on the thing at stop s */
function act(s) {
  if (s === CHOC && pan.t <= 0) {
    pan.t = 1.5;
    sfx.gulp();
  }
  if (s === OVEN && oven.t <= 0) {
    const b = inStop(s);
    oven.t = b ? 1.9 : 0.9;
    oven.ball = b || null;
    if (b) {
      b.st = 'oven';
      b.vx = b.vy = 0;
      oven.from = b.air;
      oven.burst = b.air > 0.95;
    }
    sfx.hatch();
  }
  if (s === SPRINKLE) {
    jar.t = 0.45;
    jar.n = 16;
    sfx.shake();
  }
}
function things(dt) {
  /* the pan: it tips, pours for as long as it is down, and goes back */
  pan.t = Math.max(0, pan.t - dt);
  pan.a += near((pan.t > 0.25 ? 1 : 0) - pan.a, dt, 13);
  if (pan.a > 0.85 && pan.t > 0.3) {
    const b = inStop(CHOC);
    if (b) {
      if (!b.choc) upright(b);
      b.choc = Math.min(1, b.choc + dt * 0.5);
      b.still = 0;
    } else pan.puddle = Math.min(1, pan.puddle + dt * 1.1);
  } else pan.puddle = Math.max(0, pan.puddle - dt * 0.12);
  const wet = pan.puddle > 0.15 && balls.find(b => b.st === 'free' && Math.abs(b.x - CHOC) < 30 && b.y > road(CHOC) - 50);
  if (wet && wet.choc < 1) {
    wet.choc = Math.min(1, wet.choc + dt * 1.5);
    pan.puddle = Math.max(0, pan.puddle - dt * 1.5);
  }
  /* the oven: its door falls shut, the fire goes up, the sweet swells, and out it pops */
  oven.t = Math.max(0, oven.t - dt);
  const shut = oven.t > 0.16;
  oven.shut += near((shut ? 1 : 0) - oven.shut, dt, shut ? 16 : 24);
  oven.glow += near((oven.t > 0 ? 1 : 0.25) - oven.glow, dt, 5);
  if (oven.ball) {
    const b = oven.ball;
    b.x += near(OVEN - b.x, dt, 12);
    b.y = road(OVEN) - rad(b) + 2;
    if (oven.shut > 0.9) {
      b.air = Math.min(1, b.air + dt * 0.36);
      b.baked = Math.min(1.2, b.baked + dt * 0.3);
    }
    if (oven.t <= 0.16) {
      b.st = 'free';
      b.vy = oven.burst ? -320 : -210;
      oven.ball = null;
      sfx.ding();
      // (one that was as big as it gets bursts, and is small again)
      if (oven.burst) {
        b.air = 0;
        for (let i = 0; i < 9; i++) puff(b.x, b.y, (i / 9) * TAU, 120);
        sfx.boing();
      }
    }
  }
  /* the jar */
  jar.t = Math.max(0, jar.t - dt);
  for (; jar.n > 0 && Math.random() < dt * 60; jar.n--)
    bits.push({
      x: SPRINKLE + (Math.random() - 0.5) * 62,
      y: road(SPRINKLE) - 118,
      vx: (Math.random() - 0.5) * 40,
      vy: 40 + Math.random() * 60,
      c: (Math.random() * SPR.length) | 0,
      a: Math.random() * 6,
      t: 0
    });
  for (const s of bits) {
    s.t += dt;
    const b = balls.find(q => q.st !== 'gone' && Math.hypot(q.x - s.x, q.y - s.y) < rad(q) + 3);
    if (b && b.st === 'free' && b.spr.length < 70) {
      // it sticks where it lands; from the road too, when a sweet rolls over it
      const q = Math.atan2(s.y - b.y, s.x - b.x) - b.a + (Math.random() - 0.5) * 1.2,
        r = 0.3 + 0.65 * Math.sqrt(Math.random());
      b.spr.push([Math.cos(q) * r, Math.sin(q) * r, s.c, s.a]);
      if (s.vy > 0) b.a += (Math.random() - 0.5) * 0.12;
      s.gone = true;
      continue;
    }
    if (s.vy) {
      s.vy += 620 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.a += dt * 7;
      const y = road(s.x) - 9;
      if (s.y > y) ((s.y = y), (s.vy = s.vx = 0));
    }
    if (s.t > 9) s.gone = true;
  }
  bits = bits.filter(s => !s.gone);
  for (const p of puffs) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-2.4 * dt);
    p.vy *= Math.exp(-2.4 * dt);
  }
  puffs = puffs.filter(p => p.t < 0.8);
}
const puff = (x, y, a, v) => puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 });

/* ---- rolling ---- */
function roll(b, dt) {
  const r = rad(b);
  // (a hollow catches what comes rolling in; only one she threw hard flies over it)
  const s = STOPS.find(q => Math.abs(b.x - q) < 42);
  if (s && b.go !== s && Math.abs(b.vx) < 520 && b.y > road(s) - 100) b.vx *= Math.exp(-10 * dt);
  b.vy += G * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  // the nearest piece of road under it
  let best = 1e9,
    px = 0,
    py = 0;
  for (let q = -r; q <= r; q += 3) {
    const x = b.x + q,
      y = road(x) - 4,
      d = Math.hypot(q, y - b.y);
    if (d < best) ((best = d), (px = x), (py = y));
  }
  const under = b.y > road(b.x) - 4;
  if (best < r || under) {
    let nx = (b.x - px) / (best || 1),
      ny = (b.y - py) / (best || 1);
    if (under || ny > -0.1) ((nx = 0), (ny = -1), (best = 0), (py = road(b.x) - 4), (px = b.x));
    b.x = px + nx * r;
    b.y = py + ny * r;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const e = vn < -90 ? 1.32 : 1;
      b.vx -= vn * nx * e;
      b.vy -= vn * ny * e;
      if (vn < -150) sfx.thud(Math.min(1, -vn / 500));
    }
    // (on the plate it soon lies still)
    const drag = b.x > PLATE.x0 - 10 ? 2.6 : 0.12;
    b.vx *= Math.exp(-drag * dt);
    b.vy *= Math.exp(-drag * dt);
    b.a += ((-ny * b.vx + nx * b.vy) / r) * dt;
  }
  if (b.go && Math.abs(b.x - b.go) > 70) b.go = null;
  b.x = clamp(b.x, focus === b && b.fresh ? -90 : r - 4, PLATE.x1 + 34 - r);
  if (b.x > 60) b.fresh = false;
  if (Math.hypot(b.vx, b.vy) < 14) b.still += dt;
  else b.still = 0;
}
function bump() {
  const q = balls.filter(b => b.st === 'free');
  for (let i = 0; i < q.length; i++)
    for (let j = i + 1; j < q.length; j++) {
      const a = q[i],
        b = q[j],
        d = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        over = rad(a) + rad(b) - d;
      if (over <= 0) continue;
      const nx = (b.x - a.x) / d,
        ny = (b.y - a.y) / d,
        v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      a.x -= (nx * over) / 2;
      a.y -= (ny * over) / 2;
      b.x += (nx * over) / 2;
      b.y += (ny * over) / 2;
      if (v < 0) {
        a.vx += v * nx * 0.62;
        a.vy += v * ny * 0.62;
        b.vx -= v * nx * 0.62;
        b.vy -= v * ny * 0.62;
      }
    }
}

/* ---- who is waiting at the end ---- */
const folk = [
  { id: 'girl', x: 2462, h: 216, mouth: 128 },
  { id: 'baby', x: 2944, h: 150, mouth: 88 }
].map(f => ({ ...f, y: road(f.x) + 34, tint: null, choc: 0, up: 0, air: 0, hap: 0, chew: 0, meal: null }));
function eat(f, b) {
  b.st = 'eaten';
  b.t = 0;
  b.x0 = b.x;
  b.y0 = b.y;
  b.by = f;
  sfx.hop();
}
function bite(f, b) {
  balls = balls.filter(q => q !== b);
  b.st = 'gone';
  f.meal = b;
  f.ate = true;
  f.chew = 0.9;
  f.hap = 6;
  (b.baked ? sfx.crunch : sfx.gulp)();
  nextAt = now + 5;
}
function after(f) {
  const b = f.meal;
  f.tint = colourOf(b.paint);
  if (b.air > 0.2) ((f.air = 6), (f.big = b.air), sfx.puff());
  if (b.choc > 0.1) f.choc = 6;
}
function people(dt) {
  for (const f of folk) {
    f.hap = Math.max(0, f.hap - dt);
    f.air = Math.max(0, f.air - dt);
    f.choc = Math.max(0, f.choc - dt);
    f.up += near((f.air > 0 ? 1 : 0) - f.up, dt, 2.2);
    if (f.chew > 0 && (f.chew -= dt) <= 0) ((f.chew = 0), after(f));
  }
  for (const b of balls)
    if (b.st === 'eaten') {
      b.t += dt / 0.42;
      const t = Math.min(1, b.t),
        f = b.by;
      b.x = mix(b.x0, f.x + (f.id === 'girl' ? 14 : -40), t);
      b.y = mix(b.y0, f.y - f.mouth, t) - 60 * Math.sin(Math.PI * t);
      if (b.t >= 1) bite(f, b);
    }
}

/* ---- her finger ---- */
const fingers = new Map();
const view = { x: 0, y: 0, w: W, h: H, k: 1, look: 0 };
function down(id, x, y) {
  wake();
  const b = balls
    .filter(q => q.st === 'free' && Math.hypot(q.x - x, q.y - y) < rad(q) + 18)
    .sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
  fingers.set(id, { x, y, x0: x, y0: y, sx: x - view.x, ball: b || null, held: false, far: false, vx: 0, vy: 0, t: performance.now() });
}
function move(id, x, y) {
  const F = fingers.get(id);
  if (!F) return;
  const t = performance.now(),
    k = 1000 / Math.max(8, t - F.t);
  F.vx = mix(F.vx, (x - F.x) * k, 0.4);
  F.vy = mix(F.vy, (y - F.y) * k, 0.4);
  F.t = t;
  F.x = x;
  F.y = y;
  if (Math.hypot(x - view.x - F.sx, y - F.y0) > 13) F.far = true;
  if (F.far && F.ball && !F.held && F.ball.st === 'free') {
    F.held = true;
    F.ball.st = 'held';
    focus = F.ball;
    sfx.tick();
  }
}
function lifted(id) {
  const F = fingers.get(id);
  fingers.delete(id);
  if (!F) return;
  const b = F.ball;
  if (F.held) {
    b.st = 'free';
    // (a finger that stood still for a moment lets it drop)
    const k = performance.now() - F.t > 90 ? 0 : 1;
    b.vx = clamp(F.vx * k, -900, 900);
    b.vy = clamp(F.vy * k, -700, 500);
    b.y = Math.min(b.y, road(b.x) - rad(b) - 4);
    if (Math.abs(b.vx) > 120) b.go = stopAt(b.x) || null;
    const f = folk.find(q => Math.abs(q.x - b.x) < 70 && b.y > q.y - q.h - 20);
    if (f) eat(f, b);
    return;
  }
  if (F.far) return;
  if (b && b.st === 'free') return tapBall(b);
  const s = STOPS.find(q => F.x > q - 330 && F.x < q + 150);
  if (s) return act(s);
  const f = folk.find(q => Math.abs(q.x - F.x) < 80);
  if (f && f.chew <= 0) ((f.hap = Math.max(f.hap, 1.1)), sfx.giggle());
}
function tapBall(b) {
  if (onPlate(b)) return eat(folk[b.x < 2700 ? 0 : 1], b);
  b.go = stopAt(b.x) || null;
  b.vy = -215;
  b.vx = Math.max(b.vx, 0) + 235;
  focus = b;
  view.look = 0;
  sfx.hop();
}

/* ---- the picture follows the sweet ---- */
function follow(dt) {
  view.look = Math.max(0, view.look - dt);
  if (!balls.includes(focus)) focus = null;
  const held = [...fingers.values()].find(f => f.held),
    slide = [...fingers.values()].some(f => f.far && !f.held);
  let to = view.x,
    how = 5;
  if (held) {
    const x = held.x - view.x;
    if (x < 110) to = view.x - 420 * dt * 8;
    if (x > view.w - 110) to = view.x + 420 * dt * 8;
    how = 8;
  } else if (slide || view.look > 0) how = 0;
  else if (focus) {
    to = onPlate(focus) || focus.st === 'eaten' ? 1e9 : focus.x - FIRST + (view.w < W ? 0 : (W - view.w) / 2);
    how = focus.fresh ? 3.2 : 6;
  }
  const d = near(clamp(to, 0, END - view.w) - view.x, dt, how);
  view.x = clamp(view.x + d, 0, END - view.w);
  if (held) held.x += d;
  view.y = 0.13 * (view.x + view.w / 2 - W / 2) + (H - view.h) * 0.62;
}
/** a new one rolls in when the road is empty and there is room on the plate */
function supply() {
  // (long enough on the plate to look at it, and to give it to somebody)
  if (fingers.size || balls.length >= FULL || balls.some(b => !onPlate(b))) nextAt = Math.max(nextAt, now + 7);
  if (now < nextAt) return;
  const b = dough(-60, slope(-60) - R0 - 4);
  b.fresh = true;
  b.wait = view.x > 200 ? 1.1 : 0.5;
  balls.push(b);
  focus = b;
  view.look = 0;
}
let acc = 0;
function tick(dt) {
  now += dt;
  acc += dt;
  while (acc > 0) {
    const d = 1 / 240;
    for (const b of balls)
      if (b.wait > 0) ((b.wait -= d), b.wait <= 0 && (b.vx = 270));
      else if (b.st === 'free') roll(b, d);
    bump();
    acc -= d;
  }
  things(dt);
  people(dt);
  for (const F of fingers.values())
    if (F.held) {
      const b = F.ball;
      b.x += near(F.x - b.x, dt, 24);
      b.y += near(Math.min(F.y - 12, road(F.x) - rad(b)) - b.y, dt, 24);
      b.vx = b.vy = 0;
    }
  supply();
  follow(dt);
}

/* ---- the drawing ---- */
let cv = null,
  g = null,
  DPR = 1,
  who = { kid: 'fenna', wear: {}, look: {} };
const PAPER = paperCanvas(512, 7, 160, 0.7);
const sprites = new Map();
/** a card with its cream edge, in the box [x0, y0, x1, y1] round its own pin (0, 0) */
function sprite(key, [x0, y0, x1, y1], draw, border = 3.4) {
  if (!sprites.has(key)) {
    const c = cutout(
      x1 - x0,
      y1 - y0,
      q => {
        q.save();
        q.translate(-x0, -y0);
        draw(q);
        q.restore();
      },
      PAPER,
      2.6,
      border
    );
    Object.assign(c, { x0, y0, lw: x1 - x0, lh: y1 - y0 });
    sprites.set(key, c);
  }
  return sprites.get(key);
}
function stamp(c, x, y, a = 0, sx = 1, sy = 1, shadow = true) {
  g.save();
  if (shadow) {
    g.shadowColor = 'rgba(80,60,50,.28)';
    g.shadowBlur = 8 * view.k * DPR;
    g.shadowOffsetX = 3 * view.k * DPR;
    g.shadowOffsetY = 4 * view.k * DPR;
  }
  g.translate(x, y);
  g.rotate(a);
  g.scale(sx, sy);
  g.drawImage(c, c.x0, c.y0, c.lw, c.lh);
  g.restore();
}
/** a cub, 160 x 172 with its feet on the bottom, without its right arm. look: where its eyes go */
const cub = (o, look, glad) => q => {
  const { col, shade, apron, nose = '#663949' } = o;
  for (const x of [36, 124]) {
    piece(q, col, E(x, 35, 25, 25), 0.4);
    ink(q, shade, E(x, 35, 14, 14));
  }
  piece(q, col, E(80, 118, 46, 46), 0.6);
  piece(
    q,
    apron,
    P([
      [52, 104],
      [108, 104],
      [118, 160],
      [42, 160]
    ]),
    0.5
  );
  piece(q, col, E(34, 120, 14, 21), 0.5);
  piece(q, col, E(80, 70, 62, 51), 0.9);
  piece(q, '#fff0cc', E(80, 88, 28, 20), 0.3);
  for (const x of [48, 112]) {
    ink(q, 'rgba(255,128,120,.55)', E(x - 4 + look * 2, 84, 11, 6.5));
    ink(q, '#33262e', E(x + look * 5, 67, 6, 7.8));
    ink(q, '#fff', E(x + look * 5 + 2, 64, 2.1, 2.1));
  }
  piece(q, nose, E(80 + look * 2, 80, 12, 8.5), 0.2);
  ink(q, 'rgba(255,255,255,.7)', E(77 + look * 2, 77, 3, 1.6));
  if (glad) ink(q, nose, c => (c.moveTo(68, 92), c.quadraticCurveTo(80, 113, 92, 92), c.closePath()));
  else
    line(q, nose, 3, [
      [72, 95],
      [80, 99],
      [88, 95]
    ]);
};
const HONEY = { col: '#edb04f', shade: '#d2913b', apron: '#8fd0c0' },
  CREAMY = { col: '#f3dcc0', shade: '#e2ad9a', apron: '#ef8fae' };
/** the bear at (x, y: the middle of its feet), its eyes on the sweet, and its arm to (hx, hy) */
function bear(name, o, x, y, hx, hy, glad) {
  const s = 1.12,
    b = balls.find(q => Math.abs(q.x - x) < 520),
    look = b ? (b.x < x - 30 ? -1 : b.x > x + 30 ? 1 : 0) : 0,
    sx = x + 34,
    sy = y - 46,
    n = Math.hypot(hx - sx, hy - sy);
  stamp(
    sprite(`arm${name}`, [-26, -26, 126, 26], q => piece(q, o.col, C(0, 0, 100, 0, 17, 14), 0.6)),
    sx,
    sy,
    Math.atan2(hy - sy, hx - sx),
    n / 100
  );
  stamp(
    sprite(`cub${name}${look}${glad}`, [-86, -174, 86, 8], q => {
      q.translate(-80, -168);
      cub(o, look, glad)(q);
    }),
    x,
    y,
    0,
    s,
    s
  );
}
const paw = (name, o, x, y) =>
  stamp(sprite(`paw${name}`, [-22, -22, 22, 22], q => piece(q, o.col, E(0, 0, 15, 16), 0.3), 0), x, y, 0, 1, 1, false);

/* the pan: its pin is where he holds it */
const LIP = [184, -20];
const panCard = full =>
  sprite('pan' + full, [-24, -56, 200, 56], q => {
    piece(q, '#8b5a3c', C(-10, 0, 62, 0, 6.5, 6.5), 0.6);
    if (full)
      piece(
        q,
        '#84503a',
        c => {
          c.moveTo(60, -24);
          c.quadraticCurveTo(74, -42, 100, -36);
          c.quadraticCurveTo(122, -47, 144, -36);
          c.quadraticCurveTo(164, -41, 172, -24);
          c.closePath();
        },
        0
      );
    piece(
      q,
      '#c8733f',
      c => {
        c.moveTo(56, -28);
        c.lineTo(174, -28);
        c.quadraticCurveTo(186, -30, 184, -20);
        c.quadraticCurveTo(174, -16, 172, -8);
        c.bezierCurveTo(170, 30, 160, 42, 116, 42);
        c.bezierCurveTo(72, 42, 60, 30, 56, -28);
        c.closePath();
      },
      0.8
    );
    ink(q, '#e8a470', c => {
      c.moveTo(70, -14);
      c.quadraticCurveTo(72, 14, 88, 30);
      c.quadraticCurveTo(80, 8, 80, -14);
      c.closePath();
    });
  });
function drawPan() {
  const x = CHOC - 262,
    y = 214,
    p = pan.a,
    b = inStop(CHOC),
    // (while a bare sweet waits for it he gives the pan a little shake now and then)
    nudge = b && !b.choc && b.still > 1.5 && pan.t <= 0 ? 0.05 * Math.sin(now * 16) * Math.max(0, Math.sin(now * 1.9) - 0.75) * 4 : 0,
    hx = x + 92 + 4 * p,
    hy = y - 88 - 46 * p,
    a = 0.4 * p + nudge;
  bear('honey', HONEY, x, y, hx, hy, pan.t > 0 || (!!b && b.choc > 0.9));
  if (p > 0.8 && pan.t > 0.22) {
    const lx = hx + LIP[0] * Math.cos(a) - LIP[1] * Math.sin(a) - 4,
      ly = hy + LIP[0] * Math.sin(a) + LIP[1] * Math.cos(a) + 3,
      to = b ? b.y - rad(b) + 8 : road(CHOC) - 6,
      w = 1.2 * Math.sin(now * 19);
    pour = [lx, ly, to, w];
  } else pour = null;
  stamp(panCard(p < 0.5), hx, hy, a);
  paw('honey', HONEY, hx, hy);
}
let pour = null;
function drawPour() {
  if (!pour) return;
  const [x, y, to, w] = pour;
  g.fillStyle = '#84503a';
  g.beginPath();
  g.moveTo(x - 6, y);
  g.quadraticCurveTo(x, y - 7, x + 7, y + 4);
  g.bezierCurveTo(x + 8 + w, y + 24, x + 7 - w, to - 16, x + 17, to);
  g.lineTo(x - 17, to);
  g.bezierCurveTo(x - 6 - w, to - 16, x - 6 + w, y + 24, x - 6, y);
  g.fill();
  g.fillStyle = '#a56a4c';
  g.beginPath();
  g.moveTo(x - 2, y + 6);
  g.quadraticCurveTo(x + w, (y + to) / 2, x - 4, to - 6);
  g.quadraticCurveTo(x + 4 + w, (y + to) / 2, x + 2, y + 6);
  g.fill();
}
function drawPuddle() {
  if (pan.puddle < 0.04) return;
  const y0 = road(CHOC) - 6 - 15 * Math.min(1, pan.puddle * 1.4);
  g.fillStyle = '#84503a';
  g.beginPath();
  let open = false;
  for (let x = CHOC - 56; x <= CHOC + 56; x += 4)
    if (road(x) - 4 > y0) (open ? g.lineTo(x, road(x) - 1) : g.moveTo(x, y0), (open = true));
  g.lineTo(CHOC + 34, y0);
  g.closePath();
  g.fill();
}

/* the oven: one arch with a mouth, and a door on its left hinge */
const mouth = (r, top) => c => {
  c.moveTo(-r, 100);
  c.lineTo(-r, -68);
  c.bezierCurveTo(-r, top, r, top, r, -68);
  c.lineTo(r, 100);
  c.closePath();
};
function drawOven() {
  const x = OVEN,
    y = road(OVEN) - 20;
  stamp(
    sprite('oven', [-126, -300, 126, 104], q => {
      piece(q, '#b94b58', c => c.rect(22, -290, 36, 140), 0.4);
      piece(q, '#d8636d', mouth(118, -238));
      ink(q, '#f0c257', mouth(82, -198));
      ink(q, '#7a3130', mouth(72, -184));
    }),
    x,
    y
  );
  // the fire in it: it burns higher while it bakes
  g.save();
  g.translate(x, y + 30);
  const f = 0.55 + 0.5 * oven.glow + 0.03 * Math.sin(now * 9);
  for (const [c, rx, ry] of [
    ['#e0713c', 64, 104],
    ['#f2a03f', 50, 80],
    ['#f9d667', 34, 54]
  ]) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, rx, ry * f, 0, Math.PI, TAU);
    g.fill();
  }
  g.restore();
}
function drawDoor() {
  const s = mix(-0.32, 1, ease(clamp(oven.shut, 0, 1)));
  if (oven.t <= 0 && oven.shut < 0.03) return;
  stamp(
    sprite('door', [-6, -196, 170, 104], q => {
      piece(
        q,
        '#d8636d',
        c => {
          c.save();
          c.translate(82, 0);
          mouth(80, -194)(c);
          c.restore();
          c.moveTo(82 + 50, -28);
          c.arc(82, -28, 50, 0, TAU, true);
        },
        0.8
      );
      ink(q, '#f0c257', c => {
        c.moveTo(82 + 58, -28);
        c.arc(82, -28, 58, 0, TAU);
        c.moveTo(82 + 50, -28);
        c.arc(82, -28, 50, 0, TAU, true);
      });
    }),
    OVEN - 82,
    road(OVEN) - 20,
    0,
    Math.abs(s) < 0.04 ? 0.04 : s,
    1
  );
}

/* the jar with the sprinkles, upside down in his paw */
function drawJar() {
  const x = SPRINKLE - 186,
    y = 214 + 0.13 * (SPRINKLE - FIRST) + 12,
    b = inStop(SPRINKLE),
    s = jar.t > 0 ? Math.sin(now * 46) : 0,
    jx = SPRINKLE,
    jy = road(SPRINKLE) - 158 + s * 6;
  bear('creamy', CREAMY, x, y, jx - 34, jy + 4, jar.t > 0 || (!!b && b.spr.length > 8));
  stamp(
    sprite('jar', [-48, -50, 48, 54], q => {
      piece(q, '#8fd0c2', c => (c.moveTo(-30, -36), c.quadraticCurveTo(0, -48, 30, -36), c.lineTo(36, 24), c.lineTo(-36, 24), c.closePath()), 0.7);
      for (const [u, v, c, r] of [
        [-16, -22, 0, 0.6],
        [8, -26, 1, -0.5],
        [18, -6, 3, 1.2],
        [-6, -6, 1, 0.2],
        [-20, 8, 3, -0.7],
        [6, 10, 0, 0.9]
      ]) {
        q.save();
        q.translate(u, v);
        q.rotate(r);
        ink(q, SPR[c], w => w.rect(-7, -2.6, 14, 5.2));
        q.restore();
      }
      piece(q, '#f0c257', c => (c.moveTo(-40, 22), c.lineTo(40, 22), c.quadraticCurveTo(34, 44, 0, 44), c.quadraticCurveTo(-34, 44, -40, 22), c.closePath()), 0.5);
      for (const u of [-18, 0, 18]) ink(q, '#a87a2c', E(u, 34 - Math.abs(u) * 0.1, 3.4, 2.4));
    }),
    jx,
    jy,
    0.08 * s
  );
  paw('creamy', CREAMY, jx - 38, jy);
}

/** what a sweet does to the drawing of a sister (kids.js `wear`): her hair its colour, chocolate round her mouth */
const mood = f => ({
  ...(f.tint ? { verf: [hex(f.tint), hex(dark(f.tint, 0.16))] } : {}),
  ...(f.choc > 0 ? { baard: 1 } : {})
});
const tinted = new Map();
/** a figure that takes a colour all over, its face still showing */
function tintCard(key, c, tint) {
  if (!tint) return c;
  const q = key + hex(tint);
  if (!tinted.has(q)) {
    const n = document.createElement('canvas');
    n.width = c.width;
    n.height = c.height;
    const t = n.getContext('2d');
    t.drawImage(c, 0, 0);
    t.globalCompositeOperation = 'multiply';
    t.fillStyle = css(tint.map(v => mix(255, v, 0.75)));
    t.fillRect(0, 0, n.width, n.height);
    t.globalCompositeOperation = 'destination-in';
    t.drawImage(c, 0, 0);
    n.lw = c.lw;
    n.lh = c.lh;
    if (tinted.size > 24) tinted.clear();
    tinted.set(q, n);
  }
  return tinted.get(q);
}
function drawFolk(f) {
  const girl = f.id === 'girl',
    c = girl
      ? K.kid(who.kid, {
          view: f.hap > 0 && f.chew <= 0 ? 'front' : 'side',
          pose: f.up > 0.3 || f.hap > 4.4 ? 'up' : 'stand',
          wear: { ...who.wear, ...mood(f) },
          look: who.look
        })
      : (n => tintCard('baby' + n, K.baby(n), f.tint))(f.chew > 0 ? 'nose' : 'peer'),
    hop = f.hap > 0 && f.up < 0.05 && f.chew <= 0 && f.hap < 1.2 ? Math.abs(Math.sin(f.hap * 5.2)) * 9 : 0,
    y = f.y - f.up * 44 * (f.big || 1) + (f.up > 0.05 ? Math.sin(now * 2.2 + f.x) * 4 * f.up : 0) - hop,
    tall = 1 + (f.chew > 0 ? Math.sin(now * 26) * 0.02 : 0),
    w = (f.h * c.lw) / c.lh;
  g.save();
  g.translate(f.x, y);
  g.rotate(f.up > 0.05 ? Math.sin(now * 1.7 + f.x) * 0.06 * f.up : 0);
  g.scale(girl ? 1 : -1, tall);
  g.drawImage(c, -w / 2, -f.h * 0.97, w, f.h);
  g.restore();
}
const tiles = new Map();
/** a sheet of coloured paper, laid on the wall: it moves with the picture */
function sheet(col) {
  if (!tiles.has(col)) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const q = c.getContext('2d');
    q.fillStyle = col;
    q.fillRect(0, 0, 512, 512);
    q.globalCompositeOperation = 'multiply';
    q.drawImage(PAPER, 0, 0);
    tiles.set(col, g.createPattern(c, 'repeat'));
  }
  return tiles.get(col);
}
const seen = (a, b) => b > view.x - 40 && a < view.x + view.w + 40;
function sweet(b, k = 1) {
  // (one that waits a long while hops up a little in its hollow)
  const t = b.st === 'free' && b.still > 7 && !onPlate(b) ? (b.still % 5) / 0.5 : 2,
    r = rad(b) * k;
  drawSweet(g, b, b.x, b.y - (t < 1 ? 9 * Math.sin(Math.PI * t) : 0), r, b.a);
}
function draw() {
  const q = DPR * view.k;
  g.setTransform(q, 0, 0, q, -view.x * q, -view.y * q);
  g.fillStyle = sheet('#dcebe0');
  g.fillRect(view.x, view.y, view.w, view.h);
  if (seen(CHOC - 360, CHOC + 120)) drawPan();
  if (seen(OVEN - 220, OVEN + 130)) drawOven();
  if (seen(SPRINKLE - 300, SPRINKLE + 80)) drawJar();
  if (seen(2380, 3075)) folk.forEach(drawFolk);
  if (pour) drawPuddle();
  for (const b of balls) if (b.st === 'free' || b.st === 'oven') sweet(b);
  if (seen(OVEN - 220, OVEN + 130)) drawDoor();
  drawPour();
  if (!pour) drawPuddle();
  // the road: solid down to the floor, a thick edge of icing on it
  const a = Math.floor(view.x / 6) * 6 - 24,
    z = view.x + view.w + 24;
  g.beginPath();
  g.moveTo(a, road(a));
  for (let x = a; x <= z; x += 6) g.lineTo(x, road(x) + 6);
  g.lineTo(z, view.y + view.h + 30);
  g.lineTo(a, view.y + view.h + 30);
  g.closePath();
  g.fillStyle = sheet('#efc08a');
  g.fill();
  g.beginPath();
  for (let x = a; x <= z; x += 6) x === a ? g.moveTo(x, road(x) + 4) : g.lineTo(x, road(x) + 4);
  g.strokeStyle = sheet('#fff1d2');
  g.lineWidth = 13;
  g.lineJoin = 'round';
  g.stroke();
  for (const s of bits) {
    g.save();
    g.globalAlpha = Math.min(1, (9 - s.t) * 1.5);
    g.translate(s.x, s.y);
    g.rotate(s.a);
    g.fillStyle = SPR[s.c];
    g.fillRect(-5, -1.9, 10, 3.8);
    g.restore();
  }
  for (const p of puffs) {
    g.fillStyle = `rgba(255,250,240,${0.85 * (1 - p.t / 0.8)})`;
    g.beginPath();
    g.arc(p.x, p.y, 8 + 16 * p.t, 0, TAU);
    g.fill();
  }
  for (const b of balls) if (b.st === 'held' || b.st === 'eaten') sweet(b, b.st === 'eaten' ? 1 - 0.35 * Math.min(1, b.t) : 1);
}

/* ---- in and out ---- */
const at = e => {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) / view.k + view.x, (e.clientY - r.top) / view.k + view.y];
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
    const was = F.x;
    move(e.pointerId, ...at(e));
    if (F.held || !F.far) return;
    view.x = clamp(view.x + was - F.x, 0, END - view.w);
    view.look = 4;
    F.x = at(e)[0];
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => lifted(e.pointerId));
  cv.addEventListener(
    'wheel',
    e => {
      view.x = clamp(view.x + (e.deltaX + e.deltaY) / view.k, 0, END - view.w);
      view.look = 4;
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
  // one thing at a time fills the picture, whatever its shape
  view.k = Math.min(w / W, h / 300);
  view.w = w / view.k;
  view.h = h / view.k;
  view.x = clamp(view.x, 0, END - view.w);
}
let last = 0,
  running = false;
function frame(t) {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  tick(dt);
  draw();
}
const CSS = `
#sweetworks{position:fixed;inset:0;z-index:10;background:#dcebe0;touch-action:none;user-select:none;-webkit-user-select:none}
#sweetworks canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
#sweetworks button{position:absolute;top:8px;right:8px;width:46px;height:46px;border-radius:50%;border:0;background:#f3ead8;box-shadow:0 3px 0 #b9a888;display:grid;place-items:center;cursor:pointer}
#sweetworks svg{width:22px;height:22px}`;
/** she steps in. o: { kid, wear, look } her own drawing, `tint` the colour in her hair, done(made, ate) when she goes out again */
export function openWorks(o) {
  if (document.getElementById('sweetworks')) return;
  who = o;
  folk[0].tint = o.tint || null;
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
  tiles.clear();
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
      // (still on its way to a mouth, or still chewing: it works outside)
      for (const b of [...balls]) if (b.st === 'eaten') bite(b.by, b);
      for (const f of folk) if (f.chew > 0) ((f.chew = 0), after(f));
      const ready = balls.filter(onPlate);
      balls = balls.filter(b => !ready.includes(b));
      const ate = folk
        .filter(f => f.ate)
        .map(f => ({ id: f.id, tint: f.tint, ...mood({ tint: f.tint }), air: f.meal.air, len: 0, choc: f.meal.choc }));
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
  view,
  folk,
  oven,
  pan,
  stops: STOPS,
  get balls() {
    return balls;
  },
  bits: () => bits,
  stop: () => (running = false),
  tick,
  draw,
  act,
  tapBall,
  drop: o => {
    const b = Object.assign(dough(), o);
    if (!o.y) b.y = road(b.x) - rad(b) - 4;
    balls.push(b);
    focus = b;
    return b;
  },
  clear: () => {
    balls = [];
    bits = [];
    focus = null;
    nextAt = now;
  }
};
