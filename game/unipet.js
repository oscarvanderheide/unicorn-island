// What her own unicorn does when it is tapped (Oscar, 2026-12-22: "a unique interaction for each and every character and
// animal"; the hop it gave was the figure tapped most in the whole game). Where they are decides, so she can find out:
//   beside somebody asleep   it tiptoes up to them, looks, and tiptoes back. A tap on the way: it stands stock-still
//   by flowers               its nose goes in, and comes up with petals on it; it shakes them off
//   at the water's edge      it sees itself in it, and gets a fright; creeps back, and puts its nose to it
//   anywhere else            it leans against her to be scratched, more with every tap, until she has to step aside
// It never holds her up: she walks off, or anything else wants the unicorn (a toy, a ride, a door, a film), and it is over
// in that same frame. It takes the unicorn only while nobody has it (never `busy`: a hundred places set and clear that).
// How flowers and sleepers are found is one rule for all islands: a flower is a card in any island's field of plants
// (cardfield.js GROWN), water is what paper.js says lies there (`water`), a sleeper is a figure whose drawing says so itself (`does`: asleep, dozes ...) or that is `asleep`.
//   P: { girl, uni, figures, camera, scene, sfx, confetti, free(x, z, h, f), floor(x, z), water(x, z, sure), seen(x, y, z), move(f, dx, dz), can(), handsFull(), left() }
import { GROWN } from './cardfield.js';
import { glued } from './gifts.js';
import { E, piece } from './cut.js';
import { babyPose, babyHeadPoint, FIGS } from './figures.js';
import { THREE } from './kit.js';

const NAPS = /asleep|dozes?\b|sleep|snor/,
  // (plants that are no flowers to sniff at)
  NOT = /wheat|gumdrop|holly|pot|fern|mais|toadstool/,
  WALK_V = 2.4,
  TIP_V = 0.72,
  PET = 0.42; // (how soon the next tap's lean comes, so that quick taps are seen one by one)

