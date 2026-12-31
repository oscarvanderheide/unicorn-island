// An island's outfit shop on the phone lying down.   ROOD=0 SHOP=fair|forest|beach ONLY=white|out|in node cdp.mjs tests/shops/shop.mjs -> tmp-shots/shop-*.png
import { film } from '../film.mjs';
const SHOPS = {
  fair: { set: 'regenboog', room: 'feestwinkel', toy: 'strikjesdoos', wear: 'papierjurk', count: 3, story: 'The fair: together again', white: 'The fair: ', out: 'feesthuis', views: [['square', 150.6, 76.6], ['far', 152, 71], ['door', 147.6, 77.9]], tap: [145.9, 1.4, 78.0], walk: [146.2, 77.35], foot: [147.6, 77.9, 146.2, 77.0] },
  forest: { set: 'bos', room: 'bladwinkel', toy: 'meetrups', wear: 'bladerjurk', count: 5, out: 'bladhut', views: [['boars0', -16.6, -51.6], ['glade', -19.3, -50.5], ['way', -18.4, -48.6], ['boars', -16.6, -51.6], ['west', -21.6, -50.2]], tap: [-22.0, 1.2, -52.2], foot: [-20.6, -51.6, -21.3, -53.1] },
  beach: { set: 'strand', room: 'badwinkel', toy: 'krabbenhuizen', wear: 'kwaljurk', count: 5, out: 'badhuis', views: [['arm', 83.1, 30.2], ['jetty', 80, 33.5], ['landing', 82.6, 27.9], ['porch', 83.0, 26.3], ['bar', 63.8, 29.6], ['ship', 69.4, 31.2]], tap: [83.1, 1.0, 25.2], foot: [83.75, 26.5, 83.75, 25.2] }
};
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/`, part = process.env.ONLY || 'out', name = process.env.SHOP || 'fair', D = SHOPS[name];
  const until = async (e, s = 8) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(part === 'in' ? `${base}?set=${D.room}` : D.story ? `${base}?test` : `${base}?set=${D.set}`);
  await until('!!window.__p', 15); await t.sleep(1200);
  if (part !== 'in' && D.story) { await t.ev(`__p.story(${JSON.stringify(part === 'white' ? process.env.STEP : D.story)})`); await t.sleep(1500); }
  await until('!__p.info().playing', 15);
  const shot = n => t.shot(`tmp-shots/shop-${name}-${n}.png`);
  if (part === 'out' || part === 'white') {
    for (const [n, x, z] of D.views) { await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2000); await shot(part + '-' + n); }
    if (part === 'white') {
      await t.ev(`__p.placeAt(150.6, 76.6)`); await t.sleep(1200);
      for (const [i, colour] of [99, 23, 17, 5].entries()) { await t.ev(`__p.toyDo('plein', 'reveal', { lamps: 15, string: 13, colour: ${colour} })`); await t.sleep(500); await shot('reveal-' + i); }
      await t.ev(`__p.toyDo('plein', 'reveal', null)`);
      await t.ev(`__p.walkTo(${D.walk[0]}, ${D.walk[1]})`); await t.sleep(2500);
      ok((await t.ev('__p.info().set')) === D.set, 'while it is white nobody walks in'); console.log(JSON.stringify(await t.ev(`__p.toy('${D.out}')`)));
    } else {
      await t.ev(`__p.placeAt(${D.views[0][1]}, ${D.views[0][2]})`); await t.sleep(1800);
      const [px, py] = await t.ev(`__p.point(${D.tap})`); console.log('tap at', px, py); await t.click(px, py);
      ok(await until(`__p.info().set === '${D.room}'`, 12), 'a tap on the shop brings her in'); await t.sleep(1500); await shot('entered');
      const m = await t.ev(`__p.places('${D.room}')`); await t.ev(`__p.walkTo(${m.start[0]}, ${m.start[1] + 1.2})`);
      ok(await until(`__p.info().set === '${D.set}'`, 8), 'and out again'); await t.sleep(1500); await shot('outagain');
      // (and on foot: from a step before the door towards it)
      await t.ev(`__p.placeAt(${D.foot[0]}, ${D.foot[1]})`); await t.sleep(900); await t.ev(`__p.walkTo(${D.foot[2]}, ${D.foot[3]})`);
      ok(await until(`__p.info().set === '${D.room}'`, 8), 'on foot through the door');
    }
  } else if (part === 'paper') {
    // the dress of her own wrapping paper: bought, then the paper is printed anew
    const buyIn = async () => { await t.ev(`__p.tap('${D.room}')`); await until(`__p.info().set === '${D.room}'`, 12); await t.sleep(900); await t.ev(`__p.tap('${D.room}rek')`); await until(`!!document.getElementById('shopbook')`, 8); await t.sleep(500); };
    await t.ev(`__p.placeAt(${D.views[2][1]}, ${D.views[2][2]})`); await t.ev('__p.rich(100)'); await t.sleep(900); await buyIn();
    await t.ev(`document.querySelector('.shop-card[data-id=papierjurk]').click()`); await until(`document.querySelector('.shop-card[data-id=papierjurk]').classList.contains('on')`, 8);
    await t.ev(`document.querySelector('.shop-x').click()`); const m = await t.ev(`__p.places('${D.room}')`); await t.ev(`__p.walkTo(${m.start[0]}, ${m.start[1] + 1.2})`); await until(`__p.info().set === '${D.set}'`, 8);
    console.log('prints', JSON.stringify(await t.ev(`__p.toyDo('kermis', 'mine', [[.2,.2,.3,0,'#d8574f'],[.5,.4,-.4,1,'#f7d04a'],[.7,.7,.2,2,'#fff4e2'],[.3,.8,0,3,'#8fb6e0']], '#3d7a74')`)));
    await t.sleep(1500); await shot('paper-out'); await buyIn(); await shot('paper-in'); await t.ev(`document.querySelector('.shop-x').click()`); await t.sleep(500); await shot('paper-rail');
  } else {
    await shot('room');
    for (let i = 0; i < D.count; i++) { await t.ev(`__p.tap('${D.toy}')`); await t.sleep(i ? 500 : 130); if (!i) await shot('play'); await t.sleep(500); }
    const reel = await film(t, { every: 0.6, n: 12, crop: [330, 0, 330, 260], cols: 4 }); await reel.save(`tmp-shots/shop-${name}-keeper.jpg`);
    console.log(JSON.stringify(await t.ev(`__p.toy('${D.room}')`)));
    await until('!__p.info().playing', 5);
    await t.ev(`__p.tap('${D.room}rek')`); ok(await until(`!!document.getElementById('shopbook')`, 8), 'the sheet opens'); await t.ev('__p.rich(100)'); await t.sleep(700);
    const buy = async id => { await t.ev(`document.querySelector('.shop-card[data-id=${id}]').click()`); ok(await until(`document.querySelector('.shop-card[data-id=${id}]').classList.contains('on')`, 10), 'buys ' + id); };
    await buy(D.wear); await t.sleep(600); await shot('sheet');
    await t.ev(`document.querySelector('.shop-x').click()`); await t.sleep(900); await shot('worn');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 4)));
}
