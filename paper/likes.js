// Who likes what (Oscar, 2026-12-03: "yes, build it", after "when i give flower to grandma it goes into her hair but when
// i give it to dog or the accordeanplayer its the same as before"). Whatever she holds she can give to whoever she taps
// (paper.js `give`), and everybody takes it in the way that thing is taken (a hop and petals for a flower, munching for
// food). On top of that, each one has a taste of their own (all Claude's ideas):
//   a favourite   a big answer of their own, far bigger than the plain hop: hearts and a little act (below);
//                 the ones that keep what they were given are in gifts.js (grandma's flower, the pig's boot ...)
//   a dislike     a funny no: they shake their head, a puff (a sock stinks, a flower makes the dog sneeze), and the thing
//                 never leaves her hands: she still holds it and can try somebody else
//   anything else the plain answer, as before.
// Nothing counts who liked what. Keyed by a figure's name without its number (zwijn2, eekhoorn3: zwijn, eekhoorn).
import { THREE } from './kit.js';

const VEG = ['wortel', 'tomaat', 'kool', 'pompoen'];
/** loves: what they love; act: how they show it (default 'hearts'); no: what they will not have; how: how they say no
 *  (default 'stink') */
export const TASTE = {
  // the village
  hond: { no: ['bloem'], how: 'sneeze' },
  oma: { no: ['sok'] },
  muzikant: { no: ['sok'] },
  bakker: { no: ['sok'] },
  varken: { loves: [...VEG, 'appel'], act: 'twirl' },
  tuinman: { loves: VEG },
  kip: { loves: ['broodje'], act: 'peck' },
  kuiken: { loves: ['broodje'], act: 'peck' },
  eend: { loves: ['broodje'], act: 'peck' },
  koe: { loves: ['bloem'], act: 'gobble' },
  // the forest
  egel: { loves: ['appel'] },
  eekhoorn: { loves: ['denappel'], act: 'twirl' },
  hert: { loves: ['appel', 'wortel'] },
  zwijn: { loves: ['denappel', 'appel', 'pompoen'], act: 'gobble' },
  harpist: { loves: ['bloem'], act: 'play', no: ['sok'] },
  // the meadow
  kalf: { loves: ['wortel', 'appel'] },
  geit: { loves: ['sok', 'laars'], act: 'gobble' },
  schaap: { loves: ['wortel', 'kool'], act: 'gobble' },
  schilder: { loves: ['bloem'], no: ['sok'] },
  fluitist: { loves: ['bloem'], act: 'play', no: ['sok'] },
  // the beach
  gitarist: { loves: ['bloem'], act: 'play', no: ['sok'] },
  meeuw: { loves: ['broodje', 'appel'], act: 'gobble' },
  schildpad: { loves: ['kool', 'tomaat', 'appel'] },
  zonnebader: { loves: ['bloem'], no: ['sok'] },
  ijsverkoper: { no: ['sok'] },
  badmeester: { no: ['sok'] },
  kapitein: { loves: ['laars'] },
  // the rainbow island
  konijn: { loves: ['wortel', 'bloem'], act: 'twirl' },
  alpaca: { loves: ['bloem', 'wortel', 'appel'], act: 'gobble', no: ['sok', 'laars'] },
  papegaai: { loves: ['regenboog', 'appel', 'denappel'] },
  aapje: { loves: ['regenboog', 'appel'], act: 'twirl' },
  kind: { loves: ['regenboog'], act: 'twirl' },
  // the castle
  draakje: { loves: ['bloem', 'pompoen', 'appel', 'denappel'], act: 'toast' },
  koning: { no: ['sok'] },
  jonkvrouw: { loves: ['bloem'], no: ['sok'] },
  nar: { loves: ['bloem', 'sok', 'laars'], act: 'twirl' },
  zwaan: { loves: ['broodje'], act: 'peck' },
  pauw: { loves: ['bloem'] },
  tuinier: { loves: ['bloem'] },
  trompetter: { loves: ['bloem'], act: 'play', no: ['sok'] },
  // the snow island
  kerstman: { loves: ['sok', 'wortel'] },
  rendier: { loves: ['wortel', 'denappel'], act: 'gobble' }
};
// (what she can find where: apples, socks and boots from the leafy trees of the village, forest, meadow and beach;
// pinecones from the pines of the village, forest and snow island; vegetables from the village garden; bread from the
// meadow's baker; flowers on most islands; a rainbow lolly on the rainbow island, which has no trees, nor has the castle.
// So most favourites are found on the same island; a few are only for a thing carried from elsewhere)
const base = name => (name || '').replace(/[0-9]+$/, '');
const tasteOf = f => TASTE[base(f.name)] || null;

const PUFF = new THREE.CircleGeometry(0.075, 12);
const HEARTS = ['#f4a6c4', '#f8dde4', '#e98f8f', '#fffdf8'],
  STINK = ['#b5c98a', '#9fb27a', '#d8e0b8', '#c9d3a0'],
  FIRE = ['#f2c65c', '#e8893a', '#d9574f', '#fbe3a0'];

