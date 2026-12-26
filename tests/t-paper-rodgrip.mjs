// The jetty's rod in her hand: taken from the west and from the east, by each sister. Pictures of the take-up, of holding
// and of the cast; prints how far the middle of the grip is from her hands.
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (const [who, from] of [['one', -2], ['two', 1.6]]) {
    if (who === 'two') { await t.ev(`__p.swap()`); await t.sleep(1500); }
    await t.ev(`__p.placeAt(${-15.4 + from + 63.65}, ${-13.1 + 33.53 + 0.1})`); await t.sleep(2500);
    await t.ev(`window.__s = []; (function f() { const s = __p.toy('hengel'); if (s.mode) __s.push(s); if (__s.length < 90) requestAnimationFrame(f); })()`);
    await t.ev(`__p.tap('hengel')`);
    for (let i = 0; i < 40 && !(await t.ev(`!!__p.toy('hengel').mode`)); i++) await t.sleep(50);
    for (let i = 0; i < 4; i++) { await t.shot(`tmp-shots/grip-${who}-${i}.png`); await t.sleep(120); }
    await t.sleep(2000); await t.shot(`tmp-shots/grip-${who}-hold.png`);
    const s = await t.ev(`__s.filter((_, i) => i % 3 === 0).map(s => { const z = s.tilt, gx = s.rod[0] - Math.sin(z) * 0.18 + s.o[0], gy = s.rod[1] + Math.cos(z) * 0.18; return [s.mode, +(gx - s.hand[0]).toFixed(2), +(gy - s.hand[1]).toFixed(2), +s.hand[0].toFixed(2), +s.hand[1].toFixed(2), s.her[2], s.her[4]].join(' '); })`);
    console.log(who, JSON.stringify(s));
    await t.ev(`__p.keys(['s'])`); await t.sleep(700); await t.ev(`__p.keys([])`); await t.sleep(1500);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
