// Who likes what (Oscar, 2026-12-03: "yes, build it", after "when i give flower to grandma it goes into her hair but when
// i give it to dog or the accordeanplayer its the same as before"). Whatever she holds she can give to whoever she taps
// (paper.js `give`), and everybody takes it in the way that thing is taken (a hop and petals for a flower, munching for
// food). On top of that, each one has a taste of their own (all Claude's ideas):
//   a favourite   a big answer of their own, far bigger than the plain hop: hearts and a little act (below);
//                 the ones that keep what they were given are in gifts.js (grandma's flower, the pig's boot ...)
//   a dislike     a funny no: they shake their head, a puff (a sock stinks, a flower makes the dog sneeze), and the thing
//                 never leaves her hands: she still holds it and can try somebody else
//   anything else the way they take that kind of thing, by what they are (Oscar, 2026-12-03: "it would be nice if every
//                 character had a unique interaction for each type of object"; the kinds of answer are Claude's): people
//                 bite into food, smell a flower, turn a sock over and toss it away, lick a lolly; birds peck; cows,
//                 goats and alpacas gobble and spit out a boot; rabbits and squirrels nibble and toss a sock about; seals
//                 toss it up and gulp; the little dragon toasts everything. While they answer, the thing she gave is a
//                 little card on their own card, at their mouth (so it moves with them and cannot stick into anything),
//                 and it goes: eaten bite by bite, thrown up and away.
// Nothing counts who liked what. Keyed by a figure's name without its number (zwijn2, eekhoorn3: zwijn, eekhoorn) and
// without the scene it is a copy for (feest-bakker: bakker).
import { THREE } from './kit.js';
import { matOf } from './gifts.js';
import { THINGS } from './things.js';
import { PROPS } from './people.js';
import { VEG } from './veg.js';
import { holdOf, HOLDS } from './cardfield.js';
import { WEARABLE } from './wear.js';

const GREENS = ['wortel', 'tomaat', 'kool', 'pompoen'];
/** loves: what they love; act: how they show it (default 'hearts'); no: what they will not have; how: how they say no
 *  (default 'stink') */
