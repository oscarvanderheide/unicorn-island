// Can she get into anything? And can she still get everywhere? For every island and room (Oscar, 2026-12-23: "i still
// encounter a lot of buildings/fences/poles/whatnot that we can sort of (partly) walk through ... fix this once and for all").
//   into    each spot she can walk to, her card's width laid there (and the unicorn's with her on it), against everything DRAWN
//           standing on the ground. This looks at the drawings again by itself, finer than the game's own grid
//           (game/footing.js), so it does not just prove that the game agrees with itself
//   lost    every place, door and stretch of ground she can walk to without what is drawn being solid, and no longer with it
// It ends with OK or with FAIL lines. A new thing she is meant to walk through: `userData.walkIn = true` on it.
//   sh tests/solid.sh                           everything, in five parts side by side (about a minute)
//   node cdp.mjs tests/t-paper-solid.mjs        (SETS=dorp,wei: only these; TOP=40: how many lines a set; ALL=1: also what
//                                                the ground was lost to, and the time the game takes over it)
// (shut until something is done there, with or without this rule: [set, what the line says, why])
const SHUT = [['schatkamer', /door trap/, 'the scale stands before it until it is level, and then sinks into the floor']];
// what is left at the edges of things and is known (2026-12-23), a set: a pole's worth
// more (8 spots) than that is something new she stands in
const KNOWN = { dorp: 17, wei: 17, strand: 20, regenboog: 30, kasteel: 31, sneeuw: 8, raket: 7, palm: 2, duikboot: 8, verkeer: 6 };
export default async function (t) {
  const only = process.env.SETS ? process.env.SETS.split(',') : null,
    top = +process.env.TOP || 12;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&marks&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  await t.ev('__p.open()');
  await t.sleep(1000);
  const T = await t.ev(`(() => { window.__whose = new Map(); return __p.dbg.footing((s, m, f) => {
    const by = (m.userData.madeAt || (m.parent && m.parent.userData.madeAt) || ['?']).slice(0, 3).join(' < ');
    for (let i = 0; i < f.length; i += 2) __whose.set(f[i], by); }, ${JSON.stringify(only)}); })()`);
  if (process.env.ALL) console.log('the game\'s own grid:', JSON.stringify(T));
  const names = (await t.ev('__p.dbg.sets().map(s => s.name)')).filter(n => !only || only.includes(n));
  let into = 0,
    fails = 0;
  for (const n of names) {
    const r = await t.ev(`(${look.toString()})(${JSON.stringify(n)}, ${top})`);
    if (typeof r === 'string') {
      console.log('FAIL', n, r);
      fails++;
      continue;
    }
    into += r.bad;
    console.log(`== ${n}: ${r.spots} spots; in something at ${r.bad} (before ${r.bad0}), riding ${r.badRide}; ground lost behind something ${r.cut} (riding ${r.cutRide}); ${r.ms} ms`);
    for (const l of r.lines) console.log('   into  ' + l);
    if (r.bad > (KNOWN[n] || 0) + 8) console.log(`   FAIL  she stands in something at ${r.bad} spots, ${KNOWN[n] || 0} is what was left (the "into" lines above say in what)`), fails++;
    for (const l of r.lost.filter(l => !SHUT.some(([s, w]) => s === n && w.test(l)))) console.log('   FAIL  ' + l), fails++;
    for (const l of r.cuts) console.log('   cut   ' + l);
    if (process.env.ALL) for (const l of r.taken) console.log('   taken ' + l);
  }
  // figures without life (S.figure cards: a cart, a nest) are not in the game's own grid: they need a solid. The big ones she
  // can walk through a good part of, to look at by eye (a floating duck is no fault)
  for (const l of await t.ev(`(${figures.toString()})(${JSON.stringify(names)})`)) console.log('   figure  ' + l);
  console.log(fails ? `FAIL ${fails} things wrong` : 'OK every place and door is still in reach');
  console.log('she can stand in something at', into, 'spots');
}
function look(name, top) {
  const t0 = performance.now(),
    D = __p.dbg,
    q = D.sets().find(s => s.name === name),
    C = 0.05,
    key = (x, z) => Math.round(x / C) * 100003 + Math.round(z / C),
    whose = (x, z) => __whose.get(Math.round(x / 0.1) * 100003 + Math.round(z / 0.1)),
    r2 = v => Math.round(v * 100) / 100;
  // (the candy island before it has risen)
  const sunk = q.sunk,
    up = q.root.position.y;
  q.sunk = false;
  // (the same spots are asked for over and over: each spot's floor is looked up once)
  const hs = new Map(),
    height = (i, j) => {
      const k = i * 100003 + j;
      let h = hs.get(k);
      if (h === undefined) hs.set(k, (h = D.heightAt(i * STEP, j * STEP)));
      return h;
    };
  const STEP = 0.15,
    [X0, Z0, X1, Z1] = q.box;
  // where she can go: from everywhere a door, a place or the start puts her
  const flood = () => {
    const seen = new Map(),
      todo = [],
      starts = [q.start, ...q.doors.map(d => d.stand), ...Object.values(q.places || {}), ...((q.routes && q.routes.nodes) || [])],
      put = p => {
        for (const [dx, dz] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
          const i = Math.round((p[0] + dx) / STEP),
            j = Math.round((p[1] + dz) / STEP),
            h = height(i, j);
          if (h === null || !D.free(i * STEP, j * STEP, h)) continue;
          const k = i * 100003 + j;
          if (!seen.has(k)) {
            seen.set(k, [i * STEP, j * STEP, h]);
            todo.push([i, j, h]);
          }
          return k;
        }
      };
    return { seen, starts, put, run(list) {
      list.forEach(put);
      while (todo.length) {
        const [i, j, h] = todo.pop();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = (i + a) * 100003 + j + b,
            x = (i + a) * STEP,
            z = (j + b) * STEP;
          if (seen.has(k) || x < X0 || x > X1 || z < Z0 || z > Z1) continue;
          const up = height(i + a, j + b);
          if (up === null || Math.abs(up - h) > 0.34 || !D.step(i * STEP, j * STEP, x, z, h)) continue;
          const hh = height(i + a, j + b);
          seen.set(k, [x, z, hh]);
          todo.push([i + a, j + b, hh]);
        }
      }
      return seen;
    } };
  };
  D.footOn(false);
  const F0 = flood(),
    old = F0.run(F0.starts);
  // (which places hang together: from the first one, the others that it reaches)
  const near = (seen, p, r = 3) => {
    const i = Math.round(p[0] / STEP),
      j = Math.round(p[1] / STEP);
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (seen.has((i + a) * 100003 + j + b)) return true;
    return false;
  };
  const groups = [];
  for (const p of F0.starts) {
    const f = flood(),
      at = f.put(p);
    if (at === undefined || groups.some(g => g.seen.has(at))) continue;
    f.run([p]);
    if (f.seen.size) groups.push({ p, seen: f.seen });
  }
  D.footOn(true);
  const flow = () => {
    const all = new Map();
    for (const g of groups) {
      const f = flood();
      // (from the first of its starts that is itself still clear)
      for (const p of F0.starts) {
        if (f.seen.size) break;
        const at = f.put(p);
        if (g.seen.has(at)) f.run([p]);
        else if (at !== undefined) f.seen.clear();
      }
      for (const [k, v] of f.seen) all.set(k, v);
    }
    return all;
  };
  const now = flow(),
    lost = [];
  D.riding(true);
  const ride = flow();
  D.riding(false);
  const named = [...Object.entries(q.places || {}).map(([n, p]) => ['place ' + n, p]), ...q.doors.map(d => ['door ' + d.name + ' (where she comes out)', d.stand])];
  for (const [n, p] of named) if (near(old, p) && !near(now, p)) lost.push(`${n} at ${r2(p[0])}, ${r2(p[1])}: by ${whose(p[0], p[1]) || '?'}`);
  for (const d of q.doors) {
    const inside = m => [...m.values()].some(([x, z]) => x > d.zone[0] && x < d.zone[2] && z > d.zone[1] && z < d.zone[3]);
    if (inside(old) && !inside(now)) lost.push(`the way into door ${d.name} at ${d.zone.map(r2)}`);
  }
  // ground that is itself clear, but she no longer comes there
  const cutOff = m => {
    const out = [];
    for (const [k, v] of old) if (!m.has(k) && D.free(v[0], v[1], v[2])) out.push(v);
    const left = new Map(out.map(v => [Math.round(v[0] / STEP) * 100003 + Math.round(v[1] / STEP), v])),
      lumps = [];
    for (const [k0] of left) {
      const st = [k0],
        lump = [];
      while (st.length) {
        const k = st.pop(),
          v = left.get(k);
        if (!v) continue;
        left.delete(k);
        lump.push(v);
        st.push(k + 1, k - 1, k + 100003, k - 100003);
      }
      if (lump.length > 12) lumps.push(lump);
    }
    return { n: out.length, lumps: lumps.sort((a, b) => b.length - a.length) };
  };
  const cut = cutOff(now);
  D.riding(true);
  const cutR = cutOff(ride);
  D.riding(false);
  // what is drawn there between her knees and her neck: every triangle's points against the floor under them
  const floors = new Map(),
    floor = (x, z) => {
      const k = key(x, z);
      if (!floors.has(k)) floors.set(k, D.heightAt(x, z));
      return floors.get(k);
    };
  const at = new Map(),
    V = q.root.position.constructor,
    a = new V(),
    b = new V(),
    c = new V(),
    trees = new Set(q.trees.map(o => o.g));
  const walk = (o, live) => {
    if ((!o.visible && !o.userData.baked) || o.userData.walkIn || o.userData.land || trees.has(o)) return;
    if (o.name === 'baked' || o.name === 'far trees' || o.name === 'sea') return;
    if (o.userData.live) live = true;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position && mat.visible && mat.opacity > 0.05) {
      const P = o.geometry.attributes.position,
        U = mat.alphaTest > 0 && o.geometry.attributes.uv,
        I = o.geometry.index,
        n = I ? I.count : P.count,
        by = (o.userData.madeAt || (o.parent && o.parent.userData.madeAt) || ['?']).slice(0, 3).join(' < ') + (live ? ' (live)' : '');
      for (let i = 0; i < n; i += 3) {
        const ids = [0, 1, 2].map(d => (I ? I.getX(i + d) : i + d));
        a.fromBufferAttribute(P, ids[0]).applyMatrix4(o.matrixWorld);
        b.fromBufferAttribute(P, ids[1]).applyMatrix4(o.matrixWorld);
        c.fromBufferAttribute(P, ids[2]).applyMatrix4(o.matrixWorld);
        const m = Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / C);
        if (m > 400) continue;
        for (let u = 0; u <= m; u++)
          for (let w = 0; w <= m - u; w++) {
            const s = u / m,
              r = w / m,
              y = a.y + (b.y - a.y) * s + (c.y - a.y) * r - up;
            if (y < -3 || y > 12) continue;
            if (U) {
              const e = U.getX(ids[0]) + (U.getX(ids[1]) - U.getX(ids[0])) * s + (U.getX(ids[2]) - U.getX(ids[0])) * r;
              if (e < 0.2 || e > 0.8) continue;
            }
            const x = a.x + (b.x - a.x) * s + (c.x - a.x) * r,
              z = a.z + (b.z - a.z) * s + (c.z - a.z) * r,
              h = floor(x, z);
            if (h === null || y < h + 0.32 || y > h + 0.83) continue;
            const k = key(x, z);
            // (with the height of the floor it stands on: beside a stair or a ledge she is on another one)
            const l = at.get(k);
            if (!l) at.set(k, [[by, h]]);
            else if (l.every(e => Math.abs(e[1] - h) > 0.1)) l.push([by, h]);
          }
      }
    }
    for (const k of o.children) walk(k, live);
  };
  if (!q.sideOn) for (const o of q.root.children) walk(o, false);
  // her card there. (A hair's breadth is let go: the game's grid is a tenth of a step)
  const inIt = (m, w) => {
    const who = {};
    let n = 0;
    for (const [x, z, h] of m.values()) {
      let g = null;
      for (let d = 0; d <= w && !g; d += C) for (const s of d ? [-1, 1] : [1]) {
        const o = (at.get(key(x + s * d, z)) || []).find(e => Math.abs(e[1] - h) < 0.34);
        if (o) g = [o[0], d];
      }
      if (!g) continue;
      n++;
      const e = (who[g[0]] ||= { n: 0, mid: 0, x, z });
      e.n++;
      if (g[1] < 0.06) {
        e.mid++;
        e.x = x;
        e.z = z;
      }
    }
    return { n, L: Object.entries(who).sort((p, r) => r[1].n - p[1].n) };
  };
  const I = inIt(now, 0.22),
    taken = {};
  for (const [k, [x, z]] of old) if (!now.has(k)) {
    const w = whose(x, z);
    if (!w) continue;
    const e = (taken[w] ||= { n: 0, x, z });
    e.n++;
  }
  q.sunk = sunk;
  // what stands between a lost stretch of ground and where she still comes: the shortest way through it, and whose cells it crosses
  const between = (l, m) => {
    const id = v => Math.round(v[0] / STEP) * 100003 + Math.round(v[1] / STEP),
      came = new Map(l.map(v => [id(v), null])),
      st = [...came.keys()];
    for (let i = 0; i < st.length; i++) {
      const k = st[i];
      if (m.has(k)) {
        const by = {};
        for (let c = came.get(k); c !== null && c !== undefined; c = came.get(c)) {
          const [x, z, h] = old.get(c);
          if (D.free(x, z, h)) continue;
          for (let d = -0.3; d <= 0.31; d += 0.1) {
            const w = whose(x + d, z);
            if (w) (by[w] ||= [0, r2(x), r2(z)])[0]++;
          }
        }
        return Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 3).map(([w, [, x, z]]) => `${w} at ${x}, ${z}`).join(' | ');
      }
      for (const d of [1, -1, 100003, -100003]) if (old.has(k + d) && !came.has(k + d) && Math.abs(old.get(k + d)[2] - old.get(k)[2]) < 0.34) {
        came.set(k + d, k);
        st.push(k + d);
      }
    }
    return 'no way from it to where she comes; starts there: ' + named.filter(([, p]) => near(new Map(l.map(v => [id(v), v])), p)).map(([n]) => n).join(', ');
  };
  const line = ([k, e]) => `${String(e.n).padStart(4)}${e.mid === undefined ? '' : ` (${e.mid} right through)`}  ${k}  at ${r2(e.x)}, ${r2(e.z)}`,
    lumpLine = (w, l) => `${w}${l.length} spots round ${l[l.length >> 1].slice(0, 2).map(r2)}: ${between(l, w ? ride : now)}`;
  return {
    spots: now.size,
    bad: I.n,
    bad0: inIt(old, 0.22).n,
    badRide: inIt(ride, 0.32).n,
    cut: cut.n,
    cutRide: cutR.n,
    ms: Math.round(performance.now() - t0),
    lost,
    cuts: cut.lumps.slice(0, 6).map(l => lumpLine('', l)).concat(cutR.lumps.slice(0, 6).map(l => lumpLine('riding: ', l))),
    lines: I.L.slice(0, top).map(line).concat(I.L.length > top ? [`... and ${I.L.length - top} more`] : []),
    taken: Object.entries(taken).sort((p, r) => r[1].n - p[1].n).slice(0, top).map(line)
  };
}
function figures(names) {
  const D = __p.dbg,
    out = [];
  for (const f of D.figures) {
    if (!f.thing || !f.g.visible || f.W < 0.9 || f.H < 0.5) continue;
    const s = D.sets().find(q => !q.sunk && names.includes(q.name) && f.x > q.box[0] && f.x < q.box[2] && f.z > q.box[1] && f.z < q.box[3]),
      h0 = D.heightAt(f.x, f.z);
    if (!s || h0 === null || f.y - h0 > 0.4) continue;
    let n = 0,
      m = 0;
    for (let d = 0.25 - f.W / 2; d <= f.W / 2 - 0.25; d += 0.1) {
      const h = D.heightAt(f.x + d, f.z);
      m++;
      if (h !== null && D.free(f.x + d, f.z, h)) n++;
    }
    if (n > m * 0.3) out.push(`${s.name} ${f.name}: she can stand in ${n} of ${m} spots across it, at ${f.x.toFixed(1)}, ${f.z.toFixed(1)}`);
  }
  return out;
}
