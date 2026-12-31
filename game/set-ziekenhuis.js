// The hospital island (Oscar, 2026-12-07: "a secret island with a hospital and inside it, there should be a way of going
// inside an MRI scanner ... Make sure there's enough other things to do see and interact with just like on other
// islands"). A secret out at sea north-west, beyond the forest's west shore; only the flying unicorn gets here. One idea: a
// friendly little hospital in a birch garden, where nothing hurts and everything answers a tap (docs/islands/ziekenhuis.md).
//   the hospital   white, at the back: three tall windows a floor, a pink heart with a white plus over the doors, glass
//                  doors that slide open as she comes (in: set-mri.js, the scanner)
//   the helipad    in the west: a round pad with the rescue helicopter (hospitaltoys.js)
//   the ambulance  by the doors in the east (hospitaltoys.js)
//   the garden     in the south-east: a bench, a grandpa in his wheelchair with his leg in plaster
//   its own plants birches round the back and by the bench, chamomile in patches by the doors and the bench
import { THREE, paper, slab, card, blob, ribbon, edgeMat, whiteEdge, rng } from './kit.js';
import { cardField } from './cardfield.js';
import { BERK, KAMILLE } from './hospitalcards.js';
import { outside } from './hospitaltoys.js';

const H = 0,
  SHORE = -0.32;
// the hospital: its middle, how wide and deep and tall
const HX = 0,
  HZ = -4.7,
  HW = 7.4,
  HD = 2.6,
  HH = 3.8,
  FRONT = HZ + HD / 2;

export const ZIEKENHUIS_LAND = () => ({
  RIM: blob(0, 0, 13.2, 9.3, 2101, 96, 0.04),
  LAND: blob(0, -0.1, 12.5, 8.6, 2102, 96, 0.04)
});

