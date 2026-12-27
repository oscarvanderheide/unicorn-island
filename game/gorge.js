// The meadow's way into the mountains (docs/islands/wei-east-plan.md; Oscar, 2026-12-22: "when we progress east from the
// farmland, there are mountains with like a very narrow path with water, and we have to cross it with the stepping stones
// ... maybe something that we exit through the waterfall in the narrow passage"). Everything thinks in the set's measure.
//   hopWay     a row of stones (or rock pillars) she hops along: a floor along the row, and between two stones she is up in
//              the air: whoever crosses it, the girls, the egg, the unicorn, the lamb, leaps from the middle of one stone to the
//              middle of the next (`cross`), and never stands or floats between two of them. Each stone she lands on dips; the gorge's stones each sing a note,
//              and walked in order they play a tune (Claude's)
//   curtain    water pouring off a rock arch over the gorge, in running sheets. Where she walks through, it is drawn aside
//              like a curtain, and stays open until the camera has come through after her
import { THREE, paper, slab, card, circlePts, whiteEdge, rng, facet, clamp } from './kit.js';

/** a hop along `stones` ([x, z, r] each, in order), at height y. o: { floor: true (lay the way as a floor), band (the
 *  floor only near its own height: over a drop), notes ([freq] per stone: it sings when she lands), mats: [top, side],
 *  up ([metres] per stone: how much higher or lower than y its top is), still (true: it does not dip under her, a rock),
 *  seed, depth, bank (how far beyond its first and last stone she leaps from and to: the row lies in water), hop (how high she must leap), draw (false: the set draws them), wet ((x, z) => over water there), skip (which not to draw: the ends of a row that start on a ledge) }. Gives back { step(), state(), stones } */
