// The flower lady of the village's market garden. Oscar, 2026-12-22: "I think there should be a flower lady. So who will
// sort of hint at you giving her flowers, and then she will make a bouquet. And then, a sort of hint that we can decorate a
// house with it would be nice. So the lady that's now next to the cart with the basket, she could be the flower lady
// instead. And she needs to be in a different position, like near the flower or the flower area maybe. The cart, you know
// what? Get rid of the cart."
//   she stands    just inside the hedge's opening, where everybody comes past on the way to the flowers, a pail of cut
//                 flowers on either hand, her basket on her arm
//   the first     when the girl comes near she thinks of a bunch of three flowers in paper: those she has are in colour, those
//   hint          she has not are white. The first time two are in her basket already, so one flower is enough
//   a flower      given to her goes into her basket, where it is to be seen. With three she ties them up in paper, holds the
//                 bouquet out and gives it to the girl
//   the second    then she thinks of a house with flowers under its windows; and near a house on the square, with the
//   hint          bouquet in the girl's hands, its flowers peep up out of that house's window boxes and duck away again
//   window boxes  under the windows of the four houses on the square hang boxes with only leaves in them. A bunch given to
//                 a neighbour, or brought to their house, fills theirs with those very flowers (S.gear.tuin.boxes)
//   a new petal   out of what is left of her paper she cuts a new petal: it whirls off to the greenhouse and lies on the
//                 flower table from then on (S.gear.tuin.shapes)
import { THREE, paper } from './kit.js';
import { THINGS } from './things.js';
import { PEOPLE3 } from './people3.js';
import { bubbleOver } from './bubble.js';
import { holdOf, posy, flowersIn } from './cardfield.js';
import { flowerFrom, headOf, paperOf, petal, PAPERS, PETALS, FIRST } from './ownflower.js';
import { piece, ink, line, E, P, U } from './cut.js';

const mesh = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** a card on material pair m, w by h, standing on its foot (or about its middle) */
const flat = (m, w, h, foot = true) => {
  const q = new THREE.Mesh(
    foot ? new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0) : new THREE.PlaneGeometry(w, h),
    m.mat
  );
  q.castShadow = true;
  q.customDepthMaterial = m.depth;
  q.userData.live = true;
  return q;
};
const MANY = 3; // (flowers in a bouquet)

/** her thoughts: frame 0 to 2, a bouquet with so many of its three flowers there; frame 3, a house with flowers under its
 *  windows and a heart */
const blossom = (g, x, y, k, col, heart) => {
  const at = Array.from({ length: 6 }, (_, i) => (i / 6) * 6.283 + 0.3);
  piece(g, col, U(...at.map(a => E(x + Math.cos(a) * 17 * k, y + Math.sin(a) * 17 * k, 13 * k, 13 * k))));
  ink(g, heart, E(x, y, 10 * k, 10 * k));
};
const THINKS = {
  w: 220,
  h: 190,
  frames: 4,
  size: 0.62,
  draw(g, f) {
    if (f < 3) {
      const F = [
        [62, 66, '#F4A6C4', '#F2C65C'],
        [158, 66, '#F2C65C', '#A9713F'],
        [110, 44, '#BBA6EA', '#F2C65C']
      ];
      F.forEach(([x, y], i) =>
        line(g, i < f ? '#86A466' : '#D9D3C6', 6, [
          [x, y],
          [110, 130]
        ])
      );
      F.forEach(([x, y, c, h], i) => blossom(g, x, y, 1.12, i < f ? c : '#EFEBE1', i < f ? h : '#DDD7CA'));
      piece(
        g,
        '#E9C9A0',
        P([
          [62, 98],
          [158, 98],
          [124, 178],
          [96, 178]
        ])
      );
      ink(
        g,
        '#D8574F',
        P([
          [86, 142],
          [134, 142],
          [130, 153],
          [90, 153]
        ])
      );
      return;
    }
    piece(
      g,
      '#F3DDB8',
      P([
        [48, 82],
        [172, 82],
        [172, 184],
        [48, 184]
      ])
    );
    piece(
      g,
      '#D9806C',
      P([
        [32, 86],
        [110, 16],
        [188, 86]
      ])
    );
    for (const x of [78, 142]) {
      piece(
        g,
        '#9CC7DA',
        P([
          [x - 17, 98],
          [x + 17, 98],
          [x + 17, 132],
          [x - 17, 132]
        ]),
        0.5
      );
      piece(
        g,
        '#FCF8F1',
        P([
          [x - 25, 142],
          [x + 25, 142],
          [x + 22, 157],
          [x - 22, 157]
        ]),
        0.5
      );
      blossom(g, x - 15, 136, 0.48, '#F4A6C4', '#F2C65C');
      blossom(g, x + 15, 136, 0.48, '#BBA6EA', '#F2C65C');
      blossom(g, x, 131, 0.52, '#F2C65C', '#A9713F');
    }
    piece(
      g,
      '#E98F8F',
      U(
        E(102, 56, 9, 9),
        E(118, 56, 9, 9),
        P([
          [94, 60],
          [126, 60],
          [110, 77]
        ])
      ),
      0.5
    );
  }
};

