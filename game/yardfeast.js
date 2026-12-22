// The long table in the meadow's farmyard (docs/islands/wei-farm-picnic-plan.md, step one; Oscar, 2026-12-22: "everything
// is nice, but it feels a bit ... disconnected"; "Yes, build step one"). The baker stands at the empty table and thinks of a
// cake. She bakes one at the farmhouse door, carries it over and sets it down: the first time of a story round the whole
// farm comes to eat, to the flute (a short film; the picture dips so that the guests start close by and walk the last bit
// in, and dips again so that they are home). After that the table is for every next cake.
import { THREE, paper, slab } from './kit.js';
import { bubbleOver } from './bubble.js';
import { drawCake } from './bakeui.js';
import { drawPail, drawBasket } from './picnicfood.js';
import { come, home } from './sister.js';

const WISH = {
  w: 220,
  h: 250,
  draw: g =>
    drawCake(
      g,
      {
        layers: [0, 2],
        icing: 0,
        tops: [
          ['aardbei', 88, 108],
          ['kaars', 110, 100],
          ['aardbei', 132, 108]
        ]
      },
      true
    )
};
// what he still needs, in his thought: the pail of milk, the basket of strawberries, or both
const NEED = [
  ['melk', 'aardbei'],
  ['melk'],
  ['aardbei']
].map(list => ({
  w: 220,
  h: 250,
  draw: g => {
    const one = list.length === 1;
    for (const [i, what] of list.entries()) {
      const x = one ? 110 : 62 + i * 96;
      if (what === 'melk') drawPail(g, 6, x, 62, 1.15);
      else drawBasket(g, 6, x, 66, 1.0);
    }
  }
}));
// who sits where (from the table's middle) and from how far out each walks in. Behind the table and at its ends: nothing
// stands south of the cake, where the camera is
const SEATS = {
  girl: [-0.9, 0.85, -2.2, 1.4],
  sister: [0.9, 0.85, 2.4, 1.4],
  boys: [
    [-0.8, -1.0, -2.6, -1.0],
    [0.9, -1.0, 2.6, -1.0]
  ],
  sheep: [
    [-2.8, 0.5, -2.6, 0.3],
    [-3.9, -0.7, -2.0, -0.2],
    [-2.4, 1.2, -2.4, 0.8]
  ],
  // (the cows behind the flute player: the paddock's fence is close on that side)
  // (the cows' places are clear of the tree at the table's east end)
  // (the cows' places are clear of the tree, the cart and the cowshed)
  others: [
    [2.4, -0.9, 1.2, -1.0],
    [2.8, 0.2, 1.0, -0.5],
    [2.1, 1.2, 1.0, 0.8],
    [1.4, 1.9, 0.8, 1.0]
  ]
};

