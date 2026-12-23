// The meadow's way into the mountains (docs/islands/wei-east-plan.md; Oscar, 2026-12-22: "when we progress east from the
// farmland, there are mountains with like a very narrow path with water, and we have to cross it with the stepping stones
// ... maybe something that we exit through the waterfall in the narrow passage"). Everything thinks in the set's measure.
//   hopWay     a row of stones (or rock pillars) she hops along: a floor along the row, and between two stones she is up in
//              the air, a hop as high as the gap is wide. Each stone she lands on dips; the gorge's stones each sing a note,
//              and walked in order they play a tune (Claude's)
//   curtain    water pouring off a rock arch over the gorge, in running sheets. Where she walks through, it parts round her,
//              water falls over the whole picture, and when it is gone the camera stands on the other side (waterWipe)
import { THREE, paper, slab, card, circlePts, whiteEdge, rng, facet, clamp } from './kit.js';

/** a hop along `stones` ([x, z, r] each, in order), at height y. o: { floor: true (lay the way as a floor), band (the
 *  floor only near its own height: over a drop), notes ([freq] per stone: it sings when she lands), mats: [top, side],
 *  seed, depth, draw (false: the set draws them), skip (which not to draw: the ends of a row that start on a ledge) }. Gives back { step(), state(), stones } */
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
    return { g, x, z, r, dip: 0, on: false };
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
  if (o.floor !== false) S.floor(y, path, 0, o.band || 0);
  let sung = 0,
    tune = 0,
    hopping = false;
  const W = st.map(s => [s.x + ox, s.z + oz]);
  // where along the row she is: [the stone she stands on or null, the hop's height 0..1]
  const where = () => {
    let best = null;
    for (let i = 0; i < W.length - 1; i++) {
      const [ax, az] = W[i],
        [bx, bz] = W[i + 1],
        dx = bx - ax,
        dz = bz - az,
        l2 = dx * dx + dz * dz,
        t = Math.max(0, Math.min(1, ((girl.x - ax) * dx + (girl.z - az) * dz) / l2)),
        d = Math.hypot(girl.x - ax - dx * t, girl.z - az - dz * t);
      if (!best || d < best.d) best = { i, t, d, l: Math.sqrt(l2) };
    }
    if (!best || best.d > R) return null;
    const { i, t, l } = best,
      a = st[i].r / l,
      b = 1 - st[i + 1].r / l;
    if (t <= a) return [i, 0];
    if (t >= b) return [i + 1, 0];
    return [null, Math.sin(((t - a) / (b - a)) * Math.PI)];
  };
  return {
    stones: st,
    path,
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
    state: () => ({ sung, tune, stone: st.findIndex(s => s.on) }),
    step({ dt }) {
      const w = !S.playing() && Math.abs((girl.y || 0) - y) < 0.4 ? where() : null;
      if (w) {
        // (a hop as high as the gap is wide: where she is says how high she is)
        girl.lift = w[1] * (o.hop ?? 0.26);
        hopping = true;
      } else if (hopping) {
        hopping = false;
        if (!S.playing()) girl.lift = 0;
      }
      st.forEach((s, i) => {
        const on = !!w && w[0] === i;
        if (on && !s.on) {
          s.dip = 1;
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
          S.confetti(W[i][0], y + 0.06, W[i][1], o.drops || ['#bfe3ea', '#f6efe2'], 5, undefined, 1.2);
        }
        s.on = on;
        if (s.dip > 0) s.dip = Math.max(0, s.dip - dt * 3);
        s.g.position.y = -0.05 * Math.sin(s.dip * Math.PI);
      });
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

/** the wipe as she goes through: sheets of water fall over the whole picture, the camera changes behind them, and they
 *  fall on out of it. Gives back { step(dt) => 'falling' | 'cover' (the first moment nothing of the scene can be seen) |
 *  'leaving' | 'over' }: it goes by the game's clock, so a slow phone never shows the camera's change bare */
export function waterWipe() {
  const el = document.createElement('div');
  el.id = 'waterwipe';
  el.style.cssText = 'position:fixed;inset:-2px;z-index:3;pointer-events:none;overflow:hidden';
  const runs = [],
    N = 9,
    cols = ['#8fd0e2', '#b9e4ee', '#e9f7fa', '#a5dae8'];
  for (let i = 0; i < N; i++) {
    const d = document.createElement('div');
    d.style.cssText = `position:absolute;top:-6%;height:112%;left:${(i * 100) / N - 1}%;width:${100 / N + 2}%;background:linear-gradient(90deg,${cols[i % 4]} 0 34%,#fff 34% 42%,${cols[(i + 1) % 4]} 42% 78%,#dff2f7 78% 86%,${cols[i % 4]} 86%);border-radius:0 0 40% 40%`;
    el.appendChild(d);
    const late = (i * 5) % 4;
    const run = d.animate(
      [{ transform: 'translateY(-115%)' }, { transform: 'translateY(0)', offset: 0.36 }, { transform: 'translateY(0)', offset: 0.6 }, { transform: 'translateY(118%)' }],
      { duration: 860, delay: late * 18, fill: 'both', easing: 'ease-in-out' }
    );
    run.pause();
    runs.push(run);
  }
  document.body.appendChild(el);
  let t = 0,
    covered = false;
  const show = () => runs.forEach(a => (a.currentTime = t));
  show();
  return {
    step(dt) {
      t += Math.min(dt, 0.06) * 1000;
      show();
      if (t > 1000) {
        el.remove();
        return 'over';
      }
      if (t < 390) return 'falling';
      if (covered) return 'leaving';
      covered = true;
      return 'cover';
    }
  };
}

/** water pouring off an arch over a passage: sheets of running water hanging in the plane x = px from z0 to z1, y from y0
 *  (the water) to y1 (the arch's underside). Where she passes, they part. o: { before (dir: 1 east, -1 west; every
 *  frame from when she is through until the water hides the picture: the camera is to stay as it was), out (dir: once,
 *  behind the water: the camera may change) } */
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
  let t = 0,
    side = null,
    through = 0,
    shake = 0,
    wipe = null,
    changed = false;
  return {
    state: () => ({ through, open: sheets.filter(s => s.open > 0.5).length }),
    step({ dt }) {
      t += dt;
      // (twelve pictures a second, like everything that moves here)
      map.offset.y = ((Math.floor(t * 12) / 12) * 0.95) % 1;
      const gx = girl.x - ox,
        gz = girl.z - oz,
        by = Math.abs(gx - px) < 0.8 && gz > z0 - 0.2 && gz < z1 + 0.2;
      for (const s of sheets) {
        const want = by && Math.abs(gz - s.z) < 0.5 ? 1 : 0;
        s.open += (want - s.open) * Math.min(1, dt * (want ? 9 : 2.5));
        const away = s.z < gz ? -1 : 1;
        s.m.position.z = s.z + away * s.open * 0.42;
        s.m.scale.x = 1 - 0.35 * s.open;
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
      // through it: the water falls over the whole picture, and behind that the camera is on the other side; she shakes
      // herself dry
      const now = gx < px ? -1 : 1;
      // (the camera close behind her, on the other side of the curtain still: the water would hang before her)
      const cam = S.camAt()[0] - ox < px ? -1 : 1;
      if (!wipe || changed) g.visible = cam === now;
      if (wipe) {
        const w = wipe.step(dt);
        if (w === 'falling') o.before?.(side);
        else if (w === 'cover') {
          o.out?.(side);
          changed = true;
        }
        else if (w === 'over') wipe = null;
      } else if (side !== null && now !== side && gz > z0 - 0.3 && gz < z1 + 0.3 && !S.playing()) {
        through++;
        side = now;
        sfx.splash();
        wipe = waterWipe();
        changed = false;
        o.before?.(side);
        S.confetti(girl.x, (girl.y || 0) + 0.9, girl.z, ['#bfe3ea', '#d6eef2', '#ffffff'], 16, undefined, 1.6);
        shake = 1.5;
      }
      // (turned round while the water still falls over the picture: that is seen once it is gone)
      if (!wipe) side = now;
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
    paper('#a99fc0')
  );
  rim.position.set(x, y, z);
  S.root.add(rim);
  const hole = card(arch, 0.02, paper('#3d3550'), whiteEdge);
  hole.position.set(x + 0.02 * Math.sin(yaw), y, z + 0.02 * Math.cos(yaw));
  rim.rotation.y = hole.rotation.y = yaw;
  S.root.add(hole);
  return hole;
}
