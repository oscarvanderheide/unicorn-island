// Rough pictures for the roller coaster, on a plain page without the game: node cdp.mjs tests/t-ride-ideas.mjs   (ONLY=boat,ride,fire,star)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  for (const name of (process.env.ONLY || 'boat,ride,fire,star').split(',')) {
    await t.send('Emulation.setDeviceMetricsOverride', {
      width: 1500,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/tests/islands/ride-ideas.html?${name}`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
    if (!(await t.ev('!!window.ready'))) {
      console.log('FAIL', name, ...t.logs);
      continue;
    }
    const height = await t.ev('window.ready');
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height, deviceScaleFactor: 1, mobile: false });
    await t.sleep(200);
    await t.shot(`tmp-shots/ride-ideas-${name}.png`);
  }
}
