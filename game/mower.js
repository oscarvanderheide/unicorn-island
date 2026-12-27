// The push mower from the garden shed: a hand mower without a motor. She takes it by its bar and pushes it before her; the high grass
// is cut short where it rolls (tallgrass.js `mow`), the cuttings fly up, and after a while the grass has grown again.
//   mower(S, o)   o (all in the set's own measure): { shed (village.js), door: [x, z] where she stands to take it, look: [x, z] where she
//                 stands to look in, inside: [x, y, z] where it stands in there, grass: what it cuts, y: the lawn's height }
// Out of the shed with a tap, down where she stands with a tap on her, taken again with a tap on it, back in with a tap on the shed. It
// stays on this island's lawns: where she steps down onto the sand, climbs on something or goes in at a door, it waits for her.
import { THREE, paper, rng } from './kit.js';
import { THINGS } from './things.js';

const BITS = ['#8fb35c', '#729a46', '#b9d480', '#8fb554'],
  { w, h, size, grip, slope, wheel, bar } = THINGS.maaier,
  U = size / h,
  // how wide it cuts: as wide as she treads the grass down behind it, or her own trail hides the cut one
  CUT = 0.62;

export function mower(S, o) {
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    R = rng(811),
    card = S.figure('maaier', THINGS.maaier);
  card.thing = true;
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

  const letGo = () => {
    mode = 'down';
    girl.poseName = null;
    way.start([card.x, card.y, card.z]);
    const y = S.heightAt(card.x, card.z),
      ok = y !== null && Math.abs(y - card.y) < 0.12 && S.free(card.x, card.z, y);
    // (over the bank's edge or in something: back to where it last stood well)
    if (ok) at = [card.x, y, card.z];
    was = null;
    sfx.thud();
  };
  const take = () => {
    S.faceTo(card.x, card.z);
    S.hands.take(C, letGo);
    way.start([card.x, card.y, card.z]);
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
        way.start([card.x, card.y, card.z]);
        sfx.thud();
        o.shed.peek(1.2);
      },
      0.9
    );
  };
  const tapped = () => {
    if (S.playing()) return;
    if (mode === 'held') {
      S.hands.free(C);
      letGo();
    } else if (mode === 'down') S.walkThen(at[0] - card.face * 0.5, at[2] + 0.05, () => mode === 'down' && take(), 0.9);
    else if (o.shed.isOpen()) fetch();
    else shedTap();
  };
  S.tap(touch, tapped);
  card.onTap = tapped;
  // (in her hands it is just where the next tap on the ground comes: that one is for walking on. She puts it down with a tap on her)
  const cast = card.mesh.raycast;
  card.mesh.raycast = function (...a) {
    if (mode !== 'held') cast.apply(this, a);
  };

  /** where it rolls while she holds it: its bar in her two hands, its wheels on the ground before her */
  const before = () => {
    const p = S.hand(),
      view = girl.drawnView || girl.view;
    if (view === 'side') {
      // (the smaller sister holds it lower down its handle)
      const [gx, gy] = grip,
        up = h - (p.y - girl.y) / U,
        px = gx + (Math.min(Math.max(up, gy), wheel[1] - 40) - gy) * slope,
        q = card.g.rotation.y,
        d = (w / 2 - px) * U * girl.face;
      return [p.x + d * Math.cos(q), p.z - d * Math.sin(q) + 0.03];
    }
    const l = Math.hypot(girl.dirX, girl.dirZ) || 1,
      d = view === 'front' ? bar : bar + 0.12;
    return [girl.x + (girl.dirX / l) * d, girl.z + (girl.dirZ / l) * d];
  };
  const frame = () => Math.floor(rolled / 0.075) % 4;

  return {
    shedTap,
    /** (for tests) as a tap on it */
    tap: tapped,
    state: () => ({ mode, at: [+(card.x - ox).toFixed(2), +(card.z - oz).toFixed(2)], cut, view: card.view }),
    step({ dt }) {
      if (
        mode === 'held' &&
        (S.playing() || S.riding() || girl.swimming || S.rootHere() !== S.root || girl.y < o.y - 0.06)
      ) {
        S.hands.free(C);
        letGo();
      }
      let to = at;
      if (mode === 'held') {
        girl.poseName = 'hold';
        const [x, z] = before(),
          y = S.heightAt(x, z),
          level = y !== null && Math.abs(y - girl.y) < 0.25;
        to = [x, level ? y : girl.y, z];
        if (level && S.free(x, z, y)) at = to;
      }
      const [x, y, z] = way.at(to, dt);
      card.x = x;
      card.z = z;
      card.floatY = card.y = y;
      card.with = mode === 'held' || Math.hypot(x - girl.x, z - girl.z) < 0.8 ? girl : null;
      // (in the shed it stands square to the doorway, seen from the front)
      const turns = mode === 'shed' ? 0 : 0.85;
      card.turns = (card.turns ?? turns) + (turns - (card.turns ?? turns)) * Math.min(1, dt * 9);
      if (mode === 'held') card.face = girl.face;
      card.setFrame(frame(), mode === 'shed' ? 'front' : mode === 'held' ? girl.drawnView || girl.view : card.view);
      touch.visible = mode !== 'held';
      touch.position.set(x - ox, y + 0.3, z - oz);

      // it rolls: the reel turns with the wheels, and what stands under it is cut
      if (mode === 'held') {
        const l = was ? Math.hypot(x - was[0], z - was[1]) : 0;
        // (turning round is no rolling: it swings to her other side)
        if (l > 0.002 && l < 0.4 && girl.walking) {
          rolled += l;
          const fresh = o.grass.mow(x - ox, z - oz, CUT);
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
