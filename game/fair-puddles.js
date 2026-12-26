// The paint in the fair's workshop: three big puddles on the floor, far apart, so that she chooses which one she goes through and none lies in her way. Nothing to
// operate: walk through, run through, hop through on the pogo stick (fair-workshop.js).
//   her shoes      have the puddle's colour, mixed with what was still on them: from the blue one through the yellow one makes green. Once more through the
//                  yellow, and they are yellower
//   the puddle     where she goes through with another colour on her shoes she draws a streak of the mixture; it sinks away again
//   the pogo stick landing in one throws blots of paint round about
import { THREE, slab, blob, paper, whiteEdge } from './kit.js';

export const PUDDLES = [
  { name: 'geel', x: 9.95, z: 12.5, rx: 1.3, rz: 0.88, col: '#f2d050', is: [0, 1, 0] },
  { name: 'blauw', x: 10.5, z: 18.95, rx: 1.3, rz: 0.82, col: '#7fbce6', is: [0, 0, 1] },
  { name: 'rood', x: 20.1, z: 14.9, rx: 1.15, rz: 0.95, col: '#ea7f86', is: [1, 0, 0] }
];
const lerp = (a, b, k) => a + (b - a) * k,
  rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
// what red, yellow and blue make together, each there or not
const CUBE = { '000': '#e9e2d2', 100: '#e8737b', '010': '#efc53c', '001': '#64ace0', 110: '#f0964f', '011': '#74be6e', 101: '#9c7dd4', 111: '#9c7058' };
export function mixed([r, y, b]) {
  const top = Math.max(r, y, b) || 1,
    q = [r / top, y / top, b / top],
    out = [0, 0, 0];
  for (const [k, c] of Object.entries(CUBE)) {
    const part = [...k].reduce((a, on, i) => a * (on === '1' ? q[i] : 1 - q[i]), 1);
    rgb(c).forEach((v, i) => (out[i] += v * part));
  }
  return hex(out);
}
/** what is on her shoes after puddle `p`, with `old` still on them (or null) */
export const stir = (p, old) => {
  const n = old ? old.reduce((a, b) => a + b, 0) : 1;
  return p.is.map((v, i) => v + (old ? (old[i] / n) * 0.9 : 0));
};

export function puddles(S) {
  const { root } = S;
  const PX = 80; // the drawing on a puddle: so many points to a step
  const list = PUDDLES.map((p, i) => {
    const g = new THREE.Group(),
      pts = blob(0, 0, p.rx, p.rz, 41 + i * 7, 56, 0.1);
    g.position.set(p.x, 0, p.z);
    g.userData.live = g.userData.walkIn = true;
    g.add(slab(pts, 0.028, 0.011, paper(p.col), whiteEdge));
    // (a few drops of its own round it)
    for (const [a, d, r] of [[0.5, 1.25, 0.12], [2.3, 1.22, 0.16], [3.5, 1.24, 0.09], [5.3, 1.28, 0.13]])
      g.add(slab(blob(Math.cos(a + i) * p.rx * d, Math.sin(a + i) * p.rz * d, r, r * 0.8, i * 4 + 3, 16, 0.12), 0.026, 0.008, paper(p.col), whiteEdge));
    // the streaks on it, cut to its shape
    const W = p.rx * 2.4,
      H = p.rz * 2.4,
      cv = document.createElement('canvas');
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
    return { p, g, pts, cv, c: cv.getContext('2d'), map, W, H, marks: [], left: 1 };
  });
  const draw = q => {
    const { c, cv } = q;
    c.clearRect(0, 0, cv.width, cv.height);
    q.map.needsUpdate = true;
    c.save();
    c.scale(PX, PX);
    c.translate(q.W / 2, q.H / 2);
    c.beginPath();
    q.pts.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](x * 0.985, z * 0.98));
    c.clip();
    // light rings, as on wet paint
    c.strokeStyle = 'rgba(255,255,255,.3)';
    c.lineWidth = 0.035;
    for (const k of [0.45, 0.72]) {
      c.beginPath();
      c.ellipse(-0.1, -0.05, q.p.rx * k, q.p.rz * k, 0, 0.4, 4.4);
      c.stroke();
    }
    for (const m of q.marks) {
      const k = Math.min(1, m.t / 0.25),
        a = Math.min(1, (9 - m.t) / 5);
      c.globalAlpha = Math.max(0, a) * (m.ring ? 0.5 : 0.95);
      c.beginPath();
      if (m.ring) {
        // (a step in its own colour: a ring runs out)
        if (m.t > 0.9) continue;
        c.globalAlpha = 0.7 * (1 - m.t / 0.9);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 0.05;
        c.ellipse(m.x, m.z, 0.15 + m.t * 0.7, (0.15 + m.t * 0.7) * 0.75, 0, 0, 7);
        c.stroke();
      } else {
        c.fillStyle = m.col;
        c.ellipse(m.x, m.z, m.r * (0.6 + 0.4 * k) * 1.25, m.r * (0.6 + 0.4 * k), m.a, 0, 7);
        c.fill();
      }
    }
    c.restore();
  };
  list.forEach(draw);
  return {
    /** the puddle at that spot of the floor, or null */
    at: (x, z) => list.find(q => Math.hypot((x - q.p.x) / (q.p.rx * 0.96), (z - q.p.z) / (q.p.rz * 0.96)) < 1)?.p || null,
    /** a foot in puddle p: a streak of `col` if that is another colour, `r` large, and a ring */
    tread(p, x, z, col, r = 0.24) {
      const q = list.find(e => e.p === p);
      if (col && col !== mixed(p.is)) q.marks.push({ x: x - p.x, z: z - p.z, col, r, a: (x * 7) % 3, t: 0 });
      q.marks.push({ x: x - p.x, z: z - p.z, ring: true, t: 0 });
      if (q.marks.length > 60) q.marks.splice(0, q.marks.length - 60);
    },
    step(dt, unseen) {
      for (const q of list) {
        q.g.visible = !unseen;
        if (!q.marks.length) continue;
        for (const m of q.marks) m.t += dt;
        q.marks = q.marks.filter(m => m.t < (m.ring ? 0.9 : 9));
        draw(q);
      }
    }
  };
}
