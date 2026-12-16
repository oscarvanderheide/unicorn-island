// The floss: a tap on her (or her sister) and she does a swing of the floss dance; tapping on keeps her going.
//   SERVE=8766 node cdp.mjs tests/t-paper-floss.mjs      the eight drawings of each sister side by side in tmp-shots/floss-sheet.png,
//   her in the world mid-floss in tmp-shots/floss-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test&set=dorp`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`window.__err = []; addEventListener('error', e => __err.push(String(e.message)))`); await t.sleep(2000);
  // every drawing of the floss, front, back and side, both sisters, in a boy's shirt too
  await t.ev(`(async () => {
    const k = await import('./kids.js'), c = await import('./cut.js');
    const views = ['front', 'back', 'side'], who = [['anna', {}], ['fenna', {}], ['anna', { body: 'jongen' }]];
    const sheet = document.createElement('canvas'); sheet.width = 8 * 200; sheet.height = views.length * who.length * 280;
    const g = sheet.getContext('2d'); g.fillStyle = '#9cc'; g.fillRect(0, 0, sheet.width, sheet.height);
    let row = 0;
    for (const [w, look] of who) for (const view of views) { for (let f = 0; f < k.FLOSS; f++) {
      const cv = c.cutout(200, 280, q => k.drawKid(q, w, { view, pose: 'floss', f, look }), null, 1);
      g.drawImage(cv, f * 200, row * 280, 200, 280); } row++; }
    Object.assign(sheet.style, { position: 'fixed', left: 0, top: 0, zIndex: 99999, width: '750px' });
    sheet.id = 'sheet'; document.body.appendChild(sheet);
  })()`);
  await t.sleep(500);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 1300, deviceScaleFactor: 2, mobile: true });
  await t.shot('tmp-shots/floss-sheet.png');
  await t.ev(`document.getElementById('sheet').remove()`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.sleep(800);
  const pose = () => t.ev('__p.info().pose');
  ok((await pose()) !== 'floss', 'she stands before the tap');
  await t.ev(`__p.tap('girl')`); await t.sleep(150);
  ok((await pose()) === 'floss', 'a tap: she flosses');
  await t.sleep(900);
  ok((await pose()) !== 'floss', 'one tap is one swing: she stops by herself');
  for (let i = 0; i < 8; i++) { await t.ev(`__p.tap('girl')`); await t.sleep(400); }
  ok((await pose()) === 'floss', 'tapping on keeps her flossing');
  for (let i = 0; i < 4; i++) { await t.ev(`__p.tap('girl')`); await t.sleep(90 + i * 85); await t.shot(`tmp-shots/floss-${i}.png`); }
  await t.sleep(2500);
  ok((await pose()) !== 'floss', 'and she stops a little after the last tap');
  const err = await t.ev('__err'); ok(!err.length, 'no errors on the page' + (err.length ? ': ' + err.join(' | ') : ''));
}
