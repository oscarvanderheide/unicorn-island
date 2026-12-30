// What she bought in one shop can be put on in the other: bought in the village, worn in the meadow, and the other way round.
//   ROOD=0 node cdp.mjs tests/shops/owned.mjs -> tmp-shots/own-*.png
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/`;
  const until = async (e, s = 8) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m), card = id => `document.querySelector('.shop-card[data-id=${id}]')`;
  const page = async i => { await t.ev(`document.querySelectorAll('.shop-tab')[${i}].click()`); await t.sleep(250); };
  const open = async shop => { await t.ev(`__p.tap('${shop === 'winkel' ? 'toonbank' : 'breirek'}')`); ok(await until(`!!document.getElementById('shopbook')`), shop + ': the sheet opens'); await t.sleep(500); };
  const buy = async (i, id) => { await page(i); await t.ev(`${card(id)}.click()`); ok(await until(`${card(id)}.classList.contains('own')`, 12), 'bought ' + id); };
  const wearAll = async (shop, want) => {
    const n = await t.ev(`document.querySelectorAll('.shop-tab').length`), seen = [];
    for (let i = 0; i < n; i++) {
      await page(i); await t.shot(`tmp-shots/own-${shop}-${i}.png`);
      for (const id of await t.ev(`[...document.querySelectorAll('.shop-card.own')].map(b => b.dataset.id)`)) {
        if (await t.ev(`${card(id)}.classList.contains('on')`)) { await t.ev(`${card(id)}.click()`); await t.sleep(150); }
        await t.ev(`${card(id)}.click()`); await t.sleep(150); if (await t.ev(`${card(id)}.classList.contains('on')`)) seen.push(id);
      }
    }
    ok(want.every(id => seen.includes(id)), `${shop}, ${n} pages: put on ${seen}`);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?set=winkel`); await until('!!window.__p', 15); await t.sleep(1200); await t.ev('__p.rich(400)');
  await open('winkel'); await buy(0, 'jurkster'); await buy(1, 'kroon'); await buy(2, 'vlinder'); await t.ev(`document.querySelector('.shop-x').click()`);
  await t.ev(`__p.load('breiwinkel')`); await until(`__p.info().set === 'breiwinkel'`); await t.sleep(800);
  await open('breiwinkel'); await buy(0, 'onesiebij'); await t.ev(`document.querySelector('.shop-x').click()`); await t.sleep(300); await open('breiwinkel');
  await wearAll('breiwinkel', ['jurkster', 'kroon', 'vlinder', 'onesiebij']); await t.ev(`document.querySelector('.shop-x').click()`);
  await t.ev(`__p.load('winkel')`); await until(`__p.info().set === 'winkel'`); await t.sleep(800);
  await open('winkel'); await wearAll('winkel', ['jurkster', 'kroon', 'vlinder', 'onesiebij']);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3)));
}
