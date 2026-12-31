// Drawings that walk (docs/islands/wei-cave/README.md): what a finger's lines on the cave's wall turn into. Only the reckoning, no canvas and
// no page, so that it can be tried with thousands of scribbles in node (tests/t-walldraw.mjs); cavewall.js draws it.
//   The game never guesses what a drawing is. It looks at the lines: how long, how round, how tall, how many corners. From that
//   comes how it walks, legs go under its lowest parts and a face at the end that goes first. So whatever is drawn, something walks.
//   lines        those begun within WAIT of each other and close together are one animal; a line begun on one that walks is added to it
//   a tap on one its own trick
//   too many     at most MANY at once: with one more the oldest runs off the wall. A new line is never refused

/** the wall, in the scene's measure (750 x 313) */
export const WALL = { x0: 56, x1: 694, y0: 40, y1: 256 };
/** how long a drawing lies still before it gets up, in seconds: time for the next line of it */
export const WAIT = 1.1;
/** so many at once, those that still lie there too; and so many more on their way out */
export const MANY = 6;
export const LEAVING = 3;
/** how far from a drawing a line may begin and still belong to it */
const NEAR = 44,
  /** and how close its lines must come to another's to be one with it, wherever it began */
  TOUCH = 15,
  STEP = 5,
  TALLEST = 186,
  WIDEST = 330,
  THICK = 9;
export const KINDS = ['flea', 'worm', 'ball', 'prickly', 'tall', 'plain'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const onWall = ([x, y]) => [clamp(x, WALL.x0, WALL.x1), clamp(y, WALL.y0, WALL.y1)];
const lengthOf = p => p.reduce((s, q, i) => (i ? s + dist(q, p[i - 1]) : 0), 0);

/** the line in even steps, at most `most` points however long it is */
export function even(pts, most = 170) {
  const L = lengthOf(pts);
  if (L < 1) return [pts[0].slice()];
  const n = clamp(Math.round(L / STEP), 1, most),
    out = [pts[0].slice()];
  let i = 1,
    gone = 0;
  for (let k = 1; k <= n; k++) {
    const want = (L * k) / n;
    while (i < pts.length - 1 && gone + dist(pts[i - 1], pts[i]) < want) gone += dist(pts[i - 1], pts[i++]);
    const d = dist(pts[i - 1], pts[i]) || 1,
      u = clamp((want - gone) / d, 0, 1);
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]);
  }
  return out;
}
/** sharp corners in an even line, and how far round it goes in all (1 = once round) */
function turns(p) {
  let corners = 0,
    round = 0,
    last = -9;
  for (let i = 3; i < p.length - 3; i++) {
    const a = Math.atan2(p[i][1] - p[i - 3][1], p[i][0] - p[i - 3][0]),
      b = Math.atan2(p[i + 3][1] - p[i][1], p[i + 3][0] - p[i][0]),
      d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    round += d / 3;
    if (Math.abs(d) > 1.45 && i - last > 4) {
      corners++;
      last = i;
    }
  }
  return { corners, round: Math.abs(round) / (Math.PI * 2) };
}

/** what the lines are like, and so how it walks */
export function kindOf(lines) {
  const all = lines.flat(),
    xs = all.map(p => p[0]),
    ys = all.map(p => p[1]),
    w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys),
    t = lines.map(turns),
    corners = t.reduce((s, q) => s + q.corners, 0),
    round = Math.max(...t.map(q => q.round));
  if (Math.max(w, h) < 14) return 'flea';
  if (corners >= 4) return 'prickly';
  if (w > 2.1 * h) return 'worm';
  if (h > 1.9 * w) return 'tall';
  if (round > 0.72) return 'ball';
  return 'plain';
}

const LEGS = { flea: 9, worm: 17, ball: 26, prickly: 13, tall: 40, plain: 22 },
  PACE = { flea: 34, worm: 17, ball: 30, prickly: 40, tall: 26, plain: 21 };

/** a line that comes back to where it began: its middle, and how far that is from it. Otherwise nothing */
function ringOf(l) {
  if (l.length < 8 || dist(l[0], l[l.length - 1]) > lengthOf(l) * 0.22) return null;
  const xs = l.map(p => p[0]),
    ys = l.map(p => p[1]),
    at = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2],
    r = Math.min(...l.map(p => dist(p, at)));
  return r > 7 ? { at, r } : null;
}

