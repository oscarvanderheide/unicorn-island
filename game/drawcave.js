// The cave with the wall where drawings walk, on the painter's ledge halfway up the meadow's mountain (docs/islands/wei-cave/README.md):
// an open mouth in the rock with warm light in it, right of the third climbing wall. A tap, and she walks up and in: cavewall.js.
// Only by a tap: the pillars' landing lies right before it, and she must not be drawn in on her way up to the nest.
//   over the mouth   a drawing walks to and fro on the rock itself: a red worm, and once she has drawn, the last one that got up inside
import { THREE, paper, card, slab, blob, PAPER } from './kit.js';
import { E, S as SM, piece, ink } from './cut.js';
import { onFace } from './alpine.js';
import { somebodyOf } from './walldraw.js';
import { openCaveWall, strip } from './cavewall.js';

const WIDE = 1.12,
  TALL = 1.5,
  // (the strip over the mouth: how high over the ledge its feet go, and how large its square is)
  UP = 1.8,
  BIG = 1.12;

/** the mouth, a little crooked: `k` how far out from the opening itself */
const arch = (k, low = 0) =>
  [
    [-0.5, 0],
    [-0.54, 0.3],
    [-0.5, 0.62],
    [-0.4, 0.86],
    [-0.2, 0.99],
    [0.06, 1.01],
    [0.3, 0.93],
    [0.46, 0.7],
    [0.52, 0.36],
    [0.5, 0]
  ].map(([x, y]) => [x * WIDE + Math.sign(x) * k * Math.min(1, Math.abs(x) * 2.4), y ? y * TALL + k * y : low]);
const smooth = pts => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(40).map(p => [p.x, p.y]);

/** what is seen through it: dark at the sides, and at the back a wall in warm light */
function inside() {
  const cv = document.createElement('canvas'),
    w = 256,
    h = 340,
    g = cv.getContext('2d');
  cv.width = w;
  cv.height = h;
  g.colour = true;
  g.fillStyle = '#4a3644';
  g.fillRect(0, 0, w, h);
  piece(g, '#6d4c4c', SM([[44, 340], [40, 190], [70, 96], [130, 66], [196, 92], [220, 190], [216, 340]]), 0.5); // prettier-ignore
  piece(g, '#c99a68', SM([[72, 340], [70, 210], [94, 130], [132, 108], [176, 128], [194, 210], [190, 340]]), 0.5); // prettier-ignore
  const glow = g.createRadialGradient(132, 236, 0, 132, 236, 120);
  glow.addColorStop(0, 'rgba(255,226,150,.95)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  ink(g, '#8c6a5c', E(130, 338, 120, 26));
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = 0.5;
  g.fillStyle = g.createPattern(PAPER, 'repeat');
  g.fillRect(0, 0, w, h);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** pts: the rock's outline; near: [x, z] by the face; y: the ledge; come(then): brings her to this ledge from another one. Gives back { step, state, table } */
export function drawCave(S, { pts, near, y, come }) {
  const { girl, sfx } = S,
    f = onFace(pts, ...near),
    yaw = Math.atan2(f.nx, f.nz),
    [ox, oz] = S.at([0, 0]),
    before = d => [f.x + f.nx * d + ox, f.z + f.nz * d + oz];
  const g = new THREE.Group();
  g.position.set(f.x, y, f.z);
  g.rotation.y = yaw;
  S.root.add(g);
  // the rock round it: two layers of cut card, one before the other, and the picture behind them
  const ring = (out, inn, z, t, col) => {
    const m = card(smooth(arch(out)), t, paper(col), paper(col), [smooth(arch(inn, 0.001)).reverse()]);
    m.position.z = z;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  ring(0.2, 0, 0, 0.22, '#d3c5b8');
  ring(0.1, -0.08, 0, 0.11, '#8f7470');
  const shape = new THREE.Shape(smooth(arch(0.06)).map(([a, b]) => new THREE.Vector2(a, b))),
    geo = new THREE.ShapeGeometry(shape),
    P = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / (WIDE + 0.3) + 0.5, P.getY(i) / (TALL + 0.12));
  const map = inside(),
    back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.95, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.45 }));
  back.position.z = 0.03;
  g.add(back);
  // the doorstep: flat stones
  [
    [-0.06, 0.28, 0.52, 0.18, 31, '#d8cabc'],
    [-0.62, 0.34, 0.24, 0.14, 32, '#c6b6aa']
  ].forEach(([x, z, rx, rz, seed, col], i) => g.add(slab(blob(x, z, rx, rz, seed, 24), 0.045 + i * 0.004, 0.045, paper(col), paper('#efe6d4'))));

  /* ---------------- whoever walks on the rock over it ---------------- */
  const LINE = Array.from({ length: 31 }, (_, i) => [i * 2.4, 40 - Math.sin(i * 0.3) * 12]);
  const mat = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.95 }),
    walker = new THREE.Mesh(new THREE.PlaneGeometry(BIG, BIG), mat);
  let who = null,
    at = -0.1,
    dir = 1,
    clock = 0;
  const show = c => {
    who = c;
    mat.map?.dispose();
    const tex = new THREE.CanvasTexture(strip(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.repeat.x = 0.25;
    mat.map = tex;
    mat.needsUpdate = true;
  };
  show(somebodyOf([LINE], ['#a8432c']));
  walker.position.set(at, UP + BIG * 0.42, 0.05);
  walker.renderOrder = 2;
  walker.userData.live = true;
  g.add(walker);

  /* ---------------- in ---------------- */
  // (one big place for a finger: the mouth and the rock over it)
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.7, 0.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  hit.position.set(0.05, 1.35, 0.1);
  hit.userData.walkIn = true;
  g.add(hit);
  let open = null,
    times = 0;
  const enter = () => {
    if (open || S.playing()) return;
    S.faceTo(f.x + ox, f.z + oz);
    const sister = S.zus(),
      uni = S.uni;
    sfx.swish(1);
    open = openCaveWall({
      sfx,
      girls: [girl, ...(sister?.out ? [sister] : [])].map(q => ({ kid: q.kid, wear: q.wear })),
      uni: S.hatched() && !uni.away ? uni.spec : null,
      closed(newest) {
        open = null;
        if (newest) show(newest);
      }
    });
    if (!open) return;
    times++;
    // (her unicorn waits on the grass beside the mouth, clear of its edge)
    if (S.hatched() && !uni.away) {
      const [x, z] = before(0.85);
      uni.x = x - 1.05 * f.nz;
      uni.z = z + 1.05 * f.nx;
    }
  };
  const go = () => S.walkThen(...before(0.62), enter, 0.4);
  S.tap(
    hit,
    () => {
      if (S.playing() || open) return;
      if (Math.abs((girl.y || 0) - y) < 0.6) go();
      // (from another ledge a tap brings her to this one; what is in it she finds there)
      else come();
    },
    'tekengrot'
  );
  return {
    state: () => ({ open: !!open, times, over: who.kind, here: open ? open.state() : null }),
    table: () => open,
    step({ dt }) {
      if (open || Math.hypot(girl.x - ox - f.x, girl.z - oz - f.z) > 16) return;
      clock += dt;
      at += dir * dt * 0.13;
      if (Math.abs(at) > 0.24) dir = -Math.sign(at);
      // (six pictures a second, like a drawing that is drawn again and again)
      const n = Math.floor(clock * 6);
      mat.map.offset.x = (n % 4) * 0.25;
      walker.position.x = Math.round(at * 60) / 60;
      walker.scale.x = dir * who.side;
    }
  };
}
