// The ride round the fair (docs/islands/regenboog-fair-plan.md, "The ride") as strips of pictures: from the boat at the station to the jetty.
//   node cdp.mjs tests/t-fair-ride.mjs                 TAPS=0 nobody taps; TAPS=4 a child that taps four times a second (1 as usual)
//   ONLY=again node cdp.mjs tests/t-fair-ride.mjs      the ordinary cart, once round and home
import { film } from './film.mjs';
export default async function (t) {
  const again = process.env.ONLY === 'again',
    taps = +(process.env.TAPS ?? 1),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('achtbaan')`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    },
    info = `(o => o.ph + ' v' + o.v + ' y' + o.y + ' g' + o.goal)(__p.toy('achtbaan'))`,
    strip = (n, every, cols = 4) => film(t, { every, n, cols, crop: [0, 0, 750, 313], scale: 0.5, info });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(again ? 'The fair: the star is hers, the sea is open' : 'The fair: the boat on its rails')})`);
  await t.sleep(2500);
  await ready();
  if (again) {
    await t.ev(`__p.placeAt(...(([x, z]) => [x, z])(__p.places('regenboog').platform ?? [0, 0]))`);
    await t.sleep(1500);
  }
  const g = (await js('__p.info()')).girl,
    [x, z] = [g[0] - 26.4 * 0 - 1.6, g[1] - 1.2],
    at = await js(`__p.screenOf(${x}, 1.0, ${z})`);
  await t.shot('tmp-shots/ride-0-station.png');
  console.log('tap on', await t.ev(`JSON.stringify(__p.tapPoint(${at[0]}, ${at[1]}))`));
  const first = await strip(20, again ? 1.8 : 1.4);
  await t.click(at[0], at[1]);
  if (!(await until(async () => (await toy()).ph, 10))) {
    console.log('FAIL the ride does not begin', JSON.stringify(await js('__p.info()')).slice(0, 400));
    return;
  }
  await first.save('tmp-shots/ride-1-round.jpg');
  if (!again) {
    console.log((await until(async () => (await toy()).ph === 'swing', 40)) ? 'ok   the dip' : 'FAIL no dip');
    const rest = await strip(40, taps ? 0.65 : 1, 5);
    let n = 0;
    const t0 = Date.now();
    while ((await toy()).ph === 'swing' && Date.now() - t0 < 60000) {
      if (taps) (await t.click(375, 170), n++);
      await t.sleep(1000 / (taps || 2));
    }
    console.log('     up after', n, 'taps', JSON.stringify(await toy()));
    await rest.save('tmp-shots/ride-2-hill.jpg');
    console.log('     at the end', JSON.stringify(await toy()), JSON.stringify(await js(`__p.toy('kermis')`)));
    await t.shot('tmp-shots/ride-3-jetty.png');
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
}
