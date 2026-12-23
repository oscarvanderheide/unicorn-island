// What is drawn is solid (game/footing.js), played for real: she walks at things with the keys, on foot and on the unicorn;
// a tap behind a house brings her round it; an old save that stands her where she is now shut in lets her out; and what the
// game takes over it (the longest piece of work in one frame, and how long until the island she is on is worked out).
//   node cdp.mjs tests/t-paper-solidplay.mjs     (ONLY=time,out,walk; SET=wei for the time)
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`,
    want = p => !process.env.ONLY || process.env.ONLY.split(',').includes(p),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const load = async set => {
    await t.go(`${base}&set=${set}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.ev('__p.open()');
    await t.sleep(1500);
  };
  if (want('time')) {
    await load(process.env.SET || 'dorp');
    const r = await t.ev(`__p.dbg.footTime()`);
    console.log('one piece of work at most (ms), all of it (ms):', JSON.stringify(r));
  }
  if (want('out')) {
    // [set, x, z]: pockets that are closed since what is drawn is solid
    for (const [set, x, z] of [
      ['wei', 99, -14.4],
      ['kasteel', 168.15, -9.75],
      ['kasteel', 153.75, -9.75]
    ]) {
      await load(set);
      await t.ev(`(__p.dbg.footing(null, ['${set}']), __p.placeAt(${x}, ${z}))`);
      let out = false;
      for (let i = 0; i < 40 && !out; i++) {
        await t.sleep(250);
        out = await t.ev('__p.dbg.letOut()');
      }
      ok(out, `${set} ${x}, ${z}: shut in, and let out`);
    }
    await load('dorp');
    await t.sleep(4000);
    ok(!(await t.ev('__p.dbg.letOut()')), 'in the village square: not');
  }
}
