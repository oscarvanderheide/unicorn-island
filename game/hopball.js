// The big bouncy ball with ears on the village playground: a face, two ears to hold on to, and she hops about on it, as far as she likes.
//   hopball(S, o)   o: { home: [x, z] where it lies (the world's measure), lands(x, z, hard 0 .. 1): it comes down there, for its print }
// A tap on it and it is under her; pushing on, every hop is a bit higher than the last, up to a big one. A tap on her is a big hop at once; the button gets her off it (rideoff.js). Walked
// into, it bounces away. Ridden in at a door, it waits beside the door, not on the doorstep. It goes along to the slide and the seesaw (toys.js asks `take`). It is no part of a film: as one begins it
// bounces off out of the picture, and it lies on the playground again afterwards. Left far behind, it is back there too.
// Underneath her it is held as anything in her hands is (paper.js `hands`): whatever she takes up next, or a toy, has her off it.
import { S as curve, E, piece, ink, line, eye } from './cut.js';
import { KID } from './kids.js';

const W = 160,
  H = 240,
  // (a drawing's unit in the world, the same as on the sisters' cards)
  U = 0.005,
  R = 60,
  FOOT = 10,
  // how high it is, as it lands and as it flies: round, a bit flat, flat, a bit long
  SQ = [1, 0.88, 0.7, 1.08],
  ROUND = 0,
  LOW = 1,
  FLAT = 2,
  LONG = 3,
  C = { skin: '#e2803e', dark: '#c4622c', ear: '#d56f34', inner: '#f4b98a', belly: '#f2c65c', ink: '#4b3d3d', cheek: 'rgba(240,120,150,.4)' },
  // where her hands are over the top of the ball (kids.js, pose 'bal'): she has it by the ears there
  GRIP = 50;
const shapeOf = f => {
  const q = SQ[f & 3],
    ry = R * q,
    rx = R / Math.sqrt(q);
  return { q, ry, rx, cy: H - FOOT - ry, top: H - FOOT - 2 * ry };
};
/** an ear from its root on the ball up past her hand */
const ear = (g, [x, y], [tx, ty], w, col, inner) => {
  const mx = (x + tx) / 2,
    my = (y + ty) / 2;
  piece(g, col, curve([[x - w * 0.8, y], [mx - w, my], [tx, ty], [mx + w, my], [x + w * 0.8, y]]));
  if (inner) piece(g, inner, curve([[x - w * 0.3, y - 10], [mx - w * 0.45, my], [tx, ty + 12], [mx + w * 0.45, my], [x + w * 0.3, y - 10]]), 0.4);
};
const belly = (g, { cy, rx, ry }) =>
  piece(
    g,
    C.belly,
    curve([[80 - rx * 0.78, cy + ry * 0.52], [80, cy + ry * 0.68], [80 + rx * 0.78, cy + ry * 0.52], [80 + rx * 0.5, cy + ry * 0.82], [80, cy + ry * 0.95], [80 - rx * 0.5, cy + ry * 0.82]]),
    0.4
  );
/** from the front; + 4 and + 8: with a sister's two hands round its ears */
const front = (g, f) => {
  const b = shapeOf(f),
    held = f >> 2;
  for (const s of [-1, 1]) {
    ear(g, [80 + s * 18, b.top + 14], [80 + s * 27, b.top - GRIP - 36], 11, C.ear, C.inner);
    if (held) piece(g, KID[held === 1 ? 'anna' : 'fenna'].skin, E(80 + s * 21, b.top - GRIP + 2, 8, 7.5));
  }
  piece(g, C.skin, E(80, b.cy, b.rx, b.ry));
  belly(g, b);
  for (const s of [-1, 1]) {
    eye(g, 80 + s * 17, b.cy - 7, 5.5);
    ink(g, C.cheek, E(80 + s * 29, b.cy + 7, 8, 5.5));
  }
  line(g, C.ink, 2.8, [
    [70, b.cy + 9],
    [80, b.cy + 14],
    [90, b.cy + 9]
  ]);
};
/** from the side, its nose to the right: how she rides it */
const side = (g, f) => {
  const b = shapeOf(f);
  ear(g, [119, b.top + 34], [136, b.top - GRIP - 34], 9, C.dark);
  piece(g, C.skin, E(80, b.cy, b.rx, b.ry));
  ear(g, [104, b.top + 26], [122, b.top - GRIP - 40], 11, C.ear, C.inner);
  belly(g, b);
  eye(g, 120, b.cy - 6, 5.5);
  ink(g, C.cheek, E(109, b.cy + 9, 8, 5.5));
  line(g, C.ink, 2.8, [
    [119, b.cy + 11],
    [127, b.cy + 14],
    [133, b.cy + 9]
  ]);
};
/** from behind: she sits before its ears */
const back = (g, f) => {
  const b = shapeOf(f);
  piece(g, C.skin, E(80, b.cy, b.rx, b.ry));
  belly(g, b);
};
export const HOPBALL = { w: W, h: H, size: H * U, frames: 12, thing: true, still: true, draw: side, front, back };

