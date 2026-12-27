// The three of them in the rowing boat, close up, in ten directions in the middle of a stroke, first the one girl at the oar and
// then the other. For the eye: nothing may come through the boat, the oar in her two hands and before nobody's face.
//   PICS=1500 node cdp.mjs tests/t-paper-boatseats.mjs      tmp-shots/boatseats.png    (WIDE=60: closer, the hands; STILL=1: not rowing; WEARS=vleugels,pet)
export default async function (t) {
  const AT = (process.env.AT || '100,101').split(',').map(Number),
    w = +(process.env.WIDE || 100),
    h = w * 0.75,
    v = process.env.STILL ? 0 : 3,
    cells = [];
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(900);
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.WEARS ? `&wear=${process.env.WEARS}` : ''}`);
  await ready();
  await t.ev(`__p.story('By boat to the castle: on the way')`);
  await t.sleep(2000);
  await ready();
  await t.ev(`__p.watch('excuse', 999)`);
  await t.ev('__p.speed(3)');
  const go = a => t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, ${a}, ${v})`);
  // (first comes the look ahead at the castle: that has to be over)
  for (let i = 0, seen = 0; i < 80; i++) {
    await go(0);
    const cine = await t.ev(`__p.toy('boot').cine`);
    if (cine) seen = 1;
    else if (seen) break;
    await t.sleep(200);
  }
  await t.sleep(1200);
  const NAMES = ['E', 'ENE', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SSE', 'SE'],
    TURN = [0, 0.5, 1, 2, 3, 4, 5, 6, 6.6, 7];
  for (const turn of [0, 1]) {
    // (at sea nobody can change places, so the two cards do)
    if (turn)
      await t.ev(`(() => { const g = __p.dbg.girl(), z = __p.dbg.figures.find(q => q.kid && q !== g && q.kid !== g.kid), [a, b] = [g.spec, z.spec]; g.become(b); z.become(a); })()`);
    for (let i = 0; i < TURN.length; i++) {
      const a = (TURN[i] * Math.PI) / 4;
      await go(a);
      await t.sleep(300 + i * 30);
      await go(a);
      await t.sleep(130);
      await t.ev('__p.speed(0.02)');
      const [x, y] = await t.ev(`((b) => __p.point(b[0], ${w < 80 ? 0.7 : 0.45}, b[1]))(__p.toy('boot').boat)`);
      const r = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: x - w / 2, y: y - h * 0.56, width: w, height: h, scale: 220 / w } });
      cells.push([NAMES[i], r.result.data]);
      await t.ev('__p.speed(3)');
    }
  }
  const html = cells.map(([l, d]) => `<div style="width:300px;font:15px sans-serif"><img src="data:image/png;base64,${d}" style="width:300px;display:block">${l}</div>`).join('');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 5 * 306, height: Math.ceil(cells.length / 5) * 250, deviceScaleFactor: 1, mobile: false });
  await t.ev(`document.documentElement.innerHTML = ${JSON.stringify(`<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:6px">${html}</body>`)}`);
  await t.sleep(600);
  await t.shot('tmp-shots/boatseats.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
