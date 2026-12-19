// The candy town's liquorice seesaw in the floss woods (toys.js seesaw, candy look, her baby on the other end): a tap and
// she sits on it, her baby hops on; a push to the side in time with her landing kicks her off higher; a touch on her, off.
const key = async (t, k, code, ms = 90) => {
  await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: k === ' ' ? 32 : 39 });
  await t.sleep(ms);
  await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: k === ' ' ? 32 : 39 });
};
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('regenboog')`);
  let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const st = () => t.ev(`__p.toy('dropwip')`);
  await t.ev(`__p.placeAt(${P.seesaw[0]}, ${P.seesaw[1]})`); await t.sleep(2000);
  await t.shot('tmp-shots/seesaw-0.png');
  await t.ev(`__p.tap('dropwip')`);
  let s;
  for (let i = 0; i < 40; i++) { await t.sleep(250); s = await st(); if (s.mode === 'ride') break; }
  ok(s.mode === 'ride' && s.baby, `a tap: she sits on, her baby hops on the other end (${JSON.stringify(s)})`);
  await t.shot('tmp-shots/seesaw-1.png');
  // kicks: each time her end is down, a push to the side
  let shot = 0;
  for (let i = 0; i < 60 && (await st()).kicks < 6; i++) {
    s = await st();
    if (s.psi >= 1) await key(t, 'ArrowRight', 'ArrowRight');
    await t.sleep(60);
    if (!shot && (await st()).uair > 0.25) { shot = 1; await t.shot('tmp-shots/seesaw-2.png'); }
  }
  s = await st();
  ok(s.kicks >= 3, `pushes kick her off (${s.kicks} kicks, best streak ${s.best}, flips ${s.flips})`);
  // off: a touch on her, once her end is down
  for (let i = 0; i < 30 && (await st()).mode === 'ride'; i++) { await key(t, ' ', 'Space'); await t.sleep(400); }
  await t.sleep(1500);
  s = await st();
  const info = await t.ev('__p.info()');
  ok(!s.mode && !info.playing, `a touch on her: off it, free to walk (${JSON.stringify(s)})`);
  await t.shot('tmp-shots/seesaw-3.png');
  console.log(bad ? `${bad} failed` : 'all good');
}