/** S: { sfx, confetti, heartGeo, starGeo, girl, hand() (where her hands are: what she holds) } */
export function likes(S) {
  const { sfx, girl } = S;
  let runs = []; // { f, act, t, step }
  const top = f => (f.y || 0) + (f.H || 1) * 0.85;
  const hearts = (f, n = 14) => S.confetti(f.x, top(f), f.z + 0.1, HEARTS, n, S.heartGeo, 2.6);
  const busy = f => runs.some(r => r.f === f);
  /** the acts: each is a list of [seconds after the gift, what happens] */
  const ACTS = {
    hearts: f => [
      [0.35, () => ((f.hopV = 3.4), sfx.chime(), hearts(f))],
      [0.95, () => ((f.hopV = 2.6), hearts(f, 8))]
    ],
    // a twirl in the air: up high and turning round and round
    twirl: f => [
      [0.35, () => ((f.hopV = 4), sfx.boing(), hearts(f))],
      [0.45, () => (f.face = -f.face)],
      [0.55, () => (f.face = -f.face)],
      [0.65, () => (f.face = -f.face)],
      [0.75, () => (f.face = -f.face)],
      [1.25, () => ((f.hopV = 3), sfx.chime(), hearts(f, 10))]
    ],
    // pecking at the crumbs, quick little bobs
    peck: f =>
      [0.3, 0.52, 0.74, 0.96]
        .map(t => [t, () => ((f.hopV = 1.3), sfx.peep())])
        .concat([[1.35, () => ((f.hopV = 3), sfx.chime(), hearts(f))]]),
    // gobbled up in big bites, and a burp
    gobble: f => [
      [0.3, () => sfx.munch()],
      [0.65, () => ((f.hopV = 1.2), sfx.munch())],
      [1.0, () => sfx.munch()],
      [1.5, () => ((f.hopV = 2.4), sfx.burp(), hearts(f))]
    ],
    // a little dragon toasts it first: sparks from its mouth, then munch
    toast: f => [
      [0.3, () => (sfx.swish(1), puff(f))],
      [0.5, () => puff(f)],
      [0.9, () => sfx.munch()],
      [1.3, () => ((f.hopV = 3.4), sfx.chime(), hearts(f))]
    ],
    // a musician plays for her (their own tap: she sits and listens, folk.js musician)
    play: f => [
      [0.35, () => (sfx.chime(), hearts(f))],
      [0.8, () => f.onTap && f.onTap()]
    ]
  };
  /** the ways of saying no; every one shakes the head */
  const NO = {
    // a sock: green puffs waft up from it in her hands, and they shake their head
    stink: f => [
      [0, () => (sfx.nope(), whiff())],
      [0.45, () => ((girl.hopV = 1.4), whiff())]
    ],
    sneeze: f => [
      [0, () => sfx.sniff()],
      [
        0.55,
        () => (
          sfx.sneeze(),
          (f.hopV = 2.2),
          S.confetti(
            f.x + f.face * 0.3,
            top(f) - 0.1,
            f.z + 0.15,
            ['#f4a6c4', '#fffdf8', '#f2c65c'],
            14,
            undefined,
            2.4
          )
        )
      ],
      [1.0, () => (girl.hopV = 1.4)]
    ]
  };
  // (a little breath of fire at its mouth's height, out in front of it: up only a little)
  const puff = f => S.confetti(f.x + f.face * 0.35, (f.y || 0) + (f.H || 1) * 0.55, f.z + 0.1, FIRE, 9, S.starGeo, 0.9);
  const whiff = () => {
    const h = S.hand();
    S.confetti(h.x, h.y + 0.05, h.z + 0.1, STINK, 7, PUFF, 1.1, true);
  };
  const run = (f, list, shake = 0) => runs.push({ f, list, t: 0, shake });
  return {
    /** she offers `kind` to f: true if f will not have it (and says no, the thing stays in her hands) */
    refuse(f, kind) {
      const q = tasteOf(f);
      if (!q || !q.no || !q.no.includes(kind)) return false;
      if (!busy(f)) run(f, NO[q.how || 'stink'](f), 0.9);
      return true;
    },
    /** f was given `kind`: a favourite gets its own big answer */
    love(f, kind) {
      const q = tasteOf(f);
      if (!q || !q.loves || !q.loves.includes(kind) || busy(f)) return false;
      run(f, ACTS[q.act || 'hearts'](f));
      return true;
    },
    loves: (f, kind) => !!tasteOf(f)?.loves?.includes(kind),
    hates: (f, kind) => !!tasteOf(f)?.no?.includes(kind),
    state: () => runs.map(r => base(r.f.name)),
    step(dt) {
      for (const r of runs) {
        r.t += dt;
        while (r.list.length && r.list[0][0] <= r.t) r.list.shift()[1]();
        // the head shake: a quick wobble of the whole card, left and right, and still again
        if (r.shake) r.f.lean = r.t < r.shake ? Math.sin(r.t * 22) * 0.13 * (1 - r.t / r.shake) : 0;
      }
      runs = runs.filter(r => {
        const done = !r.list.length && (!r.shake || r.t >= r.shake);
        if (done && r.shake) r.f.lean = 0;
        return !done;
      });
    }
  };
}
