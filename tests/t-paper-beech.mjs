import assert from 'node:assert/strict';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 850, height: 390, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test');
  for (let i=0;i<80 && !await t.ev('!!window.__p');i++) await t.sleep(250);
  const p = await t.ev("__p.places('bos')");
  const [x,z] = p.crossing;
  for (const [label,dx,dz] of [['entry',0,0],['left',-2,0],['right',1.8,-1],['sign',0,-0.6],['approach',1.8,1.3]]) {
    await t.ev(`__p.placeAt(${x+dx},${z+dz})`);
    await t.sleep(2300);
    await t.shot('tmp-shots/beech-'+label+'.png');
  }
  for (const name of ['witch','grot','oak','start']) {
    assert(await t.ev(`__p.canReach(${p[name]})`), name);
  }
  await t.ev("__p.tap('beuk')");
  for (let i=0;i<60;i++) {
    if (await t.ev("__p.toy('verstoppertje').mode === 'seek'")) return;
    await t.sleep(300);
  }
  assert.fail('hide and seek did not start');
}