export default {
  name: 'ziekenhuis',
  build(S) {
    const root = S.root,
      { girl, sfx } = S,
      P = c => paper(c),
      put = (m, x, y, z, to = root) => {
        m.position.set(x, y, z);
        to.add(m);
        return m;
      },
      box = (w, h, d, c) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
        m.castShadow = m.receiveShadow = true;
        return m;
      };
    const { RIM, LAND } = ZIEKENHUIS_LAND();

    /* ---------------- the land: a sandy rim, a lawn, the paths ---------------- */
    root.add(slab(RIM, SHORE, 0.6, P('#e8d9b8'), P('#d6c49e')));
    root.add(slab(LAND, H, 0.32, P('#b9d39a'), P('#a4bf85')));
    S.sea({ land: [RIM], x0: -18, x1: 18, z0: -14, z1: 14, deep: [140, 110, 0, 0], fine: 1.8 });
    const lay = (pts, k, col = '#ece4d4') =>
      root.add(slab(pts, H + 0.012 + k * 0.003, 0.012 + k * 0.003, P(col), whiteEdge));
    const LANDING = blob(0, 6.3, 1.7, 1.0, 2103, 30, 0.06);
    lay(LANDING, 0);
    lay(
      ribbon(
        [
          [0, 5.6],
          [0.3, 3.4],
          [-0.2, 1.0],
          [0, -1.4],
          [0, FRONT + 0.2]
        ],
        1.3,
        2104
      ),
      1
    );
    // the square in front of the doors, paved in pale card
    lay(blob(0, FRONT + 1.0, 2.4, 0.95, 2105, 36, 0.04), 2, '#f1ebdf');
    // the branches: west to the helipad, east to the bench
    lay(
      ribbon(
        [
          [-0.4, 1.2],
          [-2.8, 0.6],
          [-5.0, -0.4],
          [-6.2, -1.0]
        ],
        0.8,
        2106
      ),
      1
    );
    lay(
      ribbon(
        [
          [0.4, 2.2],
          [2.6, 2.8],
          [4.6, 3.2],
          [5.6, 3.3]
        ],
        0.8,
        2107
      ),
      1
    );
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22).tread = 'sand';

    /* ---------------- the hospital ---------------- */
    const hosp = new THREE.Group();
    hosp.position.set(HX, H, HZ);
    root.add(hosp);
    const add = (m, x, y, z) => put(m, x, y, z, hosp);
    add(box(HW, HH, HD - 0.1, '#f7f3ea'), 0, HH / 2, -0.05);
    add(box(HW + 0.3, 0.16, HD + 0.2, '#e3dcd0'), 0, HH + 0.08, 0);
    add(box(HW + 0.1, 0.22, HD + 0.06, '#c9b8ec'), 0, 0.11, 0); // a lilac plinth all round
    add(box(HW + 0.02, 0.1, HD + 0.02, '#c9b8ec'), 0, 2.1, 0); // and a lilac band between the floors
    // the front: windows in two rows (the middle of the top row is the sign's), the doorway in the middle
    const win = [],
      DOORW = 1.4,
      DOORH = 1.85;
    for (const x of [-2.9, -1.75, 1.75, 2.9]) win.push([x, 0.75, 0.8, 1.0]);
    for (const x of [-2.9, -1.75, -0.6, 0.6, 1.75, 2.9]) if (Math.abs(x) > 1) win.push([x, 2.45, 0.8, 0.95]);
    for (const [x, y, w, h] of win) {
      add(box(w, h, 0.04, '#bfe3ea'), x, y + h / 2, HD / 2 + 0.005);
      // a white frame with a cross bar, and a little sill
      for (const [fx, fy, fw, fh] of [
        [x, y - 0.03, w + 0.12, 0.06],
        [x, y + h + 0.03, w + 0.12, 0.06],
        [x - w / 2 - 0.03, y + h / 2, 0.06, h + 0.12],
        [x + w / 2 + 0.03, y + h / 2, 0.06, h + 0.12],
        [x, y + h * 0.62, w, 0.04]
      ])
        add(box(fw, fh, 0.05, '#fbf8f2'), fx, fy, HD / 2 + 0.03);
      add(box(w + 0.18, 0.05, 0.14, '#e3dcd0'), x, y - 0.06, HD / 2 + 0.07);
    }
    // the doorway: dark inside, two glass doors that slide apart as she comes near
    add(box(DOORW + 0.16, DOORH + 0.12, 0.03, '#fbf8f2'), 0, (DOORH + 0.12) / 2, HD / 2 + 0.01);
    add(box(DOORW, DOORH, 0.02, '#5d6b78'), 0, DOORH / 2, HD / 2 + 0.03);
    const doors = [-1, 1].map(s => {
      const g = new THREE.Group();
      g.userData.live = true;
      add(g, s * DOORW * 0.25, 0, HD / 2 + 0.06);
      const pane = new THREE.Mesh(
        new THREE.BoxGeometry(DOORW / 2 - 0.02, DOORH - 0.04, 0.02),
        new THREE.MeshStandardMaterial({ color: '#d6eef3', transparent: true, opacity: 0.55, roughness: 0.2 })
      );
      pane.position.y = DOORH / 2;
      g.add(pane);
      for (const [fx, fy, fw, fh] of [
        [0, 0.03, DOORW / 2, 0.06],
        [0, DOORH - 0.03, DOORW / 2, 0.06],
        [(-s * (DOORW / 2 - 0.02)) / 2, DOORH / 2, 0.05, DOORH]
      ]) {
        const fr = box(fw, fh, 0.04, '#fbf8f2');
        fr.position.set(fx, fy, 0.01);
        g.add(fr);
      }
      return { g, s };
    });
    // the canopy over the doors on two posts, and the sign over it: a pink heart with a white plus
    add(box(2.6, 0.1, 1.2, '#fbf8f2'), 0, DOORH + 0.42, HD / 2 + 0.6);
    add(box(2.64, 0.06, 1.24, '#f4a6c4'), 0, DOORH + 0.36, HD / 2 + 0.6);
    for (const s of [-1, 1]) add(box(0.08, DOORH + 0.38, 0.08, '#e3dcd0'), s * 1.2, (DOORH + 0.38) / 2, HD / 2 + 1.12);
    {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2,
          x = 16 * Math.pow(Math.sin(a), 3),
          y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        pts.push([x * 0.026, y * 0.026]);
      }
      const heart = card(pts, 0.06, P('#f08aaf'), whiteEdge);
      add(heart, 0, 2.82, HD / 2 + 0.06);
      const plus = card(
        [
          [-0.05, -0.16],
          [0.05, -0.16],
          [0.05, -0.05],
          [0.16, -0.05],
          [0.16, 0.05],
          [0.05, 0.05],
          [0.05, 0.16],
          [-0.05, 0.16],
          [-0.05, 0.05],
          [-0.16, 0.05],
          [-0.16, -0.05],
          [-0.05, -0.05]
        ],
        0.03,
        P('#fffdf8')
      );
      add(plus, 0, 2.86, HD / 2 + 0.11);
    }
    S.wall(HX, HZ, HW / 2 + 0.05, HD / 2 + 0.05);
    for (const s of [-1, 1]) S.solid({ x: HX + s * 1.2, z: FRONT + 1.12, r: 0.1 });
    // in: walking up into the doors, or a tap on the hospital
    const [dx, dz] = S.at([HX, FRONT + 0.3]);
    S.door('mri', [HX - 0.7, FRONT + 0.05, HX + 0.7, FRONT + 0.45], [HX, FRONT + 0.95], [0, -1]).byTap = 0.7;
    let open = 0,
      want = 0,
      visits = 0;
    const enter = () => {
      if (S.playing()) return;
      S.walkThen(
        dx,
        dz + 0.35,
        () => {
          visits++;
          S.through('mri');
        },
        0.5
      );
    };
    S.tap(hosp, enter, 'ziekenhuis');

    /* ---------------- its own plants: birches, chamomile ---------------- */
    const R = rng(2110);
    for (const [x, z, h] of [
      [-9.6, -4.4, 3.6],
      [-7.3, -5.9, 4.1],
      [-5.1, -6.9, 3.5],
      [5.3, -6.8, 3.9],
      [7.6, -5.7, 3.4],
      [9.7, -3.8, 3.8],
      [8.9, 1.6, 3.3],
      [9.9, 3.5, 3.7]
    ])
      S.cardTree(x, z, H, 'berk', BERK, h + R() * 0.3, { r: 0.18, tap: () => sfx.rustle() });
    const flora = cardField(S, { kamille: KAMILLE });
    for (const [cx, cz, rx, rz, n] of [
      [-2.3, FRONT + 0.55, 0.85, 0.32, 11],
      [2.3, FRONT + 0.55, 0.85, 0.32, 11],
      [5.0, 4.4, 0.9, 0.45, 12],
      [-3.6, 3.6, 0.8, 0.4, 9]
    ])
      for (let i = 0; i < n; i++) {
        const a = R() * Math.PI * 2,
          r = Math.sqrt(R());
        flora.add('kamille', cx + Math.cos(a) * r * rx, H, cz + Math.sin(a) * r * rz, { scale: 0.8 + R() * 0.45 });
      }
    flora.build();

    const toys = outside(S, { H, FRONT, put, box, P });

    return {
      start: [0, 5.8],
      uni: [-1.3, 6.0],
      shadow: { follow: 20 },
      step(e) {
        const near = Math.hypot(girl.x - dx, girl.z - dz) < 1.6 ? 1 : 0;
        if (near !== want) {
          want = near;
          sfx.door(near);
        }
        open += (want - open) * Math.min(1, e.dt * 5);
        for (const d of doors) d.g.position.x = d.s * (DOORW * 0.25 + open * DOORW * 0.42);
        flora.step(e);
        if (toys.step) toys.step(e);
      },
      toys: {
        deuren: { state: () => ({ open, visits }) },
        ...toys.toys
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        {
          name: 'voordeur',
          zone: [-2.8, FRONT, 2.8, FRONT + 2.4],
          span: 9.5,
          tall: 7,
          rise: 0.2,
          riseTall: 0.32,
          ly: 1.4
        },
        { name: 'ziekenhuis', span: 15, tall: 10, rise: 0.3, ly: 0.6 }
      ],
      spots: { ziekenhuis: [HX, 2.0, FRONT], deur: [HX, 1.0, FRONT + 0.1], ...toys.spots },
      places: {
        start: [0, 5.8],
        deur: [HX, FRONT + 0.95],
        west: [-4.4, 2.6],
        oost: [4.0, 1.2],
        ...toys.places
      }
    };
  }
};
