// Up the lighthouse: the view, the star found, the idea. Pictures tmp-shots/starview-*.png   PART=view (stop before finding it)
export default async function (t) {
  const until = async (fn, n = 300) => {
    for (let i = 0; i < n; i++) {
      const v = await fn();
      if (v) return v;
      await t.sleep(250);
    }
    return null;
  };
  const light = () => t.ev(`__p.toy('vuurtoren')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'));
  await t.ev(`__p.storyPoint('The beach: the lighthouse blinks')`);
  await t.sleep(3000);
  await until(() => t.ev('!!window.__p'));
  await t.sleep(1500);
  await t.ev(`__p.tap('vuurtoren')`);
  await until(async () => (await light()).mode === 'lamp');
  await t.sleep(2500);
  await t.shot('tmp-shots/starview-lamp.png');
  const px = (x, y, z) => t.ev(`__p.point(${x}, ${y}, ${z})`),
    s = await t.ev(`__p.toy('zeester')`),
    b = await t.ev(`__p.toy('boot').boat`);
  console.log('star at', s.x, s.z, 'on screen', await px(s.x, -0.6, s.z), 'boat on screen', await px(b[0], 0, b[1]), JSON.stringify(await light()));
  if (process.env.PART === 'view') return;
  await until(async () => {
    if ((await light()).mode !== 'lamp') return true;
    await t.click(...(await px(s.x, -0.6, s.z)));
    return false;
  }, 60);
  console.log('found', await t.ev('__p.gear().star'));
  for (const a of [0.6, 3, 5.4, 5.8, 6.6, 7, 7.6, 11, 21]) {
    await until(async () => (await light()).t >= a || (await light()).mode !== 'found');
    await t.shot(`tmp-shots/starview-found-${a}.png`);
  }
}
