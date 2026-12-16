export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?test&set=mri&who=fenna');
  async function wait(expr) {
    for (let i = 0; i < 180; i++) {
      if ((await t.ev(expr)) === true) return;
      await t.sleep(100);
    }
    throw Error(expr + ' ' + t.logs.slice(-4));
  }
  await wait('!!window.__p');
  await t.sleep(1800);
  const shot = n => t.shot('tmp-shots/ward-' + n + '.png');
  await shot('start');
  for (const [name, n] of [
    ['rontgen', 1],
    ['rontgen', 2],
    ['meetlat', 1],
    ['meetlat', 2],
    ['verband', 1],
    ['verband', 2]
  ]) {
    await t.ev('__p.tap("' + name + '")');
    const toy = '__p.toy("' + name + '")';
    if (name === 'verband') {
      await wait(toy + '.visits===' + n + ' && ' + toy + '.t>1.3');
      await shot('roll' + n);
    }
    await wait(toy + '.visits===' + n + ' && ' + toy + '.t>' + (name === 'verband' ? 3 : 2.1));
    const state = await t.ev(toy);
    const doll = await t.ev('__p.doll()');
    if (state.patient !== (name === 'rontgen' && n === 2 ? 'eenhoorn' : doll.who)) throw Error('Wrong patient');
    if (name === 'verband' && (doll.wear.dress === 'verband') !== (n === 1)) throw Error('Wrong costume');
    console.log(name, state.patient, doll.wear);
    await shot(name + n);
    await wait('!__p.info().playing');
    if (name === 'rontgen' && !(await t.ev("__p.toy('lichtbak').film===3"))) throw Error('Missing exposure');
  }
  if (t.logs.some(l => l.includes('EXC'))) throw Error('Page error');
}
