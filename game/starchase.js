// The chase after the lost star (Oscar, 2026-12-22: "we go through the rings and then a cutscene starts (right now its not a
// cutscene with the rumbling) where we see the star and row towards it but rumbling intensifies and right before we can
// reach it the eruption takes place"). From the seventh ring to the place over the sunk island the boat goes by itself:
//   calm      her baby hops over her head to the bow, and looks at the star
//   rumble    the sea growls, once. The star bobs; she stops rowing. They look at each other. She rows on
//   growing   closer and closer to the star, the sea growling louder, the water boiling, the boat rocking
//   reach     she lets go of the oar and stretches out her hand ...
//   silence   ... almost ... everything is still for a second
//   blast     and the island comes up under them (boat.js), the star thrown up with them, away over their heads
// Where it comes down is shown once she has slid off the rainbow (biscuit-gate.js, starFalls).
import { WATER_Y } from './kit.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
/** a line through [t, v] points, eased between them */
const curve = pts => t => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (t < pts[i][0]) {
      const [a, u] = pts[i - 1],
        [b, v] = pts[i];
      return u + (v - u) * ease((t - a) / (b - a));
    }
  return pts[pts.length - 1][1];
};
const T = { hop: 0.7, landed: 1.5, first: 3.2, on: 5.2, reach: 11.4, still: 13, blast: 14.1 };
const speed = curve([
    [0, 1.6],
    [2.8, 1.6],
    [3.7, 0.12],
    [5.2, 0.12],
    [6.4, 2.2],
    [10.4, 2.2],
    [12, 0.6],
    [13, 0.02]
  ]),
  // (how far the star is ahead of the boat's middle: it slips off again each time they come near)
  gap = curve([
    [0, 7],
    [3, 4.6],
    [5, 4.9],
    [7.4, 3.6],
    [8.6, 4.4],
    [10.4, 3],
    [11.4, 3],
    [12.8, 1.95]
  ]),
  growl = curve([
    [3, 0],
    [3.3, 0.45],
    [5, 0.12],
    [6, 0.3],
    [11, 1],
    [12.7, 1],
    [13, 0]
  ]);
const DT = 0.05,
  way = [0];
for (let t = 0; t < T.blast; t += DT) way.push(way[way.length - 1] + speed(t) * DT);
const along = t => {
  const i = Math.max(0, Math.min(way.length - 1.001, t / DT)),
    j = Math.floor(i);
  return (way[j] + (way[j + 1] - way[j]) * (i - j)) / way[way.length - 1];
};

