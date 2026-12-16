export default async function (t) {
  await t.go(
    'http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?test&set=mri&who=' + (process.env.WHO || 'anna')
  );
  async function wait(expr) {
    for (let i = 0; i < 180; i++) {
      if ((await t.ev(expr)) === true) return;
      await t.sleep(100);
    }
    throw Error(expr);
  }
  await wait('!!window.__p');
  const shot = n => t.shot('tmp-shots/ward-' + n + '.png');
  for (const [name, expr] of [
    ['weegschaal', '__p.toy("weegschaal").girlOn'],
    ['rontgen', '__p.toy("rontgen").t>0.02'],
    ['mri', '__p.toy("mri").beat==="lie" && __p.toy("mri").t>2.55']
  ]) {
    await t.ev('__p.tap("' + name + '")');
    await wait(expr);
    if (name === 'weegschaal') await t.sleep(900);
    const height = await t.ev('__p.doll().y');
    const expected = { weegschaal: 0.092, rontgen: 0.0385, mri: 0 };
    if (Math.abs(height - expected[name]) > 0.001) throw Error(name + ' height ' + height);
    await shot(name);
    if (name === 'rontgen') await wait('!__p.info().playing');
  }
}
