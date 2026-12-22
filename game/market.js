// The cart of the village's market garden and the woman who keeps it (docs/islands/dorp-market-garden-plan.md, 2026-12-22).
// Oscar, of the fruit stall she stood beside: "just handing her apples feels ... boring". Now she has work to do, and the
// girls' play is part of it:
//   she catches    her basket is under the end of the apple run (applerun.js); what drops in is hers. What jumps past it
//                  and comes to lie in the grass nearby she goes after herself, and carries back
//   the basket     full (five), she tips it out into the crate on her cart, takes her scissors and cuts a new petal out of
//                  paper: it whirls off over the hedge to the greenhouse and lies on the flower table from then on
//                  (S.gear.tuin.shapes). A piece of fruit or a vegetable given to her goes in too
//   the crate      a heap of apples to pull over and to fill again (applestack.js)
//   the bunch      a flower given to her, or laid on the cart's right half, goes into a sheet of wrapping paper there, up to
//                  three. A tap on the bunch and it is in the girl's hands (it can be given, tossed or planted as any flower)
//   window boxes   under the windows of the four houses on the square hang boxes with only leaves in them. A bunch given to
//                  a neighbour, or brought to their house, fills theirs with those very flowers (S.gear.tuin.boxes)
import { THREE, paper } from './kit.js';
import { THINGS } from './things.js';
import { PEOPLE3 } from './people3.js';
import { VEG } from './veg.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { appleStack } from './applestack.js';
import { holdOf, posy, flowersIn } from './cardfield.js';
import { flowerFrom, headOf, paperOf, petal, PAPERS, PETALS, FIRST } from './ownflower.js';
import { piece } from './cut.js';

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
const FULL = 5;

/** (x, z): the cart's middle on ground y; o: { keeper: [x, z] where she stands (facing left, her basket before her),
 *  bunch: the island's bouquet, table: [x, z, up] of the greenhouse's table, area(wx, wz): may she go after fruit there } */
