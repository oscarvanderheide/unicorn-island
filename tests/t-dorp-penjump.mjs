// The pen's jump is only there once a foal lives in the pen (pen.js setJump): hidden and not solid in the first round.
//   SERVE=8766 node cdp.mjs tests/t-dorp-penjump.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  // the solids within half a step of the jump's middle
  const near = () => t.ev(`__p.solids('dorp').filter(o => Math.hypot(o.x + 3.475, o.z + 13.95) < 0.6 && o.r < 0.2).length`);
  for (const [herd, n, name] of [
    ['[]', 0, 'none'],
    ['[0]', 5, 'one'],
    ['[]', 0, 'none-again']
  ]) {
    await t.ev(`__p.coat(1, ${herd})`);
    await t.ev(`__p.placeAt(-3.5, -12.4)`);
    await t.sleep(2500);
    const got = await near();
    ok(got === n, `herd ${herd}: ${got} solids at the jump`);
    await t.shot(`tmp-shots/penjump-${name}.png`);
  }
}
