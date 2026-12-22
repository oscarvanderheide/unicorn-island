// What people brought to the beach and put down where they are (2026-12-22, docs/islands/strand-sand-plan.md):
//   the toddler        sits at the top of the slope by the sandcastle with a bucket of their own; pats the sand, now and then
//                      lets the bucket run out; claps when the castle is finished, or when it is jumped flat. A tap: they pour
//                      and laugh (Oscar: "Add them")
//   the family's box   a cool box at the towel under the red parasol: a tap and its lid lifts. Small shoes by the towel
//   the swimmers' things   the shoes of the child in the ring and the snorkel boy's flippers, at their towels
//   Ko's landing       the seal's fish in a bucket and a coil of rope, by the posts. A tap: the fish flap their tails
import { THREE, paper, slab, whiteEdge } from './kit.js';
import { CARDS4 } from './cards4.js';

/** a thing folded out of card: flat faces */
const folded = (geo, col) => {
  const m = new THREE.Mesh(geo, paper(col, { extra: { flatShading: true } }));
  m.castShadow = m.receiveShadow = true;
  return m;
};

export function toddler(S, x, z, castle) {
  const { sfx } = S,
    f = S.figure('peuter', CARDS4.peuter),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  S.solid({ x, z, r: 0.42 });
  let mode = 'sit',
    t = 0,
    wait = 3,
    claps = 0,
    pours = 0,
    seen = castle.state().stage;
  const go = m => {
    mode = m;
    t = 0;
  };
  const clap = () => {
    claps++;
    go('clap');
    f.hopV = 1;
    sfx.hello();
  };
  const pour = () => {
    pours++;
    go('pour');
    sfx.splash ? sfx.splash() : sfx.hop();
  };
  f.onTap = () => {
    if (mode === 'pour') return;
    f.laugh = true;
    pour();
  };
  f.act = () =>
    f.setFrame(
      mode === 'pat' ? Math.floor(t / 0.28) % 2 : mode === 'pour' ? 2 : mode === 'clap' ? (t % 0.36 < 0.24 ? 3 : 0) : 0
    );
  return {
    f,
    state: () => ({ mode, claps, pours, frame: f.frame }),
    step({ dt }) {
      t += dt;
      const s = castle.state().stage;
      // the flag is on, or she jumped it flat: both are splendid
      if (s !== seen) {
        if (s === 5 || (s === 0 && seen === 5)) clap();
        seen = s;
      }
      if (mode === 'clap' && t > 2.4) go('sit');
      if (mode === 'pour' && t > 1.5) {
        if (f.laugh) clap();
        else go('sit');
        f.laugh = false;
      }
      if (mode === 'pat' && t > 1.7) go('sit');
      if (mode === 'sit' && t > wait) {
        wait = 4 + Math.random() * 5;
        if (Math.random() < 0.3) pour();
        else go('pat');
      }
    }
  };
}

