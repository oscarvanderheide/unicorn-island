// The workshop's gate in the fair's street: how it looks shut, open while all is white, and in colour; and one tap in it, from several sides.
//   ONLY=shut,open,gay,out (out: the fairy and the girl come through it with the roll, a picture every third of a second; SPEED=1) node cdp.mjs tests/t-fair-gate.mjs
export default async function (t) {
  const O = [155.05, 53.53],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    her = async () => (await js('__p.info()')).girl.map((v, i) => +(v - O[i]).toFixed(1)),
    ok = (is, what) => console.log(is ? 'ok   ' : 'FAIL ', what);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  const STEPS = { shut: 'The fair: through the great doors, all white', open: 'The fair: the fairy has asked, the stage door is open', gay: 'The fair: the star is hers, the sea is open' };
  for (const [k, name] of Object.entries(STEPS)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(k)) continue;
    await t.ev(`__p.story('${name}')`);
    await t.sleep(3000);
    for (const [i, [x, z]] of [[-3, 20.6], [0.6, 19.4], [-3, 12.4]].entries()) {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(2200);
      await t.shot(`tmp-shots/gate-${k}-${i}.png`);
      if (k === 'shut') continue;
      const s = await js(`__p.screenOf(${O[0] + 3.4}, 1.1, ${O[1] + 17.2})`);
      if (s[0] < 0 || s[0] > 750) {
        console.log('     ', k, i, 'the gate is not in the picture');
        continue;
      }
      await t.click(...s);
      let p;
      for (let n = 0; n < 40 && (p = await her())[0] < 6; n++) await t.sleep(250);
      ok(p[0] >= 6, `${k}: one tap in the gate from ${x}, ${z}, and she is in the workshop (${p})`);
      if (!i) await t.shot(`tmp-shots/gate-${k}-in.png`);
    }
  }
  if (!process.env.ONLY || process.env.ONLY.split(',').includes('out')) {
    await t.ev(`__p.story('The fair: the roll is small, to the fairy')`);
    await t.sleep(5000);
    const fee = () => js(`__p.toy('fee')`);
    for (let n = 0; n < 4 && !(await fee()).film; n++) {
      const f = (await fee()).at;
      await t.click(...(await js(`__p.screenOf(${f[0]}, 0.5, ${f[1]})`)).slice(0, 2));
      await t.sleep(2500);
    }
    for (let n = 0; n < 60 && !((await fee()).film && (await fee()).t > 4.2); n++) await t.sleep(200);
    for (let n = 0; n < 9; n++) {
      await t.shot(`tmp-shots/gate-out-${String(n).padStart(2, '0')}.png`);
      await t.sleep(200);
    }
    const at = await her();
    ok(at[0] < 5, `out on the street (${at.slice(0, 2)})`);
  }
}
