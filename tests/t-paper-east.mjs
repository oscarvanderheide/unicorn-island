// The meadow's east (docs/islands/wei-east-plan.md): over the gorge's stones and through the waterfall and back, up the
// mountain by one tap on its last wall, and down the water slide. Stills: tmp-shots/east-*.png
//   SPEED=1 SERVE=<port> PORT=<cdp port> LONG=1 LIMIT=1500 node cdp.mjs tests/t-paper-east.mjs   (ONLY=gorge,climb,slide)
// (the spots are from before the mountain moved six steps east: 44.15 + 6)
export default async function (t) {
  const port = process.env.SERVE, W = (x, z) => `${x + 50.15}, ${z + 1.53}`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=wei&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(3000);
  const until = async (c, s) => { for (let i = 0; i < s * 5; i++) { { const r = await t.ev(c); if (typeof r === 'string' && r.startsWith('ERR')) throw r; if (r) return true; } await t.sleep(200); } return false; };
  const st = () => t.ev(`JSON.stringify([__p.info().shot, __p.info().girl.map(v => +v.toFixed(2)), __p.info().playing])`);
  const say = async (n, ok) => { await t.shot(`tmp-shots/east-${n}.png`); console.log(ok === undefined ? '' : ok ? 'ok ' : 'FAIL', n, await st()); };
  const only = (process.env.ONLY || 'gorge,climb,slide').split(',');
  if (only.includes('gorge')) {
    await t.ev(`__p.placeAt(${W(30.6, 0.2)})`); await t.sleep(5000); await say('p0');
    await t.ev(`__p.walkTo(${W(34.4, 0.3)})`); await until(`__p.info().girl[0] > 84.2`, 25); await t.sleep(3500); await say('p1', await t.ev('__p.info().girl[0] > 84.2'));
    await t.ev(`__p.walkTo(${W(41.0, -0.8)})`); await until(`__p.info().girl[0] > 90`, 30);

    await t.ev(`__p.walkTo(${W(48.6, -0.4)})`); await until(`__p.toy('gordijn').through`, 60); for (let i = 0; i < 9; i++) await say('w' + i, true);
    await until(`__p.info().shot === 'uitzicht'`, 15); await t.sleep(1100); await say('p5', true); await t.sleep(5000); await say('p6', true);
    await t.ev(`__p.walkTo(${W(44.0, -0.8)})`); await until(`__p.toy('gordijn').through`, 90); for (let i = 0; i < 4; i++) await say('b' + i, true); await t.sleep(3000); await say('b9', true);
    // out at the farm's end, and straight in again
    await t.ev(`__p.walkTo(${W(29.6, 0)})`); await until(`__p.info().girl[0] < 80`, 60); await t.sleep(300); await say('m0', true);
    await t.ev(`__p.walkTo(${W(34.4, 0.3)})`); await until(`__p.info().girl[0] > 82`, 30); await say('m1', true); await until(`__p.info().girl[0] > 84`, 30); await say('m2', true);
    console.log('tune', JSON.stringify(await t.ev(`__p.toy('stenen')`)), JSON.stringify(await t.ev(`__p.toy('gordijn')`)));
  }
  if (only.includes('climb')) {
    await t.ev(`__p.placeAt(${W(50.4, -3.6)})`); await t.sleep(3500);
    await t.ev(`__p.tap('klimwand4')`);
    for (const [k, h] of [[1, 3.2], [2, 6.4], [3, 9.4], [4, 12.2]]) {
      const ok = await until(`Math.abs(__p.info().girl[2] + 0 - ${h}) < 0.2 && !__p.info().playing`, 160); await t.sleep(500); await say('c' + k, ok);
      if (!ok) break;
      if (k === 1) { await until(`__p.toy('brug').here`, 90); await t.sleep(600); await say('bridge', await t.ev(`__p.toy('brug').here`)); }
      if (k === 2) { await until(`__p.info().girl[0] < 105.6`, 90); await say('pillars', true); }
    }
  }
  if (only.includes('slide')) {
    if (!only.includes('climb')) { await t.ev(`__p.placeAt(${W(52.2, -14.2)})`); await t.sleep(3500); }
    await t.ev(`__p.tap('waterglijbaan')`); await until(`__p.toy('waterglijbaan').riding`, 90);
    for (const [i, s] of [1.5, 3.2, 4.6, 5.8, 6.5].entries()) { await until(`__p.toy('waterglijbaan').t > ${s} || !__p.toy('waterglijbaan').riding`, 90); await say('s' + i, true); }
    const ok = await until(`!__p.info().playing`, 120); await t.sleep(1500); await say('s9', ok);
    await t.ev(`__p.walkTo(${W(55.5, -1)})`); const out = await until(`__p.info().girl[0] < 106.2`, 90); await say('s10', out);
  }
}
