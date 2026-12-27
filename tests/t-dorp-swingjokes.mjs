// The swing's two jokes on the village playground (swingjokes.js): her shape in the sand after a big jump, and the shoe that flies off.
//   PART=sheet | flat | far | shoe | paper  node cdp.mjs tests/t-dorp-swingjokes.mjs      pictures in tmp-shots/swj-*.jpg
import fs from 'node:fs';
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    part = process.env.PART || 'flat',
    ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s = 20) => {
      for (let i = 0; i < s * 10; i++) {
        const v = await t.ev(e);
        if (typeof v === 'string' && v.startsWith('ERR')) return console.log('FAIL', v), false;
        if (v) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  await until(`!!window.__p && !!__p.toy('swing')`);
  if (part === 'sheet') {
    const url = await t.ev(`(async () => {
      const { cutout } = await import('./cut.js'), { drawKid, KID } = await import('./kids.js');
      const all = []; for (const who of ['anna', 'fenna']) for (const [view, pose, f, wear] of [['back', 'plat', 0], ['back', 'plat', 1], ['back', 'plat', 0, { sock: true }], ['side', 'sit', 0, { sock: true }], ['side', 'hink', 1, { sock: true }], ['side', 'hink', 8, { sock: true }], ['side', 'stand', 0, { sock: true }], ['front', 'stand', 0, { sock: true }], ['back', 'walk', 3, { sock: true }]]) all.push([who, view, pose, f, wear || {}]);
      const c = document.createElement('canvas'); c.width = 9 * 170; c.height = 2 * 240 + 100; const g = c.getContext('2d'); g.fillStyle = '#ecd3a0'; g.fillRect(0, 0, c.width, c.height);
      all.forEach(([who, view, pose, f, wear], i) => g.drawImage(cutout(200, KID[who].foot + 18, q => drawKid(q, who, { view, pose, f, wear }), null, 2), (i % 9) * 170, Math.floor(i / 9) * 240, 165, 165 * (KID[who].foot + 18) / 200));
      const s = __p.dbg.figures.find(f => f.name === 'schoen').spec; for (const f of [0, 1]) g.drawImage(cutout(s.w, s.h, q => s.draw(q, f), null, 2), 20 + f * 160, 485, 132, 84);
      return c.toDataURL('image/jpeg', .9); })()`);
    if (!url.startsWith('data')) return console.log('FAIL', url);
    fs.mkdirSync('tmp-shots', { recursive: true });
    fs.writeFileSync('tmp-shots/swj-sheet.jpg', Buffer.from(url.split(',')[1], 'base64'));
    return;
  }
  await t.ev(`__p.placeAt(-25.6, -6.6)`);
  await t.sleep(2500);
  const on = async () => {
      await t.click(...(await t.ev(`__p.screen('swing')`)));
      ok(await until(`__p.toy('swing').mode === 'swing'`, 8), 'on the swing');
      await t.ev(`window.__push = setInterval(() => { const s = __p.toy('swing'); __p.keys(!s.on || window.__still || (Math.abs(s.th) < .2 && Math.abs(s.om) > (window.__max || 9)) ? [] : s.om > .12 ? ['d'] : s.om < -.12 ? ['a'] : s.th <= 0 ? ['d'] : ['a']); }, 25)`);
    },
    off = async (dir, fast = 2.3) => {
      // (no pushing past the speed asked for, so that the moment comes round again)
      await t.ev(`window.__max = ${fast} + .1`);
      ok(await until(`(() => { const s = __p.toy('swing'); return s.on && s.om * ${dir} > ${fast} && Math.abs(s.th) < .5; })()`, 25), 'a fast swing');
      await t.click(...(await t.ev(`__p.screen('girl')`)));
      await t.ev(`clearInterval(__push); __p.keys([])`);
    };
  if (part === 'flat' || part === 'far') {
    // (flat: hard to the east, softly to the west; far: hard to the west, over the seesaw)
    for (const dir of part === 'flat' ? [1, -1] : [-1]) {
      await on();
      await off(dir, dir > 0 || part === 'far' ? 2.3 : 1.7);
      const a = await film(t, { every: 0.2, n: 24, cols: 4, crop: [0, 30, 750, 250], scale: 0.7, info: `__p.toy('swing').mode + ' ' + __p.toy('schoen').mode` });
      await a.save(`tmp-shots/swj-${part}${dir}.jpg`);
      const holes = await t.ev(`__p.toy('zandvorm')`);
      console.log(JSON.stringify(holes));
      ok(await until(`!__p.toy('swing').on && !__p.toy('schoen').mode`, 15), 'off the swing, both shoes on');
      await t.shot(`tmp-shots/swj-${part}-after${dir}.png`);
      const g = await t.ev('__p.info()');
      ok(g.lift === 0 && !g.pose && (await t.ev(`__p.canReach(${g.girl[0]}, ${g.girl[1]})`)), 'she stands where she can walk on ' + g.girl);
    }
  } else {
    // (which spot: the first on the slide or the paper by itself; `shoe` waits for the one to the east, `paper` for the one to the west)
    const want = part === 'shoe' ? 1 : -1;
    for (let i = 0; i < 2; i++) {
      await t.ev(`__p.toyDo('schoen', 'next', ${want}, ${i})`);
      await on();
      ok(await until(`__p.toy('schoen').mode`, 30), 'the shoe is off');
      const a = await film(t, { every: 0.18, n: 20, cols: 4, crop: want > 0 ? [270, 40, 330, 190] : [90, 20, 330, 190], scale: 1.3, info: `__p.toy('schoen').mode` });
      await a.save(`tmp-shots/swj-${part}${i}.jpg`);
      await t.ev(`window.__still = true`);
      await t.ev(`__p.keys([' '])`);
      await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space' });
      await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space' });
      await t.ev(`clearInterval(__push); window.__still = false; __p.keys([])`);
      ok(await until(`!__p.toy('swing').on`, 6), 'off the swing');
      const b = await film(t, { every: 0.22, n: 20, cols: 4, crop: want > 0 ? [270, 40, 330, 190] : [90, 20, 330, 190], scale: 1.3, info: `__p.toy('schoen').mode` });
      await b.save(`tmp-shots/swj-${part}${i}-back.jpg`);
      ok(await until(`!__p.toy('schoen').mode && !__p.toy('schoen').sock`, 15), 'she has her shoe on again');
      await t.sleep(700);
    }
  }
}
