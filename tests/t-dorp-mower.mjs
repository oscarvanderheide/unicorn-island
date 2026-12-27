// The push mower in the village's shed (game/mower.js): out of the shed, through the high grass behind the flower garden, the grass long again.
//   node cdp.mjs tests/t-dorp-mower.mjs      pictures: tmp-shots/mower-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765,
    m = () => t.ev(`__p.toy('maaier')`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    say = (ok, what, more) => console.log(ok ? 'ok   ' : 'FAIL ', what, JSON.stringify(more ?? '')),
    shot = n => t.shot(`tmp-shots/mower-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp&who=${process.env.WHO || 'anna'}`);
  await until(() => t.ev('!!window.__p'), 20);
  await t.sleep(2500);
  const walk = async (x, z, name, mid = 700) => {
    await t.ev(`__p.walkTo(${x}, ${z})`);
    await t.sleep(mid);
    if (name) await shot(name);
    await until(async () => {
      const [a, b] = (await t.ev('__p.info().girl')).slice(0, 2);
      return Math.hypot(a - x, b - z) < 0.6;
    }, 8);
  };
  await t.ev('__p.placeAt(3, 20.4)');
  await t.sleep(1500);
  await t.ev(`__p.toyDo('maaier', 'shedTap')`);
  await t.sleep(2500);
  await shot('1shed');
  await t.ev(`__p.toyDo('maaier', 'tap')`);
  say(await until(async () => (await m()).mode === 'held', 8), 'she has it', await m());
  await t.sleep(600);
  await walk(2, 23.2, '2front', 900);
  await walk(-5, 23.8, '3side', 1500);
  await shot('4left');
  await walk(-1, 24.4, '5right', 1200);
  const cut = await m();
  say(cut.cut > 40, 'grass cut', cut);
  await walk(-1.4, 22.6, '6back', 500);
  await t.ev(`__p.toyDo('maaier', 'tap')`);
  await t.sleep(500);
  say((await m()).mode === 'down', 'down', await m());
  await shot('7down');
  await t.sleep(16500);
  await shot('8grown');
  await t.ev(`__p.toyDo('maaier', 'tap')`);
  say(await until(async () => (await m()).mode === 'held', 8), 'taken again');
  await t.ev(`__p.toyDo('maaier', 'shedTap')`);
  say(await until(async () => (await m()).mode === 'shed', 15), 'back in the shed', await m());
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
