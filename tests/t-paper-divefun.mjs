// What there is to laugh at on the beach's dive: the garden eels' three ways of coming back up, the child in the ring from below.
//   node cdp.mjs tests/t-paper-divefun.mjs   ONLY=eels|ring|pearl
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=duik&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("tuinalen")')); i++) await t.sleep(300);
  await t.sleep(3000);
  const until = async (expr, n = 120) => { for (let i = 0; i < n; i++) { if ((await t.ev(expr)) === true) return true; await t.sleep(60); } return false; };
  const tap = async n => { const [x, y] = await t.ev(`__p.screen('${n}')`); await t.click(x, y); };
  await t.shot('tmp-shots/df-0.png');
  const only = process.env.ONLY;
  if (!only || only === 'eels') for (const [i, at] of [[0, 1.8], [1, 3], [2, 4.4]]) {
    await tap('tuinalen');
    ok(await until(`__p.toy('tuinalen').t > ${at} && __p.toy('tuinalen').beat === ${i}`), 'the eels, time ' + (i + 1));
    await t.shot(`tmp-shots/df-${i + 1}.png`);
    ok(await until(`__p.toy('tuinalen').t < 0`), 'and they stand again: ' + JSON.stringify(await t.ev(`__p.toy('tuinalen')`)));
  }
  if (!only || only === 'ring') for (const n of [1, 2]) {
    await tap('benen-duik');
    ok(await until(`__p.toy('ringbenen').peeks === ${n} && __p.toy('ringbenen').t > .7`), 'the child in the ring, tap ' + n);
    await t.shot(`tmp-shots/df-ring-${n}.png`);
    await until(`__p.toy('ringbenen').t < 0`);
  }
  if (!only || only === 'pearl') {
    // a later dive, the oar already hers: the oyster opens on its pearl and shuts again by itself
    await t.ev('__p.gear({ oars: true })');
    await tap('oester');
    ok(await until(`__p.toy('duikoester').gape > .7 && __p.toy('duikoester').pearls === 1`), 'the oyster opens on its pearl');
    await t.shot('tmp-shots/df-pearl.png');
    ok(await until(`!__p.toy('duikoester').open && __p.toy('duikoester').gape < .15`), 'and shuts again');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
