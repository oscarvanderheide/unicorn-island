// The cake hill on the candy island (Oscar, 2026-12-01: first "stacked macarons ... and to get down a slide like a really big
// one ... zoom out to make our characters look small while we control them"; then "the macarons look kinda shitty ... sure do
// the cake"). A three-tier layer cake cut from paper: sponge tiers, frosting dripping over each edge, berries round the
// ledges, a big strawberry on top; a stair of wafer biscuits stuck into its side winds up round it; and from its top a long
// candy-striped slide sweeps down and round to the lawn. (The file keeps its first name.)
//   the climb   once round the cake on a rail of wafers (2026-12-01, Oscar: "i cannot for the life of me climb the stairs ...
//               the zooming out with the camera feels wrong ... zoom in and have almost like a side view where we spiral
//               around the cake"): a tap on the cake and she climbs all the way by herself; keys or a finger push her up or
//               down along it. The camera close and low beside her, going round with her; tall things in its way step aside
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
  const c0 = root.children.length;
  // the stair first (its floors before the tiers', so a biscuit over a ledge counts): wafers stuck into the side, one round
  // the cake and up (Oscar, 2026-12-01: "i cannot for the life of me climb the stairs"; the wafers had gaps between them).
  // Each wafer is a wedge from the tier's side outward, and the next one starts where it ends, a quarter step higher: no gaps
  const tierAt = h => tiers.find(t => h < t.y1 + 0.04) || tiers[2];
  const steps = [],
    n = 15,
    a0 = Math.PI / 2 + Math.PI * 2 - 14 * 0.41, // (so its last wafer is at the front of the top: a push towards us there is the way down)
    da = 0.41,
    OUT = 1.0,
    waferM = paper('#e8c48a'),
    waferM2 = paper('#d4a86a');
  const wedge = (aa, ab, ri, ro, m = 6) => {
    const pts = [];
    for (let k = 0; k <= m; k++)
      pts.push([Math.cos(aa + ((ab - aa) * k) / m) * ro, Math.sin(aa + ((ab - aa) * k) / m) * ro]);
    for (let k = m; k >= 0; k--)
      pts.push([Math.cos(aa + ((ab - aa) * k) / m) * ri, Math.sin(aa + ((ab - aa) * k) / m) * ri]);
    return pts.map(([px, pz]) => [px + cx, pz + cz]);
  };
  const line = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + i * da,
      h = y + ((i + 1) * (TOP - y)) / (n + 1),
      t = tierAt(h),
      ri = t.r - 0.15, // (well into the tier: its own floor is a many-sided ring a little inside its round edge)
      ro = t.r + OUT,
      rm = (ri + ro) / 2;
    root.add(slab(wedge(a - da / 2 - 0.01, a + da / 2 + 0.01, t.r - 0.2, ro + 0.02), h, 0.16, waferM, waferM2));
    for (const d of [-0.28, 0, 0.28]) {
      const aa = a + d * da;
      root.add(slab(wedge(aa - 0.012, aa + 0.012, t.r + 0.05, ro - 0.05, 1), h + 0.006, 0.006, waferM2, waferM2));
    } // (its little grooves)
    S.floor(h, wedge(a - da / 2 - 0.004, a + da / 2 + 0.004, ri, ro));
    steps.push([cx + Math.cos(a) * rm, h, cz + Math.sin(a) * rm]);
    line.push({ x: cx + Math.cos(a) * rm, y: h, z: cz + Math.sin(a) * rm, a });
  }
  // the rail she is led along: from the lawn at its foot, the middle of every wafer, and onto the top
  {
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
      x: cx + Math.cos(aT) * (tiers[2].r - 0.6),
      y: TOP + 0.03,
      z: cz + Math.sin(aT) * (tiers[2].r - 0.6),
      a: aT
    });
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
  // on the top, at its back edge (behind her for every camera, which all look north): a big strawberry cut from card. She can
  // take a bite out of it (Oscar, 2026-12-01: "add the bite"): then it is the bitten card, pale inside, until it grows whole
  let straw = null;
  {
    const g = new THREE.Group();
    g.userData.live = true; // (it sways, and is whole or bitten: not glued into the cake)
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
    const BITE = [
        [0.4, 0.32],
        [0.33, 0.34],
        [0.27, 0.39],
        [0.29, 0.45],
        [0.24, 0.5],
        [0.28, 0.56],
        [0.35, 0.6]
      ],
      bitten = card(
        [
          [0, -0.02],
          [0.28, 0.1],
          ...BITE,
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
      ),
      flesh = card([...BITE, ...BITE.map(([x, y]) => [x - 0.05, y]).reverse()], 0.01, paper('#f8d3c8'));
    flesh.position.z = 0.03;
    bitten.visible = flesh.visible = false;
    g.add(bitten, flesh);
    straw = { g, berry, bitten, flesh, at: [0.3, 0.46] };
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
  // the cake and its stair as one thing to tap: a tap on it and she climbs (or comes down, when she taps below her)
  const cakeG = new THREE.Group();
  root.children.slice(c0).forEach(o => cakeG.add(o));
  root.add(cakeG);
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
    if (i % 9 === 0 && p[1] > y + 0.4 && Math.hypot(p[0] - cx, p[2] - cz) > 3.5) {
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
    landed = false;
  const nearest = () => {
    const gy = girl.y || 0;
    let best = { d: 9, u: 0 };
    for (let j = 0; j < NL - 1; j++) {
      const A = LW[j],
        B = LW[j + 1],
        vx = B.x - A.x,
        vy = B.y - A.y,
        vz = B.z - A.z;
      const k = Math.max(
          0,
          Math.min(1, ((girl.x - A.x) * vx + (gy - A.y) * vy + (girl.z - A.z) * vz) / (vx * vx + vy * vy + vz * vz))
        ),
        d = Math.hypot(A.x + vx * k - girl.x, A.y + vy * k - gy, A.z + vz * k - girl.z);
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
  S.guide((ix, iz, keys, goal) => {
    if (S.playing() || ride >= 0) return null;
    if (onTop(girl.x, girl.z)) {
      // up off the stair with a key held: she stops on the top until it is let go (on she would walk into the slide's mouth,
      // and her baby's film waits for her to stand on the top)
      if (railed) landed = true;
      railed = false;
      if (landed && keys) return [0, 0];
      landed = false;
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
    if (p.d > 0.75) {
      auto = null;
      return null;
    }
    let dir = 0;
    if (keys) {
      auto = null;
      if (p.u < 0.6) return null; // (on the lawn at its foot she walks as anywhere)
      const r = railAt(p.u),
        [px, pz] = unit(ix, iz),
        [nx, nz] = unit(top[0] - girl.x, top[2] - girl.z),
        score = px * -Math.sin(r.a) + pz * Math.cos(r.a) + 0.8 * (px * nx + pz * nz);
      dir = score > 0.2 ? 1 : score < -0.2 ? -1 : 0;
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
  S.tap(cakeG, climb, 'taarttrap');
  // the strawberry: a tap on it, up on the top, and she goes to its side and takes a big bite; crumbs, a munch, a giggle, her
  // baby hops. A while later it is whole again. From below, a tap on it is a tap on the cake: up she goes first
  let bites = 0,
    bt = -1,
    regrow = 0,
    pop = 0;
  const sg = W([cx, TOP + 0.03, cz - R + 0.3]),
    biteAt = [sg[0] + straw.at[0] * 1.4, sg[1] + straw.at[1] * 1.4, sg[2] + 0.05],
    side = W([cx + 0.78, 0, cz - R + 0.45]);
  const whole = on => {
    straw.berry.visible = on;
    straw.bitten.visible = straw.flesh.visible = !on;
  };
  const biteToy = {
    look: [top[0], top[2] - 0.4],
    step(dt) {
      const was = bt;
      bt += dt;
      girl.walking = false;
      girl.view = 'side';
      girl.face = -1;
      girl.poseName = bt < 0.3 ? 'hold' : null;
      if (was < 0.25 && bt >= 0.25) {
        bites++;
        whole(false);
        regrow = 8;
        pop = 1;
        sfx.munch();
        S.confetti(biteAt[0], biteAt[1], biteAt[2], ['#e0625c', '#f8d3c8', '#f6e3a0'], 12, undefined, 1.4);
      }
      if (was < 0.6 && bt >= 0.6) {
        sfx.munch();
        girl.hopV = 1.2;
      }
      if (was < 0.95 && bt >= 0.95) {
        (sfx.giggle || sfx.hello)();
        const u = S.uni;
        if (u && !u.away && Math.hypot(u.x - girl.x, u.z - girl.z) < 3) u.hopV = 1.8;
      }
      if (bt > 1.3) {
        bt = -1;
        S.stopPlay();
      }
    }
  };
  const bite = () => {
    if (S.playing() || ride >= 0) return;
    if (!onTop(girl.x, girl.z)) {
      climb();
      return;
    }
    S.walkThen(
      side[0],
      side[2],
      () => {
        bt = 0;
        S.play(biteToy);
      },
      0.3
    );
  };
  S.tap(straw.g, bite, 'aardbei');
  S.groundTap((wx, wz) => {
    if (S.playing() || ride >= 0 || !(onTop(girl.x, girl.z) || onStair())) return false;
    sfx.hop();
    auto = 'down';
    after = [wx, wz];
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
  const own = new Set(root.children.slice(c0));
  let screens = [];
  return {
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
    steps: steps.map(W),
    onTop,
    TOP,
    climbing: () => auto,
    R,
    flames,
    state: () => ({
      riding: ride >= 0,
      climb: auto,
      bites,
      bitten: regrow > 0,
      rides,
      k: ride >= 0 ? +(ride / T).toFixed(2) : null
    }),
    step({ dt, time }) {
      flames.forEach(f => {
        f.rotation.z = Math.sin(time * 1.3) * 0.05;
      }); // (the strawberry sways a little)
      // bitten, it squashes once; a while later it grows whole again with a little pop
      if (regrow > 0) {
        regrow -= dt;
        if (regrow <= 0) {
          whole(true);
          pop = 1;
          sfx.chime ? sfx.chime() : sfx.peep();
          S.confetti(biteAt[0], biteAt[1], biteAt[2], ['#fbf5ea', '#f2d86b', '#e0625c'], 8, S.starGeo, 1.2);
        }
      }
      if (pop > 0) {
        pop = Math.max(0, pop - dt * 2.5);
        const q = Math.sin(pop * Math.PI * 2) * 0.08 * pop;
        straw.g.scale.set(1.4 * (1 + q), 1.4 * (1 - q), 1.4);
      }
      let lens = false;
      if (ride < 0 && !S.playing()) {
        const p = onStair();
        if (p && p.u < NL - 1.4) {
          climbShot.yaw = Math.PI / 2 - (railAt(p.u).a - 0.15);
          S.lens(climbShot);
          lens = true;
        }
      }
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
