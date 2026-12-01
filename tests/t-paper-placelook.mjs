// A look round the paper islands: she stands at each named place of each island in turn and the camera's own shot there is
// kept, at the size of a phone lying down. For checking how things are placed (Oscar, 2026-11-30: "on all island i think we
// need to check whether the placement of roads, patches of grass, water, flowers, etc are nice, make sense, things dont
// overlap").   SERVE=8795 SETS=wei,dorp node cdp.mjs tests/t-paper-placelook.mjs   (PLACES=start,cross: only those)
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const sets = (process.env.SETS || 'dorp,wei,bos,strand,regenboog,sneeuw,kasteel').split(','), only = process.env.PLACES ? process.env.PLACES.split(',') : null;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const set of sets) {
    await t.go(`http://127.0.0.1:${port}/paper/?set=${set}`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);   // (a film on arriving, like mama flying on the candy island: let it end first)
    const places = await t.ev(`__p.places('${set}')`) || {};
    for (const [name, [x, z]] of Object.entries(places)) {
      if ((only && !only.includes(name)) || (!only && name === 'dive')) continue;   // (the beach's dive spot is a door: under water every later place would be shot there)
      await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2600);
      await t.shot(`tmp-shots/look-${set}-${name}.png`); console.log('shot', set, name);
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
