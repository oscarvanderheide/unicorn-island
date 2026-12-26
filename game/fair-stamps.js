// The five shapes on the workshop's floor (docs/islands/regenboog-street.md, "The workshop as a paper barn"): stamps to choose from by going there, as the
// puddles are the paint. The pogo stick lands on one, and that is the shape under its foot from then on; the puddle gives the colour.
//   a shape   a low wooden block with the shape on it in thick card. Landed on: it gives a little, and springs up again
//   a tap     the pogo stick goes there by itself and home again, with that shape under it (fair-workshop.js)
import { THREE, slab, circlePts, paper, whiteEdge } from './kit.js';
import { stampPts } from './paperworks.js';

// (in a loose bow along the front of the sheet, in the picture wherever she is on it, and on no way from a puddle to the sheet: she lands on one only when she wants to)
export const PADS = [
  { kind: 3, x: 16.0, z: 18.15, col: '#ea7f86' },
  { kind: 7, x: 17.12, z: 17.95, col: '#ee8f5f' },
  { kind: 5, x: 18.22, z: 18.02, col: '#a98bd8' },
  { kind: 2, x: 19.34, z: 17.92, col: '#f0b93f' },
  { kind: 6, x: 20.45, z: 18.12, col: '#64ace0' }
];
const R = 0.46;

export function stamps(S) {
  const list = PADS.map((p, i) => {
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.userData.live = g.userData.tapWhenVisible = g.userData.walkIn = true;
    g.add(slab(circlePts(R, i + 11, 26), 0.045, 0.034, paper('#dcb083'), whiteEdge));
    // (askew, each its own way, as somebody put them down)
    const top = slab(stampPts(p.kind, 0.32), 0.085, 0.045, paper(p.col), whiteEdge);
    top.rotation.y = [0.2, -0.14, 0.1, 0.3, -0.2][i];
    g.add(top);
    S.root.add(g);
    return { ...p, g, t: 9 };
  });
  return {
    list,
    /** the block at (x, z), the set's measure, or null */
    at(x, z) {
      const far = p => Math.hypot(p.x - x, p.z - z),
        p = list.reduce((a, b) => (far(b) < far(a) ? b : a));
      return far(p) < R + 0.12 ? p : null;
    },
    press(p) {
      p.t = 0;
    },
    step(dt) {
      for (const p of list) {
        if (p.t > 1.2) continue;
        p.t += dt;
        const k = Math.exp(-p.t * 4) * Math.cos(p.t * 17);
        p.g.scale.set(1 + 0.09 * k, Math.max(0.2, 1 - 0.8 * k), 1 + 0.09 * k);
        if (p.t > 1.2) p.g.scale.set(1, 1, 1);
      }
    }
  };
}
