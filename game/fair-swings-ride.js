// How the fair's swing ride is made (fair-swings.js lets it turn and lets her ride). One thing by itself that can stand anywhere: a round floor, a
// striped tower, and a roof with eight chairs on strings. It moves the way a real one does: as it goes faster the roof climbs up the tower and tips
// over a little, so that a wave runs round, and the chairs fly out by themselves, as far as the speed asks. Under the roof is a night sky with stars.
//   theSwings()  -> { root, still, crew, chairs, riders, pose(s), sitter(chair, yaw), moving() }   (`crew`: who sits in it, apart from the rest)
// Everything folded has flat sides; its riders are cards.
import { THREE, slab, card, circlePts, paper, whiteEdge, rng } from './kit.js';
import { standCard } from './cardfield.js';
import { FLIERS } from './fair-swings-cast.js';

const TAU = Math.PI * 2,
  CREAM = '#fff4e2',
  ROSE = '#e8798f',
  GOLD = '#f0bd4c',
  MINT = '#7fcabb',
  SKY = '#7db4de',
  LILAC = '#a98be0',
  ORANGE = '#ee9a5c',
  NIGHT = '#4a5aa0',
  GLOW = o => paper('#ffeeb0', { extra: { emissive: '#ffd36a', emissiveIntensity: o } });
/** the measures: the floor (how far, how high), the strings (where they hang, how long), the roof when it is down, how far it climbs */
export const M = { floor: 2.3, high: 0.2, hang: 1.62, long: 1.9, down: 2.66, climb: 1.45, rim: 2.02, chairs: 8 };
const COLS = [ROSE, SKY, GOLD, LILAC, MINT, ORANGE, SKY, ROSE];

/** folded card: flat pieces, each a list of three or four corners ([x, y, z], anticlockwise from outside), in one mesh */
const fold = (faces, mat) => {
  const pos = [],
    nor = [],
    uv = [],
    A = new THREE.Vector3(),
    B = new THREE.Vector3(),
    N = new THREE.Vector3();
  for (const f of faces) {
    const v = f.map(p => new THREE.Vector3(...p));
    A.subVectors(v[1], v[0]);
    N.crossVectors(A, B.subVectors(v[v.length - 1], v[0])).normalize();
    A.normalize();
    B.crossVectors(N, A);
    for (const t of f.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
      const d = v[t].clone().sub(v[0]);
      pos.push(...v[t].toArray());
      nor.push(...N.toArray());
      uv.push(d.dot(A), d.dot(B));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const on = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
/** a tower of `n` sides whose stripes wind up round it: `cols` by turns, `rows` folds high */
const winding = (g, n, r0, r1, y0, y1, rows, cols, by = 1) => {
  const sets = cols.map(() => []);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const [u, v] = [j / rows, (j + 1) / rows],
        [ru, rv] = [r0 + (r1 - r0) * u, r0 + (r1 - r0) * v],
        [yu, yv] = [y0 + (y1 - y0) * u, y0 + (y1 - y0) * v],
        // (each row a little further round than the one below)
        a = ((i + j * by) / n) * TAU,
        b = a + TAU / n,
        k = (by * TAU) / n;
      sets[Math.floor(i / 3) % cols.length].push([on(ru, a, yu), on(ru, b, yu), on(rv, b + k, yv), on(rv, a + k, yv)]);
    }
  sets.forEach((s, i) => g.add(fold(s, paper(cols[i]))));
};
const star = (r, k = 0.45) => Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * r * (i % 2 ? k : 1), Math.cos((i / 10) * TAU) * r * (i % 2 ? k : 1)]);

