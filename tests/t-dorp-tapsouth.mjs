// Back to the village from the drawbridge with taps only (a phone lying down): a tap low in the picture, where the lane
// is, must take her south every time, until she is past the houses.
//   ROOD=0 node cdp.mjs tests/t-dorp-tapsouth.mjs
const FROM = { wheel: [7.2, -9.5], landing: [10.2, -9.3], bridge: [10.2, -11] };
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 100 && !(await t.ev('!!(window.__p && __p.clock() > 1)')); i++) await t.sleep(300);
  for (const [k, o] of Object.entries(process.env.TRY ? JSON.parse(process.env.TRY) : {})) await t.ev(`__p.tuneShot(${JSON.stringify(k)}, ${JSON.stringify(o)})`);
  const girl = () => t.ev('[__p.info().girl[0], __p.info().girl[1]]');
  let bad = 0;
  for (const [name, [x, z]] of Object.entries(FROM)) {
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(300);
    await t.ev(`(async () => { for (let i = 0; i < 6; i++) { __p.watch('cut'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } })()`);
    for (let tap = 0; tap < 8; tap++) {
      const g = await girl();
      if (g[1] > -3) break;
      // where the lane lies in the picture: the furthest south point of it that a finger can reach
      let at = null;
      for (let lz = g[1] + 8; lz > g[1] + 0.4 && !at; lz -= 0.4) {
        const [px, py] = await t.ev(`__p.point(10.3, 0.4, ${lz})`);
        if (px > 90 && px < 660 && py > 0 && py < 285) at = [px, py, lz];
      }
      if (!at) {
        console.log('FAIL', name, `at ${g.map(v => v.toFixed(1))}: no lane to the south in the picture (${await t.ev('__p.shots().on')})`);
        await t.shot(`tmp-shots/ts-${name}.png`);
        bad++;
        break;
      }
      const hit = await t.ev(`(h => h && [h.path?.join('/'), h.figure, h.partOf, h.point, h.tap])(__p.pick(${at[0]}, ${at[1]}))`);
      const shot = tap === 1 && name === 'wheel';
      if (shot) await t.shot('tmp-shots/ts-stuck.png');
      await t.click(at[0], at[1]);
      for (let i = 0; i < 40 && (await t.sleep(200), await t.ev('!!__p.goal()')); i++);
      await t.sleep(1200);
      const now = await girl();
      console.log('    ', name, `tap ${tap}: lane ${(at[2] - g[1]).toFixed(1)} south on screen, she went ${g.map(v => v.toFixed(1))} -> ${now.map(v => v.toFixed(1))} (${await t.ev('__p.shots().on')}) finger at ${at.slice(0, 2).map(Math.round)} on ${JSON.stringify(hit)}`);
    }
    const g = await girl();
    console.log(g[1] > -5 ? 'ok  ' : 'FAIL', name, 'ended at', g.map(v => v.toFixed(1)).join(', '));
    if (g[1] <= -5) bad++;
  }
  console.log(bad ? 'FAIL' : 'ok   she gets south by tapping');
}
