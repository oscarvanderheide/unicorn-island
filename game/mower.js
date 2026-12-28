// The push mower from the garden shed: a hand mower without a motor. She takes it by its bar and pushes it before her; the high grass
// is cut short where it rolls (tallgrass.js `mow`), the cuttings fly up, and after a while the grass has grown again.
//   mower(S, o)   o (all in the set's own measure): { shed (village.js), door: [x, z] where she stands to take it, look: [x, z] where she
//                 stands to look in, inside: [x, y, z] where it stands in there, grass: what it cuts, y: the lawn's height }
// Out of the shed with a tap, down where she stands with a tap on her, taken again with a tap on it, back in with a tap on the shed. It
// goes with her all over this island, over the bank's edge too. Where she climbs on something, swims or goes in at a door it waits for her,
// always on open ground with room round it.
// It is folded card in three dimensions, as she turns it to every side: it swings round with her, always before her on our side.
import { THREE, paper, card, whiteEdge, rng, facet } from './kit.js';
import { KID } from './kids.js';

const BITS = ['#8fb35c', '#729a46', '#b9d480', '#8fb554'],
  // the wheels' radius, and how long the handle is from the axle to the bar
  WHEEL = 0.15,
  HANDLE = 0.6,
  // how far to each side it cuts: just its own width, so that a lawn takes many strips and what still stands shows
  CUT = 0.27;

/** The mower, its axle over [0, 0] on the ground and its front to +z. `roll`: all that turns with the wheels; `reel`: the blades; `handle`:
 *  turned up and down about the axle; `fists`: her two hands round the bar */
function build() {
  const g = new THREE.Group(),
    roll = new THREE.Group(),
    reel = new THREE.Group(),
    handle = new THREE.Group(),
    // (each piece keeps some of its own colour on the side away from the sun, or the wheels go brown there)
    dye = c => paper(c, { extra: { emissive: c, emissiveIntensity: 0.22 } }),
    STEEL = dye('#dde3df'),
    TEAL = dye('#6fa3a8'),
    WOOD = dye('#c79a66'),
    DARK = dye('#5e6b6e'),
    round = (rad, n) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.283) * rad, Math.sin((i / n) * 6.283) * rad]),
    add = (to, m) => {
      m.castShadow = m.receiveShadow = true;
      to.add(m);
      return m;
    },
    /** a flat strip of card from a to b */
    strip = (to, a, b, wide, thick, mat) => {
      const from = new THREE.Vector3(...a),
        way = new THREE.Vector3(...b).sub(from),
        m = add(to, new THREE.Mesh(new THREE.BoxGeometry(wide, way.length(), thick), mat));
      m.position.copy(from).addScaledVector(way, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
      return m;
    };
  for (const side of [-1, 1]) {
    const wheel = new THREE.Group();
    // (each sheet a little thicker than the one it is glued on, so that it shows on both sides)
    wheel.add(card(round(WHEEL, 20), 0.034, dye('#d9705a'), whiteEdge));
    wheel.add(card(round(WHEEL * 0.68, 16), 0.044, dye('#f2dfc0')));
    for (let i = 0; i < 2; i++) {
      const cross = card(
        [
          [-0.012, -WHEEL * 0.68],
          [0.012, -WHEEL * 0.68],
          [0.012, WHEEL * 0.68],
          [-0.012, WHEEL * 0.68]
        ],
        0.054 + i * 0.004,
        TEAL
      );
      cross.rotation.z = (i * Math.PI) / 2;
      wheel.add(cross);
    }
    wheel.add(card(round(0.032, 8), 0.074, dye('#f2c65c')));
    wheel.rotation.y = Math.PI / 2;
    wheel.position.x = side * 0.2;
    roll.add(wheel);
  }
  // the reel: five slanting blades round the axle
  for (let i = 0; i < 5; i++) {
    const at = new THREE.Group(),
      blade = add(at, new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.01), STEEL));
    blade.position.y = 0.078;
    blade.rotation.y = 0.32;
    at.rotation.x = (i / 5) * 6.283;
    reel.add(at);
  }
  strip(reel, [-0.17, 0, 0], [0.17, 0, 0], 0.03, 0.03, DARK);
  roll.position.y = reel.position.y = handle.position.y = WHEEL;
  // the wooden roller behind it, on two arms
  const roller = add(g, new THREE.Mesh(facet(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 8)), WOOD));
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, 0.038, -0.17);
  for (const side of [-1, 1]) strip(g, [side * 0.165, WHEEL, 0], [side * 0.165, 0.04, -0.17], 0.014, 0.03, TEAL);
  // the handle: a fork from both ends of the axle, a flat wooden stem, and the bar across
  for (const side of [-1, 1]) strip(handle, [side * 0.165, 0, 0], [side * 0.012, 0.25, 0], 0.03, 0.02, TEAL);
  strip(handle, [0, 0.21, 0], [0, HANDLE, 0], 0.034, 0.026, WOOD);
  strip(handle, [-0.125, HANDLE, 0], [0.125, HANDLE, 0], 0.036, 0.036, DARK);
  // (her hands: two paper discs before the bar, turned to us)
  const fists = [-1, 1].map(() => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.043, 14), paper(KID.anna.skin));
    m.receiveShadow = true;
    g.add(m);
    return m;
  });
  g.add(roll, reel, handle);
  // (it is moved and turned every frame, and she walks close behind it)
  g.traverse(m => (m.userData.live = m.userData.walkIn = true));
  return { g, roll, reel, handle, fists };
}

