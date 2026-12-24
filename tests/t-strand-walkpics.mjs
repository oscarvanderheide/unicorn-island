// Pictures of the proposed way over the dune while she walks it (SHAPE=laptop|phone), taken as she passes each spot.
export default async function (t) {
  const port = process.env.SERVE || 8765, lap = process.env.SHAPE !== 'phone', tag = lap ? 'laptop' : 'phone';
  await t.send('Emulation.setDeviceMetricsOverride', { width: lap ? 1200 : 750, height: lap ? 850 : 313, deviceScaleFactor: lap ? 1 : 2, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p && !!__p.toy("schep")')); i++) await t.sleep(300);
  await t.ev(`{ const s = document.createElement('style'); s.textContent = '#devbar,.btn,#coins,#camera{display:none!important}'; document.head.append(s); }`);
  const L = await t.ev(`__p.places('strand')`), [ox, oz] = [L.north[0], L.square[1] + 1.3];
  await t.ev(`__p.placeAt(${-11.5 + ox}, ${-12.25 + oz})`);
  await t.sleep(3000);
  const at = async (x, z, name, r = 0.3) => {
    for (let i = 0; i < 300; i++) {
      const g = await t.ev('__p.info().girl');
      if (Math.hypot(g[0] - ox - x, g[1] - oz - z) < r) { if (name) await t.shot(`tmp-shots/walk-${name}-${tag}.png`); return; }
      await t.sleep(40);
    }
    console.log('FAIL not at', x, z, await t.ev('__p.info().girl'));
  };
  const go = (x, z) => t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
  await go(-13.4, -6.5); await at(-13.4, -6.5);
  await go(-19.9, -6.5); await at(-16.3, -6.5, '1-climb'); await at(-18.3, -6.5, '2-last', 0.5); await at(-19.9, -6.5, null, 0.35);
  { const y = []; for (let i = 0; i < 12; i++) { y.push(await t.ev(`(()=>{const g=__p.dbg.girl(); return g ? [+(g.tired||0).toFixed(2), +g.pose.scale.y.toFixed(3)].join('/') : 'no girl'})()`)); await t.sleep(400); } console.log('breath (tired/height)', y.join(' ')); }
  await t.sleep(300); await t.ev(`__p.face('back')`); await t.sleep(3500); await t.ev(`__p.face('back')`); await t.shot(`tmp-shots/walk-3-top-${tag}.png`);
  await go(-19.9, -1.7); await at(-19.9, -4.2, '4-crest'); await at(-19.9, -1.7);
  await go(-11.9, -1.7); await at(-15.4, -1.7, '5-down'); await at(-12, -1.7); await go(-7.5, -1.2); await t.sleep(2500);
  await t.shot(`tmp-shots/walk-6-beach-${tag}.png`);
}
