// A quick look round the Sleeping Castle's island: she is put at each named place, the camera cuts there, one shot each at
// the size of a phone lying down. LEVEL=0..3 says how far the island is open (0 the valley only, 3 everything; default 3).
//   SERVE=8830 PORT=9430 PLACES=start,mill node cdp.mjs tests/t-paper-kasteel-look.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const only = process.env.PLACES ? process.env.PLACES.split(',') : null, lv = process.env.LEVEL ?? '3', tag = process.env.TAG || 'kk';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  if (lv === '3') await t.go(`http://127.0.0.1:${port}/game/?test&set=kasteel`);
  else {
    await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
    await t.ev(`__p.storyPoint(${JSON.stringify(['The castle island', 'The castle island: the arch is open', 'The castle island: up in the court'][+lv])})`); await t.sleep(2500);
  }
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
  await t.sleep(900);
  await t.ev(`__p.watch('excuse', 600)`);
  const places = (await t.ev(`__p.places('kasteel')`)) || {};
  for (const [name, [x, z]] of Object.entries(places)) {
    if (only && !only.includes(name)) continue;
    await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(500); await t.ev(`__p.watch('cut')`); await t.sleep(700);
    await t.shot(`tmp-shots/${tag}-${name}.png`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
