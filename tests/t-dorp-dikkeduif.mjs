// The one fat pigeon on the square (walkfx.js, o.fat): she runs at the flock, they fly, it stays, looks round and waddles after them.
// Then a tap on it. Then she chases them round for SECS seconds: the four stay a flock, it never leaves the ground or the square.
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), fat = `__p.dbg.figures.find(f => f.name === 'duif3')`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`); await t.sleep(4000); await t.ev(`__p.placeAt(4.6, 3.4)`); await t.sleep(2500); await t.shot('tmp-shots/duif-0.png');
  const info = `__p.toy('duiven').at[2][2]`;
  let a = await film(t, { every: 0.45, n: 36, cols: 6, crop: [150, 60, 480, 240], scale: 0.7, info }); await t.ev(`__p.walkTo(1.4, 0.9)`); await a.save('tmp-shots/duif-chase.jpg'); console.log(JSON.stringify(await t.ev(`__p.toy('duiven')`)));
  a = await film(t, { every: 0.12, n: 18, cols: 6, crop: [150, 60, 480, 240], scale: 0.7, info }); await t.click(...(await t.ev(`(f => __p.point(f.x, 0.25, f.z))(${fat})`))); await a.save('tmp-shots/duif-tap.jpg');
  const spots = [[3.2, 1.6], [-1.6, 1.4], [1.2, 1.8], [4.2, -0.4], [0, 2]]; let high = 0, seen = {}, worst = 0;
  for (let i = 0; i < +(process.env.SECS || 30) * 2; i++) { if (i % 5 === 0) await t.ev(`__p.walkTo(${spots[(i / 5) % 5]})`); const s = await t.ev(`({ a: __p.toy('duiven').at, h: ${fat}.hop, y: ${fat}.y })`); high = Math.max(high, s.h); seen[s.a[2][2]] = (seen[s.a[2][2]] || 0) + 1; const w = Math.hypot((s.a[2][0] - 1) / 4.6, (s.a[2][1] + 1) / 3.4); if (w > worst) { worst = w; if (w > 1.05) console.log('furthest', s.a[2]); } await t.sleep(500); }
  ok(!seen.go && !seen.lift && high < 0.2, 'never flies ' + JSON.stringify(seen)); ok(worst < 1.05, 'stays on the square ' + worst.toFixed(2)); await t.ev(`__p.walkTo(7, -1.5)`); await t.sleep(20000); const e = await t.ev(`__p.toy('duiven')`);
  ok(e.at.filter((q, i) => i !== 2).some(q => Math.hypot(q[0] - e.at[2][0], q[1] - e.at[2][1]) < 1.7), 'and in the end it is with them again ' + JSON.stringify(e)); await t.shot('tmp-shots/duif-1.png');
}
