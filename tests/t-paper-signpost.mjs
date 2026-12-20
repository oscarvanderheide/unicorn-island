// The forest's signpost (crossing.js): its boards keep their order on the post while she walks up to it from every way
// (Oscar, 2026-12-20: "when approaching the signpost sometimes the order of the signs changes which is weird"), and they
// do not flick to and fro on the way (a board turns or tips as the camera comes round, never back again).   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-signpost.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=bos&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const pl = await t.ev(`__p.places('bos')`);
  const c = pl.crossing;
  // from each way's mouth, a few steps out, walking in to the signpost's front
  const from = [
    ['south', c[0] - 0.4, c[1] + 4.2],
    ['west', c[0] - 4.2, c[1] + 1.3],
    ['east', c[0] + 4.4, c[1] + 0.6],
    ['north', c[0] + 0.4, c[1] - 3.6]
  ];
  for (const [name, x, z] of from) {
    // (put down, her unicorn may land in a bush: she walks on at once, and it follows her out)
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(600);
    await t.ev(`__p.walkTo(${c[0]}, ${c[1] + 0.3})`);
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
    // (a board may turn or tip as the camera comes round, but never back to how it was a moment before)
    for (let b = 0; b < 4; b++) {
      const vals = seen.map(q => q.split('|')[b]).filter((v, k, all) => !k || v !== all[k - 1]);
      assert.equal(new Set(vals).size, vals.length, `board ${b} does not flick to and fro walking in from the ${name}: ${vals.join(' > ')}`);
    }
    await t.shot(`tmp-shots/signpost-${name}.png`);
  }
}
