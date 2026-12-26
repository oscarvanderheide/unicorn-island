// The way of the fair's roller coaster and how the boat moves on it (docs/islands/regenboog-fair-plan.md, "The ride"). Only sums, nothing
// drawn, so that the feel can be tried without the game: tests/tools/ride-feel.mjs. What it looks like: fair-ride.js.
//   loop      the closed way round the fair, from the station over the wall, round the east, along the north, up the last hill, home
//   side      from the last top down into the sea and floating on to the jetty
//   speed     how fast it goes at a place of the loop: slow over the tops, fast through the dips
//   swing     the last hill. What she has pushed so far (`goal`) is never lost, so any tapping gets her over, and so does waiting
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  G = 13; // (a little heavier than the world: the swing stays lively)
export const WATER = -0.5;
const DIP_X = -32.4,
  TOP_X = -44,
  HILL_X = -9.4,
  NORTH = -0.6,
  LOW = 1.5,
  HIGH = 9,
  HILL = 7.4;
// a hill as a swing wants it: round at the foot, round at the top
const wave = (x0, y0, x1, y1, n) =>
  Array.from({ length: n }, (_, i) => {
    const k = (i + 1) / (n + 1);
    return [x0 + (x1 - x0) * k, y0 + ((y1 - y0) * (1 - Math.cos(k * Math.PI))) / 2, NORTH];
  });
// [x, height, z] in the set's measure
const LOOP = [
    [-46, 0.7, 14.0],
    [-48, 0.9, 16.0],
    [-48.7, 1.7, 19.2],
    [-47.4, 2.6, 22.8],
    [-44, 3.2, 25.9],
    [-38.6, 3.5, 27.0],
    [-32.6, 3.7, 27.0],
    [-12.0, 4.3, 27.0],
    [-3.0, 6.0, 27.0],
    [6.0, 4.3, 27.0],
    [15.0, 3.6, 27.0],
    [21.4, 3.5, 25.4],
    [24.2, 2.6, 20.6],
    [24.5, 1.6, 14.0],
    [23.6, 2.4, 7.6],
    [20.6, 4.6, 2.2],
    [15.0, 6.4, -0.4],
    [9.2, 3.6, NORTH],
    [4.0, 4.2, NORTH],
    [-2.6, 4.9, NORTH],
    [HILL_X, HILL, NORTH],
    // (down early and then low for a long way: nothing of it shows behind the big wheel and the swing ride)
    [-11.6, 6.0, NORTH],
    [-13.8, 3.6, NORTH],
    [-16.4, 2.6, NORTH],
    [-21.0, 2.2, NORTH],
    [-27.0, 1.7, NORTH],
    [DIP_X, LOW, NORTH],
    ...wave(DIP_X, LOW, TOP_X, HIGH, 4),
    [TOP_X, HIGH, NORTH],
    [-47.4, 7.4, 1.4],
    [-48.2, 4.4, 5.4],
    [-46.8, 1.9, 9.2],
    [-45, 0.85, 12.2]
  ],
  SEA = [
    [TOP_X, HIGH, NORTH],
    [-46.2, 8.55, -0.55],
    [-48.6, 6.6, -0.4],
    [-50.8, 3.9, -0.1],
    [-52.8, 1.4, 0.4],
    [-54.8, WATER + 0.1, 1.2],
    [-57.2, WATER, 2.8],
    [-58.6, WATER, 6.2],
    [-58, WATER, 11.0],
    [-56, WATER, 16.4]
  ];

