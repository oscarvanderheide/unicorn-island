// The palm island: a small sandy island far south in the sea, at the west end of the row of sandbanks by the candy island.
// Only the boat goes there (jetty.js, boat.js). A pirate's hideaway: an old striped sail hung between two palms, and in its
// shade the chest with the pirate's outfit.
//   the chest   a tap: she walks to it, it opens, and both sisters wear the pirate's outfit (kids.js `piraat`: hat,
//               eyepatch, coat, wooden leg). After that it shuts and opens, and opening it puts it on whoever has it off
import { THREE, paper, slab, card, blob, ribbon, whiteEdge, edgeMat } from './kit.js';
import { palm } from './beach.js';
import { CHEST } from './beach2.js';
import { jetty } from './jetty.js';

const SHORE = -0.32,
  H = 0;

export default {
  name: 'palm',
  build(S) {
    const root = S.root,
      { girl, sfx } = S,
      P = c => paper(c);
    const RIM = blob(0, 0, 7.6, 5.4, 1301, 64, 0.07),
      LAND = blob(-0.4, -0.3, 6.3, 4.1, 1302, 64, 0.07),
      GREEN = blob(-1.6, -2.1, 3.5, 1.6, 1303, 48, 0.08);
    root.add(slab(RIM, SHORE, 0.5, P('#ecd3a0'), edgeMat));
    root.add(slab(LAND, H, 0.32, P('#f7e6bf'), whiteEdge));
    root.add(slab(GREEN, H + 0.02, 0.03, P('#b9c98a'), whiteEdge));
    S.sea({ land: [RIM], x0: -16, x1: 16, z0: -13, z1: 13, deep: [120, 100, 0, 0], fine: 1.8 });
    jetty(S, 'palm', [7.1, 1.2], [1, 0.3], -0.2);
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22).tread = 'sand';

    // the way feet go: from the jetty to the shade
    const way = ribbon([[5.05, 0.8], [3.4, 0.9], [1.2, 0.1], [-0.5, -0.3]], 0.6, 1304);
    root.add(slab(way, H + 0.012, 0.012, P('#ecd3a0'), whiteEdge));

    // the grove: two palms that carry the sail, a small one behind, one alone by the west shore
    const palms = [
      palm(S, -3.3, H, -1.7, 1, 2.9),
      palm(S, 0.9, H, -1.9, 2, 3.2),
      palm(S, -1.5, H, -3.0, 3, 2.3),
      palm(S, -5.0, H, 0.9, 4, 2.0)
    ];
    // the old sail between them, sagging in the middle, a corner torn
    const sail = new THREE.Group();
    sail.position.set(-1.2, 0, -1.85);
    root.add(sail);
    const X = 2.0,
      sag = x => 1.62 - 0.26 * (1 - (x / X) ** 2),
      hem = x => 0.62 + 0.12 * Math.sin(x * 2.3) + (x > 1.3 ? (x - 1.3) * 0.7 : 0),
      N = 8;
    for (let i = 0; i < N; i++) {
      const a = -X + (i * 2 * X) / N,
        b = a + (2 * X) / N,
        m = (a + b) / 2;
      sail.add(card([[a, hem(a)], [m, hem(m) - 0.04], [b, hem(b)], [b, sag(b)], [m, sag(m)], [a, sag(a)]], 0.025, P(i % 2 ? '#d9675c' : '#fbf5ea'), whiteEdge));
    }

    // the chest in its shade
    const C = [-1.1, -0.95],
      chest = S.figure('piratenkist', { ...CHEST, size: 0.8 });
    chest.x = S.at(C)[0];
    chest.z = S.at(C)[1];
    let open = false;
    chest.onTap = () => {
      const at = S.at([C[0] + 1.0, C[1] + 0.35]);
      S.walkThen(at[0], at[1], () => {
        girl.face = -1;
        open = !open;
        chest.setFrame(open ? 2 : 0);
        if (!open) return sfx.thud();
        sfx.chime();
        // (on both of them, whoever opened it)
        if (!S.closet.bothWear('piraat')) S.closet.dressBoth('piraat');
        S.save();
      });
    };
    return {
      start: [5.2, 0.8],
      step(e) {
        for (const p of palms) p.step(e);
      },
      toys: { piratenkist: { state: () => ({ open }) } },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [{ name: 'palm', span: 13, tall: 9, rise: 0.3, ly: 0.7 }],
      places: { start: [5.2, 0.8], chest: [C[0] + 1.0, C[1] + 0.35] }
    };
  }
};
