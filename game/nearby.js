// Which islands there are: all of them together are more than an iPhone lets a page hold (docs/plan/build.md, "Only what is nearby").
// The beach and the farm, with their rooms, are always there. Beside them there is one of these three parts, the one she is at or nearest to.
// Going over sea or through the air from one to another, a bank of paper clouds closes over the picture, and behind it the one part goes and the
// other is built (paper.js `swapTo`). Of an outdoor island that is not there, its outline in the sea and a flat picture far off stay (faraway.js).
import { ORIGIN } from './lands.js';
import { FAR } from './faraway.js';

export const PARTS = {
  home: [
    'dorp',
    'bos',
    'huis',
    'grot',
    'hol',
    'winkel',
    'blokhut',
    'sneeuw',
    'vijverduik',
    'kersthuis',
    'heksenkamer',
    'bladwinkel',
    'maan',
    'duikboot',
    'diepzee',
    'verkeer',
    'ziekenhuis',
    'mri'
  ],
  fair: ['regenboog', 'kat', 'schouwburg', 'feestwinkel'],
  castle: [
    'kasteel',
    'kasteelzaal',
    'schatkamer',
    'kasteeltrap',
    'kasteelpuzzel1',
    'kasteelpuzzel2',
    'kasteelpuzzel3',
    'kasteeltoren'
  ]
};
const OF = new Map(Object.entries(PARTS).flatMap(([part, names]) => names.map(n => [n, part])));
/** the part an island or a room belongs to, or null: it is always there */
export const partOf = name => OF.get(name) || null;

const W = (name, [x, z]) => [x + ORIGIN[name][0], z + ORIGIN[name][1]],
  boxOf = name => {
    const [x0, z0, x1, z1] = FAR[name].box;
    return [...W(name, [x0, z0]), ...W(name, [x1, z1])];
  };
/** what is known of an outdoor island that is not there, in the world's measure: where it lies, its outline for the sea, its jetty and what others ask of it */
export function stubOf(name) {
  const d = FAR[name];
  if (!d) return null;
  const all = (d.sea?.land || []).map(p => p.map(q => W(name, q))),
    [ox, oz] = ORIGIN[name];
  return {
    name,
    ox,
    oz,
    box: boxOf(name),
    back: d.back,
    sky: d.sky,
    jetty: d.jetty && { name, stand: W(name, d.jetty.stand), moor: W(name, d.jetty.moor), long: d.jetty.long },
    spots: Object.fromEntries(Object.entries(d.spots || {}).map(([k, [x, z, y]]) => [k, [...W(name, [x, z]), y]])),
    picture: d.picture,
    seaAsk: d.sea && {
      wavesUnderLand: d.sea.wavesUnderLand,
      fine: d.sea.fine,
      land: all,
      all,
      x0: d.sea.x0 + ox,
      x1: d.sea.x1 + ox,
      z0: d.sea.z0 + oz,
      z1: d.sea.z1 + oz,
      deep: [d.sea.deep[0], d.sea.deep[1], d.sea.deep[2] + ox, d.sea.deep[3] + oz]
    }
  };
}
const away = ([x0, z0, x1, z1], x, z) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
// (this much nearer another part has to be before it takes over, so that going to and fro halfway changes nothing)
const KEEP = 5;
/** the part for a spot in the open. The beach and the farm count as home's: whoever lands there can walk on to the village */
export function partAt(x, z, now) {
  const d = { home: 1e9, fair: 1e9, castle: 1e9 };
  for (const name of Object.keys(FAR)) {
    const p = partOf(name) || 'home';
    d[p] = Math.min(d[p], away(boxOf(name), x, z));
  }
  const best = Object.keys(d).reduce((a, b) => (d[b] < d[a] ? b : a));
  return now && best !== now && d[best] + KEEP > d[now] && d[best] > 0 ? now : best;
}
