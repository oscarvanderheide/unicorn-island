// The same pinecone can end up in her hand, a squirrel's cache, or a new tree.
// Store only places and growth in the save. The fixed pool of cards belongs to
// this set and can be replanted without accumulating tap targets.
import { THREE } from './kit.js';
import { standCard } from './cardfield.js';
import { ANIMALS } from './animals.js';
import { pineTree } from './flowercards.js';

const seed = o => o && (o.kind === 'denappel' || o.kind === 'appel');
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const point = ([x, z]) => ({ x, z });
const clamp = x => Math.min(1, Math.max(0, x));
const limit = 18;
// (how tall the card grows: the forest's pine is a tall drawing, 380 by 220)
const TALL = 2.2;
const soil = ['#ac724b', '#734935', '#e0ac68'];

export function forestLife(S, route, grass) {
  const { girl, food, sfx } = S,
    [ox, oz] = S.at([0, 0]);
  const trail = route.map(p => point(S.at(p)));
  const f = S.figure('eekhoorn2', ANIMALS.eekhoorn);
  Object.assign(f, trail[1]);
  const grove = () => S.gear.grove || [];
  const near = p => dist(girl, p) < 7;
  const valid = p =>
    grass(p.x - ox, p.z - oz) &&
    S.land(p.x, p.z) &&
    S.free(p.x, p.z, S.heightAt(p.x, p.z)) &&
    !grove().some(q => dist(p, q) < 0.85);
  function plant(p, kind, wild) {
    const list = (S.gear.grove ||= []);
    list.push({ x: p.x, z: p.z, kind, growth: 0, wild });
    S.confetti(p.x, S.heightAt(p.x, p.z) + 0.1, p.z, soil, 9, undefined, 1.3);
    if (near(p)) sfx.rustle();
    S.save();
  }
  // With food in hand, tap a patch of grass. Gifts to animals still have
  // priority, and walking with the stick lets her lead the squirrel.
  S.groundTap((x, z) => {
    const item = food.held(),
      p = { x, z };
    if (S.where() !== 'bos' || !seed(item) || !valid(p) || grove().length >= limit) return false;
    S.walkBeside(x, z, () => {
      if (food.held() !== item || dist(girl, p) > 1.5 || !valid(p) || grove().length >= limit) return;
      if (food.take(item)) plant(p, item.kind, false);
    });
    return true;
  });

  // One shared mesh per silhouette, cloned into slots. Only visible cards
  // receive taps. The feet stay fixed while the crown grows.
  const shapes = new Map();
  // (a pinecone and an apple both grow into the forest's own pine, which has no other tree: the same cut, greens and zigzag tiers as set-bos.js, at its own height;
  // Oscar: the tree that grew from a seed "does not fit at all with the rest of the forest")
  const GREENS = ['#5f8665', '#6f9670', '#547a5c', '#7fa676'];
  function shape(v, c) {
    const key = v * 4 + c;
    if (!shapes.has(key)) shapes.set(key, standCard(pineTree(GREENS[c], v), 1));
    return shapes.get(key);
  }
  const slots = Array.from({ length: limit }, (_, i) => {
    const base = shape(0, 0);
    const m = new THREE.Mesh(base.geometry, base.material);
    m.raycast = () => {};
    m.visible = false;
    m.userData.live = m.userData.tapWhenVisible = m.userData.mobileTarget = true;
    m.castShadow = true;
    S.root.add(m);
    let plantAt = null;
    S.tap(m, () => {
      const p = grove()[i];
      if (!p || p !== plantAt || S.playing()) return;
      S.walkBeside(p.x, p.z, () => {
        const j = grove().indexOf(p);
        if (j < 0 || dist(girl, p) > 1.6) return;
        grove().splice(j, 1);
        const y = S.heightAt(p.x, p.z);
        S.dropFrom(p.kind, p.x - ox, p.z - oz, y + (0.6 + p.growth * 0.65) * TALL);
        if (p.growth === 1 && !p.wild) S.dropFrom(p.kind, p.x - ox, p.z - oz, y + 1.55 * TALL);
        S.save();
      });
    });
    return (p, eve, time) => {
      m.visible = !!p;
      if (!p) {
        plantAt = null;
        return;
      }
      if (plantAt !== p) {
        plantAt = p;
        const v = Math.floor(Math.abs(p.x * 17 + p.z * 31)) % 3,
          c = Math.floor(Math.abs(p.x * 5 + p.z * 11)) % 4;
        const src = shape(v, c);
        m.geometry = src.geometry;
        m.material = src.material;
        m.customDepthMaterial = src.customDepthMaterial;
        m.raycast = src.raycast;
        m.userData.turn = src.userData.turn;
        m.position.set(p.x - ox, S.heightAt(p.x, p.z) + 0.025, p.z - oz);
      }
      const h = (0.16 + p.growth * (0.66 + 0.18 * Math.sin(p.x * 3))) * TALL;
      m.scale.setScalar(h);
      m.userData.turn(S, m);
      m.rotation.z = 0.035 * Math.sin(time * 2.6 + p.x) + 0.22 * Math.sin(time * 13) * clamp(1.1 - dist(girl, p));
      if (eve > 0.1) light(p, h, i, time, eve, m.position.y);
    };
  });

  // At dusk fireflies move between neighbouring trees in planting order.
  const sparks = new THREE.InstancedMesh(
    new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({ color: '#fff49b' }),
    limit * 3
  );
  sparks.visible = false;
  sparks.userData.live = true;
  sparks.frustumCulled = false;
  S.root.add(sparks);
  const bulb = new THREE.Object3D();
  function light(p, h, i, time, eve, y) {
    const q = grove()[i + 1] || grove()[0],
      join = dist(p, q) < 4;
    for (let j = 0; j < 3; j++) {
      const a = time * 1.6 + i * 7 + j * 2.09,
        u = join ? 0.5 + 0.5 * Math.sin(a * 0.48) : 0;
      bulb.position.set(
        p.x - ox + (q.x - p.x) * u + 0.36 * Math.sin(a),
        y + h + 0.22 * Math.cos(a * 1.6) + u * (1 - u),
        p.z - oz + (q.z - p.z) * u + 0.32 * Math.cos(a)
      );
      bulb.scale.setScalar(eve * p.growth * (0.032 + 0.023 * Math.sin(a * 2)));
      bulb.updateMatrix();
      sparks.setMatrixAt(sparks.count++, bulb.matrix);
    }
  }

  // One traveller, in place of the second squirrel that used to wait at
  // the cabin. It can leave the route to look for seeds or follow her.
  let index = 0,
    direction = 1,
    target = null,
    path = [],
    rethink = 0,
    pause = 0,
    scan = 0,
    stuck = 0;
  let mode = 'roam',
    carrying = null,
    called = 0,
    first = true;
  function aim(next, p) {
    mode = next;
    target = p;
    path = [];
    rethink = 0;
    stuck = 0;
  }
  function resume() {
    index = trail.reduce((best, p, i) => (dist(f, p) < dist(f, trail[best]) ? i : best), 0);
    aim('roam', trail[index]);
  }
  aim('roam', trail[0]);
  f.relocate = () => {
    resume();
    pause = 1.6;
    called = 0;
    if (leap >= 0) f.lift = 0;
    leap = -1;
  };
  // a tap: one long leap towards her, and it comes along with her for a while
  let leap = -1;
  f.onTap = () => {
    if (leap >= 0 || mode === 'bury' || S.playing()) return;
    leap = 0;
    f.face = girl.x < f.x ? -1 : 1;
    sfx.peep();
    called = 8;
  };
  f.onGift = kind => {
    if (!seed({ kind })) return false;
    carrying = kind;
    called = 0;
    pause = 0.6;
    aim('bury', f);
    return true;
  };
  f.act = tick => {
    f.setFrame(leap >= 0 ? (leap < 0.14 ? 4 : 10) : f.walking ? 1 + (Math.floor(tick / 2) % 2) : carrying ? 3 : 0);
    if (mode === 'bury') f.tilt = 0.3 * Math.sin(tick * 1.45);
  };
  function choose() {
    if (mode === 'bury') return;
    if ((seed(food.held()) && dist(girl, f) < 8) || called > 0) {
      if (mode !== 'follow') aim('follow', girl);
      return;
    }
    if (mode === 'follow') {
      if (carrying && valid(f) && grove().length < limit) {
        aim('bury', f);
        pause = 1.1;
        return;
      }
      resume();
    }
    if (mode === 'fetch' && (target.gone || target.mode !== 'lie')) resume();
    if (!carrying && mode === 'roam' && grove().length < limit && grove().filter(p => p.wild).length < 3) {
      const o = food
        .lying()
        .filter(o => seed(o) && o.age > 3 && dist(f, o) < 6 && S.land(o.x, o.z))
        .sort((a, b) => dist(f, a) - dist(f, b))[0];
      if (o) aim('fetch', o);
    }
  }
  function arrive() {
    if (mode === 'follow') {
      f.face = girl.x < f.x ? -1 : 1;
      return;
    }
    if (mode === 'fetch') {
      if (target.mode === 'lie' && food.take(target)) {
        carrying = target.kind;
        if (near(f)) sfx.nibble();
      }
      resume();
      pause = 0.6;
      return;
    }
    if (carrying && valid(f) && grove().length < limit && grove().filter(p => p.wild).length < 3) {
      aim('bury', f);
      pause = 1.1;
      return;
    }
    if (index === 0) direction = 1;
    if (index === trail.length - 1) direction = -1;
    index += direction;
    aim('roam', trail[index]);
    pause = 0.6 + Math.random() * 1.7;
  }
  function move(dt) {
    f.walking = false;
    if (mode === 'bury') {
      if (grove().length < limit && valid(f)) {
        plant(f, carrying, true);
        carrying = null;
      }
      resume();
      pause = 0.7;
      return;
    }
    if (dist(f, target) < (mode === 'follow' ? 1.05 : mode === 'fetch' ? 0.45 : 0.29)) {
      arrive();
      return;
    }
    rethink -= dt;
    if (rethink <= 0) {
      path = S.wayFor(f, target.x, target.z);
      rethink = mode === 'follow' ? 0.55 : 1.75;
    }
    if (path.length && Math.hypot(path[0][0] - f.x, path[0][1] - f.z) < 0.024) path.shift();
    const [x, z] = path[0] || [target.x, target.z],
      dx = x - f.x,
      dz = z - f.z;
    const k = Math.min(1, (dt * (mode === 'roam' ? 2.15 : 3.9)) / (Math.hypot(dx, dz) || 1));
    const x0 = f.x,
      z0 = f.z;
    S.move(f, k * dx, k * dz);
    f.walking = Math.hypot(f.x - x0, f.z - z0) > 0.01 * dt;
    if (Math.abs(dx) > 0.04) f.face = Math.sign(dx);
    stuck = f.walking ? 0 : stuck + dt;
    if (stuck > 1.2) {
      if (mode === 'roam') {
        direction = index === 0 ? 1 : index === trail.length - 1 ? -1 : -direction;
        index += direction;
        aim('roam', trail[index]);
      } else resume();
      pause = 0.8;
    }
  }
  return {
    f,
    state: () => ({ mode, carrying, at: [f.x, f.z], grove: grove().map(p => ({ ...p })) }),
    // (for the tests: a tree stands there at once, grown to `growth`)
    plantHere(x, z, kind = 'denappel', growth = 1) {
      (S.gear.grove ||= []).push({ x, z, kind, growth, wild: true });
    },
    step({ dt, time, eve }) {
      if (S.where() !== 'bos') return;
      if (first) {
        // (one planted before a door, in a save from before that was forbidden, goes)
        const list = S.gear.grove;
        if (list) for (let i = list.length; i--;) if (!grass(list[i].x - ox, list[i].z - oz)) list.splice(i, 1);
        if (!grove().length && !carrying) carrying = 'denappel';
        first = false;
      }
      sparks.count = 0;
      let ripened = false;
      const rate = (1 + 4 * S.rain()) / 14;
      for (let i = 0; i < slots.length; i++) {
        const p = grove()[i];
        if (p && p.growth < 1) {
          p.growth = clamp(p.growth + rate * dt);
          if (p.growth === 1) ripened = true;
        }
        slots[i](p, eve, time);
      }
      sparks.visible = sparks.count > 0;
      if (sparks.visible) sparks.instanceMatrix.needsUpdate = true;
      if (ripened) S.save();
      if (f.perched || S.playing()) {
        f.walking = false;
        if (leap >= 0) f.lift = 0;
        leap = -1;
        return;
      }
      if (leap >= 0) {
        leap += dt;
        const k = clamp((leap - 0.14) / 0.6),
          near = dist(girl, f) < 0.9;
        f.walking = false;
        f.lift = Math.sin(k * Math.PI) * 0.5;
        if (k > 0 && !near) {
          const d = dist(girl, f),
            v = (dt * 2.2) / d;
          S.move(f, (girl.x - f.x) * v, (girl.z - f.z) * v);
        }
        if (k < 1) return;
        f.lift = 0;
        leap = -1;
        sfx.hop();
      }
      called -= dt;
      scan -= dt;
      pause -= dt;
      if (scan <= 0) {
        choose();
        scan = 0.35;
      }
      if (pause > 0) f.walking = false;
      else move(dt);
    }
  };
}
