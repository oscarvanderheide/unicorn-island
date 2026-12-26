// The fair's street, walked with the stick: out by both gates and back, and against its walls and houses.
//   node cdp.mjs tests/t-fair-walk.mjs
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    o = [155.05, 53.53],
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    her = async () => {
      const g = (await js('__p.info()')).girl;
      return [+(g[0] - o[0]).toFixed(1), +(g[1] - o[1]).toFixed(1)];
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: together again, along the ribbon')`);
  await t.sleep(2500);
  await ready();
  // (pushed, as with the stick: into each gate, on through the alley, out at the other end, and back; and against the walls)
  const push = async (keys, ms) => {
    for (const k of keys) await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k });
    await t.sleep(ms);
    for (const k of keys) await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k });
    await t.sleep(150);
  };
  const L = 'ArrowLeft', R = 'ArrowRight', U = 'ArrowUp', D = 'ArrowDown';
  for (const [n, from, ...way] of [
    ['out to the garden', [-8.6, 18.4], [[L, U], 700], [[L], 1500]],
    ['and back', [-11.6, 17], [[R], 500], [[R, D], 1200]],
    ['into the workshop', [2.6, 18.4], [[R, U], 700], [[R], 1600]],
    ['and back', [5.2, 17], [[L], 500], [[L, D], 1200]],
    ['south wall of the alley', [-11.6, 17], [[D], 900]],
    ['between the west houses', [-7.6, 21.6], [[L], 900]],
    ['behind the tower', [-5.2, 7.6], [[U], 900], [[L], 700]],
    ['the corner by the doors', [2.4, 24.6], [[R], 700], [[D], 700]]
  ]) {
    await t.ev(`__p.placeAt(${o[0] + from[0]}, ${o[1] + from[1]})`);
    await t.sleep(700);
    for (const [k, ms] of way) await push(k, ms);
    console.log(n.padEnd(26), JSON.stringify(from), '->', JSON.stringify(await her()));
  }
}
