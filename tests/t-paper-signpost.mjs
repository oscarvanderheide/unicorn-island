// The forest's signpost (crossing.js): its boards keep their order on the post while she walks up to it from every way
// (Oscar, 2026-12-20: "when approaching the signpost sometimes the order of the signs changes which is weird"), and they
// do not flick to and fro on the way.   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-signpost.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=bos&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const pl = await t.ev(`__p.places('bos')`);
  const c = pl.crossing;
  const sign = await t.ev(`(() => { const f = __p.info().figures?.wegwijzer; return f || null })()`);
  // from each way's mouth, a few steps out, walking in to the signpost's front
  const from = [
    ['south', c[0] - 0.4, c[1] + 4.2],
    ['west', c[0] - 4.2, c[1] + 0.4],
    ['east', c[0] + 4.4, c[1] + 0.6],
    ['north', c[0] + 0.4, c[1] - 3.6]
  ];
  for (const [name, x, z] of from) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(1800);
    await t.ev(`__p.walkTo(${c[0] + 1.2}, ${c[1] + 1.2})`);
    const seen = [];
    for (let k = 0; k < 30; k++) {
      const s = (await t.ev(`__p.toy('verstoppertje')`)).sign;
      if (s && s !== seen.at(-1)) seen.push(s);
      await t.sleep(200);
    }
    const orders = seen.map(s => s.split('|').map(b => b.split(',')[0]).join(' '));
    console.log(name, 'boards drawn', seen.length, 'orders', [...new Set(orders)].join(' / '));
    seen.forEach(s => console.log('   ', s));
    assert.equal(new Set(orders).size, 1, 'the boards keep their order walking in from the ' + name);
    assert.ok(seen.length <= 3, 'the boards do not flick to and fro walking in from the ' + name);
    await t.shot(`tmp-shots/signpost-${name}.png`);
  }
}
