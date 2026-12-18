export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=strand&bay=eruption&watch');
  const state = () => t.ev('__p.toy("koek")');
  async function until(fn) {
    for (let i = 0; i < 75; i++) {
      if (await fn()) return;
      await t.sleep(150);
    }
    throw Error('timeout ' + JSON.stringify(await state()));
  }
  await until(() => t.ev('!!window.__p'));
  const [x, z] = await t.ev("__p.places('regenboog').biscuit");
  const shot = async n => {
    console.log(n, await state(), await t.ev('__p.info().girl'));
    await t.shot('tmp-shots/bis-' + n + '.png');
  };
  async function click([a, b, c]) {
    const p = await t.ev('__p.point(' + (x + a) + ',' + b + ',' + (z + c) + ')');
    console.log('tap', p);
    await t.click(...p);
  }
  await until(() => t.ev('__p.toy("regenboog").landed===1&&!__p.info().playing'));
  await t.sleep(1400);
  await shot('start');
  await click([0.85, 0.85, 2.54]);
  for (let i = 0; i < 3; i++) {
    await until(async () => !!(await state()).focus);
    await t.sleep(850);
    if ((await state()).town) throw Error('Early village');
    await shot(i);
    await click((await state()).focus);
    await until(async () => (await state()).cubs === i + 1);
  }
  await t.sleep(2800);
  await shot('family');
  await click([0, 1.3, 0]);
  await until(async () => (await state()).door > 0);
  await t.sleep(1100);
  await shot('part');
  await t.sleep(2950);
  await shot('wide');
  await until(async () => (await state()).open);
  await t.sleep(1800);
  if (!(await state()).town) throw Error('Missing village');
  await shot('town');
  await click([0, 0.6, -6.45]);
  await t.sleep(4000);
  await shot('exit');
  if ((await t.ev('__p.info().girl'))[1] > z - 11) throw Error('Bakery passage blocked');
}
