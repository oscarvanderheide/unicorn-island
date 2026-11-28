// The jetties of the islands (Oscar: "keep the jetties at the other islands we can then travel by boat"). The beach and the
// rainbow island have theirs already; the village, the meadow and the forest each get one of their own look: the village a
// white one with blue posts and a lantern, the meadow a rustic one with a box of flowers, the forest one of round logs with
// moss on its posts. The boat (boat.js) comes in at any of them; it finds them in S.shared.jetties.
import { THREE, paper, slab, edgeMat } from './kit.js';

const m3 = (geo, col, o) => { const m = new THREE.Mesh(geo, paper(col, o)); m.castShadow = m.receiveShadow = true; return m; };

/** a jetty on this set's shore (the set's own measure): from `at` on the shore out along `dir` for `len`, its deck at `h`.
 *  `kind`: 'dorp' | 'wei' | 'bos' for its look */
export function jetty(S, kind, at, dir, h = -.12, len = 3.2) {
  const [x, z] = at, l = Math.hypot(dir[0], dir[1]), ux = dir[0] / l, uz = dir[1] / l, nx = -uz, nz = ux, W = .6;
  const p = (a, s) => [x + ux * a + nx * s, z + uz * a + nz * s], root = S.root, rot = Math.atan2(-uz, ux);
  const LOOK = { dorp: { plank: '#f3ece0', post: '#5f86b0' }, wei: { plank: '#c9a878', post: '#8d6a48' }, bos: { plank: '#a97a4e', post: '#6f5a48' } }[kind] || { plank: '#c9a878', post: '#8d6a48' };
  {
    S.floor(h, [p(-.9, -W), p(len, -W), p(len, W), p(-.9, W)]);
    if (kind === 'bos') for (let a = -.7; a < len; a += .3) { const lg = m3(new THREE.CylinderGeometry(.14, .14, 2 * W + .1, 8), a % .6 < .3 ? LOOK.plank : '#b9875a'); const [cx, cz] = p(a + .14, 0); lg.rotateY(rot); lg.rotateX(Math.PI / 2); lg.position.set(cx, h - .1, cz); root.add(lg); }   // (round logs side by side, across the way)
    else for (let a = -.7; a < len; a += .32) root.add(slab([p(a, -W - .05), p(a + .28, -W - .05), p(a + .28, W + .05), p(a, W + .05)], h, .06, paper(LOOK.plank), edgeMat));
    for (const a of [.9, len - .15]) for (const s of [-W, W]) { const [px, pz] = p(a, s), m = m3(new THREE.CylinderGeometry(.07, .07, 1.8, 8), LOOK.post); m.position.set(px, h - .55, pz); root.add(m);
      if (kind === 'bos') { const moss = m3(new THREE.CylinderGeometry(.09, .09, .1, 8), '#8fb36a'); moss.position.set(px, h + .3, pz); root.add(moss); } }
    if (kind === 'dorp') { const [px, pz] = p(len - .15, W), pole = m3(new THREE.CylinderGeometry(.035, .035, 1.2, 6), '#5f86b0'); pole.position.set(px, h + .6, pz); root.add(pole);   // a little lantern on the end post
      const lamp = m3(new THREE.BoxGeometry(.18, .24, .18), '#fbf5ea'); lamp.position.set(px, h + 1.3, pz); root.add(lamp); const cap = m3(new THREE.ConeGeometry(.16, .14, 4), '#5f86b0'); cap.position.set(px, h + 1.49, pz); cap.rotation.y = Math.PI / 4; root.add(cap); }
    if (kind === 'wei') { const [bx, bz] = p(.4, -W + .12), bx2 = m3(new THREE.BoxGeometry(.5, .2, .22), '#b9875a'); bx2.position.set(bx, h + .1, bz); bx2.rotation.y = rot; root.add(bx2);   // a box of flowers by the start
      ['#f4a6c4', '#f2d86b', '#bba6ea', '#fbf5ea'].forEach((c, i) => { const f = m3(new THREE.SphereGeometry(.07, 8, 6), c); const [fx, fz] = p(.25 + i * .1, -W + .12); f.position.set(fx, h + .27, fz); root.add(f); }); }
  }
  const entry = { name: kind, stand: S.at(p(len - .45, 0)), moor: S.at(p(len + 1.35, 0)) };
  (S.shared.jetties = S.shared.jetties || []).push(entry);
  return entry;
}