export function yardFeast(S, o) {
  const { girl, sfx } = S,
    [tx, tz] = o.at,
    [wx, wz] = S.at(o.at),
    top = o.y + 0.6,
    wood = paper('#b98d5e'),
    cloth = paper('#f6efe2'),
    red = paper('#e98f8f');
  // the table: legs, a plank top and a cloth with a red hem, all folded card
  const box = (cx, cz, w, d, y1, h, m) =>
    o.root.add(
      slab(
        [
          [cx - w / 2, cz - d / 2],
          [cx + w / 2, cz - d / 2],
          [cx + w / 2, cz + d / 2],
          [cx - w / 2, cz + d / 2]
        ],
        y1,
        h,
        m,
        m
      )
    );
  for (const lx of [-1.05, 1.05]) for (const lz of [-0.28, 0.28]) box(tx + lx, tz + lz, 0.12, 0.12, top - 0.1, 0.55, wood);
  box(tx, tz, 2.5, 0.86, top - 0.02, 0.1, wood);
  box(tx, tz, 2.2, 0.9, top, 0.02, red);
  box(tx, tz, 2.1, 0.78, top + 0.006, 0.012, cloth);
  for (const dx of [-0.8, 0, 0.8]) S.solid({ x: tx + dx, z: tz, r: 0.48 });
  const fed = () => S.gear.melk && S.gear.aardbei;
  o.bake.serve([wx, top + 0.01, wz + 0.1], () => !S.gear.picnic && fed() && start());

  const wish = bubbleOver(S, 'bakker-denkt', WISH, 0, 1.25),
    bk = o.baker.f,
    bun = bk.onTap;
  let near = false,
    film = null,
    t = 0,
    phase = null,
    cast = [];
  const needs = NEED.map((spec, i) => bubbleOver(S, 'bakker-wil' + i, spec, 0, 1.25)),
    bubbles = [wish, ...needs],
    ponder = () => {
      const m = !!S.gear.melk,
        a = !!S.gear.aardbei,
        b = m && a ? wish : needs[!m && !a ? 0 : !m ? 1 : 2];
      for (const q of bubbles) if (q !== b) q.hide();
      b.show(5, bk, bk.H * 0.7, -1);
    },
    hush = () => bubbles.forEach(q => q.hide()),
    // she brings an ingredient to his table: the same as to him
    bringing = () => (o.food || []).map(q => q.pail || q.basket).find(q => q.held());
  bk.onTap = () => {
    if (S.playing()) return;
    // (with the cake in her hands, a tap on him is a tap on his table)
    if (o.bake.held()) return o.bake.setDown();
    if (bringing()?.full()) return;
    if (S.gear.picnic) return bun();
    bk.hopV = 2;
    sfx.hop();
    ponder();
  };
  // a tap on the table with the cake in her hands
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(tx, top - 0.15, tz);
  o.root.add(hit);
  S.tap(
    hit,
    () => {
      if (S.playing()) return;
      if (o.bake.held()) return o.bake.setDown();
      const q = bringing();
      if (q) S.walkThen(wx - 0.6, wz + 0.8, () => q.hand() || ponder(), 0.4);
    },
    'tafel'
  );
  /** one step of `f` to (x, z): true once there */
  const toward = (f, x, z, v, dt) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz);
    if (d < 0.08) {
      f.walking = false;
      return true;
    }
    const s = Math.min(d, v * dt);
    if (!S.move(f, (dx / d) * s, (dz / d) * s)) {
      f.x += (dx / d) * s;
      f.z += (dz / d) * s;
    }
    f.walking = true;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    return false;
  };
  const put = (f, x, z) => {
    f.x = x;
    f.z = z;
    f.y = S.heightAt(x, z) ?? f.y;
    f.walking = false;
  };
  const join = (f, seat, speed, toy) => {
    const [sx, sz, ox, oz] = seat,
      c = { f, toy, x: wx + sx, z: wz + sz, speed, from: [wx + sx + ox, wz + sz + oz], was: [f.x, f.z, f.face] };
    // (their own step sleeps while they are at the table)
    if (toy && toy.step) {
      c.step = toy.step;
      toy.step = () => {};
    }
    put(f, ...c.from);
    cast.push(c);
    return c;
  };
  const gather = () => {
    cast = [];
    o.boys.forEach((q, i) => join(q.f, SEATS.boys[i], 1.5, q));
    o.sheep.forEach((q, i) => join(q.f, SEATS.sheep[i], 1.2, q));
    o.others.forEach((q, i) => join(q.f, SEATS.others[i], 1.2, q));
    put(girl, wx + SEATS.girl[0], wz + SEATS.girl[1]);
    girl.view = 'side';
    girl.face = 1;
    const [sx, sz, ox, oz] = SEATS.sister,
      z = come(S, 'picknick', [wx + sx + ox, wz + sz + oz]);
    if (z) {
      put(z, wx + sx + ox, wz + sz + oz);
      cast.push({ f: z, x: wx + sx, z: wz + sz, speed: 1.6 });
    }
    o.flute.gig(true);
  };
  const scatter = () => {
    for (const c of cast) {
      if (!c.was) continue;
      put(c.f, c.was[0], c.was[1]);
      c.f.face = c.was[2];
      if (c.step) c.toy.step = c.step;
    }
    // (her sister stays by the table and runs home from there)
    if (S.zus()?.out) home(S, 'picknick', -1);
    o.flute.gig(false);
    cast = [];
  };
  const start = () => {
    S.gear.picnic = true;
    S.save();
    hush();
    t = 0;
    phase = 'dark';
    film = { cinema: true, name: 'picknick', rate: 1, step() {} };
    film.look = [wx, wz];
    film.shot = {
      ax: wx,
      az: wz + 0.1,
      fx: 0,
      fz: 0,
      fy: 1,
      lag: 1,
      span: 9,
      tall: 7,
      rise: 0.34,
      riseTall: 0.44,
      ly: 0.6,
      yaw: 0,
      dof: 0.8,
      range: 2.4,
      min: 3
    };
    S.play(film);
    S.dip(() => {
      gather();
      phase = 'walk';
      t = 0;
    });
  };
  let beat = 0;
  const cheer = () => {
    for (const c of cast) {
      c.f.hopV = 2.2 + Math.random();
      c.f.face = c.f.x < wx ? 1 : -1;
    }
    girl.hopV = 2.4;
    S.confetti(wx, top + 1.1, wz, ['#f4a6c4', '#f8c6d8', '#f2c65c'], 14, S.heartGeo, 2);
  };

  return {
    state: () => ({ phase, held: o.bake.held(), thinks: bubbles.some(q => q.on()), done: !!S.gear.picnic }),
    /** an ingredient arrived: the cake may be waiting on the table already */
    ready() {
      if (!S.gear.picnic && fed() && o.bake.state().where === 'table') start();
      else if (!S.gear.picnic) ponder();
    },
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      bubbles.forEach(q => q.step(dt));
      const d = Math.hypot(girl.x - bk.x, girl.z - bk.z);
      if (!S.gear.picnic && !S.playing() && !o.bake.held() && d < 3.2) {
        if (!near) ponder();
        near = true;
      } else if (d > 5) near = false;
      if (!film || phase === 'dark') return;
      t += dt;
      let there = true;
      for (const c of cast) {
        if (!toward(c.f, c.x, c.z, c.speed, dt)) there = false;
        else c.f.face = c.x < wx ? 1 : -1;
      }
      if (phase === 'walk' && (there || t > 6)) {
        phase = 'eat';
        t = 0;
        beat = 0;
      }
      if (phase === 'eat') {
        if (t > beat * 1.6 && beat < 4) {
          if (beat % 2) {
            sfx.munch();
            S.confetti(wx, top + 0.6, wz + 0.15, ['#fbf3e6', '#f4a6c4'], 8, undefined, 1.4);
          } else cheer();
          beat++;
        }
        if (t > 7) {
          phase = 'dark';
          S.dip(() => {
            scatter();
            film = null;
            phase = null;
            S.stopPlay();
          });
        }
      }
    }
  };
}
