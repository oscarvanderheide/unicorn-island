import assert from 'node:assert/strict';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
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
  // a few rounds of hide and seek: her sister runs to a pine and hides behind it, she finds her, a tap on the beech again
  await t.ev(`__p.placeAt(${x},${z})`);
  await t.sleep(1500);
  const seen = new Set();
  for (let round = 0; round < 4; round++) {
    await t.ev("__p.tap('beuk')");
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) {
      ok = await t.ev("__p.toy('verstoppertje').mode === 'seek'");
      if (!ok) await t.sleep(300);
    }
    assert(ok, 'hide and seek did not start');
    const at = await t.ev("__p.toy('verstoppertje').at");
    seen.add(at);
    await t.sleep(1200);
    await t.shot(`tmp-shots/beech-hid-${round}.png`);
    await t.ev(`__p.toyDo('verstoppertje','look',${at})`);
    for (let i = 0; i < 40; i++) {
      if (await t.ev("__p.toy('verstoppertje').mode === 'again'")) break;
      await t.sleep(300);
    }
    assert.equal(await t.ev("__p.toy('verstoppertje').mode"), 'again', 'she finds her sister');
    await t.sleep(2500);
    if (round === 0) {
      await t.ev("__p.tap('beuk')");
      await t.sleep(2600);
      await t.shot('tmp-shots/beech-again.png');
      for (let i = 0; i < 60 && (await t.ev("__p.toy('verstoppertje').mode")) !== 'seek'; i++) await t.sleep(300);
      const at2 = await t.ev("__p.toy('verstoppertje').at");
      seen.add(at2);
      await t.ev(`__p.toyDo('verstoppertje','look',${at2})`);
      for (let i = 0; i < 40 && (await t.ev("__p.toy('verstoppertje').mode")) !== 'again'; i++) await t.sleep(300);
      await t.sleep(2500);
    }
  }
  console.log('pines hidden behind:', [...seen].join(','));
}
