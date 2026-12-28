// The village's greenhouse (docs/islands/dorp-market-garden-plan.md, 2026-12-22): a white wooden frame with panes, its gable
// with the wide door towards the path. Inside, along the back, odd flowers in pots; in the open door the flower table, with
// its sheets of paper and a flower lying half made. A tap on any of it: she walks up to the table and makes a flower
// (flowertable.js); it is in her hand when she steps away.
import { THREE, paper, card, slab, blob, edgeMat, whiteEdge } from './kit.js';
import { openFlowerTable } from './flowertable.js';
import { inHand, headOf, paperOf, STALK, PAPERS, TRAY, FIRST } from './ownflower.js';

const box = (w, h, d, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  q.castShadow = q.receiveShadow = true;
  return q;
};

/** (x, z): the middle of its front, on the ground y; o: { bunch, onMade } */
export function greenhouse(S, x, z, y, o) {
  const g = new THREE.Group(),
    W = 3.5,
    D = 2.1,
    H = 1.32,
    TOP = 2.35,
    DOOR = 1.16,
    wood = paper('#f6efe2'),
    sill = paper('#b98a5a'),
    glass = new THREE.MeshBasicMaterial({
      color: '#d6eeee',
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (m, px, py, pz, rz = 0) => {
    m.position.set(px, py, pz);
    m.rotation.z = rz;
    g.add(m);
    return m;
  };
  const pane = pts => {
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)))),
      glass
    );
    m.userData.live = true;
    m.renderOrder = 3;
    return m;
  };
  const roofAt = px => H + (TOP - H) * (1 - Math.abs(px) / (W / 2)),
    slope = Math.atan2(TOP - H, W / 2),
    len = Math.hypot(W / 2, TOP - H);

  // a stone-coloured floor, and a low wooden plinth round it, open at the door
  add(slab(blob(0, -D / 2, W / 2 + 0.12, D / 2 + 0.14, 5, 4, 0), 0.03, 0.03, paper('#e2d6bd'), edgeMat), 0, 0, 0);
  for (const s of [-1, 1]) add(box((W - DOOR) / 2, 0.3, 0.07, sill), (s * (W + DOOR)) / 4, 0.15, 0);
  for (const s of [-1, 1]) add(box(0.07, 0.3, D, sill), (s * W) / 2, 0.15, -D / 2);
  add(box(W, 0.3, 0.07, sill), 0, 0.15, -D);

  // the two gables, back and front: posts up to the roof, a beam at the height of the walls, panes between
  for (const [pz, front] of [
    [-D, false],
    [0, true]
  ]) {
    for (const px of [-W / 2, -W / 2 + 0.58, -DOOR / 2, DOOR / 2, W / 2 - 0.58, W / 2]) {
      const h = roofAt(px);
      add(box(0.06, h, 0.06, wood), px, h / 2, pz);
    }
    add(box(W, 0.06, 0.06, wood), 0, H, pz);
    add(box(0.05, TOP - H, 0.05, wood), 0, (TOP + H) / 2, pz);
    for (const s of [-1, 1]) add(box(len + 0.16, 0.09, 0.1, wood), (s * W) / 4, (H + TOP) / 2 + 0.02, pz, -s * slope);
    const a = pane([
      [-W / 2, 0.3],
      [-DOOR / 2, 0.3],
      [-DOOR / 2, H],
      [DOOR / 2, H],
      [DOOR / 2, 0.3],
      [W / 2, 0.3],
      [W / 2, H],
      [0, TOP],
      [-W / 2, H]
    ]);
    add(a, 0, 0, pz + (front ? 0.01 : -0.01));
    if (!front) {
      add(
        pane([
          [-DOOR / 2, 0.3],
          [DOOR / 2, 0.3],
          [DOOR / 2, H],
          [-DOOR / 2, H]
        ]),
        0,
        0,
        pz - 0.01
      );
    }
  }
  // the sides and the roof, with their bars
  for (const s of [-1, 1]) {
    const side = pane([
      [0, 0.3],
      [D, 0.3],
      [D, H],
      [0, H]
    ]);
    side.rotation.y = Math.PI / 2;
    side.position.set((s * W) / 2, 0, 0);
    g.add(side);
    add(box(0.07, 0.07, D + 0.1, wood), (s * W) / 2, H, -D / 2);
    for (const pz of [-D / 3, (-2 * D) / 3]) {
      add(box(0.05, H, 0.05, wood), (s * W) / 2, H / 2, pz);
      add(box(len, 0.05, 0.05, wood), (s * W) / 4, (H + TOP) / 2, pz, -s * slope);
    }
    const r = pane([
      [-len / 2, 0],
      [len / 2, 0],
      [len / 2, D],
      [-len / 2, D]
    ]);
    const lean = new THREE.Group();
    lean.position.set((s * W) / 4, (H + TOP) / 2, 0);
    lean.rotation.z = -s * slope;
    r.rotation.x = -Math.PI / 2;
    lean.add(r);
    g.add(lean);
  }
  add(box(0.09, 0.09, D + 0.2, wood), 0, TOP + 0.03, -D / 2);
  // the doors stand open, folded back against the front
  for (const s of [-1, 1]) {
    const d = card(
      [
        [-0.27, 0],
        [0.27, 0],
        [0.27, H - 0.08],
        [-0.27, H - 0.08]
      ],
      0.04,
      paper('#7fb8ae'),
      whiteEdge,
      [
        [
          [-0.18, 0.45],
          [-0.18, H - 0.2],
          [0.18, H - 0.2],
          [0.18, 0.45]
        ]
      ]
    );
    d.position.set(s * (DOOR / 2 + 0.31), 0.03, 0.09);
    g.add(d);
  }

  // inside: a bench along the back with pots of odd flowers
  const pot = (px, py, pz, kind, tall, size) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.15, 12), paper('#d08259'));
    p.castShadow = true;
    add(p, px, py + 0.075, pz);
    const s = paperOf('steel', STALK),
      h = paperOf('kop|' + kind, headOf(kind), 1.4),
      st = new THREE.Mesh(new THREE.PlaneGeometry((tall * STALK.w) / STALK.h, tall).translate(0, tall / 2, 0), s.mat),
      hd = new THREE.Mesh(new THREE.PlaneGeometry(size, size), h.mat);
    st.customDepthMaterial = s.depth;
    hd.customDepthMaterial = h.depth;
    st.userData.live = hd.userData.live = true;
    add(st, px, py + 0.12, pz);
    add(hd, px, py + 0.12 + tall, pz + 0.02);
    return hd;
  };
  add(box(W - 0.3, 0.05, 0.42, sill), 0, 0.62, -D + 0.32);
  for (const px of [-1.45, -0.5, 0.5, 1.45]) add(box(0.05, 0.6, 0.05, sill), px, 0.3, -D + 0.2);
  const heads = [
    pot(-1.3, 0.645, -D + 0.32, 'eigen|5.4.0.110|1.3.0.100|0', 0.42, 0.52),
    pot(-0.72, 0.645, -D + 0.34, 'eigen|2.0.0.100|3', 0.3, 0.46),
    pot(0.72, 0.645, -D + 0.34, 'eigen|6.6.0.115|0.7.0.100|1', 0.36, 0.5),
    pot(1.3, 0.645, -D + 0.32, 'eigen|7.2.0.100|1.3.0.100|0', 0.46, 0.54)
  ];
  // the table in the door
  const TZ = -0.42;
  add(box(1.0, 0.06, 0.56, paper('#c99b68')), 0, 0.56, TZ);
  for (const px of [-0.43, 0.43]) for (const pz of [-0.2, 0.2]) add(box(0.05, 0.54, 0.05, sill), px, 0.27, TZ + pz);
  [3, 5, 1, 4].forEach((c, i) => {
    const q = box(0.2, 0.012, 0.15, paper(PAPERS[c]));
    q.rotation.y = 0.2 - i * 0.16;
    q.position.set(-0.32 + (i % 2) * 0.07, 0.6 + i * 0.013, TZ + 0.1 - (i % 2) * 0.05);
    g.add(q);
  });
  const lying = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    paperOf('kop|eigen|1.0.0.100|3', headOf('eigen|1.0.0.100|3'), 1.4).mat
  );
  lying.userData.live = true;
  lying.rotation.x = -0.95;
  lying.position.set(0.16, 0.71, TZ + 0.06);
  g.add(lying);

  S.wall(x, z - D / 2, W / 2 + 0.06, D / 2 + 0.06);

  const at = S.at([x, z + 0.62]);
  let open = null,
    made = 0,
    wob = 0;
  const kinds = () => Math.min(TRAY.length, FIRST + ((S.gear.tuin && S.gear.tuin.shapes) || 0));
  const work = () => {
    if (S.playing() || open) return;
    wob = 1;
    S.walkThen(
      at[0],
      at[1],
      () => {
        if (open || S.playing()) return;
        S.faceTo(...S.at([x, z - 1]));
        const n = kinds(),
          was = Math.max(FIRST, (S.gear.tuin && S.gear.tuin.known) || 0),
          fresh = [];
        for (let i = was; i < n; i++) fresh.push(i);
        if (fresh.length) {
          S.gear.tuin = { ...S.gear.tuin, known: n };
          S.save();
        }
        open = openFlowerTable({
          sfx: S.sfx,
          petals: n,
          fresh,
          done(w) {
            made++;
            const [wx, wz] = S.at([x, z]);
            o.bunch.add(wx, y + 0.5, wz, inHand(w));
            S.confetti(wx, y + 1.1, wz + 0.2, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 18, undefined, 2.6);
          },
          closed() {
            open = null;
          }
        });
      },
      0.5
    );
  };
  S.tap(g, work);
  return {
    g,
    work,
    table: () => open,
    /** a new petal came down on the table: everything in there trembles a moment */
    wobble: () => (wob = 1),
    state: () => ({ open: !!open, made, petals: kinds() }),
    step({ dt }) {
      if (wob > 0) wob = Math.max(0, wob - dt * 0.7);
      lying.rotation.z = wob * Math.sin(wob * 9) * 0.6;
      heads.forEach((h, i) => (h.rotation.z = wob * Math.sin(wob * 14 + i) * 0.3));
    }
  };
}
