// The long table in the meadow's farmyard, with three cake stands on it. The baker thinks of three cakes. What she bakes at
// the farmhouse door (bakeui.js) stays there, to be eaten bite by bite; a tap on the table, and she fetches one and sets it on
// a stand. With the third the whole farm comes and eats them (cakefeast.js), and the stands are empty for three new ones.
// In the evening, and while the storm lasts, the third cake waits for the morning, until she taps them.
import { THREE, paper, slab } from './kit.js';
import { bubbleOver } from './bubble.js';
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
  for (const lx of [-1.05, 1.05])
    for (const lz of [-0.28, 0.28]) box(tx + lx, tz + lz, 0.12, 0.12, top - 0.1, 0.55, wood);
  box(tx, tz, 2.5, 0.86, top - 0.02, 0.1, wood);
  box(tx, tz, 2.2, 0.9, top, 0.02, red);
  box(tx, tz, 2.1, 0.78, top + 0.006, 0.012, cloth);
  for (const dx of [-0.8, 0, 0.8]) S.solid({ x: tx + dx, z: tz, r: 0.48 });
  // the three stands, and what stands on them: S.gear.cakes, kept with the game
  const stands = [-0.72, 0, 0.72].map((dx, i) => {
    const p = { cake: null, at: [wx + dx, top + 0.01, wz + 0.1], from: null, k: 1 };
    const f = (p.f = S.figure('tafeltaart' + (i + 1), {
      w: 220,
      h: 250,
      frames: 1,
      size: 1.0,
      thing: true,
      draw: g => drawCake(g, p.cake && !p.cake.gone ? p.cake : EMPTY, false)
    }));
    // (the card's foot is some way under the stand's)
    p.low = 0.13;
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
  o.bake.serve({
    spot: () => stands.find(p => !p.cake)?.at || null,
    put(cake, from) {
      const p = stands.find(q => !q.cake);
      if (!p) return;
      p.cake = { ...cake, bites: 0 };
      p.f.redress();
      p.from = from;
      p.k = 0;
      const { layers, icing, tops, seed } = cake;
      shown = S.gear.cakes = [...(S.gear.cakes || []), { layers, icing, tops, seed }];
      S.save();
      wish.hide();
      since = 0;
      // (the table's card is in her hands for a frame, not on its way there)
      p.f.g.visible = false;
      fresh = true;
    }
  });
  const feast = cakeFeast(S, {
    ...o,
    at: [wx, wz],
    top,
    spots: stands.map(p => p.at),
    baker: o.baker.f,
    cakes: () => stands.map(p => p.cake),
    bite(i) {
      const p = stands[i];
      p.cake.bites++;
      // (the fifth bite takes the last of it; the middle of the film still asks for its colours)
      if (p.cake.bites >= 5) p.cake = { ...p.cake, gone: true };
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
  let near = false,
    since = 0,
    fresh = false; // she has just set one down
  const ponder = () => wish.show(5, bk, bk.H * 0.7, -1);
  // (his own jokes, folk.js: the cloud goes, his buns fly there)
  const his = bk.onTap;
  bk.onTap = (...a) => {
    wish.hide();
    return his(...a);
  };
  const begin = () => {
    since = 0;
    fresh = false;
    wish.hide();
    feast.start();
  };
  // a tap on the table, or on what stands there: the next cake comes to it. With none baked he thinks of them
  const tapTable = f => {
    if (S.playing() || o.bake.bring()) return;
    // (three that waited for the morning: a tap, and the feast begins)
    if (has() === N && o.may()) return begin();
    if (f) {
      f.hopV = 1.0;
      sfx.click();
    }
    if (has() < N) {
      bk.hopV = 2;
      ponder();
    }
  };
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(tx, top - 0.15, tz);
  o.root.add(hit);
  S.tap(hit, () => tapTable(), 'tafel');
  return {
    has: feast.has,
    state: () => ({ cakes: has(), thinks: wish.on(), done: !!S.gear.picnic, ...feast.state() }),
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      wish.step(dt);
      look();
      feast.step(dt);
      for (const p of stands) {
        if (p.k >= 1) continue;
        p.f.g.visible = true;
        // out of her hands onto its stand
        p.k = Math.min(1, p.k + dt / 0.4);
        const [x, y, z] = p.at,
          [ax, ay, az] = p.from;
        p.f.x = ax + (x - ax) * p.k;
        p.f.z = az + (z - az) * p.k;
        p.f.y = p.f.floatY = ay + (y - p.low - ay) * p.k + Math.sin(p.k * Math.PI) * 0.25;
        if (p.k === 1) {
          sfx.thud?.(0.4);
          bk.hopV = 2.4;
          sfx.hello();
          S.confetti(x, y + 0.8, z, ['#f4a6c4', '#e98f8f', '#f8c6d8'], 8, S.heartGeo, 1.6);
        }
      }
      const d = Math.hypot(girl.x - wx, girl.z - wz),
        idle = !S.playing() && !o.bake.held();
      // she has set down the third: a breath, and it begins. In the evening and in the storm it waits until she taps it
      if (d > 5 || !o.may()) fresh = false;
      since = fresh && has() === N && idle && o.may() && stands.every(p => p.k >= 1) ? since + dt : 0;
      if (since > 1.2) begin();
      const db = Math.hypot(girl.x - bk.x, girl.z - bk.z);
      if (!S.gear.picnic && !has() && idle && db < 3.2) {
        if (!near) ponder();
        near = true;
      } else if (db > 5) near = false;
    }
  };
}
