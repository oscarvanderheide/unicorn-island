// The honey bear at the lemonade stand (lemonade.js), and only one honey bear anywhere: on the square at home; walking over
// to the market it is at its stand, and comes up from behind the counter; back home again.
//   SERVE=8862 PORT=9462 node cdp.mjs tests/t-paper-lemonade.mjs   (PART=stand|walk: only that part; W, H: the screen)
const O = [155.05, 53.53];
export default async function (t) {
  const part = process.env.PART || 'all', W = +(process.env.W || 750), H = +(process.env.H || 313);
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const both = async () => { const [l, k] = await t.ev(`[__p.toy('limonade'), __p.toy('koek')]`); /* (both of one frame) */ return { stand: l.here, home: k.bear, l }; };
  const until = async (f, secs) => { for (let i = 0; i < secs * 5; i++) { if (await f()) return true; await t.sleep(200); } return false; };
  const her = async () => { const g = (await t.ev('__p.info()')).girl; return [g[0] - O[0], g[1] - O[1]]; };
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('regenboog')`);
  if (part !== 'walk') {
    await t.ev(`__p.placeAt(${P.lemonade[0] - 2.6}, ${P.lemonade[1] + 1.4})`); await t.sleep(3500);
    const b = await both();
    ok(b.stand && !b.home, 'at the market: the bear is at its stand, not at home');
    await t.shot('tmp-shots/lemon-0.png');
    await t.ev(`__p.tap('limonadebeer')`);
    ok(await until(async () => (await both()).l.drinking, 10), 'a tap on the bear: she comes to the counter');
    await t.ev('__p.speed(0.25)');
    for (const [k, at] of [[1, 0.8], [2, 1.2]]) {
      await until(async () => (await both()).l.sip > at, 20);
      await t.shot(`tmp-shots/lemon-${k}.png`);
    }
    await t.ev(`__p.speed(${process.env.SPEED || 3})`);
    ok(await until(async () => !(await both()).l.drinking && !(await t.ev('!!__p.info().playing')), 8), 'she has drunk it and is free again');
    await t.ev(`__p.tap('limonade')`);
    ok(await until(async () => (await both()).l.drinks === 2, 8), 'a tap on the stand does the same');
    await until(async () => !(await both()).l.drinking, 8);
  }
  if (part !== 'stand') {
    await t.ev(`__p.placeAt(${O[0] - 4}, ${O[1] + 22.5})`); await t.sleep(3500);
    let b = await both(), was = b.stand;
    ok(b.home && !b.stand, 'on the square: at home with the little ones');
    await t.shot('tmp-shots/lemon-home.png');
    const seen = async (x, z) => { const s = await t.ev(`__p.screenOf(${O[0] + x}, 0.8, ${O[1] + z})`); return !!s && s[0] > 0 && s[0] < W && s[1] > 0 && s[1] < H; };
    for (const [x, z, end] of [[3, 20.6], [7.6, 19.2], [11.6, 13.6], [12.9, 8], [13.6, 1.6, 'market'], [12.9, 8], [11.6, 13.6], [7.6, 19.2], [3, 20.6], [-5, 19, 'back']]) {
      await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
      for (let i = 0; i < 45; i++) {
        await t.sleep(150);
        b = await both();
        const g = await her(), at = g.map(v => v.toFixed(1));
        if (b.stand === b.home || (b.home && b.l.up > 0)) ok(false, 'one bear, not ' + (b.stand ? 'two' : 'none') + ' at ' + at);
        if (b.stand !== was) {
          was = b.stand;
          const h = await seen(-3.7, 9.9), m = await seen(19.7, -0.6);
          ok(!h, `it goes ${was ? 'to its stand' : 'home'} unseen, she at ${at} (home in the picture ${h}, stand ${m})`);
        }
        if (Math.hypot(g[0] - x, g[1] - z) < 0.6) break;
      }
      if (process.env.DEBUG) console.log('   leg', x, z, JSON.stringify([await her(), b, (await t.ev('__p.info()')).shot, await t.ev(`__p.screenOf(${O[0] - 3.7}, 0.8, ${O[1] + 9.9})`)]));
      if (end) { ok(was === (end === 'market'), end === 'market' ? 'come to the market: it is at its stand' : 'back on the square: it is home'); await t.sleep(900); await t.shot(`tmp-shots/lemon-${end}.png`); }
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /EXC|Uncaught/i.test(l)).slice(0, 3)));
  console.log(bad ? `${bad} FAILED` : 'all good');
}