export function marketCart(S, x, z, y, o) {
  const { girl, sfx } = S,
    { bunch } = o,
    g = new THREE.Group(),
    [wx, wz] = S.at([x, z]);
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (w, h, d, col, px, py, pz, rx = 0) => {
    const m = mesh(new THREE.BoxGeometry(w, h, d), col);
    m.position.set(px, py, pz);
    m.rotation.x = rx;
    g.add(m);
    return m;
  };
  add(1.5, 0.08, 0.7, '#d9a066', 0, 0.62, 0);
  add(1.4, 0.5, 0.05, '#c79a66', 0, 0.33, 0.3);
  for (const sx of [-0.66, 0.66]) add(0.07, 0.62, 0.6, '#b98a5a', sx, 0.31, 0); // the counter
  for (const sx of [-0.7, 0.7]) {
    add(0.05, 1.75, 0.05, '#8d6a48', sx, 0.875, -0.32);
    add(0.05, 1.45, 0.05, '#8d6a48', sx, 0.725, 0.36);
  } // four posts
  for (let i = 0; i < 6; i++) add(0.26, 0.04, 0.98, i % 2 ? '#fbf5ea' : '#e98f8f', -0.65 + i * 0.26, 1.62, 0.02, 0.3); // the awning, in stripes
  for (let i = 0; i < 6; i++) add(0.26, 0.16, 0.03, i % 2 ? '#fbf5ea' : '#e98f8f', -0.65 + i * 0.26, 1.42, 0.5); // and its hanging edge
  S.wall(x, z, 0.8, 0.42);
  // (a cart: a wheel at each end of its front)
  for (const sx of [-0.52, 0.52])
    for (const [r, col, pz] of [
      [0.21, '#7a5a3e', 0.37],
      [0.15, '#d9a066', 0.39],
      [0.045, '#7a5a3e', 0.41]
    ]) {
      const m = mesh(new THREE.CylinderGeometry(r, r, 0.02, 14), col);
      m.position.set(sx, 0.21, pz);
      m.rotation.x = Math.PI / 2;
      g.add(m);
    }
  // the crate of apples on its left half
  add(1.02, 0.11, 0.03, '#b98a5a', -0.33, 0.715, 0.29);
  add(0.03, 0.11, 0.34, '#a97a4e', -0.84, 0.715, 0.13);
  add(0.03, 0.11, 0.34, '#a97a4e', 0.18, 0.715, 0.13);
  const front = [wx - 0.33, wz + 1.05];
  const stack = appleStack(S, x, z, y, 0.66, front, () => (basket.hopV = 2));

  /* ---------------- the woman and her basket ---------------- */
  const [kx, kz] = S.at(o.keeper),
    keeper = S.figure('plukster', PEOPLE3.plukster),
    basket = S.figure('mand', { ...THINGS.mand, size: 0.56 });
  keeper.x = kx;
  keeper.z = kz;
  keeper.y = y;
  keeper.face = -1;
  keeper.keepsFood = true;
  const spot = { x: o.keeper[0], z: o.keeper[1], r: 0.26, of: ['plukster'] };
  S.solid(spot);
  basket.with = keeper;
  basket.thing = true; // (not somebody to give to: a tap on it is a gift for her)
  const wants = bubbleOver(S, 'denkt-oogst', THOUGHTS.oogst, 0, 1.2);
  // what she has caught or been given lies in the basket, its top over the rim: the front of the basket hides the rest
  const FOODS = {
      appel: THINGS.appel,
      peer: THINGS.peer,
      wortel: VEG.wortel.held,
      tomaat: VEG.tomaat.held,
      kool: VEG.kool.held,
      pompoen: VEG.pompoen.held
    },
    KINDS_IN = Object.keys(FOODS),
    lying = {
      w: 120,
      h: 120,
      frames: KINDS_IN.length,
      size: 0.27,
      thing: true,
      draw(g, f) {
        const s = FOODS[KINDS_IN[f]],
          k = 112 / Math.max(s.w, s.h);
        g.save();
        g.translate(60 - (s.w * k) / 2, 116 - s.h * k);
        g.scale(k, k);
        s.draw(g, 0);
        g.restore();
      }
    },
    IN = [
      [-0.14, 0.34],
      [0.0, 0.36],
      [0.13, 0.33],
      [-0.07, 0.45],
      [0.07, 0.46]
    ].map(([dx, up], i) => {
      const q = S.figure('in-de-mand' + i, lying);
      q.g.visible = false;
      q.with = basket;
      q.dx = dx;
      q.up = up;
      return q;
    });
  let inside = 0,
    glad = 0,
    asked = 0,
    emptied = 0,
    fetched = 0,
    mode = 'home', // home | fetch | back | empty | cut
    t = 0,
    after = null,
    stuck = 0;
  let side = -0.3; // (her basket goes round with her when she turns, not in one frame)
  const place = (dt = 0) => {
    // (what she carries goes with her: the basket before her, its fruit in it)
    side += (keeper.face * 0.3 - side) * Math.min(1, dt * 9);
    basket.x = keeper.x + side;
    basket.z = keeper.z + 0.05;
    basket.y = basket.floatY = (keeper.y || 0) + 0.2 + (keeper.hop || 0);
    for (const q of IN) {
      q.x = basket.x + q.dx;
      q.z = basket.z + 0.01 + q.dx * 0.01;
      q.y = q.floatY = basket.y + q.up + (basket.hop || 0);
    }
  };
  place();
  keeper.act = () => keeper.setFrame(glad > 0 ? 1 : 0);
  /** one more in the basket */
  const into = kind => {
    const i = Math.max(0, KINDS_IN.indexOf(kind));
    if (inside < FULL) {
      const q = IN[inside];
      q.setFrame(i);
      q.kind = kind;
      q.g.visible = true;
    }
    inside++;
    glad = 1.1;
    keeper.hopV = 1.8;
    basket.hopV = 1.2;
    sfx.hop();
    if (inside >= FULL && mode === 'home') {
      mode = 'empty';
      t = 0;
    }
  };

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
    flight = { t: 0, said: 0, from: [keeper.x - 0.1, y + 1.75, keeper.z + 0.25] };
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

  /* ---------------- the bunch in its paper, on the cart's right half ---------------- */
  const wrap = new THREE.Group();
  wrap.position.set(x + 0.44, y + 0.67, z + 0.3); // (at the counter's front edge, clear of the awning)
  wrap.userData.live = true;
  S.root.add(wrap);
  const sheet = mesh(new THREE.BoxGeometry(0.44, 0.012, 0.36), '#f6efe2'); // (an empty sheet of paper lies ready)
  sheet.position.set(0, 0.008, -0.16);
  sheet.rotation.y = 0.15;
  wrap.add(sheet);
  // (a small bunch of her own lies there from the start: an empty sheet told nobody what it was for. Oscar, 2026-12-22:
  // "bouquet on a cart? where?". It is there to take; a flower brought to her begins a new one in its place. A while after
  // it is taken she has made another)
  const HERS = [
    ['rose', 0],
    ['eigen|1.5.0.100|0.7.18.100|0', 0],
    ['sun', 0]
  ];
  let laid = HERS.slice(),
    hers = true,
    bare = 0,
    lay = null,
    wrapped = 0,
    filled = 0;
  const show = () => {
    if (lay) wrap.remove(lay);
    lay = null;
    sheet.visible = !laid.length;
    if (!laid.length) return;
    const kind = posy(laid),
      D = holdOf(kind),
      h = 0.58;
    lay = flat(paperOf('hand|' + kind, D), (h * D.w) / D.h, h);
    lay.rotation.x = -0.12;
    wrap.add(lay);
    S.tap(lay, bunchTap);
  };
  const count = () => (hers ? 0 : laid.length);
  const layDown = (kind, v) => {
    const all = flowersIn(kind) || [[kind, v || 0]];
    if (count() + all.length > 3) return false;
    if (hers) laid = [];
    hers = false;
    laid.push(...all);
    show();
    wrap.scale.setScalar(0.8);
    glad = 1.6;
    keeper.hopV = 2;
    sfx.rustle();
    S.confetti(wx + 0.47, y + 1.1, wz + 0.3, ['#f4a6c4', '#f2c65c', '#fcf8f1'], 8, undefined, 1.4);
    return true;
  };
  /** the flower in her hand onto the paper */
  const bring = () => {
    const f = bunch.holds();
    if (!f) return false;
    if (count() + (flowersIn(f.kind) || [0]).length > 3) return false;
    S.walkThen(
      wx + 0.45,
      wz + 1.0,
      () => {
        girl.view = 'back';
        const q = bunch.takeOut();
        if (q && !layDown(q.kind, q.v)) bunch.add(girl.x, y, girl.z, q);
      },
      0.8
    );
    return true;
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
  function bunchTap() {
    if (S.playing()) return;
    if (bunch.holds() && bring()) return;
    if (!laid.length) {
      ask();
      return;
    }
    S.walkThen(
      wx + 0.45,
      wz + 1.0,
      () => {
        if (!laid.length) return;
        const kind = posy(laid);
        laid = [];
        hers = false;
        bare = 0;
        show();
        wrapped++;
        bunch.add(wx + 0.47, y + 0.7, wz + 0.2, inPaper(kind));
      },
      0.8
    );
  }
  S.tap(sheet, bunchTap);
  show();

  keeper.onGift = kind => {
    if (kind === 'bloem') {
      const q = S.shared.gave;
      return q ? layDown(q.kind, q.v) : false;
    }
    const k = keeper.fruit || kind;
    keeper.fruit = null;
    if (!KINDS_IN.includes(k)) return false;
    into(k);
    S.confetti(basket.x, y + 0.7, kz + 0.1, ['#f4a6c4', '#f8dde4', '#f2c65c'], 8, S.heartGeo, 1.4);
    return true;
  };
  const ask = () => {
    asked++;
    keeper.hopV = basket.hopV = 1.6;
    sfx.hello ? sfx.hello() : sfx.hop();
    wants.show(2.8, keeper);
  };
  S.tap(g, () => {
    if (S.playing()) return;
    if (stack.holding() && stack.put()) return;
    if (bunch.holds() && bring()) return;
    basket.hopV = 1.4;
  });
  keeper.onTap = ask;
  basket.onTap = () => {
    if (!S.give(keeper)) ask();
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
      b.add(live);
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
  const LIVES = { oma: 'oma', muzikant: 'muzikant', postbode: 'post', 'raam-raam': 'raam' };
  S.shared.bunchTo = (who, flowers) => {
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

  /* ---------------- what she does ---------------- */
  const go = (tx, tz, dt, speed) => {
    const dx = tx - keeper.x,
      dz = tz - keeper.z,
      d = Math.hypot(dx, dz);
    if (d < 0.08) return true;
    if (Math.abs(dx) > 0.12) keeper.face = Math.sign(dx);
    const s = Math.min(d, speed * dt),
      ok = S.move(keeper, (dx / d) * s, (dz / d) * s);
    if (!(keeper.hop > 0) && !(keeper.hopV > 0)) keeper.hopV = 1.3; // (she goes with little hops, as a card does)
    stuck = ok ? Math.max(0, stuck - dt) : stuck + dt;
    return false;
  };
  const behave = dt => {
    t += dt;
    if (mode === 'home') {
      keeper.x += (kx - keeper.x) * Math.min(1, dt * 6);
      keeper.z += (kz - keeper.z) * Math.min(1, dt * 6);
      keeper.face = -1;
      if (t < 1.5 || inside >= FULL) return;
      // (what lies still in the grass near her: she fetches it, unless the girl is about to)
      const b = stack.all.find(
        q =>
          q.state === 'loose' &&
          !q.held &&
          !q.moving() &&
          (q.still = (q.still || 0) + dt) > 2.2 &&
          o.area(q.x, q.z) &&
          Math.hypot(q.x - girl.x, q.z - girl.z) > 1
      );
      for (const q of stack.all) if (q.state !== 'loose' || q.moving()) q.still = 0;
      if (b) {
        after = b;
        mode = 'fetch';
        t = stuck = 0;
        spot.move(o.keeper[0], -80); // (nobody stands in her place while she is away from it)
      }
      return;
    }
    if (mode === 'fetch') {
      if (after.state !== 'loose' || after.held || t > 9 || stuck > 0.7) {
        mode = 'back';
        t = stuck = 0;
        return;
      }
      const side = keeper.x > after.x ? 0.3 : -0.3;
      if (go(after.x + side, after.z - 0.06, dt, 1.5) || Math.hypot(after.x - keeper.x, after.z - keeper.z) < 0.42) {
        const kind = after.kind;
        stack.gone(after);
        fetched++;
        after = null;
        mode = 'back';
        t = stuck = 0;
        into(kind);
      }
      return;
    }
    if (mode === 'back') {
      const blocked = stuck > 0.5 || t > 9;
      if (blocked) {
        // (something in her way: straight home, past it)
        const dx = kx - keeper.x,
          dz = kz - keeper.z,
          d = Math.hypot(dx, dz) || 1,
          s = Math.min(d, 1.6 * dt);
        keeper.x += (dx / d) * s;
        keeper.z += (dz / d) * s;
        if (d < 0.1) t = stuck = 0;
      }
      if (go(kx, kz, blocked ? 0 : dt, 1.5)) {
        mode = inside >= FULL ? 'empty' : 'home';
        t = 0;
        spot.move(...o.keeper);
      }
      return;
    }
    if (mode === 'empty') {
      if (t < 0.9) return;
      if (!emptiedNow) {
        // the basket tipped out over the crate: apples in a row of little arcs
        emptiedNow = true;
        emptied++;
        keeper.face = 1;
        sfx.swish(1);
        IN.forEach((q, i) => {
          if (!q.g.visible) return;
          q.g.visible = false;
          if (q.kind === 'appel' || q.kind === 'peer') stack.crate(stack.spare(q.kind, q.x, q.z, 0.6 + i * 0.02));
        });
        inside = 0;
        glad = 1.4;
        keeper.hopV = 2.6;
        S.coins.reward('oogstmand', basket.x, y + 0.8, kz);
      }
      if (t > 1.8) {
        emptiedNow = false;
        mode = 'cut';
        t = 0;
        keeper.face = -1;
        glad = 3;
        if (!cutPetal())
          S.confetti(keeper.x, y + 1.5, keeper.z + 0.1, ['#e98f8f', '#f2c65c', '#9ed9a0'], 14, S.starGeo, 2);
      }
      return;
    }
    if (mode === 'cut' && t > 1.6) {
      mode = 'home';
      t = 0;
    }
  };
  let emptiedNow = false;

  return {
    stack,
    toHouse,
    fill,
    /** where the end of the run can drop into her basket: the world's measure, or null while she is away or busy */
    basket: () => (mode === 'home' && inside < FULL ? { x: basket.x, z: basket.z, r: 0.42, lift: 0.7 } : null),
    caught(b) {
      stack.gone(b);
      into(b.kind);
    },
    lay: layDown,
    into,
    take: bunchTap,
    state: () => ({
      asked,
      basket: inside,
      emptied,
      fetched,
      mode,
      at: [keeper.x, keeper.z],
      shapes: shapes(),
      laid: count(),
      hers,
      wrapped,
      filled,
      boxes: Object.fromEntries(Object.entries(boxes).map(([k, q]) => [k, q.now ? q.now.length : 0])),
      stack: stack.state()
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      stack.step(dt);
      glad = Math.max(0, glad - dt);
      wants.step(dt);
      if (S.gear.tuin !== seen) load();
      behave(dt);
      place(dt);
      if (!laid.length && (bare += dt) > 40) {
        laid = HERS.slice();
        hers = true;
        show();
        wrap.scale.setScalar(0.5);
      }
      flyPetal(dt);
      wrap.scale.setScalar(wrap.scale.x + (1 - wrap.scale.x) * Math.min(1, dt * 7));
      for (const q of Object.values(boxes))
        for (const e of q.list)
          if (e.t < 1) {
            e.t += dt;
            const u = Math.max(0, Math.min(1, e.t / 0.5));
            e.live.scale.setScalar(Math.max(0.001, u + 0.3 * Math.sin(u * Math.PI)));
          }
    }
  };
}
