// The cake hill on the candy island (Oscar, 2026-12-01: first "stacked macarons ... and to get down a slide like a really big
// one ... zoom out to make our characters look small while we control them"; then "the macarons look kinda shitty ... sure do
// the cake"). A four-tier layer cake cut from paper: sponge tiers, frosting dripping over each edge, berries round the
// ledges with paper candles between them and along the back of the top; a stair of wafer biscuits stuck into its side winds up round it; and from its top a long
// candy-striped slide sweeps down and round to the lawn. (The file keeps its first name.)
//   the climb   once round the cake on a rail of wafers (2026-12-01, Oscar: "i cannot for the life of me climb the stairs ...
//               the zooming out with the camera feels wrong ... zoom in and have almost like a side view where we spiral
//               around the cake"): a tap on the cake and she climbs all the way by herself; keys or a finger push her up or
//               down along it. The camera close and low beside her, going round with her; tall things in its way step aside.
//               Since 2026-12-01 it starts at the front on the right and winds up round the back; her baby comes along a
//               wafer behind her (it stood in front of her); a push held one way keeps her going where the stair turns under it;
//               she stands on the higher wafer her feet are on (her feet were drawn in the next one up)
//   the top     a view over the island and the sea: where her baby leads her (mamafly.js); the first time she stands on it
//               her baby's mama film starts (2026-12-01: the big strawberry that had to be eaten first is gone); at its end her baby
//               has leapt off the top and waits below (2026-12-02)
//   the slide   a tap on it (or walking into its mouth up top): she sits and whooshes down, faster and faster, round the bend
//               and out onto the grass with a bump and a burst of sprinkles; her baby comes sliding after her. The camera
//               starts close behind her, swings wide round the bend, and comes low to the ground for the landing
import { THREE, paper, slab, card, circlePts, whiteEdge, edgeMat } from './kit.js';
import { along } from './witchfly.js';
import { run as walkTo } from './sister.js';

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

