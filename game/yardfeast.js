// The long table in the meadow's farmyard, with three cake stands on it. The baker thinks of three cakes. What she bakes at
// the farmhouse door (bakeui.js) comes here by itself: out of the door it hops across the yard onto the next empty stand, and
// the picture looks along. With the third the whole farm comes and eats them (cakefeast.js), and the stands are empty for
// three new ones. In the evening, and while the storm lasts, the baker thinks of the sun: they wait for the day, and then
// he thinks of eating them, and a tap on the table begins it.
import { THREE, paper, slab } from './kit.js';
import { bubbleOver } from './bubble.js';
import { E, P, piece } from './cut.js';
import { drawCake } from './bakeui.js';
import { cakeFeast } from './cakefeast.js';

const N = 3,
  EMPTY = { layers: [], tops: [] },
  WISHES = [
    { layers: [0, 2], icing: 0, tops: [{ kind: 'kers', x: 110, y: 104 }] },
    { layers: [1], icing: 1, tops: [{ kind: 'kaars', x: 110, y: 140 }] },
    { layers: [2, 0], icing: 2, tops: [{ kind: 'kers', x: 110, y: 104 }] }
  ];
const WISH = {
  w: 480,
  h: 200,
  draw: g =>
    WISHES.forEach((c, i) => {
      g.save();
      g.translate(-20 + i * 150, -30);
      drawCake(g, c, false);
      g.restore();
    })
};

