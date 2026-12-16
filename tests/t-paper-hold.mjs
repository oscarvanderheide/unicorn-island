import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?set=wei&v=hold1');
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const pet = "__p.dbg.figures.find(f=>f.name==='lam')";
  await t.ev(`{const f=${pet}; __p.placeAt(f.x-1,f.z+1.5)}`);
  const running = async ms => {
    const start = await t.ev('__p.clock()');
    await t.sleep(ms);
    assert(await t.ev('__p.clock()') > start, 'game clock advanced');
  };
  await running(2500);
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', {type, touchPoints:p ? [{x:p[0],y:p[1]}] : []});
  const center = () => t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*.45,f.z))(${pet})`);
  const lifted = () => t.ev(pet+'.mesh.renderOrder===100');
  for (const end of ['touchCancel','touchEnd','drop']) {
    const p = await center();
    assert.equal((await t.ev(`__p.pick(${p})`)).figure, 'lam');
    await touch('touchStart',p);
    await running(650);
    assert.equal(await lifted(),true);
    if (end==='drop') await touch('touchMove',await t.ev("((f)=>__p.point(f.x,f.g.position.y+f.H*.9,f.z))(__p.dbg.figures.find(f=>f.name==='girl'))"));
    await running(500);
    await touch(end==='drop'?'touchEnd':end);
    await running(600);
    assert.equal(await lifted(),false);
    assert.equal(await t.ev(pet+'.perched || false'),end==='drop');
  }
  await running(2000);
  assert.deepEqual(await t.ev("__p.toy('playTable').attached"), [['lam', 'head']]);
  const before = await t.ev('__p.info().girl');
  await t.key('ArrowRight', 850);
  await running(800);
  const after = await t.ev('__p.info().girl');
  assert(Math.hypot(after[0]-before[0], after[1]-before[1]) > 0.1, 'walking resumed');
  assert(await t.ev(`((f,g)=>Math.hypot(f.x-g[0],f.z-g[1])<0.6)(${pet},__p.info().girl)`), 'lamb followed');
  console.log('fps', await t.ev('__p.stats().fps'));
  assert.deepEqual(t.logs.filter(l=>l.startsWith('EXC')),[]);
  console.log('ok   meadow hold');
}
