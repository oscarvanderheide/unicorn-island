// What happens in the toy theatre when the curtain goes up (set-kasteelpuzzel2.js draws it). Nothing here knows how it looks
// and nothing here is a list of right scenes: every thing in the tray has a few properties, every place has a few, and a
// play is worked out from what each thing does with the others, one beat after the other, until nobody has anything left
// to do. A memory comes back because of what happened on the stage (the baby ate, the egg hatched), however she got there.
//
// A scene is { thing: [x, by] }: where it stands on the stage (x, from the middle), and in whose hands, on whose back or in
// which nest it is (by: the thing's name, or 0 on the boards). It is what she built, it is what is saved, and a play never
// changes it: the play works on a copy.

/** the things of the tray and what they are like. w: how much room it takes on the stage */
export const THINGS = {
  anna: { kid: true, alive: true, w: 0.56 },
  fenna: { kid: true, alive: true, w: 0.56 },
  witch: { magic: true, alive: true, w: 0.7 },
  egg: { egg: true, light: true, w: 0.46 },
  baby: { young: true, alive: true, w: 0.66 },
  pumpkin: { heavy: true, w: 0.7 },
  nest: { nest: true, w: 0.72 },
  apple: { item: true, food: true, light: true, w: 0.34 },
  mushroom: { item: true, shrinks: true, light: true, w: 0.34 },
  feathers: { item: true, tickles: true, flight: true, light: true, w: 0.36 },
  hen: { item: true, tickles: true, light: true, w: 0.34 },
  wings: { item: true, wear: true, light: true, w: 0.7 }
};
export const NAMES = Object.keys(THINGS);

/** the places on the roll, in the order they are painted on it, and what they are like */
export const PLACES = [
  { name: 'orchard', sun: true, open: true },
  { name: 'night', dark: true, cold: true, open: true, stars: true },
  { name: 'cave', dark: true, cold: true, hides: true },
  { name: 'sky', sun: true, open: true, clouds: true },
  { name: 'wood', pot: true },
  { name: 'hill', sun: true, open: true }
];
const placeNo = n => PLACES.findIndex(p => p.name === n);

/** her own adventure: what happened, and where. Which scene makes it happen is not written down anywhere */
export const MEMORIES = [
  { what: 'found', at: placeNo('cave') },
  { what: 'potion', at: placeNo('wood') },
  { what: 'warm', at: placeNo('hill') },
  { what: 'hatched', at: placeNo('night') },
  { what: 'fed', at: placeNo('orchard') },
  { what: 'brewed', at: placeNo('wood') },
  { what: 'flies', at: placeNo('sky') }
];

/** how far from the middle a thing may stand, and how many stand side by side */
export const REACH = 1.42;
export const ROOM = 6;

const T = n => THINGS[n];
const isIn = (sc, n) => !!sc[n];
/** who stands on the boards of a scene, from left to right */
export const standing = sc =>
  Object.keys(sc)
    .filter(n => !sc[n][1])
    .sort((a, b) => sc[a][0] - sc[b][0]);
export const inNest = sc => Object.keys(sc).find(n => sc[n][1] === 'nest' && n !== 'wings') || null;
export const heldBy = (sc, h) =>
  h === 'nest' ? null : Object.keys(sc).find(n => sc[n][1] === h && n !== 'wings') || null;
export const wearsWings = (sc, h) => !!sc.wings && sc.wings[1] === h;

