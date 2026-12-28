// The paint in the fair's workshop: one big puddle on the floor, between the shelf with the buckets and the sheet. A tap on a bucket (fair-barn.js) pours its colour into
// it, and then all of it is that colour. Nothing mixes, nothing else to operate: walk through, run through, hop through on the pogo stick (fair-workshop.js), and
// that is the colour of her prints. There is always paint in it: what was poured last.
import { THREE, slab, blob, paper, whiteEdge } from './kit.js';

/** the buckets, from left to right, the upper shelf first. Each must show on every one of the papers (PAPERS in fair.js) */
export const COLOURS = ['#e2574f', '#f0914a', '#f3c93f', '#6fbf62', '#4f9fdc', '#8f6ad0', '#ec64a4', '#fdf8ee'];
const RUN = 0.55; // so many seconds, and a new colour is out at the edge
export const PUDDLE = { x: 10.6, z: 14.3, rx: 1.35, rz: 0.92 };

export function puddles(S) {
  const { root } = S,
    PX = 80, // the drawing on it: so many points to a step
    P = { ...PUDDLE, col: COLOURS[2], poured: 0 },
    g = new THREE.Group(),
    pts = blob(0, 0, P.rx, P.rz, 41, 56, 0.1),
    under = [];
  g.position.set(P.x, 0, P.z);
  g.userData.live = g.userData.walkIn = true;
  const lay = m => (g.add(m), under.push(m));
  lay(slab(pts, 0.028, 0.011, paper(P.col), whiteEdge));
  // (a few drops of its own round it)
  for (const [a, d, r] of [[0.5, 1.25, 0.12], [2.3, 1.22, 0.16], [3.5, 1.24, 0.09], [5.3, 1.28, 0.13]])
    lay(slab(blob(Math.cos(a) * P.rx * d, Math.sin(a) * P.rz * d, r, r * 0.8, a * 4, 16, 0.12), 0.026, 0.008, paper(P.col), whiteEdge));
  const dye = under.map(m => [].concat(m.material).findIndex(q => q === paper(P.col)));
  const paintIt = () => under.forEach((m, i) => (Array.isArray(m.material) ? (m.material = m.material.map((q, k) => (k === dye[i] ? paper(P.col) : q))) : (m.material = paper(P.col))));
  // what moves on it, cut to its shape: the new colour running out over the old one, and rings
  const W = P.rx * 2.4,
    H = P.rz * 2.4,
    cv = document.createElement('canvas'),
    c = cv.getContext('2d');
  cv.width = Math.round(W * PX);
  cv.height = Math.round(H * PX);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.0295;
  top.receiveShadow = true;
  top.renderOrder = 1;
  g.add(top);
  root.add(g);
  let rings = [],
    runs = null; // { col, t }: poured in, on its way to the edge
  const draw = () => {
    c.clearRect(0, 0, cv.width, cv.height);
    map.needsUpdate = true;
    c.save();
    c.scale(PX, PX);
    c.translate(W / 2, H / 2);
    c.beginPath();
    pts.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](x * 0.985, z * 0.98));
    c.clip();
    if (runs) {
      const k = 1 - (1 - runs.t / RUN) ** 2;
      c.fillStyle = runs.col;
      c.beginPath();
      c.ellipse(0.1, 0, 0.2 + k * P.rx * 1.25, 0.15 + k * P.rz * 1.25, 0, 0, 7);
      c.fill();
    }
    // light rings, as on wet paint
    c.strokeStyle = 'rgba(255,255,255,.3)';
    c.lineWidth = 0.035;
    for (const k of [0.45, 0.72]) {
      c.beginPath();
      c.ellipse(-0.1, -0.05, P.rx * k, P.rz * k, 0, 0.4, 4.4);
      c.stroke();
    }
    c.strokeStyle = '#ffffff';
    c.lineWidth = 0.05;
    for (const m of rings) {
      c.globalAlpha = 0.7 * (1 - m.t / 0.9);
      c.beginPath();
      c.ellipse(m.x, m.z, 0.15 + m.t * 0.7, (0.15 + m.t * 0.7) * 0.75, 0, 0, 7);
      c.stroke();
    }
    c.restore();
  };
  draw();
  const ring = (x, z) => rings.length < 30 && rings.push({ x: x - P.x, z: z - P.z, t: 0 });
  return {
    /** the puddle, if that spot of the floor is in it, or null. `col`: its colour, `poured`: how often it has got another one */
    at: (x, z) => (Math.hypot((x - P.x) / (P.rx * 0.96), (z - P.z) / (P.rz * 0.96)) < 1 ? P : null),
    /** a bucket is poured out into it */
    pour(col) {
      // (one more before the last has run out: that one is done)
      if (runs) paintIt();
      runs = { col, t: 0 };
      P.col = col;
      P.poured++;
      ring(P.x + 0.1, P.z);
    },
    /** a foot in it */
    tread: ring,
    step(dt, unseen) {
      g.visible = !unseen;
      if (!rings.length && !runs) return;
      for (const m of rings) m.t += dt;
      rings = rings.filter(m => m.t < 0.9);
      if (runs && (runs.t += dt) >= RUN) {
        runs = null;
        paintIt();
      }
      draw();
    },
    colour: () => P.col
  };
}
