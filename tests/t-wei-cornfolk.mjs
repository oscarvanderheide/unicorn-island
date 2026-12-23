// The meadow, 2026-12-23: who holds up a stalk of corn by the bridge (cornprop.js), the farmer in his own field on the farm
// (fieldfolk.js), and the ewe, who thinks of her lamb only when she is tapped (corn.js).
//   ONLY=prop,near,field,ewe  TAPS=1,2,3  node cdp.mjs tests/t-wei-cornfolk.mjs
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || 'prop,near,field,ewe').split(','),
  O = [44.15, 1.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`,
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    js = async q => JSON.parse(await t.ev(`JSON.stringify(${q})`)),
    until = async (f, s = 20) => {
      for (let i = 0; i < s * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    ready = async () => {
      await until(() => t.ev('!!window.__p'), 15);
      await t.sleep(1500);
    },
    at = async (x, z) => {
      await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
      await t.sleep(2400);
    },
    prop = () => js(`__p.toy('steun')`);
  if (ONLY.some(o => o !== 'ewe')) {
    await t.go(url + '?test&set=wei');
    await ready();
  }
  if (ONLY.includes('prop')) {
    await at(-13.7, 2.55);
    await t.shot('tmp-shots/cf-landing.png');
    await at(-10.75, 2.3);
    await t.shot('tmp-shots/cf-start.png');
    for (const k of [1, 2, 3]) {
      const [x, y] = await js(`__p.screenOf('steuner')`),
        reel = await film(t, {
          every: [0.36, 0.44, 0.45][k - 1],
          n: 16,
          cols: 4,
          crop: [Math.max(0, Math.round(x - 110)), Math.max(0, Math.round(y - 100)), 250, 170],
          scale: 1.8,
          info: "__p.toy('steun').frame"
        });
      await t.ev(`__p.tap('steuner')`);
      await reel.save(`tmp-shots/cf-prop-${k}.jpg`);
      ok(await until(async () => !(await prop()).phase, 15), `tap ${k} ends by itself`);
    }
  }
  if (ONLY.includes('near')) {
    // she stands where he would tiptoe to: he stops before her, and still catches it
    await at(-10.6, 1.15);
    for (const k of [1, 2, 3]) {
      await t.ev(`__p.tap('steunmais')`);
      let least = 9;
      await until(async () => {
        const [a, b] = await js(`[__p.posOf('steuner'), __p.posOf('girl')]`).catch(() => [[0, 0], [9, 9]]);
        least = Math.min(least, Math.hypot(a[0] - b[0], a[1] - b[1]));
        return !(await prop()).phase;
      }, 15);
      console.log('tap', k, 'nearest to her', least.toFixed(2));
    }
    await t.shot('tmp-shots/cf-near.png');
  }
  if (ONLY.includes('field')) {
    for (const [name, x, z] of [
      ['gate', 10.4, 0.2],
      ['way', 11.2, -5.2],
      ['front', 10.9, -8.5],
      ['berries', 12.1, -10.4],
      ['garden', 14.0, -12.6]
    ]) {
      await at(x, z);
      await t.shot(`tmp-shots/cf-field-${name}.png`);
    }
    await at(11.6, -8.6);
    const p0 = await js(`__p.posOf('boer')`);
    ok(
      await until(async () => {
        const p = await js(`__p.posOf('boer')`);
        return Math.abs(p[1] - p0[1]) > 0.6;
      }, 16),
      'he works his way along the furrow'
    );
    await t.shot('tmp-shots/cf-field-on.png');
  }
  if (ONLY.includes('ewe')) {
    // with the egg, the lamb still lost: the ewe calls at the gate
    const save = {
      v: 1,
      who: 'anna',
      stage: 'ei',
      gear: { oars: true, island: true },
      seen: ['ei', 'eiland', 'buiten'],
      where: [6.0 + O[0] - 3, 0.6 + O[1]],
      isle: ['wei', ...O]
    };
    await t.go(url + '?test');
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
    await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
    await ready();
    const ooi = () => js(`__p.toy('ooi')`);
    console.log(JSON.stringify(await ooi()));
    ok((await ooi()).phase === 'wait', 'she calls at the gate');
    await at(6.2, 0.9);
    let seen = false;
    for (let i = 0; i < 16; i++) {
      seen ||= (await ooi()).think;
      await t.sleep(500);
    }
    ok(!seen, 'the girl beside her: no bubble');
    await t.shot('tmp-shots/cf-ewe-near.png');
    await t.ev(`__p.tap('schaap')`);
    ok(await until(async () => (await ooi()).think, 4), 'a tap: she thinks of her lamb');
    await t.sleep(600);
    await t.shot('tmp-shots/cf-ewe-tap.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
