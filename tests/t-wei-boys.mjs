// The football boys (fieldfolk.js): how far apart they stand, and that they part again after a ball that went astray.
//   node cdp.mjs tests/t-wei-boys.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const [x, z] = await t.ev(`__p.places('wei').football`);
  await t.ev(`__p.placeAt(${x}, ${z + 1.2})`);
  const near = [],
    c0 = await t.ev('__p.clock()');
  let bunch = 0,
    worst = 0,
    was = c0;
  for (const stop = Date.now() + 75000; Date.now() < stop && was < c0 + 60; await t.sleep(90)) {
    const [d, c] = await t.ev(`[__p.toy('voetballen').apart, __p.clock()]`);
    near.push(d);
    bunch = d < 2.5 ? bunch + c - was : 0;
    worst = Math.max(worst, bunch);
    was = c;
  }
  near.sort((a, b) => a - b);
  console.log('apart: least', near[0]?.toFixed(1), 'middle', near[near.length >> 1]?.toFixed(1), '| longest close together', worst.toFixed(1), 's of', (was - c0).toFixed(0));
  console.log(worst < 5 ? 'ok   they part again' : 'FAIL they stay bunched');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
