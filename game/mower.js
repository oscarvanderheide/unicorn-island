// The push mower from the garden shed: a hand mower without a motor. She takes it by its bar and pushes it before her; the high grass
// is cut short where it rolls (tallgrass.js `mow`), the cuttings fly up, and after a while the grass has grown again.
//   mower(S, o)   o (all in the set's own measure): { shed (village.js), door: [x, z] where she stands to take it, look: [x, z] where she
//                 stands to look in, inside: [x, y, z] where it stands in there, grass: what it cuts, y: the lawn's height }
// Out of the shed with a tap, down where she stands with a tap on her, taken again with a tap on it, back in with a tap on the shed. It
// goes with her all over this island, over the bank's edge too. Where she climbs on something, swims or goes in at a door it waits for her,
// always on open ground with room round it.
import { THREE, paper, rng } from './kit.js';
import { THINGS } from './things.js';

const BITS = ['#8fb35c', '#729a46', '#b9d480', '#8fb554'],
  { w, h, size, parts } = THINGS.maaier,
  U = size / h,
  // from the front and from behind: how far before her hands the wheels are. The card leans back to her over that distance
  AHEAD = 0.36,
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
    const y = S.heightAt(card.x, card.z);
    at = S.rootHere() === S.root && roomy(card.x, card.z, y) ? [card.x, y, card.z] : safe;
    way.start([card.x, card.y, card.z], Math.min(1.2, 0.3 + Math.hypot(card.x - at[0], card.z - at[2]) * 0.2));
    card.hop = 0;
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
  card.onTap = tapped;
  // (in her hands it is just where the next tap on the ground comes: that one is for walking on. She puts it down with a tap on her)
  const cast = card.mesh.raycast;
  card.mesh.raycast = function (...a) {
    if (mode !== 'held') cast.apply(this, a);
  };

  // whose hands it is set to, 0 the smaller sister; and which way it is seen
  // (`dir`: the way her drawing faces, which turns a few frames after she does)
  let big = 0,
    dir = 1,
    seen = 'side';
  /** where its card stands while she holds it: the bar in her two hands. From the side just behind her card, so that her fingers
   *  close over the bar; from the front before her, her hands drawn round the bar on the mower's own card */
  const before = () => {
    const p = S.hand(),
      q = Math.atan2(S.camera.position.x - girl.x, S.camera.position.z - girl.z) * 0.85,
      side = seen === 'side' ? (w / 2 - parts.side[big][0]) * U * dir : 0,
      deep = seen === 'side' ? -0.03 : seen === 'front' ? AHEAD + 0.03 : -AHEAD;
    return [p.x + side * Math.cos(q) + deep * Math.sin(q), p.z - side * Math.sin(q) + deep * Math.cos(q)];
  };
  /** where its wheels are, for a card at (x, z) */
  const wheels = (x, z) => {
    const d = card.view === 'side' ? (parts.wheel[0] - w / 2) * U * card.face : 0,
      q = card.g.rotation.y;
    return [x + d * Math.cos(q), z - d * Math.sin(q)];
  };
  const frame = () => (mode === 'shed' ? 16 : (Math.floor(rolled / 0.075) % 4) + 4 * big + (mode === 'held' ? 0 : 8));

  return {
    shedTap,
    /** (for tests) as a tap on it */
    tap: tapped,
    state: () => ({ mode, at: [+(card.x - ox).toFixed(2), +(card.z - oz).toFixed(2)], cut, view: card.view }),
    step({ dt }) {
      if (mode === 'held' && (S.playing() || S.riding() || girl.swimming || S.rootHere() !== S.root)) {
        S.hands.free(C);
        letGo();
      }
      let to = at;
      if (mode === 'held') {
        girl.poseName = 'hold';
        big = girl.kid === 'fenna' ? 1 : 0;
        seen = girl.drawnView || girl.view;
        if (seen === 'side') dir = Math.sign(girl.mesh.scale.x) || 1;
        const [x, z] = before(),
          y = S.heightAt(x, z);
        // (over the bank's edge it stays as high as she is, and hops down and up with her)
        to = [x, y !== null && Math.abs(y - girl.y) < 0.12 ? y : girl.y, z];
        card.hop = girl.hop;
        if (girl.y > o.y - 0.06 && roomy(girl.x, girl.z, S.heightAt(girl.x, girl.z))) safe = [girl.x, girl.y, girl.z];
      }
      const [x, y, z] = way.at(to, dt);
      card.x = x;
      card.z = z;
      card.floatY = card.y = y;
      card.with = mode === 'held' || Math.hypot(x - girl.x, z - girl.z) < 0.8 ? girl : null;
      // (in the shed it stands square to the doorway, its handle against the wall)
      const turns = mode === 'shed' ? 0 : 0.85;
      card.turns = (card.turns ?? turns) + (turns - (card.turns ?? turns)) * Math.min(1, dt * 9);
      if (mode === 'held') card.face = dir;
      if (mode === 'shed') {
        // (its wheel by the door, its handle up against the wall on the right, clear of the rake and the spade)
        card.face = -1;
        seen = 'side';
      }
      card.setFrame(frame(), seen);
      card.mesh.scale.x = seen === 'side' ? card.face : 1;
      // (the handle comes up from the wheels to her: as long as it is drawn, it ends at her hands)
      // (from behind she hides it herself, and leaning over to us it was in its own shade)
      card.pose.rotation.x = seen === 'front' ? -Math.asin(AHEAD / ((h - parts.front[big]) * U)) : 0;
      touch.visible = mode !== 'held';
      touch.position.set(x - ox, y + 0.3, z - oz);

      // it rolls: the reel turns with the wheels, and what stands under it is cut
      if (mode === 'held') {
        const l = was ? Math.hypot(x - was[0], z - was[1]) : 0;
        // (turning round is no rolling: it swings to her other side)
        if (l > 0.002 && l < 0.4 && girl.walking) {
          rolled += l;
          const [wx, wz] = wheels(x, z),
            fresh = o.grass.mow(wx - ox, wz - oz, CUT);
          cut += fresh;
          for (let i = Math.min(4, fresh); i > 0; i--) fling(wx - ox, y, wz - oz);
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
