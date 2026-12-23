// The pen with everybody tapped at random while she walks about in it and before it (NOUNI=1: a new round, without a unicorn;
// HERD=0,1,2,3,4). They must stay inside the rails, keep off each other, and all be themselves again at the end.
export default async function (t) {
  const port = process.env.SERVE || 8765, NOUNI = !!process.env.NOUNI, HERD = (process.env.HERD || '0,1,2,3,4').split(',').map(Number), ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: 'anna', stage: '${NOUNI ? 'zoek' : 'baby'}', gear: { cycle: 5, coat: ${HERD.at(-1) + 1}, herd: ${JSON.stringify(HERD)} }, coins: 5, seen: ${NOUNI ? '[]' : "['ei', 'uitgekomen']"}, taken: [], set: 'dorp' }))`);
  await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(2500);
  await t.ev(`__p.watch('excuse', 4)`); await t.ev(`__p.placeAt(-3.4, -11.5)`); await t.sleep(3000);
  await t.ev(`{ window.__out = []; const F = __p.dbg.figures.filter(f => /^veulen/.test(f.name)); setInterval(() => { for (const f of F) if (f.g.visible && (f.x < -5.12 || f.x > -1.68 || f.z < -15.0 || f.z > -12.5)) __out.push([f.name, +f.x.toFixed(2), +f.z.toFixed(2)]); }, 40); }`);
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const KIND = ['copycat', 'hider', 'jumper', 'chaser', 'sleeper'];
  for (let i = 0; i < 60; i++) {
    const k = Math.floor(R() * 5), v = await t.ev(`(f => f.g.visible && __p.point(f.x, f.y + 0.35, f.z))(__p.dbg.figures.find(f => f.name === 'veulen${k}'))`);
    if (v) await t.click(...v);
    if (i % 6 === 5) await t.ev(`__p.walkTo(${(-5 + R() * 3.4).toFixed(2)}, ${(R() < 0.5 ? -11.4 : -12.6 - R() * 1.6).toFixed(2)})`);
    await t.sleep(300 + R() * 1500);
  }
  await t.ev(`__p.walkTo(-3.4, -11.2)`); await t.sleep(16000);
  const q = await t.ev(`__p.toy('hek')`); console.log(JSON.stringify(q.counts)); ok(Object.values(q.acts).every(a => !a), 'all themselves again ' + JSON.stringify(q.acts));
  ok(Object.entries(q.home).every(([k, h]) => h || k === 'copycat'), 'all at their places ' + JSON.stringify(q.home)); const out = await t.ev('__out'); ok(!out.length, 'never at the rails ' + JSON.stringify(out.slice(0, 4)));
}
