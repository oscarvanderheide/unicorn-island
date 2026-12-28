// The way of the fair's roller coaster and how the boat moves on it (docs/islands/regenboog-fair-plan.md, "The ride"). Only sums, nothing
// drawn, so that its shape and its speed can be tried without the game: tests/tools/ride-feel.mjs. What it looks like: fair-ride.js.
//   at(s, out)       the place `s` steps along the rails and how the boat stands there: { p, t, up, side }, t ahead, side to its right
//   speed(s, v, dt)  the lift pulls it up; from the top on it falls and rises as a real one does; the last straight shoots it off
//   PART             where each piece begins, in steps along the rails
//   fly(k, out)      off the end of the rails (k 0 to 1): up, over the top where the star hangs, and down into the sea
//   float(k, out)    on the water, to where it is moored; drift(k, out): under a parasol back to the station
// It stands in the sea north of the garden, clear of the rides, the tall parts farthest out: the station is one end, the ramp the other
export const WATER = -0.5;
const G = 12,
  STEP = 0.05,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));

/* The rails are laid piece by piece, as with a toy train: each goes on from where the last one ended.
     go: how long, turn: degrees to the right (less than 0: left), tilt: degrees up, roll: degrees over to the right, loop: once head over heels, and how
     far aside it comes down again; lean: how much of the leaning into a bend it does by itself (1) */
const START = { at: [-46, 0.7, 14], yaw: -52, tilt: 0 },
  PIECES = [
    ['station', { go: 0.8 }],
    // along the shore, and out over the sea
    ['out', { go: 6, turn: -66 }],
    ['', { go: 4.2, tilt: 5 }],
    ['', { go: 5, turn: 28, tilt: 17 }],
    ['', { go: 7.5 }],
    ['bend', { go: 9.5, turn: 90, tilt: 2 }],
    // up and up
    ['lift', { go: 6, tilt: 22 }],
    ['', { go: 30 }],
    ['', { go: 6, tilt: -44 }],
    // over the edge, straight down, and into the sea
    ['top', { go: 1.4 }],
    ['drop', { go: 6.5, tilt: -80 }],
    ['', { go: 31 }],
    ['dive', { go: 14.5, tilt: 80 }],
    // under water all is slow and still for a moment; then up, faster than they came
    ['under', { go: 21 }],
    ['burst', { go: 7, tilt: 36 }],
    ['', { go: 1.6 }],
    ['', { go: 9, tilt: -36 }],
    ['skim', { go: 3 }],
    ['loop', { go: 50, loop: 3.4 }],
    // round over the sea, lying on its side
    ['round', { go: 7, tilt: 42, turn: -16 }],
    ['', { go: 20, turn: -148, tilt: -42 }],
    ['', { go: 4, turn: -16 }],
    // hills that lift them off their seats
    ['hills', { go: 6, tilt: -38 }],
    ['', { go: 3.7 }],
    ['', { go: 9, tilt: 77 }],
    ['', { go: 18, tilt: -75 }],
    ['', { go: 17.5, tilt: 75 }],
    // (over this one they turn right round on the way, upside down for a moment)
    ['twist', { go: 18, tilt: -77, roll: 360 }],
    ['', { go: 12.5, tilt: 74 }],
    ['', { go: 8.5, tilt: -50 }],
    // to and fro, and to and fro, a little lower every time
    ['zigzag', { go: 2 }],
    ['', { go: 10, turn: -180 }],
    ['', { go: 3 }],
    ['', { go: 10, turn: 180 }],
    ['', { go: 3 }],
    ['', { go: 10, turn: -180 }],
    ['', { go: 3 }],
    ['', { go: 10, turn: 180 }],
    ['', { go: 4, tilt: 14 }],
    // low over the water, faster and faster, and off
    ['launch', { go: 23 }],
    ['ramp', { go: 13, tilt: 80 }],
    ['', { go: 3 }],
    ['end', { go: 0 }]
  ];

