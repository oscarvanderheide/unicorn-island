// The pigeons of the village square: every one of the five flies up, tapped or walked at (Oscar, 2026-12-23); and a shot of the
// dog waiting beside its kennel.   SERVE=8840 PORT=9441 node cdp.mjs tests/t-dorp-pigeons.mjs
export default async function (t) {
  const port = process.env.SERVE, ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2000);
  await t.ev(`__p.placeAt(10.3, 1.6)`); await t.sleep(3000); await t.shot('tmp-shots/pd-dog.png');
  console.log('dog', JSON.stringify(await t.ev(`__p.toy('dog')`)));
  await t.ev(`__p.placeAt(4.8, 3.3)`); await t.sleep(3000); await t.shot('tmp-shots/pd-pigeons.png');
  const st = () => t.ev(`__p.toy('duiven')`);
  // each by a tap of its own
  for (let i = 1; i <= 5; i++) {
    for (let k = 0; k < 40 && (await st()).at[i - 1][2] !== 'idle'; k++) await t.sleep(300);
    await t.ev(`__p.tap('duif${i}')`);
    let up = false; for (let k = 0; k < 10 && !up; k++) { up = ['go', 'lift'].includes((await st()).at[i - 1][2]); if (!up) await t.sleep(60); }
    ok(up, 'tap: pigeon ' + i + ' flies');
  }
  await t.sleep(6000);
  // walking through them: every one she comes near goes up
  const seen = new Set();
  for (let n = 0; n < 8 && seen.size < 5; n++) {
    const s = await st(), i = [0, 1, 2, 3, 4].find(k => !seen.has(k)); await t.ev(`__p.walkTo(${s.at[i][0]}, ${s.at[i][1]})`);
    for (let k = 0; k < 14; k++) { (await st()).at.forEach((q, j) => q[2] === 'go' && seen.add(j)); if (k === 5 && n === 0) await t.shot('tmp-shots/pd-fly.png'); await t.sleep(300); }
  }
  ok(seen.size === 5, 'walking: flew up ' + [...seen]);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
