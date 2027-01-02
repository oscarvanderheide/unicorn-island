// The last parcel at the station (docs/islands/regenboog-fair-plan.md, step 16): their own boat, wrapped up in the paper she made herself. Whoever sees it sees at
// once what is in it: the paper lies round the boat's own shape, stern, belly, swept up bow and all, and even the little pennant is wrapped. One purple ribbon
// goes round its middle, with a bow as big as her head, and its two long ends hang down the steps, one for each sister.
//   const wrap = boatWrap(S, fair, floorAt)     wrap.g: the parcel, its own x along the boat, its foot at y = 0
//   wrap.tug(n)                                  n pulls at the ribbon so far (0 to 3): the paper gives a little more each time
//   wrap.open(s)                                 s seconds since it sprang open, or less than 0: closed
//   wrap.ends(hands, k)                          the ribbon's two ends: lying on the steps (k 0) or in two hands ([[x, y, z], [x, y, z]], the set's measure; k 1)
import { THREE, card, paper, whiteEdge, circlePts } from './kit.js';
import { atStation } from './fair-track.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  VIOLET = '#8a5fd0',
  // from the stern to the bow: [along, half as wide, the belly's underside, the edge]
  RIBS = [
    [-1.44, 0.44, 0.06, 0.84],
    [-1.36, 0.51, 0.0, 0.82],
    [-1.0, 0.55, 0.0, 0.77],
    [-0.55, 0.56, 0.0, 0.74],
    [-0.1, 0.56, 0.0, 0.73],
    [0.35, 0.55, 0.0, 0.74],
    [0.76, 0.5, 0.01, 0.78],
    [1.08, 0.37, 0.08, 0.86],
    [1.36, 0.2, 0.22, 0.97],
    [1.58, 0.05, 0.42, 1.1],
    [1.66, 0.015, 0.62, 1.16]
  ],
  // (how much larger her prints are on it than on the sheet: as on the two parcels of the surprise)
  LARGE = 1.6,
  MIDDLE = -0.1;

