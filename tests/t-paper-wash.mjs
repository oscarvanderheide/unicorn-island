// The washing line beside her house: a tap swings one garment, a drag hangs it up or drops it in the basket, poles are solid.
export default async function (t) {
  const port = process.env.SERVE || 8847;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2000);
  await t.ev(`__p.placeAt(-11.0, -9.4)`);
  await t.sleep(3000);
  const st = () => t.ev(`__p.wash('dorp').state()`);
  const at = s => JSON.stringify(s.map(q => q.at.slot ?? 'in' + q.at.inside));
  const spot = (x, y) => t.ev(`__p.wash('dorp').screen(${x}, ${y})`);
  const mouse = (type, [x, y]) =>
    t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const drag = async (a, b) => {
    await mouse('mousePressed', a);
    for (let i = 1; i <= 6; i++) {
      await mouse('mouseMoved', [a[0] + ((b[0] - a[0]) * i) / 6, a[1] + ((b[1] - a[1]) * i) / 6]);
      await t.sleep(60);
    }
    await mouse('mouseReleased', b);
    await t.sleep(1500);
  };
  const ok = (name, v, more = '') => console.log(v ? 'ok  ' : 'FAIL', name, more);
  await t.shot('tmp-shots/wash-1.png');
  let s = await st();
  ok('four on the line, two in the basket', at(s) === '[0,1,3,4,"in0","in1"]', at(s));
  // a tap on the dress swings the dress alone
  await mouse('mousePressed', s[2].screen);
  await mouse('mouseReleased', s[2].screen);
  await t.sleep(100);
  s = await st();
  ok('a tap swings that one only', s[2].swing > 0.1 && s.every((q, i) => i === 2 || !q.swing), JSON.stringify(s.map(q => q.swing)));
  await t.sleep(2500);
  // trousers into the basket
  s = await st();
  const mand = await t.ev(`__p.wash('dorp').basket()`);
  await drag(s[1].screen, mand);
  s = await st();
  ok('dragged into the basket', s[1].at.inside != null, at(s));
  // the towel out of the basket onto the line
  await drag(s[1].screen, await spot(114, 60));
  s = await st();
  ok('hung up from the basket', s.filter(q => q.at.slot != null).length === 4, at(s));
  // and another, to the far end
  s = await st();
  await drag(s[3].screen, await spot(320, 60));
  s = await st();
  ok('moved along the line', s[3].at.slot === 5, at(s));
  await t.shot('tmp-shots/wash-2.png');
  // walking into a pole (the line stands at -13.1, -11.2; its poles 0.88 to either side): she does not go through it
  const key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: 38 });
  for (const px of [-13.98, -12.22]) {
    await t.ev(`__p.placeAt(${px}, -10.3)`);
    await t.sleep(500);
    await key('keyDown', 'ArrowUp');
    let near = 9;
    for (let i = 0; i < 12; i++) {
      await t.sleep(200);
      const [x, z] = await t.ev(`__p.info().girl`);
      near = Math.min(near, Math.hypot(x - px, z + 11.2));
    }
    await key('keyUp', 'ArrowUp');
    ok('the pole at ' + px + ' is solid', near > 0.25, near.toFixed(2));
  }
  // hidden behind the washing: a tap on a garment finds her sister
  await t.ev(`__p.placeAt(-11.0, -9.4)`);
  await t.ev(`__p.seek('dorp', 2)`);
  await t.sleep(2500);
  s = await st();
  const q = s.find(g => g.at.slot != null);
  await mouse('mousePressed', q.screen);
  await mouse('mouseReleased', q.screen);
  await t.sleep(400);
  const mode = await t.ev(`__p.seek('dorp').mode`);
  ok('a tapped garment finds her sister behind it', mode !== 'hide', mode);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
