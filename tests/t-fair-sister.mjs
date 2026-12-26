// Later in the game (she has her wings): a ride in the cart, for which her sister comes; when it is over she goes home, out of the
// picture over dry ground.   (node cdp.mjs tests/t-fair-sister.mjs)
export default async t => {
  const O = [155.05, 53.53],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 50 && (await t.ev('!!window.__p')) !== true; i++) await t.sleep(300);
      await t.sleep(2500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The castle island')`);
  await t.sleep(2500);
  await ready();
  await t.ev(`__p.placeAt(${O[0] - 25.7}, ${O[1] + 15.2})`);
  await t.sleep(4000);
  const sis = () => js(`(p => p && [+(p[0] - ${O[0]}).toFixed(1), +(p[1] - ${O[1]}).toFixed(1)])(__p.posOf('zus'))`);
  console.log('before', JSON.stringify(await sis()), 'wings', await js('__p.gear().wings'));
  await t.shot('tmp-shots/sister-0.png');
  // (the cart, on its rails left of the platform)
  await t.click(355, 118);
  for (let i = 0; i < 20 && !(await js('__p.info()')).playing; i++) await t.sleep(300);
  console.log('rides', (await js('__p.info()')).playing, JSON.stringify(await sis()));
  await t.shot('tmp-shots/sister-1.png');
  for (let i = 0; i < 160 && (await js('__p.info()')).playing; i++) {
    if (i % 2 === 0) await t.click(375, 200);
    await t.sleep(500);
  }
  for (let k = 2; k < 16; k++) {
    console.log(k, JSON.stringify(await sis()));
    await t.shot(`tmp-shots/sister-${k}.png`);
    await t.sleep(300);
  }
};
