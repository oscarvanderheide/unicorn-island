// The three of them in the rowing boat, close up, in eight directions: lying still and in the middle of a stroke, for each girl
// at the oar. For the eye: nothing may come through the boat, the oar in her two hands and before nobody's face.
//   WHO=anna|fenna node cdp.mjs tests/t-paper-boatseats.mjs      tmp-shots/boatseats-<who>.png    (WEARS=vleugels,pet: with those on)
export default async function (t) {
  const who = process.env.WHO || 'anna',
    AT = (process.env.AT || '100,101').split(',').map(Number),
    cells = [];
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.WEARS ? `&wear=${process.env.WEARS}` : ''}`);
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  await ready();
  await t.ev(`__p.story('By boat to the castle: on the way')`);
  await t.sleep(2500);
  await ready();
  for (let i = 0; i < 40 && (await t.ev(`__p.toy('boot').mode`)) !== 'sail'; i++) await t.sleep(250);
  // (at sea nobody can change places, so the two cards do; and the look ahead at the castle first has to be over)
  if ((await t.ev('__p.who().girl')) !== who)
    await t.ev(`(() => { const f = n => __p.dbg.figures.find(q => q.name === n), g = f('girl'), z = __p.dbg.figures.find(q => q.kid && q !== g && q.kid !== g.kid), [a, b] = [g.spec, z.spec]; g.become(b); z.become(a); })()`);
  await t.ev('__p.speed(3)');
  for (let i = 0; i < 60; i++) {
    await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, 0, 0)`);
    if (i > 24 && !(await t.ev(`__p.toy('boot').cine`))) break;
    await t.sleep(250);
  }
  await t.ev(`__p.watch('excuse', 999)`);
  await t.sleep(1500);
  console.log(JSON.stringify(await t.ev('__p.who()')), JSON.stringify(await t.ev(`__p.toy('boot').mode`)));
  const NAMES = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE', 'ENE', 'SSE'],
    TURN = [0, 1, 2, 3, 4, 5, 6, 7, 0.5, 6.6];
  for (const row of [0, 1])
    for (let i = 0; i < TURN.length; i++) {
      const a = (TURN[i] * Math.PI) / 4;
      for (let n = 0; n < (row ? 4 : 2); n++) {
        await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, ${a}, ${row ? 3 : 0})`);
        await t.sleep(row ? 260 + i * 25 : 420);
      }
      if (!i && !row) await t.sleep(3500);
      // (straight north and south take the camera longer)
      await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, ${a}, ${row ? 3 : 0})`);
      await t.sleep(90);
      await t.ev('__p.speed(0.05)');
      const [x, y] = await t.ev(`((b) => __p.point(b[0], 0.45, b[1]))(__p.toy('boot').boat)`),
        w = 110,
        h = 82;
      const r = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: x - w / 2, y: y - h * 0.56, width: w, height: h, scale: 2 } });
      cells.push([`${NAMES[i]}${row ? ' rowing' : ''}`, r.result.data]);
      await t.ev('__p.speed(3)');
    }
  const html = cells.map(([l, d]) => `<div style="width:300px;font:15px sans-serif"><img src="data:image/png;base64,${d}" style="width:300px;display:block">${l}</div>`).join('');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 5 * 306, height: Math.ceil(cells.length / 5) * 250, deviceScaleFactor: 1, mobile: false });
  await t.ev(`document.documentElement.innerHTML = ${JSON.stringify(`<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:6px">${html}</body>`)}`);
  await t.sleep(900);
  await t.shot(`tmp-shots/boatseats-${who}.png`);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