/** over: { x, z } where the island comes up */
export function starChase(S, ferry, over) {
  const { girl, sfx } = S;
  let t = -1,
    a0 = null,
    dir = [1, 0],
    ang = 0,
    len = 0,
    star0 = null,
    lastGrowl = 0,
    runs = 0,
    fly = -1,
    q = null;
  const splashes = (x, z, r, n, up) => {
    const a = Math.random() * 6.283;
    S.confetti(
      x + Math.cos(a) * r,
      WATER_Y + 0.1,
      z + Math.sin(a) * r,
      ['#cfeaf0', '#ffffff', '#9fd3e0'],
      n,
      undefined,
      up
    );
  };
  const film = dt => {
    const was = t;
    t += dt;
    const hit = m => was < m && t >= m,
      tick = n => Math.floor(t * n) !== Math.floor(was * n),
      star = S.shared.seaStar,
      uni = S.uni,
      g = growl(t),
      k = along(t),
      x = a0.x + (over.x - a0.x) * k,
      z = a0.z + (over.z - a0.z) * k,
      turn = Math.atan2(Math.sin(ang - a0.a), Math.cos(ang - a0.a)),
      a = a0.a + turn * ease(t / 1.8),
      fx = Math.cos(a),
      fz = -Math.sin(a);
    // the star, on the waves ahead
    const e = ease(t / 2.2),
      sx = x + dir[0] * gap(t),
      sz = z + dir[1] * gap(t);
    star.x = star0[0] + (sx - star0[0]) * e;
    star.z = star0[1] + (sz - star0[1]) * e;
    star.shine(0.6 + 0.4 * ease((t - 8) / 4));
    star.wink(2.4);
    const jolt =
      t > T.first && t < T.first + 1.4 ? Math.abs(Math.sin((t - T.first) * 7)) * 0.3 * (1 - (t - T.first) / 1.4) : 0;
    star.take({
      x: star.x,
      z: star.z,
      y: WATER_Y - 0.28 + Math.sin(t * 1.9) * 0.07 + jolt + Math.sin(t * 13) * 0.06 * g,
      spin: Math.sin(t * 1.3) * 0.16 + Math.sin(t * 15) * 0.12 * g
    });
    if (hit(1.9) || hit(8.2) || hit(T.still + 0.35)) star.twinkle();
    // the growling, closer together and louder; the water boils round them
    if (hit(T.first)) sfx.rumble(0.45);
    if (t > T.on + 0.8 && t < T.still - 0.3 && t - lastGrowl > 1.35 - 0.85 * g) {
      lastGrowl = t;
      sfx.rumble(g);
    }
    if (g > 0.2 && tick(2 + 8 * g)) {
      splashes(x, z, 1.4 + Math.random() * 2, 4 + Math.round(8 * g), 1.4 + 1.9 * g);
      if (g > 0.55) splashes(over.x, over.z, Math.random() * 3.5, 6, 2 + g);
    }
    // the camera: beside the boat, the star before them in the picture; closer as they come nearer
    const near = ease((t - 9.5) / 3),
      sh = 0.13 * g;
    ferry.cine({
      look: [
        x + dir[0] * (2.5 - 1.6 * near) + Math.sin(t * 23) * sh,
        z + dir[1] * (2.5 - 1.6 * near) + Math.sin(t * 19 + 1) * sh
      ],
      shot: {
        span: 13.5 - 5 * near,
        tall: 9 - 2.6 * near,
        rise: 0.2 - 0.06 * near,
        riseTall: 0.3,
        ly: 0.1,
        yaw: ang + 0.12,
        // (the haze lifts while they come nearer: a gap between the clouds stood in it as a hard blue block)
        clearAir: t > 3,
        dof: 0.25,
        range: 6,
        fx: 1,
        fz: 1,
        lag: 1
      },
      rate: t < 2 ? 1.1 : 5
    });
    if (t >= T.blast) {
      t = -1;
      ferry.auto(null);
      ferry.toy.cinema = true;
      fly = 0;
      q = [star.x, WATER_Y, star.z];
      if (
        ferry.blast({
          wait: 0,
          yaw0: ang + 0.12,
          to: S.shared.rainbow.top,
          uniTo: S.shared.rainbow.foot,
          uniY: 0,
          boatTo: S.shared.rainbow.boatTo,
          onUp: () => S.shared.island.rise(true),
          onLand: () => {
            ferry.toy.cinema = false;
            S.shared.rainbow.land();
          }
        })
      ) {
        S.starTo('cake');
        S.shared.starFell = true;
      }
      return null;
    }
    return {
      x,
      z,
      a,
      pull: t > T.reach ? 0 : Math.min(1, speed(t) / 2.2),
      free: t > T.reach,
      shake: g,
      after() {
        const kn = ease((t - T.reach) / 1.1);
        if (t > 3.8 && t < 4.9) {
          // (she stops, and looks at us: did you hear that?)
          girl.view = 'front';
        }
        if (kn > 0) {
          // (a little behind her baby, as the camera sees them)
          girl.x += (fx * 0.2 - Math.sin(ang + 0.12) * 0.2) * kn;
          girl.z += (fz * 0.2 - Math.cos(ang + 0.12) * 0.2) * kn;
          girl.poseName = 'hold';
          girl.lift += 0.12 * kn;
          girl.lean = -0.2 * kn * girl.face;
        }
        if (uni.away) return;
        // her baby: a hop over her head to the bow, and there she stays, leaning out to the star
        const h = Math.max(0, Math.min(1, (t - T.hop) / (T.landed - T.hop))),
          u = -0.73 + 1.5 * ease(h);
        uni.x = x + fx * u;
        uni.z = z + fz * u;
        uni.lift += Math.sin(h * Math.PI) * 1.35;
        uni.view = t > 3.6 && t < 4.7 ? 'front' : 'side';
        uni.lean = h < 1 ? 0 : -uni.face * (0.08 + 0.1 * kn) + Math.sin(t * 17) * 0.05 * g;
        if (hit(T.hop)) sfx.hop();
        if (hit(T.landed)) sfx.thud();
        if (hit(2) || hit(9.2)) sfx.neigh();
        if (hit(4.1) || hit(T.reach + 0.3)) sfx.peep();
      }
    };
  };
  return {
    on: () => t >= 0,
    /** the seventh ring is hers: from where the boat is now. False when there is no star to row after */
    start() {
      const star = S.shared.seaStar;
      if (t >= 0 || !star || S.gear.star !== 'seen') return false;
      a0 = { x: ferry.boat.x, z: ferry.boat.z, a: ferry.boat.a };
      const dx = over.x - a0.x,
        dz = over.z - a0.z;
      len = Math.hypot(dx, dz) || 1;
      dir = [dx / len, dz / len];
      ang = Math.atan2(-dir[1], dir[0]);
      star0 = [star.x, star.z];
      lastGrowl = 0;
      t = 0;
      runs++;
      ferry.toy.cinema = true;
      ferry.auto({ step: film });
      return true;
    },
    /** the star in the air: up with them, spinning, and away over their heads, out of the picture */
    step(dt) {
      if (fly < 0) return;
      const star = S.shared.seaStar;
      fly += dt;
      const r = S.shared.rainbow.top,
        // (off as they are, boat.js)
        k = (fly < 0.35 ? (fly * fly) / 0.7 : fly - 0.175) / 2.6;
      if (k >= 1) {
        fly = -1;
        star.take(null);
        return;
      }
      star.shine(1);
      const x = q[0] + (r[0] + 6 - q[0]) * k,
        y = q[1] + 19 * Math.sin((k * Math.PI) / 2),
        z = q[2] + (r[2] - 4 - q[2]) * k;
      star.take({ x, y, z, spin: fly * 7 });
      if (Math.floor(fly * 14) !== Math.floor((fly - dt) * 14))
        S.confetti(x, y + 0.5, z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 3, S.starGeo, 0.7);
    },
    /** (for a test: on to this second of the film) */
    seek(to) {
      if (t >= 0) t = to;
    },
    state: () => ({ t: +t.toFixed(1), runs, fly: fly >= 0 })
  };
}