export function beachKit(S, { sand, deck }) {
  const { sfx } = S,
    steps = [];
  const oval = (rx, rz, n = 14, pinch = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2,
        c = Math.cos(a);
      return [c * rx, Math.sin(a) * rz * (1 - pinch * c)];
    });
  const put = (x, y, z, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    S.root.add(g);
    return g;
  };
  const block = (w, h, d, col) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  /** a thing that answers a tap: k goes 0 to 1 and back in `secs` */
  const answers = (g, secs, sound, move) => {
    let t = -1;
    S.tap(g, () => {
      if (t >= 0) return;
      t = 0;
      sound();
    });
    steps.push(dt => {
      if (t < 0) return;
      t += dt;
      const k = Math.min(1, t / secs);
      move(Math.sin(k * Math.PI), t);
      if (k === 1) t = -1;
    });
  };

  // a pair of small sandals, one a little askew
  const sandals = (x, z, turn, col) => {
    for (const [dx, dz, a] of [
      [-0.08, 0, 0.1],
      [0.09, 0.04, -0.28]
    ]) {
      const g = put(x + dx, sand, z + dz, turn + a);
      g.add(slab(oval(0.055, 0.115), 0.035, 0.03, paper(col), whiteEdge));
      const strap = block(0.115, 0.022, 0.035, '#fbf5ea');
      strap.position.set(0, 0.045, -0.02);
      g.add(strap);
    }
  };
  // two flippers side by side, one a little further, their fans to the right
  const flippers = (x, z, col) => {
    for (const [dx, dz, a, y] of [
      [0, -0.15, Math.PI / 2 + 0.1, 0],
      [0.1, 0.17, Math.PI / 2 - 0.12, 0]
    ]) {
      const g = put(x + dx, sand + y, z + dz, a);
      g.add(
        slab(
          [
            [-0.055, -0.25],
            [0.055, -0.25],
            [0.07, -0.06],
            [0.15, 0.27],
            [0.05, 0.23],
            [0, 0.29],
            [-0.05, 0.23],
            [-0.15, 0.27],
            [-0.07, -0.06]
          ],
          0.03,
          0.025,
          paper(col),
          whiteEdge
        )
      );
      const heel = block(0.13, 0.07, 0.14, '#3f6f8f');
      heel.position.set(0, 0.06, -0.15);
      g.add(heel);
    }
  };
  sandals(-9.95, 3.2, 0.2, '#e98f8f');
  sandals(8.75, 2.75, -0.3, '#bba6ea');
  flippers(11.55, 2.85, '#e8893a');

  // the cool box: blue, a white lid that lifts on its back edge
  {
    const [x, z] = [-10.75, 1.55],
      g = put(x, sand, z, 0.12),
      lid = new THREE.Group(),
      top = block(0.54, 0.07, 0.36, '#fbf5ea'),
      grip = block(0.24, 0.035, 0.05, '#e98f8f'),
      box = block(0.5, 0.28, 0.32, '#5a8fb8'),
      band = block(0.51, 0.05, 0.33, '#fbf5ea');
    box.position.y = 0.14;
    band.position.y = 0.11;
    lid.position.set(0, 0.28, -0.17);
    top.position.set(0, 0.035, 0.17);
    grip.position.set(0, 0.085, 0.17);
    lid.add(top, grip);
    g.add(box, band, lid);
    S.solid({ x, z, r: 0.32 });
    answers(
      g,
      1.4,
      () => sfx.click(),
      k => (lid.rotation.x = -Math.min(1, k * 1.5) * 1.0)
    );
  }

  // the seal's fish, tails up in a bucket, and a coil of rope
  {
    const [x, z] = [20.6, -6.4],
      g = put(x, deck, z),
      pail = folded(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 8, 1, false, Math.PI / 8), '#e98f8f'),
      water = folded(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 8, 1, false, Math.PI / 8), '#9ed9cf');
    pail.position.y = 0.14;
    water.position.y = 0.275;
    g.add(pail, water);
    const tails = [
      [-0.07, 0.03, 0.25, '#7fa9c9'],
      [0.06, -0.02, -0.2, '#9fb8c4'],
      [0.01, 0.07, 0.02, '#7fa9c9']
    ].map(([dx, dz, a, col]) => {
      const t = new THREE.Group(),
        sheet = new THREE.Shape();
      sheet.moveTo(-0.03, 0);
      sheet.lineTo(-0.02, 0.1);
      sheet.lineTo(-0.085, 0.21);
      sheet.lineTo(0, 0.17);
      sheet.lineTo(0.085, 0.21);
      sheet.lineTo(0.02, 0.1);
      sheet.lineTo(0.03, 0);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sheet, { depth: 0.015, bevelEnabled: false }), paper(col));
      m.castShadow = true;
      t.add(m);
      t.position.set(dx, 0.26, dz);
      t.rotation.z = a;
      t.userData.a = a;
      g.add(t);
      return t;
    });
    S.solid({ x, z, r: 0.22 });
    answers(
      g,
      1.1,
      () => (sfx.splash ? sfx.splash() : sfx.hop()),
      (k, t) => tails.forEach((q, i) => (q.rotation.z = q.userData.a + Math.sin(t * 22 + i * 2) * 0.35 * k))
    );
    const coil = put(20.6, deck, -5.5);
    for (const [r, y] of [
      [0.2, 0.03],
      [0.185, 0.075],
      [0.15, 0.12]
    ]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 5, 14), paper('#e9dcc0'));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      ring.castShadow = true;
      coil.add(ring);
    }
    S.solid({ x: 20.6, z: -5.5, r: 0.2 });
  }
  return { step: ({ dt }) => steps.forEach(q => q(dt)) };
}
