// After the asking: nothing points the way. What a tap on the fairy does (the third gives the small hint).
//   node cdp.mjs tests/t-fair-asked.mjs     (pictures: tmp-shots/asked-*.png)
export default async t => {
  const js = async c => JSON.parse(await t.ev(`JSON.stringify(${c})`)),
    shot = n => t.shot(`tmp-shots/asked-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.story)')); i++) await t.sleep(250);
  await t.ev(`__p.story('The fair: together again')`);
  await t.sleep(3500);
  await shot('start');
  for (let n = 1; n < 4; n++) {
    const [x, z] = (await js(`__p.toy('fee')`)).at,
      s = await js(`__p.screenOf(${x}, 0.6, ${z})`);
    console.log('tap', n, 'on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
    await t.click(s[0], s[1]);
    await t.sleep(1500);
    await shot('tap' + n);
    await t.sleep(2600);
  }
};