const ease = k => k * k * (3 - 2 * k);
const TIERS = [
  // (bottom to top: radius, height, the sponge, the frosting on top and dripping down, the berries on its ledge)
  // (four tiers since 2026-12-01, Oscar: "the cake ... can use another layer so it becomes higher")
  { r: 2.5, h: 1.3, cake: '#f6d2de', cake2: '#eebccc', ice: '#fffaf2', berry: '#d9534f' },
  { r: 2.1, h: 1.2, cake: '#fbeed2', cake2: '#f0dcb4', ice: '#f4a6c4', berry: '#9e5fc4' },
  { r: 1.75, h: 1.15, cake: '#cfe8dc', cake2: '#b6dbc9', ice: '#fffaf2', berry: '#f2a03d' },
  { r: 1.4, h: 1.1, cake: '#dcccf2', cake2: '#c9b4e8', ice: '#f4a6c4', berry: '#d9534f' }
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
  const st = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6)), paper(col));
  st.position.y = 0.25;
  st.castShadow = true;
  g.add(st);
  const band = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.064, 0.064, 0.06, 6)), paper('#fffaf2'));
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
 *  macarons look kinda shitty ... sure do the cake"): four tiers of sponge cut from card, frosting dripping over each edge,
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
  const LAST = tiers[tiers.length - 1],
    TOP = h0,
    R = LAST.r,
    flames = [];
  const c0 = root.children.length;
  // the stair first (its floors before the tiers', so a biscuit over a ledge counts): wafers stuck into the side, one round
  // the cake and up (Oscar, 2026-12-01: "i cannot for the life of me climb the stairs"; the wafers had gaps between them).
  // Each wafer is a wedge from the tier's side outward, and the next one starts where it ends, a quarter step higher: no gaps
  // It starts at the front on the right and winds up round the back (Oscar, 2026-12-01: "the starting point of the stairs is
  // also like behind the slide ... i want it to spiral upwards in the other direction ... start somewhere at the right side");
  // its last wafer is at the front of the top: a push towards us there is the way down
  const tierAt = h => tiers.find(t => h < t.y1 + 0.04) || LAST;
  const steps = [],
    n = 18,
    a0 = 0.5,
    da = (Math.PI / 2 - Math.PI * 2 - a0) / (n - 1),
    OUT = 1.0,
    waferM = paper('#e8c48a'),
    waferM2 = paper('#d4a86a');
  const wedge = (a1, a2, ri, ro, m = 6) => {
    const aa = Math.min(a1, a2),
      ab = Math.max(a1, a2),
      pts = [];
    for (let k = 0; k <= m; k++)
      pts.push([Math.cos(aa + ((ab - aa) * k) / m) * ro, Math.sin(aa + ((ab - aa) * k) / m) * ro]);
    for (let k = m; k >= 0; k--)
      pts.push([Math.cos(aa + ((ab - aa) * k) / m) * ri, Math.sin(aa + ((ab - aa) * k) / m) * ri]);
    return pts.map(([px, pz]) => [px + cx, pz + cz]);
  };
  const line = [],
    D2 = Math.abs(da) / 2;
  const stair = o.stair !== false;
  // (the ground under a spot of the slide, the set's measure: the cake may stand on a raised garden, set-regenboog.js)
  const gAt = o.groundAt || (() => y); // (no stair: the gummy bear's bubble takes her up inside the cake, cake-lift.js)
  for (let i = 0; i < (stair ? n : 0); i++) {
    const a = a0 + i * da,
      h = y + ((i + 1) * (TOP - y)) / (n + 1),
      t = tierAt(h),
      ri = t.r - 0.15, // (well into the tier: its own floor is a many-sided ring a little inside its round edge)
      ro = t.r + OUT,
      rm = (ri + ro) / 2;
    root.add(slab(wedge(a - D2 - 0.01, a + D2 + 0.01, t.r - 0.2, ro + 0.02), h, 0.16, waferM, waferM2));
    for (const d of [-0.28, 0, 0.28]) {
      const aa = a + d * da;
      root.add(slab(wedge(aa - 0.012, aa + 0.012, t.r + 0.05, ro - 0.05, 1), h + 0.006, 0.006, waferM2, waferM2));
    } // (its little grooves)
    S.floor(h, wedge(a - D2 - 0.004, a + D2 + 0.004, ri, ro));
    steps.push([cx + Math.cos(a) * rm, h, cz + Math.sin(a) * rm]);
    line.push({ x: cx + Math.cos(a) * rm, y: h, z: cz + Math.sin(a) * rm, a });
  }
  // the rail she is led along: from the lawn at its foot, the middle of every wafer, and onto the top
  if (stair) {
    const f = line[0],
      rm0 = Math.hypot(f.x - cx, f.z - cz),
      l = line[n - 1],
      aT = l.a;
    line.unshift({
      x: cx + Math.cos(a0 - da * 1.2) * (rm0 + 0.15),
      y,
      z: cz + Math.sin(a0 - da * 1.2) * (rm0 + 0.15),
      a: a0 - da * 1.2
    });
    line.push({
      x: cx + Math.cos(aT) * (R - 0.6),
      y: TOP + 0.03,
      z: cz + Math.sin(aT) * (R - 0.6),
      a: aT
    });
  }
  // the tiers, from the top down (their floors in that order too)
  const ledgeC = [];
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
    if (t !== LAST) {
      const next = tiers[tiers.indexOf(t) + 1];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2,
          rr = (t.r + next.r) / 2 + 0.08;
        if (steps.some(([sx, , sz]) => Math.hypot(sx - cx - Math.cos(a) * rr, sz - cz - Math.sin(a) * rr) < 0.55))
          continue;
        // (every other one a candle, in the tier's own colours)
        if (i % 2) {
          ledgeC.push([
            0.36,
            t.ice === '#fffaf2' ? '#f4a6c4' : '#9ed9cf',
            [cx + Math.cos(a) * rr, t.y1 + 0.03, cz + Math.sin(a) * rr],
            Math.PI / 2 - a
          ]);
          continue;
        }
        // (cut from card like everything else, Oscar: "the decorations on the sides of the layers of the cake should be
        // paper style": a round card with a white cut edge facing out, a paler spot, a little leaf card on top)
        const b = card(circlePts(0.14, 990 + i, 14), 0.03, paper(t.berry, { side: THREE.DoubleSide }), whiteEdge);
        b.position.set(cx + Math.cos(a) * rr, t.y1 + 0.17, cz + Math.sin(a) * rr);
        b.rotation.y = Math.PI / 2 - a;
        b.castShadow = true;
        root.add(b);
        const shine = card(circlePts(0.035, 995 + i, 8), 0.01, paper('#fbf5ea'));
        shine.position.set(-0.05, 0.05, 0.035);
        b.add(shine);
        const leaf = card(
          [
            [0, 0],
            [0.1, 0.06],
            [0.03, 0.07],
            [0, 0.13],
            [-0.03, 0.07],
            [-0.1, 0.06]
          ],
          0.015,
          paper('#86a466', { side: THREE.DoubleSide }),
          whiteEdge
        );
        leaf.position.set(0, 0.11, 0.01);
        b.add(leaf);
      }
    }
  }
  // candles (Oscar, 2026-12-01: "besides berries there should also be candles as decoration"; the big strawberry on the top is
  // gone): cut from card like the berries, a striped stick with a white cut edge and a little flame card that flickers.
  // A ring of tall ones along the back of the top (behind her for every camera, which all look north; clear of the slide's
  // mouth on the west and of where the stair comes up at the front)
  const candle = (tall, col, at, face, into = root) => {
    const g = new THREE.Group(),
      w = 0.055;
    g.add(
      card(
        [
          [-w, 0],
          [w, 0],
          [w, tall],
          [-w, tall]
        ],
        0.03,
        paper(col, { side: THREE.DoubleSide }),
        whiteEdge
      )
    );
    for (let k = 0; k < 3; k++) {
      const y0 = (tall * (k + 0.3)) / 3.2;
      const s = card(
        [
          [-w, y0],
          [w, y0 + 0.05],
          [w, y0 + 0.1],
          [-w, y0 + 0.05]
        ],
        0.005,
        paper('#fbf5ea')
      );
      s.position.z = 0.02;
      g.add(s);
    } // (its stripes)
    const wick = card(
      [
        [-0.008, tall],
        [0.008, tall],
        [0.008, tall + 0.05],
        [-0.008, tall + 0.05]
      ],
      0.01,
      paper('#5a4636')
    );
    g.add(wick);
    const fl = new THREE.Group();
    fl.position.y = tall + 0.03;
    const outer = card(
      [
        [0, 0],
        [0.05, 0.05],
        [0.035, 0.12],
        [0, 0.19],
        [-0.035, 0.12],
        [-0.05, 0.05]
      ],
      0.01,
      paper('#f6b73c', { side: THREE.DoubleSide })
    );
    const inner = card(
      [
        [0, 0.02],
        [0.025, 0.05],
        [0, 0.11],
        [-0.025, 0.05]
      ],
      0.01,
      paper('#fff3c4', { side: THREE.DoubleSide })
    );
    inner.position.z = 0.015;
    fl.add(outer, inner);
    g.add(fl);
    g.position.set(...at);
    g.rotation.y = face;
    g.castShadow = true;
    into.add(g);
    flames.push(fl);
    return g;
  };
  for (const c of ledgeC) candle(...c);
  const TOPC = ['#f4a6c4', '#9ed9cf', '#f2d86b', '#bba6ea', '#f4a6c4', '#9ed9cf', '#f2d86b'];
  const topC = new THREE.Group();
  topC.userData.live = true;
  root.add(topC);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + 0.45 + (i * (Math.PI - 0.75)) / 6;
    candle(0.5, TOPC[i], [cx + Math.cos(a) * (R - 0.22), TOP + 0.03, cz + Math.sin(a) * (R - 0.22)], 0, topC);
  }
  // the cake and its stair as one thing to tap: a tap on it and she climbs (or comes down, when she taps below her)
  const cakeG = new THREE.Group();
  root.children.slice(c0).forEach(o => cakeG.add(o));
  root.add(cakeG);
  // the slide: a wide candy-striped chute on candy-cane legs, from the top's west edge sweeping south and round to the lawn
  // (out of the top's west side, down and round in front of the tower to the lawn south of it: clear of the stair)
  // (2026-12-01: the stair now starts on the right, so the slide keeps to the left: out of the top's west edge level enough
  // to pass well over the wafers below it, round the west side and down to the lawn at the front, left of the stair's foot)
  const sa = o.slide ? 0 : Math.PI,
    start = [cx + Math.cos(sa) * (R - 0.3), TOP + 0.08, cz + Math.sin(sa) * (R - 0.3)];
  // (`o.slide`: its own way down after the top, the set's measure: the candy town's runs all the way to its square)
  const PATH = o.slide
      ? [start, ...o.slide]
      : [
      start,
      [cx - 3.2, TOP - 0.45, cz - 0.7],
      [cx - 4.0, y + 2.6, cz + 1.2],
      [cx - 3.2, y + 1.3, cz + 3.3],
      [cx - 1.8, y + 0.45, cz + 4.3],
      [cx - 0.9, y + 0.06, cz + 4.5]
        ],
    last = PATH[PATH.length - 1],
    end = [last[0], last[2]];
  const c1 = root.children.length;
  const stripeA = paper('#f4a6c4'),
    stripeB = paper('#fbf5ea'),
    rail = paper('#f2d86b');
  let LEN = 0;
  for (let i = 1; i < PATH.length; i++)
    LEN += Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1], PATH[i][2] - PATH[i - 1][2]);
  const SEG = Math.max(90, Math.round(LEN * 6));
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
    const gy = gAt(p[0], p[2]);
    if (i % 9 === 0 && p[1] > gy + 0.4 && Math.hypot(p[0] - cx, p[2] - cz) > (o.slide ? 2.9 : 3.6)) {
      const leg = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, p[1] - gy, 6)), paper('#e9636f'));
      leg.position.set(p[0], gy + (p[1] - gy) / 2, p[2]);
      leg.castShadow = true;
      root.add(leg);
    }
    prev = p;
  }
  // a little rim of white sprinkles where it comes down
  root.add(
    slab(
      circlePts(0.9, 950, 18).map(([x, z]) => [x * 1.3 + end[0], z + end[1]]),
      gAt(end[0], end[1]) + 0.015,
      0.015,
      paper('#fbf5ea'),
      whiteEdge
    )
  );
  // (the slide as one piece)
  const slideG = new THREE.Group();
  slideG.userData.live = true;
  root.children.slice(c1).forEach(o => slideG.add(o));
  root.add(slideG);
  if (S.glue) S.glue(slideG); // (glued into one piece per kind of paper inside its group: a few draws, not hundreds)
  const [wox, woz] = S.at([0, 0]),
    W = p => [p[0] + wox, p[1], p[2] + woz];
  const top = W([cx, TOP, cz]),
    mouth = W(start);
  const onTop = (x, z) =>
    Math.hypot(x - top[0], z - top[2]) < R - 0.05 && Math.abs((S.heightAt(x, z) ?? 0) - TOP) < 0.1;
  // the stair is a rail (paper.js S.guide): on it, whichever way she is pushed she goes up or down along it, never into the cake
  // or off its edge. Towards the cake, or along it the way it climbs, is up; away from it, or back, is down. A tap on the
  // cake: to its foot and all the way up by herself. Up there, a tap on the lawn: all the way down, then over to it
  const LW = line.map(q => {
      const [x, , z] = W([q.x, 0, q.z]);
      return { x, y: q.y, z, a: q.a };
    }),
    NL = LW.length;
  let auto = null,
    after = null,
    railed = false,
    landed = 0,
    frameDt = 1 / 60,
    keyDir = 0,
    herd = false,
    herdIn = null,
    herdDir = 1,
    bu = 0,
    lastU = 0;
  const nearest = (f = girl) => {
    const gy = f.y || 0;
    let best = { d: 9, u: 0 };
    if (NL < 2) return best;
    for (let j = 0; j < NL - 1; j++) {
      const A = LW[j],
        B = LW[j + 1],
        vx = B.x - A.x,
        vy = B.y - A.y,
        vz = B.z - A.z;
      const k = Math.max(
          0,
          Math.min(1, ((f.x - A.x) * vx + (gy - A.y) * vy + (f.z - A.z) * vz) / (vx * vx + vy * vy + vz * vz))
        ),
        d = Math.hypot(A.x + vx * k - f.x, A.y + vy * k - gy, A.z + vz * k - f.z);
      if (d < best.d) best = { d, u: j + k };
    }
    return best;
  };
  const railAt = u => {
    const v = Math.max(0, Math.min(NL - 1, u)),
      j = Math.min(NL - 2, Math.floor(v)),
      k = v - j,
      A = LW[j],
      B = LW[j + 1];
    return { x: A.x + (B.x - A.x) * k, z: A.z + (B.z - A.z) * k, a: A.a + (B.a - A.a) * k };
  };
  const unit = (dx, dz) => {
    const l = Math.hypot(dx, dz) || 1;
    return [dx / l, dz / l];
  };
  const onStair = () => {
    const p = nearest();
    return p.d < 0.75 && p.u >= 0.6 ? p : null;
  };
  if (stair)
    S.guide((ix, iz, keys, goal) => {
    if (S.playing() || ride >= 0) return null;
    if (onTop(girl.x, girl.z)) {
      // up off the stair with a key held: she stops on the top until it is let go (on she would walk into the slide's mouth,
      // and her baby's film waits for her to stand on the top)
      if (railed) landed = 0.45;
      railed = false;
      if (landed > 0 && keys) {
        landed -= frameDt;
        return [0, 0];
      }
      if (!keys) landed = 0;
      // pushed off the top's edge near where the stair leaves it: onto the stair (not along the edge beside it)
      if (keys) {
        const e = LW[NL - 1],
          [px, pz] = unit(ix, iz),
          [ox, oz] = unit(girl.x - top[0], girl.z - top[2]);
        if (Math.hypot(e.x - girl.x, e.z - girl.z) < 0.9 && px * ox + pz * oz > 0.3)
          return unit(LW[NL - 2].x - girl.x, LW[NL - 2].z - girl.z);
      }
      if (auto === 'up' || keys) auto = null;
      if (auto !== 'down') return null;
      const e = LW[NL - 1];
      if (nearest().d > 0.45) return unit(e.x - girl.x, e.z - girl.z);
    } // (down from the top: first over to where the stair leaves it)
    const p = nearest();
    // on the lawn by its foot, a push the way the stair goes up takes her onto it (held right she walked on past the foot)
    if (keys && p.u < 0.6 && p.d < 1.2) {
      const [tx, tz] = unit(LW[2].x - LW[0].x, LW[2].z - LW[0].z),
        [px, pz] = unit(ix, iz);
      const [fx, fz] = unit(LW[1].x - girl.x, LW[1].z - girl.z);
      if (px * tx + pz * tz > 0.2 || px * fx + pz * fz > 0.7) {
        auto = null;
        const q = railAt(p.u + 0.7);
        return unit(q.x - girl.x, q.z - girl.z);
      }
    }
    if (p.d > 0.75) {
      auto = null;
      return null;
    }
    let dir = 0;
    if (!keys) keyDir = 0;
    if (keys) {
      auto = null;
      if (p.u < 0.6) return null; // (on the lawn at its foot she walks as anywhere)
      const j = Math.max(0, Math.min(NL - 2, Math.floor(p.u))),
        [tx, tz] = unit(LW[j + 1].x - LW[j].x, LW[j + 1].z - LW[j].z),
        [px, pz] = unit(ix, iz),
        [nx, nz] = unit(top[0] - girl.x, top[2] - girl.z),
        score = px * tx + pz * tz + 0.8 * (px * nx + pz * nz);
      dir = score > 0.2 ? 1 : score < -0.2 ? -1 : 0;
      // a push that was taking her one way keeps her going that way where the stair turns under it (where it turns in onto
      // the top, a push to the right had nothing to say, and she stood stuck on the last wafer)
      if (keyDir && (!dir || (dir !== keyDir && Math.abs(score) < 0.6))) dir = keyDir;
      keyDir = dir;
      if (!dir) return [0, 0];
    } else if (auto) dir = auto === 'up' ? 1 : -1;
    else if (goal && p.u >= 0.6) {
      const gh = S.heightAt(goal[0], goal[1]) ?? y;
      dir = gh > (girl.y || 0) + 0.1 ? 1 : gh < (girl.y || 0) - 0.1 ? -1 : 0;
      if (!dir) return null;
    } else return null;
    if (dir < 0 && p.u <= 0.12) {
      auto = null;
      const a = after;
      after = null;
      if (a) S.walkThen(a[0], a[1], () => {}, 0.3);
      return null;
    } // (down at its foot: on to where she was tapped to go)
    const q = railAt(p.u + dir * 0.7);
    railed = dir > 0;
    return unit(q.x - girl.x, q.z - girl.z);
  });
  const climb = hit => {
    if (S.playing() || ride >= 0) return;
    after = null;
    if (onTop(girl.x, girl.z)) {
      if (hit && hit.point && hit.point.y > TOP - 0.2) S.walkThen(hit.point.x, hit.point.z, () => {}, 0.3);
      else if (hit && hit.point) auto = 'down';
      return;
    }
    if (onStair()) {
      auto = hit && hit.point && hit.point.y < (girl.y || 0) - 0.3 ? 'down' : 'up';
      return;
    }
    auto = null;
    S.walkThen(LW[0].x, LW[0].z, () => (auto = 'up'), 0.35);
  };
  if (stair) {
    S.tap(cakeG, climb, 'taarttrap');
    S.groundTap((wx, wz) => {
      if (S.playing() || ride >= 0 || !(onTop(girl.x, girl.z) || onStair())) return false;
      sfx.hop();
      auto = 'down';
      after = [wx, wz];
      return true;
    });
  } else
    // (no stair: up on the top, a tap on the ground below is the way down, the slide)
    S.groundTap((wx, wz) => {
      if (S.playing() || ride >= 0 || !onTop(girl.x, girl.z)) return false;
      if ((S.heightAt(wx, wz) ?? 0) > TOP - 0.3) return false;
      tapSlide();
      return true;
    });
  // the camera while she climbs: close, low and from the side, out beyond her, going round the cake with her (Oscar: "zoom
  // in and have almost like a side view where we spiral around the cake"), a little behind her so the wafers ahead show
  const climbShot = {
    span: 7,
    tall: 5.5,
    rise: 0.17,
    riseTall: 0.26,
    ly: 0.2,
    fy: 1,
    fx: 1,
    fz: 1,
    lag: 1,
    dof: 0.5,
    range: 3,
    min: 3,
    yaw: 0
  };
  // the ride: she sits and slides; her baby after her
  let ride = -1,
    T = o.rideT || 4.2,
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
  let rideFrom = null,
    uniFrom = null;
  const go = () => {
    if (ride >= 0 || S.playing()) return false;
    ride = 0;
    rides++;
    // (from where she stands into the chute, in a moment: put there at once she jumped half a metre, the watchdog saw it)
    rideFrom = [girl.x, girl.z];
    S.play(toy);
    sfx.whoosh();
    uniT = S.uni && !S.uni.away && !S.uni.waits ? -0.7 : -9; // (not when she waits somewhere: fallen off the cake, mamafly.js)
    return true;
  };
  const tapSlide = () => {
    if (ride >= 0 || S.playing()) return;
    if (onTop(girl.x, girl.z))
      S.walkThen(mouth[0] + (top[0] - mouth[0]) * 0.25, mouth[2] + (top[2] - mouth[2]) * 0.25, go, 0.35);
    else if (stair) {
      const s0 = W(steps[0]);
      S.walkThen(s0[0], s0[2], () => {}, 0.3);
    } else if (api.below) api.below();
  };
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(...along(PATH, 0.08));
  root.add(hit);
  S.tap(hit, tapSlide, 'glijbaan');
  const place = (f, k) => {
    const p = along(ridePath, Math.max(0, Math.min(1, k))),
      q = along(ridePath, Math.min(1, Math.max(0, k) + 0.015));
    f.x = p[0];
    f.z = p[2];
    // (her height straight from the chute: as ground plus a lift she jumped up and down at the start, Oscar: "kinda
    // insta-jumps up and down a few times while going down"; under the chute's first stretch the ground is the top, then
    // a ledge, a wafer, a ledge, and her ground-following height, quick up and slow down, lagged behind the lift)
    f.lift = 0;
    f.floatY = f.y = p[1] + 0.04;
    f.face = Math.sign(q[0] - p[0]) || f.face;
    f.view = 'side';
    f.walking = false;
    f.lean = -f.face * Math.atan2(p[1] - q[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * 0.5;
    return p;
  };
  const footY = [undefined, undefined];
  const foot = (f, w, k) => {
    if (!f) return;
    const p = ride < 0 && !S.playing() && !(f === S.uni && f.away) ? nearest(f) : null;
    if (!p || p.d > 0.75 || p.u < 0.3 || p.u > NL - 1.02) {
      if (footY[k] !== undefined && f.floatY === footY[k]) f.floatY = undefined;
      footY[k] = undefined;
      return;
    }
    const c = railAt(p.u),
      h0 = S.heightAt(f.x, f.z) ?? y;
    let h = h0;
    for (const s of [-w, w]) {
      const q = railAt(p.u + s),
        hh = S.heightAt(f.x + q.x - c.x, f.z + q.z - c.z);
      if (hh !== null && hh > h && hh < h0 + 0.4) h = hh;
    }
    f.floatY = footY[k] = h;
  };
  const own = new Set(root.children.slice(c0));
  let screens = [];
  const api = {
    /** the set's tall things round the cake that may stand in the climbing camera's way (each kept as a piece of its own) */
    screens(list, riders = []) {
      const b = new THREE.Box3(),
        c = new THREE.Vector3();
      screens = [];
      root.updateMatrixWorld(true);
      for (const o of list) {
        if (!o.isGroup || own.has(o)) continue;
        b.setFromObject(o);
        b.getCenter(c);
        const d = Math.hypot(c.x - top[0], c.z - top[2]);
        if (b.max.y - b.min.y < 1.1 || d > 10 || d < 3) continue;
        o.userData.live = true;
        const fig = (riders.find(([g]) => g === o) || [])[1];
        screens.push({ o, fig, hid: false, x: c.x, z: c.z, r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 });
      }
      return screens.length;
    },
    top,
    mouth,
    /** the slide from its mouth to its end, the world's measure (her sister rides it down too, mamafly.js) */
    slidePath: ridePath,
    placeOnSlide: place,
    steps: steps.map(W),
    /** the stair as a rail (mamafly.js walks her sister and her baby up it): `at(u)` a point on it, u from 0 (the lawn at
     *  its foot) to n - 1 (onto the top); `nearest(f)` the nearest u to a figure and how far off it is */
    rail: stair ? { at: railAt, n: NL, nearest } : null,
    /** the cake itself (for a tap of its own when it has no stair), and what a tap on the slide from below does then */
    body: cakeG,
    below: null,
    onTop,
    TOP,
    climbing: () => auto,
    R,
    flames,
    state: () => ({
      riding: ride >= 0,
      climb: auto,
      rides,
      k: ride >= 0 ? +(ride / T).toFixed(2) : null
    }),
    step({ dt, time }) {
      frameDt = dt;
      // the candles' flames flicker, each in its own time
      flames.forEach((f, i) => {
        f.rotation.z = Math.sin(time * 5.3 + i * 1.7) * 0.12;
        f.scale.y = 1 + Math.sin(time * 8.1 + i * 2.3) * 0.08;
      });
      // her baby comes along the stair a wafer or so behind her (below her going up, above her going down), never beside her
      // between her and the camera (Oscar: the climb "still feels buggy"; the baby stood in front of her on the stair)
      {
        const u = S.uni,
          p = ride < 0 && !S.playing() ? onStair() : null,
          ok = u && !u.away && (herd || !u.busy) && p && p.u < NL - 1.3;
        if (ok) {
          if (!herd) {
            herd = true;
            const b = nearest(u);
            // (on the stair already: there; else from the stair's foot, or from its top when it is up on the cake)
            bu = b.d < 0.4 ? b.u : (u.y || 0) > TOP - 0.5 ? NL - 1 : 0;
            lastU = p.u;
            // (from where it was it walks onto the stair, round the cake's lowest tier, not put there: Oscar, 2026-12-05,
            // "buggy jittery"; it was put there two steps at once, up onto a tier and down again)
            const q0 = railAt(bu);
            herdIn = Math.hypot(u.x - q0.x, u.z - q0.z) > 0.15 ? [q0.x, q0.z] : null;
            u.way = null;
          }
          if (herdIn) {
            u.busy = true;
            u.strolling = true;
            if (walkTo(u, herdIn[0], herdIn[1], dt, 3.0) || p.u >= NL - 1.6) {
              herdIn = null;
              u.way = null;
            }
            lastU = p.u;
          } else {
            if (p.u > lastU + 0.004) herdDir = 1;
            else if (p.u < lastU - 0.004) herdDir = -1;
            lastU = p.u;
            const want = Math.max(0, Math.min(NL - 1, p.u - herdDir * 1.3)),
              was = bu;
            bu += Math.max(-dt * 2.6, Math.min(dt * 2.6, want - bu));
            const q = railAt(bu);
            u.busy = true;
            u.strolling = Math.abs(bu - was) > dt * 0.2;
            if (Math.abs(q.x - u.x) > 0.01) u.face = Math.sign(q.x - u.x);
            u.x = q.x;
            u.z = q.z;
          }
        } else if (herd) {
          herd = false;
          herdIn = null;
          if (u) {
            u.busy = false;
            u.strolling = false;
          }
        }
      }
      // on the stair she stands on the higher of the wafers her feet are on (Oscar, 2026-12-01: "i can get partly with feet in
      // the stairs"): her card is wider than a point, so with her middle still on the lower wafer the front of her feet were
      // drawn inside the next one up. Her height is taken a little ahead and behind along the stair too; she steps up as her
      // toes reach the next wafer and down once her heels are off it. Her baby, wider still, likewise
      foot(girl, 0.3, 0);
      foot(S.uni, 0.45, 1);
      let lens = false;
      if (ride < 0 && !S.playing()) {
        const p = onStair();
        if (p && p.u < NL - 1.4) {
          climbShot.yaw = Math.PI / 2 - (railAt(p.u).a - 0.15 * Math.sign(da));
          S.lens(climbShot);
          lens = true;
        }
      }
      // (the slide and the top's candles stay where they are, on the climb and in her baby's film: Oscar, 2026-12-03, "near
      // the top the slide disappears. that's not necessary")
      // whatever tall stands between the camera and her (a lollipop, a house) is lifted away while she climbs past it
      {
        const [ex, ez] = S.camAt(),
          lx = girl.x - ex,
          lz = girl.z - ez,
          L = Math.hypot(lx, lz) || 1;
        for (const q of screens) {
          const vx = q.x - ex,
            vz = q.z - ez,
            al = (vx * lx + vz * lz) / L,
            hide = lens && al > -q.r && al < L - 0.3 && Math.abs(vx * lz - vz * lx) / L < q.r + 0.4;
          if (hide === q.hid) continue;
          q.hid = hide;
          q.o.visible = !hide;
          if (q.fig) q.fig.g.visible = !hide; // (who sits on it goes with it: the monkey on its lollipop)
        }
      }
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
      if (rideFrom && ride < 0.35) {
        const w = ease(ride / 0.35);
        girl.x = rideFrom[0] + (girl.x - rideFrom[0]) * w;
        girl.z = rideFrom[1] + (girl.z - rideFrom[1]) * w;
      }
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
        girl.floatY = undefined;
        p = [girl.x, b[1], girl.z];
      } // (off the end and a step or two on, out of her baby's way)
      if (Math.floor(ride * 10) !== Math.floor(was * 10))
        S.confetti(p[0], p[1] + 0.1, p[2], ['#f4a6c4', '#fbf5ea', '#f2d86b'], 1, undefined, 0.4);
      const u = S.uni;
      if (u && !u.away && uniT > -5) {
        uniT += dt;
        // (riding down together: as it trots up and climbs into the chute it is close behind her, as on a sledge, meant)
        u.with = uniT < 0.8 ? girl : u.with === girl ? null : u.with;
        if (uniT >= 0) {
          if (!u.busy) uniFrom = [u.x, u.z];
          u.busy = true;
          const ku = Math.min(1, uniT / T),
            eu = ku < 0.15 ? (ku * ku) / 0.3 : ku - 0.075;
          place(u, Math.min(1, eu / 0.925));
          // (and her baby into the chute after her, in a moment too)
          if (uniFrom && uniT < 0.35) {
            const w = ease(uniT / 0.35);
            u.x = uniFrom[0] + (u.x - uniFrom[0]) * w;
            u.z = uniFrom[1] + (u.z - uniFrom[1]) * w;
          }
        }
      }
      // the camera: close behind her at the top; wide as she swings round the bend; low to the grass for the landing
      toy.look = [p[0], p[2]];
      toy.shot.ly = 0.1 - Math.max(0, (girl.y || 0) - y) * 0.15;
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
        S.confetti(p[0], (S.heightAt(p[0], p[2]) ?? y) + 0.2, p[2], ['#f4a6c4', '#9ed9cf', '#f2d86b', '#bba6ea', '#fbf5ea'], 26, S.starGeo, 2.6);
      }
      if (ride > T + 1.1 + (uniT > -5 ? 0.7 : 0)) {
        ride = -1;
        bump = 0;
        girl.lean = 0;
        const uu = S.uni;
        if (uu && !uu.away) {
          if (uu.with === girl) uu.with = null;
          uu.lift = 0;
          uu.floatY = undefined;
          uu.lean = 0;
          uu.busy = false;
          uu.hopV = 2;
        }
        uniT = -1;
        if (S.playing() === toy) S.stopPlay();
      }
    }
  };
  return api;
}