export function theSwings() {
  const root = new THREE.Group(),
    still = new THREE.Group(),
    roof = new THREE.Group(),
    crew = new THREE.Group(),
    N = M.chairs;
  root.add(still, roof);

  /* ---------------- the floor, and round the foot of the tower a drum with pictures ---------------- */
  const floor = new THREE.Group();
  still.add(floor);
  floor.add(slab(circlePts(M.floor + 0.14, 5, 48), 0.09, 0.09, paper(GOLD), whiteEdge));
  floor.add(slab(circlePts(M.floor, 6, 48), M.high, 0.11, paper(CREAM), whiteEdge));
  floor.add(slab(circlePts(M.floor - 0.22, 7, 48), M.high + 0.012, 0.012, paper(MINT), whiteEdge));
  // (a compass star lies on it)
  floor.add(slab(Array.from({ length: 32 }, (_, i) => [0, 1].map(k => (k ? Math.cos : Math.sin)((i / 32) * TAU) * (i % 2 ? 1.18 : i % 4 ? 1.55 : 1.92))), M.high + 0.024, 0.012, paper(CREAM), whiteEdge));
  {
    const y0 = M.high,
      n = 8,
      r = 0.78,
      h = 1.06,
      w = r * Math.tan(Math.PI / n);
    still.add(fold(Array.from({ length: n }, (_, i) => [on(r / Math.cos(Math.PI / n), ((i - 0.5) / n) * TAU, y0), on(r / Math.cos(Math.PI / n), ((i + 0.5) / n) * TAU, y0), on(r / Math.cos(Math.PI / n), ((i + 0.5) / n) * TAU, y0 + h), on(r / Math.cos(Math.PI / n), ((i - 0.5) / n) * TAU, y0 + h)]), paper(ROSE))); // prettier-ignore
    still.add(slab(Array.from({ length: n }, (_, i) => [Math.sin(((i + 0.5) / n) * TAU) * 0.95, Math.cos(((i + 0.5) / n) * TAU) * 0.95]).reverse(), y0 + h + 0.07, 0.07, paper(GOLD), whiteEdge));
    for (let i = 0; i < n; i++) {
      const q = new THREE.Group(),
        put = (pts, c, z, y = 0, x = 0, t = 0.03) => {
          const m = card(pts, t, typeof c === 'string' ? paper(c) : c, whiteEdge);
          m.position.set(x, y0 + y, r + z);
          q.add(m);
        },
        arch = k => [[-w * k, 0.1], [w * k, 0.1], [w * k, 0.6], ...Array.from({ length: 9 }, (_, j) => [Math.cos((j / 8) * Math.PI) * w * k, 0.6 + Math.sin((j / 8) * Math.PI) * w * k * 0.95])]; // prettier-ignore
      put(arch(0.84), CREAM, 0.01);
      put(arch(0.7), i % 2 ? NIGHT : SKY, 0.03, 0.03);
      if (i % 2) {
        put(star(0.15), GLOW(0.5), 0.06, 0.58, 0.02);
        put(star(0.06), CREAM, 0.055, 0.32, -0.1);
        put(star(0.05), CREAM, 0.055, 0.8, 0.08);
      } else {
        // a cloud with a swallow over it
        put([[-0.17, 0.2], [0.17, 0.2], [0.2, 0.27], [0.13, 0.34], [0.05, 0.33], [-0.02, 0.4], [-0.12, 0.35], [-0.2, 0.28]], CREAM, 0.06);
        put([[0.16, 0.66], [0.02, 0.62], [-0.02, 0.8], [-0.07, 0.64], [-0.19, 0.6], [-0.1, 0.58], [-0.17, 0.5], [0, 0.55]].reverse(), NIGHT, 0.06);
      }
      q.rotation.y = (i / n) * TAU;
      still.add(q);
    }
  }
  /* ---------------- the tower: stripes that wind up; what comes out of it as the roof climbs is gold and blue ---------------- */
  winding(still, 12, 0.42, 0.34, M.high + 1, M.down + 0.12, 7, [ROSE, CREAM]);
  winding(roof, 12, 0.25, 0.25, -M.climb - 0.35, 0.4, 7, [GOLD, NIGHT], -1);

  /* ---------------- the roof: like a tent, with a scalloped hem and lamps, a gold star on top ---------------- */
  const tent = new THREE.Group();
  roof.add(tent);
  {
    const n = 16,
      R = M.rim,
      rings = [
        [R, 0.05],
        [1.16, 0.46],
        [0.5, 0.98],
        [0.2, 1.42]
      ],
      cols = [ROSE, CREAM, GOLD, CREAM],
      sets = cols.map(() => []),
      night = [];
    for (let i = 0; i < n; i++) {
      const a = ((i - 0.5) / n) * TAU,
        b = ((i + 0.5) / n) * TAU;
      for (let j = 0; j + 1 < rings.length; j++) {
        const [[r, y], [s, z]] = [rings[j], rings[j + 1]];
        sets[i % 4].push([on(r, a, y), on(r, b, y), on(s, b, z), on(s, a, z)]);
      }
      // (inside: a night sky)
      night.push([on(R - 0.03, b, 0.03), on(R - 0.03, a, 0.03), on(0.24, a, 0.42), on(0.24, b, 0.42)]);
      // the hem: a scallop on every side, a lamp between two
      const s = new THREE.Group(),
        h = R * Math.cos(Math.PI / n) * Math.tan(Math.PI / n),
        z = R * Math.cos(Math.PI / n),
        half = k => [[-h * k, 0.02], ...Array.from({ length: 11 }, (_, j) => [-Math.cos((j / 10) * Math.PI) * h * k, -Math.sin((j / 10) * Math.PI) * 0.34 * k]), [h * k, 0.02]], // prettier-ignore
        c = cols[(i + 2) % 4],
        hem = card([[-h, 0.07], ...half(1), [h, 0.07]], 0.045, paper(c), whiteEdge),
        dot = card(circlePts(0.075, 3 + i, 10), 0.02, paper(c === CREAM ? ROSE : CREAM), whiteEdge),
        lamp = card(circlePts(0.085, 5 + i, 10), 0.04, GLOW(0.9), whiteEdge);
      hem.position.z = z;
      dot.position.set(0, -0.09, z + 0.035);
      lamp.position.set(h, 0.03, R + 0.02);
      s.add(hem, dot, lamp);
      s.rotation.y = (i / n) * TAU;
      tent.add(s);
    }
    sets.forEach((s, i) => tent.add(fold(s, paper(cols[i]))));
    tent.add(fold(night, paper(NIGHT, { extra: { emissive: '#34438c', emissiveIntensity: 0.75 } })));
    // its stars, and a ring of lamps round the tower
    const G = rng(5);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU * 3 + G() * 0.4,
        r = 0.62 + ((i * 7) % 26) / 26 * 1.2,
        m = card(star(0.1 + G() * 0.09), 0.012, GLOW(0.8), whiteEdge),
        slope = Math.atan2(0.39, R - 0.27);
      m.position.set(...on(r, a, 0.03 + ((R - r) / (R - 0.27)) * 0.39 - 0.02));
      m.rotation.set(Math.PI / 2 + 0, 0, 0);
      m.rotateOnWorldAxis(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), slope);
      m.castShadow = false;
      tent.add(m);
    }
    for (let i = 0; i < 10; i++) {
      const m = card(circlePts(0.055, 9 + i, 9), 0.03, GLOW(1), whiteEdge);
      m.position.set(...on(0.3, (i / 10) * TAU, 0.3));
      m.rotation.y = (i / 10) * TAU;
      tent.add(m);
    }
    // a small crown of cards, and the star (two, slotted into each other: there from every side)
    for (let i = 0; i < 8; i++) {
      const m = card([[-0.1, 0], [0.1, 0], [0.13, 0.22], [0, 0.34], [-0.13, 0.22]], 0.03, paper(i % 2 ? GOLD : MINT), whiteEdge);
      m.position.set(...on(0.23, (i / 8) * TAU, 1.34));
      m.rotation.set(0.16, (i / 8) * TAU, 0, 'YXZ');
      tent.add(m);
    }
    for (const r of [0, Math.PI / 2]) {
      const pole = card([[-0.03, 0], [0.03, 0], [0.03, 0.4], [-0.03, 0.4]], 0.06, paper(CREAM)),
        s = card(star(0.32), 0.05, GLOW(0.6), whiteEdge);
      pole.position.y = 1.4;
      s.position.y = 1.98;
      pole.rotation.y = s.rotation.y = r;
      tent.add(pole, s);
    }
  }

  /* ---------------- the chairs, and their strings (all of them in one go) ---------------- */
  const chairs = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(),
      c = paper(COLS[i]),
      seat = slab([[-0.2, -0.26], [0.17, -0.26], [0.23, -0.18], [0.23, 0.18], [0.17, 0.26], [-0.2, 0.26]], 0, 0.06, c, whiteEdge),
      // (its back: a shell, across the way it goes)
      back = card([[-0.25, -0.03], [0.25, -0.03], [0.28, 0.1], ...Array.from({ length: 13 }, (_, j) => [Math.cos((j / 12) * Math.PI) * 0.27, 0.13 + Math.sin((j / 12) * Math.PI) * 0.1 + Math.abs(Math.sin((j / 12) * Math.PI * 3)) * 0.04]), [-0.28, 0.1]], 0.05, c, whiteEdge), // prettier-ignore
      dot = card(star(0.075), 0.02, paper(CREAM), whiteEdge),
      dot2 = dot.clone();
    back.position.x = -0.2;
    back.rotation.y = Math.PI / 2;
    back.rotation.order = 'YXZ';
    dot.rotation.y = dot2.rotation.y = Math.PI / 2;
    dot.position.set(-0.165, 0.13, 0);
    dot2.position.set(-0.235, 0.13, 0);
    g.add(seat, back, dot, dot2);
    root.add(g);
    return { g, sit: new THREE.Vector3(), up: new THREE.Vector3(), a: 0 };
  });
  const strings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 1, 0.022), paper('#f6ead2'), N * 4);
  strings.castShadow = true;
  strings.frustumCulled = false;
  root.add(strings);

  /* ---------------- who sits in it already ---------------- */
  const riders = FLIERS.map((D, i) => {
    const g = new THREE.Group(),
      k = D.size / D.h,
      cards = [0, 1, 2, 3].map(f => {
        const m = standCard({ w: D.w, h: D.h, draw: q => D.draw(q, f) }, D.size, 2);
        m.position.set(-(D.at[0] - D.w / 2) * k, -(D.h - D.at[1]) * k, 0);
        m.visible = !f;
        g.add(m);
        return m;
      });
    crew.add(g);
    return { g, cards, D, chair: [3, 5, 6][i], f: 0 };
  });

  const spin = new THREE.Quaternion(),
    tip = new THREE.Quaternion(),
    [X, Y, Z, A, B, C, D, E] = Array.from({ length: 8 }, () => new THREE.Vector3()),
    m4 = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0),
    turnQ = new THREE.Quaternion();
  /** where it is: `turn`; `out` how far the chairs fly out (an angle), `rise` how far the roof is up (0 .. 1), `tilt` how far it tips over and
   *  `round` to which side; `twirl` [an angle for every chair]; `t` seconds; `cam` (x, z) -> the way to the camera there */
  const pose = ({ turn = 0, out = 0, rise = 0, tilt = 0, round = 0, twirl = [], t = 0, cam = () => 0 }) => {
    spin.setFromAxisAngle(UP, turn);
    tip.setFromAxisAngle(A.set(Math.cos(round), 0, -Math.sin(round)), tilt);
    roof.position.y = M.down + rise * M.climb;
    tent.quaternion.copy(tip).multiply(spin);
    roof.children.forEach(c => c !== tent && (c.rotation.y = turn));
    chairs.forEach((c, i) => {
      const a = turn + (i / N) * TAU,
        // (each hangs a little by itself)
        o = out + Math.sin(t * 1.9 + i * 2.1) * 0.02,
        s = Math.sin(a),
        k = Math.cos(a),
        w = twirl[i] || 0;
      c.a = a;
      D.set(s * M.hang, 0, k * M.hang).applyQuaternion(tip);
      D.y += roof.position.y;
      // along the string, up
      Y.set(-s * Math.sin(o), Math.cos(o), -k * Math.sin(o));
      X.set(k, 0, -s);
      Z.crossVectors(X, Y);
      c.sit.copy(D).addScaledVector(Y, -M.long);
      c.up.copy(Y);
      m4.makeBasis(X, Y, Z);
      c.g.quaternion.setFromRotationMatrix(m4).multiply(turnQ.setFromAxisAngle(UP, w));
      c.g.position.copy(c.sit);
      // four strings, from two points under the hem to the corners of the seat
      for (let j = 0; j < 4; j++) {
        const x = j % 2 ? 0.17 : -0.17,
          z = j < 2 ? 0.24 : -0.24;
        A.copy(D).addScaledVector(Z, z * 0.55);
        B.set(x, 0, z).applyQuaternion(c.g.quaternion).add(c.sit);
        C.subVectors(A, B);
        const l = C.length();
        q4.setFromUnitVectors(UP, C.normalize());
        E.addVectors(A, B).multiplyScalar(0.5);
        strings.setMatrixAt(i * 4 + j, m4.compose(E, q4, B.set(1, l, 1)));
      }
    });
    strings.instanceMatrix.needsUpdate = true;
    for (const r of riders) {
      const c = chairs[r.chair];
      place(r.g, c, cam, r.D.under ? -0.07 : 0.01, twirl[r.chair]);
      const f = out < 0.2 ? 0 : out < 0.5 ? 1 : 2 + (Math.floor(t * (r.D.under ? 3 : 4.5) + r.chair) % 2);
      if (f !== r.f) {
        r.cards[r.f].visible = false;
        r.cards[(r.f = f)].visible = true;
      }
    }
  };
  /** how somebody with a front and a back (a girl) sits on chair `c`, seen from `yaw`: where her seat is, how she leans, and which side of her shows.
   *  Seen from the front or from behind she sits on the edge of it, so that her legs hang down before it and not through it */
  const sitter = (c, yaw, w = 0) => {
    const a = c.a + w - yaw,
      k = Math.cos(a),
      s = Math.sin(a),
      edge = 0.27 * Math.abs(s);
    return {
      at: c.sit.clone().addScaledVector(A.set(1, 0, 0).applyQuaternion(c.g.quaternion), edge).addScaledVector(c.up, 0.01),
      lean: leanOf(c, yaw),
      view: Math.abs(k) > 0.5 ? 'side' : s > 0 ? 'back' : 'front',
      face: k < 0 ? -1 : 1
    };
  };
  const leanOf = (c, yaw) => Math.asin(Math.max(-1, Math.min(1, -c.up.x * Math.cos(yaw) + c.up.z * Math.sin(yaw))));
  /** a card on chair `c`: turned to the camera, leaning as the chair does, and thin for a moment where it turns round */
  const place = (g, c, cam, up, w = 0) => {
    const yaw = cam(c.sit.x, c.sit.z),
      k = Math.cos(c.a + (w || 0) - yaw),
      lean = leanOf(c, yaw);
    g.position.copy(c.sit).addScaledVector(c.up, up);
    g.rotation.set(0, yaw, lean, 'YXZ');
    g.scale.x = (k < 0 ? -1 : 1) * Math.max(0.3, Math.min(1, Math.abs(k) * 2.2));
  };
  return {
    root,
    still,
    tent,
    crew,
    chairs,
    strings,
    riders,
    pose,
    sitter,
    /** what `pose` puts somewhere, for a twin of the ride that has to follow */
    moving: () => [roof, ...roof.children, ...chairs.map(c => c.g)]
  };
}