/** o: { at: [x, z] where she stands, face: which way she looks (1 right), her basket before her, y: the ground, pails: [[x, z], ...], bunch: the
 *  island's bouquet, table: [x, z, up] of the greenhouse's table, houses, skip, thanks, landed } */
export function flowerLady(S, o) {
  const { girl, sfx } = S,
    { bunch, y, face: F } = o,
    pails = [];

  /* ---------------- she, her basket and her pails ---------------- */
  const [kx, kz] = S.at(o.at),
    keeper = S.figure('plukster', PEOPLE3.plukster),
    basket = S.figure('mand', { ...THINGS.mand, size: 0.56 });
  Object.assign(keeper, { x: kx, z: kz, y, face: F });
  S.solid({ x: o.at[0], z: o.at[1], r: 0.26, of: ['plukster'] });
  basket.with = keeper;
  basket.thing = true; // (not somebody to give to: a tap on it is a gift for her)
  basket.x = kx + F * 0.3;
  basket.z = kz + 0.05;
  const PAIL = [
    ['#9ed9cf', ['tulip', 'daisy', 'tulip', 'daisy']],
    ['#f2c65c', ['sun', 'rose', 'sun', 'rose']]
  ];
  o.pails.forEach(([px, pz], i) => {
    const g = new THREE.Group(),
      [col, kinds] = PAIL[i % 2];
    g.position.set(px, y, pz);
    S.root.add(g);
    const can = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 14), col);
    can.position.y = 0.17;
    const rim = mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 18), '#fbf5ea');
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.34;
    g.add(can, rim);
    const all = new THREE.Group();
    all.userData.live = true;
    g.add(all);
    kinds.forEach((kind, k) => {
      const D = holdOf(kind);
      if (!D) return;
      const h = 0.5 + (k % 2) * 0.07,
        q = flat(
          paperOf('hand|' + kind + '|' + (k >> 1), { w: D.w, h: D.h, draw: c => D.draw(c, k >> 1) }),
          (h * D.w) / D.h,
          h
        );
      q.position.set((k - 1.5) * 0.09, 0.22, -0.06 + (k % 2) * 0.1);
      q.rotation.z = -(k - 1.5) * 0.16;
      all.add(q);
    });
    S.solid({ x: px, z: pz, r: 0.22 });
    let wob = 0;
    S.tap(g, () => {
      wob = 1;
      sfx.rustle();
    });
    pails.push(dt => {
      wob = Math.max(0, wob - dt);
      all.rotation.z = Math.sin(wob * 18) * 0.12 * wob;
    });
  });

  /* ---------------- the flowers in her basket, and the bouquet ---------------- */
  const HERS = [
    ['rose', 0],
    ['sun', 0]
  ];
  let given = HERS.slice(),
    mode = 'wait', // wait | tie | offer | cut
    t = 0,
    glad = 0,
    ties = 0,
    handed = 0,
    asked = 0,
    filled = 0,
    // (how long until she may think of flowers again by herself, and of which flower in the girl's hand she has already)
    quiet = 0,
    seenFlower = null,
    bouquetKind = null,
    whole = null;
  const thinks = bubbleOver(S, 'denkt-boeket', THINKS, 0, 1.2, 'pick');
  const lie = new THREE.Group();
  lie.userData.live = true;
  S.root.add(lie);
  const out = new THREE.Group(); // (the bouquet as she holds it out)
  out.userData.live = true;
  out.visible = false;
  S.root.add(out);
  const empty = g => {
    for (const c of [...g.children]) {
      g.remove(c);
      c.geometry.dispose();
    }
  };
  const handCard = (kind, v, h) => {
    const D = holdOf(kind);
    if (!D) return null;
    const own = flowerFrom(kind) || flowersIn(kind);
    return flat(
      own ? paperOf('hand|' + kind, D) : paperOf('hand|' + kind + '|' + v, { w: D.w, h: D.h, draw: c => D.draw(c, v) }),
      (h * D.w) / D.h,
      h
    );
  };
  const show = () => {
    empty(lie);
    given.forEach(([kind, v], i) => {
      const q = handCard(kind, v, 0.5);
      if (!q) return;
      q.position.set((i - 1) * 0.1, 0.1 + (i === 2 ? 0.05 : 0), -i * 0.006);
      q.rotation.z = -(i - 1) * 0.3;
      lie.add(q);
    });
  };
  show();
  const place = () => {
    const [ox, oz] = S.at([0, 0]);
    basket.y = basket.floatY = y + 0.2 + (keeper.hop || 0);
    lie.position.set(basket.x - ox, basket.y + (basket.hop || 0), basket.z - oz - 0.02);
  };
  place();
  keeper.act = () => keeper.setFrame(glad > 0 ? 1 : 0);
  const think = (n, secs) => thinks.show(secs, keeper, null, 1, n);
  const ask = () => {
    asked++;
    quiet = 11;
    keeper.hopV = basket.hopV = 1.6;
    think(Math.min(2, given.length), 4);
  };
  const put = list => {
    if (mode !== 'wait' || !list.length) return false;
    given = [...given, ...list].slice(0, MANY);
    show();
    lie.scale.setScalar(0.7);
    glad = 1.6;
    keeper.hopV = basket.hopV = 2;
    sfx.rustle();
    S.confetti(basket.x, y + 0.9, kz + 0.2, ['#f4a6c4', '#f2c65c', '#fcf8f1'], 8, undefined, 1.4);
    if (given.length >= MANY) {
      mode = 'tie';
      t = 0;
      thinks.hide();
    } else {
      // (one more in colour)
      quiet = 9;
      think(given.length, 3.4);
    }
    return true;
  };
  keeper.onGift = kind => {
    if (kind !== 'bloem') return false;
    const q = S.shared.gave,
      list = whole || (q ? [[q.kind, q.v || 0]] : []);
    whole = null;
    return put(list);
  };
  const inPaper = (kind, v = 0) => {
    const D = holdOf(kind),
      m = paperOf('hand|' + kind, D);
    return {
      kind,
      v,
      card(big) {
        const h = D.size * big,
          w = (h * D.w) / D.h,
          q = new THREE.Group();
        q.add(flat(m, w, h));
        Object.assign(q.userData, { h, w, card: true });
        return q;
      }
    };
  };
  /** the bouquet over to the girl, who stands beside her */
  const hand = () => {
    if (mode !== 'offer') return;
    out.visible = false;
    handed++;
    bunch.add(kx + F * 0.5, y + 0.4, kz + 0.1, inPaper(bouquetKind));
    given = [];
    show();
    mode = 'cut';
    t = 0;
    glad = 2;
    // the second hint: what it is for
    think(3, 5);
  };
  const come = () => S.walkThen(kx + F * 0.95, kz + 0.35, hand, 0.7);
  const tapped = () => {
    if (S.playing()) return;
    if (mode === 'offer') return void come();
    if (mode === 'wait') return void ask();
    keeper.hopV = 1.6;
    if (mode === 'cut') think(3, 4);
  };
  keeper.onTap = tapped;
  basket.onTap = () => {
    if (!S.give(keeper)) tapped();
  };
  S.tap(lie, () => basket.onTap());

  /* ---------------- the petal she cuts ---------------- */
  const blade = new THREE.Group();
  blade.visible = false;
  blade.userData.live = true;
  S.root.add(blade);
  let bladeMesh = null,
    flight = null;
  const shapes = () => Math.min(PETALS.length - FIRST, (S.gear.tuin && S.gear.tuin.shapes) || 0);
  const cutPetal = () => {
    const n = shapes();
    if (n >= PETALS.length - FIRST) return false;
    const s = FIRST + n,
      c = [1, 5, 3, 6, 4][n % 5],
      m = paperOf('blad|' + s, { w: 128, h: 132, draw: q => piece(q, PAPERS[c], petal(s, 64, 122, 0, 104)) });
    if (bladeMesh) blade.remove(bladeMesh);
    blade.add((bladeMesh = flat(m, 0.62, 0.64, false)));
    S.gear.tuin = { ...(S.gear.tuin || {}), shapes: n + 1 };
    S.save();
    flight = { t: 0, said: 0, from: [kx - 0.1, y + 1.75, kz + 0.25] };
    return true;
  };
  const flyPetal = dt => {
    if (!flight) return;
    const f = flight,
      [ax, ay, az] = f.from,
      [ox, oz] = S.at([0, 0]),
      [bx, bz] = S.at([o.table[0], o.table[1]]),
      by = y + o.table[2],
      HOLD = 1.5,
      FLY = 2.6;
    f.t += dt;
    blade.visible = f.t > 0;
    const [cx, cz] = S.camAt();
    if (f.t < HOLD) {
      // (snip, snip: it opens up out of her paper)
      const k = Math.min(1, f.t / 0.9);
      if (Math.floor(f.t / 0.24) > f.said && f.t < 0.95) {
        f.said++;
        sfx.click();
      }
      if (k === 1 && !f.sung) {
        f.sung = true;
        sfx.chime();
        S.confetti(ax, ay, az + 0.1, ['#fcf8f1', '#f2c65c', '#f4a6c4'], 10, undefined, 1.6);
      }
      blade.position.set(ax - ox, ay + 0.1 * k, az - oz);
      blade.scale.setScalar(0.15 + 0.95 * k);
      blade.rotation.set(0, Math.atan2(cx - ax, cz - az) * 0.85, Math.sin(f.t * 9) * 0.12);
      return;
    }
    const u = Math.min(1, (f.t - HOLD) / FLY),
      e = u * u * (3 - 2 * u),
      px = ax + (bx - ax) * e,
      pz = az + (bz - az) * e;
    blade.position.set(
      px - ox + Math.sin(u * Math.PI * 5) * 0.4 * (1 - u),
      ay + (by - ay) * e + Math.sin(u * Math.PI) * 1.7,
      pz - oz
    );
    blade.scale.setScalar(1.1 - 0.5 * u);
    blade.rotation.set(0, Math.atan2(cx - px, cz - pz) * 0.85, u * Math.PI * 6);
    if (u >= 1) {
      blade.visible = false;
      flight = null;
      sfx.pop();
      S.confetti(bx, by + 0.2, bz, ['#fcf8f1', '#f2c65c', '#f4a6c4', '#9ed9cf'], 16, undefined, 2);
      if (o.landed) o.landed();
    }
  };

  /* ---------------- the window boxes on the square ---------------- */
  const boxes = {};
  const headFor = (kind, v) => {
    if (flowerFrom(kind)) return [paperOf('kop|' + kind, headOf(kind), 1.4), 0.34, 0.34];
    const D = holdOf(kind);
    if (!D) return null;
    const h = 0.42;
    return [paperOf('hand|' + kind + '|' + v, { w: D.w, h: D.h, draw: q => D.draw(q, v) }), (h * D.w) / D.h, h];
  };
  for (const [key, hh] of Object.entries(o.houses)) {
    const list = [];
    S.root.updateMatrixWorld(true);
    for (const w of hh.wins) {
      if (w.h < 0.4 || (o.skip[key] || []).includes(hh.wins.indexOf(w))) continue;
      const b = new THREE.Group(),
        [ux, uz] = hh.out;
      b.position.set(w.at[0] + ux * 0.23, w.at[1] - w.h / 2 - 0.13, w.at[2] + uz * 0.23);
      b.rotation.y = Math.atan2(ux, uz);
      const trough = mesh(new THREE.BoxGeometry(w.w + 0.1, 0.13, 0.14), '#f6efe2');
      b.add(trough);
      for (let i = 0; i < 6; i++) {
        const l = mesh(new THREE.CircleGeometry(0.055 + (i % 3) * 0.012, 7), i % 2 ? '#7f9d5e' : '#93b071', {
          side: THREE.DoubleSide
        });
        l.position.set(-w.w / 2 + 0.02 + ((w.w - 0.04) * i) / 5, 0.075 + (i % 2) * 0.02, 0.03);
        b.add(l);
      }
      const live = new THREE.Group();
      live.userData.live = true;
      // (in the window somebody looks out of they stay small, or they hide her face)
      const low = new THREE.Group();
      low.scale.setScalar(hh.leaves(w.i).length ? 0.52 : 1);
      low.add(live);
      b.add(low);
      S.root.add(b);
      list.push({ w, b, live, t: 9 });
    }
    boxes[key] = { list, hh, now: null };
  }
  const plant = (key, flowers, pop) => {
    const q = boxes[key];
    if (!q) return;
    q.now = flowers;
    q.list.forEach((e, k) => {
      for (const c of [...e.live.children]) {
        e.live.remove(c);
        c.geometry.dispose();
      }
      e.t = pop ? -k * 0.35 : 9;
      delete e.peep;
      if (!flowers) return;
      const n = e.w.w > 0.4 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const [kind, v] = flowers[(i + k) % flowers.length],
          H = headFor(kind, v);
        if (!H) continue;
        const own = !!flowerFrom(kind),
          m = flat(H[0], H[1], H[2], !own);
        m.position.set((i - (n - 1) / 2) * (e.w.w / n) * 1.05, own ? 0.17 + (i % 2) * 0.05 : 0.02, 0.06 + i * 0.012);
        e.live.add(m);
      }
    });
  };
  let seen;
  const load = () => {
    seen = S.gear.tuin;
    const b = (seen && seen.boxes) || {};
    for (const key of Object.keys(boxes)) if (boxes[key].now !== (b[key] || null)) plant(key, b[key] || null, false);
  };
  const fill = (key, flowers) => {
    if (!boxes[key]) return false;
    filled++;
    plant(key, flowers, true);
    S.gear.tuin = { ...(S.gear.tuin || {}), boxes: { ...((S.gear.tuin || {}).boxes || {}), [key]: flowers } };
    seen = S.gear.tuin;
    S.save();
    sfx.chime();
    return true;
  };
  const LIVES = { oma: 'oma', muzikant: 'muzikant', postbode: 'post', 'raam-raam': 'raam', 'raam-raam-armen': 'raam' };
  S.shared.bunchTo = (who, flowers) => {
    // (a whole bunch back to her: she ties it anew)
    if (who === keeper) whole = flowers;
    const key = LIVES[who.name];
    if (key) fill(key, flowers);
  };
  /** a tap on house `key` with a flower or a bunch in her hand: she brings it to the door. True when it was for that */
  const toHouse = key => {
    if (!bunch.holds() || !boxes[key] || S.playing()) return false;
    const { hh } = boxes[key],
      [dx, dz] = hh.doorAt;
    S.walkThen(
      dx,
      dz,
      () => {
        const f = bunch.takeOut();
        if (!f) return;
        hh.openDoor(2.2, 0.8);
        sfx.knock ? sfx.knock() : sfx.hop();
        S.confetti(dx, y + 1, dz, ['#f4a6c4', '#f8dde4', '#e98f8f'], 10, S.heartGeo, 1.8);
        fill(key, flowersIn(f.kind) || [[f.kind, f.v || 0]]);
        if (o.thanks) o.thanks(key);
      },
      0.7
    );
    return true;
  };

  /* ---------------- the hint at a house: the bouquet's flowers peep up out of its boxes ---------------- */
  let peep = 1.5,
    peeps = 0;
  const hintHouse = dt => {
    const f = !S.playing() && bunch.holds(),
      all = f && flowersIn(f.kind);
    if (!all) {
      peep = 1.5;
      return;
    }
    peep -= dt;
    if (peep > 0) return;
    peep = 3.4;
    let best = null,
      far = 9;
    for (const [key, q] of Object.entries(boxes)) {
      const d = Math.hypot(q.hh.doorAt[0] - girl.x, q.hh.doorAt[1] - girl.z);
      if (d < far && !q.now) [best, far] = [key, d];
    }
    if (!best) return;
    peeps++;
    plant(best, all, false);
    const q = boxes[best];
    q.now = null;
    for (const e of q.list) {
      e.peep = 0;
      e.live.scale.setScalar(0.001);
      const [bx, by, bz] = e.w.at;
      S.confetti(bx, by, bz + 0.3, ['#f4a6c4', '#f2c65c', '#fcf8f1'], 3, undefined, 1);
    }
    sfx.rustle();
  };

  /* ---------------- what she does ---------------- */
  const behave = dt => {
    t += dt;
    quiet -= dt;
    const d = Math.hypot(girl.x - kx, girl.z - kz);
    if (mode === 'wait') {
      if (S.playing()) return;
      const f = bunch.holds(),
        k = f && !flowersIn(f.kind) ? f : null;
      // (with a flower in the girl's hand she sees it at once)
      if (d < 6 && ((k && k !== seenFlower) || (d < 5 && quiet <= 0))) ask();
      if (d < 6 || !k) seenFlower = k;
      return;
    }
    if (mode === 'tie') {
      // (out of the basket, together, and into paper)
      if (t < 0.8) return;
      if (!out.visible) {
        bouquetKind = posy(given);
        empty(lie);
        empty(out);
        out.add(handCard(bouquetKind, 0, 0.74));
        const [ox, oz] = S.at([0, 0]);
        out.position.set(kx + F * 0.42 - ox, y + 0.5, kz + 0.14 - oz);
        out.visible = true;
        out.scale.setScalar(0.2);
        ties++;
        glad = 2.4;
        keeper.hopV = 2.4;
        sfx.chime();
        S.confetti(kx + F * 0.4, y + 1.1, kz + 0.2, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#fcf8f1'], 16, undefined, 2);
        S.tap(out, tapped);
      }
      if (t > 1.9) {
        mode = 'offer';
        t = 0;
      }
      return;
    }
    if (mode === 'offer') {
      if (d < 2.4 && !S.playing() && !girl.walking) hand();
      return;
    }
    // (her last bit of paper: a new petal, once her thought is gone)
    if (t > 5.4) {
      cutPetal();
      mode = 'wait';
      quiet = 14;
      t = 0;
    }
  };

  return {
    toHouse,
    fill,
    give: (kind, v = 0) => put(flowersIn(kind) || [[kind, v]]),
    take: tapped,
    ask,
    state: () => ({
      mode,
      asked,
      given: given.length,
      ties,
      handed,
      filled,
      peeps,
      thinking: thinks.on(),
      shapes: shapes(),
      boxes: Object.fromEntries(Object.entries(boxes).map(([k, q]) => [k, q.now ? q.now.length : 0]))
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      glad = Math.max(0, glad - dt);
      thinks.step(dt);
      if (S.gear.tuin !== seen) load();
      behave(dt);
      place();
      hintHouse(dt);
      flyPetal(dt);
      for (const f of pails) f(dt);
      const near = Math.min(1, dt * 7);
      lie.scale.setScalar(lie.scale.x + (1 - lie.scale.x) * near);
      out.scale.setScalar(out.scale.x + (1 - out.scale.x) * near);
      out.rotation.z = -F * 0.12 + Math.sin(t * 3) * 0.05;
      for (const q of Object.values(boxes))
        for (const e of q.list) {
          if (e.peep !== undefined) {
            e.peep += dt;
            const u = Math.min(1, e.peep / 2);
            e.live.scale.setScalar(Math.max(0.001, 0.85 * Math.min(1, Math.sin(u * Math.PI) * 1.6)));
            if (u >= 1) {
              delete e.peep;
              e.live.scale.setScalar(1);
              if (!q.now) empty(e.live);
            }
          } else if (e.t < 1) {
            e.t += dt;
            const u = Math.max(0, Math.min(1, e.t / 0.5));
            e.live.scale.setScalar(Math.max(0.001, u + 0.3 * Math.sin(u * Math.PI)));
          }
        }
    }
  };
}
