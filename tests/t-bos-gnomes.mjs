// The gnomes' tower by the bluebells (gnometower.js): big to small and the whole of it stands, lifts a hat and tumbles;
// a big one on a tiny one comes down at once. Taps are real ones, beside the doors.
export default async function (t) {
  const port = process.env.SERVE || 8765,
    st = () => t.ev("__p.toy('kabouters')"),
    until = async (what, s) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(100);
      }
      return false;
    },
    ok = (yes, what) => console.log(yes ? 'ok  ' : 'FAIL', what);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=bos`);
  await until("!!window.__p && !!__p.toy('kabouters')", 20);
  await t.sleep(1000);
  const d = (await st()).doors;
  await t.ev(`__p.placeAt(${d[1][0]}, ${d[1][1] + 2.6})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/gnomes-0.png');
  // (beside each door and just before it, on the grass)
  const tap = async i => {
    const [x, y] = await t.ev(`__p.point(${d[i][0] + 0.35}, 0.05, ${d[i][1] + 0.3})`);
    await t.click(x, y);
  };
  const T = "__p.toy('kabouters')";
  await tap(0);
  await t.sleep(250);
  await t.shot('tmp-shots/gnomes-1.png');
  for (const i of [1, 2, 3]) {
    ok(await until(`${T}.up === ${i}`, 5), `${i} up`);
    await tap(i);
  }
  ok(await until(`${T}.mode === 'hello'`, 6), 'all four: hello');
  await t.sleep(250);
  await t.shot('tmp-shots/gnomes-2.png');
  ok(await until(`${T}.mode === 'fall'`, 5), 'down they come');
  await t.sleep(180);
  await t.shot('tmp-shots/gnomes-3.png');
  await t.sleep(620);
  await t.shot('tmp-shots/gnomes-4.png');
  console.log(JSON.stringify(await st()));
  ok(await until(`${T}.mode === 'build' && !${T}.tower.length`, 10), 'home again');
  await tap(3);
  ok(await until(`${T}.up === 1`, 5), 'the tiniest first');
  await t.shot('tmp-shots/gnomes-5.png');
  await tap(0);
  ok(await until(`${T}.mode === 'fall'`, 5), 'the biggest on top of him: down at once');
  console.log(JSON.stringify(await st()), t.logs.filter(l => /BELLS|rror/.test(l)).join('\n'));
}
