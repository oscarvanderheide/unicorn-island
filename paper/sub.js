// The yellow submarine (Oscar, 2026-12-01: "an island where we can enter a submarine thats at a jetty in the water"). One
// submarine, cut from card, made twice: moored at its jetty on the submarine islet (set-duikboot.js) and down in the deep
// sea (set-diepzee.js). Seen from the side, its nose to the right (+x). Its four round portholes are real holes: whoever is
// inside shows through them (the walrus captain at the front one, then her, her sister and the unicorn's head), with the
// dark inside behind. They get in through the round door in the side of its tower, which has a wheel on it.
//   makeSub(S) -> { g, door, wheel, prop, lamp, open(k), turn(a), spin(dt, k), light(k) }
//   g's own measure: its keel at y 0, its middle at x 0, its side facing the camera (+z); 4.2 long, 2.6 tall to the
//   periscope. Flip it (g.scale.x = -1) and its nose points left
import { THREE, paper, card, edgeMat } from './kit.js';

const circle = (cx, cy, r, n = 24) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return p;
};
/** the hull: a fat rounded capsule, its nose rounder and fuller than its tail */
export const HULL = (() => {
  const p = [];
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI / 2 + (i / 40) * Math.PI; // the nose: half a fat ellipse
    p.push([1.3 + Math.cos(a) * 0.82, 0.78 + Math.sin(a) * 0.76]);
  }
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI / 2 + (i / 40) * Math.PI; // the tail: a narrower half
    p.push([-1.3 + Math.cos(a) * 0.95, 0.78 + Math.sin(a) * (0.66 + 0.1 * Math.cos(a - Math.PI))]);
  }
  return p;
})();
export const PORTS = [
  [1.25, 0.86, 0.25], // the walrus captain, at the front
  [0.48, 0.86, 0.25], // her
  [-0.3, 0.86, 0.25], // her sister
  [-1.08, 0.86, 0.25] // the unicorn's head
];
export const DOOR = [0.18, 1.78, 0.27]; // the round door in the tower's side: [x, y, r]
export const NOSE = [2.12, 0.62]; // where the headlight shines from
export const BELLY = [0.15, -0.14]; // where the claw's cable hangs from (under the keel)
/** what the submarine brings up from the deep, for the islet to hand out when it is home (the chest with the mermaid tail:
 *  set-diepzee.js puts it here as it surfaces, set-duikboot.js opens it on the jetty) */
export const haul = { chest: false };

