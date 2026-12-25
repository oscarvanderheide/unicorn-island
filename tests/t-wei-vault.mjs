// The vault into the straw (vault.js), with nothing but a finger: slow, faster, fastest, picture by picture
// (tmp-shots/vault-<n>.jpg), her sister after her, and once more by tapping.
//   ONLY=0|1|2 (taps in the run-up: none, a few, many) WHO=anna|fenna node cdp.mjs tests/t-wei-vault.mjs
import { film } from './film.mjs';
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    V = `__p.toy('springbok')`,
    st = () => t.ev(V),
    parts = (process.env.ONLY || '0,1,2').split(',').map(Number),
    until = async (js, s) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(40)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    finger = (type, x = 0, y = 0) =>
      t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
    tap = async (x = 520, y = 220) => (await finger('touchStart', x, y), await t.sleep(30), await finger('touchEnd'));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  if (process.env.WHO === 'fenna') await t.ev(`__p.swap && __p.swap()`);
  await t.sleep(800);
  const [x, z] = await t.ev(`__p.places('wei').vault`),
    want = ['zit', 'bok', 'duik'];
  for (const n of parts) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(1800);
    if (n === parts[0]) await t.shot(`tmp-shots/vault-look${n}.png`);
    const was = (await st()).done[want[n]];
    await t.ev(`__p.tap('springbok')`);
    ok(await until(`${V}.mode === 'loop'`, 10), 'a tap: she goes to the start and runs');
    for (let i = 0; i < [0, 2, 6][n]; i++) await tap(), await t.sleep(60);
    ok(await until(`${V}.mode === 'sprong'`, 8), 'she jumps ' + JSON.stringify(await st()));
    const q = await film(t, { every: 0.16, n: 36, crop: [110, 0, 560, 313], cols: 6, scale: 0.6, info: `(b => b.mode + ' ' + b.t + ' | ' + b.sister.mode)(${V})` });
    await q.save(`tmp-shots/vault-${process.env.WHO || 'anna'}-${n}.jpg`);
    ok((await st()).done[want[n]] === was + 1, want[n] + ' it is');
    ok(await until(`!${V}.mode`, 12), 'left alone she is free again');
    ok(await until(`!${V}.sister.here`, 14), 'and her sister has been and gone ' + JSON.stringify((await st()).sister));
  }
  if (parts.includes(2)) {
    // tapping on and on: round after round
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(1000);
    const r = (await st()).rounds;
    await t.ev(`__p.tap('springbok')`);
    await until(`${V}.mode === 'loop'`, 10);
    for (const end = Date.now() + 20000; Date.now() < end && (await st()).rounds < r + 3; await t.sleep(260)) await tap(270, 130);
    ok((await st()).rounds >= r + 3, 'tapping on: she goes again and again ' + JSON.stringify(await st()));
    ok(await until(`!${V}.mode`, 15), 'and stops when the tapping stops');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