// three cakes with bites out of them: let us eat!
const EAT = {
  w: 480,
  h: 200,
  draw: g =>
    WISHES.forEach((c, i) => {
      g.save();
      g.translate(-20 + i * 150, -30);
      drawCake(g, { ...c, bites: 2 }, false);
      g.restore();
    })
};
// a cake with the sun coming up behind it: tomorrow
const SUN = {
  w: 300,
  h: 270,
  draw: g => {
    const ray = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2,
        q = i % 2 ? 98 : 134;
      ray.push([150 + Math.cos(a) * q, 136 + Math.sin(a) * q]);
    }
    piece(g, '#ee9a35', P(ray), 0.6);
    piece(g, '#fbd968', E(150, 136, 90, 90), 0.6);
    g.save();
    g.translate(40, 38);
    drawCake(g, WISHES[0], false);
    g.restore();
  }
};
// how far apart the stands are, and the length of the table
const GAP = 1.12,
  LONG = 3.7;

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
  for (const lx of [-LONG / 2 + 0.2, LONG / 2 - 0.2])
    for (const lz of [-0.28, 0.28]) box(tx + lx, tz + lz, 0.12, 0.12, top - 0.1, 0.55, wood);
  box(tx, tz, LONG, 0.86, top - 0.02, 0.1, wood);
  box(tx, tz, LONG - 0.3, 0.9, top, 0.02, red);
  box(tx, tz, LONG - 0.4, 0.78, top + 0.006, 0.012, cloth);
  for (const dx of [-1.4, -0.7, 0, 0.7, 1.4]) S.solid({ x: tx + dx, z: tz, r: 0.48 });
  // the three stands, and what stands on them: S.gear.cakes, kept with the game
  const stands = [-GAP, 0, GAP].map((dx, i) => {
    const p = { cake: null, at: [wx + dx, top + 0.01, wz + 0.1] };
    const f = (p.f = S.figure('tafeltaart' + (i + 1), {
      w: 220,
      h: 250,
      frames: 1,
      size: 1.0,
      thing: true,
      draw: g => drawCake(g, p.cake && !p.cake.gone ? p.cake : EMPTY, false)
    }));
    // (how far the card reaches under the table top, so that the plate's little foot stands on the cloth)
    p.low = 0.19;
    [f.x, , f.z] = p.at;
    f.y = f.floatY = p.at[1] - p.low;
    f.act = () => {
      f.setFrame(0);
      f.tilt = 0;
    };
    f.onTap = () => tapTable(f);
    return p;
  });
  let shown = null;
  const has = () => stands.filter(p => p.cake).length;
  // (another game, or a new day: what is kept is what stands there)
  const look = () => {
    if (shown === S.gear.cakes) return;
    shown = S.gear.cakes;
    stands.forEach((p, i) => {
      const c = shown?.[i];
      p.cake = c ? { ...c, bites: 0 } : null;
      p.f.redress();
    });
  };
  // a cake on its way: out of the farmhouse's door, over the yard in four hops, onto its stand
  const HOPS = 4,
    WAY = 2.4;
  let trip = null; // { p, from, t }
  o.bake.serve({
    put(cake, from) {
      const p = stands.find(q => !q.cake);
      if (!p || trip) return false;
      p.cake = { ...cake, bites: 0 };
      p.f.redress();
      const { layers, icing, tops, seed } = cake;
      shown = S.gear.cakes = [...(S.gear.cakes || []), { layers, icing, tops, seed }];
      S.save();
      hush();
      trip = { p, from, t: 0, hop: -1 };
      p.f.g.visible = false;
      // (she stood at the door already: what is left of the way there, as the sheet shuts)
      still = [girl.x, girl.z];
      S.cut('the baking sheet shuts');
      S.play({ cinema: true, name: 'taartreis', step() {} });
      return true;
    }
  });
  // door and table in one picture. The camera goes there while she walks to the door to bake (the world stands still behind
  // the sheet), so nothing moves when the sheet shuts and the cake hops; and it stays until she walks off. It used to go to
  // the table and back for every cake
  let still = null;
  const hold = () => {
    if (o.bake.baking()) still = [girl.x, girl.z];
    if (still && !trip && Math.hypot(girl.x - still[0], girl.z - still[1]) > 0.5) still = null;
    if (still) S.lens(ALONG);
  };
  const ALONG = {
    ax: wx - 1.6,
    az: wz - 1.3,
    fx: 0,
    fz: 0,
    fy: 1,
    lag: 1,
    span: 9.2,
    tall: 7,
    rise: 0.36,
    riseTall: 0.46,
    ly: 0.5,
    yaw: 0,
    dof: 0.5,
    range: 4,
    min: 3
  };
  const land = p => {
    const [x, y, z] = p.at;
    [p.f.x, , p.f.z] = p.at;
    p.f.y = p.f.floatY = y - p.low;
    p.f.tilt = 0;
    sfx.thud?.(0.4);
    bk.hopV = 2.4;
    sfx.hello();
    S.confetti(x, y + 0.8, z, ['#f4a6c4', '#e98f8f', '#f8c6d8'], 8, S.heartGeo, 1.6);
  };
  const travel = dt => {
    const { p, from } = trip,
      was = trip.t;
    trip.t += dt;
    const k = Math.min(1, Math.max(0, (trip.t - 0.8) / WAY)),
      [x, y, z] = p.at,
      n = Math.min(HOPS - 1, Math.floor(k * HOPS)),
      q = k * HOPS - n,
      // (in a bow past the baker, not behind his back)
      side = 4 * k * (1 - k),
      gx = from[0] + (x - from[0]) * k + side * 0.7,
      gz = from[2] + (z - from[2]) * k - side * 0.7;
    p.f.g.visible = trip.t > 0.7;
    if (k < 1) {
      if (k > 0 && n !== trip.hop) {
        trip.hop = n;
        sfx.hop();
      }
      // (the last hop goes up onto the table)
      const g0 = (S.heightAt(gx, gz) ?? from[1]) - p.low,
        base = n === HOPS - 1 ? g0 + (y - p.low - g0) * q : g0;
      p.f.x = gx;
      p.f.z = gz;
      p.f.y = p.f.floatY = base + Math.sin(q * Math.PI) * 0.75;
    } else if (was - 0.8 < WAY) land(p);
    if (trip.t < 0.8 + WAY + 1.1) return;
    trip = null;
    S.stopPlay();
    if (has() < N) return;
    if (o.may()) begin();
    else later.show(5, bk, bk.H * 0.7, -1);
  };
  const feast = cakeFeast(S, {
    ...o,
    at: [wx, wz],
    top,
    spots: stands.map(p => p.at),
    baker: o.baker.f,
    cakes: () => stands.map(p => p.cake),
    cut(i, n) {
      const p = stands[i],
        cut = (p.cake.cut || 0) + 1 / n;
      // (the middle of the film still asks for the colours of one that is gone)
      p.cake = { ...p.cake, cut, gone: cut > 0.99 };
      p.f.redress();
    },
    clear() {
      delete S.gear.cakes;
      S.gear.picnic = true;
      S.save();
    }
  });

  const wish = bubbleOver(S, 'bakker-denkt', WISH, 0, 1.25),
    bk = o.baker.f;
  const later = bubbleOver(S, 'bakker-morgen', SUN, 0, 1.25),
    eat = bubbleOver(S, 'bakker-eten', EAT, 0, 1.25),
    hush = () => [wish, later, eat].forEach(b => b.hide());
  let near = false,
    wasFull = false;
  const ponder = () => wish.show(5, bk, bk.H * 0.7, -1);
  // (his own jokes, folk.js: the cloud goes, his buns fly there)
  const his = bk.onTap;
  bk.onTap = (...a) => {
    hush();
    return his(...a);
  };
  const begin = () => {
    hush();
    feast.start();
  };
  // a tap on the table, or on what stands there: he thinks of three cakes; three by night, of the sun
  const tapTable = f => {
    if (S.playing()) return;
    // (three that waited for the morning: a tap, and the feast begins)
    if (has() === N && o.may()) return begin();
    if (f) {
      f.hopV = 1.0;
      sfx.click();
    }
    bk.hopV = 2;
    if (has() < N) ponder();
    else later.show(5, bk, bk.H * 0.7, -1);
  };
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(LONG + 0.1, 0.5, 1.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(tx, top - 0.15, tz);
  o.root.add(hit);
  S.tap(hit, () => tapTable(), 'tafel');
  return {
    has: feast.has,
    state: () => ({
      cakes: has(),
      thinks: wish.on(),
      later: later.on(),
      eats: eat.on(),
      trip: !!trip,
      done: !!S.gear.picnic,
      ...feast.state()
    }),
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      for (const b of [wish, later, eat]) b.step(dt);
      look();
      feast.step(dt);
      if (trip) travel(dt);
      hold();
      const idle = !S.playing();
      const db = Math.hypot(girl.x - bk.x, girl.z - bk.z);
      // the first time he thinks of what is to stand there; and of eating, when three have waited for the day
      const full = has() === N && o.may();
      if (full && !wasFull) near = false;
      wasFull = full;
      if (idle && db < 3.2 && (full || (!S.gear.picnic && !has()))) {
        if (!near) {
          hush();
          full ? eat.show(5, bk, bk.H * 0.7, -1) : ponder();
        }
        near = true;
      } else if (db > 5) near = false;
    }
  };
}
