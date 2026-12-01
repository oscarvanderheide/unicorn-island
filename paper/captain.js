// Captain Ko and his ship, stuck in the sand on the beach (Oscar, 2026-11-29: the beach "needs a memorable character").
// A little crooked pirate ship lies on the sand, tilted, with a patched sail and a smiling fish on its flag. On deck
// stands Captain Ko: a round old sailor with a white beard, a blue coat, a red sash, a wooden leg, and a hole in his hat
// shaped like the parrot that flew off to the candy island.
//   the captain   a tap and he does his next thing: blows his big brass horn (the whole beach hears it), waves his hat
//                 and laughs, or looks out to sea through his telescope (and then at her)
//   the wheel     a tap and he spins it: the ship rocks as if it sailed, though it goes nowhere
//   the cannon    a tap: BOOM, and a burst of confetti and paper streamers flies out over the sand
import { THREE, paper, edgeMat } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';

const NAVY = '#3F5C8C',
  NAVY2 = '#2F4870',
  SK = '#EBBD98',
  SK2 = '#D4A27C',
  BEARD = '#F4ECDC',
  BEARD2 = '#DCD2C0',
  HAT = '#2E2A3A',
  GOLD = '#F2C65C',
  GOLD2 = '#D9A43A',
  RED = '#D9534F',
  WOOD = '#B9875A',
  DARK = '#33262E',
  MOUTH = '#8A3D4C';
