// Her mama in the sky, whole at once, for the films after the mountain's (Oscar, 2026-12-22: "we see the constellation
// thing above the castle tower. But its missing the last star: the tip of the horn"): the lines and stars of the picture,
// the empty spot at the tip of her horn, blinking, her own drawing faint inside; and two wings of starlight, which she can
// open (so that her baby, down on the cake, wants to fly to her). It hangs in the air above the castle, seen from the cake.
import { THREE, card, PAPER } from './kit.js';
import { cutout, FIGS } from './figures.js';
import { UNICORN_STARS as DOTS } from './constellation.js';
import { drawWing, wingOutline } from './wing.js';

const PX = 0.0128,
  pos = ([u, v]) => [-(u - 140) * PX, (142 - v) * PX];
const ring = (n, r0, r1) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / n,
      q = i % 2 ? r1 : r0;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });

export function mamaSky(S) {
  const g = new THREE.Group(),
    mats = [];
  g.userData.live = true;
  g.visible = false;
  S.world(g);
  // (k: how strongly this one shows when the whole picture is there)
  const lit = (color, k, map = null) => {
    const m = new THREE.MeshBasicMaterial({
      color,
      map,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide
    });
    m.toneMapped = false;
    mats.push({ m, k });
    return m;
  };
  const stick = (a, b, w, m, z = 0.01, into = g) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      q = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + w * 0.5, w), m);
    q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
    q.rotation.z = Math.atan2(dy, dx);
    into.add(q);
  };
  // (what lights up as the light passes: which star it comes to, and the thing itself)
  const drawn = [];
  const P = DOTS.map(pos),
    lineM = lit('#ffe9a8', 0.85),
    starM = lit('#fff6d0', 1);
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length],
      part = 0.6,
      had = g.children.length;
    // (the horn's two lines stop short of the missing star)
    if (i === 0) stick(q, [q[0] + (p[0] - q[0]) * part, q[1] + (p[1] - q[1]) * part], 0.045, lineM);
    else if (i === P.length - 1) stick(p, [p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part], 0.045, lineM);
    else stick(p, q, 0.045, lineM);
    drawn.push([i + 1, g.children[had]]);
    if (!i) return;
    const s = card(ring(4, 0.17, 0.06), 0.01, starM);
    s.castShadow = s.receiveShadow = false;
    s.position.set(p[0], p[1], 0.02);
    g.add(s);
    drawn.push([i, s]);
  });
  const gapM = lit('#fff6d0', 0),
    gapFill = lit('#ffe9a8', 0),
    five = ring(5, 0.27, 0.145);
  five.forEach((p, i) => {
    const q = five[(i + 1) % 10];
    stick([p[0] + P[0][0], p[1] + P[0][1]], [q[0] + P[0][0], q[1] + P[0][1]], 0.035, gapM, 0.03);
  });
  const fill = new THREE.Mesh(
    new THREE.ShapeGeometry(new THREE.Shape(five.map(p => new THREE.Vector2(...p)))),
    gapFill
  );
  fill.position.set(P[0][0], P[0][1], 0.025);
  g.add(fill);
  const texOf = c => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const her = new THREE.Mesh(
    new THREE.PlaneGeometry(FIGS.grown.w * PX, FIGS.grown.h * PX),
    lit('#ffffff', 0.42, texOf(cutout(FIGS.grown.w, FIGS.grown.h, c => FIGS.grown.draw(c, 0), PAPER, 1)))
  );
  her.scale.x = -1;
  her.position.set(0, (142 - FIGS.grown.h / 2) * PX, -0.02);
  g.add(her);
  // the wings: soft and round like every wing in the game (wing.js), drawn in light, a star on every lobe. Their root is at
  // her shoulder; she looks left, so they reach out to the right
  const W = 300,
    H = 240,
    U = 200,
    wingTex = texOf(
      cutout(
        W,
        H,
        c => {
          drawWing(c, 24, 196, U, -1);
        },
        PAPER,
        1
      )
    ),
    edge = wingOutline(40).map(([x, y]) => [-x, y]);
  const wing = (far, tint, k) => {
    const o = new THREE.Group(),
      m = new THREE.Mesh(new THREE.PlaneGeometry(W / U, H / U), lit(tint, k, wingTex));
    m.position.set((W / 2 - 24) / U, (196 - H / 2) / U, 0);
    o.add(m);
    edge.forEach((p, i) => stick(p, edge[(i + 1) % edge.length], 0.016, lineM, 0.01, o));
    for (const i of [2, 9, 16, 22, 28, 34]) {
      const s = card(ring(4, 0.075, 0.027), 0.01, starM);
      s.castShadow = s.receiveShadow = false;
      s.position.set(edge[i][0], edge[i][1], 0.02);
      o.add(s);
    }
    const [x, y] = pos([168, 146]);
    o.position.set(x - (far ? 0.14 : 0), y, far ? -0.06 : 0.04);
    g.add(o);
    return o;
  };
  const back = wing(true, '#b9b0ea', 0.55),
    front = wing(false, '#f3e6ff', 0.75);
  // little stars round her
  const dustM = lit('#fbf5ea', 0.8);
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.02 + (i % 3) * 0.013, 6), dustM);
    m.position.set((((i * 37) % 100) / 100) * 17 - 8.5, (((i * 53) % 100) / 100) * 6 - 2.4, -0.2);
    g.add(m);
  }
  const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
  let shown = 0,
    traced = 1,
    open = 0;
  return {
    /** where the picture's middle hangs ([x, y, z], the world's measure), how big, and what it faces ([x, z]) */
    place([x, y, z], size, [ex, ez]) {
      g.position.set(x, y, z);
      g.scale.setScalar(size);
      g.rotation.y = Math.atan2(ex - x, ez - z);
    },
    /** right above a tower's top ([x, z, y]) as the camera sees it at this moment, from wherever it looks: her middle on the line
     *  through the tower, a little behind it, her hooves just clear of the battlements */
    above(cam, [tx, tz, ty], size, clear = 0.9) {
      const { x, y, z } = cam.position,
        far = Math.hypot(tx - x, tz - z) || 1,
        k = (far + 3) / far;
      this.place([x + (tx - x) * k, y + (ty + clear - y) * k + 1.72 * size, z + (tz - z) * k], size, [x, z]);
    },
    /** the empty spot, in the world's measure */
    gapAt() {
      return g.localToWorld(new THREE.Vector3(P[0][0], P[0][1], 0.05)).toArray();
    },
    /** how much of the picture is there, star by star (0 to 1; 1 unless somebody says so): the light that draws it is at `spot(k)`, in the world's
     *  measure. Before `set` */
    count: P.length,
    trace(k) {
      traced = k;
      for (const [i, o] of drawn) o.visible = k >= 1 || i <= k * P.length;
    },
    spot(k) {
      const a = Math.max(0, Math.min(1, k)) * P.length,
        i = Math.floor(a) % P.length,
        q = P[(i + 1) % P.length],
        f = a - Math.floor(a);
      return g.localToWorld(new THREE.Vector3(P[i][0] + (q[0] - P[i][0]) * f, P[i][1] + (q[1] - P[i][1]) * f, 0.3)).toArray();
    },
    /** show: 0 to 1; wings: folded 0 to wide open 1; beat: 0 to 1, the empty spot's blink */
    set(show, wings, beat) {
      shown = show;
      open = wings;
      g.visible = show > 0.001;
      for (const q of mats) q.m.opacity = q.k * show;
      // (herself, faint, only as the last star is there)
      her.material.opacity *= ease((traced - 0.8) / 0.2);
      gapM.opacity = show * (0.35 + 0.65 * beat);
      gapFill.opacity = show * 0.45 * beat;
      const k = ease(wings);
      front.visible = back.visible = wings > 0.001;
      front.rotation.z = -0.75 + 1.05 * k;
      front.scale.setScalar(0.4 + 2.1 * k);
      back.rotation.z = -0.6 + 1.75 * k;
      back.scale.setScalar(0.35 + 1.95 * k);
    },
    state: () => ({ shown: +shown.toFixed(2), open: +open.toFixed(2) })
  };
}