export function hopWay(S, stones, y, o = {}) {
  const { girl, sfx } = S,
    root = S.root,
    R = o.width || 0.8,
    [ox, oz] = S.at([0, 0]);
  const top = o.mats ? o.mats[0] : paper('#d9d2c4'),
    side = o.mats ? o.mats[1] : paper('#bdb6c9');
  const st = stones.map(([x, z, r], i) => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x, 0, z);
    root.add(g);
    if (o.draw !== false && !(o.skip || []).includes(i)) {
      g.add(slab(circlePts(r, (o.seed || 700) + i, 16), y, o.depth ?? 0.12, top, side));
      S.glue(g);
    }
    return { g, x, z, r, dip: 0 };
  });
  // the way: a strip along the row, as wide as a stone (a floor, so she can only go along it)
  const path = [];
  {
    const L = [],
      Rt = [];
    st.forEach((s, i) => {
      const a = st[Math.max(0, i - 1)],
        b = st[Math.min(st.length - 1, i + 1)],
        dx = b.x - a.x,
        dz = b.z - a.z,
        l = Math.hypot(dx, dz) || 1,
        nx = -dz / l,
        nz = dx / l,
        w = Math.max(R / 2, s.r * 0.85);
      // (the ends reach a little past the first and last stone, onto the land)
      const ex = i === 0 ? (-dx / l) * (o.reach ?? 0.4) : i === st.length - 1 ? (dx / l) * (o.reach ?? 0.4) : 0,
        ez = i === 0 ? (-dz / l) * (o.reach ?? 0.4) : i === st.length - 1 ? (dz / l) * (o.reach ?? 0.4) : 0;
      L.push([s.x + ex + nx * w, s.z + ez + nz * w]);
      Rt.push([s.x + ex - nx * w, s.z + ez - nz * w]);
    });
    path.push(...L, ...Rt.reverse());
  }
  const W = st.map(s => [s.x + ox, s.z + oz]),
    UP = st.map((_, i) => (o.up && o.up[i]) || 0);
  if (o.floor !== false) {
    const f = S.floor(y, path, 0, o.band || 0);
    // (level on a stone, and a slope between two that she hops over)
    if (o.up)
      f.fn = (x, z) => {
        let best = null;
        for (let i = 0; i < W.length - 1; i++) {
          const dx = W[i + 1][0] - W[i][0],
            dz = W[i + 1][1] - W[i][1],
            l = Math.hypot(dx, dz),
            t = clamp(((x - W[i][0]) * dx + (z - W[i][1]) * dz) / (l * l), 0, 1),
            d = Math.hypot(x - W[i][0] - dx * t, z - W[i][1] - dz * t);
          if (!best || d < best.d) best = { d, i, t, l };
        }
        const { i, t, l } = best,
          a = st[i].r / l,
          k = clamp((t - a) / (1 - a - st[i + 1].r / l), 0, 1);
        return y + UP[i] + (UP[i + 1] - UP[i]) * k * k * (3 - 2 * k);
      };
  }
  let sung = 0,
    tune = 0;
  /* ---- the leaps ---- */
  // how far along the row each stone is
  const AT = [0];
  for (let i = 1; i < W.length; i++) AT.push(AT[i - 1] + Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]));
  const LAST = W.length - 1,
    // the banks, one leap from the first stone and from the last (none: the row's ends lie on land)
    BANK = o.bank || 0,
    spot = i => {
      if (i >= 0 && i <= LAST) return W[i];
      const [a, b] = i < 0 ? [W[1], W[0]] : [W[LAST - 1], W[LAST]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return b.map((v, c) => v + ((v - a[c]) / l) * BANK);
    };
  /** [how far along the row a place is (less than 0: before it), how far beside it] */
  const on = (x, z) => {
    let best = null;
    for (let i = 0; i < LAST; i++) {
      const [ax, az] = W[i],
        dx = W[i + 1][0] - ax,
        dz = W[i + 1][1] - az,
        l = AT[i + 1] - AT[i];
      let t = ((x - ax) * dx + (z - az) * dz) / (l * l);
      if (i > 0) t = Math.max(0, t);
      if (i < LAST - 1) t = Math.min(1, t);
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (!best || d < best[1]) best = [AT[i] + t * l, d];
    }
    return best;
  };
  const leaps = new Map(); // who is in the air, or lands: { a, b, from, to, t, long, rest, up, side, seen }
  let clock = 0,
    foot = 0;
  const drop = f => {
    leaps.delete(f);
    f.lift = 0;
    f.lean = 0;
    f.stride = undefined;
    f.pose.scale.y = 1;
  };
  const leap = (f, from, to, q) => {
    const a = [f.x, f.z],
      b = spot(to),
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    f.dirX = (b[0] - a[0]) / d;
    f.dirZ = (b[1] - a[1]) / d;
    f.hop = f.hopV = 0;
    foot = 1 - foot;
    leaps.set(f, {
      a,
      b,
      from,
      to,
      t: 0,
      long: (q.long || 0.36) * Math.sqrt(Math.max(0.5, d)),
      rest: q.rest ?? 0.08,
      up: Math.max(q.up || 0.24, o.hop || 0),
      side: q.side || 0,
      tip: q.tip || 0,
      // (the drawing of her widest step, the other leg first every time)
      stride: foot ? 3 : 9,
      seen: clock
    });
  };
  const fly = (f, dt) => {
    const q = leaps.get(f),
      was = q.t;
    q.t += dt;
    q.seen = clock;
    const u = Math.min(1, q.t / q.long),
      arc = 4 * u * (1 - u);
    f.x = q.a[0] + (q.b[0] - q.a[0]) * u - f.dirZ * q.side * arc;
    f.z = q.a[1] + (q.b[1] - q.a[1]) * u + f.dirX * q.side * arc;
    f.lift = q.up * arc;
    // (on four legs: its nose up as it goes, down as it lands)
    if (q.tip) f.lean = -(Math.sign(f.dirX) || 1) * q.tip * Math.cos(u * Math.PI) * Math.min(1, u * 6, (1 - u) * 6);
    f.walking = u < 1;
    f.stride = u < 1 ? q.stride : undefined;
    if (was < q.long && u >= 1) {
      if (q.to >= 0 && q.to <= LAST) land(q.to, f === girl);
      else if (f === girl) sfx.hop();
    }
    // (she gives a little where she lands)
    const k = u < 1 ? 0 : Math.min(1, (q.t - q.long) / Math.max(0.01, q.rest));
    f.pose.scale.y = 1 - 0.1 * Math.sin(k * Math.PI);
    if (k >= 1) drop(f);
  };
  function land(i, hers) {
    const s = st[i];
    s.dip = o.still ? 0 : 1;
    if (hers) {
      if (o.notes) {
        sung++;
        sfx.note(o.notes[i % o.notes.length]);
        // (in order from the start: the tune; any other way round it starts again)
        tune = i === tune ? tune + 1 : i === 0 ? 1 : tune;
        if (tune === st.length) {
          tune = 0;
          o.done?.();
        }
      } else sfx.hop();
    }
    if (hers || !o.still)
      S.confetti(W[i][0], y + UP[i] + 0.06, W[i][1], o.drops || ['#bfe3ea', '#f6efe2'], hers ? 5 : 3, undefined, 1.2);
  }
  // the stone somebody is on, or comes down on
  const stoneOf = f => {
    const q = leaps.get(f);
    if (q) return q.to;
    if (Math.abs((f.y || 0) - y) > 0.6) return null;
    const i = W.findIndex(([x, z]) => Math.hypot(x - f.x, z - f.z) < 0.45);
    return i < 0 ? null : i;
  };
  /** one frame of somebody's way to `goal` ([x, z] in the world, or null: nowhere). true: the row has them (in the air, or
   *  waiting on a stone); 'here': on the stone nearest to the goal; null: they are not on the row, or walk on from its end on
   *  their own feet. q: { long, rest (seconds in the air and on a stone), up (how high), tip (how far a four-legged one tips), after (whom they follow: never on
   *  that one's stone) } */
  const cross = (f, goal, dt, q = {}) => {
    if (leaps.has(f)) {
      fly(f, dt);
      return true;
    }
    if (Math.abs((f.y || 0) - y) > 0.6) return null;
    const [s, d] = on(f.x, f.z);
    if (d > (s < 0 || s > AT[LAST] ? 0.9 : R) || s < -Math.max(0.3, BANK) || s > AT[LAST] + Math.max(0.3, BANK))
      return null;
    const to = goal ? on(goal[0], goal[1])[0] - s : 0,
      dir = Math.sign(to),
      // (the row's ends are land: there they walk)
      land0 = s < (BANK ? -0.45 : 0.3),
      land1 = s > AT[LAST] - (BANK ? -0.45 : 0.3);
    let near = 0;
    for (let i = 1; i <= LAST; i++) if (Math.abs(AT[i] - s) < Math.abs(AT[near] - s)) near = i;
    if (land0 || land1) {
      const first = land0 ? (BANK ? 0 : 1) : BANK ? LAST : LAST - 1;
      // (only for somebody who goes over it, not past it)
      if (dir !== (land0 ? 1 : -1) || Math.abs(to) < 0.5 || (land0 ? s + to < -0.45 : s + to > AT[LAST] + 0.45))
        return null;
      if (q.after && stoneOf(q.after) === first) return null;
      leap(f, land0 ? -1 : LAST + 1, first, q);
      fly(f, dt);
      return true;
    }
    const off = Math.hypot(W[near][0] - f.x, W[near][1] - f.z) > 0.25;
    // (whom they follow comes back to this very stone: they change places)
    if (q.after && !off && stoneOf(q.after) === near) {
      const back = leaps.get(q.after)?.from ?? (near > 0 ? near - 1 : near + 1);
      leap(f, near, Math.max(BANK ? -1 : 0, Math.min(LAST + (BANK ? 1 : 0), back)), { ...q, side: 0.3 });
      fly(f, dt);
      return true;
    }
    let next = near;
    if (Math.abs(to) > 0.5) {
      next = off && (AT[near] - s) * dir > 0.3 ? near : near + dir;
      // (off the end only for somebody who goes on from there)
      if ((next < 0 || next > LAST) && !BANK) return null;
    } else if (!off) return goal ? 'here' : true;
    if (q.after && next !== near && stoneOf(q.after) === next) return true;
    leap(f, near, next, q);
    fly(f, dt);
    return true;
  };
  // a place over the row, or where the leaps on and off it begin and end: a corner of a walk there is nothing to stop at
  const over = (x, z) => {
    const [s, d] = on(x, z),
      e = Math.max(0.3, BANK);
    return s > -e && s < AT[LAST] + e && d < (s < 0 || s > AT[LAST] ? 0.9 : R);
  };
  S.hops({
    cross,
    over: (f, x, z) => Math.abs((f.y || 0) - y) < 0.6 && over(x, z),
    lift: f => (leaps.has(f) ? f.lift : null)
  });
  return {
    stones: st,
    path,
    cross,
    /** a push along the row keeps her to its middle, bend by bend (S.guide), so a stick held ahead goes from stone to stone
     *  and does not stop at the way's edge; a push across it is her own (into the cave's niche) */
    guide(ix, iz) {
      if ((!ix && !iz) || Math.abs((girl.y || 0) - y) > 0.4) return null;
      let best = null;
      for (let i = 0; i < W.length - 1; i++) {
        const [ax, az] = W[i],
          dx = W[i + 1][0] - ax,
          dz = W[i + 1][1] - az,
          l = Math.hypot(dx, dz),
          t = ((girl.x - ax) * dx + (girl.z - az) * dz) / (l * l),
          k = clamp(t, 0, 1),
          d = Math.hypot(girl.x - ax - dx * k, girl.z - az - dz * k);
        if (!best || d < best.d) best = { t, d, ax, az, dx, dz, ux: dx / l, uz: dz / l };
      }
      if (best.d > 0.7) return null;
      const s = ix * best.ux + iz * best.uz;
      if (Math.abs(s) < 0.6) return null;
      // (to the middle of the way a little ahead)
      const k = best.t + Math.sign(s) * 0.45;
      const px = best.ax + best.dx * k - girl.x,
        pz = best.az + best.dz * k - girl.z,
        n = Math.hypot(px, pz) || 1,
        m = Math.hypot(ix, iz);
      return [(px / n) * m, (pz / n) * m];
    },
    state: () => ({
      sung,
      tune,
      stone: stoneOf(girl),
      up: [...leaps.keys()].map(f => f.kid || f.name),
      at: st.map(s => [s.x, s.z]),
      wet: [girl, S.uni].map(q => !!o.wet?.(q.x - ox, q.z - oz))
    }),
    step({ dt }) {
      clock++;
      // (taken out of the air by something else, a film or a landing elsewhere)
      for (const [f, q] of leaps) if (clock - q.seen > 3) drop(f);
      for (const s of st) {
        if (s.dip > 0) s.dip = Math.max(0, s.dip - dt * 3);
        s.g.position.y = -0.05 * Math.sin(s.dip * Math.PI);
      }
    }
  };
}

