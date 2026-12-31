// Pictures of the flower table's sketch, worked with a finger:   ROOD=0 SPEED=1 node cdp.mjs tests/flowerbench/look.mjs  -> tmp-shots/bench-*.png
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}`,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/bench-${n}.png`),
    touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
    // a finger along points of the scene: [x, y, how long it stays there]
    drag = async (list, pic) => {
      const pts = [];
      for (const [x, y, ms] of list) pts.push([await js(`__table.at(${x}, ${y})`), ms || 60]);
      await touch('touchStart', pts[0][0]);
      await t.sleep(pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1][0], pts[i][0]];
        for (let n = 1; n <= 8; n++) (await touch('touchMove', [a[0] + ((b[0] - a[0]) * n) / 8, a[1] + ((b[1] - a[1]) * n) / 8]), await t.sleep(16));
        await t.sleep(pts[i][1]);
      }
      if (pic) await shot(pic);
      await touch('touchEnd');
      await t.sleep(900);
      console.log(pic || '', JSON.stringify(await js('__table.state()')));
    },
    pane = i => { const a = ((-102.5 + (i + 0.5) * 25.625) * Math.PI) / 180; return [Math.sin(a) * 153, 186 - Math.cos(a) * 153]; },
    odd = i => { const a = (i / 8) * 2 * Math.PI; return [-335 + Math.sin(a) * 62, 176 - Math.cos(a) * 62]; },
    on = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, 186 - Math.cos((deg * Math.PI) / 180) * r];
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  for (const who of (process.env.WHO || 'anna,fenna').split(',')) {
    await t.go(`${base}/tests/flowerbench/try.html?kid=${who}${who === 'fenna' ? '&petals=12' : ''}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__table')); i++) await t.sleep(200);
    await t.sleep(900);
    await shot(`${who}-0`);
    if (who === 'anna') {
      await drag([odd(0)]);
      await drag([pane(5)]);
      await shot('ring');
      // the light led over four petals
      await drag([pane(3), on(0, 70), on(45, 70), on(90, 70), on(135, 70, 200)], 'light');
      await drag([odd(2), [-150, 150], [-30, 180]], 'carry');
      await drag([pane(1)]);
      await drag([pane(7), on(20, 40), on(140, 40)]);
      // turned and pulled longer
      await drag([on(200, 75), on(240, 85), on(280, 98)]);
      await drag([[0, 186]]);
      await drag([odd(1)]);
      await drag([pane(6), [-120, 150], [-335, 114], [0, 330]]);
      await shot('full');
      await touch('touchStart', await js('__table.at(280, 150)'));
      await touch('touchEnd');
      await t.sleep(420);
      await shot('wind');
      await t.sleep(900);
    } else {
      for (const i of [3, 1]) await drag([odd(i)]);
      await drag([[-236, 262]]);
      await shot('twelve');
    }
    const p = await js('__table.at(342, 300)');
    await touch('touchStart', p);
    await touch('touchEnd');
    await t.sleep(850);
    await shot(`${who}-hand`);
    await t.sleep(1500);
    await shot(`${who}-grass`);
    console.log(who, await t.ev('window.__word'));
  }
}
