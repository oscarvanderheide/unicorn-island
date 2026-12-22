// The egg leaps after her up and down the meadow's climbing walls (Oscar, 2026-12-17: "make it hop"). Stills: tmp-shots/eh-*.png
//   SERVE=8812 PORT=9412 node cdp.mjs tests/t-paper-egghop.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = n => t.shot(`tmp-shots/eh-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('The meadow: the egg to the nest on the hill')`), 'story point'); await t.sleep(4000);
  const w = await t.ev(`__p.places('wei')`);
  await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`);
  // (placeAt puts her far from the egg: wait for it to hop up to her, as it would have while she walked)
  ok(await until(`(i => Math.hypot(i.egg[0] - i.girl[0], i.egg[2] - i.girl[1]) < 2)(__p.info())`, 25), 'the egg has caught up');
  for (const [i, h] of [[1, 3.2], [2, 6.4], [3, 9.4], [4, 12.2]]) {
    await t.ev(`__p.tap('klimwand${i}')`);
    await until(`__p.info().girl[2] > ${h - 0.15} && !__p.info().playing`, 20);
    for (let k = 0; k < 4; k++) { await shot(`up${i}-${k}`); await t.sleep(250); }
    await t.sleep(800);
    const e = await t.ev('__p.info().egg'), g = await t.ev('__p.info().girl');
    ok(Math.abs(e[1] - h) < 0.2 && Math.hypot(e[0] - g[0], e[2] - g[1]) < 3, `the egg is up the ${i}. wall with her (${e.map(v => v.toFixed(2))})`);
  }
  await t.click(80, 200); await t.sleep(2500);
  ok(await until(`__p.info().girl[2] < 0.2 && !__p.info().playing`, 45), 'all the way down');
  await t.sleep(1500); await shot('down');
  // (the tap on the sea walks her on afterwards: the egg is down when it is at the ground below the first wall)
  { const e = await t.ev('__p.info().egg'); ok(e[1] < 0.2 && Math.hypot(e[0] - w.climb[0] - 44, 0) < 99, `and down again (${e.map(v => v.toFixed(2))})`); }
}
