// The jetties of the islands (Oscar: "keep the jetties at the other islands we can then travel by boat"). The beach and the
// rainbow island have theirs already; the village, the meadow and the forest each get one of their own look: the village a
// white one with blue posts and a lantern, the meadow a rustic one with a box of flowers, the forest one of round logs with
// moss on its posts. The boat (boat.js) comes in at any of them; it finds them in S.shared.jetties.
import { THREE, paper, slab, edgeMat, card, circlePts } from './kit.js';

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
    if (kind === 'wei') {   // a box of paper flowers on the deck, out past the first posts (Oscar: they were four balls in a box hanging over the grass)
      const A = 1.45, [bx, bz] = p(A, -W + .14), box = m3(new THREE.BoxGeometry(.56, .18, .22), '#b9875a'); box.position.set(bx, h + .09, bz); box.rotation.y = rot; root.add(box);
      const soil = m3(new THREE.BoxGeometry(.5, .02, .16), '#7a5a3e'); soil.position.set(bx, h + .175, bz); soil.rotation.y = rot; root.add(soil);
      const petals = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = .085 * (.62 + .38 * Math.abs(Math.cos(a * 2.5))); return [Math.cos(a) * r, Math.sin(a) * r]; });
      ['#f4a6c4', '#f2d86b', '#bba6ea', '#fbf5ea', '#e98f8f'].forEach((c, i) => {
        const [fx, fz] = p(A - .2 + i * .1, -W + .14 + (i % 2 ? .04 : -.04)), tall = .14 + (i % 3) * .05, fl = new THREE.Group(); fl.position.set(fx, h + .18, fz); root.add(fl);
        const st = m3(new THREE.CylinderGeometry(.01, .012, tall, 4), '#7fa676'); st.position.y = tall / 2; fl.add(st);
        const leaf = card([[0, 0], [.06, .025], [.09, .0], [.05, -.015]], .006, paper('#86ad6e')); leaf.position.y = tall * .4; leaf.rotation.y = i * 1.3; fl.add(leaf);
        const head = new THREE.Group(); head.position.y = tall; head.rotation.x = -.55; head.rotation.z = (i - 2) * .12; fl.add(head);   // (tipped up towards us)
        head.add(card(petals, .008, paper(c))); const mid = card(circlePts(.032, 9, 12), .008, paper(i === 1 ? '#e0a14e' : '#f2c65c')); mid.position.z = .009; head.add(mid); }); }
  }
  const entry = { name: kind, stand: S.at(p(len - .45, 0)), moor: S.at(p(len + 1.35, 0)) };
  (S.shared.jetties = S.shared.jetties || []).push(entry);
  return entry;
}
