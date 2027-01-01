// Pick up the cutout itself. Until release nothing changes hands.
import { THREE } from './kit.js';
import { ORIGIN } from './lands.js';
import { bellyOf, rideOffset, weightOf } from './seats.js';
import { BLOOMS } from './bloomcards.js';
import { paperOf } from './ownflower.js';
import { LAVENDER, POPPY, WHEAT, DANDELION, POMPOM, ROSE } from './flowercards.js';

// Every island's pickable flowers, under the name a save keeps. The castle's rose
// shares its card name with the village bed's, so it is kept as 'tuinroos'.
const plants = {
  ...BLOOMS,
  lavender: LAVENDER,
  poppy: POPPY,
  wheat: WHEAT,
  dandelion: DANDELION,
  pompom: POMPOM,
  tuinroos: ROSE
};
const nameOf = def => Object.keys(plants).find(k => plants[k] === def);
const plantOf = c => c && c.pluck && nameOf(c.def);
/** a plant that stood or lay somewhere, as the bouquet (props.js) wants it to be held */
function handful([name, v]) {
  const def = plants[name],
    D = def.hold || def,
    m = paperOf('hand|' + name + '|' + v, { w: D.w, h: D.h, draw: g => D.draw(g, v) });
  return {
    kind: name === 'tuinroos' ? 'rose' : name,
    v,
    def,
    card(big) {
      const h = D.size * big,
        w = (h * D.w) / D.h,
        q = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), m.mat),
        g = new THREE.Group();
      q.castShadow = true;
      q.customDepthMaterial = m.depth;
      g.add(q);
      Object.assign(g.userData, { h, w, card: true });
      return g;
    }
  };
}

const art = (w, h, size, draw) => ({ w, h, size, draw, frames: 1, thing: true });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function bloom(kind, v) {
  const d = plants[kind];
  return art(d.w, d.h, d.size, g => d.draw(g, v));
}

/** one table for every island, laid on the beach's: that island is always there (nearby.js). Each island brings its animals with `include` and, when it goes, takes
 *  them out with `exclude` */