export function track(THREE, moor = [-56.54, 20]) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
    P = [],
    PART = {};
  // (P: one for every STEP: the place, where it points and how it stands)
  {
    let [x, y, z] = START.at,
      yaw = START.yaw * R,
      tilt = START.tilt * R;
    for (const [name, o] of PIECES) {
      if (name) PART[name] = P.length * STEP;
      const n = Math.round(o.go / STEP),
        yaw0 = yaw,
        tilt0 = tilt;
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n,
          e = ease(k);
        yaw = yaw0 + (o.turn || 0) * R * e;
        // (a looping is wide below and narrow at its top, as real ones are: else it presses hardest where they come in)
        tilt = o.loop ? tilt0 + TAU * (k - (0.42 * Math.sin(TAU * k)) / TAU) : tilt0 + (o.tilt || 0) * R * e;
        const side = V(-Math.sin(yaw), 0, Math.cos(yaw)),
          t = V(Math.cos(tilt) * Math.cos(yaw), Math.sin(tilt), Math.cos(tilt) * Math.sin(yaw)),
          off = o.loop ? (-o.loop / o.go) * 1.5 * 4 * k * (1 - k) : 0;
        P.push({
          p: V(x, y, z),
          t: t.clone(),
          side,
          up: side.clone().cross(t).normalize(),
          up0: side.clone().cross(t).normalize(), // (without the leaning: for the camera)
          bend: ((o.turn || 0) * R * 6 * k * (1 - k)) / o.go,
          roll: ((o.roll || 0) * R * e)
        });
        x += (t.x + side.x * off) * STEP;
        y += t.y * STEP;
        z += (t.z + side.z * off) * STEP;
      }
      yaw = yaw0 + (o.turn || 0) * R;
      tilt = o.loop ? tilt0 : tilt0 + (o.tilt || 0) * R;
    }
  }
  const LEN = (P.length - 1) * STEP;
  PART.end = LEN;
  const LIFT = 6.4,
    CREST = 2.4;
  const high = s => P[Math.round(clamp(s / STEP, 0, P.length - 1))].p.y,
    speed = (s, v, dt) => {
      const q = P[Math.round(clamp(s / STEP, 0, P.length - 1))];
      if (s < PART.top - 5) return v + (LIFT - v) * Math.min(1, dt * 1.3);
      // (over the top it nearly stands still)
      if (s < PART.drop + 1) return v + (CREST - v) * Math.min(1, dt * 2.6);
      // (the water holds it, and then throws it out)
      if (s > PART.dive + 7 && s < PART.burst) return v + (9.5 - v) * Math.min(1, dt * 4);
      if (s >= PART.burst && s < PART.loop - 2) return Math.min(29.5, v + 42 * dt);
      if (s > PART.launch && s < PART.ramp) return Math.min(35, v + 17 * dt);
      // (the air holds it back a little; so that it never crawls either)
      return Math.max(s > PART.hills ? 13.5 : 7, v - (G * q.t.y + (s > PART.round ? 0.007 : 0.002) * v * v) * dt);
    };
  // how fast it goes at every place, once, to lean it into its bends
  {
    let v = 0.5,
      s = 0,
      i = 0;
    while (i < P.length) {
      v = speed(s, v, 1 / 240);
      s += Math.max(v, 0.3) / 240;
      while (i < P.length && i * STEP <= s) P[i++].v = v;
    }
    for (const q of P) {
      const a = q.roll + clamp(Math.atan((q.v * q.v * q.bend) / G) * 0.8, -1.2, 1.2);
      q.up.applyAxisAngle(q.t, a);
      q.side.applyAxisAngle(q.t, a);
    }
  }
  const at = (s, out) => {
    const f = clamp(s / STEP, 0, P.length - 1.001),
      i = Math.floor(f),
      k = f - i,
      a = P[i],
      b = P[i + 1];
    out.p.lerpVectors(a.p, b.p, k);
    out.t.lerpVectors(a.t, b.t, k).normalize();
    out.up.lerpVectors(a.up, b.up, k).normalize();
    out.up0.lerpVectors(a.up0, b.up0, k).normalize();
    out.side.crossVectors(out.t, out.up).normalize();
    return out;
  };
  /* off the end of the rails: thrown up as a ball is, slower and slower, and down again. Near the top time itself goes slowly (`UP_THERE`),
     so there is a moment to take the star. On the way it turns from the west to the south, over the open water before the jetty */
  const last = P[P.length - 1],
    UP_V = 36,
    PULL = 12.6,
    TOP = UP_V / PULL,
    LAND = [-56.2, 7.4],
    // when it is in the water, counted as the ball does
    DOWN = TOP + Math.sqrt((2 * (last.p.y + (UP_V * UP_V) / (2 * PULL) - WATER)) / PULL),
    A = [last.p.x, last.p.z],
    B = [last.p.x - 9.5, last.p.z],
    C = [LAND[0] - 1.5, LAND[1] - 13],
    bez = (i, u) => {
      const w = 1 - u;
      return w * w * w * A[i] + 3 * w * w * u * B[i] + 3 * w * u * u * C[i] + u * u * u * LAND[i];
    };
  const fly = (q, out) => {
    const place = (q, v) => {
      const u = clamp(q / DOWN, 0, 1);
      return v.set(bez(0, u), last.p.y + UP_V * q - (PULL * q * q) / 2, bez(1, u));
    };
    place(q, out.p);
    place(q + 0.03, out.t).sub(place(q - 0.03, out.up));
    const yaw = Math.atan2(out.t.z, out.t.x),
      // (straight up, level at the top with the star, and then its nose goes down: slower than a ball turns, so that there is time to look)
      tilt =
        (Math.PI / 2) * (1 - ease((q - 0.5) / (TOP - 0.95))) - 1.25 * ease((q - TOP - 0.7) / 0.95) + 0.25 * ease((q - TOP - 2) / 1.2);
    out.t.set(Math.cos(tilt) * Math.cos(yaw), Math.sin(tilt), Math.cos(tilt) * Math.sin(yaw));
    out.side.set(-Math.sin(yaw), 0, Math.cos(yaw));
    out.up.crossVectors(out.side, out.t).normalize();
    out.up0.copy(out.up);
    return out;
  };
  /** how fast time goes at `q` of the flight: nearly standing still round the top, and slower again just before the water */
  const pace = q => 1 - 0.74 * ease(1 - Math.abs(q - TOP - 0.3) / 1.15) - 0.45 * ease((q - DOWN + 1.5) / 0.9);
  /** in the ordinary cart, later: from the top of the flight slowly down under a parasol, home to the station. k: 0 to 1 */
  const top = V(),
    drift = (k, out) => {
      fly(TOP, out);
      top.copy(out.p);
      // (first down, then level and from behind, as a plane lands: in under the roof of the station and onto the beginning of the rails)
      // (it hangs still for a moment when the parasol opens, and only then begins to sink)
      const g = (k < 0.2 ? 2.5 * k * k : k - 0.1) / 0.9,
        u = 1 - (1 - g) * (1 - g * 0.45),
        w = 1 - u,
        a = Math.atan2(P[0].t.z, P[0].t.x),
        e = ease(k / 0.72),
        sway = Math.sin(k * 21) * 0.13 * Math.min(1, k * 8) * (1 - ease((k - 0.55) / 0.2)),
        [b0, b1, b2, b3] = [w * w * w, 3 * w * w * u, 3 * w * u * u, u * u * u],
        near = [P[0].p.x - P[0].t.x * 12, P[0].p.y + 0.2, P[0].p.z - P[0].t.z * 12];
      out.p.set(
        top.x * (b0 + b1) + near[0] * b2 + P[0].p.x * b3 + sway * 5,
        top.y * b0 + (top.y - 40) * b1 + near[1] * b2 + P[0].p.y * b3,
        top.z * (b0 + b1) + near[2] * b2 + P[0].p.z * b3
      );
      const yaw = Math.PI / 2 + (a - Math.PI / 2) * e;
      out.t.set(Math.cos(sway) * Math.cos(yaw), Math.sin(sway), Math.cos(sway) * Math.sin(yaw));
      out.side.set(-Math.sin(yaw), 0, Math.cos(yaw));
      out.up.crossVectors(out.side, out.t).normalize();
      out.up0.copy(out.up);
      return out;
    };
  /** on the water, from where they fell in to the jetty. k: 0 to 1 */
  const WLEN = Math.hypot(moor[0] - LAND[0], moor[1] - LAND[1]),
    float = (k, out) => {
      const bow = Math.sin(k * Math.PI) * 0.9;
      out.p.set(LAND[0] + (moor[0] - LAND[0]) * k - bow, WATER, LAND[1] + (moor[1] - LAND[1]) * k);
      out.t.set(moor[0] - LAND[0] - Math.cos(k * Math.PI) * Math.PI * 0.9, 0, moor[1] - LAND[1]).normalize();
      out.up.set(0, 1, 0);
      out.up0.set(0, 1, 0);
      out.side.crossVectors(out.t, out.up);
      return out;
    };
  return {
    P,
    STEP,
    LEN,
    PART,
    TOP,
    DOWN,
    LAND,
    high,
    speed,
    at,
    fly,
    pace,
    drift,
    float,
    WLEN,
    moor,
    frame: () => ({ p: V(), t: V(1), up: V(0, 1), up0: V(0, 1), side: V(0, 0, 1) })
  };
}
