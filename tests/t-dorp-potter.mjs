// The raccoon and the hen potter about round the mud kitchen by themselves (game/brookplay.js potter): where they go in a minute and
// a half, that they stay near and never stick, what they do, and that a tap still gets the raccoon. tmp-shots/potter-<n>.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a);
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.ev('__p.placeAt(-6.2, 13.4)');
  await t.sleep(2500);
  await t.ev(`{ const F = n => __p.dbg.figures.find(f => f.name === n), R = F('wasbeer'), H = F('boomgaardkip');
    window.__log = []; setInterval(() => __log.push([R.x, R.z, R.frame, H.x, H.z, H.frame]), 100); }`);
  // (a picture as soon as one washes, and as soon as one pecks)
  for (const [n, js] of [
    ['wash', 'q[2] > 6'],
    ['peck', 'q[5] === 4'],
    ['walk', '(q[2] === 1 || q[2] === 2) && (q[5] === 1 || q[5] === 2)']
  ]) {
    let saw = false;
    for (let i = 0; i < 160 && !saw; i++) (await t.sleep(200), (saw = await t.ev(`(q => ${js})(__log[__log.length - 1] || [])`)));
    ok(n, saw);
    await t.shot(`tmp-shots/potter-${n}.png`);
  }
  await t.sleep(30000);
  const L = await t.ev('__log');
  for (const [who, i, most] of [
    ['raccoon', 0, 3.6],
    ['hen', 3, 3.6]
  ]) {
    const X = L.map(q => q[i]),
      Z = L.map(q => q[i + 1]);
    let still = 0,
      longest = 0;
    for (let k = 1; k < L.length; k++) {
      still = Math.hypot(X[k] - X[k - 1], Z[k] - Z[k - 1]) < 0.002 ? still + 1 : 0;
      longest = Math.max(longest, still);
    }
    const box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)].map(v => +v.toFixed(1));
    ok(who + ' stays by the kitchen', box[0] > -10.4 && box[1] < -2.5 && box[2] > 8.9 && box[3] < 13.6, box.join());
    ok(who + ' gets about', box[1] - box[0] > 1.2, 'longest stop (tenths of a second of the clock)', longest, 'of', L.length);
  }
  const p = await t.ev(`{ const f = __p.dbg.figures.find(f => f.name === 'wasbeer'); __p.point(f.x, 0.32, f.z) }`);
  await t.click(...p);
  let st;
  for (let i = 0; i < 50 && st !== 'raise'; i++)
    (await t.sleep(200), (st = await t.ev(`__p.toy('beek').animals.find(a => a[0] === 'wasbeer')[1]`)));
  ok('a tap: she lifts it', st === 'raise', st);
}
