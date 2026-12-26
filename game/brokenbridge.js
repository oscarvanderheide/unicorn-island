// The place where the bridge to the beach has given way (set-strand.js; the leap over it: leapGap in gear.js).
// Friendly, not frightening: a bridge that has lost some boards, with nothing sharp and nothing that towers. Both ends of the
// deck sag a little towards the hole, boards end in a soft wavy break, one hangs by its end, the posts stand a bit crooked, and
// two boards drift beside the bridge. All of it is in the hole, below her knees, or in the water: nothing to walk into.
//   breakBridge(S, { x0, x1, z0, z1, deck })   z0, z1: the two lips (the set's measure), the deck's height
//     group       all of it (hidden when the bridge is mended for a test)
//     back()      it lies there again
//     drop()      the board that lies loose over the north lip tips over and falls in; done(): it lies in the water already
import { THREE, slab, paper, edgeMat, WATER_Y } from './kit.js';

const WOOD = '#c9a878',
  WORN = '#b08c60',
  BEAM = '#8d6a48',
  RAW = '#dfc48f',
  // how high the top of a board adrift lies: over the crests of the waves (paper.js, buildSea). Lower, the rows of the sea cut
  // through it, and as they rock its top comes and goes in stripes
  AFLOAT = WATER_Y + 0.15;

export function breakBridge(S, { x0, x1, z0, z1, deck }) {
  const group = new THREE.Group(),
    wood = paper(WOOD),
    worn = paper(WORN),
    beam = paper(BEAM),
    raw = paper(RAW),
    w = x1 - x0 + 0.1;
  group.userData.live = true;
  S.root.add(group);

  /** a board along x from a to b, 0.28 wide; the ends named in `torn` ('a', 'b') broke off: a soft wavy edge, never points,
   *  with a rim of the pale wood inside. No two faces lie in one plane (the rim is a short tongue inside the board, that only
   *  comes out at the end): where they did, the board flickered */
  const board = (a, b, torn = '', mat = wood, wide = 0.28, thick = 0.06) => {
    const g = new THREE.Group(),
      h = wide / 2,
      N = 12,
      edge = (x, s, half) =>
        Array.from({ length: N + 1 }, (_, i) => {
          const u = i / N;
          return [x + s * (0.045 * Math.sin(u * 5.2 + 0.4) + 0.025 * Math.sin(u * 9 + 2)), -half + 2 * half * u];
        }),
      flat = (x, half) => [
        [x, -half],
        [x, half]
      ],
      right = torn.includes('b') ? edge(b, 1, h) : flat(b, h),
      left = torn.includes('a') ? edge(a, -1, h) : flat(a, h);
    g.add(slab([...right, ...left.reverse()], 0, thick, mat, edgeMat));
    for (const [end, x, s] of [
      ['a', a, -1],
      ['b', b, 1]
    ]) {
      if (!torn.includes(end)) continue;
      const out = edge(x + s * 0.03, s, h - 0.025),
        back = flat(x - s * 0.12, h - 0.025).reverse(),
        pts = s > 0 ? [...out, ...back] : [...out, ...back].reverse();
      g.add(slab(pts, -0.016, thick - 0.03, raw, raw));
    }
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
  lip(z0, 1, 0.24, [
    [-0.5, 0.1, 'b', 0.04, wood],
    [0.28, 0.5, 'a', -0.05, worn],
    [-0.5, -0.2, 'b', 0.03, worn]
  ]);
  lip(z1 - 0.04, -1, 0.26, [
    [-0.08, 0.5, 'a', 0.04, wood],
    [-0.5, -0.26, 'b', -0.05, worn]
  ]);

  // one board still hangs by its end from the north lip
  {
    const g = new THREE.Group(),
      b = board(0, 0.5, 'b', wood, 0.24);
    b.rotation.y = -Math.PI / 2;
    g.add(b);
    put(g, x1 - 0.2, deck - 0.12, z0 + 0.24, 0.75, 0.08, 0);
  }

  // the posts at the hole stand like all the others of the bridge, only a little crooked
  const post = (x, z, top, lean, turn) => {
    const g = new THREE.Group(),
      h = 1.5,
      m = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), beam);
    m.position.y = -h / 2;
    m.castShadow = true;
    g.add(m);
    return put(g, x, top, z, lean, 0, turn);
  };
  post(x0 - 0.05, z0 - 0.05, deck + 0.2, 0.05, 0.14);
  post(x1 + 0.05, z0 - 0.05, deck + 0.14, 0.04, -0.07);
  post(x0 - 0.05, z1 + 0.05, deck + 0.13, -0.04, 0.06);
  post(x1 + 0.05, z1 + 0.05, deck + 0.2, -0.05, -0.15);

  // what came down drifts beside the bridge
  const afloat = [];
  const float = (g, x, z, turn, ph) => {
    put(g, x, AFLOAT, z, 0, turn);
    afloat.push({ g, x, z, turn, ph });
    return g;
  };
  float(board(-0.5, 0.42, 'b', wood, 0.28, 0.12), x1 + 1.35, z1 - 0.1, 0.12, 0);
  float(board(-0.34, 0.3, 'a', worn, 0.26, 0.12), x0 - 1.0, z0 + 0.5, -0.1, 3.1);

  // the loose one: it lies over the north lip, and falls the first time the baby unicorn comes to look (leapGap)
  const loose = board(-0.45, 0.45, 'b', worn, 0.26, 0.12),
    hinge = put(new THREE.Group(), (x0 + x1) / 2 - 0.02, deck + 0.13, z0 + 0.05, 0.12, -Math.PI / 2 + 0.2),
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
    hinge.position.set(END[0], AFLOAT, END[1]);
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
        q.g.position.y = AFLOAT + Math.sin(time * 1.3 + q.ph) * 0.012;
        q.g.rotation.z = Math.sin(time * 1.1 + q.ph) * 0.02;
        q.g.rotation.y = q.turn + Math.sin(time * 0.4 + q.ph) * 0.04;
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
        from.y + (AFLOAT - from.y) * down * down - Math.sin(Math.min(1, Math.max(0, (fall - 0.75) / 0.6)) * Math.PI) * 0.12,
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
