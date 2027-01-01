// Through the last ring, and on to the star. It lies where the lighthouse's lamp found it, straight ahead in the east, and the boat goes there by itself.
// One picture all the way: the boat on the left, the star on the right, and as she comes nearer the camera comes nearer too:
//   calm      the black bars slide in, the haze closes round them, and there it is: it twinkles
//   first     the sea growls, far off. They look at us: did you hear that? She rows on
//   growing   the nearer she comes, the louder it growls and the closer together; the water boils round boat and star, the boat rocks
//   hold      she lets go of the oar and holds on to her baby; the boat drifts on
//   reach     her sister climbs into the bow, leans out and stretches her hand to the star: nearer, nearer, it growls as loud as it can, she almost has it
//   blow      and in that very moment, without a breath before it, the island throws them all into the air (eruption.js), the star just ahead of her hand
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
const T = { bars: 0.7, hop: 1.5, landed: 2.3, twinkle: 2.5, first: 3.6, look: 4, on: 5.1, turn: 6, back: 7, hold: 8.2, reach: 8.7, blow: 11.4 };
const speed = curve([
    [0, 3],
    [1.5, 2.5],
    [3.2, 1.75],
    [8, 1.75],
    [9.6, 1.1],
    [10.6, 0.5],
    [11.4, 0.4]
  ]),
  growl = curve([
    [3.5, 0],
    [3.8, 0.3],
    [5, 0.16],
    [6, 0.4],
    [7.2, 0.45],
    [8.6, 0.75],
    [10, 1],
    [11.4, 1.25]
  ]);
const DT = 0.05,
  way = [0];
