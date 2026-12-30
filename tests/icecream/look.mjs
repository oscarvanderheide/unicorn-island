// Pictures of the ice cream sketch:   ROOD=0 node cdp.mjs tests/icecream/look.mjs  -> tmp-shots/ice-spot.png, ice-hands.png
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}`,
    up = async () => {
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      await t.sleep(1500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}/game/?test`);
  await up();
  await t.ev(`__p.story('The fair: together again')`);
  await t.sleep(2500);
  await up();
  for (let i = 0; i < 40 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  const [x, z] = (process.env.AT || '0.2,24.9').split(',').map(Number);
  await t.ev(`__p.placeAt(${155.05 + x}, ${53.53 + z})`);
  await t.sleep(4000);
  await t.shot('tmp-shots/ice-now.png');
  console.log(await t.ev(`(async () => { try { return JSON.stringify(await (await import('/tests/icecream/spot.js')).stand([${155.05 + x}, ${53.53 + z}])); } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(3000);
  await t.shot('tmp-shots/ice-spot.png');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  console.log(await t.ev(`(async () => { try { const { sheet } = await import('/tests/icecream/spot.js'); const c = sheet(); c.style.cssText = 'position:fixed;inset:0;z-index:99999;width:1500px'; document.body.append(c); return 'ok'; } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(500);
  await t.shot('tmp-shots/ice-hands.png');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1080, deviceScaleFactor: 1, mobile: false });
  console.log(await t.ev(`(async () => { try { const { poster } = await import('/tests/icecream/spot.js'); const c = await poster(); c.style.cssText = 'position:fixed;inset:0;z-index:999999;width:1500px'; document.body.append(c); return 'ok'; } catch (e) { return 'ERR ' + e.stack; } })()`));
  await t.sleep(500);
  await t.shot('tmp-shots/ice-poster.png');
}
