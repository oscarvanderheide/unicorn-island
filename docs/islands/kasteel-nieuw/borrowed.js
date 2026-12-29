// Figures the game already has that the plan gives a new part: the king, the jester, the knight (game/cards6.js) and the
// little dragon (game/animals2.js), and the friends who come along at the end.
import * as C6 from '../../../game/cards6.js';
import * as A2 from '../../../game/animals2.js';
import * as P1 from '../../../game/people.js';
import * as P2 from '../../../game/people2.js';
import * as P3 from '../../../game/people3.js';
import { STORY } from '../../../game/story.js';
const all = {};
for (const M of [P1, P2, P3, A2, C6])
  for (const v of Object.values(M))
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, D] of Object.entries(v)) if (D && typeof D.draw === 'function' && D.w) all[k] = D;
Object.assign(all, Object.fromEntries(Object.entries(STORY).filter(([, D]) => D && D.draw && D.w)));
export const CARDS6 = all;
