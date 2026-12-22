// The rules of the enchanted paintings (set-kasteelpuzzel1.js), with nothing of the screen in them, so the test can walk
// through every arrangement there is (tests/t-paper-schilderij.mjs) with the very rules the game plays by.
//   Four paintings hang on a rail (places 0..3), the castle is screwed to the wall at the end (place 4). A painting slides
//   along the rail, and turns round on its hook, so what was at its left is at its right. Out of each painting's two sides
//   a, b (left and right as it first hangs) come the ends of its paths and waters (ENDS). Two ends side by side join only
//   when they are the same thing at the same height: the drawings (paintcards.js) are made from this same table.
//   weide   the meadow: a pond at a, a low path at b. The little unicorn starts here
//   bos     the forest: a low path at a, a middle one at b, a ravine between. A dead birch leans over it on a's side: pushed
//           from there it falls across and is a bridge from then on
//   rivier  the orchard: a middle path right through, over a bridge; the river runs out at b. An apple tree hangs over it:
//           one push and an apple falls in, floats along and waits at the river's end
//   berg    the mountain: from the middle at a up to a high ledge at b, a goat on the ledge that lets nobody by. Under the
//           ledge at b a tarn: an apple that floats in there brings the goat down for good
//   kasteel the castle: a high road at a
export const KINDS = ['weide', 'bos', 'rivier', 'berg'];
export const FIXED = 'kasteel';
export const ENDS = {
  weide: { a: [['water', 0]], b: [['path', 1]] },
  bos: { a: [['path', 1]], b: [['path', 2]] },
  rivier: {
    a: [['path', 2]],
    b: [
      ['path', 2],
      ['water', 0]
    ]
  },
  berg: {
    a: [['path', 2]],
    b: [
      ['path', 3],
      ['water', 0]
    ]
  },
  kasteel: { a: [['path', 3]], b: [] }
};
/** where the apple floats on to from a painting it is in (the river only runs out; the pond and the tarn lie still) */
const FLOATS = { rivier: ['weide', 'berg'], weide: ['berg'] };
export const fresh = () => ({
  slots: ['berg', 'rivier', 'weide', 'bos'],
  flip: { weide: false, bos: true, rivier: false, berg: false },
  at: ['weide', 'b'],
  want: null,
  tree: false,
  apple: 'tree',
  fed: false,
  won: false
});
export const copy = s => ({ ...s, slots: [...s.slots], flip: { ...s.flip }, at: [...s.at] });
export const keyOf = s =>
  [
    s.slots.join(','),
    KINDS.map(k => +s.flip[k]).join(''),
    s.at.join(':'),
    s.want,
    +s.tree,
    s.apple,
    +s.fed,
    +s.won
  ].join('|');

/** the side of painting k that is at its left (0) or right (1) now */
export const sideAt = (s, k, right) => (s.flip[k] ? (right ? 'a' : 'b') : right ? 'b' : 'a');
const same = (p, q, kind) => p.some(([k, h]) => k === kind && q.some(([k2, h2]) => k2 === k && h2 === h));
/** every pair of neighbours: { l, r: [painting, side], path, water: do those ends meet }. `loose`: paintings that are not
 *  hanging still (held by the finger, sliding, turning) join with nothing */
export function pairs(s, loose = []) {
  const row = [...s.slots, FIXED],
    out = [];
  for (let i = 0; i < row.length - 1; i++) {
    const l = row[i],
      r = row[i + 1];
    if (loose.includes(l) || loose.includes(r)) continue;
    const a = [l, sideAt(s, l, true)],
      b = [r, r === FIXED ? 'a' : sideAt(s, r, false)],
      A = ENDS[l][a[1]],
      B = ENDS[r][b[1]];
    out.push({ l: a, r: b, path: same(A, B, 'path'), water: same(A, B, 'water') });
  }
  return out;
}
/** can she walk from a to b inside painting k */
export const through = (s, k) => (k === 'bos' ? s.tree : k === 'berg' ? s.fed : k === 'rivier');
/** everywhere the unicorn can walk from where it is: a map 'painting:side' -> the way there, a list of [painting, side] */
export function reach(s, loose) {
  const js = pairs(s, loose),
    ways = new Map([[s.at.join(':'), [s.at]]]),
    todo = [s.at];
  const add = (from, to) => {
    if (ways.has(to.join(':'))) return;
    ways.set(to.join(':'), [...ways.get(from.join(':')), to]);
    todo.push(to);
  };
  while (todo.length) {
    const n = todo.shift(),
      [k, side] = n;
    if (through(s, k)) add(n, [k, side === 'a' ? 'b' : 'a']);
    for (const j of js)
      if (j.path) {
        if (j.l.join(':') === n.join(':')) add(n, j.r);
        else if (j.r.join(':') === n.join(':')) add(n, j.l);
      }
  }
  return ways;
}
/** the next thing the unicorn does by itself, or null: { go: [painting, side] } a step along its way, { do: 'tree' | 'apple' | 'win' } */
export function nextWalk(s, loose) {
  const ways = reach(s, loose),
    first = to => {
      const w = ways.get(to);
      return w && (w.length > 1 ? { go: w[1] } : 'there');
    };
  if (!s.won) {
    const q = first(FIXED + ':a');
    if (q) return q === 'there' ? { do: 'win' } : q;
  }
  if (!s.tree) {
    const q = first('bos:a');
    if (q) return q === 'there' ? { do: 'tree' } : q;
  }
  if (s.apple === 'tree') {
    const q = first('rivier:a') || first('rivier:b');
    if (q) return q === 'there' || s.at[0] === 'rivier' ? { do: 'apple' } : q;
  }
  if (s.want && s.want !== s.at[0]) {
    const w = [...ways.entries()].find(([n]) => n.startsWith(s.want + ':'));
    if (w && w[1].length > 1) return { go: w[1][1] };
  }
  return null;
}
/** the next thing the apple or the goat does by itself, or null: { float: painting } or { do: 'eat' } */
export function nextFloat(s, loose) {
  if (s.apple === 'tree' || s.apple === 'eaten') return null;
  if (s.apple === 'berg') return { do: 'eat' };
  for (const j of pairs(s, loose)) {
    if (!j.water) continue;
    for (const [p, q] of [
      [j.l[0], j.r[0]],
      [j.r[0], j.l[0]]
    ])
      if (p === s.apple && (FLOATS[p] || []).includes(q)) return { float: q };
  }
  return null;
}
/** that thing has happened */
export function did(s, e) {
  const n = copy(s);
  if (e.go) {
    n.at = [...e.go];
    if (n.want === n.at[0]) n.want = null;
  }
  if (e.float) n.apple = e.float;
  if (e.do === 'tree') n.tree = true;
  if (e.do === 'apple') n.apple = 'rivier';
  if (e.do === 'eat') {
    n.apple = 'eaten';
    n.fed = true;
  }
  if (e.do === 'win') n.won = true;
  // (the birch down, the goat gone: a way may open that was already lying there)
  return e.do === 'tree' || e.do === 'eat' ? settle(s, n) : n;
}
/** her finger moved the paintings: from `s` to the same with other places and turns. Where a new way opened for the
 *  unicorn, it goes and looks at the far end of it */
