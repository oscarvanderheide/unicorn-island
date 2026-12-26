// The boardwalk along the sea, on the garden's west side (docs/islands/regenboog-garden.md): planks over the water on posts, wide enough to run on, with a round
// look-out at its north end. The jetty leaves it halfway (set-regenboog.js). Every plank runs on over the shore, so that there is no water between it and the garden.
import { THREE, slab, blob, paper, whiteEdge, circlePts } from './kit.js';

const SEA = -51.8,
  // where the planks end on the garden's side, at least
  LAND = -49.0,
  FROM = 4.4,
  TO = 25.2,
  STEP = 0.42,
  TOP = 0.05,
  OUT = [-50.6, 4.0],
  WOOD = ['#e0ab70', '#d79c5f'];

/** `sand`: the island's outline. Before the island's own ground: the first floor that holds a spot counts */
export function boardwalk(S, sand) {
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
  S.floor(TOP, [[SEA + 0.15, FROM], ...edge, [edge.at(-1)[0], TO - 0.15], [SEA + 0.15, TO - 0.15]]);

  /* ---------------- the look-out ---------------- */
  root.add(slab(blob(...OUT, 2, 1.9, 5, 40, 0), TOP + 0.005, 0.09, paper('#eab97f'), whiteEdge));
  const ring = r => circlePts(r, 9, 40).map(([x, z]) => [OUT[0] + x, OUT[1] + z]);
  root.add(slab(ring(1.4), TOP + 0.012, 0.02, paper('#fbe3c8'), whiteEdge, [ring(1.25).reverse()]));
  S.floor(TOP, blob(...OUT, 2, 1.9, 5, 40, 0), 0.2);

  /* ---------------- the posts it stands on ---------------- */
  for (const z of [5.5, 9, 12.5, 16, 22.8]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 8), paper('#8d6a48'));
    m.position.set(SEA + 0.15, TOP - 0.78, z);
    m.castShadow = true;
    root.add(m);
  }
}
