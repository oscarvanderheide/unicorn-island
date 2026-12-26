// The folding cake (docs/islands/regenboog-party-plan.md): four tiers of folded paper, like a paper lantern. It only builds
// and poses itself; foldcake.js decides when (and tests/islands/tries/cake.js, the try it was made in).
//   the fold is real: every side is a strip of card folded back and forth in FOLDS pleats that keep their length. Low, the pleats
//   lie flat and stick inwards; pulled up they straighten, so the side gets smoother as it gets higher.
//   cake.pose(ks, lean): ks = how open each tier is (0 flat .. 1 full, a bit more when it overshoots), lean in radians
import { THREE, paper, slab, card, circlePts, whiteEdge, paperBump } from './kit.js';
import { cutout, E, piece, ink } from './cut.js';
import { PAPER } from './kit.js';

export const TIERS = [
  { r: 3.7, h: 1.95, a: '#ee9db3', b: '#e283a0', ice: '#fffaf2', doors: 7 },
  { r: 3.05, h: 1.8, a: '#a3d9cb', b: '#84c6b5', ice: '#fffaf2', doors: 6 },
  { r: 2.45, h: 1.7, a: '#f6d98a', b: '#ecc566', ice: '#fffaf2', doors: 5 },
  { r: 1.9, h: 1.6, a: '#c9b6ec', b: '#b39ce0', ice: '#fffaf2', doors: 4 }
];
const FOLDS = 5,
  N = 40, // sides
  FLAT = 0.05,
  ICE = 0.07;

