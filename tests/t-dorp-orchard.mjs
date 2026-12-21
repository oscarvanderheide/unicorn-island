// The orchard's fruit trees and hammock (applestack.js, hammock.js): a real tap on an orchard tree and its fruit drops and
// rolls; she picks up a pear and gives it to the dog... or puts it in the stall's basket; a real tap on the hammock and she
// climbs in; pushes in time swing it till she tips out.
//   SERVE=8840 PORT=9441 node cdp.mjs tests/t-dorp-orchard.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let fails = 0;
  const ok = (c, what) => (console.log((c ? 'ok   ' : 'FAIL ') + what), c || fails++);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const st = () => t.ev(`__p.toy('kraam').stack`),
    ham = () => t.ev(`__p.toy('hangmat')`);
  const until = async (fn, secs = 30) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await fn()) return true;
      await t.sleep(250);
    }
    return false;
  };
  const tapOn = async name => {
    const [x, y] = await t.ev(`__p.screen('${name}')`);
    await t.click(x, y);
  };
  await t.ev(`__p.placeAt(-7.0, 14.6)`);
  await t.sleep(14000);
  await t.shot('tmp-shots/orchard-0.png');
  await tapOn('boomgaard');
  ok(await until(async () => (await st()).shaken >= 1, 10), 'a tap on an orchard tree shakes fruit down');
  await t.sleep(400);
  await t.shot('tmp-shots/orchard-1-falling.png');
  await t.sleep(2500);
  await t.shot('tmp-shots/orchard-2-fallen.png');
  const s = await st();
  console.log('fruit', JSON.stringify(s.at.filter(a => a[3] === 'loose').map(a => [a[4], +a[0].toFixed(2), +a[1].toFixed(2)])));
  // the hammock (she stands aside: a tap on her is not a tap on it)
  await t.ev(`__p.placeAt(-4.2, 15.0)`);
  await t.sleep(5000);
  await t.shot('tmp-shots/orchard-2b-hammock-empty.png');
  await tapOn('hangmat');
  ok(await until(async () => (await ham()).mode === 'rock', 20), 'a tap on the hammock: she climbs in');
  await t.sleep(1500);
  await t.shot('tmp-shots/orchard-3-hammock.png');
  // push in time with the swing till she tips out
  let tipped = false;
  for (let i = 0; i < 160 && !tipped; i++) {
    const h = await ham();
    if (h.tips > 0) tipped = true;
    // (with it, the way it is going: along the screen's x or y, whichever way the hammock rocks)
    const dir = Math.sign(h.om || 0.01),
      [px, pz] = h.p,
      key = Math.abs(px) > Math.abs(pz) ? (dir * px > 0 ? 'd' : 'a') : dir * pz > 0 ? 's' : 'w';
    await t.ev(`__p.keys(['${key}'])`);
    await t.sleep(150);
    if (i === 20) await t.shot('tmp-shots/orchard-4-swinging.png');
  }
  await t.ev(`__p.keys([])`);
  ok(tipped, 'pushed in time it swings higher and tips her out');
  await t.sleep(1200);
  await t.shot('tmp-shots/orchard-5-tipped.png');
  console.log('hammock', JSON.stringify(await ham()));
  console.log(fails ? `${fails} FAILED` : 'all ok');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
