// (a stand-in, till this part is there)
import { blob, slab, paper, edgeMat } from './kit.js';
import { kit } from './proef-kit.js';
export default {
  name: 'proefvlucht',
  build(S) {
    const K = kit(S),
      G = blob(0, 0, 9, 7, 3, 40, 0.04);
    S.root.add(slab(G, 0, 0.3, paper('#d9c8a8'), edgeMat));
    S.floor(0, G);
    return { start: [0, 2], uni: [-1.2, 2.4], back: -20, shots: [{ span: 14, tall: 9 }], step: ({ dt }) => K.step(dt) };
  }
};
