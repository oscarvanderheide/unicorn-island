// Through the last ring, and up with the island. The star has no part in it: it lies where the lighthouse's lamp found it, far
// off, and nobody rows after it. From the last ring the boat goes by itself to the place over the sunk island:
//   on        no film yet, the ordinary picture: she rows on, a little further east
//   calm      the black bars slide in; her baby hops over her head to the bow, and looks out
//   rumble    the sea growls, once. She stops rowing. They look at each other. She rows on
//   growing   the sea growls louder and louder, the water boils, the boat rocks
//   hold      she lets go of the oar and holds on to her baby
//   silence   everything is still for a second
//   then the island comes up under them, and everybody is thrown into the air (eruption.js), the star too
import { WATER_Y } from './kit.js';
import { SEATS } from './boat.js';
import { eruption } from './eruption.js';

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
const T = { bars: 2.6, hop: 3.5, landed: 4.3, first: 5.2, on: 7.5, hold: 11.9, still: 13.9 };
const speed = curve([
    [0, 3],
    [2.6, 2.8],
    [4.8, 1.6],
    [5.7, 0.12],
    [7.5, 0.12],
    [8.9, 1.3],
    [11.5, 1.3],
    [13, 0.2],
    [13.9, 0]
  ]),
  growl = curve([
    [5, 0],
    [5.3, 0.45],
    [7.2, 0.12],
    [8.2, 0.3],
    [12, 1],
    [13.6, 1],
    [13.9, 0]
  ]);
const DT = 0.05,
  way = [0];
for (let t = 0; t < T.still; t += DT) way.push(way[way.length - 1] + speed(t) * DT);
const along = t => {
  const i = Math.max(0, Math.min(way.length - 1.001, t / DT)),
    j = Math.floor(i);
  return (way[j] + (way[j + 1] - way[j]) * (i - j)) / way[way.length - 1];
};

