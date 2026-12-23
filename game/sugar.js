// The market's sugar (2026-12-22, Claude's; the alpacas have carried sugar since 2026-12-18, but nobody saw it): the sacks
// stand by the way in, where the alpacas are. Now and then one of them takes a sack on its back and walks it to the candy
// floss lady, who waves; a puff of sugar and a puff of floss over her cart. A tap on the sacks: a sack hops onto one of them
// at once and off it goes. One at a time; the other stays by the trough.
import { sugarSack, trough } from './biscuit-cards.js';

/** at: [x, z] of the sacks, the trough and where the lady takes them (the set's measure); alpacas: [wanderer, wanderer] */
export function sugarRun(S, { sacks, bin, cart, alpacas, lady }) {
  const { sfx } = S,
    [ox, oz] = S.at([0, 0]),
    W = ([x, z]) => [x + ox, z + oz],
    card = (m, x, z) => {
      m.position.set(x, 0, z);
      S.root.add(m);
      return m;
    };
  // three sacks where they are loaded, one before the other two; two more at the cart, ready to spin
  const pile = [
    [-0.27, -0.12, 0.62],
    [0.27, -0.16, 0.56],
    [0.03, 0.12, 0.5]
  ].map(([x, z, s]) => ({ m: card(sugarSack(s), sacks[0] + x, sacks[1] + z), hop: 0 }));
  S.solid({ x: sacks[0], z: sacks[1], r: 0.42 });
  const store = [
    [-0.24, -0.62, 0.54],
    [0.14, -0.52, 0.46]
  ].map(([x, z, s]) => ({ m: card(sugarSack(s), cart[0] + x, cart[1] + z), hop: 0 }));
  S.solid({ x: cart[0] - 0.05, z: cart[1] - 0.58, r: 0.3 });
  const food = { m: card(trough(), bin[0], bin[1]), hop: 0 };
  S.solid({ x: bin[0], z: bin[1], r: 0.34 });
  // the sack on its way: from the pile onto a back, along with it, and off at the cart
  const load = card(sugarSack(0.4), sacks[0], sacks[1]);
  load.visible = false;
  let who = null, // which alpaca is on its errand
    phase = null, // 'come' to the sacks, 'up' the sack hops on, 'go' to the cart, 'off' it hops down
    t = 0,
    rest = 7,
    next = 0,
    runs = 0;
  const LOADAT = W([sacks[0] + 1.05, sacks[1] - 0.4]),
    // (before the lawn's corner, not against the first candy cane)
    CARTAT = W([cart[0] - 0.7, cart[1] + 0.55]),
    // (its way goes along the east edge of their ground, clear of the other one: the first from behind it)
    LANE = [
      [sacks[0] + 1.3, sacks[1] - 1.4],
      [sacks[0] + 1.3, sacks[1] - 3.2]
    ].map(W);
  const along = (one, spots, there) => {
    const [at, ...more] = spots;
    one.send(...at, more.length ? () => along(one, more, there) : there);
  };
  const BACK = 0.53;
  const start = () => {
    // (not while one of them has a new hairdo to show, or its bubble of gum)
    if (phase || alpacas.some(a => a.joke?.busy())) return false;
    const free = [next, 1 - next].find(i => !alpacas[i].f.perched && !alpacas[i].state().following);
    if (free === undefined) return false;
    who = alpacas[free];
    next = 1 - free;
    phase = 'come';
    along(who, free ? [LANE[0], LOADAT] : [LANE[1], LANE[0], LOADAT], () => {
      phase = 'up';
      t = 0;
      load.visible = true;
      sfx.hop();
    });
    return true;
  };
  const drop = () => {
    // (it was picked up, or put to bed: the sack is back with the others)
    who?.send(null);
    load.visible = false;
    who = phase = null;
    rest = 8;
  };
  const tapSacks = () => {
    for (const p of pile) p.hop = Math.max(p.hop, 0.6 + Math.random() * 0.4);
    sfx.rustle();
    S.confetti(...at3(sacks, 0.6), ['#ffffff', '#fbeef2'], 8, undefined, 1.1);
    start();
  };
  const at3 = ([x, z], y) => [x + ox, y, z + oz];
  for (const p of pile) S.tap(p.m, tapSacks, 'suikerzakken');
  for (const p of store)
    S.tap(
      p.m,
      () => {
        p.hop = 1;
        sfx.rustle();
        lady.wave();
      },
      'suikerbijkar'
    );
  S.tap(
    food.m,
    () => {
      food.hop = 1;
      sfx.munch();
      S.confetti(...at3(bin, 0.4), ['#7fcfa6', '#a5e0bd'], 7, undefined, 1.1);
    },
    'trog'
  );
  return {
    state: () => ({ phase, runs, who: who ? alpacas.indexOf(who) : null, load: load.visible }),
    start,
    step({ dt }) {
      for (const p of [...pile, ...store, food]) {
        if (p.hop <= 0) continue;
        p.hop = Math.max(0, p.hop - dt * 2);
        p.m.position.y = Math.sin(p.hop * Math.PI) * 0.14;
      }
      if (!phase) {
        rest -= dt;
        if (rest < 0) {
          rest = 4;
          if (S.where() === 'regenboog' && !S.playing()) start();
        }
        return;
      }
      if (who.f.perched) return drop();
      const f = who.f,
        // (the card's own lift too: its hop, when it is tapped)
        bx = f.x - ox,
        // (and sitting down with the gum on its face its back is lower: candy-jokes.js)
        by = f.g.position.y + BACK - (f.frame >= 20 ? 0.17 : 0),
        bz = f.z - oz + 0.03;
      t += dt;
      if (phase === 'up') {
        const k = Math.min(1, t / 0.5);
        load.position.set(
          sacks[0] + (bx - sacks[0]) * k,
          0.2 + (by - 0.2) * k + Math.sin(k * Math.PI) * 0.5,
          sacks[1] + (bz - sacks[1]) * k + 0.1 * (1 - k)
        );
        if (k >= 1) {
          phase = 'go';
          along(who, [LANE[0], LANE[1], CARTAT], () => {
            phase = 'off';
            t = 0;
            sfx.hop();
          });
        }
      } else if (phase === 'go') {
        load.position.set(bx, by + (f.walking ? Math.abs(Math.sin(t * 7)) * 0.025 : 0), bz);
      } else if (phase === 'off') {
        const k = Math.min(1, t / 0.5),
          [x1, z1] = [cart[0] + 0.1, cart[1] - 0.4];
        load.position.set(bx + (x1 - bx) * k, by * (1 - k) + Math.sin(k * Math.PI) * 0.45, bz + (z1 - bz) * k);
        if (k >= 1) {
          load.visible = false;
          store[1].hop = 1;
          runs++;
          sfx.chime();
          lady.wave();
          S.confetti(...at3([x1, z1 + 0.1], 0.4), ['#ffffff', '#fbeef2'], 8, undefined, 1.2);
          S.confetti(...at3([cart[0] + 1.3, cart[1] + 0.1], 1.5), ['#ffb3bd', '#f8c3da', '#fff0f6'], 9, undefined, 1.2);
          along(who, alpacas.indexOf(who) ? [LANE[1], LANE[0]] : [LANE[1]], () => {});
          who = phase = null;
          rest = 14 + Math.random() * 10;
        }
      }
    }
  };
}
