// The birdwatcher's joke on each island (watcher.js), filmed as strips at 750 x 313.   SETS=dorp   NOUNI=1: before she has a unicorn
//   SETS=dorp TAPS=3 node cdp.mjs tests/t-paper-watchman.mjs
import { film } from './film.mjs';
export default async function (t) {
  const sets = (process.env.SETS || 'dorp').split(','),
    BEATS = { dorp: 2, bos: 2, wei: 2, strand: 2, regenboog: 4, kasteel: 5, sneeuw: 3 },
    NO = process.env.NOUNI,
    // (a long beat: the pictures further apart)
    LONG = { bos2: 0.55, wei2: 0.85, strand2: 0.5, sneeuw2: 0.75 },
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const until = async (x, s = 40) => {
    for (let i = 0; i < s * 4; i++) {
      if (await t.ev(`!!window.__p && !!(${x})`)) return true;
      await t.sleep(250);
    }
    ok(false, 'never: ' + x);
  };
  for (const s of sets) {
    const TAPS = +(process.env.TAPS || BEATS[s]);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=${s}${NO ? '&stage=zoek' : ''}`);
    await until('true');
    await t.sleep(2500);
    const W = `__p.watcher('${s}')`,
      [x, z] = (await t.ev(W)).at,
      side = +(process.env.SIDE || -1.7),
      tag = s + (NO ? '-nouni' : '');
    await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
    if (NO) await t.ev(`(u => { u.away = true; u.g.visible = false; })(__p.dbg.figures.find(f => f.name === 'unicorn'))`);
    await t.ev(`__p.placeAt(${x + side}, ${z + 1.3})`);
    await t.sleep(3000);
    await t.shot(`tmp-shots/man-${tag}-0.png`);
    // (round him in the picture)
    const p = await t.ev(`(f => { const v = f.point([100, 190]).project(__p.dbg.camera); return [(v.x + 1) * 375, (1 - v.y) * 156.5]; })(__p.dbg.figures.find(f => f.name === 'vogelaar-${s}'))`).catch(() => null),
      crop = p ? [Math.max(0, Math.min(490, p[0] - 130)), Math.max(0, Math.min(143, p[1] - 90)), 260, 170] : [200, 40, 420, 270];
    console.log('at', JSON.stringify([x, z, p]));
    for (let i = 1; i <= TAPS; i++) {
      const r = await film(t, { every: LONG[s + i] || 0.45, n: 16, cols: 4, crop, scale: 1.5, info: `JSON.stringify(${W}.mode)` });
      await t.ev(`__p.tap('vogelaar-${s}')`);
      if (process.env.AGAIN) {
        await t.sleep(1800);
        await t.ev(`__p.tap('vogelaar-${s}')`);
      }
      await r.save(`tmp-shots/man-${tag}-${i}.jpg`);
      await until(`!${W}.mode`);
    }
    await t.shot(`tmp-shots/man-${tag}-9.png`);
    ok((await t.ev(W)).found === TAPS, `${tag}: ${TAPS} taps, ${TAPS} beats`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
