// The postman and the dog that howls at the accordion man's door: he waits a little way off, or leaves that door out; they never
// stand in each other. The song is begun at three points of his round (AT=x,z: when he comes by there, going to that door).
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.sleep(2500);
  await t.ev(`__p.placeAt(-0.5, 2.4)`); await t.sleep(1500); await t.ev(`__p.tap('hond')`); await t.sleep(1000); await t.ev(`__p.walkTo(3.6, -1.2)`); await t.sleep(5000);
  await t.ev(`{ const F = n => __p.dbg.figures.find(f => f.name === n), p = F('postbode'), d = F('hond'); window.__near = 9; window.__at = null; setInterval(() => { const q = Math.hypot(p.x - d.x, p.z - d.z); if (q < __near) { __near = q; __at = [p.x, p.z, __p.toy('dog').job]; } }, 30); }`);
  const until = async (e, secs) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  for (const [name, x, z] of [['far off, coming', 5.3, -0.8], ['a few steps short of it', 3.2, -2.75], ['on the doorstep', 2.82, -4.18]]) {
    const w = `(p => Math.hypot(p.x - ${x}, p.z - ${z}) < .25)(__p.dbg.figures.find(f => f.name === 'postbode'))`;
    await until('!' + w, 20); ok(await until(w, 90), 'he comes by: ' + name);
    const was = await t.ev(`__p.toy('postbode')`); await t.ev(`__near = 9`);
    const m = await t.ev(`(f => __p.point(f.x, 1, f.z))(__p.dbg.figures.find(f => f.name === 'muzikant'))`); await t.click(...m); await t.sleep(9000);
    await t.shot(`tmp-shots/postdog-${x}.png`); await until(`!__p.toy('muzikant').mode`, 60);
    const s = await t.ev(`__p.toy('postbode')`), n = await t.ev(`[__near, __at]`);
    console.log(name, 'waited', (s.waited - was.waited).toFixed(1), 'left out', s.skipped - was.skipped, 'nearest', JSON.stringify(n)); ok(n[0] > 0.7, 'never in each other');
  }
}