/** can `h` take `n` now: into the nest, in its hands (or on its head), or as wings on its back? */
export function takes(sc, h, n) {
  if (h === n || !sc[h] || T(h).item) return false;
  if (n === 'wings') return !wearsWings(sc, h);
  if (h === 'nest') return n !== 'nest' && !inNest(sc);
  if (!T(n).item) return false;
  return !heldBy(sc, h);
}
/** those who stand too close step aside, so everybody can be seen; `keep` stays where it is as well as it can */
export function spread(sc, keep) {
  const list = standing(sc);
  for (let k = 0; k < 40; k++) {
    let moved = false;
    for (let i = 1; i < list.length; i++) {
      const a = list[i - 1],
        b = list[i],
        want = (T(a).w + T(b).w) / 2 - 0.02,
        gap = sc[b][0] - sc[a][0];
      if (gap < want - 1e-3) {
        const d = want - gap,
          ka = a === keep ? 0.05 : 0.5,
          kb = b === keep ? 0.05 : 0.5;
        sc[a][0] -= (d * ka) / (ka + kb);
        sc[b][0] += (d * kb) / (ka + kb);
        moved = true;
      }
    }
    // (off the edge: pushed back in, and the others with it in the next go)
    for (const n of list) {
      const x = Math.max(-REACH, Math.min(REACH, sc[n][0]));
      if (Math.abs(x - sc[n][0]) > 1e-3) moved = true;
      sc[n][0] = x;
    }
    if (!moved) break;
  }
  return sc;
}
const crowded = sc => standing(sc).reduce((s, n) => s + T(n).w, 0) > 2 * REACH + 0.5 || standing(sc).length > ROOM;
/** out of the scene, with all it holds, wears or has in it */
export function takeOut(sc, n) {
  const out = [n];
  delete sc[n];
  for (const m of Object.keys(sc)) if (sc[m] && out.includes(sc[m][1])) out.push(...takeOut(sc, m));
  return out;
}
/** `n` is put down at x: on `h` if it can take it, else on the boards. Gives back who had to go back to the tray for it */
export function putDown(sc, n, x, h = 0) {
  if (h && takes(sc, h, n)) sc[n] = [sc[h][0], h];
  else sc[n] = [Math.max(-REACH, Math.min(REACH, x)), 0];
  const gone = [];
  while (crowded(sc)) {
    const far = standing(sc)
      .filter(m => m !== n && m !== h)
      .sort((a, b) => Math.abs(sc[b][0] - x) - Math.abs(sc[a][0] - x))[0];
    if (!far) break;
    gone.push(...takeOut(sc, far));
  }
  spread(sc, h || n);
  return gone;
}
export const copy = sc => Object.fromEntries(Object.entries(sc).map(([n, q]) => [n, [...q]]));
/** a scene out of a save: only things and places in it that exist, nobody in the hands of somebody who is not there */
export function mend(sc) {
  const out = {};
  if (!sc || typeof sc !== 'object') return out;
  const ok = NAMES.filter(n => Array.isArray(sc[n]) && Number.isFinite(sc[n][0]));
  for (const n of ok) if (!ok.includes(sc[n][1])) out[n] = [sc[n][0], 0];
  // (first who stands, then what they hold, then what is held by who sits in the nest)
  for (let k = 0; k < 3; k++)
    for (const n of ok) if (!out[n] && out[sc[n][1]] && takes(out, sc[n][1], n)) out[n] = [sc[n][0], sc[n][1]];
  return spread(out);
}

const MOST = 10;
/** a play of scene `scene` in place `p`: next() gives the next beat { do, who, to, item, what } with `sc` changed to how
 *  things stand after it, or null when it is over. `flags`: who sleeps, is small, big, cracked open */
