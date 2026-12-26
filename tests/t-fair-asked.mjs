// After the asking: nothing points the way. What a tap on the fairy does (the third gives the small hint), and where the ribbon begins.
//   node cdp.mjs tests/t-fair-asked.mjs     (pictures: tmp-shots/asked-*.png)
export default async t => {
  const o = [155.05, 53.53],
    js = async c => JSON.parse(await t.ev(`JSON.stringify(${c})`)),
    shot = n => t.shot(`tmp-shots/asked-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.story)')); i++) await t.sleep(250);
  await t.ev(`__p.story('The fair: together again, along the ribbon')`);
  await t.sleep(3500);
  const strips = () => js(`(() => { const out = []; __p.dbg.scene.traverse(q => q.name === 'lint' && q.visible && out.push(+q.position.x.toFixed(1))); return [out.length, Math.max(...out)]; })()`);
  console.log('ribbon: strips, and how far east', JSON.stringify(await strips()), JSON.stringify(await js(`__p.toy('lintje')`)));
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
  // over the bridge: the first of the ribbon
  await t.ev(`__p.placeAt(${o[0] - 11.6}, ${o[1] + 17})`);
  await t.sleep(2500);
  await shot('bridge');
  const s = await js(`__p.screenOf(${o[0] - 15.2}, 0, ${o[1] + 17.2})`);
  await t.click(s[0], s[1]);
  await t.sleep(3500);
  await shot('found');
  console.log('ribbon', JSON.stringify(await js(`__p.toy('lintje')`)));
};
