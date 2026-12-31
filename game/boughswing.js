// The swing under the beech's long bough (crossing.js). It swings to us and away from us, a little aslant so that one can see
// it go. As on the lion's tail at the fair every push counts, whenever it comes: a tap anywhere, a key or the stick, and she
// goes a bit higher, up to a safe height; the swing itself does the timing. Left alone it calms down. Once it is low a tap on
// the lawn away from her, or simply waiting, and she hops off onto the grass in front.
import { THREE, paper } from './kit.js';
import { SWING_ROPE } from './kids.js';

const PY = 2.0,
  L = 1.5,
  // (a bit slower than real, as the village's swing)
  K = (9.8 / L) * 0.8,
  DAMP = 0.26,
  // which way it goes: to us and a little to the left
  ASLANT = -0.32,
  MAX = 0.86,
  // how much higher every push takes her, and how fast she gets there (a push is felt at once, and never jerks)
  PUSH = 0.17,
  DRIVE = 2.6,
  // so low she can get off
  LOW = 0.34,
  // the knots on the bough are as far apart as her two fists
  HALF = SWING_ROPE / 200,
  // (she sits just before the ropes, her fists round them)
  FRONT = 0.2,
  // (away from us she tips forwards less than the ropes: her card would be seen on its edge, and in the dark)
  UPRIGHT = 0.28;

