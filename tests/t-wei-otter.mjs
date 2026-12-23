// The otter in the meadow's tarn slides down the mountain's water slide: a hop off its end, a high jump, a somersault (critters2.js).
//   Q='&px=.4&msaa=0&dof=0' on a slow machine   node cdp.mjs tests/t-wei-otter.mjs
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (x, s = 60) => {
      for (let i = 0; i < s * 4; i++) {
        if (await t.ev(`!!window.__p && !!(${x})`)) return true;
        await t.sleep(250);
      }
      throw Error('never: ' + x);
    },
    wait = async s => {
      const t0 = await t.ev('__p.clock()');
      await until(`__p.clock() > ${t0 + s}`, 100);
    },
    O = `__p.toy('otter')`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const save = { v: 1, who: 'anna', stage: 'baby', gear: { oars: true, island: true }, seen: ['ei', 'eiland', 'buiten'], where: [50.6, 0.6], isle: ['wei', 44.15, 1.53] };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&load=${Buffer.from(JSON.stringify(save)).toString('base64url')}${process.env.Q || ''}`);
  await until(O);
  await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
  const [x, z] = await t.ev(`${O}.at`);
  await t.ev(`__p.placeAt(${x - 2.9}, ${z + 0.9})`);
  await wait(2.5);
  await t.shot('tmp-shots/otter-0.png');
  // (ONLY=3: the third alone; the first two pass unfilmed)
  for (const n of [1, 2, 3]) {
    if (process.env.ONLY && +process.env.ONLY !== n) {
      await t.ev(`__p.tap('otter')`);
      await until(`${O}.slides === ${n} && !${O}.mode`);
      continue;
    }
    const r = await film(t, { every: 0.28, n: +(process.env.N || 24), cols: 4, crop: [250, 0, 500, 313], scale: 0.8, info: `${O}.mode` });
    await t.ev(`__p.tap('otter')`);
    ok(await until(`${O}.mode === 'slide'`, 12), n + ': down the slide');
    await until(`${O}.mode === 'fly'`);
    await t.sleep(300);
    await t.shot(`tmp-shots/otter-${n}.png`);
    ok(await until(`!${O}.mode`, 12), 'and it floats again');
    const q = await t.ev(`${O}`);
    ok(Math.hypot(q.at[0] - x, q.at[1] - z) < 1.2 && Math.abs(q.up - 0.03) < 0.01, 'in its own pool ' + JSON.stringify(q));
    await wait(1);
    await r.save(`tmp-shots/otter-film${n}.jpg`);
  }
}
