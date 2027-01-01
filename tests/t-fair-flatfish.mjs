// The flatfish on the shore before the fair's jungle (game/fair-flatfish.js), by taps.
//   PART=ride  the eyes, a ride, faster, a leap, off, and he lies down somewhere else
//   PART=tail  (she has been sent away) he swims her out to the reed, she has a tail, and is back on the shore
//   OTHER=1    with the other girl
//   node cdp.mjs tests/t-fair-flatfish.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const part = process.env.PART || 'ride',
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/flatfish-${part}${process.env.OTHER ? 'b' : ''}-${n}.png`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 12; i++) {
        if (await f()) return true;
        await t.sleep(80);
      }
      return false;
    },
    v = () => js(`__p.toy('platvis')`),
    does = n => async () => (await v()).does === n,
    [OX, OZ] = [155.05, 53.53],
    put = async (x, z) => {
      await t.ev(`__p.placeAt(${OX + x}, ${OZ + z})`);
      await t.sleep(1300);
    },
    click = async (x, y, z) => {
      const s = await js(`__p.screenOf(${OX + x}, ${y}, ${OZ + z})`);
      await t.click(s[0], s[1]);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1.5, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'), 30);
  await t.sleep(1000);
  if (process.env.OTHER) {
    await until(async () => (await t.ev('__p.swap()')) === true, 20);
    await t.sleep(1500);
  }
  await t.ev(`__p.story('The fair: alone in the jungle')`);
  await t.sleep(2500);
  await t.ev(
    `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
  );
  await until(async () => !(await js('__p.info()')).playing, 20);
  if (part === 'tail') {
    await t.ev(`__p.toyDo('vermomming', 'refused')`);
    await put(-4, 30.2);
    await t.sleep(600);
  }
  await put(...(part === 'tail' ? [-26.2, 43.6] : [-13.6, 45.9]));
  await t.sleep(900);
  await shot('0-eyes');
  const at = await v();
  if (part === 'ride') {
    await put(at.x + 1, at.z + 0.3);
    await shot('1-beside');
    await click(at.x - 0.5, -0.1, at.z);
  } else await click(at.x, -0.1, at.z);
  ok(await until(does('goes'), 8), 'she rides him: ' + JSON.stringify(await v()));
  await shot('2-rides');
  if (part === 'ride') {
    let high = 0;
    for (let i = 0; i < 9; i++) {
      await t.click(420, 250);
      await t.sleep(170);
      const q = await v();
      if (q.high > 0.3 && !high) {
        high = q.high;
        await shot('3-leap');
      }
      if (i === 3) await shot('3-fast');
    }
    ok(high > 0, 'fast, and a tap is a leap');
    await until(async () => (await v()).high > 0.55, 9);
    await shot('4-hole');
    await until(async () => (await v()).high === 0, 4);
    await t.ev(`document.getElementById('off').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
    ok(await until(async () => !(await js('__p.info()')).playing, 6), 'off by the button');
    await shot('5-off');
    ok(await until(does('digs'), 12), 'he goes to another bed');
    await shot('6-digs');
    ok(await until(does('lies'), 6), JSON.stringify(await v()));
  } else {
    ok((await v()).trip, 'out to the reed');
    await until(async () => (await v()).x < -28.6, 9);
    await shot('3-sea');
    ok(await until(does('picks'), 9), 'at the reed');
    for (const n of [1, 2, 3]) {
      await t.sleep(70);
      await shot('4-picks' + n);
    }
    ok(await until(async () => (await js(`__p.toy('vermomming')`)).worn === 's', 4), 'she has a tail');
    await shot('5-tail');
    await until(async () => (await v()).x > -28, 9);
    await shot('6-back');
    ok(await until(async () => !(await js('__p.info()')).playing, 9), 'and is on the shore again');
    await t.sleep(250);
    await shot('7-shore');
    console.log(JSON.stringify(await v()), JSON.stringify((await js('__p.info()')).girl));
  }
  for (const l of t.logs) if (/error|not a|undefined/i.test(l)) console.log('LOG', l.slice(0, 300));
}
