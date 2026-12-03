// The castle's tower stair (set-kasteeltrap.js), Oscar: "we can get our feet partly in the stairs". She is put down on the
// stair just before the next step up, on the right (where the stair comes towards the camera and the next step is in front
// of her), on the left (where it is beside her) and at the back; there she must stand on that step, not with her feet in it.
// Stills: tests/tmp/towerstair      SERVE=8766 node cdp.mjs tests/t-paper-towerstair.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/towerstair';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test&set=kasteeltrap`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2000);
  // the stair's middle in the world: the start place is 2.75 south of it
  const st = await t.ev(`__p.places('kasteeltrap').start`),
    O = [st[0], st[1] - 2.75],
    A1 = -Math.PI / 4,
    STEP = (Math.PI * 1.5) / 11,
    RISE = 0.25;
  // b: how many steps round from the stair's foot (step i spans b = i-1 .. i); 0.2 before an edge her toes are over the next
  for (const b of [2.8, 2.9, 5.8, 6.8, 9.9]) {
    const a = A1 + b * STEP;
    await t.ev(`__p.placeAt(${O[0] + Math.cos(a) * 1.7}, ${O[1] + Math.sin(a) * 1.7})`);
    await t.sleep(1500);
    const g = await t.ev('__p.info()'),
      r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/edge${b}.png`, Buffer.from(r.result.data, 'base64'));
    const on = Math.ceil(b) * RISE;
    ok(g.girl[2] + g.lift >= on + RISE - 0.02, `at ${b}: on the next step up (stands at ${(g.girl[2] + g.lift).toFixed(2)}, her step ${on})`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