/** the colour a plant's petals have: what there is most of in its drawing that is not green */
const petals = new Map();
function petalOf(def, v) {
  const key = def.w + '|' + def.h + '|' + def.size + '|' + v + '|' + def.draw;
  if (petals.has(key)) return petals.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(48 / def.w, 48 / def.h);
  g.colour = true;
  let best = [244, 166, 196];
  try {
    def.draw(g, v);
    const d = g.getImageData(0, 0, 48, 48).data,
      bins = new Map();
    for (let i = 0; i < d.length; i += 4) {
      const [r, gr, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
      if (a < 200 || (gr >= r && gr > b + 12) || Math.max(r, gr, b) < 130) continue;
      const k = (r >> 5) * 64 + (gr >> 5) * 8 + (b >> 5),
        q = bins.get(k) || [0, 0, 0, 0];
      q[0]++;
      q[1] += r;
      q[2] += gr;
      q[3] += b;
      bins.set(k, q);
    }
    const top = [...bins.values()].sort((a, b) => b[0] - a[0])[0];
    if (top) best = [1, 2, 3].map(i => Math.round(top[i] / top[0]));
  } catch (e) {}
  const col = '#' + best.map(q => q.toString(16).padStart(2, '0')).join('');
  petals.set(key, col);
  return col;
}
/** three petals of one colour, stuck on a nose */
const petalCard = col => ({
  w: 60,
  h: 50,
  draw(g) {
    piece(g, col, E(18, 28, 13, 8, 0.5), 0.6);
    piece(g, col, E(42, 30, 13, 8, -0.6), 0.6);
    piece(g, col, E(31, 17, 8, 12, 0.1), 0.6);
  }
});

export function uniPet(P) {
  const { girl, uni, sfx } = P;
  let m = null, // what it is doing: { kind, act, t, ... }
    apart = 0; // (they still touch for a moment after it)
  const counts = {},
    count = k => (counts[k] = (counts[k] || 0) + 1);
  const nose = glued(uni, fr => babyHeadPoint(203, 100, fr), 0.17, [0.5, 0.6], 0, 0.016);

  /* ---- where things are, as the camera sees it: r to the right, b away from us (the world's measure) ---- */
  const axes = () => {
    const e = P.camera.matrixWorld.elements,
      l = Math.hypot(e[0], e[2]) || 1,
      r = [e[0] / l, e[2] / l];
    return { r, b: [r[1], -r[0]] };
  };
  const at = (o, right, back, ax = axes()) => [
    o.x + ax.r[0] * right + ax.b[0] * back,
    o.z + ax.r[1] * right + ax.b[1] * back
  ];
  const sideOf = (a, b) => {
    const { r } = axes();
    return (a.x - b.x) * r[0] + (a.z - b.z) * r[1];
  };
  const backOf = (a, b) => {
    const q = axes().b;
    return (a.x - b.x) * q[0] + (a.z - b.z) * q[1];
  };
  const far = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const ground = f => P.floor(f.x, f.z)?.h ?? f.y ?? 0;
  /** dry, clear, and as high as `h` */
  const stands = (x, z, h, who = uni, flat = 0.12) => {
    const fl = P.floor(x, z);
    return !!fl && !fl.swim && Math.abs(fl.h - h) < flat && P.free(x, z, h, who);
  };
  const others = (x, z, r, but = []) =>
    P.figures.some(
      f =>
        f !== girl &&
        f !== uni &&
        !but.includes(f) &&
        f.g.visible &&
        f.H > 0.25 &&
        Math.abs((f.y || 0) + (f.lift || 0) - (girl.y || 0)) < 0.7 &&
        // (a cart is wider than a cat)
        far(f, x, z) < Math.max(r, f.W * 0.5 + 0.2)
    );
  /** nothing in the way from (x0, z0) to (x1, z1) */
  const clear = (x0, z0, x1, z1, h, who = uni, flat = 0.3) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.12));
    for (let i = 1; i <= n; i++)
      if (!stands(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, h, who, flat)) return false;
    return true;
  };

  /* ---- what there is near them ---- */
  // (somebody asleep breathes, and half of the drawings of that say only so: who dozed a moment ago still sleeps)
  const dozed = new Map();
  let clock = 0;
  const watchSleep = () => {
    for (const f of P.figures) if (f.g.visible && NAPS.test(f.spec?.does?.[f.frame] || '')) dozed.set(f, clock);
  };
  const sleeper = () => {
    let best = null,
      bd = 1.9;
    for (const f of P.figures) {
      if (f === uni || f === girl || !f.g.visible || f.H < 0.2) continue;
      const is = f.asleep || f.naps || clock - (dozed.get(f) ?? -9) < 1.5;
      // (a hammock hangs a little higher)
      if (!is || Math.abs((f.y || 0) - (girl.y || 0)) > 1.1) continue;
      const d = Math.min(far(f, girl.x, girl.z), far(f, uni.x, uni.z));
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  };
  const flower = () => {
    const h = ground(uni),
      ax = axes(),
      near = [];
    for (const field of GROWN) {
      if (!field.piece()) continue;
      const [ox, oz] = field.origin;
      for (const c of field.cards) {
        if (c.gone || c.H < 0.2 || c.H > 0.9 || NOT.test(c.kind) || Math.abs(c.y - h) > 0.3) continue;
        const x = c.x + ox,
          z = c.z + oz,
          d = far(uni, x, z);
        if (d < 1.5 && far(girl, x, z) < 1.9) near.push({ c, x, z, d });
      }
    }
    near.sort((a, b) => a.d - b.d);
    // (rather not before her, where it would hide her)
    for (const hides of [false, true])
      for (const q of near.slice(0, 8)) {
        const s0 = Math.sign(-sideOf(uni, q)) || 1;
        for (const s of [s0, -s0]) {
          const [x, z] = at(q, -s * 0.46, 0.07, ax);
          if (far(girl, x, z) < 0.42 || others(x, z, 0.45)) continue;
          if (!hides && Math.abs(sideOf({ x, z }, girl)) < 0.62) continue;
          if (stands(x, z, h) && clear(uni.x, uni.z, x, z, h)) return { ...q, to: [x, z], face: s };
        }
      }
    return null;
  };

  /** a place at the water's edge: she stands dry there, her head over the water, and water before it for the picture in it */
  const shore = () => {
    const h = ground(uni),
      ax = axes(),
      cot = steep();
    const spots = [];
    for (const R of [0, 0.35, 0.7, 1.05, 1.4])
      for (let i = 0; i < (R ? 14 : 1); i++) {
        const x = uni.x + Math.cos(i * 0.449) * R,
          z = uni.z + Math.sin(i * 0.449) * R,
          g = far(girl, x, z);
        if (g < 0.45 || g > 2 || !stands(x, z, h, uni, 0.3)) continue;
        // (not behind her, where nobody would see it)
        if (Math.abs(sideOf({ x, z }, girl)) < 0.74 && backOf({ x, z }, girl) > 0) continue;
        spots.push({ x, z, d: R + g * 0.3, y: P.floor(x, z).h });
      }
    let looks = 0;
    for (const q of spots.sort((a, b) => a.d - b.d))
      for (const s of [uni.face || 1, -(uni.face || 1)]) {
        // (water before it, under its head: a bank to the south, or one to the side that slants)
        const w = P.water(...at(q, s * 0.35, -0.75, ax));
        if (w == null || q.y - w > 0.42 || q.y - w < -0.1) continue;
        const near = Math.max(0, q.y - w) * cot,
          toUs = nearer(q),
          under = (right, k) => {
            const [x, z] = at(q, right, 0, ax),
              l = near + k * cot * uni.H;
            return [x + toUs[0] * l, z + toUs[1] * l];
          },
          there = k => under(s * 0.35, k);
        if ([0.3, 0.55, 0.8].some(k => P.water(...there(k)) == null)) continue;
        // (and in the picture, clear of the corners where the buttons are)
        const [ex, ez] = there(0.6),
          eye = new THREE.Vector3(ex, w, ez).project(P.camera);
        if (Math.abs(eye.x) > 0.7 || eye.y < -0.92) continue;
        if (others(q.x, q.z, 0.5) || !clear(uni.x, uni.z, q.x, q.z, h)) continue;
        // (no reeds, boat or crate before it)
        if (++looks > 2) return null;
        const [lx, lz] = there(0.35),
          [rx, rz] = under(s * 0.15, 0.35),
          [nx, nz] = at(q, s * 0.3, -0.05, ax);
        if (
          P.seen(ex, w + 0.12, ez) &&
          P.seen(lx, w + 0.12, lz) &&
          P.seen(rx, w + 0.12, rz) &&
          P.seen(nx, q.y + 0.35, nz)
        )
          return { to: [q.x, q.z], face: s, w, h: q.y };
      }
    return null;
  };
  /** how far a height goes along flat water, seen from the camera (1 / tan of how steeply it looks down) */
  const steep = () => {
    const c = P.camera.matrixWorld.elements;
    return Math.min(2.2, Math.hypot(c[12] - uni.x, c[14] - uni.z) / Math.max(0.5, c[13] - (uni.y || 0)));
  };

  /** the way along the ground from `o` straight to the camera: what lies there is seen right under it */
  const nearer = o => {
    const c = P.camera.matrixWorld.elements,
      l = Math.hypot(c[12] - o.x, c[14] - o.z) || 1;
    return [(c[12] - o.x) / l, (c[14] - o.z) / l];
  };

  /* ---- moving it ---- */
  const go = (x, z, dt, v) => {
    const dx = x - uni.x,
      dz = z - uni.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, v * dt);
    if (d < 0.025) return true;
    const x0 = uni.x,
      z0 = uni.z;
    P.move(uni, (dx / d) * st, (dz / d) * st);
    const s = dx * axes().r[0] + dz * axes().r[1];
    if (Math.abs(s) > 0.06) uni.face = Math.sign(s);
    // (something is in the way after all: where it is will do)
    if (Math.hypot(uni.x - x0, uni.z - z0) < st * 0.3) m.stuck = (m.stuck || 0) + dt;
    return (m.stuck || 0) > 0.25;
  };
  const next = act => {
    m.act = act;
    m.t = 0;
    m.once = false;
  };
  const pose = name => {
    uni.walking = false;
    m.show = babyPose(name);
  };
  const flip = hz => Math.floor(m.t * hz) % 2;

  function end() {
    if (!m) return;
    if (girl.poseName === 'scratch') girl.poseName = null;
    girl.lean = 0;
    uni.lean = 0;
    uni.playful = false;
    nose.off();
    if (glass) {
      glass.mesh.visible = false;
      glass.shows = null; // (made afresh next time: she may have another coat, or a crown)
    }
    m = null;
    apart = 0.8;
  }

  /* ---- scratching ---- */
  /** which way she can step aside, [x, z], or null */
  const aside = s => {
    const h = ground(girl),
      L = 0.62;
    for (const [r, b] of [
      [-s, 0],
      [-s * 0.8, -0.6],
      [-s * 0.8, 0.6]
    ]) {
      const [x, z] = at(girl, r * L, b * L),
        [x1, z1] = at(girl, r * (L + 0.3), b * (L + 0.3));
      if (clear(girl.x, girl.z, x1, z1, h, girl, 0.06) && !others(x, z, 0.55)) return [x, z];
    }
    return null;
  };
  const LEAN_AT = 0.62;
  function toLean() {
    const h = ground(girl),
      s0 = Math.sign(sideOf(uni, girl)) || -girl.face,
      spots = [s0, -s0]
        .map(s => ({ s, to: at(girl, s * LEAN_AT, 0.1) }))
        .filter(q => stands(...q.to, h) && !others(...q.to, 0.4));
    // (the side from which she has room to step away, if there is one)
    const q = spots.find(q => aside(q.s)) || spots[0];
    if (!q) return (m = { kind: 'nod', act: 'nod', t: 0 });
    m = { kind: 'lean', act: 'come', t: 0, s: q.s, level: 0, more: 0, hush: !!sleeper() };
    // (round behind her to her other side)
    m.via = q.s === s0 ? null : at(girl, 0, 0.55);
    return m;
  }
  const scratch = on => {
    const hands = on && !P.handsFull() && (!girl.poseName || girl.poseName === 'scratch' || girl.poseName === 'floss');
    if (hands) {
      girl.flossT = 0;
      girl.poseName = 'scratch';
    } else if (girl.poseName === 'scratch') girl.poseName = null;
    if (on) {
      girl.view = 'side';
      girl.face = m.s;
    }
  };
  const lean = dt => {
    const { s } = m;
    if (m.act === 'come') {
      uni.walking = true;
      m.show = null;
      if (m.via) {
        if (go(...m.via, dt, WALK_V) || m.t > 1.2) m.via = null;
      } else if (go(...at(girl, s * LEAN_AT, 0.1), dt, WALK_V) || m.t > 2.5) {
        m.level = 1;
        next('lean');
        // (not a sound beside somebody asleep)
        if (!m.hush) sfx.neigh(1.15, 0.45);
        count('lean');
      }
      if (!m) return;
      girl.view = 'side';
      girl.face = s;
    } else if (m.act === 'lean') {
      uni.face = -s;
      const k = m.level;
      pose((flip(5) ? 'rub' : 'lean') + k);
      scratch(true);
      girl.scratch = flip(5);
      if (flip(5) !== m.was) {
        m.was = flip(5);
        if (m.was) sfx.swish(0.5);
      }
      // (she gives way a little, and leans back against it)
      const want = [0, 0.02, 0.06, 0.12][k] * s;
      girl.lean = (girl.lean || 0) + (want - (girl.lean || 0)) * Math.min(1, dt * 8);
      uni.lean = (uni.lean || 0) + ([0, 0, 0.03, 0.07][k] * s - (uni.lean || 0)) * Math.min(1, dt * 8);
      if (m.more && m.t > PET) {
        m.more--;
        m.t = 0;
        if (k < 3) {
          m.level++;
          count('harder');
          if (!m.hush) sfx.neigh(1.1 - k * 0.06, 0.3);
        } else {
          m.to = aside(s);
          if (m.to) next('aside');
        }
      } else if (m.t > (k === 1 ? 2.6 : 1.8)) {
        // (no more scratching: it stands up straight again, bit by bit)
        m.t = k === 1 ? 0 : 1.3;
        if (--m.level < 1) end();
      }
    } else if (m.act === 'aside') {
      // she must step away...
      scratch(false);
      girl.lean = 0;
      const dx = m.to[0] - girl.x,
        dz = m.to[1] - girl.z,
        d = Math.hypot(dx, dz),
        st = Math.min(d, 2.5 * dt);
      if (d > 0.02) {
        P.move(girl, (dx / d) * st, (dz / d) * st);
        girl.walking = true;
        const { r } = axes();
        girl.dirX = r[0] * s;
        girl.dirZ = r[1] * s;
      }
      girl.view = 'side';
      girl.face = s;
      // ... and there it goes
      pose(m.t < 0.13 ? 'lean3' : 'topple');
      if (m.t > 0.13 && !m.once) {
        m.once = true;
        sfx.squeak();
      }
      uni.lean = s * Math.min(0.2, m.t * 0.6);
      if (m.t < 0.5) {
        const [x, z] = at(uni, -s * 0.5 * dt, 0);
        P.move(uni, x - uni.x, z - uni.z);
      }
      if (m.t > 0.62) {
        next('phew');
        uni.lean = 0;
        sfx.thud(0.5);
        count('topple');
      }
    } else if (m.act === 'phew') {
      pose('phew');
      if (m.t > 0.45 && !m.once) {
        m.once = true;
        sfx.giggle();
      }
      if (m.t > 1.2) end();
    }
  };

  /* ---- the flowers ---- */
  const sniff = dt => {
    if (m.act === 'come') {
      uni.walking = true;
      m.show = null;
      if (go(...m.to, dt, WALK_V) || m.t > 2) next('sniff');
    } else if (m.act === 'sniff') {
      uni.face = m.face;
      pose(flip(4) ? 'sniff2' : 'sniff');
      if (!m.once || (m.t > 0.7 && m.once === 1)) {
        m.once = (m.once || 0) + 1;
        sfx.sniff();
      }
      if (m.t > 1.35) {
        next('nose');
        const col = petalOf(m.c.def, m.c.v);
        nose.set('neus|' + col, petalCard(col));
        m.col = col;
        sfx.pop();
        count('sniff');
      }
    } else if (m.act === 'nose') {
      pose('nose');
      if (m.t > 1.5) next('shake');
    } else if (m.act === 'shake') {
      pose(flip(9) ? 'shake2' : 'shake');
      if (!m.once) {
        m.once = true;
        sfx.swish(2);
      }
      if (m.t > 0.42 && nose.on()) {
        const p = uni.point(babyHeadPoint(203, 100, uni.frame), 0.05);
        P.confetti(p.x, p.y, p.z, [m.col], 6, undefined, 1.2);
        nose.off();
      }
      if (m.t > 0.75) m.more ? ((m.more = 0), next('sniff')) : end();
    }
  };

  /* ---- somebody asleep ---- */
  function toTip(f) {
    const h = ground(uni),
      s0 = Math.sign(sideOf(uni, f)) || 1,
      w = f.W * 0.5 + 0.5;
    // (past them to the other side, or before them, or just nearer)
    for (const [r, b] of [
      [-s0 * w, -0.4],
      [s0 * 0.25, -0.75],
      [-s0 * 0.4, -0.75],
      [s0 * w, -0.3],
      [s0 * w, -0.75],
      [-s0 * w, -0.9],
      [s0 * 0.7, -0.95],
      [-s0 * 0.7, -0.95],
      [-s0 * w, 0.3],
      [s0 * w, 0.3]
    ]) {
      const to = at(f, r, b);
      if (far(uni, ...to) < 0.5 || far(girl, ...to) < 0.5 || others(...to, 0.45, [f])) continue;
      if (clear(uni.x, uni.z, ...to, h)) return (m = { kind: 'tip', act: 'tip', t: 0, f, to, home: [uni.x, uni.z] });
    }
    // (no room by them: to the other side of her, and back)
    for (const b of [0.6, -0.6]) {
      const to = at(girl, -Math.sign(sideOf(uni, girl) || 1) * 0.85, b * 0.5),
        way = at(girl, 0, b);
      if (clear(uni.x, uni.z, ...way, h) && clear(...way, ...to, h))
        return (m = { kind: 'tip', act: 'tip', t: 0, f, to, way, home: [uni.x, uni.z] });
    }
    return null;
  }
  const tip = dt => {
    if (m.act === 'tip' || m.act === 'back') {
      m.pace = (m.pace || 0) + dt;
      const i = Math.floor(m.pace * 5) % 4;
      if (i !== m.was) {
        m.was = i;
        if (i % 2) sfx.tick();
      }
      pose('tip' + (i + 1));
      const to = m.act === 'back' ? m.home : m.way || m.to;
      if (go(...to, dt, TIP_V) || m.t > 5) {
        m.stuck = 0;
        if (m.act === 'back') return end();
        if (m.way) return (m.way = null);
        next('look');
        count('tiptoe');
      }
    } else if (m.act === 'freeze') {
      pose('freeze');
      if (m.t > 0.9) next(m.then);
    } else if (m.act === 'look') {
      uni.face = Math.sign(sideOf(m.f, uni)) || uni.face;
      pose('freeze');
      if (m.t > 1.1) next('back');
    }
  };

  /* ---- the water: who is that in there? ---- */
  // (the picture in the water is her own drawing from her chest on, laid flat on the water before her: a mirror under her
  //  hooves, as the camera would see it. It takes her coat and what she wears, for it is made from the drawing she shows)
  const X0 = 112;
  let glass = null,
    rings = [];
  const mirror = () => {
    if (glass) return glass;
    const cv = document.createElement('canvas');
    cv.width = (220 - X0) * 2;
    cv.height = 400;
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0),
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        color: '#a9d3e2',
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -8
      })
    );
    mesh.matrixAutoUpdate = false;
    mesh.userData.live = true;
    mesh.raycast = () => {};
    mesh.renderOrder = 3;
    mesh.visible = false;
    P.scene.add(mesh);
    return (glass = { cv, map, mesh, shows: null, k: 0 });
  };
  /** the picture in the water: `name` the pose, k how clear (0..1), sway how much it trembles */
  const reflect = (name, k, sway = 0) => {
    const q = mirror();
    q.k = k;
    q.mesh.visible = k > 0.02;
    if (k <= 0.02) return;
    if (q.shows !== name) {
      q.shows = name;
      const g = q.cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, q.cv.width, q.cv.height);
      g.setTransform(2, 0, 0, 2, -X0 * 2, 0);
      g.colour = true;
      (uni.spec.draw || FIGS.baby.draw)(g, babyPose(name));
      // (it fades out where the bank begins)
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      const f = g.createLinearGradient(0, 0, 70, 0);
      f.addColorStop(0, 'rgba(0,0,0,0)');
      f.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = f;
      g.fillRect(0, 0, q.cv.width, q.cv.height);
      g.globalCompositeOperation = 'source-over';
      q.map.needsUpdate = true;
    }
    const { r } = axes(),
      n = nearer(uni),
      cot = steep(),
      s = uni.face,
      W = ((220 - X0) / uni.w) * uni.W * (1 + sway * 0.12),
      L = uni.H * cot,
      off = (X0 / uni.w - 0.5) * uni.W * s,
      [x0, z0] = at(uni, off, 0),
      l0 = Math.max(0, m.h - m.w) * cot,
      [x, z] = [x0 + n[0] * l0, z0 + n[1] * l0],
      e = q.mesh.matrix.elements;
    q.mesh.material.opacity = 0.85 * k;
    // columns: along the water to where she faces, along it towards us, up; and the spot (sway: sheared, as water does)
    e[0] = r[0] * s * W;
    e[1] = 0;
    e[2] = r[1] * s * W;
    e[4] = n[0] * L + r[0] * sway * 0.18;
    e[5] = 0;
    e[6] = n[1] * L + r[1] * sway * 0.18;
    e[8] = 0;
    e[9] = 1;
    e[10] = 0;
    e[12] = x;
    e[13] = m.w + 0.09;
    e[14] = z;
    q.mesh.matrixWorldNeedsUpdate = true;
  };
  const ring = () => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#f6fbf8', transparent: true, depthWrite: false })
    );
    const [x, z] = at(uni, uni.face * 0.4, 0),
      n = nearer(uni),
      l = (Math.max(0, m.h - m.w) + 0.3 * uni.H) * steep();
    mesh.position.set(x + n[0] * l, m.w + 0.1, z + n[1] * l);
    mesh.scale.setScalar(0.05);
    mesh.renderOrder = 4;
    mesh.userData.live = true;
    mesh.raycast = () => {};
    P.scene.add(mesh);
    rings.push({ mesh, t: 0 });
  };
  const stepRings = dt => {
    for (const q of rings) {
      q.t += dt;
      q.mesh.scale.setScalar(0.05 + q.t * 0.42);
      q.mesh.material.opacity = Math.max(0, 0.8 * (1 - q.t / 1.1));
      if (q.t > 1.1) {
        P.scene.remove(q.mesh);
        q.mesh.geometry.dispose();
        q.mesh.material.dispose();
      }
    }
    rings = rings.filter(q => q.t <= 1.1);
  };
  const water = dt => {
    const still = Math.sin(m.t * 5) * 0.12;
    if (m.act === 'come') {
      uni.walking = true;
      m.show = null;
      if (go(...m.to, dt, WALK_V) || m.t > 2) next('peer');
    } else if (m.act === 'peer') {
      uni.face = m.face;
      pose('peer');
      reflect('peer', Math.min(1, m.t * 2.5), still);
      if (m.t > (m.again ? 1.0 : 1.25)) {
        if (m.again) return next('touch');
        next('start');
        sfx.squeak();
        count('startle');
      }
    } else if (m.act === 'start') {
      // back it jumps; and so does the other one
      pose('start');
      reflect('start', Math.max(0, 1 - m.t * 4), 0.5);
      if (m.t < 0.16) {
        const [x, z] = at(uni, -m.face * 2.4 * dt, 0);
        P.move(uni, x - uni.x, z - uni.z);
      }
      uni.hop = 0;
      if (m.t > 0.95) next('creep');
    } else if (m.act === 'creep') {
      m.pace = (m.pace || 0) + dt;
      pose('tip' + ((Math.floor(m.pace * 5) % 4) + 1));
      if (go(...m.to, dt, 0.5) || m.t > 2) {
        m.again = true;
        m.stuck = 0;
        next('peer');
      }
    } else if (m.act === 'touch') {
      // a kiss for whoever that is, and the picture goes to pieces in rings
      pose('sniff');
      if (m.t > 0.2 && !m.once) {
        m.once = 1;
        ring();
        sfx.blub();
        count('kiss');
      }
      if (m.t > 0.5 && m.once === 1) {
        m.once = 2;
        ring();
      }
      reflect(
        'sniff',
        m.t < 0.2 ? 1 : Math.max(0, 0.9 - (m.t - 0.2) * 0.9),
        m.t < 0.2 ? still : Math.sin(m.t * 22) * 0.8
      );
      if (m.t > 1.2) end();
    }
  };

  /** nowhere to stand beside her: it shakes its mane at her */
  const nod = () => {
    uni.face = Math.sign(sideOf(girl, uni)) || uni.face;
    pose(flip(6) ? 'shake2' : 'nose');
    if (!m.once) {
      m.once = true;
      if (!sleeper()) sfx.neigh(1.1, 0.5);
    }
    if (m.t > 0.8) end();
  };
  const DO = { lean, sniff, tip, water, nod };

  uni.act = () => {
    if (m && m.show != null) uni.setFrame(m.show, 'side');
  };
  const ok = () => P.can() && far(uni, girl.x, girl.z) < 3.2 && Math.abs((uni.y || 0) - (girl.y || 0)) < 0.4;
  return {
    /** these are not there any more (their island went) */
    forget(gone) {
      for (const f of gone) dozed.delete(f);
    },
    /** a tap on it: true if this answered it */
    tap() {
      if (!ok()) {
        end();
        return false;
      }
      if (m) {
        if (m.kind === 'lean' && m.act !== 'phew') m.more = Math.min(3, m.more + 1);
        else if (m.kind === 'sniff') m.act === 'nose' && m.t > 0.3 ? next('shake') : (m.more = 1);
        else if (m.kind === 'water' && m.again) {
          // (a tap behind it while it looks so closely: another fright)
          m.again = false;
          next('start');
          sfx.squeak();
          count('startle');
        } else if (m.kind === 'tip' && (m.act === 'tip' || m.act === 'back')) {
          m.then = m.act;
          next('freeze');
          count('freeze');
        }
        return true;
      }
      P.stop();
      const f = sleeper();
      if (!(f && toTip(f))) {
        const c = !f && flower(),
          w = !f && !c && shore();
        if (w) m = { kind: 'water', act: 'come', t: 0, ...w };
        else if (c) m = { kind: 'sniff', act: 'come', t: 0, ...c };
        else toLean();
      }
      uni.playful = true;
      return true;
    },
    end,
    leaning: () => m?.kind === 'lean' && m.act === 'lean',
    glass: () => glass, // (for tests)
    /** (for tests) what a tap would find where they are */
    finds: () => ({ sleeper: sleeper()?.name || null, flower: flower()?.c.kind || null, shore: shore() }),
    state: () => ({
      kind: m?.kind || null,
      act: m?.act || null,
      level: m?.level || 0,
      frame: uni.frame,
      counts: { ...counts }
    }),
    /** every frame, after she has moved: true while the unicorn is this file's */
    step(dt) {
      clock += dt;
      watchSleep();
      if (m) {
        m.t += dt;
        // (she goes: over, at once)
        if (!ok() || girl.walking || P.left()) end();
        else DO[m.kind](dt);
      }
      if (m || apart > 0) {
        apart = m ? 0.8 : apart - dt;
        uni.with = girl;
      } else if (uni.with === girl) uni.with = null;
      nose.step();
      if (rings.length) stepRings(dt);
      return !!m;
    }
  };
}
