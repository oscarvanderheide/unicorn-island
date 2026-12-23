// The playground's people as contact sheets (sandkids.js, folk.js father). PART=sheet: every new drawing, big; tower: the boy by
// himself; topple: she runs through his tower; slide: a tap on him the second time; robot: his head under the bucket, close by; dig: the
// girl at her heap; father: a tap, she walks past, a second tap; midtap: a tap on the bucket at every point of a tower.
//   SERVE=<port> PORT=<cdp port> PART=tower node cdp.mjs tests/t-dorp-playground.mjs
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    part = process.env.PART || 'tower',
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    kids = `__p.toy('zandkinderen')`,
    until = async (e, s = 25) => {
      for (let i = 0; i < s * 5; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(200);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  await until(`!!window.__p && !!${kids}`);
  if (part === 'sheet') {
    const url = await t.ev(`(async () => {
      const { cutout } = await import('./cut.js'), { PLEIN } = await import('./pleincards.js'), { PEOPLE3 } = await import('./people3.js');
      const kid = n => __p.dbg.figures.find(f => f.name === n).spec, all = [];
      const add = (s, a, b) => { for (let i = a; i < b; i++) all.push([s, i]); };
      const n = kid('zandkind1').frames, S = n - 22;
      add(PEOPLE3.vader, 0, 9); add(PLEIN.emmer, 0, 3); add(PLEIN.zandtoren, 0, 4);
      add(kid('zandkind1'), S, S + 16); add(kid('zandkind2'), S - 5, S); add(kid('zandkind2'), S + 16, n);
      const c = document.createElement('canvas'); c.width = 1500; c.height = Math.ceil(all.length / 9) * 175;
      const g = c.getContext('2d'); g.fillStyle = '#9cb'; g.fillRect(0, 0, c.width, c.height);
      all.forEach(([s, i], k) => { const x = (k % 9) * 166, y = Math.floor(k / 9) * 175, q = 165 / Math.max(s.w, s.h);
        g.drawImage(cutout(s.w, s.h, c => s.draw(c, i), null, 1.4), x, y, s.w * q, s.h * q); g.fillStyle = '#000'; g.fillText(i, x + 4, y + 12); });
      return c.toDataURL('image/png'); })()`);
    fs.writeFileSync('tmp-shots/plg-sheet.png', Buffer.from(url.split(',')[1], 'base64'));
    return;
  }
  await t.ev(part === 'father' ? `__p.placeAt(-28.2, -8.6)` : `__p.placeAt(-25.6, -5.6)`);
  await t.sleep(2500);
  const spot = (n, y = 0.5) => t.ev(`(f => __p.point(f.x, (f.y || 0) + ${y}, f.z))(__p.dbg.figures.find(f => f.name === '${n}'))`),
    around = async (n, w, h, dx = 0) => {
      const p = await spot(n);
      return [Math.max(0, Math.min(750 - w, p[0] - w / 2 + dx)), Math.max(0, Math.min(313 - h, p[1] - h * 0.6)), w, h];
    };
  if (part === 'tower' || part === 'topple') {
    await until(`${kids}.build === 'fill'`);
    const a = await film(t, { every: 0.35, n: 42, cols: 7, crop: await around('zandkind2', 130, 110, 15), scale: 2, info: `${kids}.build + ' ' + ${kids}.tower` });
    if (part === 'topple') {
      await until(`${kids}.build === 'there'`);
      const p = await spot('zand-toren', 0.05);
      await t.click(p[0] + 4, p[1] + 60);
      await t.sleep(300);
    }
    await a.save(`tmp-shots/plg-${part}.jpg`);
    ok((await t.ev(`${kids}.towers`)) > 0, 'towers ' + JSON.stringify(await t.ev(kids)));
  }
  if (part === 'slide' || part === 'robot') {
    const n = part === 'slide' ? 2 : 1;
    if (n === 2) {
      await t.click(...(await spot('zandkind2')));
      ok(await until(`!!${kids}.robot`, 5), 'the first tap: a robot');
      await until(`!${kids}.robot`, 30);
      await until(`${kids}.build === 'pat'`, 20);
    }
    const a = await film(t, {
      every: n === 2 ? 0.35 : 0.3,
      n: 36,
      cols: n === 2 ? 6 : 9,
      crop: n === 2 ? [400, 30, 260, 180] : [330, 100, 240, 130],
      scale: n === 2 ? 1.2 : 1.2,
      info: `${kids}.robot + ' ' + ${kids}.ride`
    });
    await t.click(...(await spot('zandkind2')));
    if (n === 2) ok(await until(`!!${kids}.ride`, 5), 'the second: the slide');
    else {
      for (const i of [0, 1, 2, 3]) {
        await until(`${kids}.robot === '${['on', 'walk', 'walk', 'fall'][i]}'`);
        await t.sleep(i === 1 ? 500 : 200);
        if (i === 2) await t.click(...(await spot('zandkind2')));
        await t.sleep(300);
        await t.shot(`tmp-shots/plg-robot${i}.png`);
      }
    }
    await a.save(`tmp-shots/plg-${part}.jpg`);
    ok(await until(`!${kids}.robot && !${kids}.ride && ${kids}.build === 'fill'`, 30), 'and he fills his bucket again ' + JSON.stringify(await t.ev(kids)));
  }
  if (part === 'dig') {
    await until(`${kids}.job === 'dig'`);
    const a = await film(t, { every: 0.12, n: 56, cols: 8, crop: await around('zandkind1', 130, 100, 5), scale: 1.7, info: `''` });
    await a.save('tmp-shots/plg-dig.jpg');
    ok(await until(`${kids}.job === 'cheer'`, 40), 'and she cheers');
  }
  if (part === 'father') {
    const a = await film(t, { every: 0.4, n: 30, cols: 6, crop: [90, 20, 260, 160], scale: 1.2, info: `__p.toy('vader').frame` });
    await t.click(...(await spot('vader', 0.8)));
    await t.sleep(2300);
    await t.click(...(await spot('vader', 0.8)));
    await t.sleep(500);
    await t.shot('tmp-shots/plg-father2.png');
    await a.save('tmp-shots/plg-father.jpg');
    const s = await t.ev(`__p.toy('vader')`);
    ok(s.spies === 1 && s.caughts === 1, 'spied and caught ' + JSON.stringify(s));
    ok(await until(`!__p.toy('vader').up`, 15), 'and reads on');
    await t.ev(`__p.placeAt(-25.2, -6.0)`);
    await t.sleep(2500);
    await t.click(...(await spot('vader', 0.8)));
    await t.sleep(1000);
    await t.shot('tmp-shots/plg-father3.png');
  }
  if (part === 'midtap')
    for (const ph of ['fill', 'turn', 'lift', 'there', 'down', 'hm']) {
      ok(await until(`${kids}.build === '${ph}'`, 30), ph);
      const r = await t.ev(`${kids}.robots`);
      await t.ev(`__p.tap('zand-emmer')`);
      ok(await until(`${kids}.robot === 'walk'`, 8), '  bucket on');
      ok(await until(`${kids}.robots === ${r + 1}`, 30), '  and off again');
    }
}
