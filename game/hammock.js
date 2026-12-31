// A hammock strung between two of the village orchard's trees (Oscar, 2026-12-21, with shaking the fruit trees: the
// orchard "needs some sort of open ended thing"; the hammock is from Claude's list).
//   a tap        she walks up, hops in and lies down in it on her back, her nose to the sky; it rocks a little by itself
//   a push       towards us or away, in time with the rocking, swings it higher (as the playground's swing)
//   a wild wiggle  to and fro quickly, whichever way: every turn of it gives a jerk
//   too high     the hammock turns over and drops her on her tummy; she rolls out over the grass, lies there a moment, sits up
//                and stands up again
//   a tap        on her, or the jump key: she climbs out in front
// The cloth is strips of striped card along a sag, hung from a line between the two trunks; the whole cloth turns about
// that line as it rocks. Nothing of her goes through it: her card is bent along the sag, rests on the cloth with whatever sticks
// out furthest at her back, and turns about the line together with the cloth.
import { THREE, paper } from './kit.js';
import { kidPoints } from './kids.js';

/** a and b: the two trees (the set's measure), y the ground */
export function hammock(S, a, b, y) {
  const { girl, sfx } = S,
    TIE = 0.62, // (how high the ropes are tied round the trunks)
    SAG = 0.34, // (how far the middle of the cloth hangs below the line)
    K = 9.8 / 0.5,
    DAMP = 0.35,
    PUSH = 3.2,
    TIP = 1.05,
    OVER = 2, // (how far it turns over as it drops her)
    OUT = 1.05; // (how far from the line she ends up lying)
  const mix = (p, q, k) => p + (q - p) * k,
    soft = k => k * k * (3 - 2 * k),
    span = (v, p, q) => Math.max(0, Math.min(1, (v - p) / (q - p)));
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    ux = dx / L,
    uz = dz / L,
    // (the way it rocks: across the line; px, pz points to the camera's side, south)
    sgn = ux !== 0 ? Math.sign(ux) : -Math.sign(uz),
    px = -uz * sgn,
    pz = ux * sgn,
    mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    [wx, wz] = S.at(mid);
  const g = new THREE.Group();
  g.position.set(mid[0], y + TIE, mid[1]);
  g.rotation.y = Math.atan2(ux, uz); // (its own z along the line from a to b)
  S.root.add(g);
  const pivot = new THREE.Group();
  pivot.userData.live = true;
  g.add(pivot);
  const Lc = L - 0.75, // (the cloth; the ropes take the rest, to each trunk)
    sag = s => SAG * (1 - ((2 * s) / Lc) ** 2);
  const N = 9;
  for (let i = 0; i < N; i++) {
    const s0 = -Lc / 2 + (Lc * i) / N,
      s1 = s0 + Lc / N,
      y0 = -sag(s0),
      y1 = -sag(s1),
      m = new THREE.Mesh(
        new THREE.BoxGeometry(0.56 - Math.abs(i - (N - 1) / 2) * 0.02, 0.025, Math.hypot(s1 - s0, y1 - y0) + 0.01),
        paper(i % 2 ? '#f6efe2' : '#9ed9cf')
      );
    m.position.set(0, (y0 + y1) / 2, (s0 + s1) / 2);
    m.rotation.x = -Math.atan2(y1 - y0, s1 - s0);
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
  }
  // the ropes: from the corners of each end of the cloth to its trunk
  for (const s of [-1, 1]) {
    const z0 = s * (Lc / 2),
      z1 = s * (L / 2 - 0.07);
    for (const ox of [-0.22, 0.22]) {
      const l = Math.hypot(z1 - z0, ox),
        r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, l, 4), paper('#efe8dc'));
      r.position.set(ox / 2, 0, (z0 + z1) / 2);
      r.rotation.x = Math.PI / 2;
      r.rotation.z = Math.atan2(ox, z1 - z0);
      pivot.add(r);
    }
  }
  // nobody walks through it: three little solids along the cloth
  for (const s of [-0.5, 0, 0.5]) S.solid({ x: mid[0] + ux * s * Lc * 0.6, z: mid[1] + uz * s * Lc * 0.6, r: 0.26 });
  let th = 0,
    om = 0,
    mode = null,
    t = 0,
    fall = null,
    tips = 0,
    rides = 0;
  // (the cloth's turn about the line for a swing th: its middle then goes the way the seat does, along p. The group's own
  // x is (uz, -ux) in the world, which is -sgn times p; turned the other way the cloth swung against her. Oscar,
  // 2026-12-22: "the rocking motion ... of the girls is opposite of the hammock itself")
  const turn = a => -sgn * a;
  /* ---------------- her card, lying down: it turns about her middle, bent along the cloth ---------------- */
  let card = null; // { geo, rest, sag, thick }
  /** how far her drawing sticks out at her back and at her front, in rows from her crown to her feet */
  const outline = () => {
    const n = 64,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const q = c.getContext('2d', { willReadFrequently: true });
    q.drawImage(girl.mat.map.image, 0, 0, n, n);
    const d = q.getImageData(0, 0, n, n).data,
      back = [],
      front = [];
    for (let j = 0; j < n; j++) {
      let lo = null,
        hi = null;
      for (let i = 0; i < n; i++)
        if (d[(j * n + i) * 4 + 3] > 60) {
          lo ??= i;
          hi = i;
        }
      back.push(lo === null ? null : (lo / n - 0.5) * girl.W);
      front.push(lo === null ? null : ((hi + 1) / n - 0.5) * girl.W);
    }
    return { n, back, front };
  };
  const lieCard = () => {
    girl.view = 'side';
    girl.face = 1;
    girl.walking = false;
    girl.poseName = 'lig';
    girl.setFrame(0, 'side');
    girl.mesh.scale.x = 1;
    const ROWS = 24,
      { n, back, front } = outline(),
      geo = new THREE.PlaneGeometry(girl.W, girl.H, 1, ROWS),
      low = [],
      rest = [],
      sagAt = [];
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
    // (the furthest out near each row, then evened out, so that her card bends in one easy line)
    const near = r => {
      const v = back.filter((x, j) => x !== null && Math.abs(j / n - r / ROWS) < 0.1);
      return v.length ? Math.min(...v) : null;
    };
    for (let r = 0; r <= ROWS; r++) low.push(near(r));
    const some = low.filter(v => v !== null);
    for (let r = 0; r <= ROWS; r++) low[r] ??= r < ROWS / 2 ? some[0] : some[some.length - 1];
    let thick = 0;
    for (let r = 0; r <= ROWS; r++) {
      let m = 0,
        k = 0;
      for (let j = -2; j <= 2; j++)
        if (low[r + j] !== undefined) {
          m += low[r + j];
          k++;
        }
      rest.push(-m / k);
      sagAt.push(SAG - Math.max(0, sag(Math.min(Lc / 2, Math.abs((r / ROWS - 0.5) * girl.H)))));
      const f = front[Math.min(n - 1, Math.round((r / ROWS) * n))];
      if (f !== null) thick = Math.max(thick, f + rest[r]);
    }
    girl.mesh.geometry.dispose();
    girl.mesh.geometry = geo;
    girl.yaw = 0; // (along the cloth, not turned after the camera)
    card = { geo, rest, sag: sagAt, thick, W: girl.W };
  };
  /** lie: 0 her card as it is, 1 lying on her back; bend: 1 along the cloth, 0 flat */
  const shape = (lie, bend) => {
    const P = card.geo.attributes.position;
    for (let r = 0; r < card.rest.length; r++) {
      const off = card.rest[r] * lie + card.sag[r] * bend;
      P.setX(r * 2, -card.W / 2 + off);
      P.setX(r * 2 + 1, card.W / 2 + off);
    }
    P.needsUpdate = true;
  };
  /** upright again: her own flat card, standing on her feet */
  const standCard = () => {
    if (!card) return;
    if (girl.mesh.geometry === card.geo) {
      const flat = new THREE.PlaneGeometry(girl.W, girl.H);
      flat.translate(0, girl.H / 2, 0);
      girl.mesh.geometry = flat;
    }
    card.geo.dispose();
    card = null;
    girl.yaw = undefined;
    girl.g.rotation.x = 0;
  };
  /** her middle, how far she lies down (0 to 1), and her turn about her own length */
  const put = (x, z, up, down, roll) => {
    girl.x = x;
    girl.z = z;
    girl.lift = up;
    girl.lean = (down * Math.PI) / 2;
    girl.g.rotation.x = roll;
  };
  const LIFT = 0.03; // (clear of the cloth)
  /** lying in the cloth as it hangs now: turned about the line with it */
  const inCloth = () => {
    const d = SAG - LIFT;
    put(wx + px * Math.sin(th) * d, wz + pz * Math.sin(th) * d, TIE - Math.cos(th) * d, 1, -th * sgn);
  };
  const go = m => {
    mode = m;
    t = 0;
  };
  let from = [0, 0], // (where she hopped from, or climbs out to)
    lastX = 0,
    lastY = 0,
    turned = 9,
    tapped = 0;
  const climbOut = () => {
    from = [px * 0.75, pz * 0.75];
    go('climb');
  };
  const toy = {
    look: [wx + px * 0.4, wz + pz * 0.4],
    get off() {
      return mode === 'rock' ? climbOut : null;
    },
    tip: {},
    step(dt, inp) {
      t += dt;
      pivot.rotation.z = turn(th);
      if (mode === 'in' || mode === 'climb') {
        // a hop, lying down in the air above the cloth, and down onto it; climbing out is the same the other way round
        const T = 0.6,
          k = mode === 'in' ? Math.min(1, t / T) : 1 - Math.min(1, t / T),
          off = 1 - soft(k),
          down = soft(span(k, 0.05, 0.6));
        th *= Math.exp(-8 * dt);
        shape(down, down);
        put(
          wx + from[0] * off,
          wz + from[1] * off,
          mix(girl.H / 2, TIE - SAG + LIFT, soft(k)) + Math.sin(k * Math.PI) * 0.62,
          down,
          0
        );
        if (t < T) return;
        if (mode === 'in') {
          th = 0;
          om = 0.8;
          lastX = lastY = 0;
          turned = 9;
          sfx.cloth();
          go('rock');
        } else {
          standCard();
          girl.poseName = null;
          girl.lift = 0;
          girl.hopV = 1;
          sfx.thud();
          mode = null;
          S.stopPlay();
        }
        return;
      }
      if (mode === 'rock') {
        // a push (on the screen) the way it swings, strongest at the bottom
        const push = inp.x * px + (inp.y || 0) * pz, // (on the screen: right is +x, down is towards the camera, +z)
          way = Math.abs(om) > 0.05 ? Math.sign(om) : 1,
          // (a tap anywhere: a push the way it swings; a finger kept down a gentle one)
          byHand = inp.held !== null && inp.held !== undefined,
          // (tapping rocks her high but never tips her out: over she only goes by wiggling, a finger or the keys to and fro)
          high = 0.5 * om * om + K * 0.25 * (1 - Math.cos(th)) > K * 0.25 * (1 - Math.cos(TIP * 0.8)),
          wiggles = !byHand || inp.held > 0.3,
          drive = (tapped > 0 ? (high ? 0 : way * 1.2) : byHand ? (inp.held > 0.4 ? way * 0.5 : 0) : push) * PUSH * Math.cos(th) ** 2;
        if (inp.tap) tapped = 0.4;
        tapped = Math.max(0, tapped - dt);
        om += (-K * Math.sin(th) * 0.25 - DAMP * om + drive) * dt;
        // (wiggled: each quick turn back, left and right or up and down, is a jerk the way it was going)
        turned += dt;
        const back = wiggles && ((inp.x && inp.x === -lastX) || (inp.y && inp.y === -lastY));
        if (wiggles && inp.x) lastX = inp.x;
        if (wiggles && inp.y) lastY = inp.y;
        if (back) {
          if (turned < 0.7) {
            om += (Math.sign(om) || 1) * 0.6;
            sfx.rustle();
          }
          turned = 0;
        }
        th += om * dt;
        pivot.rotation.z = turn(th);
        inCloth();
        if (Math.abs(th) > TIP) {
          tips++;
          sfx.boing();
          const s = Math.sign(th),
            lies = far =>
              [-0.55, 0, 0.55].every(q => {
                const x = wx + ux * q + px * s * far,
                  z = wz + uz * q + pz * s * far;
                return S.heightAt(x, z) !== null && S.free(x, z, y);
              });
          fall = { s, from: th, out: lies(OUT) ? OUT : 0.8 };
          go('over');
        } else if (inp.act) climbOut();
        return;
      }
      if (mode === 'over') {
        // the cloth turns over, she still in it
        const k = Math.min(1, t / 0.24);
        th = mix(fall.from, OVER * fall.s, k);
        pivot.rotation.z = turn(th);
        inCloth();
        if (k >= 1) {
          fall.p = Math.sin(th) * (SAG - LIFT);
          fall.y = girl.lift;
          go('drop');
        }
        return;
      }
      const s = fall.s,
        at = (p, up, roll) => put(wx + px * p, wz + pz * p, up, 1, roll * s * sgn);
      if (mode === 'drop') {
        // straight down out of it, onto her tummy
        const k = Math.min(1, t / 0.3);
        shape(1, 1 - k);
        at(fall.p, mix(fall.y, card.thick + 0.02, k * k), mix(-OVER, -Math.PI, k));
        if (k >= 1) {
          sfx.thud();
          S.confetti(girl.x, y + 0.15, girl.z, ['#7fa676', '#93b071', '#f6efe2'], 14, undefined, 1.8);
          go('roll');
        }
        return;
      }
      // (she is out from under it: the empty cloth swings back and settles)
      if (mode !== 'roll' || t > 0.45) th *= Math.exp(-3 * dt);
      pivot.rotation.z = turn(th);
      if (mode === 'roll') {
        // over the grass, once round her length, onto her back
        const k = span(t, 0.18, 0.75),
          a = mix(-Math.PI, 0, soft(k));
        shape(1, 0);
        at(mix(fall.p, fall.out * s, soft(k)), 0.02 + Math.max(0, -Math.cos(a)) * card.thick, a);
        if (k >= 1) {
          sfx.rustle();
          go('lie');
        }
      } else if (mode === 'lie') {
        if (t > 0.8) {
          fall.x = girl.x;
          go('up');
        }
      } else if (mode === 'up') {
        // up on her seat ...
        const HIP = 0.3,
          k = Math.min(1, t / 0.3),
          down = mix(1, 0.2, soft(k)),
          a = (down * Math.PI) / 2;
        shape(1 - k, 0);
        put(fall.x + HIP * (1 - Math.sin(a)), girl.z, 0.02 + HIP * Math.cos(a) + 0.1 * k, down, 0);
        if (k >= 1) {
          standCard();
          girl.x = fall.x + HIP;
          girl.lift = 0;
          girl.lean = 0;
          girl.poseName = 'sit';
          girl.sitY = (1 - (kidPoints(girl.kid, 'side', 'sit').seat[1] + 4) / girl.h) * girl.H;
          girl.pose.position.y = -girl.sitY;
          girl.setFrame(0, 'side');
          go('sit');
        }
      } else if (mode === 'sit' && t > 0.55) {
        // ... and on her feet
        girl.poseName = null;
        girl.hopV = 1.8;
        sfx.giggle();
        mode = null;
        S.stopPlay();
      }
    }
  };
  const climbIn = () => {
    if (S.playing()) return;
    S.walkThen(
      wx + px * 0.75,
      wz + pz * 0.75,
      () => {
        if (S.playing()) return;
        rides++;
        go('in');
        S.play(toy);
        from = [girl.x - wx, girl.z - wz];
        lieCard();
        shape(0, 0);
        put(girl.x, girl.z, girl.H / 2, 0, 0);
      },
      1.0
    );
  };
  S.tap(g, climbIn);
  return {
    toy,
    climbIn,
    state: () => ({ mode, th, om, tips, rides, p: [px, pz] }),
    step({ dt }) {
      // (taken out of it by something else: her own card back)
      if (mode !== null && S.playing() !== toy) {
        standCard();
        mode = null;
      }
      // (empty, it settles; a breath of wind keeps it from hanging dead still)
      if (mode !== null) return;
      om += (-K * Math.sin(th) * 0.25 - DAMP * om) * dt;
      th += om * dt;
      pivot.rotation.z = turn(th);
    }
  };
}
