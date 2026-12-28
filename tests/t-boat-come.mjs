// The rowing boat comes to fetch her at a jetty: how soon its bell rings and how soon it is in the picture, how long it takes; then she
// steps in, and who goes along; then in to the next jetty, and where everybody is after that.
//   node cdp.mjs tests/t-boat-come.mjs     STORIES='Wings: flying;...'   pictures tmp-shots/come-<n>-<jetty>-<moment>.png
export default async function (t) {
  const stories = (process.env.STORIES || 'Wings: flying;By boat to the castle: on the way;The gull: on the beach').split(';');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null');
  const B = () => js(`__p.toy('boot')`);
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(900);
  };
  const until = async (e, secs) => {
    for (let i = 0; i < secs * 8; i++) {
      if (await t.ev(e)) return true;
      await t.sleep(125);
    }
    return false;
  };
  for (const [n, story] of stories.entries()) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    await ready();
    console.log('==', story, await t.ev(`__p.story(${JSON.stringify(story)})`));
    await t.sleep(2000);
    await ready();
    await t.ev(`__p.watch('excuse', 999); __p.speed(1)`);
    const s0 = await B();
    if (s0.mode === 'sail') {
      // (the story starts out at sea: in to the first jetty)
      await t.sleep(5000);
      const [mx, mz] = s0.moors[0];
      await t.ev(`__p.toyDo('boot', 'goTo', ${mx + (mx - s0.stands[0][0]) * 2}, ${mz + (mz - s0.stands[0][1]) * 2}, 0, 0)`);
      await t.ev(`__p.sail(${mx}, ${mz})`);
      if (!(await until(`!__p.toy('boot').mode`, 25))) console.log('FAIL not in at', s0.names[0], JSON.stringify(await B()).slice(0, 300));
    }
    for (const [i, name] of s0.names.entries()) {
      const b0 = await B();
      if (b0.lies === name && i === 0) {
        console.log('  ', name, ': the boat lies here already');
        continue;
      }
      const [sx, sz] = b0.stands[i];
      const wait = t.ev(`(async () => { const B = () => __p.toy('boot'), t0 = __p.clock(); let bell = null, seen = null, there = null, rings = 0, was = 99;
        __p.placeAt(${sx}, ${sz}); const from = B().lies;
        while (__p.clock() - t0 < 22) { await new Promise(requestAnimationFrame); const b = B(), c = __p.clock() - t0; if (b.empty) { if (b.rung < was) { rings++; bell ??= c; } was = b.rung; const p = __p.point(b.boat[0], 0.4, b.boat[1]); if (p[0] > 0 && p[0] < 750 && p[1] > 0 && p[1] < 313) seen ??= c; } else if (bell != null) { there = c; break; } else if (b.lies === ${JSON.stringify(name)} && c > 3) break; }
        return JSON.stringify({ from, bell, seen, rings, there }); })()`);
      await until(`__p.toy('boot').empty`, 6);
      await t.sleep(700);
      await t.shot(`tmp-shots/come-${n}-${name}-on-its-way.png`);
      const w = JSON.parse(await wait);
      const ok = w.bell != null && w.there != null && w.seen - w.bell < 1.2;
      console.log(ok ? 'ok  ' : 'LOOK', name, JSON.stringify(w), ok ? '' : JSON.stringify(await B()).slice(0, 200));
      if (w.there == null) continue;
      await t.ev(`__p.tap('boot')`);
      const off = await until(`__p.toy('boot').mode === 'sail'`, 12);
      await t.sleep(300);
      const crew = await js(`__p.dbg.figures.filter(f => f.g.visible && Math.hypot(f.x - __p.toy('boot').boat[0], f.z - __p.toy('boot').boat[1]) < 2.2).map(f => f.kid || f.name)`);
      console.log(off && crew.length >= 3 ? 'ok  ' : 'FAIL', '  aboard at', name, JSON.stringify(crew), off ? '' : 'NOT UNDER WAY');
      await t.shot(`tmp-shots/come-${n}-${name}-aboard.png`);
      // out, and in to the jetty before this one
      const j = (i + s0.names.length - 1) % s0.names.length,
        [mx, mz] = b0.moors[j],
        [ax, az] = b0.stands[j],
        l = Math.hypot(mx - ax, mz - az);
      await t.ev(`__p.toyDo('boot', 'goTo', ${mx + ((mx - ax) / l) * 7}, ${mz + ((mz - az) / l) * 7}, 0, 0); __p.sail(${mx}, ${mz})`);
      const inn = await until(`!__p.toy('boot').mode`, 22);
      await t.sleep(2500);
      const after = await js(`(() => { const g = __p.dbg.girl(), z = __p.toy('boot').sister; return { lies: __p.toy('boot').lies, girl: [g.x, g.z].map(Math.round), lift: +(g.lift || 0).toFixed(2), sister: z && z.map(Math.round), land: !__p.dbg.floorAt(g.x, g.z)?.swim }; })()`);
      console.log(inn && after.land && Math.abs(after.lift) < 0.05 ? 'ok  ' : 'FAIL', '  landed at', s0.names[j], JSON.stringify(after));
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
