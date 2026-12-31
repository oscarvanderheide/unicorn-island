// The jetties of the islands (Oscar: "keep the jetties at the other islands we can then travel by boat"). The beach and the
// rainbow island have theirs already; the village, the meadow and the forest each get one of their own look: the village a
// white one with blue posts and a lantern, the meadow a rustic one with a box of flowers, the forest one of round logs with
// moss on its posts. The boat (boat.js) comes in at any of them; it finds them in S.shared.jetties.
import { THREE, paper, slab, edgeMat, card, circlePts, facet } from './kit.js';

const m3 = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** a jetty on this set's shore (the set's own measure): from `at` on the shore out along `dir` for `len`, its deck at `h`.
 *  `kind`: 'dorp' | 'wei' | 'bos' for its look */
export function jetty(S, kind, at, dir, h = -0.12, len = 3.2) {
  const [x, z] = at,
    l = Math.hypot(dir[0], dir[1]),
    ux = dir[0] / l,
    uz = dir[1] / l,
    nx = -uz,
    nz = ux,
    W = 0.6;
  const p = (a, s) => [x + ux * a + nx * s, z + uz * a + nz * s],
    root = S.root,
    rot = Math.atan2(-uz, ux);
  const LOOK = {
    dorp: { plank: '#f3ece0', post: '#5f86b0' },
    wei: { plank: '#c9a878', post: '#8d6a48' },
    bos: { plank: '#a97a4e', post: '#6f5a48' }
  }[kind] || { plank: '#c9a878', post: '#8d6a48' };
  {
    S.floor(h, [p(-0.9, -W), p(len, -W), p(len, W), p(-0.9, W)]).tread = 'wood';
    if (kind === 'bos')
      for (let a = -0.7; a < len; a += 0.3) {
        const lg = m3(
          facet(new THREE.CylinderGeometry(0.14, 0.14, 2 * W + 0.1, 6, 1, false, Math.PI / 6)),
          a % 0.6 < 0.3 ? LOOK.plank : '#b9875a'
        );
        const [cx, cz] = p(a + 0.14, 0);
        lg.rotateY(rot);
        lg.rotateX(Math.PI / 2);
        lg.position.set(cx, h - 0.1, cz);
        root.add(lg);
      } // (logs side by side, across the way: six-sided, folded card, flat on top)
    else
      for (let a = -0.7; a < len; a += 0.32)
        root.add(
          slab(
            [p(a, -W - 0.05), p(a + 0.28, -W - 0.05), p(a + 0.28, W + 0.05), p(a, W + 0.05)],
            h,
            0.06,
            paper(LOOK.plank),
            edgeMat
          )
        );
    for (const a of [0.9, len - 0.15])
      for (const s of [-W, W]) {
        const [px, pz] = p(a, s),
          // (the post ends inside the forest's moss cap, 0.25 to 0.35 above the deck: both tops at 0.35 flickered, Oscar)
          tall = kind === 'bos' ? 1.75 : 1.8,
          m = m3(new THREE.BoxGeometry(0.13, tall, 0.13), LOOK.post);
        m.position.set(px, h + (kind === 'bos' ? 0.3 : 0.35) - tall / 2, pz);
        m.rotation.y = rot;
        root.add(m);
        if (kind === 'bos') {
          const moss = m3(new THREE.BoxGeometry(0.17, 0.1, 0.17), '#8fb36a');
          moss.rotation.y = rot;
          moss.position.set(px, h + 0.3, pz);
          root.add(moss);
        }
      }
    if (kind === 'dorp') {
      const [px, pz] = p(len - 0.15, W),
        pole = m3(new THREE.BoxGeometry(0.07, 1.2, 0.07), '#5f86b0');
      pole.position.set(px, h + 0.6, pz);
      root.add(pole); // a little lantern on the end post
      const lamp = m3(new THREE.BoxGeometry(0.18, 0.24, 0.18), '#fbf5ea');
      lamp.position.set(px, h + 1.3, pz);
      root.add(lamp);
      const cap = m3(new THREE.ConeGeometry(0.16, 0.14, 4), '#5f86b0');
      cap.position.set(px, h + 1.49, pz);
      cap.rotation.y = Math.PI / 4;
      root.add(cap);
    }
    if (kind === 'wei') {
      // a box of paper flowers on the deck, out past the first posts (Oscar: they were four balls in a box hanging over the grass)
      const A = 1.45,
        [bx, bz] = p(A, -W + 0.14),
        box = m3(new THREE.BoxGeometry(0.56, 0.18, 0.22), '#b9875a');
      box.position.set(bx, h + 0.09, bz);
      box.rotation.y = rot;
      root.add(box);
      const soil = m3(new THREE.BoxGeometry(0.5, 0.02, 0.16), '#7a5a3e');
      soil.position.set(bx, h + 0.175, bz);
      soil.rotation.y = rot;
      root.add(soil);
      const petals = Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2,
          r = 0.085 * (0.62 + 0.38 * Math.abs(Math.cos(a * 2.5)));
        return [Math.cos(a) * r, Math.sin(a) * r];
      });
      ['#f4a6c4', '#f2d86b', '#bba6ea', '#fbf5ea', '#e98f8f'].forEach((c, i) => {
        const [fx, fz] = p(A - 0.2 + i * 0.1, -W + 0.14 + (i % 2 ? 0.04 : -0.04)),
          tall = 0.14 + (i % 3) * 0.05,
          fl = new THREE.Group();
        fl.position.set(fx, h + 0.18, fz);
        root.add(fl);
        const st = m3(new THREE.CylinderGeometry(0.01, 0.012, tall, 4), '#7fa676');
        st.position.y = tall / 2;
        fl.add(st);
        const leaf = card(
          [
            [0, 0],
            [0.06, 0.025],
            [0.09, 0.0],
            [0.05, -0.015]
          ],
          0.006,
          paper('#86ad6e')
        );
        leaf.position.y = tall * 0.4;
        leaf.rotation.y = i * 1.3;
        fl.add(leaf);
        const head = new THREE.Group();
        head.position.y = tall;
        head.rotation.x = -0.55;
        head.rotation.z = (i - 2) * 0.12;
        fl.add(head); // (tipped up towards us)
        head.add(card(petals, 0.008, paper(c)));
        const mid = card(circlePts(0.032, 9, 12), 0.008, paper(i === 1 ? '#e0a14e' : '#f2c65c'));
        mid.position.z = 0.009;
        head.add(mid);
      });
    }
  }
  // (`long`: how far its planks run back from where she gets in: anywhere on them the boat comes for her)
  const entry = { name: kind, stand: S.at(p(len - 0.45, 0)), moor: S.at(p(len + 1.75, 0)), long: len - 0.45 };
  (S.shared.jetties = S.shared.jetties || []).push(entry);
  return entry;
}
