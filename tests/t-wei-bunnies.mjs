// The meadow's rabbits: she walks up to each; they hop off along the grass and never rise into the air.
//   node cdp.mjs tests/t-wei-bunnies.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  let top = 0;
  for (let n = 1; n <= 4; n++) {
    const [x, z] = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('konijn${n}'))`));
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x + 0.5}, ${z + 0.2})`);
    for (let k = 0; k < 10; k++) {
      await t.sleep(250);
      const s = JSON.parse(await t.ev(`JSON.stringify(__p.toy('konijnen'))`));
      top = Math.max(top, ...s.at.map(a => a[3]));
    }
    await t.shot(`tmp-shots/bunnies-${n}.png`);
    console.log('rabbit', n, await t.ev(`JSON.stringify(__p.toy('konijnen'))`));
  }
  console.log(top < 0.5 ? 'ok' : 'FAIL', 'highest hop', top);
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught/i.test(l)).slice(0, 3)));
}
