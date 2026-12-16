export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 900, height: 450, deviceScaleFactor: 3, mobile: true });
  for (const who of ['anna', 'fenna']) {
    await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?test&set=mri&who=' + who);
    async function wait(expr) {
      for (let i = 0; i < 200; i++) {
        if ((await t.ev(expr)) === true) return;
        await t.sleep(100);
      }
      throw Error(expr);
    }
    await wait('!!window.__p');
    await t.ev('__p.tap("mri")');
    await wait('__p.doll().pose==="mriCoil"');
    await t.sleep(250);
    await t.shot('tmp-shots/coil-' + who + '.png');
    await wait('__p.toy("mri").slide>0.3');
    if ((await t.ev('__p.doll().pose')) !== 'mriCoil') throw Error('Missing fitted pose');
  }
}
