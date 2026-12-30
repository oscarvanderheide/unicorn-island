// One thing bought in every shop, and all of it can be put on in every shop.   ROOD=0 node cdp.mjs tests/shops/every.mjs -> tmp-shots/every-*.png
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/`,
    SHOPS = { winkel: ['toonbank', 'jurkster'], breiwinkel: ['breirek', 'onesiebij'], feestwinkel: ['feestwinkelrek', 'taarthoed'], bladwinkel: ['bladwinkelrek', 'bladerjurk'], badwinkel: ['badwinkelrek', 'onesiehaai'] };
  const until = async (e, s = 8) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e)) return true; await t.sleep(100); } return false; };
  const ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m), card = id => `document.querySelector('.shop-card[data-id=${id}]')`;
  const page = async i => { await t.ev(`document.querySelectorAll('.shop-tab')[${i}]?.click()`); await t.sleep(200); };
  const into = async shop => { await t.ev(`__p.load('${shop}')`); await until(`__p.info().set === '${shop}'`); await t.sleep(500); await t.ev(`__p.tap('${SHOPS[shop][0]}')`); if (!(await until(`!!document.getElementById('shopbook')`))) ok(false, shop + ': no sheet'); await t.sleep(300); };
  const out = async () => { await t.ev(`document.querySelector('.shop-x').click()`); await until(`!document.getElementById('shopbook')`); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}?set=winkel`); await until('!!window.__p', 15); await t.sleep(1200); await t.ev('__p.rich(400)');
  const all = Object.values(SHOPS).map(q => q[1]);
  for (const [shop, [, id]] of Object.entries(SHOPS)) {
    await into(shop);
    for (let i = 0; !(await t.ev(`!!${card(id)}`)) && i < 4; i++) await page(i);
    await t.ev(`${card(id)}.click()`); ok(await until(`${card(id)}.classList.contains('own')`, 12), `${shop}: bought ${id}`); await out();
  }
  for (const shop of Object.keys(SHOPS)) {
    await into(shop);
    const n = Math.max(1, await t.ev(`document.querySelectorAll('.shop-tab').length`)), seen = [];
    for (let i = 0; i < n; i++) {
      await page(i); if (i === 1) await t.shot(`tmp-shots/every-${shop}.png`);
      for (const id of all) {
        if (seen.includes(id) || !(await t.ev(`!!${card(id)}`))) continue;
        if (await t.ev(`${card(id)}.classList.contains('on')`)) { await t.ev(`${card(id)}.click()`); await t.sleep(120); }
        await t.ev(`${card(id)}.click()`); await t.sleep(120); if (await t.ev(`${card(id)}.classList.contains('on')`)) seen.push(id);
      }
    }
    ok(all.every(id => seen.includes(id)), `${shop}, ${n} pages: put on ${seen}`); await out();
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3)));
}
