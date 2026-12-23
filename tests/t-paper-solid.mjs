// Can she get into anything? For every island and room: each spot she can walk to, her card's width (and the unicorn's with
// her on it) laid there, against everything DRAWN standing on the ground (not against the solids the game believes in: that
// would only prove the game agrees with itself). Prints what she can stand in, whose line of code made it, and where.
//   node cdp.mjs tests/t-paper-solid.mjs        (SETS=dorp,wei: only these; TOP=40: how many lines a set)
export default async function (t) {
  const only = process.env.SETS ? process.env.SETS.split(',') : null,
    top = +process.env.TOP || 25;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&marks&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  await t.ev('__p.open()');
  const names = (await t.ev('__p.dbg.sets().map(s => s.name)')).filter(n => !only || only.includes(n));
  console.log('widths', JSON.stringify(await t.ev(`__p.dbg.figures.filter(f => /^(girl|unicorn)$/.test(f.name)).map(f => [f.name, f.W, f.H])`)));
  let all = 0;
  for (const n of names) {
    const r = await t.ev(`(${look.toString()})(${JSON.stringify(n)}, ${top})`);
    if (typeof r === 'string') {
      console.log('FAIL', n, r);
      continue;
    }
    all += r.bad;
    console.log(`== ${n}: ${r.spots} spots, in something at ${r.bad} (riding ${r.badRide}); ${r.ms} ms`);
    for (const l of r.lines) console.log('   ' + l);
  }
  console.log('ALL', all);
}
function look(name, top) {
  const t0 = performance.now(),
    D = __p.dbg,
    q = D.sets().find(s => s.name === name),
    C = 0.05,
    key = (x, z) => Math.round(x / C) * 100003 + Math.round(z / C),
    r2 = v => Math.round(v * 100) / 100;
  // (the candy island before it has risen)
  q.sunk = false;
  // where she can go: from everywhere a door, a place or the start puts her
  const STEP = 0.15,
    seen = new Map(),
    todo = [];
  const from = (x, z) => {
    const h = D.heightAt(x, z);
    if (h === null || !D.free(x, z, h)) return;
    const i = Math.round(x / STEP),
      j = Math.round(z / STEP),
      hh = D.heightAt(i * STEP, j * STEP),
      k = i * 100003 + j;
    if (hh === null || seen.has(k) || !D.free(i * STEP, j * STEP, hh)) return;
    seen.set(k, [i * STEP, j * STEP, hh]);
    todo.push([i, j, hh]);
  };
  for (const p of [q.start, ...Object.values(q.places || {}), ...q.doors.map(d => d.stand), ...((q.routes && q.routes.nodes) || [])]) from(p[0], p[1]);
  const [X0, Z0, X1, Z1] = q.box;
  while (todo.length) {
    const [i, j, h] = todo.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (i + a) * 100003 + j + b,
        x = (i + a) * STEP,
        z = (j + b) * STEP;
      if (seen.has(k) || x < X0 || x > X1 || z < Z0 || z > Z1 || !D.free(x, z, h)) continue;
      const hh = D.heightAt(x, z);
      seen.set(k, [x, z, hh]);
      todo.push([i + a, j + b, hh]);
    }
  }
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
    c = new V();
  let tris = 0;
  const walk = (o, live) => {
    if (!o.visible && !o.userData.baked) return;
    if (o.name === 'baked' || o.name === 'far trees' || o.name === 'sea' || o.userData.walkIn) return;
    if (o.userData.live) live = true;
    if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position && !(o.material && o.material.opacity === 0)) {
      const P = o.geometry.attributes.position,
        I = o.geometry.index,
        n = I ? I.count : P.count,
        by = (o.userData.madeAt || (o.parent && o.parent.userData.madeAt) || ['?']).slice(0, 3).join(' < ') + (live ? ' (live)' : '');
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld);
        b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld);
        c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
        tris++;
        const m = Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / C);
        if (m > 400) continue;
        for (let u = 0; u <= m; u++)
          for (let w = 0; w <= m - u; w++) {
            const s = u / m,
              r = w / m,
              y = a.y + (b.y - a.y) * s + (c.y - a.y) * r;
            if (y < -3 || y > 12) continue;
            const x = a.x + (b.x - a.x) * s + (c.x - a.x) * r,
              z = a.z + (b.z - a.z) * s + (c.z - a.z) * r,
              h = floor(x, z);
            if (h === null || y < h + 0.3 || y > h + 0.85) continue;
            const k = key(x, z);
            if (!at.has(k)) at.set(k, by);
          }
      }
    }
    for (const k of o.children) walk(k, live);
  };
  // (an island out of the camera's sight is put away: its own root says nothing about what stands on it)
  q.root.matrixWorldAutoUpdate = true;
  q.root.updateMatrixWorld(true);
  for (const o of q.root.children) walk(o, false);
  // her card there
  const who = {},
    half = { girl: 0.28, ride: 0.42 };
  let bad = 0,
    badRide = 0;
  for (const [x, z] of seen.values()) {
    const hit = w => {
      for (let d = 0; d <= w; d += C) for (const s of d ? [-1, 1] : [1]) {
        const o = at.get(key(x + s * d, z));
        if (o) return [o, d];
      }
      return null;
    };
    const g = hit(half.girl);
    if (g) {
      bad++;
      const e = (who[g[0]] ||= { n: 0, mid: 0, x, z });
      e.n++;
      if (g[1] < 0.06) {
        e.mid++;
        e.x = x;
        e.z = z;
      }
    }
    if (hit(half.ride)) badRide++;
  }
  const L = Object.entries(who).sort((p, r) => r[1].n - p[1].n);
  return {
    spots: seen.size,
    bad,
    badRide,
    ms: Math.round(performance.now() - t0),
    tris,
    lines: L.slice(0, top).map(([k, e]) => `${String(e.n).padStart(4)} (${e.mid} right through)  ${k}  at ${r2(e.x)}, ${r2(e.z)}`).concat(L.length > top ? [`... and ${L.length - top} more`] : [])
  };
}
