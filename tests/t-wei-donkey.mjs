// The donkey by the rabbits' hill (donkey.js): its three kicks.   node cdp.mjs tests/t-wei-donkey.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m, x = '') => console.log((c ? 'ok   ' : 'FAIL ') + m, x);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(50);
    }
    return false;
  };
  const D = `__p.toy('ezeltje')`,
    st = () => t.ev(`JSON.stringify(${D})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 20);
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(3500);
  await until(`!!window.__p && __p.info().set === 'wei'`, 20);
  await t.sleep(1000);
  await t.ev(`__p.placeAt(${23.6 + 44.15}, ${7.4 + 1.53})`);
  await t.sleep(1500);
  await t.shot('tmp-shots/donkey-0.png');
  const shot = (m, s, n) =>
    until(`${D}.mode === '${m}' && ${D}.t >= ${s}`, 12).then(
      async k => (ok(k, n, await st()), t.shot(`tmp-shots/donkey-${n}.png`))
    );
  const TAP = `__p.tap('ezeltje')`;
  await t.ev(TAP);
  await shot('look', 0.1, '1look');
  await shot('kick', 0.1, '1kick');
  await shot('watch', 1.3, '1watch');
  await shot('bump', 0.1, '1bump');
  ok(await until(`${D}.mode === null && ${D}.home`, 8), 'home again', await st());
  await t.ev(TAP);
  await until(`${D}.mode === 'watch'`, 8);
  await shot('fetch', 0.3, '2over');
  await shot('nose', 0.8, '2nose');
  await shot('wait', 0.5, '2rolls');
  ok(await until(`${D}.mode === null && ${D}.home`, 25), 'home again', await st());
  await t.ev(TAP);
  await shot('miss', 1.2, '3miss');
  ok(await until(`${D}.mode === null && ${D}.home`, 15), 'home again', await st());
  await t.shot('tmp-shots/donkey-9.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
