// The fair's street, walked with the stick: out by both gates and back, and against its walls and houses.
// Every line says ok or FAIL: she is where she may be, and in nothing that is drawn.
//   ONLY=white (gates still shut) | gay (default) node cdp.mjs tests/t-fair-walk.mjs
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
  const white = process.env.ONLY === 'white';
  await t.ev(`__p.story('${white ? 'The fair: through the great doors, all white' : 'The fair: together again, along the ribbon'}')`);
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
  // [what, from, where she must end: (x, z) => true, pushes...]
  const street = (x, z) => x > -9.8 && x < 3.8 && z < 27,
    garden = x => x < -11.8,
    boards = x => x > 5,
    // (white: her nose against the barn doors, not through them)
    doors = x => x < 4.2;
  for (const [n, from, fine, ...way] of [
    ['out to the garden', [-8.6, 18.4], white ? street : garden, [[L, U], 700], [[L], 1500]],
    ...(white ? [] : [['and back', [-11.6, 17], street, [[R], 500], [[R, D], 1200]]]),
    ['into the workshop', [2.6, 18.4], white ? doors : boards, [[R, U], 700], [[R], 1600]],
    ...(white ? [] : [['and back', [5.2, 17], street, [[L], 500], [[L, D], 1200]], ['south wall of the alley', [-11.6, 17], (x, z) => z < 18.5, [[D], 900]]]),
    ['between the west houses', [-7.6, 21.6], x => x > -9.6, [[L], 900]],
    ['into a west shop', [-7.6, 20.6], x => x > -9.6, [[L], 1100]],
    ['into an east shop', [1.6, 20.6], x => x < 3.6, [[R], 1100]],
    ['beside the town hall', [-6.4, 7.6], (x, z) => z > 5.6 && x < -4, [[U], 900], [[R], 700]],
    ['up the steps', [-3, 9.4], (x, z) => z > 6.75 && z < 7.4, [[U], 1500], [[L], 300]],
    ['the corner by the doors', [2.4, 24.6], (x, z) => x < 4.2 && z < 26.5, [[R], 700], [[D], 700]]
  ]) {
    await t.ev(`__p.placeAt(${o[0] + from[0]}, ${o[1] + from[1]})`);
    await t.sleep(700);
    for (const [k, ms] of way) await push(k, ms);
    const p = await her(),
      inside = await js('__p.dbg.herIn()');
    console.log(fine(...p) && inside < 2 ? 'ok   ' : 'FAIL ', n.padEnd(26), JSON.stringify(from), '->', JSON.stringify(p), inside ? 'inside something: ' + inside : '');
  }
}