export function mower(S, o) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = rng(811),
    { g: body, roll, reel, handle, fists } = build(),
    // where it is, in the world's measure
    spot = { x: 0, y: 0, z: 0 };
  S.root.add(body);
  // (a finger is wider than its bar: an unseen ball round it takes the tap)
  const touch = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  touch.userData.live = touch.userData.walkIn = true;
  S.root.add(touch);

  // the cuttings: slips of the grass's own paper
  const slip = new THREE.BufferGeometry();
  slip.setAttribute('position', new THREE.Float32BufferAttribute([-0.017, 0, 0, 0.017, 0, 0, 0.006, 0.13, 0], 3));
  slip.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  slip.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  const bits = Array.from({ length: 44 }, (_, i) => {
    const m = new THREE.Mesh(slip, paper(BITS[i % BITS.length], { side: THREE.DoubleSide }));
    m.visible = false;
    m.userData.live = m.userData.walkIn = true;
    S.root.add(m);
    return { m, up: false };
  });
  const fling = (x, y, z) => {
    const b = bits.find(q => !q.up);
    if (!b) return;
    const a = R() * 6.283;
    Object.assign(b, {
      up: true,
      t: 0,
      floor: y,
      vx: Math.cos(a) * (0.3 + R() * 0.8),
      vz: Math.sin(a) * (0.2 + R() * 0.5),
      vy: 1.5 + R() * 1.3,
      spin: (R() - 0.5) * 14
    });
    b.m.position.set(x + (R() - 0.5) * 0.4, y + 0.14, z + (R() - 0.5) * 0.2);
    b.m.scale.setScalar(0.8 + R() * 0.5);
    b.m.visible = true;
  };

  // where it is: 'shed', 'held' (she pushes it), 'down' (it waits where she left it)
  let mode = 'shed',
    at = [o.inside[0] + ox, o.inside[1], o.inside[2] + oz],
    rolled = 0,
    clack = 0,
    cut = 0,
    was = null;
  const C = {},
    way = S.glide(0.3);

  /** may it be left there: level ground all round it, so that she can always walk up to it again */
  const roomy = (x, z, y) =>
    y !== null &&
    S.clear(x, z, y) &&
    [0, 1, 2, 3, 4, 5, 6, 7].every(i => {
      const h = S.heightAt(x + Math.cos(i * 0.785) * 0.6, z + Math.sin(i * 0.785) * 0.6);
      return h !== null && Math.abs(h - y) < 0.12;
    });
  // the last such spot on the lawn that she came past with it: near an edge or on a bridge it rolls back to there
  let safe = [o.door[0] + ox, o.y, o.door[1] + oz];
  const letGo = () => {
    mode = 'down';
    girl.poseName = null;
    const y = S.heightAt(spot.x, spot.z);
    at = S.rootHere() === S.root && roomy(spot.x, spot.z, y) ? [spot.x, y, spot.z] : safe;
    way.start([spot.x, spot.y, spot.z], Math.min(1.2, 0.3 + Math.hypot(spot.x - at[0], spot.z - at[2]) * 0.2));
    was = null;
    sfx.thud();
  };
  const take = () => {
    S.faceTo(spot.x, spot.z);
    S.hands.take(C, letGo);
    way.start([spot.x, spot.y, spot.z]);
    mode = 'held';
    was = null;
    sfx.hop();
  };
  const fetch = () => {
    o.shed.peek(3);
    S.walkThen(o.door[0] + ox, o.door[1] + oz, () => mode === 'shed' && take(), 0.9);
  };
  /** a tap on the shed: its doors open and she sees what is in there; with the mower in her hands, back it goes */
  const shedTap = () => {
    if (S.playing()) return;
    const putting = mode === 'held',
      [x, z] = putting ? o.door : o.look;
    o.shed.peek(putting ? 4 : 12);
    S.walkThen(
      x + ox,
      z + oz,
      () => {
        if (!putting || mode !== 'held') return;
        S.hands.free(C);
        girl.poseName = null;
        mode = 'shed';
        at = [o.inside[0] + ox, o.inside[1], o.inside[2] + oz];
        way.start([spot.x, spot.y, spot.z]);
        sfx.thud();
        o.shed.peek(1.2);
      },
      0.9
    );
  };
  /** she walks up to it, on whichever side she can stand, and takes it */
  const again = () => {
    const got = () => mode === 'down' && take(),
      far = (x, z) => Math.hypot(girl.x - x, girl.z - z);
    if (far(at[0], at[2]) < 1.1) return got();
    const spots = [0, 1, 2, 3, 4, 5, 6, 7]
      .map(i => [at[0] + Math.cos(i * 0.785) * 0.55, at[2] + Math.sin(i * 0.785) * 0.55])
      .filter(([x, z]) => S.clear(x, z, at[1]))
      .sort((a, b) => far(...a) - far(...b));
    S.walkThen(...(spots[0] || [at[0], at[2]]), got, 1);
  };
  const tapped = () => {
    if (S.playing()) return;
    if (mode === 'held') {
      S.hands.free(C);
      letGo();
    } else if (mode === 'down') again();
    else if (o.shed.isOpen()) fetch();
    else shedTap();
  };
  S.tap(touch, tapped);
  S.tap(body, tapped);
  // (in her hands it is just where the next tap on the ground comes: that one is for walking on. She puts it down with a tap on her)
  body.traverse(m => {
    if (!m.isMesh) return;
    const cast = m.raycast;
    m.raycast = function (...a) {
      if (mode !== 'held') cast.apply(this, a);
    };
  });

  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // which way its front points, and how high its bar is over the ground
  const AWAY = { turn: -1.95, bar: 0.71 };
  let turn = AWAY.turn,
    bar = AWAY.bar;
  /** how far before its bar the axle is, with the bar that high */
  const ahead = () => Math.sqrt(Math.max(0.01, HANDLE * HANDLE - (bar - WHEEL) ** 2));
  /** it comes round to `to`, the short way; half round and it comes by on our side of her, never through her */
  const swing = (to, k) => {
    let d = wrap(to - turn);
    const behind = wrap(Math.atan2(girl.x - S.camera.position.x, girl.z - S.camera.position.z) - turn);
    if (Math.abs(d) > 2.2 && Math.sign(behind) === Math.sign(d) && Math.abs(behind) < Math.abs(d))
      d -= Math.sign(d) * 6.283;
    turn = wrap(turn + d * k);
    return Math.abs(wrap(to - turn));
  };

  return {
    shedTap,
    /** (for tests) as a tap on it */
    tap: tapped,
    state: () => ({
      mode,
      at: [+(spot.x - ox).toFixed(2), +(spot.z - oz).toFixed(2)],
      cut,
      turn: +turn.toFixed(2),
      bar: +bar.toFixed(2)
    }),
    step({ dt }) {
      if (mode === 'held' && (S.playing() || S.riding() || girl.swimming || S.rootHere() !== S.root)) {
        S.hands.free(C);
        letGo();
      }
      let to = at;
      const soft = 1 - Math.exp(-dt * 7);
      if (mode === 'held') {
        girl.poseName = 'hold';
        // the bar is in her two hands as they are drawn, just on our side of them
        const p = S.hand(),
          view = girl.drawnView || girl.view,
          near = Math.atan2(S.camera.position.x - girl.x, S.camera.position.z - girl.z),
          pull = view === 'front' ? 0.05 : 0,
          hx = p.x + Math.sin(near) * pull,
          hz = p.z + Math.cos(near) * pull,
          off = swing(Math.atan2(girl.dirX, girl.dirZ), 1 - Math.exp(-dt * 14)),
          // (while it swings round her the bar goes round her too, and comes back into her hands as it gets there)
          k = Math.min(1, Math.max(0, (off - 0.25) / 0.8)),
          reach = Math.max(0.2, Math.hypot(hx - girl.x, hz - girl.z)),
          bx = hx + (girl.x + Math.sin(turn) * reach - hx) * k,
          bz = hz + (girl.z + Math.cos(turn) * reach - hz) * k;
        let x = bx + Math.sin(turn) * ahead(),
          z = bz + Math.cos(turn) * ahead();
        const y = S.heightAt(x, z),
          // (over the bank's edge it stays as high as she is, and hops down and up with her)
          floor = y !== null && Math.abs(y - girl.y) < 0.12 ? y : girl.y,
          lift = Math.max(0, girl.hop || 0);
        bar = Math.min(WHEEL + HANDLE - 0.02, Math.max(WHEEL + 0.05, p.y - floor - lift));
        x = bx + Math.sin(turn) * ahead();
        z = bz + Math.cos(turn) * ahead();
        to = [x, floor + lift, z];
        if (girl.y > o.y - 0.06 && roomy(girl.x, girl.z, S.heightAt(girl.x, girl.z))) safe = [girl.x, girl.y, girl.z];
      } else if (mode === 'down')
        // (let go, the handle sinks a little)
        bar += (0.36 - bar) * soft;
      else {
        // in the shed: its wheels by the door, its handle up against the wall on the right, clear of the rake and the spade
        swing(AWAY.turn, soft);
        bar += (AWAY.bar - bar) * soft;
      }
      const [x, y, z] = way.at(to, dt);
      spot.x = x;
      spot.z = z;
      spot.y = y;
      body.position.set(x - ox, y, z - oz);
      body.rotation.y = turn;
      handle.rotation.x = -Math.asin(Math.min(1, ahead() / HANDLE));
      {
        const near = Math.atan2(S.camera.position.x - x, S.camera.position.z - z) - turn;
        fists.forEach((m, i) => {
          m.visible = mode === 'held';
          m.material = paper(KID[girl.kid].skin);
          m.position.set((i ? 0.055 : -0.055) + Math.sin(near) * 0.03, bar, -ahead() + Math.cos(near) * 0.03);
          m.rotation.y = near;
        });
      }
      touch.visible = mode !== 'held';
      touch.position.set(x - ox, y + 0.3, z - oz);

      // it rolls: the reel turns with the wheels, and what stands under it is cut
      if (mode === 'held') {
        const l = was ? Math.hypot(x - was[0], z - was[1]) : 0;
        // (turning round is no rolling: it swings to her other side)
        if (l > 0.002 && l < 0.4 && girl.walking) {
          rolled += l;
          roll.rotation.x = (rolled / WHEEL) % 6.283;
          reel.rotation.x = ((rolled * 2.6) / WHEEL) % 6.283;
          // (all the way from where it was: in one long step it would leave tufts standing)
          let fresh = 0;
          for (let i = Math.ceil(l / 0.08), n = i; i > 0; i--)
            fresh += o.grass.mow(was[0] + ((x - was[0]) * i) / n - ox, was[1] + ((z - was[1]) * i) / n - oz, CUT);
          cut += fresh;
          for (let i = Math.min(4, fresh); i > 0; i--) fling(x - ox, y, z - oz);
          if ((clack -= l) <= 0) {
            clack = 0.24;
            sfx.mower(fresh > 0);
          }
        }
        was = [x, z];
      }
      for (const b of bits) {
        if (!b.up) continue;
        b.t += dt;
        b.vy = Math.max(-1.1, b.vy - 7 * dt);
        const p = b.m.position;
        p.x += b.vx * dt;
        p.y += b.vy * dt;
        p.z += b.vz * dt;
        if (p.y > b.floor + 0.02) b.m.rotation.z += b.spin * dt;
        else {
          // (it lies there a moment)
          p.y = b.floor + 0.02;
          b.vx = b.vz = 0;
          b.m.scale.multiplyScalar(Math.exp(-dt * 1.2));
        }
        if (b.t > 3) b.up = b.m.visible = false;
      }
    }
  };
}
