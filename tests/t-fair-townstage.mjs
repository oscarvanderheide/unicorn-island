// The theatre in the fair's town hall: how it looks from the street, how it opens, and its scenes.
//   AT=look|grow|play|white node cdp.mjs tests/t-fair-townstage.mjs     (play: N=2 T=1.5,3.6; parts can run side by side)
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const { AT = 'look', N = '0', T = '1.5,3.6' } = process.env,
    O = [155.05, 53.53],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('toneel')`),
    shot = n => t.shot(`tmp-shots/ts-${n}.png`),
    ok = (is, what, more) => console.log(is ? 'ok   ' : 'FAIL ', what, more === undefined ? '' : JSON.stringify(more)),
    until = async (f, secs = 10) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2000);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    at = async (x, z, wait = 3000) => {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(wait);
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(AT === 'white' ? 'The fair: through the great doors, all white' : 'The fair: together again')})`);
  await t.sleep(2000);
  await ready();
  if (AT === 'white') {
    await shot('white');
    return console.log('     ', JSON.stringify(await toy()));
  }
  if (AT === 'grow') {
    await at(-3, 20, 500);
    await t.ev(`__p.toyDo('toneel', 'again')`);
    for (const g of [0.02, 0.3, 0.6, 0.8]) {
      await until(async () => (await toy()).grown >= g, 12);
      await shot('grow-' + g);
    }
    return console.log('     ', JSON.stringify(await toy()));
  }
  ok(await until(async () => (await toy()).grown >= 1, 14), 'it is open', await toy());
  if (AT === 'look') {
    for (const [i, [x, z]] of [[-2.4, 24.4], [-3, 18.5], [-3.6, 12]].entries()) {
      await at(x, z);
      await shot('look-' + i);
    }
    return;
  }
  // one scene, by a tap on the curtain from the street's middle
  await at(-3.4, 12);
  await t.ev(`__p.toyDo('toneel', 'go', ${N}, 'shut')`);
  await tap(-3, 2.2, 6.7);
  ok(await until(async () => (await toy()).does === 'plays', 8), 'a tap and it plays', await toy());
  for (const s of T.split(',')) {
    await until(async () => (q => q.does !== 'plays' || q.t >= +s)(await toy()), 12);
    await shot(`play-${N}-${s}`);
  }
  console.log('     street', JSON.stringify(await js(`__p.toy('uitlenen')`)));
}