/** lines on the wall made into somebody: its lines about its own middle, its feet at height 0 */
function build(c, lines) {
  const all = lines.flat(),
    xs = all.map(p => p[0]),
    ys = all.map(p => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  c.kind = kindOf(lines);
  let leg = LEGS[c.kind];
  // too large to walk about: it draws itself in as it gets up
  const s = Math.min(1, (TALLEST - leg) / Math.max(1, y1 - y0), WIDEST / Math.max(1, x1 - x0)),
    cx = (x0 + x1) / 2;
  c.small = s;
  c.w = (x1 - x0) * s;
  c.h = (y1 - y0) * s;
  c.leg = leg;
  c.x = cx;
  c.lines = lines.map(l => l.map(([x, y]) => [(x - cx) * s, (y - y1) * s - leg]));
  c.thick = THICK * (0.55 + 0.45 * s);
  // the ground it walks on: under it where it was drawn, or higher when there is no room for its legs, or lower when there is none above
  // (`from`: where its lowest line was)
  c.from = y1;
  c.y = clamp(y1 + leg, WALL.y0 + c.h + leg + 6, WALL.y1);
  // which end goes first: where the last line of the first stroke went to
  const f = c.lines[0],
    end = f[f.length - 1][0] - f[0][0];
  c.side = c.side || (Math.abs(end) > 4 ? Math.sign(end) : cx < (WALL.x0 + WALL.x1) / 2 ? 1 : -1);
  const pts = c.lines.flat();
  c.head = pts.reduce((b, p) => (p[0] * c.side - p[1] * 0.3 > b[0] * c.side - b[1] * 0.3 ? p : b)).slice();
  // a round she drew beside something larger is a head: the face goes in it
  const heads = c.lines.map(ringOf).filter(q => q && q.r < Math.max(c.w, c.h) * 0.36);
  c.ring = c.lines.length > 1 && heads.length ? heads.reduce((b, q) => (q.at[1] < b.at[1] ? q : b)) : null;
  if (c.ring) {
    c.head = c.ring.at;
    if (Math.abs(c.head[0]) > 6) c.side = Math.sign(c.head[0]);
  }
  c.face = c.ring ? clamp(c.ring.r * 0.72, 6, 26) : c.kind === 'flea' ? 6.5 : clamp(7 + Math.min(c.w, c.h) * 0.06, 9, 14);
  // the legs: spread along it, each under the lowest line there
  const n = c.kind === 'worm' ? clamp(Math.round(c.w / 22), 4, 14) : c.kind === 'prickly' ? 4 : c.kind === 'plain' ? (c.w > 45 ? 4 : 2) : 2,
    pad = n === 2 ? 0.3 : 0.1;
  c.legs = [];
  for (let i = 0; i < n; i++) {
    const want = c.w * (pad + ((1 - 2 * pad) * i) / (n - 1) - 0.5),
      by = Math.max(5, c.w / n / 2),
      near = pts.filter(p => Math.abs(p[0] - want) <= by),
      from = near.length ? near : [pts.reduce((b, p) => (Math.abs(p[0] - want) < Math.abs(b[0] - want) ? p : b))];
    const at = from.reduce((b, p) => (p[1] > b[1] ? p : b));
    c.legs.push({ x: at[0], y: at[1], foot: at[0] + (n === 2 ? (i ? 8 : -8) : 0), step: i / 2 + (i % 4 > 1 ? 0.25 : 0) });
  }
  if (c.kind === 'flea') c.legs.forEach((l, i) => (l.foot = l.x + (i ? 4 : -4)));
  return c;
}

/** somebody made of these lines, not on any wall (the one over the cave's mouth, drawcave.js) */
export const somebodyOf = (lines, cols) =>
  Object.assign(build({ cols, side: 0, seed: 131 }, lines), { state: 'walk', dir: 1, turn: 1, phase: 0, going: 1, squash: 0, lift: 0, trick: 0 });

/** where a point of it is now, about its own feet, before it is turned to the side it goes */
export function bend(c, [x, y]) {
  const up = -y / (c.h + c.leg || 1), // (0 at its feet, 1 at its crown)
    q = c.phase,
    go = c.going;
  if (c.kind === 'worm') return [x, y + Math.sin(x * 0.045 * c.side - q * 0.9) * (3.2 * go + (c.trick ? 13 * Math.sin(c.trick * Math.PI) : 0))];
  if (c.kind === 'ball' || c.kind === 'flea') return [x * (1 + c.squash * 0.5), y * (1 - c.squash)];
  if (c.kind === 'tall') return [x + up * up * (Math.sin(q) * 7 * go + (c.trick ? Math.sin(c.trick * Math.PI) * 46 * c.side : 0)), y + (c.trick ? up * Math.sin(c.trick * Math.PI) * 18 : 0)];
  if (c.kind === 'prickly') {
    const b = c.trick ? Math.sin(c.trick * Math.PI) * 0.3 * Math.min(1, 70 / (c.h + 1)) : 0,
      j = Math.sin(x * 1.7 + q * 5) * 0.7 * go;
    return [x * (1 + b) + j, (y + c.leg) * (1 + b) - c.leg + Math.abs(Math.sin(q * 2)) * -1.5 * go];
  }
  const a = Math.sin(q) * 0.045 * go;
  return [x - y * a, y + x * a - Math.abs(Math.sin(q)) * 2 * go];
}

/** the wall and everybody on it. `say(what, who)` hears 'wake', 'land', 'trick', 'join', 'out' */
export function makeWall({ say = () => {}, dice = Math.random } = {}) {
  const W = { here: [], pens: new Map(), clock: 0 };
  let made = 0;
  const lying = c => c.state === 'drawn';
  /** its lines as they stand on the wall at this moment */
  const now = c => {
    const f = c.dir * c.side;
    return c.lines.map(l =>
      l.map(p => {
        const [x, y] = lying(c) ? p : bend(c, p);
        return lying(c) ? [x, y] : [c.x + x * f, c.y - c.lift + y];
      })
    );
  };
  W.now = now;
  const away = (c, p) => Math.min(...now(c).map(l => Math.min(...l.map(q => dist(p, q)))));
  const nearest = (p, within, ok) => {
    let best = null,
      d = within;
    for (const c of W.here) {
      if (!ok(c)) continue;
      const e = away(c, p);
      if (e < d) [best, d] = [c, e];
    }
    return best;
  };

  /** a finger comes down on the wall */
  W.down = (id, p, col) => {
    p = onWall(p);
    // (a finger the page never saw go up: its line ends here)
    if (W.pens.has(id)) W.up(id);
    const lies = nearest(p, NEAR, lying),
      walks = lies ? null : nearest(p, 15, c => !lying(c) && c.state !== 'out');
    // (`hands`: so many fingers are busy with it. Until they have gone it lies, or stands, still)
    if (lies || walks) (lies || walks).hands++;
    W.pens.set(id, { pts: [p], col, to: lies || walks });
  };
  W.move = (id, p) => {
    const pen = W.pens.get(id);
    if (!pen) return;
    p = onWall(p);
    if (dist(p, pen.pts[pen.pts.length - 1]) > 1.5 && pen.pts.length < 6000) pen.pts.push(p);
  };
  W.up = id => {
    const pen = W.pens.get(id);
    if (!pen) return null;
    W.pens.delete(id);
    const line = even(pen.pts),
      tap = lengthOf(pen.pts) < 10;
    let c = pen.to;
    if (c && !W.here.includes(c)) c = null; // (it has gone meanwhile)
    if (c) c.hands--;
    if (c && !lying(c)) {
      if (tap) {
        if (!c.trick) c.trick = 0.001;
        say('trick', c);
        return c;
      }
      // a hat, a tail: it lies still again with the new line on it, and gets up as what it has become
      const lines = now(c).map(l => l.map(onWall));
      Object.assign(c, { state: 'drawn', lines: [...lines, line], cols: [...c.cols, pen.col], since: W.clock, side: c.dir, trick: 0 });
      say('join', c);
      return c;
    }
    if (c) {
      c.lines.push(line);
      c.cols.push(pen.col);
      c.since = W.clock;
      return together(c, line);
    }
    c = { id: ++made, state: 'drawn', lines: [line], cols: [pen.col], since: W.clock, hands: 0, side: 0, seed: made * 131 };
    W.here.push(c);
    together(c, line);
    room();
    return c;
  };
  /** too many: the oldest that no finger is busy with hurries off, by the side it is nearest to */
  const room = () => {
    let stay = W.here.filter(q => q.state !== 'out');
    while (stay.length > MANY) {
      const o = stay.find(q => !q.hands && q !== stay[stay.length - 1]);
      if (!o) break;
      if (lying(o)) wake(o);
      Object.assign(o, { state: 'out', dir: o.x < 375 ? -1 : 1, going: 1, trick: 0, pace: 120 });
      say('out', o);
      stay = stay.filter(q => q !== o);
    }
    const off = W.here.filter(q => q.state === 'out');
    if (off.length > LEAVING) {
      const gone = off.slice(0, off.length - LEAVING);
      W.here = W.here.filter(q => !gone.includes(q));
    }
  };
  /** a new line that touches others who still lie there: a head drawn beside its body. They are one */
  const together = (c, line) => {
    for (const o of W.here.filter(q => q !== c && lying(q))) {
      if (!line.some(p => away(o, p) < TOUCH)) continue;
      c.lines = [...o.lines, ...c.lines];
      c.cols = [...o.cols, ...c.cols];
      c.hands += o.hands;
      for (const pen of W.pens.values()) if (pen.to === o) pen.to = c;
      W.here = W.here.filter(q => q !== o);
    }
    return c;
  };

  const wake = c => {
    // (many lines on one: only so many points, or a phone cannot keep up)
    const all = c.lines.reduce((s, l) => s + l.length, 0),
      most = 420;
    if (all > most) c.lines = c.lines.map(l => even(l, Math.max(2, Math.round((l.length * most) / all))));
    build(c, c.lines);
    Object.assign(c, { state: 'up', t: 0, dir: c.side, turn: 1, phase: dice() * 6, going: 0, squash: 0, lift: 0, hop: 0, trick: 0, pause: 0 });
    c.pace = PACE[c.kind] * (0.85 + dice() * 0.3) * (c.h + c.w > 260 ? 0.7 : 1);
    say('wake', c);
  };

  W.step = dt => {
    dt = clamp(dt, 0, 0.05);
    W.clock += dt;
    for (const c of W.here) {
      if (lying(c)) {
        if (!c.hands && W.clock - c.since > WAIT) wake(c);
        continue;
      }
      if (c.state === 'up') {
        // its legs grow, and it looks about
        c.t += dt;
        if (c.t > 0.9) c.state = 'walk';
        continue;
      }
      const still = c.hands > 0;
      c.going += ((still ? 0 : 1) - c.going) * Math.min(1, dt * 6);
      if (c.trick) {
        c.trick += dt / (c.kind === 'worm' ? 1.3 : 0.95);
        if (c.trick >= 1) c.trick = 0;
      }
      const jumps = c.kind === 'ball' || c.kind === 'flea';
      let v = c.pace * c.going * (c.trick && !jumps ? 0.15 : 1);
      if (jumps) {
        // crouch, up, down, crouch: a real leap, higher after a tap
        const high = (c.kind === 'flea' ? 46 : 17) * (c.big || 1),
          air = Math.sqrt(high) * 0.105,
          low = c.kind === 'flea' ? 0.34 : 0.26;
        if (!still || c.hop > low) c.hop += dt;
        if (c.hop < low) {
          c.squash = Math.sin((c.hop / low) * Math.PI) * 0.16;
          c.lift = 0;
          v = 0;
        } else {
          const u = clamp((c.hop - low) / air, 0, 1);
          c.lift = Math.min(4 * u * (1 - u) * high, Math.max(0, c.y - c.h - c.leg - WALL.y0 + 8));
          c.squash = -0.07 * Math.sin(u * Math.PI);
          v *= 1.7;
          if (u >= 1) {
            c.hop = 0;
            c.big = c.trick ? 2.4 : 1;
            say('land', c);
          }
        }
      }
      c.phase = (c.phase + dt * (v * 0.19 + (jumps ? 0 : 0.6 * c.going))) % (Math.PI * 200);
      c.x += v * c.dir * dt;
      // at the wall's edge it turns round; the oldest of too many runs on, out of the picture
      const half = c.w / 2 + 6,
        out = c.state === 'out';
      if (!out && (c.dir > 0 ? c.x + half > WALL.x1 : c.x - half < WALL.x0)) c.dir = -c.dir;
      if (!out) c.x = clamp(c.x, Math.min(WALL.x0 + half, 375), Math.max(WALL.x1 - half, 375));
      c.turn += clamp(c.dir * c.side - c.turn, -dt * 7, dt * 7);
      if (out && (c.x + half < -20 || c.x - half > 770)) c.gone = true;
    }
    room();
    if (W.here.some(c => c.gone)) W.here = W.here.filter(c => !c.gone);
  };
  return W;
}