export function boatWrap(S, fair, floorAt) {
  const g = new THREE.Group(),
    rnd = i => Math.sin(i * 127.1 + 3.7) * 0.5 + Math.sin(i * 311.7) * 0.5,
    ribbon = paper(VIOLET, { side: THREE.DoubleSide });
  /** a sheet folded over rows of points: rows[i][j] = [x, y, z]; every fold stays a crisp one */
  const sheet = (rows, mat) => {
    const v = [],
      uv = [];
    // (how far each point is along its row, for the prints)
    const far = rows.map(r => {
      const l = [0];
      for (let j = 1; j < r.length; j++) l.push(l[j - 1] + Math.hypot(...r[j].map((q, n) => q - r[j - 1][n])));
      return l;
    });
    const at = (i, j) => {
      v.push(...rows[i][j]);
      uv.push((rows[i][j][0] + 2) / LARGE, far[i][j] / LARGE);
    };
    for (let i = 0; i + 1 < rows.length; i++)
      for (let j = 0; j + 1 < rows[i].length; j++) {
        // (the fold across it now one way, now the other)
        const q = (i + j) % 2 ? [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]] : [[i, j], [i + 1, j], [i, j + 1], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        for (const [a, b] of q) at(a, b);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  // --- the two sides, each falling open round its lower edge
  const side = s => {
    const hinge = new THREE.Group(),
      rib = ([x, w, b, r], i, out = 0) => [
        [x, b, s * (w * 0.68 + out) - s * 0.36],
        [x, b + (r - b) * 0.45 + rnd(i) * 0.02, s * (w * 0.96 + rnd(i + 20) * 0.018 + out) - s * 0.36],
        [x, r, s * (w + out) - s * 0.36]
      ];
    hinge.position.z = s * 0.36;
    hinge.add(sheet(RIBS.map((q, i) => rib(q, i)), fair.storySheet));
    // (the ribbon down over it)
    const at = RIBS[4];
    hinge.add(sheet([-0.11, 0.11].map(dx => rib([MIDDLE + dx, ...at.slice(1)], 4, 0.022)), ribbon));
    g.add(hinge);
    return hinge;
  };
  const sides = [side(1), side(-1)];
  // --- the paper over the top, in two halves: a little hollow between the edges, with the benches to be felt under it
  const over = (from, to) => {
    const half = new THREE.Group();
    half.add(
      sheet(
        RIBS.slice(from, to).map(([x, w, , r], i) =>
          [1, 0.5, 0, -0.5, -1].map((k, j) => [x, r + (Math.abs(k) === 1 ? 0 : 0.05 + 0.025 * rnd(from * 5 + i * 5 + j)) * Math.min(1, w * 4), k * w])
        ),
        fair.storySheet
      )
    );
    g.add(half);
    return half;
  };
  const back = over(0, 5),
    front = over(4, RIBS.length);
  // the stern
  {
    const [x, w, b, r] = RIBS[0];
    back.add(sheet([-1, 0, 1].map(k => [[x - (k ? 0 : 0.02), b, k * w * 0.68], [x - (k ? 0 : 0.03), r, k * w]]), fair.storySheet));
  }
  // the pennant at the bow, wrapped tight as well, with a turn of ribbon round its stick
  {
    const m = fair.wrap([[-0.045, 0], [0.045, 0], [0.05, 0.72], [-0.02, 0.76], [-0.52, 0.6], [-0.54, 0.54], [-0.05, 0.38]], 0.06);
    m.position.set(1.24, 0.82, 0);
    front.add(m);
    const t = card([[-0.075, 0.1], [0.075, 0.1], [0.075, 0.19], [-0.075, 0.19]], 0.1, paper(VIOLET), whiteEdge);
    t.position.copy(m.position);
    front.add(t);
  }
  // --- the bow on top
  const bow = new THREE.Group();
  {
    const loop = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [0.36 + Math.cos(a) * 0.36, 0.27 + Math.sin(a) * (0.14 + 0.1 * (1 + Math.cos(a)))];
    });
    for (const s of [0, Math.PI]) {
      const m = card(loop, 0.1, paper(VIOLET), whiteEdge);
      m.rotation.y = s;
      m.position.z = s ? 0.01 : 0;
      bow.add(m);
    }
    const knot = card(circlePts(0.14, 41), 0.18, paper('#a67be4'), whiteEdge);
    knot.position.y = 0.27;
    bow.add(knot);
    const r = RIBS[4][3],
      w = RIBS[4][1];
    const band = sheet([-0.11, 0.11].map(dx => [1, 0.5, 0, -0.5, -1].map(k => [dx, (Math.abs(k) === 1 ? 0.015 : 0.09) - 0.05, k * (w + 0.02)])), ribbon);
    bow.add(band);
    bow.position.set(MIDDLE, r + 0.05, 0);
    g.add(bow);
  }
  // --- its two long ends, over the edge of the boat, over the boards and down the steps
  const N = 44,
    WIDE = 0.085,
    tails = [-1, 1].map(s => {
      const geo = new THREE.BufferGeometry(),
        pos = new Float32Array((N + 1) * 6),
        index = [];
      for (let i = 0; i < N; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(index);
      const m = new THREE.Mesh(geo, ribbon);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.userData.live = m.userData.walkIn = true;
      m.raycast = () => {};
      // (where it lies: from the edge of the boat towards us, winding a little, to its end on the ground)
      const lies = Array.from({ length: N + 1 }, (_, i) => {
        const k = i / N,
          b = 0.58 + k * 3.3,
          a = MIDDLE + s * (0.05 + 0.95 * ease(k * 1.15)) + Math.sin(k * 11 + s) * 0.07 * Math.min(1, k * 4),
          [x, z] = atStation(a, b);
        return [x, 0, z, a, b];
      });
      return { m, pos, geo, lies, s };
    });
  let shown = null;
  const ends = (hands, k = 0, from = 1.42) => {
    const key = k ? null : 'lies' + from;
    if (key && key === shown) return;
    shown = key;
    tails.forEach(({ pos, geo, lies, s }, n) => {
      const [kx, kz] = atStation(MIDDLE + s * 0.06, 0.58),
        c = lies.map(([x, , z, , b], i) => {
          const u = i / N,
            fall = ease((b - 0.58) / 0.22),
            low = from * (1 - fall) + (Math.max(floorAt(b), floorAt(b - 0.13)) + 0.035) * fall;
          if (!k || !hands[n]) return [x, low, z];
          const [hx, hy, hz] = hands[n],
            // (taut, with only a little sag in it)
            t = [kx + (hx - kx) * u, from + (hy - from) * u - Math.sin(u * Math.PI) * 0.1, kz + (hz - kz) * u];
          return [x + (t[0] - x) * k, low + (t[1] - low) * k, z + (t[2] - z) * k];
        });
      c.forEach((p, i) => {
        const q = c[Math.min(N, i + 1)],
          o = c[Math.max(0, i - 1)],
          dx = q[0] - o[0],
          dz = q[2] - o[2],
          l = Math.hypot(dx, dz) || 1;
        pos.set([p[0] - (dz / l) * WIDE, p[1], p[2] + (dx / l) * WIDE, p[0] + (dz / l) * WIDE, p[1], p[2] - (dx / l) * WIDE], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    });
  };
  ends([], 0);
  let given = 0;
  return {
    g,
    tails: tails.map(q => q.m),
    ends,
    tug: n => (given = n),
    open(s) {
      const k = s < 0 ? 0 : ease((s - 0.05) / 0.7),
        gone = s < 0 ? 0 : ease((s - 0.45) / 0.6);
      // (each pull and the paper stands off a little more)
      sides.forEach((h, i) => {
        h.rotation.x = (i ? -1 : 1) * (0.05 * given + 1.15 * k);
        h.scale.setScalar(Math.max(0.01, 1 - (s < 0 ? 0 : ease((s - 0.3) / 0.45))));
      });
      for (const [q, d] of [[back, -1], [front, 1]]) {
        q.position.set(d * (0.02 * given + 0.9 * k), 0.025 * given + 1.5 * Math.sin(k * 1.9), 0);
        q.rotation.z = d * (0.02 * given - 0.8 * k);
        q.scale.setScalar(Math.max(0.01, 1 - gone));
      }
      bow.position.y = RIBS[4][3] + 0.05 + 0.03 * given + 2.4 * Math.sin(Math.min(1, Math.max(0, s) / 1.1) * Math.PI * 0.6);
      bow.rotation.y = Math.max(0, s) * 3;
      bow.scale.setScalar(s < 0 ? 1 - 0.07 * given : Math.max(0.01, 1 - ease((s - 0.3) / 0.7)));
    }
  };
}
