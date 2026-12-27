// Does everything stand ON the ground? For every upright paper card of every island (figures, trees, plants of a card field,
// standCard): where its lowest paper is, against the ground that is drawn under it.
//   deep    how far its lowest paper is under the ground, at the worst column of its foot (the white rim of a card is about 0.03 to 0.05)
//   why     typed: put lower than the ground by hand; slope: the ground rises beside its middle; cut: its drawing runs off its card
//   SETS=bos,wei: only these; the whole list goes to tests/tmp/feet-<first set>.json
export default async function (t) {
  const only = process.env.SETS ? process.env.SETS.split(',') : null,
    fs = await import('node:fs');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&marks&set=dorp${process.env.FEET ? '&feet' : ''}`);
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
  fs.writeFileSync(`tests/tmp/${process.env.FEET ? 'trial' : 'feet'}-${(only || names)[0]}.json`, JSON.stringify(all));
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
    if (mid.g < -1e8 || lowY - mid.g > 0.35 || mid.g - lowY > 0.6) return;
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
    const cut = prof.filter(p => p !== null && p < 0.004).length / prof.length;
    list.push({ set: name, who, kind, at, x: r3(mx), z: r3(mz), H: r3(H), deep: r3(deep), wide: r3(wide / n), air: r3(air), typed: r3(mid.g - my), blank: r3(blank * H), rise: r3(rise), floor: mid.h === null ? null : r3(mid.g - mid.h), cut: r3(cut) });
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
