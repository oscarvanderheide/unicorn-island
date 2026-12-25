// The painter on the mountain's second ledge paints the girl: first wrong, then right (game/folk.js painter, game/portrait.js).
//   WHO=fenna WEAR=kroon,jurkstip   Q='&px=.4&msaa=0&dof=0' on a slow machine   node cdp.mjs tests/t-paper-portrait.mjs
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  fs.mkdirSync('tmp-shots', { recursive: true });
  const who = process.env.WHO || 'anna',
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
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
    P = `__p.toy('schilder')`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const save = {
    v: 1, who, stage: 'baby', gear: { oars: true, island: true }, seen: ['ei', 'eiland', 'buiten'],
    where: [50.6, 0.6], isle: ['wei', 44.15, 1.53]
  };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&load=${Buffer.from(JSON.stringify(save)).toString('base64url')}${process.env.Q || ''}`);
  await until(P);
  await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
  await t.ev(`__p.wear(${JSON.stringify((process.env.WEAR || '').split(',').filter(Boolean))})`);
  const [x, z] = await t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === 'schilder'))`);
  await t.ev(`__p.placeAt(${x + 1.9}, ${z + 0.9})`);
  await wait(2.5);
  console.log('wears', JSON.stringify(await t.ev('__p.dbg.figures.find(f => f.kid).wear')));
  await t.shot(`tmp-shots/portret-${who}-0.png`);
  const r = await film(t, { every: 0.5, n: 24, cols: 4, crop: [150, 0, 450, 313], scale: 0.9, info: `${P}.shows + ' ' + ${P}.mode` });
  await t.ev(`__p.tap('schilder')`);
  ok(await until(`${P}.shows === 'wrong'`, 20), 'a tap: a portrait, not at all like her');
  await wait(0.5);
  await t.shot(`tmp-shots/portret-${who}-1.png`);
  await until(`!${P}.mode`);
  await wait(0.5);
  // (a real finger, on the big canvas itself)
  const q = await t.ev(`(f => { const v = f.point([95, 90]); return __p.point(v.x, v.y, v.z); })(__p.dbg.figures.find(f => f.name === 'ezel'))`),
    [px, py] = Array.isArray(q) ? q : [q.x, q.y];
  await t.click(px, py);
  ok(await until(`${P}.shows === 'right'`, 20), 'the next: her');
  await wait(1);
  await t.shot(`tmp-shots/portret-${who}-2.png`);
  await r.save(`tmp-shots/portret-${who}.jpg`);
  for (let k = 1; k <= 3; k++) {
    await until(`!${P}.mode`);
    await t.ev(`__p.tap('schilder')`);
    ok(await until(`${P}.pic === ${k}`, 12), 'a picture of her own, ' + k);
    if (k === 1) ok((await t.ev(`${P}.shows`)) === 'own', 'on the same canvas');
    if (k === 2) await t.shot(`tmp-shots/portret-${who}-2b.png`);
  }
  await wait(0.4);
  await t.shot(`tmp-shots/portret-${who}-3.png`);
  await until(`!${P}.mode`);
  await t.ev(`__p.tap('schilder')`);
  ok(await until(`${P}.shows === 'wrong' && ${P}.tries === 1`, 20), 'and round again: another wrong one');
  await wait(0.5);
  await t.shot(`tmp-shots/portret-${who}-4.png`);
}
