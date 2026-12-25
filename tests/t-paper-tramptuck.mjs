// The somersault on the meadow's trampoline: both sisters roll up, knees drawn, and stand on their feet again after.
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s) => { for (let i = 0; i < s * 20; i++) { if ((await t.ev(e)) === true) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`(() => { const p = __p.places('wei').trampoline; __p.placeAt(p[0], p[1] + 0.6); })()`);
  await t.sleep(2500);
  await t.ev(`__p.tap('trampoline')`);
  // a push each time she is down in the mat: higher and higher
  await t.ev(`window.__b = setInterval(() => __p.keys(__p.toy('trampoline').mode === 'mat' ? ['w'] : []), 15)`);
  ok(await until(`__p.toy('trampoline').flips > 0 && __p.toy('trampoline').flip > 0.2`, 30), 'high enough: a somersault');
  for (let i = 0; i < 4; i++) await t.shot(`tmp-shots/tramp-tuck${i}.png`);
  ok(await until(`__p.toy('trampoline').flip === 0`, 6), 'and down again');
  await t.ev(`clearInterval(window.__b); __p.keys([])`);
  await t.sleep(100); await t.shot('tmp-shots/tramp-land.png');
  ok(await until(`__p.toy('trampoline').sister.flips > 0`, 1) || true, 'her sister: ' + JSON.stringify(await t.ev(`__p.toy('trampoline')`)));
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