/** `moor`: where the boat lies at the jetty, [x, z] in the set's measure */
export function track(THREE, moor) {
  const vec = l => l.map(p => new THREE.Vector3(...p)),
    loop = new THREE.CatmullRomCurve3(vec(LOOP), true, 'centripetal'),
    side = new THREE.CatmullRomCurve3(vec([...SEA, [moor[0], WATER, moor[1]]]), false, 'centripetal');
  loop.arcLengthDivisions = side.arcLengthDivisions = 900;
  const LEN = loop.getLength(),
    SLEN = side.getLength(),
    N = 1600,
    H = loop.getSpacedPoints(N).map(p => p.y),
    // how far along the loop point i of the list lies
    along = i => {
      const at = i / LOOP.length,
        l = loop.getLengths();
      return l[Math.round(at * (l.length - 1))];
    },
    lowest = (a, b, sign) => {
      let best = a;
      for (let s = a; s <= b; s += 0.05) if (sign * high(s) < sign * high(best)) best = s;
      return best;
    };
  const high = s => {
      const q = ((((s / LEN) % 1) + 1) % 1) * N,
        i = Math.floor(q),
        k = q - i;
      return H[i % N] * (1 - k) + H[(i + 1) % N] * k;
    },
    slope = s => (high(s + 0.12) - high(s - 0.12)) / 0.24;
  const at = x => LOOP.findIndex(q => q[0] === x && q[2] === NORTH),
    sHill = lowest(along(at(HILL_X)) - 1.5, along(at(HILL_X)) + 1.5, -1),
    sDip = lowest(along(at(DIP_X)) - 2, along(at(DIP_X)) + 2, 1),
    sTop = lowest(along(at(TOP_X)) - 1.5, along(at(TOP_X)) + 1.5, -1),
    RISE = high(sTop) - high(sDip),
    // behind the dip the rails run low for a long way, and it would roll back to the big wheel: there it swings as if a hill stood
    // behind it too, BEHIND long and a little higher than the last one, so that it is soon back for the next push
    BEHIND = 9,
    back = s => (RISE * 1.12 * (1 - Math.cos(Math.PI * clamp((sDip - s) / BEHIND, 0, 1)))) / 2,
    lift = s => (s < sDip ? back(s) : high(s) - high(sDip)),
    steep = s => (s < sDip ? (back(s + 0.12) - back(s - 0.12)) / 0.24 : slope(s)),
    FORE = 0.2, // her tap as it goes forwards, and any other tap
    AFT = 0.12,
    FIRST = 0.36; // how much of the last hill it climbs by itself
  const vDip = Math.sqrt(2 * G * RISE * FIRST);
  const free = s => Math.sqrt(3 + 2 * 4 * Math.max(0, HIGH - high(s)));
  return {
    loop,
    side,
    LEN,
    SLEN,
    sHill,
    sDip,
    sTop,
    high,
    /** `last`: down from the hill before the dip in the first ride, gathering speed for the swing */
    speed(s, last = true) {
      if (!last || s < sHill) return free(s);
      const v0 = free(sHill),
        k = clamp((high(sHill) - high(s)) / (high(sHill) - high(sDip)), 0, 1);
      return Math.sqrt(v0 * v0 + (vDip * vDip - v0 * v0) * k);
    },
    swing() {
      const TICK = 1 / 120,
        E1 = G * RISE,
        pot = s => (G * lift(s)) / E1,
        m = {
          s: sDip,
          v: vDip,
          goal: FIRST, // how high it will come, 1 is the top
          room: FORE, // what one swing one way can still take: however fast she taps, it stays a swing
          idle: 0,
          turns: 0,
          over: false,
          /** her tap. As it goes forwards it counts for more */
          push() {
            m.idle = 0;
            return m.add(m.v > 0.5 ? FORE : AFT);
          },
          add(k) {
            const q = Math.min(k, m.room);
            m.room -= q;
            m.goal += q;
            if (m.goal > 0.95) m.goal = 1.03;
            return q;
          },
          /** 'help' when it has helped itself (nobody tapped for a while), 'turn' as it turns round, 'top' once it is up */
          step(dt) {
            let say = null;
            m.idle += dt;
            // (and only as it goes forwards, so that it is seen to help)
            if (m.idle > 5 && m.v > 1 && Math.abs(m.s - sDip) < 3) {
              m.idle = 2.2;
              m.room = Math.max(m.room, 0.2);
              m.add(0.2);
              say = 'help';
            }
            m.left = (m.left || 0) + Math.min(dt, 0.1);
            for (; m.left >= TICK; m.left -= TICK) {
              const e = (m.v * m.v) / 2 / E1 + pot(m.s),
                way = m.v >= 0 ? 1 : -1,
                // what it has too little of comes as a push the way it goes, what it has too much of wears off
                a = way * clamp(((m.goal - e) * E1 * 3) / Math.max(1, Math.abs(m.v)), -3, 7),
                was = m.v;
              m.v += (-G * steep(m.s) + a) * TICK;
              // (nearly up: it creeps over, it does not fall back)
              if (m.goal > 1 && m.s > sTop - 3 && m.v < 1.3 && was > 0) m.v = 1.3;
              m.s += m.v * TICK;
              if (was * m.v < 0) {
                m.turns++;
                m.room = m.v > 0 ? FORE : AFT;
                say = say || 'turn';
              }
              if (m.s >= sTop - 0.25) {
                m.over = true;
                return 'top';
              }
            }
            return say;
          }
        };
      return m;
    },
    /** the drop: gravity on the rails, and the water that holds it. `s`, `v` in, the new ones out */
    drop(s, v, dt) {
      const p = side.getPointAt(clamp(s / SLEN, 0, 1)),
        d = side.getTangentAt(clamp(s / SLEN, 0, 1));
      if (p.y > WATER + 0.25) v = Math.min(13.5, v + (-10.5 * d.y + 0.2) * dt);
      else {
        // (hard at first, then it floats on, and comes to rest at its mooring)
        const left = SLEN - s,
          want = Math.min(5.2, 0.35 + left * 0.75);
        v += (want - v) * Math.min(1, dt * 5);
      }
      return [Math.min(SLEN, s + v * dt), v];
    }
  };
}