/** falling water, drawn: long streaks of white and pale blue over a clear blue, one picture for every fall and flume. It
 *  repeats both ways, so sliding it (`run`) makes the water run; it slides in steps, as everything of paper here moves */
let waterTex = null;
export function runningWater() {
  if (waterTex) return waterTex;
  const c = document.createElement('canvas'),
    R = rng(4877);
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#8fd0e2';
  g.fillRect(0, 0, 256, 256);
  const streak = (col, n, w0, w1, l0, l1) => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = R() * 256,
        y = R() * 256,
        l = l0 + R() * (l1 - l0);
      g.lineWidth = w0 + R() * (w1 - w0);
      // (drawn a sheet higher, lower and to both sides too, so the picture has no seam)
      for (const dx of [-256, 0, 256])
        for (const dy of [-256, 0, 256]) {
          g.beginPath();
          g.moveTo(x + dx, y + dy);
          g.lineTo(x + dx, y + dy + l);
          g.stroke();
        }
    }
  };
  streak('#6fbdd6', 16, 5, 13, 60, 150);
  streak('#b9e4ee', 22, 4, 11, 50, 140);
  streak('#ffffff', 20, 3, 8, 30, 110);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return (waterTex = t);
}
/** the paper it is printed on: it glows a little of itself, so in a rock's shadow it stays water and not grey card */
export const waterPaper = (o = {}) => {
  const map = o.map || runningWater();
  return new THREE.MeshStandardMaterial({
    map,
    emissive: '#ffffff',
    emissiveMap: map,
    emissiveIntensity: 0.38,
    roughness: 0.8,
    side: THREE.DoubleSide,
    transparent: !!o.clear,
    opacity: o.clear || 1
  });
};