const arcPts = (cx, cy, r, a0, a1, n = 10) =>
  [...Array(n + 1)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

/** frames: 0 standing, 1 blowing his horn, 2 waving his hat, laughing, 3 looking through his telescope */
export const KAPITEIN = {
  w: 260,
  h: 330,
  frames: 4,
  size: 1.45,
  draw(g, f) {
    const GY = 322;
    // his legs: a black boot, and a wooden leg
    piece(g, '#2E2A3A', U(C(104, 252, 102, 302, 17, 15), E(96, 310, 24, 11)));
    piece(g, WOOD, C(150, 250, 152, 318, 8, 6));
    piece(g, '#8D6A48', E(152, 318, 9, 5), 0.4);
    // the far arm (behind): on his hip, or up holding the hat
    if (f === 2) {
      piece(g, NAVY2, C(84, 156, 40, 96, 15, 13));
      piece(g, SK, E(36, 88, 13, 13), 0.6);
      piece(
        g,
        HAT,
        P([
          [2, 70],
          [36, 48],
          [72, 70],
          [58, 80],
          [36, 74],
          [16, 80]
        ]),
        0.7
      );
    } else {
      piece(g, NAVY2, C(80, 160, 54, 214, 15, 13));
      piece(g, SK, E(56, 220, 12, 12), 0.6);
    }
    // his coat and round belly, the red sash, gold buttons
    piece(
      g,
      NAVY,
      SM([
        [70, 138],
        [170, 138],
        [204, 200],
        [196, 262],
        [150, 272],
        [92, 272],
        [44, 262],
        [38, 200]
      ])
    );
    ink(g, NAVY2, C(120, 150, 120, 270, 3));
    ink(g, 'rgba(255,255,255,.14)', E(150, 196, 26, 34));
    piece(
      g,
      RED,
      SM([
        [44, 204],
        [198, 196],
        [200, 222],
        [46, 230]
      ]),
      0.4
    );
    piece(
      g,
      RED,
      P([
        [160, 214],
        [182, 252],
        [168, 256],
        [150, 222]
      ]),
      0.4
    );
    for (const y of [166, 186, 244, 260]) piece(g, GOLD, E(132, y, 5, 5), 0.3);
    // his head, the beard, the hat
    piece(g, SK, E(122, 98, 46, 44));
    if (f === 1) {
      piece(g, 'rgba(240,120,140,.6)', E(156, 112, 16, 13), 0.3);
    }
    eye(g, 108, 90, 5);
    eye(g, 146, 90, 5.4);
    if (f === 3) {
      ink(g, SK, E(146, 90, 9, 8));
      line(g, DARK, 2.6, arcPts(146, 90, 6, 0.1 * Math.PI, 0.9 * Math.PI, 6));
    } // (one eye shut, the other at the telescope)
    piece(g, BEARD2, E(108, 79, 10, 4), 0.2);
    piece(g, BEARD2, E(146, 79, 11, 4), 0.2);
    piece(
      g,
      BEARD,
      SM([
        [76, 110],
        [168, 110],
        [176, 150],
        [154, 196],
        [122, 212],
        [92, 196],
        [70, 150]
      ])
    );
    for (const [x, y] of [
      [100, 150],
      [122, 166],
      [146, 150],
      [112, 186],
      [136, 184]
    ])
      line(g, BEARD2, 2, [
        [x, y],
        [x + 4, y + 14]
      ]);
    piece(g, BEARD, U(E(108, 116, 20, 9), E(140, 116, 20, 9)), 0.5); // his moustache
    piece(g, SK2, E(128, 104, 11, 9), 0.5); // the nose
    if (f === 2) {
      ink(g, MOUTH, gg => {
        gg.moveTo(140, 126);
        gg.arc(126, 126, 14, 0, Math.PI);
        gg.closePath();
      });
      ink(g, '#EE8FA6', E(126, 134, 7, 3.5));
    } else if (f !== 1) line(g, MOUTH, 2.6, arcPts(126, 124, 8, 0.2 * Math.PI, 0.8 * Math.PI, 6));
    ink(g, 'rgba(240,120,140,.4)', E(96, 106, 9, 6));
    ink(g, 'rgba(240,120,140,.4)', E(156, 106, 9, 6));
    if (f !== 2) {
      // the hat, with a hole where his parrot sat, and a gold anchor
      piece(
        g,
        HAT,
        P([
          [62, 72],
          [96, 42],
          [122, 36],
          [150, 42],
          [184, 72],
          [164, 84],
          [122, 74],
          [82, 84]
        ])
      );
      ink(
        g,
        '#BFE3EA',
        P([
          [148, 52],
          [156, 46],
          [162, 50],
          [160, 58],
          [152, 60]
        ])
      );
      line(g, GOLD, 2.6, [
        [118, 48],
        [118, 68]
      ]);
      line(g, GOLD, 2.6, arcPts(118, 60, 8, 0.15 * Math.PI, 0.85 * Math.PI, 6));
      line(g, GOLD, 2.4, [
        [112, 52],
        [124, 52]
      ]);
    } else {
      piece(g, BEARD2, E(122, 60, 14, 8), 0.3);
    } // (hat off: a white tuft)
    // the near arm, and what it does
    if (f === 1) {
      piece(g, NAVY, C(170, 160, 188, 128, 16, 14));
      piece(
        g,
        GOLD,
        P([
          [146, 120],
          [170, 112],
          [244, 84],
          [252, 132],
          [172, 128]
        ])
      );
      ink(g, GOLD2, E(248, 108, 6, 24));
      piece(g, SK, E(184, 124, 13, 13), 0.6);
    } else if (f === 3) {
      piece(g, NAVY, C(170, 160, 190, 112, 16, 14));
      piece(g, '#8D6A48', C(150, 90, 236, 64, 9, 11));
      piece(g, GOLD, C(222, 68, 240, 62, 12));
      piece(g, SK, E(188, 98, 13, 13), 0.6);
    } else if (f === 2) {
      piece(g, NAVY, C(170, 160, 214, 200, 16, 14));
      piece(g, SK, E(216, 206, 13, 13), 0.6);
    } else {
      piece(g, NAVY, C(170, 160, 184, 214, 16, 14));
      piece(g, SK, E(176, 222, 13, 13), 0.6);
      piece(g, '#8D6A48', C(176, 230, 200, 290, 7, 8));
      piece(g, GOLD, C(196, 282, 202, 296, 9));
    }
  }
};

/** the ship lying in the sand at (x, z) in the set's measure, the sand at height y; its bow to the east */
export function captain(S, x, y, z) {
  const { sfx, girl } = S,
    P3 = c => paper(c),
    m3 = (geo, c) => {
      const m = new THREE.Mesh(geo, P3(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
  const ship = new THREE.Group();
  ship.position.set(x, y - 0.35, z);
  ship.rotation.set(0, -0.12, -0.09);
  ship.userData.live = true;
  S.root.add(ship);
  const rock = new THREE.Group();
  ship.add(rock);
  // the hull, seen from its side: a raised stern in the west, the bow up in the east; painted bands; portholes
  const hull = [
    [-1.7, 0],
    [1.4, 0],
    [2.3, 1.05],
    [-1.55, 1.05],
    [-1.62, 1.55],
    [-2.25, 1.6],
    [-2.1, 0.6]
  ].map(([a, b]) => new THREE.Vector2(a, b));
  const body = m3(new THREE.ExtrudeGeometry(new THREE.Shape(hull), { depth: 1.3, bevelEnabled: false }), '#9a6e47');
  body.position.z = -0.65;
  rock.add(body);
  for (const [y0, c] of [
    [0.55, '#F2C65C'],
    [0.85, '#E98F8F']
  ]) {
    const band = m3(new THREE.BoxGeometry(3.6, 0.1, 1.34), c);
    band.position.set(0.15 + y0 * 0.3, y0, 0);
    rock.add(band);
  }
  for (const px of [-0.9, -0.1, 0.7]) {
    const ph = m3(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 14), '#33262E');
    ph.rotation.x = Math.PI / 2;
    ph.position.set(px, 0.32, 0.67);
    rock.add(ph);
    const rim = m3(new THREE.TorusGeometry(0.13, 0.03, 6, 14), '#F2C65C');
    rim.position.set(px, 0.32, 0.68);
    rock.add(rim);
  }
  const deck = m3(new THREE.BoxGeometry(3.6, 0.06, 1.2), '#e8d5b0');
  deck.position.set(0.1, 1.02, 0);
  rock.add(deck);
  // the mast, the patched sail and its flag: a smiling fish
  const mast = m3(new THREE.CylinderGeometry(0.06, 0.07, 3.2, 8), '#8d6a48');
  mast.position.set(0.3, 2.6, 0);
  rock.add(mast);
  const yard = m3(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6), '#8d6a48');
  yard.rotation.z = Math.PI / 2;
  yard.position.set(0.3, 3.6, 0.06);
  rock.add(yard);
  const sailShape = new THREE.Shape(
    [
      [-0.9, 0],
      [0.9, 0],
      [1.0, -1.7],
      [0.1, -1.55],
      [-1.0, -1.7]
    ].map(([a, b]) => new THREE.Vector2(a, b))
  );
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), paper('#F4ECDC', { side: THREE.DoubleSide }));
  sail.position.set(0.3, 3.58, 0.12);
  sail.castShadow = true;
  rock.add(sail);
  const patch = m3(new THREE.BoxGeometry(0.38, 0.34, 0.01), '#E2B86A');
  patch.position.set(0.6, 2.75, 0.14);
  patch.rotation.z = 0.1;
  rock.add(patch);
  const flagShape = new THREE.Shape(
    [
      [0, 0],
      [0.7, -0.05],
      [0.62, -0.2],
      [0.72, -0.38],
      [0, -0.42]
    ].map(([a, b]) => new THREE.Vector2(a, b))
  );
  const flag = new THREE.Mesh(new THREE.ShapeGeometry(flagShape), paper('#3F5C8C', { side: THREE.DoubleSide }));
  flag.position.set(0.33, 4.2, 0);
  rock.add(flag);
  const fish = m3(new THREE.SphereGeometry(0.1, 8, 6), '#F2B56B');
  fish.scale.set(1.5, 0.8, 0.2);
  fish.position.set(0.62, 4.0, 0.02);
  rock.add(fish);
  // the wheel at the stern (turned to face us, so she sees it spin), and the cannon at the bow
  const wheel = new THREE.Group();
  wheel.position.set(-1.85, 2.05, 0.3);
  rock.add(wheel);
  wheel.add(m3(new THREE.TorusGeometry(0.32, 0.04, 6, 18), '#8d6a48'));
  for (let k = 0; k < 8; k++) {
    const sp = m3(new THREE.CylinderGeometry(0.025, 0.025, 0.86, 5), '#b9875a');
    sp.rotation.z = (k * Math.PI) / 8;
    wheel.add(sp);
  }
  wheel.add(m3(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10), '#F2C65C').rotateX(Math.PI / 2));
  const stand = m3(new THREE.BoxGeometry(0.12, 0.5, 0.12), '#8d6a48');
  stand.position.set(-1.85, 1.75, 0.2);
  rock.add(stand);
  const cannon = new THREE.Group();
  cannon.position.set(1.55, 1.25, 0.1);
  cannon.rotation.z = 0.35;
  rock.add(cannon);
  {
    const barrel = m3(new THREE.CylinderGeometry(0.13, 0.17, 0.9, 12), '#4a4458');
    barrel.rotation.z = -Math.PI / 2;
    barrel.position.x = 0.3;
    cannon.add(barrel);
    const mouth = m3(new THREE.TorusGeometry(0.14, 0.035, 6, 12), '#2E2A3A');
    mouth.rotation.y = Math.PI / 2;
    mouth.position.x = 0.76;
    cannon.add(mouth);
    for (const s of [-1, 1]) {
      const w = m3(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 12), '#8d6a48');
      w.rotation.x = Math.PI / 2;
      w.position.set(0.05, -0.12, s * 0.2);
      cannon.add(w);
    }
  }
  for (let k = 0; k < 5; k++) S.solid({ x: x - 1.8 + k * 0.95, z, r: 0.78 });
  // the sand heaped round the hull where it got stuck
  {
    const heap = m3(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#e8cf98');
    heap.scale.set(2.6, 0.3, 1.0);
    heap.position.set(x, y, z + 0.2);
    S.root.add(heap);
  }

  // the captain, on deck by the wheel
  const f = S.figure('kapitein', KAPITEIN);
  const deckAt = () => {
    const v = new THREE.Vector3(-1.05, 1.06, 0.1);
    rock.localToWorld(v);
    return v;
  };
  let next = 0,
    act = null,
    t = 0,
    spin = 0,
    spins = 0,
    booms = 0,
    horns = 0,
    rockT = 0,
    bursts = [];
  const ACTS = ['horn', 'wave', 'look'];
  f.onTap = () => {
    if (act) return;
    act = ACTS[next++ % ACTS.length];
    t = 0;
    if (act === 'horn') {
      horns++;
      sfx.foghorn ? sfx.foghorn() : sfx.horn();
    } else if (act === 'wave') sfx.hoho ? sfx.hoho() : sfx.hello();
    else sfx.click();
  };
  const hitBox = (w, h, d) =>
    new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
  {
    const hb = hitBox(0.9, 0.9, 0.5);
    wheel.add(hb);
    S.tap(
      wheel,
      () => {
        if (spin > 0.3) return;
        spin = 2.2;
        spins++;
        rockT = 2.2;
        sfx.whirr();
        if (!act) {
          act = 'wave';
          t = 0;
        }
      },
      'stuurwiel'
    );
  }
  {
    const hb = hitBox(1.0, 0.6, 0.6);
    hb.position.x = 0.3;
    cannon.add(hb);
    S.tap(
      cannon,
      () => {
        if (bursts.length) return;
        booms++;
        sfx.boom ? sfx.boom() : sfx.thud();
        const v = new THREE.Vector3(0.85, 0, 0);
        cannon.localToWorld(v);
        S.confetti(
          v.x,
          v.y,
          v.z,
          ['#F4A6C4', '#F2C65C', '#9ED9CF', '#BBA6EA', '#FBF5EA', '#E98F8F'],
          60,
          S.starGeo,
          6.5
        );
        cannon.position.x -= 0.12;
        bursts.push({ t: 0 });
        rockT = Math.max(rockT, 0.8);
        for (const q of [girl, S.uni]) if (!q.away && Math.hypot(q.x - v.x, q.z - v.z) < 6) q.hopV = 3;
      },
      'kanon'
    );
  }
  const spots = { kapitein: null, stuurwiel: [x - 1.85, y + 1.7, z + 0.3], kanon: [x + 1.9, y + 1.0, z + 0.1] };
  return {
    f,
    spots,
    state: () => ({ act, horns, spins, booms }),
    step({ dt, time }) {
      const d = deckAt();
      f.x = d.x;
      f.z = d.z + 0.05;
      f.floatY = f.y = d.y;
      f.face = 1;
      if (act) {
        t += dt;
        f.setFrame(act === 'horn' ? 1 : act === 'wave' ? 2 : 3);
        if (act === 'look' && t > 1.6) f.face = Math.sign(girl.x - f.x) || 1;
        if (act === 'wave' && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) f.hopV = 1.2;
        if (t > (act === 'horn' ? 2.0 : 2.4)) {
          act = null;
          f.setFrame(0);
        }
      } else f.setFrame(0);
      if (spin > 0) {
        spin -= dt;
        wheel.rotation.z += dt * 9 * Math.min(1, spin);
      }
      if (rockT > 0) {
        rockT -= dt;
        rock.rotation.z = Math.sin(time * 5) * 0.05 * Math.min(1, rockT);
        rock.rotation.x = Math.sin(time * 3.4) * 0.03 * Math.min(1, rockT);
      } else {
        rock.rotation.z *= 0.9;
        rock.rotation.x *= 0.9;
      }
      for (const b of bursts) b.t += dt;
      if (bursts.length && bursts[0].t > 1.2) bursts.shift();
      cannon.position.x += (1.55 - cannon.position.x) * Math.min(1, dt * 4);
      flag.rotation.y = Math.sin(time * 2.6) * 0.35;
    }
  };
}
