// The cake hill on the candy island (Oscar, 2026-12-01: first "stacked macarons ... and to get down a slide like a really big
// one ... zoom out to make our characters look small while we control them"; then "the macarons look kinda shitty ... sure do
// the cake"). A three-tier layer cake cut from paper: sponge tiers, frosting dripping over each edge, berries round the
// ledges, a big strawberry on top; a stair of wafer biscuits stuck into its side winds up round it; and from its top a long
// candy-striped slide sweeps down and round to the lawn. (The file keeps its first name.)
//   the climb   up the wafers, round the cake: the camera far back and high, so she and her baby are small on it
//   the top     a view over the island and the sea: where her baby leads her (mamafly.js)
//   the slide   a tap on it (or walking into its mouth up top): she sits and whooshes down, faster and faster, round the bend
//               and out onto the grass with a bump and a burst of sprinkles; her baby comes sliding after her. The camera
//               starts close behind her, swings wide round the bend, and comes low to the ground for the landing
import { THREE, paper, slab, card, circlePts, whiteEdge, edgeMat } from './kit.js';
import { along } from './witchfly.js';

const ease = k => k * k * (3 - 2 * k);
const TIERS = [
  // (bottom to top: radius, height, the sponge, the frosting on top and dripping down, the berries on its ledge)
  { r: 2.3, h: 1.4, cake: '#f6d2de', cake2: '#eebccc', ice: '#fffaf2', berry: '#d9534f' },
  { r: 1.85, h: 1.3, cake: '#fbeed2', cake2: '#f0dcb4', ice: '#f4a6c4', berry: '#9e5fc4' },
  { r: 1.4, h: 1.3, cake: '#dcccf2', cake2: '#c9b4e8', ice: '#fffaf2', berry: '#d9534f' }
];
/** a ring of frosting on a tier's top edge, dripping down its side: cut-paper cards standing round it, facing out */
function drips(root, cx, cz, yTop, r, col, seed) {
  const n = Math.max(14, Math.round(r * 9)),
    w = ((Math.PI * 2 * r) / n) * 1.12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      q = ((i * 37 + seed) % 11) / 11,
      long = 0.16 + q * 0.38,
      pts = [[-w / 2, 0.05]];
    for (let k = 0; k <= 6; k++) {
      const x = -w / 2 + (w * k) / 6,
        d = k === 3 ? long : k === 1 || k === 5 ? 0.09 + q * 0.06 : 0.06;
      pts.push([x, -d]);
    }
    pts.push([w / 2, 0.05]);
    const c = card(pts, 0.02, paper(col, { side: THREE.DoubleSide }), whiteEdge);
    c.position.set(cx + Math.cos(a) * (r + 0.025), yTop, cz + Math.sin(a) * (r + 0.025));
    c.rotation.y = Math.PI / 2 - a;
    root.add(c);
  }
}
/** a candle: a striped stick and a flame cut from card */
function candle(root, x, y, z, col) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  root.add(g);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 10), paper(col));
  st.position.y = 0.25;
  st.castShadow = true;
  g.add(st);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 10), paper('#fffaf2'));
  band.position.y = 0.3;
  g.add(band);
  const fl = card(
    [
      [0, 0],
      [0.06, 0.07],
      [0.03, 0.17],
      [0, 0.22],
      [-0.03, 0.17],
      [-0.06, 0.07]
    ],
    0.01,
    paper('#f2c65c', { side: THREE.DoubleSide, extra: { emissive: '#f2b94e', emissiveIntensity: 0.6 } }),
    whiteEdge
  );
  fl.position.y = 0.52;
  g.add(fl);
  return fl;
}

/** cx, cz: the cake's middle (the set's measure), y: the ground. The layer cake on the candy island (Oscar, 2026-12-01: "the
 *  macarons look kinda shitty ... sure do the cake"): three tiers of sponge cut from card, frosting dripping over each edge,
 *  berries round each ledge, candles on top; a stair of wafer biscuits stuck into its side winds up round it */
