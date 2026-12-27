// Does everything stand ON the ground? For every upright paper card of every island (figures, trees, plants of a card field,
// standCard, partCard and the cards made elsewhere): where its lowest paper is, against the ground that is drawn under it.
//   cut     its drawing runs off its card, so its foot is cut flat        sunk   its lowest paper is over 0.03 in the ground
//   floats  it is over 0.05 above it                                      side   a rock, a bank or a wall cuts into its side
// A FEET line is something that tests/feet-known.json does not have (meant so, or looked at: a duck on the water, a pot on a table).
//   SETS=bos,wei: only these. KNOWN=write: what there is now is meant. The whole list goes to tests/tmp/feet-<first set>.json
// `sh tests/feet.sh` runs it before an upload (task.sh ship).
const WHY = {
  cut: q => q.cut > 0.03,
  sunk: q => q.deep > 0.03,
  // (somebody walking on rolling ground is a little above it now and then)
  floats: q => q.air > (q.kind === 'figure' ? 0.1 : 0.05),
  side: q => q.side > 0.08
};
export default async function (t) {
  const only = process.env.SETS ? process.env.SETS.split(',') : null,
    fs = await import('node:fs');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&marks&sleep=0&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  await t.ev('__p.open()');
  await t.sleep(1000);
  const names = (await t.ev('__p.dbg.sets().map(s => s.name)')).filter(n => !only || only.includes(n)),
    all = [];
  for (const n of names) {
    const r = await t.ev(`(${measure.toString()})(${JSON.stringify(n)})`);
    if (typeof r === 'string') {
      console.log('FAIL', n, r.slice(0, 600));
      continue;
    }
    all.push(...r.list);
    const c = f => r.list.filter(f).length;
    console.log(`== ${n}: ${r.list.length} stand; in the ground over 0.03: ${c(q => q.deep > 0.03)}, over 0.06: ${c(q => q.deep > 0.06)}; above it over 0.04: ${c(q => q.air > 0.04)}; ${r.ms} ms`);
  }
  fs.mkdirSync('tests/tmp', { recursive: true });
  fs.writeFileSync(`tests/tmp/${process.env.OUT || 'feet'}-${(only || names)[0]}.json`, JSON.stringify(all));
  // how many of a kind are not right, per island: a line of code or a step more or less makes no difference
  const file = 'tests/feet-known.json',
    known = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {},
    found = {};
  for (const q of all)
    for (const [why, wrong] of Object.entries(WHY))
      if (wrong(q)) {
        const name = q.kind === 'figure' || q.kind === 'thing' ? q.who : q.at.split(':')[0];
        (found[`${q.set} ${why} ${q.kind} ${name}`] ??= []).push(q);
      }
  if (process.env.KNOWN === 'write') {
    for (const k of Object.keys(known)) if (names.includes(k.split(' ')[0])) delete known[k];
    for (const [k, l] of Object.entries(found)) known[k] = l.length;
    fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(known).sort()), null, 1) + '\n');
  }
  let n = 0;
  for (const [k, l] of Object.entries(found)) {
    if (l.length <= (known[k] || 0)) continue;
    n++;
    const q = l[0];
    console.log(`FEET ${k}: ${l.length}, known ${known[k] || 0}; one at ${q.x}, ${q.z} (${q.at}): cut ${q.cut}, sunk ${q.deep}, side ${q.side}`);
  }
  console.log(`feet: ${all.length} cards looked at, ${n} new kinds not right on the ground`);
}
function measure(name) {
  const t0 = performance.now(),
    D = __p.dbg,
    s = D.sets().find(q => q.name === name),
    V = D.girl().g.position.constructor,
    r3 = v => Math.round(v * 1000) / 1000,
    feet = new Map(),
    list = [];
  s.root.updateMatrixWorld(true);
  const ox = s.root.position.x,
    oy = s.root.position.y,
    oz = s.root.position.z;
  // the lowest paper of every column of a drawing, 0 (the card's bottom) to 1; null: no paper there
  const profile = (cv, u0, u1, v0, v1, id) => {
    const k = id + '|' + [u0, u1, v0, v1].map(q => q.toFixed(4)).join();
    if (feet.has(k)) return feet.get(k);
    const a = Math.min(u0, u1),
      b = Math.max(u0, u1),
      px = Math.round(a * cv.width),
      py = Math.round((1 - v1) * cv.height),
      w = Math.max(1, Math.round((b - a) * cv.width)),
      h = Math.max(1, Math.round((v1 - v0) * cv.height)),
      d = cv.getContext('2d').getImageData(px, py, w, h).data,
      N = 48,
      out = [];
    for (let i = 0; i < N; i++) {
      const x = Math.min(w - 1, Math.floor(((i + 0.5) / N) * w));
      let low = null;
      for (let y = h - 1; y >= 0; y--)
        if (d[(y * w + x) * 4 + 3] > 128) {
          low = (h - 1 - y) / h;
          break;
        }
      out.push(low);
    }
    if (u0 > u1) out.reverse();
    feet.set(k, out);
    return out;
  };
  // the drawn ground at a spot (the highest flat card or floor there under `top`), and the floor the game thinks is there
  const inside = (P, x, z) => {
    let on = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++)
      if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on;
    return on;
  };
  const A = new V(),
    slabs = (s.slabs || []).map(q => {
      const sh = q.m.geometry.parameters && q.m.geometry.parameters.shapes,
        ring = p => p.map(v => (A.set(v.x, 0, -v.y).applyMatrix4(q.m.matrixWorld), [A.x, A.z]));
      return { box: q.box, m: q.m, shapes: sh ? [].concat(sh).map(o => ({ out: ring(o.getPoints(12)), holes: o.holes.map(h => ring(h.getPoints(12))) })) : null };
    }),
    ground = (x, z, top) => {
      const h = D.heightAt(x, z);
      let g = h !== null && h <= top ? h : -1e9;
      for (const q of slabs) {
        const y = q.box[4] + oy,
          lx = x - ox,
          lz = z - oz;
        if (y <= g || y > top || !q.shapes || lx < q.box[0] || lx > q.box[2] || lz < q.box[1] || lz > q.box[3]) continue;
        if (q.shapes.some(o => inside(o.out, x, z) && !o.holes.some(p => inside(p, x, z)))) g = y;
      }
      return { g, h };
    };
  // the steep faces of everything that is not a card, by the square step they are in
  let looked = 0;
  const steep = new Map(),
    cardy = m => m.material && m.material.map && m.material.alphaTest > 0;
  {
    const T = [new V(), new V(), new V()],
      n = new V(),
      e = new V();
    const take = o => {
      if ((!o.visible && !o.userData.baked) || o.userData.walkIn || o.name === 'far trees' || o.name === 'sea' || o.name === 'baked') return;
      const mat = o.material;
      if (o.isMesh && !o.isInstancedMesh && !cardy(o) && ![].concat(mat).some(q => !q.visible || q.opacity < 0.2 || q.colorWrite === false)) {
        const pos = o.geometry.attributes.position,
          ix = o.geometry.index,
          c = ix ? ix.count : pos.count;
        for (let i = 0; i + 2 < c; i += 3) {
          for (let k = 0; k < 3; k++) T[k].fromBufferAttribute(pos, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
          n.subVectors(T[1], T[0]).cross(e.subVectors(T[2], T[0]));
          if (Math.abs(n.y) > n.length() * 0.7) continue;
          const ys = T.map(q => q.y),
            y0 = Math.min(...ys),
            y1 = Math.max(...ys);
          // (a pebble, a blade of grass)
          if (y1 - y0 < 0.15) continue;
          const t = [...T.flatMap(q => [q.x, q.y, q.z]), y0, y1, 0],
            [x0, x1] = [Math.floor(Math.min(t[0], t[3], t[6])), Math.floor(Math.max(t[0], t[3], t[6]))],
            [z0, z1] = [Math.floor(Math.min(t[2], t[5], t[8])), Math.floor(Math.max(t[2], t[5], t[8]))];
          if ((x1 - x0) * (z1 - z0) > 400) continue;
          for (let x = x0; x <= x1; x++)
            for (let z = z0; z <= z1; z++) {
              const k = x + '|' + z;
              if (!steep.has(k)) steep.set(k, []);
              steep.get(k).push(t);
            }
        }
      }
      for (const q of o.children) take(q);
    };
    // (the set itself is not drawn while she is far from it)
    for (const o of s.root.children) take(o);
  }
  // how much of the way from (ax, az) to (bx, bz) at height y lies behind the first steep face on it
  const behind = (ax, az, bx, bz, y) => {
    const dx = bx - ax,
      dz = bz - az,
      now = ++looked;
    let best = 1;
    for (let k = 0; k <= 8; k++)
      for (const t of steep.get(Math.floor(ax + (dx * k) / 8) + '|' + Math.floor(az + (dz * k) / 8)) || []) {
        if (t[11] === now || y < t[9] || y > t[10]) continue;
        t[11] = now;
        // (where the face crosses this height: a line, met by the way there)
        const p = [];
        for (let i = 0; i < 9; i += 3) {
          const j = (i + 3) % 9;
          if (t[i + 1] > y === t[j + 1] > y) continue;
          const f = (y - t[i + 1]) / (t[j + 1] - t[i + 1]);
          p.push(t[i] + (t[j] - t[i]) * f, t[i + 2] + (t[j + 2] - t[i + 2]) * f);
        }
        if (p.length < 4) continue;
        const ex = p[2] - p[0],
          ez = p[3] - p[1],
          d = dx * ez - dz * ex;
        if (Math.abs(d) < 1e-9) continue;
        const u = ((p[0] - ax) * ez - (p[1] - az) * ex) / d,
          v = ((p[0] - ax) * dz - (p[1] - az) * dx) / d;
        if (u > 0.02 && u < best && v >= 0 && v <= 1) best = u;
      }
    return (1 - best) * Math.hypot(dx, dz);
  };
  const quad = (bl, br, tl, prof, who, at, kind) => {
    const H = tl.y - bl.y;
    if (H < 0.08 || Math.hypot(tl.x - bl.x, tl.z - bl.z) > H * 0.35) return;
    const mx = (bl.x + br.x) / 2,
      mz = (bl.z + br.z) / 2,
      my = (bl.y + br.y) / 2,
      lows = prof.filter(p => p !== null);
    if (!lows.length) return;
    const blank = Math.min(...lows),
      lowY = my + blank * H,
      mid = ground(mx, mz, lowY + 0.6);
    // its outermost low paper on both sides, seen from its middle
    let side = 0;
    if (kind !== 'figure') {
      const low = prof.map((p, i) => [p, i]).filter(([p]) => p !== null && p < 0.6);
      for (const [p, i] of low.length ? [low[0], low[low.length - 1]] : []) {
        const k = (i + 0.5) / prof.length;
        side = Math.max(side, behind(mx, mz, bl.x + (br.x - bl.x) * k, bl.z + (br.z - bl.z) * k, my + p * H + 0.08));
      }
    }
    // (what grows on a wall or hangs has no ground, but nothing may cut into it either)
    const high = () => side > 0.08 && list.push({ set: name, who, kind, at, x: r3(mx), z: r3(mz), H: r3(H), deep: 0, air: 0, cut: 0, side: r3(side), high: true });
    if (mid.g < -1e8 || lowY - mid.g > 0.35 || mid.g - lowY > 0.6) return high();
    const f = D.floorAt(mx, mz);
    if (f && (f.swim || f.wade)) return;
    let deep = -1e9,
      wide = 0,
      n = 0,
      rise = 0,
      air = 1e9;
    prof.forEach((p, i) => {
      if (p === null) return;
      const k = (i + 0.5) / prof.length,
        x = bl.x + (br.x - bl.x) * k,
        z = bl.z + (br.z - bl.z) * k,
        y = bl.y + (br.y - bl.y) * k + p * H,
        g = ground(x, z, lowY + 0.6).g;
      if (g < -1e8) return;
      n++;
      deep = Math.max(deep, g - y);
      air = Math.min(air, y - g);
      if (g - y > 0.015) wide++;
      if (p < blank + 0.25) rise = Math.max(rise, g - mid.g);
    });
    if (!n) return;
    const cut = prof.filter(p => p === 0).length / prof.length;
    list.push({ set: name, who, kind, at, x: r3(mx), z: r3(mz), H: r3(H), deep: r3(deep), wide: r3(wide / n), air: r3(air), typed: r3(mid.g - my), blank: r3(blank * H), rise: r3(rise), floor: mid.h === null ? null : r3(mid.g - mid.h), cut: r3(cut), side: r3(side) });
  };
  const from = o => {
      for (let q = o; q; q = q.parent) if (q.userData.madeAt) return [].concat(q.userData.madeAt).slice(0, 2).join(' < ');
      return '';
    },
    shown = o => {
      for (let q = o; q && q !== s.root; q = q.parent) if (!q.visible && !s.trees.some(t => t.g === q)) return false;
      return true;
    };
  const P0 = new V(),
    P1 = new V(),
    P2 = new V();
  const mesh = (m, who, kind) => {
    const mat = m.material;
    if (!mat || !mat.map || !(mat.alphaTest > 0) || !m.geometry.attributes.uv) return;
    const cv = mat.map.image;
    if (!cv || !cv.getContext) return;
    const pos = m.geometry.attributes.position,
      uv = m.geometry.attributes.uv,
      plane = m.geometry.type === 'PlaneGeometry' && pos.count === 4;
    const same = (i, j) => pos.getX(i) === pos.getX(j) && pos.getY(i) === pos.getY(j) && pos.getZ(i) === pos.getZ(j);
    if (!m.geometry.index && pos.count % 6 === 0 && same(0, 3) && same(2, 4)) {
      // plants laid on one sheet, two triangles a piece (alpine.js): they grow on a wall, so only what cuts into them
      m.updateWorldMatrix(true, false);
      const C = [0, 1, 2, 5].map(() => new V());
      for (let i = 0; i < pos.count; i += 6) {
        [0, 1, 2, 5].forEach((k, j) => C[j].fromBufferAttribute(pos, i + k).applyMatrix4(m.matrixWorld));
        const [a, b, c, d] = C,
          l = [(a.x + d.x) / 2, (a.z + d.z) / 2],
          r = [(b.x + c.x) / 2, (b.z + c.z) / 2],
          y = (a.y + d.y) / 2,
          prof = profile(cv, uv.getX(i), uv.getX(i + 1), Math.min(uv.getY(i), uv.getY(i + 2)), Math.max(uv.getY(i), uv.getY(i + 2)), mat.map.uuid),
          on = prof.map((p, j) => (p === null ? -1 : j)).filter(j => j >= 0),
          mx = (l[0] + r[0]) / 2,
          mz = (l[1] + r[1]) / 2;
        let side = 0;
        for (const j of on.length ? [on[0], on[on.length - 1]] : []) {
          const k = (j + 0.5) / prof.length;
          side = Math.max(side, behind(mx, mz, l[0] + (r[0] - l[0]) * k, l[1] + (r[1] - l[1]) * k, y));
        }
        list.push({ set: name, who, kind: 'sheet', at: from(m), x: r3(mx), z: r3(mz), H: r3(a.y - d.y), deep: 0, air: 0, cut: 0, side: r3(side) });
      }
      return;
    }
    if (!plane && (pos.count % 4 || !m.geometry.index || m.geometry.index.count !== (pos.count / 4) * 6)) return;
    m.updateWorldMatrix(true, false);
    for (let i = 0; i < pos.count; i += 4) {
      const [bl, br, tl] = plane ? [2, 3, 0] : [i, i + 1, i + 3];
      P0.fromBufferAttribute(pos, bl).applyMatrix4(m.matrixWorld);
      P1.fromBufferAttribute(pos, br).applyMatrix4(m.matrixWorld);
      P2.fromBufferAttribute(pos, tl).applyMatrix4(m.matrixWorld);
      if (P0.y < -40) continue;
      quad(P0, P1, P2, profile(cv, uv.getX(bl), uv.getX(br), uv.getY(bl), uv.getY(tl), mat.map.uuid), who, from(m), kind);
    }
  };
  const trees = new Set(s.trees.map(t => t.g));
  const walk = (o, tree) => {
    if (o.name === 'far trees' || o.name === 'sea' || o.name === 'baked') return;
    tree = tree || trees.has(o);
    if (o.isMesh && !o.isInstancedMesh && shown(o)) mesh(o, o.name || (o.parent && o.parent.name) || '', tree ? 'tree' : o.geometry.type === 'PlaneGeometry' ? 'card' : 'field');
    for (const c of o.children) walk(c, tree);
  };
  for (const c of s.root.children) walk(c, false);
  for (const f of D.figures) {
    if (!s.figs.includes(f) || !f.g.visible || f.floatY !== undefined || f.lift || f.flat) continue;
    let on = true;
    for (let o = f.mesh; o; o = o.parent) if (!o.visible) on = false;
    if (on) mesh(f.mesh, f.name, f.spec && f.spec.thing ? 'thing' : 'figure');
  }
  return { list, ms: Math.round(performance.now() - t0) };
}