export function playTable(S) {
  const { girl, uni, sfx } = S;
  const props = [],
    anchors = new Map(),
    seats = new Set();
  const home = new Map();
  const add = (name, spec, x, z) => {
    const f = S.figure(name, spec);
    [f.x, f.z] = S.at([x, z]);
    f.thing = true;
    f.onTap = () => {
      S.walkBeside(
        f.x,
        f.z,
        () => {
          if (f.g.visible && Math.hypot(girl.x - f.x, girl.z - f.z) < 1) {
            intoHand(f);
            save();
          }
        },
        0.42,
        0.45
      );
    };
    props.push(f);
    return f;
  };
  // Keep the old save slots for flowers: the first seven were the gathering basket, sticks and three stones, all gone
  // (Oscar 2026-12-17: the basket was too big for the girls and its flowers sat oddly in it; the stones were "random and
  // weird", floating beside her as she walked). A save that still has one of them finds an empty slot and ignores it.
  props.length = 7;
  const inWood = ([x, z]) => [x + ORIGIN.bos[0], z + ORIGIN.bos[1]],
    oldEntrance = [inWood([6.85, 8.35]), , inWood([9.2, 7.23])];
  const stems = [];
  function newStem() {
    const f = add('pluk' + stems.length, bloom('spike', 0), 0, 0);
    f.g.visible = false;
    stems.push(f);
    return f;
  }
  const petId = f => home.get(f) + '/' + f.name;
  function follows(child, parent) {
    for (let h = child; h; h = anchors.get(h)?.host) if (h === parent) return true;
    return false;
  }
  const occupant = (name, except) => [...anchors].some(([f, a]) => f !== except && a.name === name);
  const position = (f, x, y, z) => {
    f.x = x;
    f.y = y;
    f.z = z;
    f.g.position.set(x, y, z);
    if (f.fall) Object.assign(f.fall, { x, y, z, age: 0 });
  };
  // Where it is drawn is where it stands (the frame puts its height back itself).
  const follow = f => {
    f.x = f.g.position.x;
    f.z = f.g.position.z;
  };
  const top = f => (f === girl ? S.head() : V(f.x, f.g.position.y + f.H * 0.9 + (f.hop || 0), f.z));
  // A cutout's blank margins vary by species and animation frame. Cache its
  // silhouette once, then match the rider's feet to the curve underneath.
  const outlines = new WeakMap();
  function outline(f) {
    const map = f.mat.map;
    if (outlines.has(map)) return outlines.get(map);
    const cv = map.image;
    const { width: w, height: h } = cv;
    const { data } = cv.getContext('2d').getImageData(0, 0, w, h);
    const upper = new Float32Array(w).fill(-1),
      lower = new Float32Array(w).fill(-1);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        if (data[4 * (y * w + x) + 3] < 128) continue;
        if (upper[x] < 0) upper[x] = 1 - y / h;
        lower[x] = 1 - (y + 1) / h;
      }
    }
    const result = { upper, lower };
    outlines.set(map, result);
    return result;
  }
  function contact(host, rider, p) {
    const { upper } = outline(host),
      { lower } = outline(rider);
    const base = host.g.position.y + host.pose.position.y;
    const offset = (p.x - host.x) * Math.cos(host.g.rotation.y) - (p.z - host.z) * Math.sin(host.g.rotation.y);
    const tilt = host.pose.rotation.z + host.g.rotation.z;
    let highest = -Infinity;
    for (let i = 0; i < lower.length; i++) {
      if (lower[i] < 0) continue;
      const x = offset + ((i + 0.5) / lower.length - 0.5) * rider.W * rider.mesh.scale.x;
      const j = Math.floor((0.5 + (x * host.mesh.scale.x) / host.W) * upper.length);
      if (!(upper[j] >= 0)) continue;
      const y = upper[j] * host.H * Math.cos(tilt) + x * Math.sin(tilt);
      highest = Math.max(highest, y - lower[i] * rider.H);
    }
    // A small overlap keeps the paper edges joined even at low resolution.
    if (Number.isFinite(highest)) p.y = base + highest - Math.min(0.095, rider.H * 0.105);
    return p;
  }
  // An animal on an animal: its belly on the host's back, both facing the same way (seats.js says where those are on
  // each kind's drawings). Kinds without a seat there keep the fit by outline (contact).
  function astride(host, rider) {
    rider.face = host.face;
    // (the watchdog: a rider's card stands against its host's on purpose, watch.js)
    rider.with = host;
    const o = rideOffset(host, rider);
    if (!o) return null;
    const t = host.pose.rotation.z + host.g.rotation.z,
      u = host.g.rotation.y,
      x = o[0] * Math.cos(t) - o[1] * Math.sin(t),
      y = o[0] * Math.sin(t) + o[1] * Math.cos(t);
    return V(host.x + x * Math.cos(u), host.g.position.y + host.pose.position.y + y, host.z - x * Math.sin(u));
  }
  // An animal on her head sits as on a back: its belly on her crown (the top of her hair, or of her hat, measured on the
  // drawing she shows now), its legs hanging down beside her head, facing her way. Before it stood on its feet up there
  // and looked any way (Oscar: the stacking on the girls' heads had been forgotten).
  function crowned(rider) {
    const u = bellyOf(rider, rider.frame, 'head');
    if (!u) return null;
    rider.with = girl;
    if (girl.view === 'side') rider.face = girl.face;
    const crown = top(girl),
      { upper } = outline(girl),
      r = girl.g.rotation.y,
      s = girl.mesh.scale.x || 1,
      along = (crown.x - girl.x) * Math.cos(r) - (crown.z - girl.z) * Math.sin(r),
      c = (0.5 + (along * s) / girl.W) * upper.length,
      half = Math.max(2, 0.06 * upper.length),
      tops = [];
    for (let i = Math.max(0, Math.floor(c - half)); i <= Math.min(upper.length - 1, Math.ceil(c + half)); i++)
      if (upper[i] >= 0) tops.push(upper[i]);
    tops.sort((p, q) => p - q);
    const y = tops.length ? tops[Math.floor(tops.length / 2)] * girl.H : crown.y - girl.g.position.y,
      ux = (u[0] / rider.w - 0.5) * rider.W * rider.face,
      uy = (1 - u[1] / rider.h) * rider.H,
      x = along - ux;
    return V(
      girl.x + x * Math.cos(r),
      girl.g.position.y + girl.pose.position.y + y - uy - 0.03,
      girl.z - x * Math.sin(r)
    );
  }
  function point(a, rider) {
    if (a.tree) return S.treeByKey(a.tree).sway.localToWorld(V(...a.offset));
    const support = a.name === 'head' ? girl : a.host;
    if (support && seats.has(support) && seats.has(rider)) {
      const p = astride(support, rider);
      if (p) return p;
    }
    if (support === girl && seats.has(rider)) {
      const p = crowned(rider);
      if (p) return p;
    }
    if (support && (seats.has(rider) || rider?.flower)) return contact(support, rider, top(support));
    if (a.name === 'head') return top(girl);
    if (a.name === 'back')
      return V(uni.x - 0.14 * uni.face, uni.g.position.y + uni.H * 0.55 + (uni.hop || 0), uni.z + 0.08);
    // (only where a dragged thing would go: what she holds is never anchored here, intoHand)
    if (a.name === 'hand') {
      const h = S.hand();
      return V(h.x + 0.05 * girl.face, h.y - (rider ? rider.H * 0.3 : 0), h.z + 0.05);
    }
    if (a.host) return top(a.host);
    return V(a.x, a.y, a.z);
  }
  function sit(f, a) {
    const p = point(a, f);
    // (climbing to a new place in a tower: a little hop there instead of being put down, restack)
    if (f.climb) {
      const k = Math.min(1, f.climb.t / CLIMB),
        e = k * k * (3 - 2 * k);
      p.x = f.climb.from.x + (p.x - f.climb.from.x) * e;
      p.y = f.climb.from.y + (p.y - f.climb.from.y) * e + 0.28 * Math.sin(Math.PI * k);
      p.z = f.climb.from.z - 0.022 + (p.z - f.climb.from.z + 0.022) * e;
      if (k >= 1) f.climb = null;
    }
    // a rider belongs against what it sits on (watch.js does not count the two overlapping)
    f.with = a.host ? a.host : a.name === 'head' ? girl : null;
    // (an animal on her head goes behind her: her head covers its legs, so it lies on top of it, not over her face; what
    // sits on it steps forward a little less than elsewhere, so a whole tower on her head stays behind her)
    let root = a;
    for (let n = 0; n < 12 && root.host && anchors.get(root.host); n++) root = anchors.get(root.host);
    const onHead = root.name === 'head' && seats.has(f);
    if (!onHead) position(f, p.x, p.y, p.z + 0.022);
    else {
      // (back or forth along the camera's line of sight, not along z: where the camera looks down steeply, as at the
      // meadow's pool, a step back along z showed as a step up, and the animal floated over her hair)
      const [cx, cz, cy] = S.camAt(),
        d = a.name === 'head' ? -0.07 : 0.012,
        n = Math.hypot(cx - p.x, cy - p.y, cz - p.z) || 1;
      position(f, p.x + ((cx - p.x) / n) * d, p.y + ((cy - p.y) / n) * d, p.z + ((cz - p.z) / n) * d);
    }
    f.g.scale.setScalar(1);
    f.pose.rotation.z = a.tilt || 0;
    f.pose.position.y = 0;
  }
  function detach(f) {
    anchors.get(f)?.leave?.();
    anchors.delete(f);
    if (f.with && seats.has(f.with)) f.with = null;
    f.perched = false;
    f.with = null;
    f.pose.rotation.z = 0;
    f.g.scale.setScalar(1);
    f.floatY = undefined;
  }
  const CLIMB = 0.45;
  // Lighter on heavier (seats.js WEIGHT). An animal dropped on a tower goes in under every one lighter than itself, and
  // those climb up onto it with a hop: a cow put on a chick finds the chick on its back. At the bottom it takes the
  // place of the lowest (on the ground, or on her head).
  function restack(f, dest) {
    const w = weightOf(f);
    const chain = [];
    for (let h = dest.host; h && seats.has(h) && chain.length < 12; h = anchors.get(h)?.host) chain.push(h);
    let i = 0;
    while (w != null && i < chain.length && weightOf(chain[i]) != null && weightOf(chain[i]) < w) i++;
    if (i === 0) return place(f, dest);
    const climber = chain[i - 1],
      bottom = chain[chain.length - 1],
      under = anchors.get(bottom),
      from = new Map(chain.slice(0, i).map(c => [c, c.g.position.clone()])),
      was = f.g.position.clone();
    if (i < chain.length) place(f, { name: 'hat' + petId(chain[i]), host: chain[i] });
    else if (!under) {
      const y = S.dropSpot(bottom.x, bottom.z) ?? bottom.y;
      place(f, { name: 'ground', x: bottom.x, y, z: bottom.z });
    } else if (under.name === 'head') place(f, { name: 'head' });
    // (under something with a mind of its own, a ride or a perch: no new order, it goes on top as before)
    else return place(f, dest);
    if (anchors.has(f)) f.climb = { from: was, t: 0 };
    // what f itself carries stays on it: the climbers go on top of that
    let top = f;
    for (let n = 0; n < 12; n++) {
      const child = [...anchors].find(([c, a]) => a.host === top && c !== climber)?.[0];
      if (!child) break;
      top = child;
    }
    place(climber, { name: 'hat' + petId(top), host: top });
    for (const [c, p] of from) c.climb = { from: p, t: 0 };
    sfx.hop();
  }
  /** Into her hand, by whatever way it came (dragged there, or tapped where it stood). A flower is held by the island's
   *  bouquet and a fallen thing by paper.js, as when she picks them up with a tap: hands closed round it, given to whoever
   *  she taps, put down at a tap on her. This table used to hang them at a fixed spot beside her with her arms down
   *  (Oscar, 2026-12-23: "i still see floating flower in front of her") */
  function intoHand(f, seen) {
    if (f.fall) S.food.release(f.fall);
    detach(f);
    if (f.fall) return S.food.hold(f.fall, seen);
    const o = handful(f.flower);
    f.g.visible = false;
    f.flower = null;
    if (seen) S.bouquetHere()?.add(seen.x, seen.y, seen.z, o, { ...seen, finger: true });
    else S.bouquetHere()?.add(f.x, f.y, f.z, o, { h: f.H, flip: f.face });
  }
  /** `seen`: where the finger had it, for what goes from there into her hand */
  function place(f, to, seen) {
    if (to.name === 'hand') return intoHand(f, seen);
    if (f.fall) {
      S.food.release(f.fall);
      f.fall.mode = to.name === 'ground' ? 'lie' : 'perch';
    }
    detach(f);
    if (seats.has(f)) f.placed = true;
    f.walking = false;
    f.hop = f.hopV = 0;
    if (to.name === 'ground') {
      position(f, to.x, to.y, to.z);
      f.hopV = 1.6;
      if (f.fall) f.fall.ground = to.y;
      f.relocate?.();
    } else {
      f.relocate?.();
      to.t = 0;
      to.start?.();
      to.land?.(to, f, seats);
      anchors.set(f, to);
      f.perched = true;
      sit(f, to);
    }
    if (to.swim) {
      sfx.splash();
      S.confetti(to.x, to.y + 0.12, to.z, ['#8fc3cc', '#f6efe2', '#7fbcc0'], 12, undefined, 2);
    } else if (!to.land) sfx.thud();
  }
  // who sits on something of an island that is not there now (nearby.js): out of sight, with the place as it is written in the save, until that island is back
  const waiting = new Map();
  /** the island a place written in the save belongs to, or null */
  const isleOf = a =>
    a.pet ? a.pet.split('/')[0] : a.tree ? a.tree[0] : a.ride ? a.island : /^seat:/.test(a.name || '') ? a.name.split(':')[1] : null;
  const waits = (f, a) => {
    const isle = typeof a === 'object' ? isleOf(a) : null;
    if (!isle || S.isHere(isle) || (a.pet && [...seats].some(q => petId(q) === a.pet))) return false;
    waiting.set(f, a);
    f.g.visible = false;
    return true;
  };
  function save() {
    // Keep references by island and name. Runtime objects contain meshes and animation callbacks.
    function record(f) {
      if (waiting.has(f)) return waiting.get(f);
      const a = anchors.get(f);
      if (!a) return null;
      if (a.host) return { name: a.name, pet: petId(a.host) };
      if (a.tree) return { name: a.name, tree: a.tree, offset: a.offset };
      if (a.swim) return { swim: true, x: a.origin, z: a.z, y: a.surface };
      if (a.exit) return a.exit;
      if (a.advance) return { ride: a.name, island: a.island };
      if (a.x != null) return { name: a.name, x: a.x, y: a.y, z: a.z, asleep: a.asleep };
      return a.name;
    }
    const arranged = props.map(f =>
      f.g.visible || waiting.has(f) ? { x: f.x, z: f.z, y: f.y, flower: f.flower, seat: record(f) } : null
    );
    // (an animal whose island is not there keeps what was written of it)
    const petSeats = {},
      here = new Set([...seats].map(petId));
    for (const [id, a] of Object.entries(S.loadLayout().petSeats || {})) if (!here.has(id)) petSeats[id] = a;
    for (const f of seats) {
      if (anchors.has(f) || waiting.has(f)) petSeats[petId(f)] = record(f);
      else if (f.placed) petSeats[petId(f)] = { name: 'ground', x: f.x, z: f.z, y: f.y };
    }
    S.saveLayout({ arranged, petSeats });
  }
  function attach(f, a) {
      const pets = new Map([...seats].map(f => [petId(f), f]));
      if (!a) return;
      if (typeof a === 'string') a = { name: a };
      if (waits(f, a)) return;
      // (a game saved while a flower still hung beside her)
      if (a.name === 'hand') return f.flower && intoHand(f);
      if (a.pet) {
        const host = pets.get(a.pet);
        if (!host || follows(host, f)) return;
        a = { name: a.name, host };
      } else if (a.slot != null)
        return; // (a seat in the old basket: gone, the animal stays where it was)
      else if (a.tree && !S.treeByKey(a.tree)) return;
      else if (a.swim) a = swim(f, a.x, a.z, a.y);
      else if (a.ride) {
        const ride = Object.values(S.rides(a.island) || {})
          .map(t => t.passenger?.())
          .find(r => r?.name === a.ride);
        if (!ride) return;
        a = { ...ride, island: a.island };
      } else if (a.name.startsWith('seat:')) {
        const perch = S.perches().find(p => p.name === a.name);
        if (!perch) return;
        a = { ...perch, asleep: a.asleep };
      }
      if (a.name !== 'ground' && occupant(a.name, f)) return;
      if (a.name === 'ground') {
        position(f, a.x, a.y, a.z);
        f.placed = true;
        f.relocate?.();
        return;
      }
      f.relocate?.();
      f.walking = false;
      f.perched = true;
      anchors.set(f, { ...a, t: 0 });
  }
  function restore() {
    const { arranged, petSeats } = S.loadLayout();
    arranged?.forEach((p, i) => {
      if (!p) return;
      while (props.length <= i) newStem();
      const f = props[i];
      if (!f) return; // retired stick
      // Only relocate untouched defaults. Keep anything the children moved.
      // (a flower that sat in the old basket lies down on the grass where it was)
      if (p.seat?.slot != null) p = { ...p, y: undefined, seat: null };
      const old = oldEntrance[i];
      if (old && !p.seat && p.x === old[0] && p.z === old[1]) return;
      if (p.flower) {
        f.flower = p.flower;
        f.become(bloom(...p.flower));
        f.g.visible = true;
      }
      position(f, p.x, p.y ?? S.heightAt(p.x, p.z) ?? 0, p.z);
      attach(f, p.seat);
    });
    for (const f of [...seats]) attach(f, petSeats?.[petId(f)]);
  }
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 24),
    new THREE.MeshBasicMaterial({
      color: 0x49332b,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.visible = false;
  S.world(shadow);
  function swim(f, x, z, surface) {
    return {
      name: 'swim:' + f.name,
      x,
      y: surface,
      z,
      swim: true,
      origin: x,
      surface,
      advance(a) {
        const dx = 0.38 * Math.sin(a.t * 1.6);
        if (S.waterAt(x + dx, z) != null) a.x = x + dx;
        a.y = surface - f.H * 0.22 + 0.045 * Math.sin(a.t * 5);
        a.tilt = 0.09 * Math.sin(a.t * 5);
        f.face = Math.cos(a.t * 1.6) > 0 ? 1 : -1;
      }
    };
  }
  function destination(f, cx, cy, flower) {
    let best = null,
      score = Infinity;
    const animal = seats.has(f);
    const ground = S.groundAt(cx, cy);
    const wet = animal && ground && S.waterAt(...ground) != null;
    // Dropping anywhere on a tower adds to its top. Ignore the piece being moved.
    function stackSeat(host) {
      let a = host === girl ? { name: 'head' } : { name: 'hat' + petId(host), host };
      for (let i = 0; i < anchors.size; i++) {
        const child = [...anchors].find(([pet, seat]) => pet !== f && seat.name === a.name)?.[0];
        if (!seats.has(child)) break;
        a = { name: 'hat' + petId(child), host: child };
      }
      return a;
    }
    function consider(a, r = 32, at = point(a)) {
      if (occupant(a.name, f)) return;
      const [x, y] = S.onScreen(at.x, at.y, at.z);
      if (wet && !a.radius && !a.advance && a.name !== 'head') r = Math.min(r, 18);
      const d = Math.hypot(x - cx, y - cy) / r;
      if (d < 1 && d < score) {
        score = d;
        best = a;
      }
    }
    if (animal) {
      // A sheep behind her can score a perfect hit anywhere along its body.
      // Give a deliberate drop down the middle of her cutout the same priority.
      const [middle, bottom] = S.onScreen(girl.x, girl.g.position.y, girl.z);
      const [, topY] = S.onScreen(girl.x, girl.g.position.y + girl.H, girl.z);
      const height = bottom - topY;
      if (Math.abs(cx - middle) < Math.max(6, height * 0.16) && cy >= topY && cy < bottom - height * 0.12) {
        const seat = stackSeat(girl);
        if (!occupant(seat.name, f)) return seat;
      }
      for (const toy of Object.values(S.rides() || {})) {
        const ride = toy.passenger?.();
        if (!ride || anchors.get(f)?.name === ride.name || Math.hypot(ride.x - girl.x, ride.z - girl.z) > 12) continue;
        ride.island = S.where();
        consider(ride, 45);
        // Project the whole mat, including its rim, at the current camera angle.
        if (ride.radius) {
          const [sx, sy] = S.onScreen(ride.x, ride.y, ride.z);
          const edge = S.onScreen(ride.x + ride.radius, ride.y, ride.z);
          const reach = Math.max(45, Math.hypot(edge[0] - sx, edge[1] - sy) + 18);
          consider(ride, reach);
          for (let i = 0; i < 16; i++) {
            const angle = (i * Math.PI) / 8;
            consider(
              ride,
              24,
              V(ride.x + ride.radius * Math.cos(angle), ride.y, ride.z + ride.radius * Math.sin(angle))
            );
          }
        }
        for (const p of ride.targets || []) consider(ride, 36, V(...p));
      }
    }
    if (animal) {
      for (const p of S.perches()) {
        if (p.available && !p.available()) continue;
        if (Math.hypot(p.x - girl.x, p.z - girl.z) >= 10) continue;
        const seat = { ...p };
        consider(seat, p.radius ?? 39);
        if (p.target) consider(seat, p.radius, V(...p.target));
      }
      for (const host of seats) {
        if (!host.g.visible || follows(host, f)) continue;
        if (Math.hypot(host.x - girl.x, host.z - girl.z) > 10) continue;
        const a = stackSeat(host);
        // The finger drives the ground shadow. Use the whole projected body
        // down to its footprint, so sliding in sideways works at any zoom.
        const foot = host.g.position.y;
        const [sx, bottom] = S.onScreen(host.x, foot, host.z);
        const [, upper] = S.onScreen(host.x, foot + host.H * 0.93, host.z);
        const half = host.W * 0.44;
        const [ex, ey] = S.onScreen(
          host.x + half * Math.cos(host.g.rotation.y),
          foot,
          host.z - half * Math.sin(host.g.rotation.y)
        );
        const radius = Math.max(34, Math.hypot(ex - sx, ey - bottom) + 6);
        const nearest = Math.max(upper, Math.min(bottom, cy));
        const d = Math.hypot((cx - sx) / radius, (cy - nearest) / (wet ? 18 : 32));
        if (d < 1 && d < score && !occupant(a.name, f)) {
          best = a;
          score = d;
        }
      }
      const crown = top(girl);
      const [, sy] = S.onScreen(crown.x, crown.y, crown.z);
      const [, feet] = S.onScreen(girl.x, girl.g.position.y, girl.z);
      const reach = wet ? 20 : Math.max(52, Math.abs(feet - sy) * 0.45);
      consider(stackSeat(girl), reach, crown);
      consider(stackSeat(girl), reach, V(crown.x, crown.y - girl.H * 0.32, crown.z));
    } else if (f.H < 0.85) consider({ name: 'head' }, 40);
    if (!animal) {
      // (her hand, and the space just in front of her)
      const u = girl.g.rotation.y;
      consider({ name: 'hand' }, 31);
      consider(
        { name: 'hand' },
        31,
        V(girl.x + 0.44 * girl.face * Math.cos(u), girl.g.position.y + 0.22, girl.z - 0.44 * girl.face * Math.sin(u))
      );
    }
    if (uni.g.visible && !uni.away && f.H < 0.85) consider({ name: 'back' }, 38);
    if (!animal) {
      for (const host of seats) {
        if (!host.g.visible) continue;
        if (f.fall && ['appel', 'denappel'].includes(f.fall.kind))
          consider({ name: 'feed', host }, 38, V(host.x, host.y + host.H * 0.42, host.z));
        else consider({ name: 'hat' + petId(host), host }, 32);
      }
    }
    if (flower) {
      const front = S.treeAt(cx, cy);
      for (const [i, t] of S.branches().entries()) {
        if ((front && t !== front) || !t.g.visible || t.fold > 0.2) continue;
        const p = t.g.getWorldPosition(V(0, 0, 0));
        if (Math.hypot(p.x - girl.x, p.z - girl.z) > 10) continue;
        const tree = [S.where(), i];
        const spread = Math.min(0.65, t.top * (t.kind === 'pine' ? 0.18 : 0.31));
        // Attach to the turning, swaying canopy, with the blossom above the stem.
        for (const [slot, [dx, dy]] of [
          [-1, 0],
          [0, -0.13],
          [1, 0],
          [-0.5, 0.16],
          [0.5, 0.16]
        ].entries()) {
          const offset = [dx * spread, t.top * (1 + dy) - f.H * 0.68, 0.19];
          const a = { name: 'flower:' + tree.join(':') + ':' + slot, tree, offset };
          consider(a, 32, t.sway.localToWorld(V(offset[0], offset[1] + f.H * 0.68, offset[2])));
        }
      }
    } else if (f.H < 0.85)
      for (const t of S.branches()) {
        if (!t.g.visible) continue;
        const p = t.g.getWorldPosition(new THREE.Vector3());
        if (Math.hypot(p.x - girl.x, p.z - girl.z) > 10) continue;
        const side = cx < S.onScreen(p.x, p.y + t.top, p.z)[0] ? -1 : 1;
        consider(
          {
            name: 'branch:' + p.x + ':' + p.z + ':' + side,
            x: p.x + side * 0.31,
            y: p.y + t.top * 0.82,
            z: p.z + 0.18
          },
          31
        );
      }
    if (best) return best;
    if (!ground) return null;
    const [x, z] = ground,
      y = S.dropSpot(x, z);
    if (Math.hypot(girl.x - x, girl.z - z) > 10) return null;
    if (animal) {
      const surface = S.waterAt(x, z);
      if (surface != null) return swim(f, x, z, surface);
      if (y != null && (home.get(f) !== S.where() || f.name.startsWith('eend')))
        return { name: 'rest:' + f.name, x, y, z };
    }
    if (y == null) return null;
    return { name: 'ground', x, y, z };
  }

  function grab(hit, x, y) {
    let f = hit.object.userData.fig;
    // A card behind the tower must not win a drag through the middle of a rider.
    let nearest = Infinity;
    for (const pet of seats) {
      if (!pet.g.visible || !pet.pose.visible || !pet.perched) continue;
      const p = pet.mesh.localToWorld(V(0, pet.H * 0.48, 0));
      const [px, py] = S.onScreen(p.x, p.y, p.z);
      const [bx, by] = S.onScreen(pet.x, pet.g.position.y, pet.z);
      const r = Math.max(10, Math.hypot(px - bx, py - by));
      const distance = Math.hypot((px - x) / Math.max(12, (r * pet.W) / pet.H), (py - y) / r);
      if (distance < 0.95 && distance < nearest) {
        nearest = distance;
        f = pet;
      }
    }
    // (the flower in her hand: out of it again, to a tree, a head, the grass)
    const from = seats.has(f) ? null : hit.object.userData.inHand;
    const mine = from && from.holds();
    const held = mine && nameOf(mine.def || plants[mine.kind]);
    if (from && !held) return null;
    const c = seats.has(f) || from ? null : hit.card;
    const blossom = plantOf(c);
    if (blossom || held) f = stems.find(o => !o.g.visible) || newStem();
    if (held) [f.x, f.y, f.z] = [girl.x, girl.y || 0, girl.z];
    // A tall foreground card can intercept a drag over a smaller animal.
    // Keep the original hit for taps, even when the drag selects a pet.
    if (!blossom && !seats.has(f) && !props.includes(f) && !f?.fall) {
      let best = 20;
      for (const pet of seats) {
        if (!pet.g.visible || Math.hypot(pet.x - girl.x, pet.z - girl.z) > 10) continue;
        const [px, py] = S.onScreen(pet.x, pet.g.position.y + pet.H * 0.45, pet.z);
        const d = Math.hypot(px - x, py - y);
        if (d < best) {
          best = d;
          f = pet;
        }
      }
    }
    if (!f) return null;
    const fall = f.fall;
    if (
      !props.includes(f) &&
      !seats.has(f) &&
      !(
        fall &&
        ['lie', 'held', 'perch'].includes(fall.mode) &&
        ['appel', 'denappel', 'sok', 'laars'].includes(fall.kind)
      )
    )
      return null;
    if (seats.has(f) && (f.lift || f.lean)) return null;
    const tap = hit.object.userData.tap;
    let before,
      dest,
      timer,
      moved = false,
      reaching = false;
    const passengers = [];
    // she holds her hands out for what the finger brings
    function reach(on) {
      if (on && !girl.poseName && !girl.walking) {
        girl.poseName = 'hold';
        reaching = true;
      } else if (!on && reaching) {
        if (girl.poseName === 'hold') girl.poseName = null;
        reaching = false;
      }
    }
    function reset() {
      clearTimeout(timer);
      shadow.visible = false;
      reach(false);
      if (!before) return;
      if (held) from.back(mine, seenAt());
      if (fall) fall.lifted = false;
      if (blossom) c.lift(false);
      for (const [child, pos, order, depth, cast] of passengers) {
        child.g.position.copy(pos);
        child.mesh.renderOrder = order;
        child.mat.depthTest = depth;
        child.mesh.castShadow = cast;
      }
      f.perched = before.perched;
      [f.x, f.y, f.z] = before.at;
      f.with = before.with;
      f.g.position.copy(before.p);
      f.g.scale.copy(before.scale);
      f.g.rotation.z = before.roll;
      f.mesh.renderOrder = before.order;
      f.mesh.castShadow = before.cast;
      f.mat.depthTest = before.depth;
      f.g.visible = before.visible;
    }
    let pointerX = x,
      pointerY = y,
      eased = null; // (where a flower or a fallen thing is drawn on its way after the finger)
    // (the thing as it is drawn now, in the world: it goes on from there)
    function seenAt() {
      const p = f.g.position;
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        h: f.H * f.g.scale.y,
        flip: Math.sign(f.mesh.scale.x || 1),
        tilt: f.g.rotation.z
      };
    }
    /** what the finger carries goes to `f.g.position` softly: from where it stood to the finger, and to and from the places
     *  that pull at it (her hands, a tree). It used to leap there in one frame */
    function soften(big) {
      const now = performance.now();
      if (!eased) eased = { p: before.p.clone(), k: 1, at: now };
      const q = 1 - Math.exp(-Math.min(0.05, (now - eased.at) / 1000) * 22);
      eased.at = now;
      eased.p.lerp(f.g.position, q);
      eased.k += (big - eased.k) * q;
      f.g.position.copy(eased.p);
      f.g.scale.setScalar(eased.k);
    }
    const drag = {
      lifted: false,
      refresh() {
        drag.move(pointerX, pointerY);
      },
      move(cx, cy, still = false) {
        pointerX = cx;
        pointerY = cy;
        if (Math.hypot(cx - x, cy - y) >= 5) moved = true;
        if (!drag.lifted) {
          if ((!still && !moved) || fall?.gone || c?.gone || (held && from.holds() !== mine)) return;
          clearTimeout(timer);
          drag.lifted = true;
          if (fall) fall.lifted = true;
          before = {
            perched: f.perched,
            at: [f.x, f.y, f.z],
            with: f.with,
            p: f.g.position.clone(),
            scale: f.g.scale.clone(),
            roll: f.g.rotation.z,
            order: f.mesh.renderOrder,
            cast: f.mesh.castShadow,
            depth: f.mat.depthTest,
            visible: f.g.visible
          };
          if (blossom) c.lift(true);
          if (blossom || held) {
            // (where the flower is drawn now, in the bed or in her hand)
            hit.object.updateWorldMatrix(true, false);
            const at = hit.object.localToWorld(blossom ? V(c.x, c.y, c.z) : V(0, 0, 0));
            eased = { p: at, k: 1, h: blossom ? c.H : hit.object.scale.y, at: performance.now() };
          }
          if (held) from.takeOut();
          if (blossom || held) {
            f.become(bloom(blossom || held, held ? mine.v : c.v));
            f.g.visible = true;
            // (as it stood there: mirrored or not, and as tall)
            f.face = f.mesh.scale.x = blossom ? (c.flip ? -1 : 1) : 1;
            eased.k = eased.h / f.H;
          }
          if (seats.has(f)) f.perched = true;
          for (const child of anchors.keys()) {
            if (child === f || !follows(child, f)) continue;
            passengers.push([
              child,
              child.g.position.clone(),
              child.mesh.renderOrder,
              child.mat.depthTest,
              child.mesh.castShadow
            ]);
            child.mesh.renderOrder = 101;
            child.mat.depthTest = false;
            child.mesh.castShadow = false;
          }
          f.mesh.castShadow = false;
          f.mat.depthTest = false;
          f.mesh.renderOrder = 100;
          f.g.scale.setScalar(seats.has(f) ? 1 : Math.max(1.13, 0.46 / f.H));
          sfx.rustle();
        }
        const p = S.fingerAt(cx, cy - 26, girl.g.position);
        if (p) f.g.position.copy(p);
        f.g.rotation.z = 0.14 * Math.tanh((cx - x) / 80);
        if (!moved) {
          if (!seats.has(f)) soften(Math.max(1.13, 0.46 / f.H));
          for (const [child, pos] of passengers) child.g.position.copy(pos).sub(before.p).add(f.g.position);
          return;
        }
        dest = destination(f, cx, cy, blossom || held || f.flower);
        reach(dest?.name === 'hand');
        shadow.visible = !!dest;
        if (dest) {
          const landing = point(dest, f);
          shadow.position.copy(landing);
          shadow.position.y += 0.035;
          const snap = dest.name !== 'ground' && !dest.swim && !dest.name.startsWith('rest:');
          if (seats.has(f) && (dest.name === 'head' || seats.has(dest.host))) shadow.visible = false;
          shadow.material.opacity = snap ? 0.46 : 0.26;
          shadow.material.depthTest = !snap;
          shadow.renderOrder = 90;
          if (snap) {
            f.with = dest.host ? dest.host : dest.name === 'head' || dest.name === 'hand' ? girl : null;
            f.g.position.copy(landing);
            if (!dest.tree && dest.name !== 'hand' && !(seats.has(f) && (dest.name === 'head' || seats.has(dest.host))))
              f.g.position.y += 0.18;
            f.g.rotation.z = 0;
          }
        }
        if (!seats.has(f)) soften(Math.max(1.13, 0.46 / f.H));
        for (const [child, pos] of passengers) child.g.position.copy(pos).sub(before.p).add(f.g.position);
        follow(f);
        for (const [child] of passengers) follow(child);
      },
      cancel: reset,
      end(cx, cy) {
        clearTimeout(timer);
        if (!drag.lifted) {
          const seat = anchors.get(f);
          if (seat?.tap) {
            seat.tap(seat);
            if (seat.asleep !== undefined) save();
            return;
          }
          if (seat?.push) return seat.push();
          if (seat?.swim) {
            sfx.splash();
            S.confetti(f.x, f.y + f.H * 0.3, f.z, ['#8fc3cc', '#f6efe2', '#7fbcc0'], 10, undefined, 2);
            return;
          }
          if (!fall?.gone && !c?.gone) tap(hit);
          return;
        }
        drag.move(cx, cy);
        const seen = seenAt();
        reset();
        if (!dest) return;
        if (dest.name === 'feed') {
          if (S.food.offer(fall, dest.host)) detach(f);
          return;
        }
        if (held) {
          // (put back where it came from: reset did that already)
          if (dest.name === 'hand' || from.holds() !== mine) return;
          from.takeOut();
          f.flower = [held, mine.v];
          f.g.visible = true;
        }
        if (blossom) {
          if (dest.name === 'hand' && c.toHand(seen)) return;
          c.pluck();
          f.flower = [blossom, c.v];
          f.g.visible = true;
        }
        if (seats.has(f) && dest.host && seats.has(dest.host)) restack(f, dest);
        else place(f, dest, seen);
        save();
      }
    };
    // A stationary hold lifts the cutout. Releasing without moving puts it back.
    timer = setTimeout(() => drag.move(pointerX, pointerY, true), 120);
    return drag;
  }
  let loaded = false;
  function releaseGuest(f) {
    if (S.where() !== 'bos' || !anchors.get(f)?.advance || anchors.get(f).swim) return;
    const [x, z] = S.besideSpot(girl.x, girl.z, 1);
    const y = S.dropSpot(x, z);
    if (y != null) {
      place(f, { name: 'ground', x, y, z });
      save();
    }
  }
  function shake(t) {
    const p = t.g.getWorldPosition(new THREE.Vector3());
    for (const [f, a] of anchors) {
      if (a.tree ? S.treeByKey(a.tree) !== t : !a.name.startsWith('branch:' + p.x + ':' + p.z + ':')) continue;
      for (const dx of [0, 0.5, -0.5]) {
        const x = p.x + dx,
          z = p.z + 0.78,
          y = S.dropSpot(x, z);
        if (y == null) continue;
        place(f, { name: 'ground', x, y, z });
        f.hopV = 2.7;
        save();
        return true;
      }
    }
    return false;
  }
  return {
    /** her saved game's places have been given out */
    loaded: () => loaded,
    include(name, pets) {
      for (const f of pets) {
        // (it came along with her when its island went: this is the same animal, and it takes over its place)
        const old = [...seats].find(q => home.get(q) === name && q.name === f.name);
        seats.add(f);
        home.set(f, name);
        if (!old) continue;
        seats.delete(old);
        home.delete(old);
        anchors.delete(old);
        waiting.delete(old);
        for (const a of anchors.values()) if (a.host === old) a.host = f;
        S.letGo(old);
      }
      if (!loaded) return;
      const { petSeats } = S.loadLayout();
      for (const f of pets) attach(f, petSeats?.[name + '/' + f.name]);
      // (and whoever waited for a place on this island)
      for (const [f, a] of [...waiting]) {
        if (isleOf(a) !== name) continue;
        waiting.delete(f);
        f.g.visible = true;
        attach(f, a);
      }
    },
    /** the island `name` goes: its animals with it, but for those `stays(f)` says are somewhere else. What sat on something of that island waits for it */
    exclude(name, pets, stays) {
      if (!loaded) return;
      save();
      const { petSeats, arranged } = S.loadLayout(),
        going = new Set(pets.filter(f => !stays(f)));
      for (const f of [...anchors.keys()]) {
        if (going.has(f)) continue;
        const a = seats.has(f) ? petSeats[petId(f)] : arranged[props.indexOf(f)]?.seat,
          host = anchors.get(f).host;
        if (!a || (isleOf(a) !== name && !going.has(host)) || (host && !going.has(host))) continue;
        anchors.delete(f);
        f.perched = false;
        f.with = null;
        waiting.set(f, a);
        f.g.visible = false;
      }
      for (const f of going) {
        seats.delete(f);
        home.delete(f);
        anchors.delete(f);
        waiting.delete(f);
      }
    },
    grab,
    // (for the tests: every animal that can be carried and stacked)
    pets: () => [...seats],
    // (for the tests: put an animal on her head, or down beside her, as a drop there does, kept in the save as a drop is)
    onHead: f => {
      restack(f, { name: 'head' });
      save();
    },
    offHead: f => {
      place(f, { name: 'ground', x: girl.x + 1.6, y: girl.y, z: girl.z + 1.2 });
      save();
    },
    releaseGuest,
    shake,
    dispose() {
      shadow.removeFromParent();
      shadow.geometry.dispose();
      shadow.material.dispose();
    },
    step(dt) {
      if (!loaded) {
        restore();
        loaded = true;
      }
      for (const f of anchors.keys()) if (f.fall?.gone) detach(f);
      let changed = false;
      for (const [f, a] of anchors) {
        if (a.update) {
          a.t += dt;
          if (a.update(a, f, seats) === false) {
            anchors.set(f, { ...a.exit });
            sit(f, a.exit);
            sfx.thud();
            changed = true;
          }
        } else if (a.available && !a.available()) {
          const [x, z] = S.besideSpot(a.x, a.z, 1);
          place(f, { name: 'ground', x, z, y: S.heightAt(x, z) ?? 0 });
          changed = true;
        } else if (a.advance) {
          a.t += dt;
          if (a.advance(a, dt) === false) {
            const [x, z] = S.besideSpot(a.x, a.z, 0.85);
            const landed = a.name === 'slide' && a.t >= 1.47;
            changed = true;
            a.name = 'rest:' + f.name;
            if (!landed) {
              a.x = x;
              a.z = z;
            }
            a.y = S.heightAt(a.x, a.z) ?? 0;
            a.advance = null;
            a.push = null;
            a.tilt = 0;
            if (landed) sfx.thud();
          }
        }
      }
      for (const f of anchors.keys()) if (f.climb) f.climb.t += dt;
      // A tower may have been built from either end.
      const done = new Set();
      function settle(f) {
        const a = anchors.get(f);
        if (!a || done.has(f)) return;
        done.add(f);
        if (a.host) settle(a.host);
        sit(f, a);
      }
      for (const f of anchors.keys()) settle(f);
      if (changed) save();
    },
    state: () => ({
      items: props.filter(f => f.g.visible).map(f => ({ name: f.name, x: f.x, z: f.z, y: f.y })),
      attached: [...anchors].map(([f, a]) => [f.name, a.name])
    })
  };
}