export function macaronHill(S, cx, cz, y, o = {}) {
  const { girl, sfx } = S,
    root = S.root;
  let h0 = y;
  const tiers = TIERS.map(t => {
    const q = { ...t, y0: h0, y1: h0 + t.h };
    h0 += t.h;
    return q;
  });
  const TOP = h0,
    R = tiers[2].r,
    flames = [];
  // the stair first (its floors before the tiers', so a biscuit over a ledge counts): wafers stuck into the side, round and up
  const rAt = h => (tiers.find(t => h <= t.y1 + 0.05) || tiers[2]).r;
  const steps = [],
    n = 15,
    a0 = 0.75,
    a1 = -2.6,
    waferM = paper('#e8c48a'),
    waferM2 = paper('#d4a86a');
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1),
      a = a0 + (a1 - a0) * k,
      h = y + ((i + 1) * (TOP - y)) / (n + 1),
      rt = rAt(h - 0.2),
      rr = rt + 0.28,
      x = cx + Math.cos(a) * rr,
      z = cz + Math.sin(a) * rr;
    const L = 0.95,
      W = 0.5,
      pts = [
        [-W / 2, -L / 2],
        [W / 2, -L / 2],
        [W / 2, L / 2],
        [-W / 2, L / 2]
      ],
      rot = ([px, pz]) => {
        const c = Math.cos(a),
          s2 = Math.sin(a);
        return [px * -s2 + pz * c, px * c + pz * s2];
      };
    const wpts = pts.map(rot),
      g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    g.add(slab(wpts, h, 0.16, waferM, waferM2));
    for (const d of [-0.25, 0, 0.25]) {
      const line = [
        [-W / 2 + 0.03, d - 0.02],
        [W / 2 - 0.03, d - 0.02],
        [W / 2 - 0.03, d + 0.02],
        [-W / 2 + 0.03, d + 0.02]
      ].map(rot);
      g.add(slab(line, h + 0.006, 0.006, waferM2, waferM2));
    } // (its grid of little grooves)
    S.floor(
      h,
      wpts.map(([px, pz]) => [px + x, pz + z])
    );
    steps.push([x, h, z]);
  }
  // the tiers, from the top down (their floors in that order too)
  for (const t of [...tiers].reverse()) {
    root.add(
      slab(
        circlePts(t.r, 960 + Math.round(t.r * 10), 40).map(([px, pz]) => [px + cx, pz + cz]),
        t.y1,
        t.h,
        paper(t.cake),
        paper(t.cake2)
      )
    );
    root.add(
      slab(
        circlePts(t.r + 0.02, 970 + Math.round(t.r * 10), 40).map(([px, pz]) => [px + cx, pz + cz]),
        t.y1 + 0.03,
        0.03,
        paper(t.ice),
        paper(t.ice)
      )
    ); // (the frosting on its top)
    drips(root, cx, cz, t.y1, t.r, t.ice, Math.round(t.r * 10));
    S.floor(
      t.y1 + 0.03,
      circlePts(t.r - 0.05, 980 + Math.round(t.r * 10), 32).map(([px, pz]) => [px + cx, pz + cz])
    );
    // berries round its ledge (on the lower tiers, by the edge, where they never stand in her way up)
    if (t !== tiers[2]) {
      const next = tiers[tiers.indexOf(t) + 1];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2,
          rr = (t.r + next.r) / 2 + 0.08;
        if (steps.some(([sx, , sz]) => Math.hypot(sx - cx - Math.cos(a) * rr, sz - cz - Math.sin(a) * rr) < 0.55))
          continue;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), paper(t.berry));
        b.position.set(cx + Math.cos(a) * rr, t.y1 + 0.14, cz + Math.sin(a) * rr);
        b.castShadow = true;
        root.add(b);
        const leaf = card(
          [
            [0, 0],
            [0.08, 0.05],
            [0, 0.1],
            [-0.08, 0.05]
          ],
          0.01,
          paper('#86a466', { side: THREE.DoubleSide })
        );
        leaf.position.set(b.position.x, b.position.y + 0.1, b.position.z);
        root.add(leaf);
      }
    }
  }
  // candles round the top's edge, and a big strawberry in the middle of the back
  // on the top, at its back edge (behind her for every camera, which all look north): a big strawberry cut from card
  {
    const g = new THREE.Group();
    g.position.set(cx, TOP + 0.03, cz - R + 0.3);
    root.add(g);
    const berry = card(
      [
        [0, -0.02],
        [0.28, 0.1],
        [0.4, 0.34],
        [0.36, 0.58],
        [0.2, 0.7],
        [0, 0.72],
        [-0.2, 0.7],
        [-0.36, 0.58],
        [-0.4, 0.34],
        [-0.28, 0.1]
      ],
      0.05,
      paper('#e0625c', { side: THREE.DoubleSide }),
      whiteEdge
    );
    g.add(berry);
    for (const [x, y] of [
      [-0.18, 0.25],
      [0.05, 0.18],
      [0.2, 0.36],
      [-0.08, 0.45],
      [0.14, 0.56],
      [-0.24, 0.5],
      [0.0, 0.32]
    ]) {
      const sd = card(circlePts(0.025, 9, 6), 0.01, paper('#f6e3a0'));
      sd.position.set(x, y, 0.03);
      g.add(sd);
    }
    const leaves = card(
      [
        [0, 0.66],
        [0.22, 0.78],
        [0.1, 0.8],
        [0.16, 0.92],
        [0, 0.84],
        [-0.16, 0.92],
        [-0.1, 0.8],
        [-0.22, 0.78]
      ],
      0.04,
      paper('#6f9a4e', { side: THREE.DoubleSide }),
      whiteEdge
    );
    leaves.position.z = 0.02;
    g.add(leaves);
    g.scale.setScalar(1.4);
    flames.push(g);
  }
  // the slide: a wide candy-striped chute on candy-cane legs, from the top's west edge sweeping south and round to the lawn
  // (out of the top's west side, down and round in front of the tower to the lawn south of it: clear of the stair)
  const sa = -3.3,
    start = [cx + Math.cos(sa) * (R - 0.3), TOP + 0.08, cz + Math.sin(sa) * (R - 0.3)];
  const PATH = [
      start,
      [cx - 2.8, TOP - 0.6, cz + 1.4],
      [cx - 3.4, y + 2.0, cz + 2.8],
      [cx - 2.2, y + 1.1, cz + 4.0],
      [cx - 0.8, y + 0.4, cz + 4.2],
      [cx - 0.4, y + 0.06, cz + 4.1]
    ],
    end = [cx - 0.4, cz + 4.1];
  const stripeA = paper('#f4a6c4'),
    stripeB = paper('#fbf5ea'),
    rail = paper('#f2d86b');
  const SEG = 70;
  let prev = along(PATH, 0);
  for (let i = 1; i <= SEG; i++) {
    const p = along(PATH, i / SEG),
      dx = p[0] - prev[0],
      dy = p[1] - prev[1],
      dz = p[2] - prev[2],
      L = Math.hypot(dx, dz),
      Lt = Math.hypot(dx, dy, dz);
    const seg = new THREE.Group();
    seg.position.set((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2);
    seg.rotation.order = 'YZX';
    seg.rotation.y = Math.atan2(-dz, dx);
    seg.rotation.z = Math.atan2(dy, L);
    root.add(seg);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(Lt + 0.02, 0.05, 0.78), i % 4 < 2 ? stripeA : stripeB);
    bed.castShadow = bed.receiveShadow = true;
    seg.add(bed);
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(Lt + 0.02, 0.2, 0.06), rail);
      r.position.set(0, 0.1, s * 0.4);
      r.castShadow = true;
      seg.add(r);
    }
    if (i % 9 === 0 && p[1] > y + 0.4) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, p[1] - y, 8), paper('#e9636f'));
      leg.position.set(p[0], y + (p[1] - y) / 2, p[2]);
      leg.castShadow = true;
      root.add(leg);
    }
    prev = p;
  }
  // a little rim of white sprinkles where it comes down
  root.add(
    slab(
      circlePts(0.9, 950, 18).map(([x, z]) => [x * 1.3 + end[0], z + end[1]]),
      y + 0.015,
      0.015,
      paper('#fbf5ea'),
      whiteEdge
    )
  );
  const [wox, woz] = S.at([0, 0]),
    W = p => [p[0] + wox, p[1], p[2] + woz];
  const top = W([cx, TOP, cz]),
    mouth = W(start);
  const onTop = (x, z) =>
    Math.hypot(x - top[0], z - top[2]) < R - 0.05 && Math.abs((S.heightAt(x, z) ?? 0) - TOP) < 0.1;
  // the ride: she sits and slides; her baby after her
  let ride = -1,
    T = 3.6,
    bump = 0,
    rides = 0,
    uniT = -1;
  const ridePath = PATH.map(W);
  const toy = {
    cinema: false,
    look: [top[0], top[2]],
    rate: 1.6,
    shot: {
      span: 6.5,
      tall: 5,
      rise: 0.32,
      riseTall: 0.4,
      ly: 0,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      yaw: -0.5,
      dof: 0.5,
      range: 3,
      min: 3
    },
    step() {}
  };
  const go = () => {
    if (ride >= 0 || S.playing()) return false;
    ride = 0;
    rides++;
    S.play(toy);
    sfx.whoosh();
    uniT = S.uni && !S.uni.away ? -0.7 : -9;
    return true;
  };
  const tapSlide = () => {
    if (ride >= 0 || S.playing()) return;
    if (onTop(girl.x, girl.z))
      S.walkThen(mouth[0] + (top[0] - mouth[0]) * 0.25, mouth[2] + (top[2] - mouth[2]) * 0.25, go, 0.35);
    else {
      const s0 = W(steps[0]);
      S.walkThen(s0[0], s0[2], () => {}, 0.3);
    }
  };
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(...along(PATH, 0.08));
  root.add(hit);
  S.tap(hit, tapSlide, 'glijbaan');
  const place = (f, k) => {
    const p = along(ridePath, Math.max(0, Math.min(1, k))),
      q = along(ridePath, Math.min(1, Math.max(0, k) + 0.015)),
      g = S.heightAt(p[0], p[2]) ?? y;
    f.x = p[0];
    f.z = p[2];
    f.lift = Math.max(0, p[1] + 0.04 - g);
    f.face = Math.sign(q[0] - p[0]) || f.face;
    f.view = 'side';
    f.walking = false;
    f.lean = -f.face * Math.atan2(p[1] - q[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * 0.5;
    return p;
  };
  return {
    top,
    mouth,
    steps: steps.map(W),
    onTop,
    TOP,
    R,
    flames,
    state: () => ({ riding: ride >= 0, rides, k: ride >= 0 ? +(ride / T).toFixed(2) : null }),
    step({ dt, time }) {
      flames.forEach(f => {
        f.rotation.z = Math.sin(time * 1.3) * 0.05;
      }); // (the strawberry sways a little)
      // into the slide's mouth from the top: off she goes
      if (
        ride < 0 &&
        !S.playing() &&
        onTop(girl.x, girl.z) &&
        Math.hypot(girl.x - mouth[0], girl.z - mouth[2]) < 0.55 &&
        girl.walking
      )
        go();
      if (ride < 0) return;
      const was = ride;
      ride += dt;
      const k = Math.min(1, ride / T),
        e = k < 0.15 ? (k * k) / 0.3 : k - 0.075; // (slow to start, then quicker and quicker)
      let p = place(girl, Math.min(1, e / 0.925));
      girl.poseName = k < 1 ? 'sit' : null;
      if (k >= 1) {
        const a = along(ridePath, 0.97),
          b = along(ridePath, 1),
          dx = b[0] - a[0],
          dz = b[2] - a[2],
          l = Math.hypot(dx, dz) || 1,
          o2 = Math.min(1, (ride - T) / 0.45);
        girl.x = b[0] + (dx / l) * 1.2 * ease(o2);
        girl.z = b[2] + (dz / l) * 1.2 * ease(o2);
        girl.lift = 0;
        p = [girl.x, b[1], girl.z];
      } // (off the end and a step or two on, out of her baby's way)
      if (Math.floor(ride * 10) !== Math.floor(was * 10))
        S.confetti(p[0], p[1] + 0.1, p[2], ['#f4a6c4', '#fbf5ea', '#f2d86b'], 1, undefined, 0.4);
      const u = S.uni;
      if (u && !u.away && uniT > -5) {
        uniT += dt;
        if (uniT >= 0) {
          u.busy = true;
          const ku = Math.min(1, uniT / T),
            eu = ku < 0.15 ? (ku * ku) / 0.3 : ku - 0.075;
          place(u, Math.min(1, eu / 0.925));
        }
      }
      // the camera: close behind her at the top; wide as she swings round the bend; low to the grass for the landing
      const lift = girl.lift || 0;
      toy.look = [p[0], p[2]];
      toy.shot.ly = lift * 0.85 + 0.1;
      toy.shot.span = k < 0.5 ? 6.5 + k * 13 : 13 - (k - 0.5) * 9;
      toy.shot.yaw = -0.5 + Math.sin(Math.min(1, k * 1.2) * Math.PI) * 1.1 + k * 0.3;
      toy.shot.rise = k < 0.75 ? 0.32 - k * 0.15 : 0.2 - (k - 0.75) * 0.4;
      if (was < 0.5 && ride >= 0.5) sfx.giggle ? sfx.giggle() : sfx.hello();
      if (k >= 1 && bump === 0) {
        bump = 1;
        girl.poseName = null;
        girl.lift = 0;
        girl.lean = 0;
        girl.hopV = 2.6;
        sfx.boing ? sfx.boing() : sfx.hop();
        S.confetti(p[0], y + 0.2, p[2], ['#f4a6c4', '#9ed9cf', '#f2d86b', '#bba6ea', '#fbf5ea'], 26, S.starGeo, 2.6);
      }
      if (ride > T + 1.1 + (uniT > -5 ? 0.7 : 0)) {
        ride = -1;
        bump = 0;
        girl.lean = 0;
        const uu = S.uni;
        if (uu && !uu.away) {
          uu.lift = 0;
          uu.lean = 0;
          uu.busy = false;
          uu.hopV = 2;
        }
        uniT = -1;
        if (S.playing() === toy) S.stopPlay();
      }
    }
  };
}
