// Through the last ring, and on to the star. It lies where the lighthouse's lamp found it, straight ahead in the east, and the boat goes there by itself.
// One picture all the way: the boat on the left, the star on the right, and as she comes nearer the camera comes nearer too:
//   calm      the black bars slide in, the haze closes round them, and there it is: it twinkles
//   first     the sea growls, far off. They look at us: did you hear that? She rows on
//   growing   the nearer she comes, the louder it growls and the closer together; the water boils round boat and star, the boat rocks
//   hold      she lets go of the oar and holds on to her baby; the boat drifts on, and her sister stretches out her arms to the star
//   still     almost there, and everything is still for a breath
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
const T = { bars: 1.2, hop: 2.4, landed: 3.2, twinkle: 3.8, first: 5.6, look: 6.1, on: 7.5, turn: 8.7, back: 10.1, hold: 13.4, reach: 14.3, still: 16.6 };
const speed = curve([
    [0, 3],
    [1.5, 2.1],
    [3.2, 1.35],
    [11, 1.15],
    [13.4, 0.9],
    [16, 0.25],
    [16.6, 0]
  ]),
  growl = curve([
    [5.5, 0],
    [5.8, 0.28],
    [7.2, 0.1],
    [8.2, 0.34],
    [9.6, 0.26],
    [11.2, 0.55],
    [13.4, 0.82],
    [15, 1],
    [16.3, 1],
    [16.6, 0]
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
    ang = 0,
    // the film's picture: beside the boat, never from the far side, whichever way she came
    yaw = 0,
    // (she came past the star: in a curve round it first, back to its west side)
    round = false,
    farT = 0,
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
    if (hit(T.first)) sfx.rumble(0.28);
    if (t > T.on + 0.5 && t < T.still - 0.3 && t - lastGrowl > 2 - 1.5 * g) {
      lastGrowl = t;
      sfx.rumble(g);
    }
    const star = S.shared.seaStar,
      // (how near the star is: 0 at the last ring, 1 when it is almost within reach)
      near = ease(k);
    if (g > 0.15 && tick(2 + 8 * g)) {
      splashes(x, z, 1.4 + Math.random() * 2, 3 + Math.round(8 * g), 1.1 + 2.1 * g);
      if (g > 0.5) splashes(star.x, star.z, 0.9 + Math.random() * 1.6, 5, 1.6 + g);
    }
    if (fly < 0) star.shine(0.45 + 0.55 * near);
    if (hit(T.twinkle)) star.twinkle();
    // the camera: the ordinary one (boat.js) till the film begins; then low beside them, boat and star both in the picture, and nearer as she gets nearer
    if (t >= T.bars) {
      ferry.toy.wall = ease((t - T.bars) / 2.2);
      const sh = 0.11 * g,
        gap = Math.hypot(star.x - x, star.z - z),
        close = {
          look: [x + (star.x - x) * 0.5 + Math.sin(t * 23) * sh, z + (star.z - z) * 0.5 + Math.sin(t * 19 + 1) * sh],
          shot: {
            span: 7.2 + 1.12 * gap,
            tall: 6 + 1.1 * gap,
            rise: 0.2 - 0.06 * near,
            riseTall: 0.3,
            ly: 0.2 + 0.55 * near,
            yaw,
            dof: 0.2,
            range: 9,
            fx: 1,
            fz: 1,
            lag: 1
          }
        },
        // (and when it growls under them on the rock: far back, to where the whole island will be in the picture. There it stays)
        u = t - T.still,
        w = ease((u - erupt.T.back) / (erupt.T.wide - erupt.T.back));
      if (w > 0) {
        const { look, shot } = erupt.WIDE,
          mix = (p, q) => p + (q - p) * w;
        close.look = close.look.map((v, i) => mix(v, look[i]));
        for (const n of Object.keys(shot)) close.shot[n] = mix(close.shot[n] ?? 0, shot[n]);
      }
      ferry.cine({ ...close, rate: t < T.bars + 2.4 ? 1.1 : 5 });
    }
    if (t >= T.still) {
      const u = t - T.still,
        q = erupt.step(u, dt, a);
      if (hit(T.still + erupt.T.pop)) {
        ferry.toy.dark = true;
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
      rock: 0.07 * g * Math.sin(t * 5.3),
      view: t > T.look && t < T.on ? 'front' : null,
      after() {
        const kn = ease((t - T.hold) / 1.1);
        const look = t > T.look && t < T.on;
        // (they look at us: did you hear that?)
        if (look) girl.view = 'front';
        const mate = ferry.mate(),
          fwd = Math.sign(fx) || 1;
        if (mate) {
          // (with her sister in the bow her baby stays behind her. The second growl: she turns round to them. And in the end she reaches for the star)
          mate.view = look ? 'front' : 'side';
          mate.face = t > T.turn && t < T.back ? -fwd : fwd;
          mate.lean = Math.sin(t * 15 + 1) * 0.04 * g;
          if (t > T.reach) {
            mate.poseName = 'hold';
            mate.lean += 0.12 * fwd * -ease((t - T.reach) / 0.8);
          }
          if (kn > 0) {
            girl.poseName = 'hold';
            girl.face = -fwd;
          }
          if (uni.away) return;
          uni.x += fx * 0.15 * kn;
          uni.z += fz * 0.15 * kn;
          uni.view = look ? 'front' : 'side';
          uni.lean = Math.sin(t * 17) * 0.05 * g;
          if (hit(T.twinkle + 0.6) || hit(T.back + 0.6)) sfx.neigh();
          if (hit(T.look + 0.3) || hit(T.hold + 0.3)) sfx.peep();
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
        uni.view = look ? 'front' : 'side';
        uni.lean = h < 1 ? 0 : Math.sin(t * 17) * 0.05 * g;
        if (hit(T.hop)) sfx.hop();
        if (hit(T.landed)) sfx.thud();
        if (hit(T.twinkle + 0.6) || hit(T.back + 0.6)) sfx.neigh();
        if (hit(T.look + 0.3) || hit(T.hold + 0.3)) sfx.peep();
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
    delete ferry.toy.dark;
    delete ferry.toy.wall;
    ferry.lost();
    S.cut('under water');
    S.shared.island.now();
    S.shared.rainbow.land();
  };
  const NEAR = 20;
  const begin = () => {
    a0 = { x: ferry.boat.x, z: ferry.boat.z, a: ferry.boat.a };
    const dx = over.x - a0.x,
      dz = over.z - a0.z;
    ang = Math.atan2(-dz, dx);
    yaw = Math.max(-0.6, Math.min(0.6, Math.atan(Math.tan(ang)))) + 0.12;
    t = 0;
    far = null;
    ferry.auto({ step: film });
  };
  // she rows there first, no faster than ever, in the ordinary picture. The film sails east: from beyond the star she goes round it in the south first, to
  // where it lies ahead of her
  const WEST = 9;
  const nearer = dt => {
    const b = ferry.boat,
      star = S.shared.seaStar;
    farT += dt;
    if (b.x > over.x - WEST) round = true;
    else if (b.x < over.x - WEST - 4) round = false;
    const south = star.z + 6,
      // (still beside it or north of it: down to the south first)
      beside = round && b.x > star.x - 6 && b.z < south - 1.5,
      gx = !round ? over.x : beside ? Math.max(b.x, star.x + 5) : over.x - WEST - 8,
      gz = !round ? over.z : beside ? south + 2 : south,
      d = Math.hypot(over.x - b.x, over.z - b.z),
      want = Math.atan2(-(gz - b.z), gx - b.x),
      turn = Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)),
      a = b.a + Math.sign(turn) * Math.min(Math.abs(turn), 1.6 * dt);
    far += (3.1 * Math.max(0.25, Math.cos(turn)) - far) * Math.min(1, dt * 1.6);
    const q = { x: b.x + Math.cos(a) * far * dt, z: b.z - Math.sin(a) * far * dt, a, pull: far / 3.4 };
    // (and never for ever)
    if ((d <= NEAR && !round && Math.abs(turn) < 0.5) || farT > 40) begin();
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
      const b = ferry.boat;
      round = false;
      farT = 0;
      if (b.x > over.x - WEST || Math.hypot(over.x - b.x, over.z - b.z) > NEAR) {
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