/** o.others: () => [figures that go through it on their own]
 *  water pouring off an arch over a passage: sheets of running water hanging in the plane x = px from z0 to z1, y from y0
 *  (the water) to y1 (the arch's underside). It is drawn aside while she passes and
 *  until the camera, behind her, is through it too */
export function curtain(S, px, z0, z1, y0, y1, o = {}) {
  const { girl, sfx } = S,
    root = S.root,
    [ox, oz] = S.at([0, 0]),
    g = new THREE.Group(),
    map = runningWater(),
    white = paper('#fbfdfc', { extra: { emissive: '#dff2f7', emissiveIntensity: 0.35 } }),
    H = y1 - y0,
    W = z1 - z0;
  g.userData.live = true;
  // (she walks through the water, footing.js)
  g.userData.walkIn = true;
  root.add(g);
  // two layers: a full one behind, a looser one before it that hangs a little further out and ends higher, ragged
  const sheets = [];
  for (const [layer, n, dx, clear] of [
    [0, 9, 0, 0],
    [1, 6, -0.13, 0.82]
  ]) {
    const mat = waterPaper({ clear });
    for (let i = 0; i < n; i++) {
      const w = (W / n) * (layer ? 0.62 : 1.12),
        z = z0 + ((i + 0.5) * W) / n + (layer ? 0.09 * Math.sin(i * 2.3) : 0),
        h = H - (layer ? 0.25 + 0.5 * ((i * 0.37) % 1) : 0),
        geo = new THREE.PlaneGeometry(w, h, 4, 8),
        pos = geo.attributes.position,
        uv = geo.attributes.uv;
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k),
          y = pos.getY(k) + h / 2,
          fall = y / h;
        // (it leaps out from the lip and falls: bulging towards the gorge near the top; the bottom edge cut in waves)
        pos.setZ(k, -0.2 * Math.sqrt(1 - fall * 0.98) - 0.03 * Math.cos((x / w) * 6.283));
        if (fall < 0.01 && layer) pos.setY(k, pos.getY(k) + 0.16 * Math.abs(Math.sin((x / w) * 5)));
        uv.setXY(k, (z + x) / 1.7 + layer * 0.37, (y + (layer ? 0.7 : 0)) / 2.4);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.rotation.y = Math.PI / 2;
      m.position.set(px + dx, y1 - h / 2 + 0.06, z);
      m.receiveShadow = true;
      if (layer) m.renderOrder = 2;
      g.add(m);
      sheets.push({ m, z, open: 0 });
    }
  }
  // the white lip where it goes over the edge, and the foam where it lands: heaps of round white paper that well up
  const foam = [];
  const puff = (x, y, z, r, k) => {
    const f = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(r, 1)), white);
    f.position.set(x, y, z);
    g.add(f);
    foam.push({ f, y, k, z, r });
  };
  for (let i = 0; i < 11; i++) puff(px - 0.12, y1 + 0.02, z0 + ((i + 0.5) * W) / 11, 0.13 + (i % 3) * 0.025, i * 1.9);
  for (let i = 0; i < 16; i++)
    puff(px - 0.36 - ((i * 7) % 5) * 0.09, y0 + 0.05, z0 + ((i + 0.5) * W) / 16, 0.11 + ((i * 5) % 4) * 0.035, i * 2.3);
  // rings going out over the stream from its foot
  const rings = [0, 1, 2].map(i => {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.93, 1, 28, 1, Math.PI / 2, Math.PI),
      new THREE.MeshBasicMaterial({ color: '#e9f7fa', transparent: true, opacity: 0.6, depthWrite: false })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.set(px - 0.45, y0 + 0.025, (z0 + z1) / 2);
    g.add(r);
    return { r, k: i / 3 };
  });
  // (who else went by it last on which side)
  const sides = new Map();
  let t = 0,
    side = null,
    through = 0,
    shake = 0,
    open = 0;
  return {
    state: () => ({ through, open: +open.toFixed(2) }),
    step({ dt }) {
      t += dt;
      // (twelve pictures a second, like everything that moves here)
      map.offset.y = ((Math.floor(t * 12) / 12) * 0.95) % 1;
      const gx = girl.x - ox,
        gz = girl.z - oz,
        mid = (z0 + z1) / 2,
        half = W / 2,
        [cx, cz] = S.camAt(),
        camX = cx - ox,
        inIt = gz > z0 - 0.3 && gz < z1 + 0.3,
        // (she is about to go through, or she is through and the camera is still on its way)
        between = (gx - px) * (camX - px) < 0 && Math.abs(camX - px) < 7 && Math.abs(gx - px) < 8,
        others = (o.others?.() || []).filter(
          f => f.z - oz > z0 - 0.3 && f.z - oz < z1 + 0.3 && Math.abs(f.x - ox - px) < 1.6
        ),
        want =
          others.length || (inIt && Math.abs(gx - px) < 1.5) || between || Math.hypot(camX - px, cz - oz - mid) < 1.6
            ? 1
            : 0;
      open += (want - open) * Math.min(1, dt * (want ? 6 : 1.6));
      // to both sides, like a curtain: the sheets crowd together against the rock
      for (const s of sheets) {
        const q = s.z - mid,
          k = Math.min(1, Math.abs(q) / half);
        s.m.position.z = mid + (q < 0 ? -1 : 1) * half * (k + (0.8 + 0.2 * k - k) * open);
        s.m.scale.x = 1 - 0.62 * open;
      }
      for (const { f, y, k, r } of foam) {
        const q = Math.sin(Math.floor(t * 12) * 0.55 + k);
        f.position.y = y + 0.05 * q;
        f.scale.setScalar(1 + 0.16 * q);
        f.rotation.y = k + r * 9;
      }
      for (const q of rings) {
        const k = (t * 0.35 + q.k) % 1;
        q.r.scale.setScalar(0.35 + k * 0.95);
        q.r.material.opacity = 0.6 * (1 - k);
      }
      // through it: a splash, and she shakes herself dry
      const now = gx < px ? -1 : 1;
      if (side !== null && now !== side && inIt && !S.playing()) {
        through++;
        sfx.splash();
        S.confetti(girl.x, (girl.y || 0) + 0.9, girl.z, ['#bfe3ea', '#d6eef2', '#ffffff'], 16, undefined, 1.6);
        shake = 1.5;
      }
      side = now;
      for (const f of others) {
        const s = f.x - ox < px ? -1 : 1;
        if (sides.has(f) && sides.get(f) !== s) {
          sfx.splash();
          S.confetti(f.x, (f.y || 0) + 0.6, f.z, ['#bfe3ea', '#d6eef2', '#ffffff'], 10, undefined, 1.4);
        }
        sides.set(f, s);
      }
      for (const f of sides.keys()) if (!others.includes(f)) sides.delete(f);
      if (shake > 0) {
        shake -= dt;
        if (shake < 0.7) girl.lean = Math.sin(shake * 40) * 0.08 * (shake / 0.7);
        if (shake <= 0) girl.lean = 0;
      }
    }
  };
}

/** a dark mouth in a rock face: an arch of dark paper standing at (x, z), facing +z (or turned `yaw` from there), w wide
 *  and h high, with a rim */
export function caveMouth(S, x, y, z, w, h, yaw = 0) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (i / 14);
    pts.push([Math.cos(a) * (w / 2), h - (w / 2) * (1 - Math.sin(a)) * 0.9]);
  }
  const arch = [[w / 2, 0], ...pts, [-w / 2, 0]];
  const rim = card(
    arch.map(([px, py]) => [px * 1.18, py * 1.1]),
    0.02,
    paper('#8d8388')
  );
  rim.position.set(x, y, z);
  S.root.add(rim);
  const hole = card(arch, 0.02, paper('#3d3550'), whiteEdge);
  hole.position.set(x + 0.02 * Math.sin(yaw), y, z + 0.02 * Math.cos(yaw));
  rim.rotation.y = hole.rotation.y = yaw;
  S.root.add(hole);
  return hole;
}