/** over: { x, z } where the island comes up */
export function starChase(S, ferry, over) {
  const { girl, sfx } = S,
    erupt = eruption(S, ferry, over);
  let t = -1,
    a0 = null,
    dir = [1, 0],
    ang = 0,
    // the film's picture: beside the boat, never from the far side, whichever way she came
    yaw = 0,
    // still far from the island (she rowed round the last ring in a wide curve): how fast she goes there, or null
    far = null,
    lastGrowl = 0,
    runs = 0,
    fly = -1,
    q0 = null;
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
      uni = S.uni,
      g = growl(t),
      k = along(t),
      x = a0.x + (over.x - a0.x) * k,
      z = a0.z + (over.z - a0.z) * k,
      turn = Math.atan2(Math.sin(ang - a0.a), Math.cos(ang - a0.a)),
      a = a0.a + turn * ease(t / 1.8),
      fx = Math.cos(a),
      fz = -Math.sin(a);
    // (the bars come in only now: till here she was simply sailing on)
    if (hit(T.bars)) ferry.toy.cinema = true;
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
    // the camera: the ordinary one (boat.js) till the film begins; then low beside the boat, and slowly closer
    const near = ease((t - 10.4) / 3),
      sh = 0.13 * g;
    if (t >= T.bars) {
      // (plain sky, from while the picture is all water: the painted clouds end in a hard edge over there. A number does that, paper.js. And the haze
      //  lifts while they come nearer, or the island that comes up would be grey)
      ferry.toy.clearAir = ease((t - T.first) / 3);
      ferry.toy.veil = 1 - ferry.toy.clearAir;
      const close = {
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
            yaw,
            dof: 0.25,
            range: 6,
            fx: 1,
            fz: 1,
            lag: 1
          }
        },
        // (all quiet: back a little; and when it growls under them far back, to where the whole island will be in the picture. There it stays)
        u = t - T.still,
        to = ({ look, shot }, w) => {
          if (w <= 0) return;
          const mix = (p, q) => p + (q - p) * w;
          close.look = close.look.map((v, i) => mix(v, look[i]));
          for (const n of Object.keys(shot)) if (typeof shot[n] === 'number') close.shot[n] = mix(close.shot[n] ?? 0, shot[n]);
        };
      to(erupt.NEAR, ease((u - 0.4) / (erupt.T.near - 0.4)));
      to(erupt.WIDE, ease((u - erupt.T.back) / (erupt.T.wide - erupt.T.back)));
      ferry.cine({ ...close, rate: t < T.bars + 2.4 ? 1.1 : 5 });
    }
    if (t >= T.still) {
      const u = t - T.still,
        q = erupt.step(u, dt, a);
      if (hit(T.still + erupt.T.pop)) {
        ferry.toy.dark = true;
        const star = S.shared.seaStar;
        fly = 0;
        q0 = [star.x, WATER_Y - 0.28, star.z];
        star.take({ x: q0[0], y: q0[1], z: q0[2] });
      }
      if (!q) end();
      return q;
    }
    return {
      x,
      z,
      a,
      pull: t > T.hold ? 0 : Math.min(1, speed(t) / 2.6),
      free: t > T.hold,
      shake: g,
      view: t > T.first + 0.6 && t < T.first + 1.8 ? 'front' : null,
      after() {
        const kn = ease((t - T.hold) / 1.1);
        if (t > T.first + 0.6 && t < T.first + 1.8) {
          // (she stops, and looks at us: did you hear that?)
          girl.view = 'front';
        }
        const mate = ferry.mate();
        if (mate) {
          // (with her sister in the bow her baby stays behind her. Both of them hear it too, and the girl turns to her baby)
          const look = t > T.first + 0.4 && t < T.first + 1.6;
          mate.view = look || t > T.still ? 'front' : 'side';
          if (t > T.first + 1.6) mate.face = -(Math.sign(fx) || 1);
          mate.lean = Math.sin(t * 15 + 1) * 0.04 * g;
          if (kn > 0) {
            girl.poseName = 'hold';
            girl.face = -(Math.sign(fx) || 1);
          }
          if (uni.away) return;
          uni.x += fx * 0.15 * kn;
          uni.z += fz * 0.15 * kn;
          uni.view = look || t > T.still ? 'front' : 'side';
          uni.lean = Math.sin(t * 17) * 0.05 * g;
          if (hit(T.landed + 0.4) || hit(9.8)) sfx.neigh();
          if (hit(T.first + 0.9) || hit(T.hold + 0.3)) sfx.peep();
          return;
        }
        if (kn > 0) {
          // (close to her baby, a little behind it as the camera sees them)
          girl.x += (fx * 0.2 - Math.sin(yaw) * 0.2) * kn;
          girl.z += (fz * 0.2 - Math.cos(yaw) * 0.2) * kn;
          girl.poseName = 'hold';
        }
        if (uni.away) return;
        // her baby: a hop over her head to the bow, and there she stays, looking out
        const h = Math.max(0, Math.min(1, (t - T.hop) / (T.landed - T.hop))),
          u = SEATS.uni + (0.77 - SEATS.uni) * ease(h);
        uni.x = x + fx * u;
        uni.z = z + fz * u;
        uni.lift += Math.sin(h * Math.PI) * 1.35;
        uni.inBoat = !h || h === 1;
        uni.view = (t > T.first + 0.4 && t < T.first + 1.6) || t > T.still ? 'front' : 'side';
        uni.lean = h < 1 ? 0 : Math.sin(t * 17) * 0.05 * g;
        if (hit(T.hop)) sfx.hop();
        if (hit(T.landed)) sfx.thud();
        if (hit(T.landed + 0.4) || hit(9.8)) sfx.neigh();
        if (hit(T.first + 0.9) || hit(T.hold + 0.3)) sfx.peep();
      }
    };
  };
  // behind the water that fills the picture: the real island is there, and she comes up by its shore. The others are gone (they are on it somewhere)
  const end = () => {
    const mate = ferry.mate();
    t = -1;
    erupt.clear();
    if (mate) {
      mate.out = false;
      mate.owner = mate.poseName = null;
      mate.lift = mate.lean = 0;
    }
    S.starTo('cake');
    S.shared.starFell = true;
    S.shared.seaStar.take(null);
    fly = -1;
    delete ferry.toy.clearAir;
    delete ferry.toy.dark;
    delete ferry.toy.veil;
    ferry.lost();
    S.cut('under water');
    S.shared.island.now();
    S.shared.rainbow.land();
  };
  const NEAR = 20;
  const begin = () => {
    a0 = { x: ferry.boat.x, z: ferry.boat.z, a: ferry.boat.a };
    const dx = over.x - a0.x,
      dz = over.z - a0.z,
      len = Math.hypot(dx, dz) || 1;
    dir = [dx / len, dz / len];
    ang = Math.atan2(-dir[1], dir[0]);
    yaw = Math.max(-0.6, Math.min(0.6, Math.atan(Math.tan(ang)))) + 0.12;
    t = 0;
    far = null;
    ferry.auto({ step: film });
  };
  // she rows there first, no faster than ever, in the ordinary picture (round the star, if that lies on the way)
  const nearer = dt => {
    const b = ferry.boat,
      star = S.shared.seaStar,
      by = b.z < star.z + 2 && b.x > star.x - 6 && b.x < star.x + 12,
      gx = by ? star.x + (b.x < star.x ? -6 : 6) : over.x,
      gz = by ? star.z + 3 : over.z,
      d = Math.hypot(over.x - b.x, over.z - b.z),
      want = Math.atan2(-(gz - b.z), gx - b.x),
      turn = Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)),
      a = b.a + Math.sign(turn) * Math.min(Math.abs(turn), 1.6 * dt);
    far += (3.1 * Math.max(0.25, Math.cos(turn)) - far) * Math.min(1, dt * 1.6);
    const q = { x: b.x + Math.cos(a) * far * dt, z: b.z - Math.sin(a) * far * dt, a, pull: far / 3.4 };
    // (never straight through the star)
    if (d <= NEAR && !by) begin();
    return q;
  };
  return {
    on: () => t >= 0 || far !== null,
    /** the last ring is behind her: from where the boat is now. False when the star is not seen yet */
    start() {
      const star = S.shared.seaStar;
      if (t >= 0 || far !== null || !star || S.gear.star !== 'seen') return false;
      lastGrowl = 0;
      runs++;
      const b = ferry.boat,
        beyond = b.x > star.x - 2 && b.z < star.z + 2;
      if (beyond || Math.hypot(over.x - b.x, over.z - b.z) > NEAR) {
        far = ferry.boat.v || 0;
        ferry.auto({ step: nearer });
      } else begin();
      return true;
    },
    /** the star in the air: up as they go up, spinning, and out of the picture */
    step(dt) {
      if (fly < 0) return;
      const star = S.shared.seaStar;
      fly += dt;
      // (as fast as they go up, eruption.js, and it does not come down again)
      const k = fly / 1.6;
      if (k >= 1) {
        // (it stays up there, out of the picture, till the film is over)
        fly = -1;
        star.take({ x: q0[0], y: 80, z: q0[2] });
        return;
      }
      star.shine(1);
      const x = q0[0] + 2.4 * k,
        y = q0[1] + 24 * k,
        z = q0[2] - 2 * k;
      star.take({ x, y, z, spin: fly * 7 });
      if (Math.floor(fly * 14) !== Math.floor((fly - dt) * 14))
        S.confetti(x, y + 0.5, z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 3, S.starGeo, 0.7);
    },
    /** straight to the moment when all is still, just before the island comes up (?set=strand&bay=eruption, and for tests) */
    now() {
      begin();
      yaw = 0.12;
      t = T.still - 0.8;
      ferry.toy.cinema = true;
    },
    /** (for a test: on to this second of the film) */
    seek(to) {
      if (t >= 0) t = to;
    },
    state: () => ({ t: +t.toFixed(1), runs, fly: fly >= 0 })
  };
}
