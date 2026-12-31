// The boardwalk along the sea, on the garden's west side (docs/islands/regenboog-garden.md): planks over the water on posts, wide enough to run on, with a round
// look-out at its north end. The jetty leaves it halfway (set-regenboog.js). Every plank runs on over the shore, so that there is no water between it and the garden.
// On it a low rope on the sea's side, open at the jetty, one bench, and small lanterns on some of its posts. The look-out is open floor, but for the bench at its back. No other railing or posts.
import { THREE, slab, card, blob, paper, whiteEdge, circlePts } from './kit.js';
import { lanternHead, lanternGlass, LANTERN_FOOT } from './props.js';

const SEA = -58.4,
  // where the planks end on the garden's side, at least
  LAND = -55.2,
  FROM = 10.8,
  TO = 25.2,
  STEP = 0.42,
  TOP = 0.05,
  OUT = [-57.0, 10.6],
  // how far from the planks' edge she stays: there is the rope
  ROPE = 0.45,
  WOOD = ['#e0ab70', '#d79c5f'],
  PLUM = '#4a3550',
  CREAM = '#fff4e2',
  BLUE = '#86bfe2';
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1]
];

/** `sand`: the island's outline. Before the island's own ground: the first floor that holds a spot counts */
export function boardwalk(S, fair, sand) {
  const { root } = S;
  /** where the shore lies at `z` */
  const shoreAt = z => {
    let west = 0;
    sand.forEach(([a, b], i) => {
      const [c, d] = sand[(i + 1) % sand.length];
      if (b < z !== d < z) west = Math.min(west, a + ((c - a) * (z - b)) / (d - b));
    });
    return west;
  };

  const edge = [];
  for (let z = FROM, i = 0; z < TO - 0.1; z += STEP, i++) {
    const x = Math.max(LAND, shoreAt(z) + 0.2, shoreAt(z + STEP) + 0.2);
    root.add(
      slab(
        [
          [SEA, z],
          [x, z],
          [x, z + STEP - 0.04],
          [SEA, z + STEP - 0.04]
        ],
        TOP,
        0.08,
        paper(WOOD[i % 2]),
        whiteEdge
      )
    );
    edge.push([x + 0.2, z]);
  }
  S.floor(TOP, [[SEA + ROPE, FROM], ...edge, [edge.at(-1)[0], TO - 0.15], [SEA + ROPE, TO - 0.15]]).tread = 'wood';

  /* ---------------- the look-out ---------------- */
  root.add(slab(blob(...OUT, 2, 1.9, 5, 40, 0), TOP + 0.005, 0.09, paper('#eab97f'), whiteEdge));
  const ring = r => circlePts(r, 9, 40).map(([x, z]) => [OUT[0] + x, OUT[1] + z]);
  root.add(slab(ring(1.4), TOP + 0.012, 0.02, paper('#fbe3c8'), whiteEdge, [ring(1.25).reverse()]));
  S.floor(TOP, blob(...OUT, 2, 1.9, 5, 40, 0), ROPE).tread = 'wood';

  /* ---------------- the posts it stands on ---------------- */
  for (const z of [13, 16, 22.8]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 8), paper('#8d6a48'));
    m.position.set(SEA + 0.15, TOP - 0.78, z);
    m.castShadow = true;
    root.add(m);
  }

  /* ---------------- what stands on it ---------------- */
  const things = new THREE.Group(),
    low = new THREE.Group();
  // (she stops before the rope by the floor's edge)
  low.userData.walkIn = true;
  const place = (parent, x, z, turn = 0) => {
    const q = new THREE.Group();
    q.position.set(x, TOP, z);
    q.rotation.y = turn;
    parent.add(q);
    return q;
  };
  const put = (q, pts, col, { x = 0, y = 0, z = 0, t = 0.06, mat = null } = {}) => {
    const m = card(pts, t, mat || paper(col), whiteEdge);
    m.position.set(x, y, z);
    q.add(m);
  };
  const solid = (q, geo, col) => {
    const m = new THREE.Mesh(geo, paper(col));
    m.castShadow = m.receiveShadow = true;
    q.add(m);
    return m;
  };

  /** a rope that hangs a little between short posts, along `line` */
  const rope = line =>
    line.forEach(([x, z], i) => {
      const q = place(low, x, z);
      put(q, box(-0.08, 0, 0.08, 0.46), '#b98a5c', { t: 0.16 });
      put(q, box(-0.1, 0, 0.1, 0.08), CREAM, { y: 0.42, t: 0.18 });
      if (!i) return;
      const [a, b] = line[i - 1],
        at = (u, v, y) => new THREE.Vector3(u, TOP + y, v);
      solid(
        low,
        new THREE.TubeGeometry(
          new THREE.QuadraticBezierCurve3(at(a, b, 0.38), at((a + x) / 2, (b + z) / 2, 0.12), at(x, z, 0.38)),
          8,
          0.028,
          5
        ),
        CREAM
      );
    });
  const straight = (z0, z1, n) => Array.from({ length: n + 1 }, (_, i) => [SEA + 0.12, z0 + ((z1 - z0) * i) / n]);
  const north = straight(12.5, 18.8, 3),
    south = straight(21.2, 25, 2);
  rope(north);
  rope(south);
  // (round the look-out: from the planks round its sea side to the shore)
  const round = Array.from({ length: 5 }, (_, i) => {
      const a = ((165 + i * 42) * Math.PI) / 180;
      return [OUT[0] + Math.cos(a) * 1.82, OUT[1] + Math.sin(a) * 1.73];
    }),
    // (none at the jetty's near corner: it would stand before whoever waits there)
    LIT = [round[0], round[4], north[1], north[3], south[1], south[2]];
  rope(round);

  // the bench: at the back of the look-out, straight along its rope, so that one sees at once what it is, and from it the whole boardwalk and the sea
  {
    const q = place(things, OUT[0], OUT[1] - 1.12);
    for (const x of [-0.62, 0.62]) {
      // (a leg before, and one behind that goes on up: it holds the back)
      put(q, box(-0.05, 0, 0.05, 0.36), PLUM, { x, z: 0.15, t: 0.08 });
      put(q, box(-0.05, 0, 0.05, 0.88), PLUM, { x, z: -0.2, t: 0.08 });
      // (an arm to lean on)
      put(q, box(-0.04, 0.36, 0.04, 0.56), PLUM, { x, z: 0.15, t: 0.07 });
      solid(q, new THREE.BoxGeometry(0.11, 0.05, 0.44), CREAM).position.set(x, 0.58, -0.02);
    }
    for (const z of [-0.09, 0.1]) solid(q, new THREE.BoxGeometry(1.5, 0.06, 0.17), BLUE).position.set(0, 0.38, z);
    for (const y of [0.5, 0.7]) put(q, box(-0.75, 0, 0.75, 0.15), BLUE, { y, z: -0.13 });
  }
  // small lanterns on some of the rope's posts, the village's lamp without its post: low, so that none ever stands before her, or before the cart that comes home
  // behind the look-out
  const glass = lanternGlass();
  for (const [x, z] of LIT) {
    const q = place(low, x, z);
    q.position.y += 0.5 - LANTERN_FOOT;
    lanternHead(q, glass);
  }

  for (const g of [things, low]) {
    const w = fair.twin(g);
    for (const q of [g, w]) {
      root.add(q);
      S.glue(q);
    }
  }

  /* ---------------- the lamps' light on the planks ---------------- */
  const light = new THREE.Group();
  for (const [x, z] of [
    [-57.0, 10.9],
    [-57.7, 19.6]
  ])
    for (const [r, o, c] of [
      [1, 0.3, '#ffcf6b'],
      [0.6, 0.36, '#ffe19a']
    ]) {
      const m = new THREE.Mesh(
        slab(blob(x, z, r, r * 0.86, 60, 26, 0.04), TOP + 0.02, 0.002, whiteEdge, whiteEdge).geometry,
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })
      );
      m.position.y = (1 - r) * 0.01;
      light.add(m);
    }
  light.userData.live = true;
  root.add(light);
  return {
    step() {
      light.visible = !fair.white() && S.eve() > 0.3;
      glass.emissiveIntensity = light.visible ? 1.6 : 0;
    }
  };
}