/** `o.busy()`: hide and seek is going on: she only walks there */
export function boughSwing(S, x, y, z, o) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    frame = new THREE.Group(),
    seat = new THREE.Group(),
    axis = new THREE.Vector3(Math.cos(ASLANT), 0, -Math.sin(ASLANT)),
    down = new THREE.Vector3(0, -1, 0),
    turn = new THREE.Quaternion(),
    lean = new THREE.Quaternion(),
    v = new THREE.Vector3();
  frame.position.set(x, y, z);
  S.root.add(frame);
  seat.userData.live = true;
  frame.add(seat);
  const box = (into, w, h, d, py, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.y = py;
    m.castShadow = m.receiveShadow = true;
    into.add(m);
  };
  const ropes = [-HALF, HALF].map(dx => {
    const rope = new THREE.Group();
    rope.position.set(dx, PY, 0);
    rope.userData.live = true;
    frame.add(rope);
    box(rope, 0.034, L, 0.034, -L / 2, '#e5c486');
    for (const h of [0, -L + 0.07]) box(rope, 0.075, 0.09, 0.07, h, '#c89655');
    return { rope, dx };
  });
  box(seat, 0.7, 0.06, 0.24, 0, '#b67743');
  box(seat, 0.7, 0.025, 0.24, 0.045, '#e7b770');
  // (the place where it hangs, ropes and all: a finger finds it there also while the empty seat still swings)
  const place = new THREE.Mesh(new THREE.BoxGeometry(0.9, PY - 0.3, 0.4), new THREE.MeshBasicMaterial({ visible: false }));
  place.position.y = 0.2 + (PY - 0.3) / 2;
  frame.add(place);
  frame.userData.walkIn = true;
  // (nobody walks through the board as it hangs there; the rest of the frame is only for a finger)
  S.solid({ x, z, r: 0.28 });

  let th = 0,
    om = 0,
    mode = null,
    t = 0,
    // how high the pushes want her
    want = 0,
    pushing = false,
    pushes = 0,
    idle = 0,
    off = false,
    held = true,
    entry = null,
    fly = null,
    puff = 0;
  // (how far out she comes with the speed she has now)
  const high = () => 2 * Math.asin(Math.min(1, Math.hypot(Math.sin(th / 2), om / (2 * Math.sqrt(K)))));
  /** the seat's middle at angle `a`, from the frame's foot */
  const seatAt = a => v.set(L * Math.sin(a) * Math.sin(ASLANT), PY - L * Math.cos(a), L * Math.sin(a) * Math.cos(ASLANT));
  /** she sits on it: where, and how her card leans */
  const sit = () => {
    const q = seatAt(th).clone(),
      near = new THREE.Vector3();
    if (th < 0) {
      // (away from us: hardly forwards, but as far to the side as the ropes slant in the picture, so that they run through
      // her fists and never across her face; and a bit nearer to the camera, before the ropes that come over her there)
      const e = S.camera.matrixWorld.elements,
        right = new THREE.Vector3(e[0], e[1], e[2]),
        above = new THREE.Vector3(e[4], e[5], e[6]),
        rope = new THREE.Vector3(-q.x, PY - q.y, -q.z),
        slant = rope.dot(right) / rope.dot(above),
        tip = -th * Math.cos(ASLANT) * UPRIGHT,
        tall = new THREE.Vector3(0, Math.cos(tip), Math.sin(tip)),
        side = Math.atan((tall.dot(right) - slant * tall.dot(above)) / (right.x - slant * above.x));
      lean.setFromEuler(new THREE.Euler(tip, 0, side));
      near.set(e[12] - wx - q.x, e[13] - y - q.y, e[14] - wz - q.z).setLength(-Math.sin(th) * 0.6);
    } else lean.setFromAxisAngle(axis, -th);
    const n = new THREE.Vector3(0, 0, FRONT).applyQuaternion(lean).add(near);
    return [wx + q.x + n.x, q.y + n.y + FRONT * 0.46, wz + q.z + n.z];
  };
  const free = () => {
    girl.swung = null;
    girl.yaw = null;
  };
  const push = () => {
    if (mode !== 'swing' || off) return;
    want = Math.min(MAX, (pushing ? want : high()) + PUSH);
    pushing = true;
    pushes++;
    idle = 0;
    sfx.whoosh();
  };
  const toy = {
    look: [wx, wz + 0.4],
    /** every tap is hers: a push */
    touch() {
      if (mode === 'swing') push();
      return true;
    },
    /** the way down: it slows, and she is off as it comes forward */
    get off() {
      return mode === 'swing' ? () => (off = true) : null;
    },
    tip: {},
    step(dt, inp) {
      t += dt;
      if (mode === 'board') {
        // a hop up onto the seat, which comes to rest for her
        const k = Math.min(1, t / 0.34),
          u = k * k * (3 - 2 * k);
        th = entry.th * (1 - u);
        const [sx, sy, sz] = sit();
        girl.x = entry.x + (sx - entry.x) * u;
        girl.z = entry.z + (sz - entry.z) * u;
        girl.lift = sy * k + Math.sin(k * Math.PI) * 0.35;
        girl.poseName = k > 0.6 ? 'schom' : null;
        girl.face = 1;
        girl.view = 'front';
        if (k < 1) return;
        mode = 'swing';
        t = idle = pushes = 0;
        off = false;
        held = true;
        // (she sets off by herself, gently)
        om = 0.5;
        want = 0.42;
        pushing = true;
        sfx.hop();
        return;
      }
      if (mode === 'swing') {
        const pushed = !!(inp.x || inp.y || inp.act);
        if (pushed && !held) {
          if (inp.y > 0 && !inp.x) off = true;
          else push();
        }
        held = pushed;
        idle += dt;
        const now = high();
        if (idle > 5 && now < 0.16) off = true;
        // along with the way she goes, wherever in the swing the push came, until she is as high as it takes her
        const way = Math.abs(om) > 0.05 ? Math.sign(om) : -Math.sign(th) || 1;
        let acc = -K * Math.sin(th) - (off && now > LOW ? 1.6 : DAMP) * om;
        // (nearly there: from then on she only swings out)
        if (off || now > want - 0.03) pushing = false;
        if (pushing) acc += way * DRIVE * Math.min(1, (want - now) * 8);
        om += acc * dt;
        th += om * dt;
        [girl.x, girl.lift, girl.z] = sit();
        girl.swung = lean;
        girl.yaw = 0;
        girl.poseName = 'schom';
        girl.face = 1;
        girl.view = 'front';
        // the air at the bottom of a good swing
        if (Math.abs(om) > 1.3 && Math.abs(th) < 0.12 && t - puff > 0.35) {
          puff = t;
          sfx.swish(Math.abs(om));
        }
        // off as it comes forward through the middle, so that the seat is behind her
        if (off && now < LOW + 0.02 && (th > 0 || now < 0.1) && om >= -0.02) letGo();
        return;
      }
      if (mode === 'fly') {
        const k = Math.min(1, t / fly.T);
        girl.x = fly.x + (fly.tx - fly.x) * k;
        girl.z = fly.z + (fly.tz - fly.z) * k;
        girl.lift = Math.max(0, fly.y + fly.up * t - 4.9 * t * t);
        girl.poseName = 'up';
        lean.setFromAxisAngle(axis, -fly.th * (1 - k) ** 2);
        girl.swung = lean;
        if (k < 1) return;
        free();
        girl.lift = 0;
        girl.poseName = null;
        girl.hopV = 1.2;
        sfx.thud();
        mode = null;
        S.stopPlay();
      }
    }
  };
  /** down onto the lawn in front, under the leaves, clear of the seat */
  function letGo() {
    const up = 1.5,
      at = [
        [-0.3, 1.45],
        [0.2, 1.45],
        [-0.6, 1.3],
        [0, 1.1]
      ].find(([dx, dz]) => S.free(wx + dx, wz + dz, y)) || [0, 0.8];
    fly = {
      x: girl.x,
      y: girl.lift,
      z: girl.z,
      tx: wx + at[0],
      tz: wz + at[1],
      up,
      T: (up + Math.sqrt(up * up + 19.6 * girl.lift)) / 9.8,
      th
    };
    // (the seat goes back as she leaves it)
    om = -0.35;
    mode = 'fly';
    t = 0;
    sfx.boing();
  }
  /** the unicorn goes and stands beside the swing, out of its way and of where she lands, and looks on */
  function watch(dt) {
    const { uni } = S;
    if (!uni || uni.away || uni.busy || S.riding?.()) return;
    uni.stay = 2;
    const dx = wx + 2.5 - uni.x,
      dz = wz + 1.35 - uni.z,
      d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const s = Math.min(d, 2.4 * dt);
      uni.x += (dx / d) * s;
      uni.z += (dz / d) * s;
      uni.y = S.heightAt(uni.x, uni.z) ?? uni.y;
      uni.walking = true;
      if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
    } else uni.face = -1;
  }
  S.tap(
    frame,
    () => {
      if (S.playing()) return;
      S.walkThen(
        wx,
        wz + 0.75,
        () => {
          if (S.playing() || o.busy()) return;
          entry = { th, x: girl.x, z: girl.z };
          om = 0;
          mode = 'board';
          t = 0;
          S.play(toy);
        },
        1.1
      );
    },
    'bosschommel'
  );
  return {
    toy,
    /** every frame: the empty seat swings out by itself */
    step({ dt }) {
      // (taken off it from outside, a jump in the story book)
      if (mode && S.playing() !== toy) {
        mode = null;
        free();
      }
      if (mode) watch(dt);
      if (mode !== 'swing' && mode !== 'board') {
        om += (-K * Math.sin(th) - 0.9 * om) * dt;
        th += om * dt;
      }
      turn.setFromAxisAngle(axis, -th);
      seat.position.copy(seatAt(th));
      seat.quaternion.copy(turn);
      for (const { rope, dx } of ropes) {
        // (from its knot to its end of the board)
        v.set(dx, 0, 0).applyQuaternion(turn).add(seat.position);
        v.x -= dx;
        v.y -= PY;
        rope.scale.y = v.length() / L;
        rope.quaternion.setFromUnitVectors(down, v.normalize());
      }
    },
    state: () => ({ mode, th, om, high: high(), want, pushes })
  };
}
