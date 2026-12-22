// Round grandma's bench: a real finger stroking the cat; her window by night
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.ev(`__p.placeAt(8.2, 2.0)`); await t.sleep(2500);
  const m = (type, x, y) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const [x, y] = await t.ev(`__p.screenOf('dorpskat')`); await m('mousePressed', x, y); const seen = [];
  for (let i = 1; i <= 45; i++) { await m('mouseMoved', x + Math.sin(i) * 12, y + (i % 2) * 4); await t.sleep(120); seen.push((await t.ev(`__p.toy('dorpskat')`)).mode); }
  await m('mouseReleased', x, y); console.log([...new Set(seen)].join(' ')); await t.shot('tmp-shots/cat-finger.png');
  await t.sleep(6000); const c = await t.ev(`__p.toy('dorpskat')`); console.log(JSON.stringify(c)); ok(c.slides >= 1 || new Set(seen).size > 1, 'stroked with a finger');
  // night
  await t.ev(`__p.placeAt(0.1, -2.3)`); await t.ev(`__p.evening(true)`); await t.sleep(6000);
  await t.ev(`__p.toyDo('kleed', 'tap')`); await t.sleep(1500); const k = await t.ev(`__p.toy('kleed')`); ok(k.mode === 'home', 'by night her rug stays in: ' + k.mode); await t.shot('tmp-shots/rug-night.png');
}
