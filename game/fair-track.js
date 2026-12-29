// The way of the fair's roller coaster and how the boat moves on it (docs/islands/regenboog-fair-plan.md, "The ride"). Only sums, nothing
// drawn, so that its shape and its speed can be tried without the game: tests/tools/ride-feel.mjs. What it looks like: fair-ride.js.
//   at(s, out)       the place `s` steps along the rails and how the boat stands there: { p, t, up, side }, t ahead, side to its right
//   speed(s, v, dt)  the lift pulls it up; from the top on it falls and rises as a real one does; the last straight shoots it off
//   PART             where each piece begins, in steps along the rails
//   fly(k, out)      off the end of the rails (k 0 to 1): up, over the top where the star hangs, and down into the sea
//   float(k, out)    on the water, to where it is moored; drift(t, out): under a parasol back to the station, `t` in seconds: GLIDE through the
//                    air, then ROLL along the tongue of paper that sticks out behind the station (TONGUE long), to a stand
//   atStation(a, b)  a spot at the station: `a` steps ahead of the middle of what stands there, `b` to its right, in the set's measure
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
// (the station lies so that its steps look at us and its back at the sea; the first bend is as long as it takes to come out where the shore lets it)
export const START = { at: [-52.83, 0.7, 4.42], yaw: -12, tilt: 0 };
export const atStation = (a, b) => {
  const c = Math.cos(START.yaw * R),
    n = Math.sin(START.yaw * R);
  return [START.at[0] + c * a - n * b, START.at[2] + n * a + c * b];
};
export const TONGUE = 9.4,
  GLIDE = 12,
  ROLL = 4.8;
const TOUCH = 7.6, // (how far behind the station's middle it comes down on it)
  PIECES = [
    ['station', { go: 0.8 }],
    // along the shore, and out over the sea
    ['out', { go: 7, turn: -78, tilt: 22 }],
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

export function track(THREE, moor = [-62.74, 20]) {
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
    // (behind the station it goes straight on: there the tongue lies)
    if (s < 0) out.p.addScaledVector(out.t, s);
    return out;
  };
  /* off the end of the rails: thrown up as a ball is, slower and slower, and down again. Near the top time itself goes slowly (`UP_THERE`),
     so there is a moment to take the star. On the way it turns from the west to the south, over the open water before the jetty */
  const last = P[P.length - 1],
    UP_V = 36,
    PULL = 12.6,
    TOP = UP_V / PULL,
    LAND = [-62.4, 8.4],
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
  /** in the ordinary cart, later: from the top of the flight slowly down under a parasol, home to the station. It comes down over the sea and
   *  turns till it flies along the tongue, just as fast as it will roll there: so nothing jerks when the wheels touch. t: seconds */
  const top = V(),
    HEAD = START.yaw * R,
    // how fast it rolls when it comes down, and how fast it still sinks then
    FAST = (2.2 * TOUCH) / ROLL,
    SOFT = 0.45,
    // (how fast it sinks, over the glide: a moment still, then evenly, and at last slower and slower)
    sink = u => ease(u / 0.22) * (1 - ease((u - 0.5) / 0.5)),
    SUNK = [0];
  for (let i = 1; i <= 200; i++) SUNK.push(SUNK[i - 1] + sink((i - 0.5) / 200) / 200);
  const drift = (t, out) => {
    if (t >= GLIDE) {
      const k = Math.min(1, (t - GLIDE) / ROLL);
      at(-TOUCH * (1 - k) ** 2.2, out);
      out.v = FAST * (1 - k) ** 1.2;
      return out;
    }
    fly(TOP, out);
    top.copy(out.p);
    const u = clamp(t / GLIDE, 0, 1),
      f = u * 200,
      i = Math.min(199, Math.floor(f)),
      sunk = (SUNK[i] + (SUNK[i + 1] - SUNK[i]) * (f - i)) / SUNK[200],
      [ex, ez] = atStation(-TOUCH, 0),
      // (from standing still to `FAST` along the tongue, without a kink anywhere)
      e = u * u * u * (10 - 15 * u + 6 * u * u),
      w = -u * u * u * (4 - 7 * u + 3 * u * u) * GLIDE * FAST,
      yaw = Math.PI / 2 + (HEAD - Math.PI / 2) * ease((u - 0.05) / 0.8),
      sway = Math.sin(t * 1.9) * 0.13 * Math.min(1, u * 8) * (1 - ease((u - 0.55) / 0.25)),
      // (what is left to sink at the end, so that the wheels come down softly and yet come down)
      last = SOFT * GLIDE * u * u * u * (1 - u);
    out.p.set(top.x + (ex - top.x) * e + w * Math.cos(HEAD) + sway * 3, top.y + (START.at[1] - top.y) * sunk + last, top.z + (ez - top.z) * e + w * Math.sin(HEAD));
    out.t.set(Math.cos(sway) * Math.cos(yaw), Math.sin(sway), Math.cos(sway) * Math.sin(yaw));
    out.side.set(-Math.sin(yaw), 0, Math.cos(yaw));
    out.up.crossVectors(out.side, out.t).normalize();
    out.up0.copy(out.up);
    out.v = 0;
    return out;
  };
  /** on the water, from where they fell in to the jetty, in one bend: off towards the land, along the shore, and round the end of the planks with its bow
   *  out to sea, as it is to lie there. It always sails the way it points. k: 0 to 1, evenly along the way */
  const WAY = [LAND, [LAND[0] + 3, LAND[1] + 3.1], [moor[0] + 3.1, moor[1] - 1.4], moor],
    way = (k, i) => {
      const u = 1 - k;
      return u * u * u * WAY[0][i] + 3 * u * u * k * WAY[1][i] + 3 * u * k * k * WAY[2][i] + k * k * k * WAY[3][i];
    },
    LONGS = [0];
  for (let i = 1; i <= 80; i++) LONGS.push(LONGS[i - 1] + Math.hypot(way(i / 80, 0) - way((i - 1) / 80, 0), way(i / 80, 1) - way((i - 1) / 80, 1)));
  const WLEN = LONGS[80],
    float = (k, out) => {
      const l = clamp(k, 0, 1) * WLEN,
        i = Math.max(1, LONGS.findIndex(q => q >= l)),
        u = (i - 1 + (l - LONGS[i - 1]) / (LONGS[i] - LONGS[i - 1])) / 80,
        a = Math.max(0, u - 0.01),
        b = Math.min(1, u + 0.01);
      out.p.set(way(u, 0), WATER, way(u, 1));
      out.t.set(way(b, 0) - way(a, 0), 0, way(b, 1) - way(a, 1)).normalize();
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