export const TASTE = {
  // the village
  hond: { no: ['bloem'], how: 'sneeze' },
  oma: { no: ['sok'] },
  muzikant: { no: ['sok'] },
  duivenman: { loves: ['broodje'], no: ['sok'] },
  bakker: { no: ['sok'] },
  varken: { loves: [...GREENS, 'appel'], act: 'twirl' },
  tuinman: { loves: GREENS },
  kip: { loves: ['broodje', 'mais'], act: 'peck' },
  kuiken: { loves: ['broodje', 'mais'], act: 'peck' },
  eend: { loves: ['broodje'], act: 'peck' },
  koe: { loves: ['bloem', 'mais'], act: 'gobble' },
  // the forest
  egel: { loves: ['appel'] },
  bosvos: { loves: ['appel'] },
  wasbeer: { loves: ['appel', 'peer'] },
  eekhoorn: { loves: ['denappel'], act: 'twirl' },
  hert: { loves: ['appel', 'wortel'] },
  zwijn: { loves: ['denappel', 'appel', 'pompoen'], act: 'gobble' },
  harpist: { loves: ['bloem'], act: 'play', no: ['sok'] },
  // the meadow
  kalf: { loves: ['wortel', 'appel', 'mais'] },
  ezeltje: { loves: ['wortel', 'appel'], act: 'gobble' },
  ezelveulen: { loves: ['wortel', 'appel'], act: 'twirl' },
  geit: { loves: ['sok', 'laars'], act: 'gobble' },
  naaap: { loves: ['appel'], act: 'hearts' },
  slingeraap: { loves: ['appel'], act: 'hearts' },
  moederaap: { loves: ['bloem', 'appel'], act: 'hearts' },
  aapkind: { loves: ['appel'], act: 'hearts' },
  schaap: { loves: ['wortel', 'kool', 'mais'], act: 'gobble' },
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
  konijn: { loves: ['wortel', 'bloem', 'mais'], act: 'twirl' },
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
// meadow's baker; corn cobs from the meadow's corn (farmbits.js); flowers on most islands; a rainbow lolly on the
// rainbow island, which has no trees, nor has the castle.
// So most favourites are found on the same island; a few are only for a thing carried from elsewhere)
/** what each one is, which says how they take a thing that is not a favourite (PLAIN below). Who is not here (the giant,
 *  the unicorns, the sea under the water) answers as before: a hop and the thing is gone */
const KIND = {
  person: [
    'oma',
    'muzikant',
    'duivenman',
    'tuinman',
    'visser',
    'heks',
    'harpist',
    'bakker',
    'schilder',
    'fluitist',
    'gitarist',
    'zwemkind',
    'drijver',
    'peuter',
    'vader',
    'snorkelaar',
    'ijsverkoper',
    'badmeester',
    'zonnebader',
    'kapitein',
    'suikerspin',
    'kind',
    'winkelier',
    'koning',
    'ridder',
    'nar',
    'jonkvrouw',
    'trompetter',
    'tuinier',
    'kerstman',
    'waarzegster',
    'boer',
    'steuner',
    'spits',
    'keeper'
  ],
  peck: [
    'kip',
    'kuiken',
    'eend',
    'zwaan',
    'meeuw',
    'meeuwspel',
    'papegaai',
    'pauw',
    'flamingo',
    'uil',
    'pinguin',
    'pinguinkuiken'
  ],
  graze: [
    'koe',
    'kalf',
    'geit',
    'schaap',
    'lam',
    'alpaca',
    'hert',
    'rendier',
    'veulen',
    'varken',
    'zwijn',
    'ezeltje',
    'ezelveulen'
  ],
  nibble: [
    'konijn',
    'eekhoorn',
    'egel',
    'bosvos',
    'wasbeer',
    'bosmuis',
    'otter',
    'aapje',
    'naaap',
    'slingeraap',
    'moederaap',
    'aapkind',
    'hond',
    'krab',
    'schildpad'
  ],
  gulp: ['zeehond', 'zeehondje', 'walrus'],
  dragon: ['draakje']
};
export const TYPE = Object.fromEntries(Object.entries(KIND).flatMap(([k, names]) => names.map(n => [n, k])));
/** what kind of thing a gift is */
const FOOD = new Set(['appel', 'denappel', 'broodje', 'wortel', 'tomaat', 'kool', 'pompoen', 'mais']);
export const groupOf = kind =>
  kind === 'bloem'
    ? 'flower'
    : kind === 'sok' || kind === 'laars'
      ? 'clothes'
      : kind === 'regenboog' || kind === 'soep'
        ? 'sweet'
        : FOOD.has(kind)
          ? 'food'
          : null;
/** how each kind of one takes each kind of thing (the acts are below) */
export const PLAIN = {
  person: { food: 'bite', flower: 'smell', clothes: 'huh', sweet: 'lick' },
  peck: { food: 'peck', flower: 'tug', clothes: 'tug', sweet: 'peck' },
  graze: { food: 'gobble', flower: 'gobble', clothes: 'chew', sweet: 'lick' },
  nibble: { food: 'nibble', flower: 'smell', clothes: 'toss', sweet: 'lick' },
  gulp: { food: 'gulp', flower: 'toss', clothes: 'toss', sweet: 'lick' },
  dragon: { food: 'toast', flower: 'toast', clothes: 'toast', sweet: 'toast' }
};
/** where the thing is held while they answer: a point of their drawing, as parts of its width and height from the top
 *  left (the drawings look right). By kind, and a few by name where their mouth is elsewhere */
const MOUTH = {
  person: [0.66, 0.3],
  peck: [0.92, 0.85],
  graze: [0.9, 0.4],
  nibble: [0.86, 0.5],
  gulp: [0.86, 0.3],
  dragon: [0.92, 0.48]
};
export const MOUTHS = {
  hond: [0.9, 0.42],
  wasbeer: [0.89, 0.59],
  kip: [0.95, 0.82],
  boer: [0.6, 0.38],
  spits: [0.68, 0.4],
  keeper: [0.68, 0.4],
  tuinman: [0.3, 0.5],
  visser: [0.38, 0.3],
  uil: [0.5, 0.58],
  heks: [0.62, 0.45],
  harpist: [0.52, 0.32],
  gitarist: [0.4, 0.405],
  schaap: [0.86, 0.5],
  lam: [0.88, 0.45],
  zwemkind: [0.7, 0.42],
  drijver: [0.68, 0.68],
  vader: [0.75, 0.5],
  duivenman: [0.55, 0.37],
  peuter: [0.5, 0.42],
  zeehondje: [0.81, 0.62],
  zonnebader: [0.88, 0.55],
  papegaai: [0.85, 0.35],
  alpaca: [0.85, 0.15],
  draakje: [0.7, 0.35],
  rendier: [0.8, 0.3],
  waarzegster: [0.55, 0.42],
  walrus: [0.72, 0.3],
  // (the mountain's monkeys: sitting, seen from the front)
  naaap: [0.5, 0.57],
  slingeraap: [0.5, 0.46],
  moederaap: [0.5, 0.57],
  aapkind: [0.5, 0.57]
};
// (the meadow's farm has names of its own for the same kinds)
const SAME = { erfkip: 'kip', hokkip: 'kip', hokkuiken: 'mais-kuiken', 'mais-kip': 'kip', big: 'varken', erfpauw: 'pauw' };
const base = name => {
  const b = (name || '')
    .replace(/^feest-/, '')
    .replace(/-(huis|duik|staand)$/, '')
    .replace(/[0-9]+$/, '');
  return SAME[b] || b;
};
/** where f's mouth is (parts of its drawing), and what kind of one it is: the bottle (farmbits.js) */
export const mouthAt = f => MOUTHS[base(f.name)] || MOUTH[TYPE[base(f.name)]] || MOUTH.person;
export const kindAt = f => TYPE[base(f.name)] || null;
export const nameAt = f => base(f.name);
const tasteOf = f => TASTE[base(f.name)] || null;

const PUFF = new THREE.CircleGeometry(0.075, 12);
const HEARTS = ['#f4a6c4', '#f8dde4', '#e98f8f', '#fffdf8'],
  STINK = ['#b5c98a', '#9fb27a', '#d8e0b8', '#c9d3a0'],
  FIRE = ['#f2c65c', '#e8893a', '#d9574f', '#fbe3a0'];

const CRUMBS = {
  food: ['#e8c58f', '#d9a066', '#f6efe2', '#e98f8f'],
  flower: ['#f4a6c4', '#f8dde4', '#f2c65c', '#fffdf8'],
  clothes: ['#f6efe2', '#c9b79a', '#9ec5ea'],
  sweet: ['#e98f8f', '#f2c65c', '#9ed9a0', '#9ec5ea', '#bba6ea']
};

/** S: { sfx, confetti, heartGeo, starGeo, girl, shared (shared.gave: the flower last given), hand() (where her hands
 *  are: what she holds) } */
export function likes(S) {
  const { sfx, girl } = S;
  let runs = []; // { f, list, t, shake, it }
  const top = f => (f.y || 0) + (f.H || 1) * 0.85;
  const hearts = (f, n = 14) => S.confetti(f.x, top(f), f.z + 0.1, HEARTS, n, S.heartGeo, 2.6);
  const busy = f => runs.some(r => r.f === f);

  /* the thing given, as a little card on their own card while they answer */
  const cardOf = kind => {
    if (kind === 'bloem') {
      const g = S.shared.gave,
        D = g && holdOf(g.kind);
      return D ? { key: 'bloem|' + g.kind + '|' + (g.v || 0), D, v: g.v || 0, size: 0.3 } : null;
    }
    const D = THINGS[kind] || PROPS[kind] || (VEG[kind] && VEG[kind].held);
    return D ? { key: 'gift|' + kind, D, v: 0, size: Math.min(0.32, (D.size || 0.22) * 1.05) } : null;
  };
  /** a card of `kind` held at f's mouth: { fx, fy (the point of f's drawing), up, fwd (steps from there), s (size),
   *  rot, flip; go(seconds, fn(k)) moves it; bite(n) makes it smaller and drops crumbs; off() } */
  function card(f, kind, at) {
    const c = cardOf(kind);
    // (only on a card seen from the side, as worn things are; not on a swimmer, whose card is cut at the water)
    if (!c || f.view !== 'side' || !f.mesh || (f.mat && f.mat.clippingPlanes && f.mat.clippingPlanes.length))
      return null;
    // (small for a small one: a chick's apple is not as big as she is)
    const size = Math.min(c.size, (f.H || 1) * 0.28),
      w = (size * c.D.w) / c.D.h,
      m = new THREE.Mesh(new THREE.PlaneGeometry(w, size), matOf(c.key, c.D, c.v));
    m.castShadow = true;
    f.mesh.add(m);
    const group = groupOf(kind);
    const it = {
      fx: at[0],
      fy: at[1],
      up: 0,
      fwd: 0,
      s: 1,
      rot: 0,
      flip: 1,
      tw: null,
      go(dur, fn, done = null) {
        it.tw = { t: 0, dur, fn, done };
      },
      where() {
        const p = new THREE.Vector3();
        m.getWorldPosition(p);
        return p;
      },
      bite(k = 0.68, n = 6) {
        it.s *= k;
        const p = it.where();
        S.confetti(p.x, p.y, p.z + 0.05, CRUMBS[group] || CRUMBS.food, n, undefined, 1.3);
      },
      off() {
        if (!m.parent) return;
        m.parent.remove(m);
        m.geometry.dispose();
      },
      step(dt) {
        if (it.tw) {
          it.tw.t += dt;
          const k = Math.min(1, it.tw.t / it.tw.dur);
          it.tw.fn(k);
          if (k >= 1) {
            const d = it.tw.done;
            it.tw = null;
            if (d) d();
          }
        }
        m.visible = f.g.visible && f.view === 'side' && it.s > 0.02;
        m.position.set((it.fx - 0.5) * f.W + it.fwd, (1 - it.fy) * f.H + it.up, 0.014);
        m.scale.set(Math.max(0.001, it.s) * it.flip, Math.max(0.001, it.s), 1);
        m.rotation.z = it.rot;
      }
    };
    it.step(0);
    return it;
  }
  const mouthOf = (f, type) => MOUTHS[base(f.name)] || MOUTH[type] || MOUTH.person;
  // (up and away, turning and getting smaller till it is gone: into the sky, where nothing is in the way)
  const away = (it, dur = 0.7, up = 1.6, fwd = -0.3) => {
    if (!it) return;
    const u0 = it.up,
      f0 = it.fwd,
      s0 = it.s;
    it.go(dur, k => {
      it.up = u0 + up * k;
      it.fwd = f0 + fwd * k;
      it.rot = k * 7;
      it.s = s0 * (1 - k);
    });
  };
  // (thrown up a little and caught again)
  const hopUp = (it, h = 0.7, dur = 0.45) => {
    if (!it) return;
    const u0 = it.up;
    it.go(dur, k => {
      it.up = u0 + Math.sin(k * Math.PI) * h;
      it.rot = k * Math.PI * 2;
    });
  };
  const bites = (it, n) => it && it.bite(n > 1 ? 0.7 : 0);
  /** the acts: each is a list of [seconds after the gift, what happens]; `it` is the card of the thing (or null) */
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
    // pecking at it, quick little bobs, a bit smaller at every peck
    peck: (f, it) =>
      [0.3, 0.52, 0.74, 0.96]
        .map((t, i) => [t, () => ((f.hopV = 1.3), sfx.peep(), bites(it, 4 - i))])
        .concat([[1.35, () => ((f.hopV = 3), sfx.chime(), hearts(f))]]),
    // gobbled up in big bites, and a burp
    gobble: (f, it) => [
      [0.3, () => (sfx.munch(), bites(it, 3))],
      [0.65, () => ((f.hopV = 1.2), sfx.munch(), bites(it, 2))],
      [1.0, () => (sfx.munch(), bites(it, 1))],
      [1.5, () => ((f.hopV = 2.4), sfx.burp(), hearts(f))]
    ],
    // a little dragon toasts it first: sparks from its mouth, then munch
    toast: (f, it) => [
      [0.3, () => (sfx.swish(1), puff(f))],
      [0.5, () => puff(f)],
      [0.9, () => (sfx.munch(), bites(it, 2))],
      [1.15, () => bites(it, 1)],
      [1.3, () => ((f.hopV = 3.4), sfx.chime(), hearts(f))]
    ],
    /* ---- the plain answers (not a favourite): smaller, and each kind of one its own ---- */
    // a person eats it: three bites, crumbs, "mm-mm!"
    bite: (f, it) => [
      [0.4, () => (sfx.munch(), bites(it, 3))],
      [0.8, () => (sfx.munch(), bites(it, 2))],
      [1.2, () => (sfx.munch(), bites(it, 1))],
      [1.55, () => ((f.hopV = 2.2), sfx.yum(), hearts(f, 5))]
    ],
    // a person smells a flower: sniff, and a happy sigh with a few hearts; then it is tucked away
    // (`keep`: a thing they can wear goes up onto their head at the end, wear.js; without it, it goes as before)
    smell: (f, it, keep) => [
      [0.3, () => sfx.sniff()],
      [0.75, () => (sfx.chime(), hearts(f, 6), (f.hopV = 1.6))],
      [1.5, () => (keep ? keep() : it && it.go(0.3, k => (it.s = 1 - k)))]
    ],
    // a person looks at a sock: this way, that way, the other way, and puts it on their head
    huh: (f, it, keep) => [
      [0.35, () => (sfx.boing(), it && (it.flip = -1))],
      [0.65, () => it && (it.flip = 1)],
      [0.95, () => (sfx.boing(), it && (it.flip = -1))],
      [1.35, () => (keep ? ((f.hopV = 2), keep()) : (sfx.whoosh(), (f.hopV = 2), away(it)))]
    ],
    // a grazer chews on a boot, and tosses it up onto its head (or spits it out: ptoo!)
    chew: (f, it, keep) => [
      [0.3, () => (sfx.munch(), it && (it.rot = 0.3))],
      [0.6, () => (sfx.munch(), it && (it.rot = -0.3))],
      [0.9, () => (sfx.munch(), it && (it.rot = 0.2))],
      [
        1.3,
        () => (keep ? ((f.hopV = 2.2), sfx.boing(), keep()) : ((f.hopV = 1.8), sfx.ptoo(), away(it, 0.6, 1.2, 0.5)))
      ]
    ],
    // a bird tugs at it, and with a flap it is on its head (or it flaps off with it, up and away)
    tug: (f, it, keep) => [
      [0.3, () => ((f.hopV = 1.2), sfx.peep(), it && (it.rot = 0.4))],
      [0.55, () => ((f.hopV = 1.2), sfx.peep(), it && (it.rot = -0.3))],
      [0.8, () => ((f.hopV = 1.2), sfx.peep(), it && (it.rot = 0.2))],
      [1.1, () => ((f.hopV = 3.4), sfx.flutter(), keep ? keep() : away(it))]
    ],
    // little ones nibble: many tiny bites
    nibble: (f, it) =>
      [0.3, 0.42, 0.54, 0.66, 0.9, 1.02, 1.14, 1.26]
        .map((t, i) => [t, () => (sfx.nibble(), i % 2 || (f.hopV = 0.8), bites(it, 8 - i))])
        .concat([[1.6, () => ((f.hopV = 2.6), sfx.peep(), hearts(f, 6))]]),
    // tossed up from the nose and caught, twice, and the third time it lands on their head (or flies off)
    toss: (f, it, keep) => [
      [0.3, () => (sfx.boing(), (f.hopV = 1.4), hopUp(it))],
      [0.85, () => (sfx.boing(), (f.hopV = 1.4), hopUp(it))],
      [1.4, () => (keep ? (sfx.boing(), keep()) : (sfx.whoosh(), (f.hopV = 2.4), away(it, 0.8, 2)))],
      [2.1, () => hearts(f, 6)]
    ],
    // a seal tosses it up and catches it in its mouth: gulp
    gulp: (f, it) => [
      [0.3, () => (sfx.boing(), hopUp(it, 0.9, 0.5))],
      [0.85, () => (sfx.gulp(), (f.hopV = 2.4), it && (it.s = 0))],
      [1.25, () => (sfx.chime(), hearts(f, 6))]
    ],
    // a lick, a lick, a lick: rainbow sparkles
    lick: (f, it) =>
      [0.35, 0.7, 1.05]
        .map((t, i) => [
          t,
          () => {
            sfx.lick();
            f.hopV = 0.8;
            if (!it) return;
            it.s *= 0.85;
            const p = it.where();
            S.confetti(p.x, p.y + 0.05, p.z + 0.05, CRUMBS.sweet, 6, S.starGeo, 1.4);
          }
        ])
        .concat([[1.45, () => ((f.hopV = 2.4), sfx.chime(), hearts(f, 6), it && (it.s = 0))]]),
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
  const run = (f, list, shake = 0, it = null) => {
    // (while they answer: whoever is up to something of their own stops for it, the pen's foals)
    f.taking = true;
    runs.push({ f, list, t: 0, shake, it });
  };
  /** f answers `kind` with act `name`: the thing at its mouth (the acts that do something with it) */
  const HOLDS_IT = new Set([
    'peck',
    'gobble',
    'toast',
    'bite',
    'smell',
    'huh',
    'chew',
    'tug',
    'nibble',
    'toss',
    'gulp',
    'lick'
  ]);
  // (the acts in which the thing is eaten: it is not there any more to wear)
  const EATEN = new Set(['peck', 'gobble', 'toast', 'bite', 'nibble', 'gulp', 'lick']),
    // (the acts that put it on themselves at their end; after any other it goes on when they are done)
    PUTS_ON = new Set(['smell', 'huh', 'chew', 'tug', 'toss']);
  const play = (f, kind, name) => {
    const type = TYPE[base(f.name)] || 'person';
    let it = null;
    if (HOLDS_IT.has(name)) {
      const at = mouthOf(f, type);
      // (what is tossed starts on top of the head; what is pecked at lies in front of the feet)
      it = card(f, kind, name === 'toss' ? [at[0] - 0.1, 0.12] : at);
    }
    const W = S.wear,
      what = kind === 'bloem' ? S.shared.gave : kind;
    // it goes up onto their head: from their mouth (the card there flies up), and from then on it is worn
    const keep =
      W && WEARABLE.has(kind) && !EATEN.has(name) && W.can(f)
        ? () => {
            const p = W.head(f);
            if (!it || !p) return void W.put(f, kind, what);
            const [x0, y0, u0, w0, r0] = [it.fx, it.fy, it.up, it.fwd, it.rot];
            it.flip = 1;
            it.go(
              0.35,
              k => {
                it.fx = x0 + (p[0] - x0) * k;
                it.fy = y0 + (p[1] - y0) * k;
                it.up = u0 * (1 - k) + Math.sin(k * Math.PI) * 0.25;
                it.fwd = w0 * (1 - k);
                it.rot = r0 * (1 - k);
              },
              () => {
                it.off();
                W.put(f, kind, what);
              }
            );
          }
        : null;
    const list = ACTS[name](f, it, keep);
    if (keep && !PUTS_ON.has(name)) list.push([list[list.length - 1][0] + 0.2, keep]);
    run(f, list, 0, it);
  };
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
      play(f, kind, q.act || 'hearts');
      return true;
    },
    /** f was given `kind`, not a favourite: the way their kind of one takes that kind of thing */
    plain(f, kind) {
      const type = TYPE[base(f.name)],
        group = groupOf(kind);
      if (!type || !group || busy(f)) return false;
      play(f, kind, PLAIN[type][group]);
      return true;
    },
    /** what f does with `kind` (for the tests): 'love', 'no', the plain act's name, or null */
    answer(f, kind) {
      const q = tasteOf(f);
      if (q && q.no && q.no.includes(kind)) return 'no';
      if (q && q.loves && q.loves.includes(kind)) return q.act || 'hearts';
      const type = TYPE[base(f.name)],
        group = groupOf(kind);
      return type && group ? PLAIN[type][group] : null;
    },
    type: f => TYPE[base(f.name)] || null,
    base,
    /** for the tests: every one with a kind, drawn side by side with `kind` at their mouth, as a picture (data URL) */
    /** for the tests: a flower to give when she has not picked one */
    someFlower() {
      if (!S.shared.gave) S.shared.gave = { kind: [...HOLDS.keys()][0], v: 0 };
    },
    sheet(figs, kind = 'appel', worn = false) {
      if (kind === 'bloem') this.someFlower();
      const seen = new Set(),
        list = figs.filter(f => {
          const b = base(f.name);
          if (!TYPE[b] || seen.has(b) || !f.views || !f.views.side || f.kid) return false;
          seen.add(b);
          return true;
        });
      const CW = 170,
        CH = 190,
        cols = 10,
        cv = document.createElement('canvas');
      cv.width = CW * cols;
      cv.height = CH * Math.ceil(list.length / cols);
      const g = cv.getContext('2d');
      g.fillStyle = '#ddd8cc';
      g.fillRect(0, 0, cv.width, cv.height);
      const c = cardOf(kind);
      list.forEach((f, i) => {
        const x0 = (i % cols) * CW,
          y0 = Math.floor(i / cols) * CH,
          k = Math.min((CW - 10) / f.w, (CH - 30) / f.h);
        g.save();
        g.translate(x0 + 5, y0 + 5);
        g.scale(k, k);
        f.views.side(g, 0);
        const at = mouthOf(f, TYPE[base(f.name)]);
        if (worn) S.wear.sheetDraw(g, f, kind, S.shared.gave);
        else if (c) {
          const hh = (Math.min(c.size, f.H * 0.28) / f.H) * f.h,
            ww = (hh * c.D.w) / c.D.h;
          g.translate(at[0] * f.w - ww / 2, at[1] * f.h - hh / 2);
          g.scale(ww / c.D.w, hh / c.D.h);
          c.D.draw(g, c.v);
        }
        g.restore();
        g.fillStyle = '#c00';
        if (!worn) g.fillRect(x0 + 5 + at[0] * f.w * k - 2, y0 + 5 + at[1] * f.h * k - 2, 4, 4);
        g.fillStyle = '#333';
        g.font = '13px sans-serif';
        g.fillText(base(f.name), x0 + 6, y0 + CH - 8);
      });
      return cv.toDataURL('image/png');
    },
    loves: (f, kind) => !!tasteOf(f)?.loves?.includes(kind),
    hates: (f, kind) => !!tasteOf(f)?.no?.includes(kind),
    state: () => runs.map(r => base(r.f.name)),
    step(dt) {
      for (const r of runs) {
        r.t += dt;
        while (r.list.length && r.list[0][0] <= r.t) r.list.shift()[1]();
        if (r.it) r.it.step(dt);
        // the head shake: a quick wobble of the whole card, left and right, and still again
        if (r.shake) r.f.lean = r.t < r.shake ? Math.sin(r.t * 22) * 0.13 * (1 - r.t / r.shake) : 0;
      }
      runs = runs.filter(r => {
        // (the card stays till what it does with it is done)
        const done = !r.list.length && (!r.shake || r.t >= r.shake) && !(r.it && r.it.tw);
        if (done && r.shake) r.f.lean = 0;
        if (done && r.it) r.it.off();
        if (done) r.f.taking = false;
        return !done;
      });
    }
  };
}