export function settle(before, s) {
  const n = copy(s),
    was = reach(before),
    now = [...reach(n).keys()].filter(k => !was.has(k)).map(k => k.split(':')[0]);
  const news = now.filter(k => k !== n.at[0]);
  if (news.length) n.want = news[news.length - 1];
  else if (n.want && ![...reach(n).keys()].some(k => k.startsWith(n.want + ':'))) n.want = null;
  return n;
}
/** all she can do from here: { slide: [painting, to place] } or { turn: painting } */
export function moves(s) {
  const out = KINDS.map(k => ({ turn: k }));
  for (const k of KINDS) for (let i = 0; i < 4; i++) if (s.slots[i] !== k) out.push({ slide: [k, i] });
  return out;
}
export function apply(s, m) {
  const n = copy(s);
  if (m.turn) n.flip[m.turn] = !n.flip[m.turn];
  else {
    n.slots = n.slots.filter(k => k !== m.slide[0]);
    n.slots.splice(m.slide[1], 0, m.slide[0]);
  }
  return settle(s, n);
}
/** everything that happens by itself, to the end */
export function rest(s) {
  for (let i = 0; i < 60; i++) {
    const e = nextFloat(s) || nextWalk(s);
    if (!e) return s;
    s = did(s, e);
  }
  throw new Error('never at rest: ' + keyOf(s));
}

/** walks through every arrangement there is. She may interrupt the unicorn anywhere on its way, so every state in between
 *  counts as well. `acts: false`: nothing inside a painting ever changes */
export function search({ from = fresh(), acts = true } = {}) {
  const auto = s =>
    [nextFloat(s), nextWalk(s)]
      .filter(e => e && (acts || !['tree', 'apple', 'eat'].includes(e.do)))
      .map(e => did(s, e));
  const seen = new Map([[keyOf(from), from]]),
    back = new Map(),
    todo = [from];
  let wins = 0;
  while (todo.length) {
    const s = todo.shift(),
      id = keyOf(s);
    if (s.won) wins++;
    for (const n of [...auto(s), ...moves(s).map(m => apply(s, m))]) {
      const k = keyOf(n);
      if (!back.has(k)) back.set(k, []);
      back.get(k).push(id);
      if (!seen.has(k)) {
        seen.set(k, n);
        todo.push(n);
      }
    }
  }
  // backwards from every win: whoever is not met on the way is a dead end. Only what she can count on is walked back along:
  // a move of hers and then everything that follows from it by itself
  const sure = new Map();
  if (acts)
    for (const [id, s] of seen)
      if (!s.won)
        for (const n of [rest(s), ...moves(s).map(m => rest(apply(s, m)))]) {
          const k = keyOf(n);
          if (!sure.has(k)) sure.set(k, []);
          sure.get(k).push(id);
        }
  const good = new Set([...seen].filter(([, s]) => s.won).map(([k]) => k)),
    walk = [...good];
  while (walk.length)
    for (const p of sure.get(walk.pop()) || [])
      if (!good.has(p)) {
        good.add(p);
        walk.push(p);
      }
  return { states: seen.size, wins, stuck: acts ? [...seen.keys()].filter(k => !good.has(k)) : [], seen };
}
/** a shortest way to win from `from`: the list of her moves */
export function solve(from = fresh(), allow = () => true) {
  const s0 = rest(from),
    seen = new Map([[keyOf(s0), []]]),
    todo = [s0];
  while (todo.length) {
    const s = todo.shift(),
      way = seen.get(keyOf(s));
    if (s.won) return way;
    for (const m of moves(s)) {
      if (!allow(m, s)) continue;
      const n = rest(apply(s, m)),
        k = keyOf(n);
      if (!seen.has(k)) {
        seen.set(k, [...way, m]);
        todo.push(n);
      }
    }
  }
  return null;
}
