// The square: its stones up to the clothes shop, by day, and a tap that pops a soap bubble without sending her walking.
//   SERVE=8865 PORT=9465 node cdp.mjs tests/t-dorp-square.mjs      shots: tmp-shots/square-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765,
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (const [n, x, z] of [
    ['shop', -4.2, 0.6],
    ['door', -5.4, 0.1],
    ['fountain', 0, 2.6]
  ]) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(3500);
    await t.shot(`tmp-shots/square-${n}.png`);
  }
  // find one adrift, read where it is and tap a little beside it (18 points) in the same breath
  let done = null;
  for (let i = 0; i < 40 && !done; i++) {
    done = await t.ev(`(() => {
      const q = __p.toy('bellen'), g = __p.info().girl;
      for (const a of q.at) {
        const s = __p.screenOf(a[0], a[1], a[2]);
        if (!s || s[0] < 20 || s[0] > 560 || s[1] < 20 || s[1] > 290) continue;
        const c = document.querySelector('canvas');
        for (const k of ['pointerdown', 'pointerup'])
          c.dispatchEvent(new PointerEvent(k, { clientX: s[0] + 14, clientY: s[1] + 12, pointerId: 1, bubbles: true }));
        const n = __p.toy('bellen');
        if (n.pops > q.pops) return { before: q.pops, after: n.pops, out: [q.out, n.out], g };
      }
      return null;
    })()`);
    if (!done) await t.sleep(400);
  }
  ok(done && done.after === done.before + 1, 'a tap pops one bubble ' + JSON.stringify(done));
  await t.sleep(900);
  const g = await t.ev('__p.info().girl');
  ok(done && Math.hypot(g[0] - done.g[0], g[1] - done.g[1]) < 0.05, 'and she stays where she stands ' + JSON.stringify(g));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