for (let t = 0; t < T.blow; t += DT) way.push(way[way.length - 1] + speed(t) * DT);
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
    if (t > T.on + 0.4 && t < T.blow && t - lastGrowl > Math.max(0.3, 1.7 - 1.4 * g)) {
      lastGrowl = t;
      sfx.rumble(Math.min(1, g));
    }
    const star = S.shared.seaStar,
      // (how near the star is: 0 at the last ring, 1 when it is almost within reach)
      near = ease(k);
    if (t > T.twinkle) erupt.ready();
    if (t < T.blow && g > 0.15 && tick(2 + 8 * g)) {
      splashes(x, z, 1.4 + Math.random() * 2, 3 + Math.round(8 * g), 1.1 + 2.1 * g);
      if (g > 0.5) splashes(star.x, star.z, 0.9 + Math.random() * 1.6, 5, 1.6 + g);
    }
    if (fly < 0) star.shine(0.45 + 0.55 * near);
    if (hit(T.twinkle)) star.twinkle();
    // the camera: the ordinary one (boat.js) till the film begins; then low beside them, boat and star both in the picture, and nearer as she gets nearer
    if (t >= T.bars) {
      ferry.toy.wall = ease((t - T.bars) / 2.2);
      const u = t - T.blow,
        // (the blow itself shakes the picture once more, and then it is still)
        sh = u < 0 ? 0.1 * g : 0.3 * Math.max(0, 1 - u / 0.7),
        gap = Math.hypot(star.x - x, star.z - z),
        close = {
          look: [x + (star.x - x) * 0.5 + Math.sin(t * 23) * sh, z + (star.z - z) * 0.5 + Math.sin(t * 19 + 1) * sh],
          shot: {
            span: 5.2 + 1.2 * gap,
            tall: 5 + 1.15 * gap,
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
        // (and with the blow it shoots back, to where the whole island is in the picture. There it stays)
        q = Math.max(0, Math.min(1, u / erupt.T.wide)),
        w = 1 - (1 - q) ** 3;
      if (w > 0) {
        const { look, shot } = erupt.WIDE,
          mix = (p, q) => p + (q - p) * w;
        close.look = close.look.map((v, i) => mix(v, look[i]));
        for (const n of Object.keys(shot)) close.shot[n] = mix(close.shot[n] ?? 0, shot[n]);
      }
      ferry.cine({ ...close, rate: u >= 0 ? 16 : t < T.bars + 2 ? 1.3 : 5 });
    }
    if (t >= T.blow) {
      const u = t - T.blow,
        q = erupt.step(u, dt, a);
      if (hit(T.blow)) {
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
          const out = ease((t - T.reach) / 1.1),
            far_ = ease((t - T.blow + 1.6) / 1.5);
          mate.view = look ? 'front' : 'side';
          mate.face = t > T.turn && t < T.back ? -fwd : fwd;
          mate.lean = Math.sin(t * 15 + 1) * 0.04 * g;
          if (t > T.reach) {
            // (one hand as far out as it goes, the other behind her to keep her balance)
            mate.poseName = far_ > 0.1 ? 'wenk0' : 'hold';
            // (first to the very front of the boat, then out over it)
            mate.x += fx * (0.36 * out + 0.16 * far_);
            mate.z += fz * (0.36 * out + 0.16 * far_);
            mate.lift += 0.1 * Math.sin(out * Math.PI);
            mate.lean -= fwd * (0.1 * out + 0.24 * far_);
          }
          if (kn > 0) {
            girl.poseName = 'hold';
            girl.face = -fwd;
          }
          if (uni.away) return erupt.seated();
          uni.x += fx * 0.15 * kn;
          uni.z += fz * 0.15 * kn;
          uni.view = look ? 'front' : 'side';
          uni.lean = Math.sin(t * 17) * 0.05 * g;
          if (hit(T.twinkle + 0.6) || hit(T.back + 0.6)) sfx.neigh();
          if (hit(T.look + 0.3) || hit(T.hold + 0.3)) sfx.peep();
          erupt.seated();
          return;
        }
        if (kn > 0) {
          // (close to her baby, a little behind it as the camera sees them)
          girl.x += (fx * 0.2 - Math.sin(yaw) * 0.2) * kn;
          girl.z += (fz * 0.2 - Math.cos(yaw) * 0.2) * kn;
          girl.poseName = 'hold';
        }
        if (uni.away) return erupt.seated();
        // her baby: a hop over her head to the bow, and there she stays, looking out
        const h = Math.max(0, Math.min(1, (t - T.hop) / (T.landed - T.hop))),
          u = SEATS.uni + (0.77 - SEATS.uni) * ease(h);
        uni.x = x + fx * u;
        uni.z = z + fz * u;
        uni.lift += Math.sin(h * Math.PI) * 1.35;
        uni.inBoat = !h || h === 1;
        uni.view = look ? 'front' : 'side';
        // (and in the end it is the one that stretches out to the star)
        uni.lean = h < 1 ? 0 : Math.sin(t * 17) * 0.05 * g - fwd * 0.16 * ease((t - T.blow + 1.6) / 1.5);
        if (hit(T.hop)) sfx.hop();
        if (hit(T.landed)) sfx.thud();
        if (hit(T.twinkle + 0.6) || hit(T.back + 0.6)) sfx.neigh();
        if (hit(T.look + 0.3) || hit(T.hold + 0.3)) sfx.peep();
        erupt.seated();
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
  const NEAR = 23;
  const begin = () => {
    a0 = { x: ferry.boat.x, z: ferry.boat.z, a: ferry.boat.a };
    const dx = over.x - a0.x,
      dz = over.z - a0.z;
    ang = Math.atan2(-dz, dx);
    // (not wholly square to the way: the camera comes from the south-west, where it looked along the last rings)
    yaw = Math.max(-0.5, Math.min(0.5, Math.atan(Math.tan(ang)))) * 0.4 + 0.06;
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
        y = q0[1] + 28 * k ** 0.85,
        z = q0[2] - 2 * k;
      star.take({ x, y, z, spin: fly * 7 });
      if (Math.floor(fly * 14) !== Math.floor((fly - dt) * 14))
        S.confetti(x, y + 0.5, z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 3, S.starGeo, 0.7);
    },
    /** straight to the last seconds, her hand going out to the star, just before the blow (?set=strand&bay=eruption, and for tests) */
    now() {
      begin();
      yaw = 0.12;
      t = T.blow - 2.6;
      ferry.toy.cinema = true;
    },
    /** (for a test: on to this second of the film) */
    seek(to) {
      if (t >= 0) t = to;
    },
    state: () => ({ t: +t.toFixed(1), runs, fly: fly >= 0 })
  };
}
