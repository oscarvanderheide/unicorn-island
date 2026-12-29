import { E, S, U, piece, ink } from '../../../game/cut.js';
// Figures the game already has that the plan gives a new part: the king, the jester, the knight (game/cards6.js) and the
// little dragon (game/animals2.js), and the friends who come along at the end.
import * as C6 from '../../../game/cards6.js';
import * as A2 from '../../../game/animals2.js';
import * as P1 from '../../../game/people.js';
import * as P2 from '../../../game/people2.js';
import * as P3 from '../../../game/people3.js';
import * as C3 from '../../../game/cards3.js';
import * as C4 from '../../../game/cards4.js';
import * as C5 from '../../../game/cards5.js';
import * as A1 from '../../../game/animals.js';
import * as F1 from '../../../game/fair-folk.js';
import * as F2 from '../../../game/fair-keepers-card.js';
import { KAPITEIN } from '../../../game/captain.js';
import { STORY } from '../../../game/story.js';
const all = {};
for (const M of [C3, C4, C5, A1, F1, F2, P1, P2, P3, A2, C6])
  for (const v of Object.values(M))
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, D] of Object.entries(v)) if (D && typeof D.draw === 'function' && D.w) all[k] = D;
Object.assign(all, Object.fromEntries(Object.entries(STORY).filter(([, D]) => D && D.draw && D.w)));
all.kapitein = KAPITEIN;
// the king while his crown is occupied: a nightcap over the place where the crown is drawn
const K = all.koning;
all.koningMuts = {
  ...K,
  draw(g, f) {
    K.draw(g, f);
    piece(g, '#7C9BD1', S([[58, 84], [60, 30], [96, 4], [150, 8], [172, 40], [172, 84], [114, 72]]));
    piece(g, '#7C9BD1', S([[84, 12], [50, 22], [22, 58], [30, 74], [62, 56], [96, 34]]), 0.8);
    piece(g, '#FCF8F1', E(24, 70, 13, 13), 0.8);
    piece(g, '#FCF8F1', S([[56, 74], [114, 60], [174, 74], [172, 90], [114, 76], [58, 90]]), 0.6);
    ink(g, 'rgba(255,255,255,.75)', U(E(92, 40, 5, 5), E(124, 28, 5, 5), E(148, 48, 5, 5)));
  }
};
export const CARDS6 = all;
