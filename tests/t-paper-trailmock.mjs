// The forest trail mock-ups (paper/trailmock.js): one shot per ?trail=<kind> at a few places, 750 x 313.   SERVE=8866 KINDS=sticks,stones PLACES=start,witch node cdp.mjs tests/t-paper-trailmock.mjs
export default async function (t) {
  const port = process.env.SERVE, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const kinds = (process.env.KINDS || 'now,none,flat,worn,sticks,edged,stones').split(','), places = (process.env.PLACES || 'start,clearing,witch,oak').split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const k of kinds) {
    await t.go(`http://127.0.0.1:${port}/paper/?set=bos&trail=${k}`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
    const all = await t.ev(`__p.places('bos')`) || {};
    for (const p of places) {
      const [x, z] = all[p];
      await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2600);
      await t.shot(`tmp-shots/trail-${k}-${p}.png`); console.log('shot', k, p);
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
