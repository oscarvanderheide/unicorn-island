// The place where the bridge to the beach has given way (set-strand.js; the leap over it: leapGap in gear.js).
// It has to read from far off as broken, not as a few planks left out: both ends of the deck sag towards the hole, the
// two long beams under it have snapped, boards end in splinters or hang by one end, the posts lean, and what came down
// drifts beside the bridge. Everything lies inside the hole, below her knees, or in the water: nothing to walk into.
//   breakBridge(S, { x0, x1, z0, z1, deck })   z0, z1: the two lips (the set's measure), the deck's height
//     group       all of it (hidden when the bridge is mended for a test)
//     back()      it lies there again
//     drop()      the board that lies loose over the north lip tips over and falls in; done(): it lies in the water already
import { THREE, slab, paper, edgeMat, WATER_Y } from './kit.js';

const WOOD = '#c9a878',
  WORN = '#b08c60',
  BEAM = '#8d6a48',
  RAW = '#efd9a8';

export function breakBridge(S, { x0, x1, z0, z1, deck }) {
  const group = new THREE.Group(),
    wood = paper(WOOD),
    worn = paper(WORN),
    beam = paper(BEAM),
    raw = paper(RAW),
    w = x1 - x0 + 0.1;
  group.userData.live = true;
  S.root.add(group);

  /** a board along x from a to b, 0.28 wide; the ends named in `torn` ('a', 'b') are splintered, with the pale inside showing */
  const board = (a, b, torn = '', mat = wood, wide = 0.28, thick = 0.06) => {
    const g = new THREE.Group(),
      h = wide / 2,
      // how far each splinter sticks out, across the board
      teeth = [0.02, 0.17, 0.05, 0.13, -0.03, 0.1, 0],
      end = (x, s, far) =>
        teeth.map((q, i) => [x + s * (q * (far ? 1.25 : 1) + (far ? 0.03 : 0)), -h + (i * wide) / (teeth.length - 1)]);
    const shape = far => {
      const right = torn.includes('b')
          ? end(b, 1, far)
          : [
              [b, -h],
              [b, h]
            ],
        left = torn.includes('a')
          ? end(a, -1, far)
          : [
              [a, -h],
              [a, h]
            ];
      return [...right, ...left.reverse()];
    };
    // (the torn wood is a second, paler card under the first that sticks out past it)
    if (torn) g.add(slab(shape(true), -0.012, thick - 0.012, raw, raw));
    g.add(slab(shape(false), 0, thick * 0.7, mat, edgeMat));
    return g;
  };
  const put = (g, x, y, z, rx = 0, ry = 0, rz = 0, into = group) => {
    g.rotation.order = 'YXZ';
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    into.add(g);
    return g;
  };

  // both ends of the deck give way: a flap of torn boards that dips to the hole
  const lip = (z, s, dip, boards) => {
    const flap = put(new THREE.Group(), (x0 + x1) / 2, deck, z, s * dip);
    boards.forEach(([a, b, torn, turn, mat], i) =>
      put(board(a * w, b * w, torn, mat), 0, 0.004 * i, s * (0.14 + 0.31 * Math.floor(i / 2)), 0, turn, 0, flap)
    );
    return flap;
  };
  lip(z0, 1, 0.55, [
    [-0.5, -0.08, 'b', 0.05, wood],
    [0.24, 0.5, 'a', -0.12, worn]
  ]);
  lip(z1 - 0.04, -1, 0.6, [
    [0.12, 0.5, 'a', 0.07, wood],
    [-0.5, -0.26, 'b', -0.1, worn]
  ]);

  // the two long beams that carried it, snapped: each stump comes out from under the deck and points down into the hole
  for (const [x, z, s, len, dip, turn] of [
    [x0 + 0.13, z0, 1, 0.72, 0.42, 0.06],
    [x1 - 0.13, z0, 1, 0.5, 0.25, -0.05],
    [x0 + 0.13, z1, -1, 0.42, 0.3, 0.08],
    [x1 - 0.13, z1, -1, 0.66, 0.5, -0.1]
  ]) {
    const b = board(-0.1, len, 'b', beam, 0.13, 0.13),
      g = new THREE.Group();
    b.rotation.y = -s * (Math.PI / 2);
    g.add(b);
    put(g, x, deck - 0.09, z, s * dip, turn);
  }

  // a board that still hangs by one end from the north lip, its foot in the water, turned to whoever comes from the beach
  {
    const g = new THREE.Group(),
      b = board(0, 0.62, 'b', wood, 0.24);
    b.rotation.y = -Math.PI / 2;
    g.add(b);
    put(g, x1 - 0.3, deck - 0.03, z0 + 0.12, 1.02, 0.1, 0);
  }

  // the posts at the hole: none stands straight any more, two have snapped off
  const post = (x, z, top, lean, turn, torn) => {
    const g = new THREE.Group(),
      h = 1.5,
      m = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), beam);
    m.position.y = -h / 2;
    m.castShadow = true;
    g.add(m);
    if (torn)
      for (const [px, pz, ph] of [
        [-0.03, 0.025, 0.17],
        [0.03, 0.02, 0.1],
        [0.0, -0.03, 0.13]
      ]) {
        const q = new THREE.Mesh(new THREE.ConeGeometry(0.036, ph, 4), raw);
        q.position.set(px, ph / 2 - 0.01, pz);
        q.castShadow = true;
        g.add(q);
      }
    return put(g, x, top, z, lean, 0, turn);
  };
  post(x0 - 0.06, z0 + 0.14, deck + 0.24, 0.12, 0.36, false);
  post(x1 + 0.05, z0 + 0.1, deck + 0.02, 0.1, -0.16, true);
  post(x0 - 0.12, (z0 + z1) / 2 + 0.1, deck + 0.3, 0.12, 0.5, true);
  post(x1 + 0.16, (z0 + z1) / 2 - 0.2, deck + 0.16, -0.1, -0.62, true);
  post(x1 + 0.08, z1 - 0.1, deck + 0.26, -0.16, -0.36, false);
  post(x0 - 0.05, z1 - 0.06, deck - 0.02, -0.1, 0.18, true);

  // what came down drifts beside the bridge
  const afloat = [];
  const float = (g, x, z, turn, ph) => {
    put(g, x, WATER_Y + 0.05, z, 0, turn);
    afloat.push({ g, x, z, turn, ph });
    return g;
  };
  float(board(-0.45, 0.38, 'b', wood), x1 + 0.75, z1 + 0.1, 0.5, 0);
  float(board(-0.3, 0.3, 'ab', worn), x1 + 1.35, z1 - 0.75, -0.35, 1.7);
  float(board(-0.42, 0.3, 'a', wood), x0 - 0.8, z1 + 0.35, -0.6, 3.1);
  float(board(-0.2, 0.24, 'b', worn), x0 - 1.0, z0 + 0.35, 0.9, 4.4);

  // the loose one: it lies over the north lip, and falls the first time the baby unicorn comes to look (leapGap)
  const loose = board(-0.45, 0.45, 'b', worn, 0.26),
    hinge = put(new THREE.Group(), (x0 + x1) / 2 - 0.02, deck + 0.03, z0 + 0.05, 0.12, -Math.PI / 2 + 0.2),
    END = [x0 - 0.72, z1 - 0.45];
  hinge.rotation.order = 'YXZ';
  hinge.add(loose);
  loose.position.x = 0.12;
  let fall = -1,
    lies = false;
  const settle = () => {
    lies = true;
    fall = -1;
    hinge.rotation.set(0, 0.4, 0);
    loose.position.x = 0;
    hinge.position.set(END[0], WATER_Y + 0.05, END[1]);
    afloat.push({ g: hinge, x: END[0], z: END[1], turn: 0.4, ph: 2.2 });
  };
  const from = hinge.position.clone(),
    turn0 = hinge.rotation.y;
  let wet = false;

  return {
    group,
    fallen: () => lies,
    /** over the lip again: another baby, who has yet to come here */
    back() {
      if (!lies) return;
      lies = false;
      afloat.splice(
        afloat.findIndex(q => q.g === hinge),
        1
      );
      hinge.position.copy(from);
      hinge.rotation.set(0.12, turn0, 0);
      loose.position.x = 0.12;
    },
    /** it lies in the water from the start: she has been here before */
    done() {
      if (!lies) settle();
    },
    drop() {
      if (!lies && fall < 0) {
        fall = 0;
        wet = false;
      }
    },
    step(dt, time) {
      for (const q of afloat) {
        q.g.position.y = WATER_Y + 0.05 + Math.sin(time * 1.3 + q.ph) * 0.025;
        q.g.rotation.z = Math.sin(time * 1.1 + q.ph) * 0.06;
        q.g.rotation.y = q.turn + Math.sin(time * 0.4 + q.ph) * 0.08;
      }
      if (fall < 0) return;
      fall += dt;
      // it tips (its far end down), slides off, goes in, and drifts out from under the bridge
      const tip = Math.min(1, fall / 0.5),
        down = Math.min(1, Math.max(0, (fall - 0.35) / 0.4)),
        out = Math.min(1, Math.max(0, (fall - 0.8) / 1.4)),
        e = out * out * (3 - 2 * out),
        flat = Math.min(1, Math.max(0, (fall - 0.75) / 0.5));
      hinge.rotation.z = -1.15 * tip * tip * (1 - flat);
      hinge.rotation.x = 0.12 * (1 - tip);
      hinge.rotation.y = turn0 + (0.4 - turn0) * e;
      loose.position.x = 0.12 * (1 - flat);
      const z = from.z + 0.45 * down;
      hinge.position.set(
        from.x + (END[0] - from.x) * e,
        from.y + (WATER_Y + 0.05 - from.y) * down * down - Math.sin(Math.min(1, Math.max(0, (fall - 0.75) / 0.6)) * Math.PI) * 0.12,
        z + (END[1] - z) * e
      );
      if (!wet && down >= 1) {
        wet = true;
        S.sfx.splash(0.7);
        const [wx, wz] = S.at([from.x, z]);
        S.confetti(wx, WATER_Y + 0.1, wz, ['#cfeaf0', '#f6efe2', '#e8f4f6'], 14, undefined, 2.4);
      }
      if (out >= 1) settle();
    }
  };
}