const DOOR = {
  w: 90,
  h: 120,
  draw(g, f = 0) {
    const arch = (x, y, w, h) => q => {
      q.moveTo(x - w / 2, y);
      q.lineTo(x - w / 2, y - h + w / 2);
      q.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
      q.lineTo(x + w / 2, y);
      q.closePath();
    };
    piece(g, '#fffaf2', arch(45, 112, 76, 104), 0.6);
    piece(g, '#53323f', arch(45, 112, 60, 94), 0.3);
    if (f === 1) return;
    for (const s of [-1, 1]) {
      ink(g, '#ffffff', E(45 + s * 12, 62, 9, f === 2 ? 1.6 : 10.5));
      if (f !== 2) ink(g, '#33262e', E(45 + s * 12 + 2, 63, 4.6, 5.6));
    }
  }
};
const doorTex = f => {
  const t = new THREE.CanvasTexture(cutout(DOOR.w, DOOR.h, g => DOOR.draw(g, f), PAPER, 2, 3));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** the side of a tier: a tube of pleats; `set(h)` folds it to that height */
function pleats(t) {
  const rows = FOLDS * 2,
    n = N * rows * 6,
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    uv = new Float32Array(n * 2),
    A = new THREE.Color(t.a),
    B = new THREE.Color(t.b),
    cs = [],
    sn = [];
  for (let i = 0; i <= N; i++) {
    cs.push(Math.cos((i / N) * Math.PI * 2));
    sn.push(Math.sin((i / N) * Math.PI * 2));
  }
  let q = 0;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < N; i++) {
      const c = (i >> 1) % 2 ? A : B,
        // (the pleats that turn down are a little darker, as folded paper is)
        dk = j % 2 ? 0.9 : 1;
      for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) {
        col.set([c.r * dk, c.g * dk, c.b * dk], q * 3);
        uv.set([(a / N) * Math.PI * 2 * t.r, (b / rows) * t.h], q * 2);
        q++;
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mat = paper('#ffffff', { side: THREE.DoubleSide, extra: { vertexColors: true, flatShading: true } });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  // (a finger is asked against its full height: its points move, and the ball round them is worked out only once)
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, t.h / 2, 0), Math.hypot(t.r, t.h) * 1.1);
  const L = (t.h / rows) * 1.035;
  return {
    m,
    set(h) {
      const dy = h / rows,
        deep = Math.sqrt(Math.max(0, L * L - dy * dy));
      let p = 0;
      for (let j = 0; j < rows; j++) {
        const y0 = j * dy,
          y1 = y0 + dy,
          r0 = t.r - (j % 2 ? 0 : deep),
          r1 = t.r - (j % 2 ? deep : 0);
        for (let i = 0; i < N; i++) {
          const a = cs[i],
            b = sn[i],
            c = cs[i + 1],
            d = sn[i + 1];
          // (seen from outside each triangle turns the same way round)
          pos[p++] = a * r0; pos[p++] = y0; pos[p++] = b * r0;
          pos[p++] = c * r0; pos[p++] = y0; pos[p++] = d * r0;
          pos[p++] = c * r1; pos[p++] = y1; pos[p++] = d * r1;
          pos[p++] = a * r0; pos[p++] = y0; pos[p++] = b * r0;
          pos[p++] = c * r1; pos[p++] = y1; pos[p++] = d * r1;
          pos[p++] = a * r1; pos[p++] = y1; pos[p++] = b * r1;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

export function lanternCake() {
  const g = new THREE.Group(),
    dtex = [0, 1, 2].map(doorTex),
    dmat = dtex.map(map => new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, bumpMap: paperBump, bumpScale: 0.5 })),
    dgeo = new THREE.PlaneGeometry(0.75, 1);
  dgeo.translate(0, 0.5, 0);
  let on = g;
  const tiers = TIERS.map((t, i) => {
    const grp = new THREE.Group();
    on.add(grp);
    const side = pleats(t);
    grp.add(side.m);
    // what stands on it rides on `top`
    const top = new THREE.Group();
    grp.add(top);
    const ice = slab(circlePts(t.r * 1.025, 3 + i, 56), ICE, ICE, paper(t.ice), whiteEdge);
    top.add(ice);
    // the card it is folded on, in the tier's own colour: lying flat, the cake shows a ring of every colour
    const base = slab(circlePts(t.r, 3 + i, 56), 0.035, 0.035, paper(t.a), paper(t.b));
    grp.add(base);
    // the icing hangs over the edge on hinges: flat out like petals while the tier is low, down along it when it is up
    const drips = [],
      m = Math.round(t.r * 8),
      w = ((Math.PI * 2 * t.r) / m) * 1.14;
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2,
        q = ((k * 37 + i * 5) % 11) / 11,
        long = t.h * (0.13 + q * 0.2),
        pts = [[-w / 2, 0]];
      for (let s = 0; s <= 8; s++) {
        const u = s / 8;
        pts.push([-w / 2 + w * u, -0.05 - long * Math.pow(Math.sin(Math.PI * u), 1.6)]);
      }
      pts.push([w / 2, 0]);
      const hinge = new THREE.Group(),
        c = card(pts, 0.025, paper(t.ice, { side: THREE.DoubleSide }), whiteEdge);
      hinge.position.set(Math.cos(a) * t.r * 1.03, ICE * 0.6, Math.sin(a) * t.r * 1.03);
      hinge.rotation.order = 'YXZ';
      hinge.rotation.y = Math.PI / 2 - a;
      hinge.add(c);
      top.add(hinge);
      drips.push(hinge);
    }
    const doors = [];
    for (let k = 0; k < t.doors; k++) {
      const a = Math.PI * ((k + 0.5) / t.doors),
        d = new THREE.Mesh(dgeo, dmat[0]);
      d.position.set(Math.cos(a) * (t.r + 0.04), 0.06, Math.sin(a) * (t.r + 0.04));
      d.rotation.y = Math.PI / 2 - a;
      d.castShadow = true;
      grp.add(d);
      doors.push(d);
    }
    on = top;
    return { t, grp, side, base, top, drips, doors, k: -1 };
  });
  const cake = {
    g,
    tiers,
    /** where something stands that rides on it */
    top: tiers[3].top,
    ice: ICE,
    /** its height as it stands now, by how open each tier is */
    height: ks => TIERS.reduce((h, t, i) => h + tall(t, ks[i]) + ICE, 0),
    pose(ks, lean = 0) {
      tiers.forEach((q, i) => {
        const h = tall(q.t, ks[i]);
        q.grp.rotation.z = (lean * (i + 1)) / 7;
        if (Math.abs(ks[i] - q.k) < 1e-4) return;
        q.k = ks[i];
        q.side.set(h);
        q.top.position.y = h;
        const k = Math.max(0, Math.min(1, ks[i]));
        const out = 1 + (0.34 / q.t.r) * (1 - Math.min(1, k * 2.2));
        q.base.scale.set(out, 1, out);
        for (const d of q.drips) {
          d.rotation.x = -1.42 * (1 - Math.pow(k, 0.6)) - 0.05;
          d.scale.y = mix(0.3, 1, Math.min(1, k * 1.8));
        }
        for (const d of q.doors) {
          d.visible = k > 0.24;
          d.scale.set(q.t.h * 0.56, Math.max(0.01, h * 0.6), 1);
        }
      });
    },
    /** who looks out: 0 eyes, 1 nobody, 2 eyes shut */
    look(i, k, f) {
      const d = tiers[i].doors[k];
      if (d) d.material = dmat[f];
    }
  };
  cake.pose([0, 0, 0, 0]);
  return cake;
}
const mix = (a, b, k) => a + (b - a) * k;
const tall = (t, k) => Math.max(0.02, FLAT + (t.h - FLAT) * k);
