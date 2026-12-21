// Islands out of sight doze (paper.js, `dozing`) and a figure standing still keeps the floor it stands on (`groundUnder`).
// She is put on one island after another: the island must be awake, everyone on it drawn where they are and on the same
// ground a fresh look gives, and the drawings that wait must be that island's first.
// (The candy island is under the sea at this point of the story, so it is not on the list.)
//   SERVE=8869 PORT=9469 node cdp.mjs tests/t-paper-doze.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (a, b) => console.log((a ? 'ok   ' : 'FAIL ') + b);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=wei&fps`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(4000);
  for (const name of (process.env.SETS || 'dorp,strand,bos,wei,kasteel,sneeuw,dorp').split(',')) {
    const at = await t.ev(`(() => { const p = __p.places('${name}'); const l = Array.isArray(p) ? p : Object.entries(p).map(([n, q]) => [n, ...(Array.isArray(q) ? q : [q.x, q.z])]); const v = l.find(q => q[0] === 'start') || l.find(q => !/duik|dive/.test(q[0])); return JSON.stringify(v); })()`);
    const v = JSON.parse(at || 'null');
    const [x, z] = Array.isArray(v) ? (typeof v[0] === 'string' ? v.slice(1) : v) : v ? [v.x, v.z] : [];
    if (x === undefined) { ok(false, `${name}: no place found (${at})`); continue; }
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(3500);
    const r = JSON.parse(await t.ev(`(() => {
      const d = __p.dbg, s = __p.stats(), f = d.figures.filter(q => q.homeSet && q.homeSet.name === s.set && q.g.visible);
      const lost = f.filter(q => Math.hypot(q.g.position.x - q.x, q.g.position.z - q.z) > 0.6).map(q => q.name);
      const floor = f.filter(q => q.floatY === undefined && q.stood && q.stood.f && q.stood.x === q.x && q.stood.z === q.z)
        .filter(q => { const k = q.stood, h = d.heightAt(q.x, q.z, q); return h === null || Math.abs((k.f.fn && k.f.h !== null ? k.f.fn(q.x, q.z) : k.f.h) - h) > 0.01; }).map(q => q.name);
      return JSON.stringify({ set: s.set, dozing: s.dozing, n: f.length, lost, floor, doll: [__p.doll().warm, __p.doll().later] });
    })()`));
    ok(r.set === name && !r.dozing.includes(name), `${name}: she is there (${r.set}) and it is awake; ${r.dozing.length} doze`);
    ok(!r.lost.length && !r.floor.length, `  its ${r.n} figures are drawn where they are, on the right floor ${JSON.stringify([r.lost, r.floor])}; ${r.doll.join(' + ')} drawings wait`);
    await t.shot(`tmp-shots/doze-${name}.png`);
  }
}