export function playOf(p, scene) {
  const P = PLACES[p],
    sc = copy(scene),
    flags = {},
    did = new Set(),
    busy = new Set(),
    events = [];
  let beats = 0,
    pairs = 0;
  const f = n => flags[n] || (flags[n] = {}),
    once = k => (did.has(k) ? false : (did.add(k), true)),
    here = n => isIn(sc, n) && !f(n).gone,
    awake = n => here(n) && T(n).alive && !f(n).asleep,
    free = n => awake(n) && !sc[n][1],
    all = q => Object.keys(sc).filter(n => here(n) && q(n)),
    foot = n => (sc[n][1] ? foot(sc[n][1]) : sc[n][0]),
    far = (a, b) => Math.abs(foot(a) - foot(b)),
    nearest = (a, list) => list.sort((q, r) => far(a, q) - far(a, r))[0];
  // `a` goes and stands beside `b`, on the side it comes from
  const beside = (a, b) => {
    if (sc[a][1]) return;
    const side = foot(a) < foot(b) ? -1 : 1,
      root = sc[b][1] && !T(b).item ? sc[b][1] : b,
      gap = (T(a).w + T(root).w) / 2;
    let x = foot(b) + side * gap;
    if (Math.abs(x) > REACH) x = foot(b) - side * gap;
    sc[a][0] = x;
    spread(sc, a);
  };
  const beat = (what, who, o = {}) => {
    beats++;
    for (const n of [who, o.to, o.item]) if (n) busy.add(n);
    if (o.what) events.push(o.what);
    return { do: what, who, ...o };
  };
  // who would like this thing most: the one it does something for
  const wants = n => {
    if (n === 'apple') return ['baby'];
    if (n === 'mushroom' || n === 'feathers') return ['witch'];
    if (n === 'wings') return ['baby'];
    return [];
  };
  const canHave = (h, n) => free(h) && takes(sc, h, n) && !f(h)['had-' + n];

  /* ---- what is lying about is picked up ---- */
  const pickUp = () => {
    for (const n of all(q => T(q).item && (!sc[q][1] || sc[q][1] === 'nest') && !f(q).big)) {
      if (n === 'wings' && sc[n][1]) continue;
      const w = wants(n).filter(h => canHave(h, n));
      const k = w.length ? w : all(h => (T(h).kid || (T(h).magic && n !== 'wings')) && canHave(h, n));
      if (!k.length) continue;
      const who = nearest(n, k),
        from = foot(n);
      sc[who][0] = from + (foot(who) < from ? -0.2 : 0.2);
      sc[n] = [sc[who][0], who];
      if (n === 'wings') f(who).picked = true;
      spread(sc, who);
      return beat('take', who, { item: n });
    }
    return null;
  };
  /* ---- a kid with something in her hands gives it to who it is for ---- */
  const give = () => {
    for (const k of all(q => T(q).kid && free(q))) {
      // (wings she has on are her own; only what is in her hands is given)
      const n = heldBy(sc, k) || (wearsWings(sc, k) && f(k).picked ? 'wings' : null);
      if (!n) continue;
      const to = wants(n).find(h => canHave(h, n) && h !== k);
      if (!to) continue;
      beside(k, to);
      sc[n] = [foot(to), to];
      return beat('give', k, { to, item: n });
    }
    return null;
  };
  /* ---- the egg likes a nest, as it did on the mountain ---- */
  const hopIn = () => {
    if (!here('egg') || !here('nest') || sc.egg[1] || inNest(sc) || wearsWings(sc, 'egg')) return null;
    sc.egg = [foot('nest'), 'nest'];
    return beat('hopin', 'egg', { to: 'nest' });
  };
  /* ---- wings ---- */
  const wings = () => {
    if (!here('wings') || !sc.wings[1]) return null;
    const h = sc.wings[1];
    // (only picked up, and somebody here would love them: she gives them first)
    if (f(h).picked && wants('wings').some(b => canHave(b, 'wings'))) return null;
    if (!once('wings' + h)) return null;
    const load = h === 'nest' ? inNest(sc) : heldBy(sc, h);
    if (T(h).heavy || (load && T(load).heavy)) return beat('strain', h, { item: 'wings', load });
    if (!P.open) return beat('bonk', h, { item: 'wings', load });
    if (h === 'egg' || h === 'nest') {
      const gone = [h, 'wings', ...all(n => sc[n][1] === h && n !== 'wings')],
        onto = sc[h][1];
      for (const n of gone) f(n).gone = true;
      return beat('flyoff', h, { item: 'wings', gone, onto });
    }
    if (f(h).asleep) f(h).asleep = false;
    if (sc[h][1]) sc[h] = [foot(h), 0];
    spread(sc, h);
    return h === 'baby' ? beat('soar', h, { item: 'wings', what: 'flies' }) : beat('loop', h, { item: 'wings' });
  };
  const missIt = () => {
    if (!f('egg').gone) return null;
    const k = all(q => T(q).kid && free(q))[0];
    return k && once('miss') ? beat('miss', k) : null;
  };
  /* ---- what the nest does to who is in it: it is soft, and warm where the sun is ---- */
  const nest = () => {
    if (!here('nest')) return null;
    const n = inNest(sc);
    if (!n || !here(n) || !once('nest' + n)) return null;
    if (T(n).heavy) {
      sc[n] = [foot('nest') + 0.6, 0];
      spread(sc, 'nest');
      return beat('squash', n, { to: 'nest' });
    }
    if (T(n).alive) {
      f(n).asleep = true;
      return beat('sleep', n, { to: 'nest' });
    }
    if (T(n).egg) {
      if (P.stars) {
        f(n).open = true;
        if (!isIn(sc, 'baby')) {
          sc.baby = [foot('nest') + 0.62, 0];
          f('baby').born = true;
          spread(sc, 'nest');
        }
        return beat('hatch', n, { to: 'nest', what: 'hatched' });
      }
      if (P.sun) return beat('warm', n, { to: 'nest', what: 'warm' });
      return beat('doze', n, { to: 'nest' });
    }
    return null;
  };
  /* ---- what somebody has in their hands or on their head ---- */
  const tickled = h => {
    const was = f(h).asleep;
    f(h).asleep = false;
    if (was && sc[h][1]) {
      sc[h] = [foot('nest') + 0.6, 0];
      spread(sc, 'nest');
    }
    return was;
  };
  const items = () => {
    for (const n of all(q => T(q).item && q !== 'wings' && sc[q][1] && sc[q][1] !== 'nest')) {
      const h = sc[n][1];
      if (!here(h) || !once('item' + n + h)) continue;
      const potHere = P.pot && awake(h) && !sc[h][1];
      if (T(n).tickles) {
        if (T(h).magic && T(n).flight && awake(h)) {
          if (!potHere) return beat('nopot', h, { item: n });
          f(n).gone = true;
          if (!isIn(sc, 'wings')) sc.wings = [0.7, 0];
          else f('wings').gone = false;
          sc[h][0] = 0.35;
          spread(sc, h);
          return beat('brew', h, { item: n, what: 'brewed' });
        }
        // (a kid with a feather tries it on somebody else first)
        if (T(h).kid && awake(h)) {
          const o = nearest(
            h,
            all(q => q !== h && !T(q).item && !T(q).nest)
          );
          if (o) {
            beside(h, o);
            return beat('tickle', o, { by: h, item: n, woke: tickled(o), sneeze: o === 'baby' });
          }
        }
        return beat('tickle', h, { by: h, item: n, woke: tickled(h), sneeze: h === 'baby' });
      }
      if (f(h).asleep) continue;
      if (T(n).food) {
        if (T(h).magic && potHere) {
          f(n).big = true;
          sc[n] = [1.0, 0];
          sc[h][0] = 0.35;
          spread(sc, n);
          return beat('grow', h, { item: n });
        }
        if (T(h).alive) {
          f(n).gone = true;
          return beat('eat', h, { item: n, what: T(h).young ? 'fed' : undefined });
        }
        sc[n] = [foot(h) + 0.42, 0];
        f(n).tried = true;
        spread(sc, h);
        return beat('wobble', h, { item: n });
      }
      if (T(n).shrinks) {
        if (T(h).magic) {
          if (!potHere) return beat('nopot', h, { item: n });
          f(n).gone = true;
          const to = here('pumpkin') ? 'pumpkin' : h;
          f(to).small = true;
          sc[h][0] = 0.35;
          spread(sc, h);
          return beat('shrink', h, { item: n, to, what: 'potion' });
        }
        return T(h).young ? beat('sniff', h, { item: n }) : beat('hat', h, { item: n });
      }
    }
    return null;
  };
  /* ---- two of them together ---- */
  const two = () => {
    if (pairs >= 4) return null;
    const list = all(n => !T(n).item && !T(n).nest && !f(n).asleep),
      found = [];
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const [a, b] = [list[i], list[j]],
          key = 'two' + [a, b].sort().join();
        if (did.has(key) || (sc[a][1] && sc[b][1])) continue;
        const act = pairAct(a, b) || pairAct(b, a);
        if (act) found.push([act, key, far(a, b) - (act[3] ? 9 : 0)]);
      }
    found.sort((q, r) => q[2] - r[2]);
    if (!found.length) return null;
    const [[what, a, b, ev], key] = found[0];
    did.add(key);
    pairs++;
    if (!sc[a][1] && !T(a).egg) beside(a, b);
    return beat(what, a, { to: b, what: ev });
  };
  // [what, who does it, with whom, what came of it]
  const pairAct = (a, b) => {
    const A = T(a),
      B = T(b);
    if (A.kid && B.egg) {
      if (f(b).open) return ['hug', a, b];
      return P.hides ? ['find', a, b, 'found'] : sc[b][1] ? ['hug', a, b] : ['follow', a, b];
    }
    if (A.kid && B.young) return ['hug', a, b];
    if (A.kid && B.kid) return ['dance', a, b];
    if (A.kid && B.heavy) return f(b).small ? ['cheer', a, b] : ['push', a, b];
    if (A.kid && B.magic) return ['greet', a, b];
    if (A.magic && B.heavy && !f(b).small) return ['gasp', a, b];
    if (A.magic && B.egg && !f(b).open) return ['peer', a, b];
    if (A.magic && B.young) return ['greet', a, b];
    if (A.young && B.heavy && !f(b).small) return ['butt', a, b];
    if (A.young && B.egg && !f(b).open) return ['nuzzle', a, b];
    if (A.egg && B.heavy && !sc[a][1] && !f(a).open) return ['hide', a, b];
    return null;
  };
  /* ---- and who has not had a turn yet does something alone ---- */
  const alone = () => {
    const n = all(q => !busy.has(q))[0];
    if (!n || beats >= 6 || !once('alone' + n)) return null;
    if (T(n).egg) return beat(P.cold ? 'shiver' : 'roll', n);
    if (T(n).young) return beat(P.stars ? 'stars' : P.name === 'orchard' ? 'hungry' : 'prance', n);
    if (T(n).kid) return beat(P.stars ? 'stars' : P.dark ? 'peek' : 'twirl', n);
    if (T(n).magic) return beat(P.pot ? 'stir' : 'nopot', n);
    if (T(n).heavy) return beat('sit', n);
    if (T(n).nest) return beat('empty', n);
    return beat('lone', n);
  };
  const next = () => {
    if (beats >= MOST) return null;
    if (!Object.keys(sc).length) return once('nobody') ? beat('mouse', null) : null;
    if (P.clouds && once('clouds')) {
      const who = standing(sc).filter(n => !wearsWings(sc, n));
      if (who.length) {
        beats++;
        return { do: 'clouds', who: who[0], many: who };
      }
    }
    return wings() || missIt() || pickUp() || give() || hopIn() || nest() || items() || two() || alone();
  };
  return { sc, flags, events, next };
}

/** the whole play at once: its beats and what came of it (for the tests, and for the pictures) */
export function wholePlay(p, scene) {
  const q = playOf(p, scene),
    beats = [];
  for (let b = q.next(); b && beats.length < 30; b = q.next()) beats.push(b);
  return { beats, events: q.events, sc: q.sc, flags: q.flags };
}
/** which of her memories a play brought back, and which it nearly did (it happened, but somewhere else) */
export function remembered(p, events) {
  const back = [],
    near = [];
  MEMORIES.forEach((m, i) => {
    if (events.includes(m.what)) (m.at === p ? back : near).push(i);
  });
  return { back, near };
}