export function makeSub(S) {
  const g = new THREE.Group();
  g.userData.live = true;
  const P = (c, o) => paper(c, o),
    put = (m, x, y, z, to = g) => {
      m.position.set(x, y, z);
      to.add(m);
      return m;
    };
  // the dark inside, behind the portholes
  put(
    card(
      HULL.map(([x, y]) => [x * 0.92, 0.78 + (y - 0.78) * 0.9]),
      0.04,
      P('#3d3656')
    ),
    0,
    0,
    -0.4
  );
  const holes = () => PORTS.map(([x, y, r]) => circle(x, y, r).reverse());
  // the hull, front and back (so from above it is a body, not a sheet)
  put(card(HULL, 0.06, P('#F2C65C'), edgeMat, holes()), 0, 0, 0);
  put(card(HULL, 0.06, P('#D9A43A'), edgeMat, holes()), 0, 0, -0.5);
  // an orange band low along it, and rivets printed in a row above
  put(
    card(
      HULL.filter(([, y]) => y < 0.36).map(([x, y]) => [x, y]),
      0.03,
      P('#E2803E')
    ),
    0,
    0,
    0.045
  );
  // a keel along its belly, darker: it also hides the feet of whoever looks out of a porthole (they stand inside, and
  // their feet came out below the hull)
  {
    const k = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI / 2 + (i / 12) * Math.PI;
      k.push([-1.15 + Math.cos(a) * 0.15, 0.0 + Math.sin(a) * 0.15]);
    }
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI;
      k.push([1.25 + Math.cos(a) * 0.15, 0.0 + Math.sin(a) * 0.15]);
    }
    put(
      card(
        k.map(([x, y]) => [x, Math.min(y, 0.1)]),
        0.03,
        P('#D46C36'),
        edgeMat
      ),
      0,
      0,
      0.05
    );
  }
  for (let x = -1.8; x <= 1.9; x += 0.3) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), P('#D9A43A'));
    put(m, x, 1.36 - Math.abs(x) * 0.08, 0.065);
  }
  // the porthole rims: brass rings
  for (const [x, y, r] of PORTS)
    put(card(circle(0, 0, r + 0.08), 0.03, P('#C79A66'), edgeMat, [circle(0, 0, r).reverse()]), x, y, 0.05);
  // the tower: a rounded block on its back, its own front and back, with the round door's hole
  const TOWER = [
    [-0.42, 1.3],
    [0.72, 1.3],
    [0.72, 2.0],
    [0.6, 2.14],
    [-0.3, 2.14],
    [-0.42, 2.0]
  ];
  const doorHole = [circle(DOOR[0], DOOR[1], DOOR[2]).reverse()];
  put(card(TOWER, 0.06, P('#F2C65C'), edgeMat, doorHole), 0, 0, -0.05);
  put(card(TOWER, 0.06, P('#D9A43A'), edgeMat), 0, 0, -0.45);
  put(card(circle(DOOR[0], DOOR[1], DOOR[2] * 0.95), 0.04, P('#3d3656')), 0, 0, -0.38);
  put(
    card(circle(0, 0, DOOR[2] + 0.07), 0.03, P('#C79A66'), edgeMat, [circle(0, 0, DOOR[2]).reverse()]),
    DOOR[0],
    DOOR[1],
    0.0
  );
  // the periscope: up from the tower's back and bent forward, a little lens
  put(
    card(
      [
        [-0.2, 2.1],
        [-0.12, 2.1],
        [-0.12, 2.52],
        [0.12, 2.52],
        [0.12, 2.62],
        [-0.2, 2.62]
      ],
      0.05,
      P('#8F8AA0')
    ),
    0,
    0,
    -0.25
  );
  put(card(circle(0, 0, 0.05), 0.02, P('#c9d3df')), 0.13, 2.57, -0.22);
  // the fins: one up and one down at the tail, two little ones by the nose
  const fin = pts => put(card(pts, 0.05, P('#E2803E'), edgeMat), 0, 0, -0.25);
  fin([
    [-1.85, 1.1],
    [-2.3, 1.6],
    [-2.42, 1.52],
    [-2.22, 0.96]
  ]);
  fin([
    [-1.85, 0.42],
    [-2.3, -0.05],
    [-2.42, 0.03],
    [-2.22, 0.56]
  ]);
  put(
    card(
      [
        [1.4, 0.3],
        [1.9, 0.18],
        [1.86, 0.1],
        [1.36, 0.2]
      ],
      0.04,
      P('#E2803E')
    ),
    0,
    0,
    0.07
  );
  // the propeller at the tail: two blades that turn (seen edge on, they wink up and down)
  const prop = new THREE.Group();
  prop.position.set(-2.32, 0.76, -0.25);
  g.add(prop);
  put(card(circle(0, 0, 0.08, 12), 0.05, P('#8F8AA0')), 0, 0, 0.03, prop);
  const blades = [];
  for (const s of [1, -1]) {
    const b = card(
      [
        [-0.06, 0],
        [0.06, 0],
        [0.09, 0.36 * s],
        [-0.03, 0.38 * s]
      ],
      0.03,
      P('#E6B748')
    );
    prop.add(b);
    blades.push(b);
  }
  // the headlight on the nose: a round lamp, glowing when it is lit
  const lampMat = new THREE.MeshBasicMaterial({ color: '#f6e7ad', fog: false });
  put(card(circle(0, 0, 0.17), 0.04, P('#C79A66')), NOSE[0] - 0.08, NOSE[1], 0.02);
  const lamp = put(new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), lampMat), NOSE[0] - 0.06, NOSE[1], 0.07);
  // the round door in the tower, hinged on its left, a wheel on it
  const door = new THREE.Group();
  door.position.set(DOOR[0] - DOOR[2], DOOR[1], 0.06);
  g.add(door);
  put(card(circle(DOOR[2], 0, DOOR[2] * 0.98), 0.03, P('#E6B748'), edgeMat), 0, 0, 0, door);
  const wheel = new THREE.Group();
  wheel.position.set(DOOR[2], 0, 0.04);
  door.add(wheel);
  put(card(circle(0, 0, 0.17, 20), 0.025, P('#8D6A48'), edgeMat, [circle(0, 0, 0.13, 20).reverse()]), 0, 0, 0, wheel);
  for (let k = 0; k < 3; k++) {
    const sp = card(
      [
        [-0.15, -0.018],
        [0.15, -0.018],
        [0.15, 0.018],
        [-0.15, 0.018]
      ],
      0.02,
      P('#8D6A48')
    );
    sp.rotation.z = (k * Math.PI) / 3;
    put(sp, 0, 0, 0.005, wheel);
  }
  put(card(circle(0, 0, 0.04, 10), 0.03, P('#C79A66')), 0, 0, 0.02, wheel);
  let ph = 0;
  return {
    g,
    door,
    wheel,
    prop,
    lamp,
    /** the tower's door open by k (0 shut, 1 wide) */
    open(k) {
      door.rotation.y = -k * 1.8;
    },
    /** the wheel on the door turned to angle a */
    turn(a) {
      wheel.rotation.z = a;
    },
    /** the propeller turning at speed k (0 still) */
    spin(dt, k) {
      ph += dt * k * 14;
      blades.forEach((b, i) => (b.scale.y = Math.cos(ph + i * Math.PI) * 0.85 + (i ? -0.15 : 0.15)));
    },
    /** the headlight lit by k (0 out) */
    light(k) {
      lampMat.color.set(k > 0.05 ? '#fff6cf' : '#c9b98a');
      lamp.scale.setScalar(1 + k * 0.15);
    }
  };
}
