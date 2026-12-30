// The meadow's outfit shop, looked at on the phone lying down.   ROOD=0 ONLY=out|in node cdp.mjs tests/shops/meadow.mjs -> tmp-shots/ms-*.png
import { film } from '../film.mjs';
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/`, part = process.env.ONLY || 'out';
  const until = async (e, s = 8) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?set=${part === 'out' ? 'wei' : 'breiwinkel'}`);
  await until('!!window.__p', 15); await t.sleep(1500); await until('!__p.info().playing', 20);
  const shot = n => t.shot(`tmp-shots/ms-${n}.png`);
  if (part === 'swing') {
    for (const [n, x, z] of [['shop', 96.4, 11.2], ['giant', 105, 6]]) {
      await t.ev('__p.placeAt(97.1, 1.1)'); await t.sleep(1200);
      const reel = await film(t, { every: 0.45, n: 16, crop: [0, 0, 750, 313], cols: 4, scale: 0.5 });
      await t.ev(`__p.walkTo(${x}, ${z})`); await reel.save(`tmp-shots/ms-swing-${n}.jpg`);
      await t.ev('__p.placeAt(85, 0)'); await t.sleep(600);
    }
  } else if (part === 'out') {
    for (const [n, x, z] of [['arrive', 97.9, 1.3], ['basin', 99.5, 5]]) { await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2200); await shot(n); }
    await t.ev('__p.placeAt(97.9, 1.3)'); await t.sleep(1500);
    await t.ev(`__p.walkTo(96.6, 11.3)`); await t.sleep(1500); await shot('way'); await t.sleep(3000);
    console.log(JSON.stringify(await t.ev('__p.info()'))); await shot('front');
    // west along the shore: the rock shuts it
    await t.ev(`__p.placeAt(91.2, 11.6)`); await t.sleep(1800); await shot('west');
    await t.ev(`__p.walkTo(84.5, 6.5)`); await t.sleep(3500); const w = await t.ev('__p.info()'); console.log('west', JSON.stringify([w.girl, w.set]));
    await t.ev(`__p.placeAt(98.0, 7.5)`); await t.sleep(1800);
    const [px, py] = await t.ev(`__p.point(92.7, 1.4, 10.0)`); console.log('tap at', px, py); await t.click(px, py);
    ok(await until(`__p.info().set === 'breiwinkel'`, 12), 'a tap on the shop brings her in'); await t.sleep(1500); await shot('in');
    const m = await t.ev(`__p.places('breiwinkel')`); await t.ev(`__p.walkTo(${m.start[0]}, ${m.start[1] + 1.2})`);
    ok(await until(`__p.info().set === 'wei'`, 8), 'and out again'); await t.sleep(1500); await shot('outagain'); console.log(JSON.stringify(await t.ev('__p.info()')));
  } else {
    await shot('room');
    for (let i = 0; i < 4; i++) { await t.ev(`__p.tap('wolmand')`); await until(`__p.toy('breiwinkel').stripes === ${i + 1}`, 5); }
    await shot('knit'); await t.ev(`__p.tap('wolmand')`); const reel = await film(t, { every: 0.5, n: 12, crop: [380, 0, 280, 230], cols: 6 }); await reel.save('tmp-shots/ms-ewe.jpg');
    console.log(JSON.stringify(await t.ev(`__p.toy('breiwinkel')`)));
    await t.ev(`__p.tap('breirek')`); ok(await until(`!!document.getElementById('shopbook')`, 8), 'the sheet opens'); await t.sleep(700); await shot('sheet');
    console.log(await t.ev(`[...document.querySelectorAll('.shop-card')].map(b => b.dataset.id + ' ' + b.innerText).join(' | ')`), await t.ev(`document.querySelectorAll('.shop-tab').length`));
    await t.ev(`__p.rich(100)`).catch(() => 0); await t.sleep(400);
    await t.ev(`document.querySelector('.shop-card[data-id=onesiebij]').click()`); await until(`document.querySelector('.shop-card[data-id=onesiebij]').classList.contains('on')`, 10); await t.sleep(600); await shot('bought');
    console.log(JSON.stringify(await t.ev(`__p.toy('breiwinkel')`)), await t.ev(`document.querySelectorAll('.shop-tab').length`));
    await t.ev(`document.querySelector('.shop-x').click()`); await t.sleep(400); await t.ev(`__p.walkTo(-260 + 60 + 0.2, 571.2)`); await t.sleep(1500); await shot('worn');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 4)));
}
