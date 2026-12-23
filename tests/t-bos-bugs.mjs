// The forest's ten bugs (game/bosbugs.js): she stands beside each, and every tap is filmed at a phone's size, the middle of the
// picture round the bug: tmp-shots/bug-<who>-<tap>.jpg. The first tap is a real one on the screen.
// WHO=rups0,lieveheersbeestje2 (default all) TAPS=3 N=12 EVERY=0.4 WHOLE=1 (the whole picture before the first tap)
import { film } from './film.mjs';
const BEATS = { lieveheersbeestje0: 2, lieveheersbeestje1: 3, lieveheersbeestje2: 3, lieveheersbeestje3: 3, lieveheersbeestje4: 5, rups0: 4, rups1: 3, rups2: 5, rups3: 3, rups4: 2 };
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=bos`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  for (const who of process.env.WHO ? process.env.WHO.split(',') : Object.keys(BEATS)) {
    const p = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('${who}'))`));
    await t.ev(`__p.watch('excuse', 5); __p.placeAt(${p[0] - 1.5}, ${p[1] + 0.1})`);
    await t.sleep(who === "lieveheersbeestje1" ? 9000 : 4000); // (the oak's camera glides for a while)
    const at = await t.ev(`__p.screen('${who}')`);
    await t.shot(`tmp-shots/bug-${who}-0.png`);
    const state = `__p.toy('bugs')['${who}']`;
    const broke = () => t.logs.find(l => /Uncaught/.test(l));
    if (broke()) break;
    for (let i = 1; i <= +(process.env.TAPS || BEATS[who]); i++) {
      const crop = [Math.max(0, Math.min(500, at[0] - 125)), Math.max(0, Math.min(133, at[1] - 110)), 250, 180];
      const reel = await film(t, { every: +(process.env.EVERY || 0.4), n: +(process.env.N || 12), cols: 4, scale: 1.2, crop, info: `(s => s.stage + ' ' + s.frame)(${state})` });
      if (i === 1) await t.click(...at);
      else await t.ev(`__p.tap('${who}')`);
      await t.sleep(200);
      if (broke()) break;
      if (!(await t.ev(state + '.busy'))) console.log('FAIL', who, 'tap', i, 'did nothing');
      await reel.save(`tmp-shots/bug-${who}-${i}.jpg`);
      for (let k = 0; k < 30 && (await t.ev(state + '.busy')); k++) await t.sleep(200);
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon|404/.test(l)).slice(0, 4)));
}
