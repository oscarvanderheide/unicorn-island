// The old man on the square and the pigeons (pigeonman.js).
//   PART=sheet  his drawings   PART=beats (default)  every tap, a picture of each beat   PART=near  the same with her right
//   beside him   PART=scare  she walks into them, and a tap on one that sits on him   PART=views  the square as she first sees it
export default async function (t) {
  const port = process.env.SERVE, part = process.env.PART || 'beats', ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  if (part === 'sheet') {
    await t.go(`http://127.0.0.1:${port}/game/people3.html`); await t.sleep(3000);
    await t.ev(`document.getElementById('row-duivenman').scrollIntoView()`); await t.sleep(500); await t.shot('tmp-shots/pm-sheet1.png');
    await t.ev(`scrollBy(0, 290)`); await t.sleep(500); await t.shot('tmp-shots/pm-sheet2.png');
    await t.ev(`document.getElementById('phone').scrollIntoView()`); await t.sleep(500); return t.shot('tmp-shots/pm-phone.png');
  }
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  const st = () => t.ev(`__p.toy('duivenman')`), fl = () => t.ev(`__p.toy('duiven')`);
  const until = async (f, s = 14) => { for (let i = 0; i < s * 5; i++) { if (f(await st())) return true; await t.sleep(200); } return false; };
  const shot = n => t.shot(`tmp-shots/pm-${part}-${n}.png`), tap = n => t.ev(`__p.tap('${n || 'duivenman'}')`);
  if (part === 'views') {
    for (const [n, x, z] of [['start', -9.8, -11.6], ['stairtop', -4.1, -7.2], ['stairfoot', -4.1, -4.2], ['corner', -2, -1], ['fountain', 2.4, 1.6], ['shop', -6.4, -0.6]]) {
      await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(3500); await shot(n); }
    return;
  }
  await t.ev(part === 'near' ? `__p.placeAt(-2.8, 0.9)` : `__p.placeAt(-1.2, 1.9)`); await t.sleep(3000); await shot('0');
  await tap(); await t.sleep(450); await shot('1a'); await t.sleep(700); await shot('1b'); await t.sleep(1500); await shot('1c');
  ok(await until(s => s.stage === 1 && !s.act), 'first tap: fed ' + JSON.stringify((await fl()).at.map(q => q[2])));
  await tap(); ok(await until(s => s.sit === 1), 'second: one on his hat'); await t.sleep(700); await shot('2');
  ok(await until(s => s.stage === 2 && !s.act), 'then ready for the third');
  await tap(); await t.sleep(part === 'near' ? 2500 : 1300); await shot('3a'); ok(await until(s => s.ph === 'full'), 'third: ' + JSON.stringify(await st())); await shot('3b');
  ok((await st()).sit === 5, 'all five on him');
  if (part === 'scare') {
    await tap('duif2'); await t.sleep(400); ok((await st()).sit === 4, 'a tap on one that sits: it flies'); await shot('tap');
    await t.ev(`__p.walkTo(-4.6, 0.9)`); await t.sleep(700); await shot('walk'); await t.sleep(1500); console.log('after walking past', JSON.stringify(await st()));
    ok(await until(s => !s.act && s.stage === 0, 20), 'settles back'); return;
  }
  await tap(); await t.sleep(400); await shot('4'); await until(s => s.sit === 5); await t.sleep(3500); 
  ok(await until(s => !s.act && s.stage === 0, 20), 'settles back'); await shot('5'); await t.sleep(3500); await shot('6');
  await tap(); ok(await until(s => s.stage === 1), 'and again');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
