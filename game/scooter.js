// A kick scooter to ride, standing in a rack (Oscar, 2026-12-18, on the candy town: "something like the scooter thats on
// the secret island couuld be nice to ride here. maybe let it be in the area with the two gingerbread houses"). It rides as
// the traffic island's does (set-verkeer.js): a tap on it and she hops on; a finger on the ground steers her, a kick now and
// then, gliding between; a tap on her and she hops off, and it stays where she left it. A tap on it again takes her to it.
// Its colours are the candy town's: a pink wafer deck, a candy-cane stem, mint wheels.
import { THREE, paper, card, edgeMat } from './kit.js';

/** at (x, z), the set's measure, on ground of height y; the rack along the x axis behind it */
export function kickScooter(S, x, z, y = 0, o = {}) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    P = c => paper(c);
  const box = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(col));
  const add = (m, px, py, pz, p = root) => {
    m.position.set(px, py, pz);
    p.add(m);
    return m;
  };
  // the rack: two candy-cane posts and a bar
  for (const dx of [-0.6, 0.6]) {
    for (let k = 0; k < 4; k++)
      add(box(0.08, 0.15, 0.08, k % 2 ? '#fbf5ea' : '#e8505b'), x + dx, y + 0.075 + k * 0.15, z - 0.3);
  }
  add(box(1.3, 0.07, 0.08, '#e8505b'), x, y + 0.58, z - 0.3);
  S.solid({ x, z: z - 0.3, r: 0.2 });
  // the scooter
  const g = new THREE.Group();
  g.userData.live = true;
  const deck = card(
    [
      [-0.34, 0],
      [0.34, 0],
      [0.4, 0.03],
      [0.34, 0.06],
      [-0.34, 0.06],
      [-0.4, 0.03]
    ],
    0.24,
    P('#f4a6c4'),
    edgeMat
  );
  deck.position.y = 0.07;
  g.add(deck);
  const wheelGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18).rotateX(Math.PI / 2);
  for (const wx of [-0.26, 0.26]) {
    const w = new THREE.Mesh(wheelGeo, P('#7fd1c7'));
    w.scale.set(0.42, 0.42, 0.9);
    w.position.set(wx, 0.065, 0);
    g.add(w);
  }
  // (the stem striped like a candy cane)
  for (let k = 0; k < 6; k++) {
    const s = box(0.055, 0.15, 0.055, k % 2 ? '#fbf5ea' : '#e8505b');
    s.position.set(0.36 + k * 0.0115, 0.16 + k * 0.145, 0);
    s.rotation.z = -0.15;
    g.add(s);
  }
  const bars = box(0.05, 0.05, 0.46, '#e8505b');
  bars.position.set(0.44, 0.93, 0);
  g.add(bars);
  for (const sz of [-1, 1]) {
    const grip = box(0.07, 0.07, 0.1, '#7fd1c7');
    grip.position.set(0.44, 0.93, sz * 0.23);
    g.add(grip);
  }
  root.add(g);
  const b = { x: x - 0.1, z: z + 0.1, a: 0, speed: o.speed || 2.9 };
  const put = () => {
    g.position.set(b.x, S.heightAt(ox + b.x, oz + b.z) ?? y, b.z);
    g.rotation.y = b.a;
  };
  put();
  let mode = null,
    t = 0,
    rv = 0,
    ra = 0,
    kick = 0,
    rides = 0,
    from = null;
  const ride = {
    look: [0, 0],
    shot: { span: 12, tall: 8.5, rise: 0.32, riseTall: 0.48, dof: 0.45, range: 4, fx: 1, fz: 1, lag: 1 },
    rate: 1,
    steer: true,
    at: () => [girl.x, girl.z],
    step(dt, inp) {
      t += dt;
      if (mode === 'on') {
        const k = Math.min(1, t / 0.35);
        girl.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * k;
        girl.x = from[0] + (ox + b.x - from[0]) * k;
        girl.z = from[1] + (oz + b.z - from[1]) * k;
        if (k >= 1) mode = 'ride';
        ride.look = [girl.x, girl.z];
        return;
      }
      if (mode === 'off') {
        const k = Math.min(1, t / 0.35);
        girl.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * (1 - k);
        girl.x = from[0] + (from[2] - from[0]) * k;
        girl.z = from[1] + (from[3] - from[1]) * k;
        if (k >= 1) {
          mode = null;
          girl.lift = 0;
          S.stopPlay();
        }
        return;
      }
      if (inp.act) {
        // off: a little hop to the side, and the scooter stays there
        mode = 'off';
        t = 0;
        rv = 0;
        const side = [girl.x + Math.sin(ra) * 0.45, girl.z + Math.cos(ra) * 0.45];
        from = [
          girl.x,
          girl.z,
          ...(S.free(side[0], side[1]) ? side : [girl.x - Math.sin(ra) * 0.45, girl.z - Math.cos(ra) * 0.45])
        ];
        return;
      }
      if (inp.move) {
        const want = Math.atan2(-inp.move[1], inp.move[0]);
        let d = want - ra;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        ra += Math.sign(d) * Math.min(Math.abs(d), dt * 4.5);
        const target = b.speed * Math.max(0.3, Math.cos(d));
        if (rv < target - 0.3 && kick <= 0) {
          kick = 0.32;
          sfx.swish(0.6);
        }
        rv += (target - rv) * Math.min(1, dt * 1.6);
      } else rv *= Math.exp(-dt * 1.3);
      kick -= dt;
      const fx = Math.cos(ra),
        fz = -Math.sin(ra);
      // (blocked straight on, it slides along what is in the way rather than stopping dead)
      if (
        rv > 0.02 &&
        !S.move(girl, fx * rv * dt, fz * rv * dt) &&
        !S.move(girl, fx * rv * dt, 0) &&
        !S.move(girl, 0, fz * rv * dt)
      )
        rv *= 0.3;
      b.x = girl.x - ox;
      b.z = girl.z - oz;
      b.a = ra;
      put();
      girl.lift = 0.13;
      girl.poseName = null;
      // a kick is a step of her walk for a moment; gliding she stands still on it
      girl.walking = kick > 0;
      girl.view = 'side';
      if (Math.abs(fx) > 0.2) girl.face = Math.sign(fx);
      ride.look = [girl.x + fx * 1.2, girl.z + fz * 0.8];
    }
  };
  S.tap(
    g,
    () => {
      if (S.playing()) return;
      S.walkThen(
        ox + b.x,
        oz + b.z + 0.3,
        () => {
          if (S.playing()) return;
          mode = 'on';
          t = 0;
          rv = 0;
          ra = b.a;
          from = [girl.x, girl.z];
          rides++;
          ride.look = [girl.x, girl.z];
          S.play(ride);
        },
        0.5
      );
    },
    o.name || 'scooter'
  );
  return {
    spot: () => [ox + b.x, 0.4, oz + b.z],
    state: () => ({ riding: mode, rides, at: [ox + b.x, oz + b.z], speed: +rv.toFixed(2) })
  };
}