const G = 9.8,
  // how far she sinks into it
  SINK = 6 * U,
  TOP = f => (H - FOOT - shapeOf(f).top) * U;

export function hopball(S, o) {
  const { girl, sfx } = S,
    f = S.figure('skippybal', HOPBALL),
    // it turns about its own middle: its card hangs from there
    mid = (FOOT + R) * U;
  f.noAside = true;
  f.sink = -mid + FOOT * U;
  f.mesh.position.y = -mid;
  // where it is: 'free', 'held' (she sits on it), 'toy' (the slide or the seesaw has it), 'gone' (a film)
  let mode = 'free',
    x = o.home[0],
    z = o.home[1],
    y = null,
    v = [0, 0, 0],
    turn = 0,
    squash = 0,
    // riding: how high she is over the ground, how fast, how long on the ground, how hard she hops (0 .. 1), how long she has been on it
    b = 0,
    vb = 0,
    low = 9,
    power = 0,
    on = 0,
    going = false,
    from = null,
    view = 'side',
    leave = 0,
    coming = 0,
    alone = 0,
    away = 0,
    hops = 0,
    rides = 0,
    // left beside a door: it waits there however long she is in
    waits = false;
  const key = {},
    asleep = () => Math.hypot(v[0], v[1], v[2]) < 0.01,
    wet = (a, c) => S.waterAt(a, c) != null || S.heightAt(a, c) === null;
  const push = (dx, dz, hard = 1.7, up = 2.2) => {
    const l = Math.hypot(dx, dz) || 1;
    v = [(dx / l) * hard, up, (dz / l) * hard];
    sfx.rubber(0.8);
  };
  /** she is on her feet where she sat, and comes down from as high as that was */
  const down = () => {
    girl.poseName = null;
    girl.hop = Math.max(girl.hop || 0, Math.min(1, girl.lift));
    girl.hopV = 0.8;
    girl.lift = 0;
    girl.drawNow();
    girl.pose.position.y = girl.hop;
    girl.g.position.y = girl.y || 0;
  };
  /** she is off it; it bounces away to where there is room */
  const off = () => {
    if (mode !== 'held') return;
    mode = 'free';
    down();
    leave = 0.9;
    const h = girl.y || 0,
      a = [0, Math.PI, 0.7, 2.4, -0.7, -2.4].find(q => {
        const p = girl.x + Math.cos(q) * girl.face,
          c = girl.z + Math.sin(q);
        return !wet(p, c) && S.free(p, c, h);
      });
    y = h + b;
    if (S.rootHere() !== S.root) {
      // (in at a door: it waits outside, beside it, so that she does not come out into it)
      const by = beside(S.doorUsed());
      waits = !!by;
      [x, z] = by || safe;
      v = [0, 0, 0];
      y = null;
      return;
    }
    if (wet(x, z)) [x, z] = safe;
    if (a !== undefined) push(Math.cos(a) * girl.face, Math.sin(a), 1.6, 2.4);
  };
  let safe = [x, z];
  /** a free spot along the wall beside door d, if it is the one she has just ridden to; or null */
  const beside = d => {
    if (!d || Math.hypot(d.stand[0] - safe[0], d.stand[1] - safe[1]) > 1.8) return null;
    const [dx, dz] = d.dir,
      [sx, sz] = d.stand,
      h = S.heightAt(sx, sz);
    if (h === null) return null;
    // (her unicorn comes out 0.9 to one side of the doorstep, as paper.js stepDoors puts it: the ball is not to lie behind it)
    const uni = [0.9, -0.9].map(q => [sx + q, sz + 0.1]).find(([a, c]) => S.free(a, c, h)),
      // (west of the door first; near the wall before out from it)
      s0 = dz < 0 ? -1 : 1;
    for (const out of [1.1, 1.4, 1.7, 2.1, 2.5])
      for (const deep of [0.45, 0.25, 0, -0.3])
        for (const s of [s0, -s0]) {
          const a = sx - dz * s * out + dx * deep,
            c = sz + dx * s * out + dz * deep,
            g = S.heightAt(a, c);
          if (g === null || Math.abs(g - h) > 0.2 || S.banked(a, c, g, R * U)) continue;
          if (uni && Math.abs(a - uni[0]) < 1 && Math.abs(c - uni[1]) < 1.6) continue;
          if ([[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]].every(([i, j]) => !wet(a + i, c + j) && S.clear(a + i, c + j, g))) return [a, c];
        }
    return null;
  };
  // what the stage asks of a thing she sits on (rideoff.js)
  const seat = {
    get off() {
      return mode === 'held' && on > 0.32
        ? () => {
            S.hands.free(key);
            off();
          }
        : null;
    },
    tap() {
      if (mode !== 'held') return;
      power = Math.min(1, power + 0.35);
      if (b <= 0) low = 1;
    },
    tip: {},
    going: () => going
  };
  const mount = () => {
    if (mode !== 'free' || S.playing() || S.riding()) return;
    S.hands.take(key, off, undefined, seat);
    S.faceTo(x, z);
    from = [x, y ?? 0, z, turn];
    mode = 'held';
    on = b = vb = power = 0;
    low = 0;
    view = 'side';
    rides++;
    sfx.hop();
  };
  f.onTap = () => {
    if (S.playing()) return;
    if (mode === 'held') return seat.tap();
    if (mode !== 'free') return;
    coming = 6;
    const d = Math.hypot(girl.x - x, girl.z - z);
    if (d < 1) return mount();
    // (just short of it, on the side she comes from)
    S.walkThen(x + ((girl.x - x) / d) * 0.6, z + ((girl.z - z) / d) * 0.6, mount, 1.2);
  };
  // (under her it is just where the next tap on the ground comes)
  const cast = f.mesh.raycast;
  f.mesh.raycast = function (...a) {
    if (mode !== 'held') cast.apply(this, a);
  };
  const home = () => {
    mode = 'free';
    [x, z] = o.home;
    y = null;
    v = [0, 0, 0];
    turn = 0;
    f.g.visible = true;
  };

  const ride = dt => {
    on += dt;
    const go = (going = girl.walking),
      k = Math.min(1, on / 0.32);
    if (go) view = S.viewOf(girl);
    girl.walking = false;
    // the hop: a moment flat on the ground, up, and down again; every one a bit higher as long as she pushes on
    let shape = ROUND;
    if (k < 1) shape = ROUND;
    else if (b > 0 || vb > 0) {
      b += vb * dt - (G / 2) * dt * dt;
      vb -= G * dt;
      shape = vb > 1.2 ? LONG : ROUND;
      if (b <= 0) {
        b = vb = low = 0;
        hops++;
        power = go ? Math.min(1, power + 0.2) : Math.max(0, power - 0.4);
        sfx.rubber(0.45 + 0.4 * power);
        o.lands?.(girl.x, girl.z, power);
        shape = FLAT;
      }
    } else {
      low += dt;
      shape = low < 0.1 && hops ? FLAT : LOW;
      if (low > 0.11 && (go || power > 0.05)) {
        vb = 2.1 + 1.7 * power;
        if (go && power > 0.75) S.confetti(x, (girl.y || 0) + 0.05, z, ['#f7ecd0', '#e2c58a', '#ecd3a0'], 3, undefined, 1.1);
      }
    }
    // (got on right beside a bank: out of it, she and the ball)
    const bank = k >= 1 ? S.banked(girl.x, girl.z, girl.y || 0, R * U) : 0;
    if (Math.abs(bank) === 1) {
      const w = S.camYaw(),
        nx = girl.x - Math.cos(w) * bank * dt * 1.4,
        nz = girl.z + Math.sin(w) * bank * dt * 1.4;
      if (S.clear(nx, nz, girl.y || 0)) [girl.x, girl.z] = [nx, nz];
    }
    // (off the ground is where she gets on)
    S.slow(b > 0 ? 1.3 + 0.45 * power : 0.45);
    const top = TOP(shape) - SINK,
      e = k * k * (3 - 2 * k),
      // (from behind the hem of her dress comes just behind the ball's top, or she floats over it)
      up = b + top - (view === 'back' ? (girl.kid === 'fenna' ? 0.14 : 0.08) : 0),
      cx = S.camera.position.x - girl.x,
      cz = S.camera.position.z - girl.z,
      cl = Math.hypot(cx, cz) || 1,
      // (from the side a hair behind her, so that her leg and hands go over it; from the front and from behind before her)
      deep = view === 'side' ? -0.03 : 0.1,
      along = view === 'side' ? girl.face * 0.03 : 0,
      to = [girl.x + (cx / cl) * deep + (cz / cl) * along, (girl.y || 0) + b, girl.z + (cz / cl) * deep - (cx / cl) * along];
    girl.view = view;
    girl.poseName = k > 0.45 ? 'bal' : null;
    girl.lift = up * e + Math.sin(k * Math.PI) * 0.35;
    // (drawn there at once: a frame later the ball is flat under her already)
    girl.g.position.y = (girl.y || 0) + girl.lift;
    x = to[0];
    z = to[2];
    y = to[1];
    turn = 0;
    if (k < 1) {
      x = from[0] + (to[0] - from[0]) * e;
      z = from[2] + (to[2] - from[2]) * e;
      y = from[1] + (to[1] - from[1]) * e;
      turn = from[3] * (1 - e);
    }
    f.face = girl.face;
    f.with = girl;
    f.hop = girl.hop || 0;
    f.setFrame(shape + (view === 'front' ? (girl.kid === 'fenna' ? 8 : 4) : 0), k < 0.45 ? 'front' : view);
    if (S.free(girl.x, girl.z, girl.y) && !wet(girl.x, girl.z)) safe = [girl.x, girl.z];
  };

  const loose = dt => {
    leave = Math.max(0, leave - dt);
    if (!leave) f.with = null;
    coming = Math.max(0, coming - dt);
    squash = Math.max(0, squash - dt);
    const h = S.heightAt(x, z) ?? 0;
    y ??= h;
    // walked into it bounces off, by her unicorn too
    if (!leave && y - h < 0.5 && Math.hypot(v[0], v[2]) < 1)
      for (const who of [coming ? null : girl, S.uni])
        if (who && who.walking && !S.playing() && Math.hypot(who.x - x, who.z - z) < 0.42) {
          push(x - who.x, z - who.z);
          break;
        }
    if (!asleep() || y > h + 0.001) {
      const nx = x + v[0] * dt,
        nz = z + v[2] * dt,
        // (off the slide's end it starts in the slide: out it goes)
        inside = !S.free(x, z, h),
        fits = (a, c) => {
          const g = S.heightAt(a, c);
          if (g === null || wet(a, c) || g >= y + 0.2) return false;
          // (its whole width, not only its middle: half of it sank into the raised lawn beside the slide)
          const q = S.banked(a, c, y, R * U);
          return inside || (S.free(a, c, g) && (!q || q === 2 || !!S.banked(x, z, y, R * U)));
        };
      if (fits(nx, z)) x = nx;
      else v[0] *= -0.7;
      if (fits(x, nz)) z = nz;
      else v[2] *= -0.7;
      const g = S.heightAt(x, z) ?? h;
      if (y > g + 0.001 || v[1] > 0) {
        const was = v[1],
          hi = y - g;
        y += was * dt - (G / 2) * dt * dt;
        v[1] -= G * dt;
        turn -= (v[0] * dt) / (R * U);
        if (y <= g) {
          const hit = Math.sqrt(Math.max(0, was * was + 2 * G * Math.max(0, hi)));
          y = g;
          v[1] = hit > 1 ? hit * 0.68 : 0;
          v[0] *= 0.86;
          v[2] *= 0.86;
          if (hit > 1) {
            squash = 0.1;
            o.lands?.(x, z, Math.min(1, hit * 0.12));
            if (S.audible(x, z)) sfx.rubber(Math.min(1, hit * 0.17));
          }
        }
      } else {
        // it rolls out, and comes to lie with its face to us
        y = g;
        v[1] = 0;
        const drag = Math.exp(-2.4 * dt);
        v[0] *= drag;
        v[2] *= drag;
        turn -= (v[0] * dt) / (R * U);
        if (Math.hypot(v[0], v[2]) < 0.35) {
          const up = Math.round(turn / 6.2832) * 6.2832;
          turn += (up - turn) * Math.min(1, dt * 7);
          if (Math.abs(up - turn) < 0.01) {
            v = [0, 0, 0];
            turn = 0;
          }
        }
      }
    }
    f.face = 1;
    f.setFrame(squash > 0 && Math.abs(Math.sin(turn / 2)) < 0.35 ? FLAT : ROUND, 'front');
    // left far behind, it is on the playground again
    const far = (p, q) => Math.hypot(girl.x - p, girl.z - q) > 13;
    waits &&= S.rootHere() !== S.root;
    alone = !waits && far(x, z) && far(...o.home) ? alone + dt : 0;
    if (alone > 3 && Math.hypot(x - o.home[0], z - o.home[1]) > 0.1) home();
  };

  return {
    f,
    /** a toy takes it along with her, if she came on it: { put(x, y, z, turn, shape), launch(vx, vy, vz) }, or null */
    take() {
      if (mode !== 'held') return null;
      S.hands.free(key);
      down();
      mode = 'toy';
      f.hop = 0;
      f.setFrame(ROUND, 'front');
      return {
        f,
        at: () => [x, y, z],
        put(a, h, c, r = 0, shape = ROUND) {
          x = a;
          y = h;
          z = c;
          turn = r;
          f.setFrame(shape, 'front');
        },
        launch(...q) {
          v = q;
          mode = 'free';
          leave = 0.6;
        }
      };
    },
    /** something comes down here: lying in the way it jumps aside */
    aside(a, c, room = 1.2) {
      if (mode !== 'free' || Math.hypot(x - a, z - c) > room) return;
      push(x - a || 0.3, z - c || 0.6, 2.4, 3);
    },
    /** (for tests) it lies beside her */
    bring() {
      mode = 'free';
      [x, y, z] = [girl.x + 0.7, null, girl.z];
    },
    /** (for tests) as a tap on it */
    tap: () => f.onTap(),
    state: () => ({ mode, at: [+x.toFixed(2), +z.toFixed(2)], y: y && +y.toFixed(2), b: +b.toFixed(2), power, hops, rides, view }),
    step({ dt }) {
      const film = S.playing()?.cinema;
      if (mode === 'held' && (S.rootHere() !== S.root || S.flying() || girl.swimming || wet(girl.x, girl.z))) {
        S.hands.free(key);
        off();
      }
      // (a film indoors does not see it where it waits)
      if (film && mode === 'free' && !waits) {
        // (wherever it lies, in its own place too: no film has it in the picture)
        mode = 'gone';
        away = 0;
        if (Math.hypot(x - girl.x, z - girl.z) < 7) sfx.rubber(1);
      }
      // (the slide or the seesaw was broken off, as when she is suddenly on another island)
      if (mode === 'toy' && !S.playing()) home();
      girl.wide = mode === 'held' ? R * U + 0.03 : 0;
      if (mode === 'held') ride(dt);
      else if (mode === 'free') loose(dt);
      else if (mode === 'gone') {
        // up and out of the picture, and no trace of it till the film is over
        away += dt;
        y += 9 * dt;
        x += dt;
        turn -= 9 * dt;
        f.setFrame(LONG, 'front');
        f.g.visible = away < 0.9;
        if (!film && away >= 0.9) {
          away = 0;
          home();
        }
      }
      f.x = x;
      f.z = z;
      f.floatY = f.y = y ?? S.heightAt(x, z) ?? 0;
      f.lift = 0;
      f.tilt = turn;
      if (mode !== 'held') f.hop = 0;
      // (as drawn in this very frame, with her)
      f.g.position.set(x, f.y, z);
      // (thrown by a toy it turns head over heels, about its middle; for the rest its face stays up)
      f.pose.rotation.z = mode === 'toy' ? turn : 0;
      f.drawnAt = [x, z];
      f.drawnFloat = f.floatY;
    }
  };
}
