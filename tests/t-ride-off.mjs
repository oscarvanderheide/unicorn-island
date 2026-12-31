// Getting off, and what a finger does, on whatever she rides (game/rideoff.js): she gets on with a tap, the paper hand comes, two or three
// taps make it go higher or faster, and a real click on the button has her off and standing on the ground.
//   RIDES=schommel,trampoline node cdp.mjs tests/t-ride-off.mjs     (names below; without RIDES: all of `RIDE`)     pictures: tmp-shots/off-*
const STAR = 'The fair: the star is hers, the sea is open';
// set or story point, where she stands, how she gets on (a tappable name, or code), what counts as "more" (or null), taps
const RIDE = {
  schommel: { set: 'dorp', on: `__p.toyDo('swing','board')`, at: [-25.6, -6.6], more: `Math.abs(__p.toy('swing').om)`, wait: 20 },
  bal: { set: 'dorp', on: `__p.toyDo('skippybal','bring'),__p.toyDo('skippybal','tap')`, at: [-25.6, -6.6], more: `__p.toy('skippybal').power` },
  wip: { set: 'dorp', at: [-29.5, -6.4], pt: `__p.screen('wip')`, more: `__p.toy('wip').best`, wait: 20 },
  hangmat: { set: 'dorp', at: [4.9, 13.6], pt: `__p.screen('hangmat')`, wait: 25, more: `Math.abs(__p.toy('hangmat').th)` },
  bank: { set: 'dorp', near: `__p.places('dorp').start`, pt: `__p.screen('bank')`, quiet: true },
  tenen: { set: 'dorp', at: [-20.2, 17.3], pt: `__p.point(-22.45, -0.5, 17.9)` },
  hobbel: { set: 'huis', on: `__p.tap('hobbel')`, more: `Math.abs(__p.toy('hobbel').om)` },
  bosschommel: { set: 'bos', on: `__p.tap('bosschommel')`, near: `__p.places('bos').crossing`, more: `__p.toy('verstoppertje').swing.high` },
  picknick: { set: 'bos', near: `__p.places('bos').picnic`, dx: 1.6, dz: 1.4, pt: `(p=>__p.point(p[0]-0.3,0.1,p[1]-1.5))(__p.places('bos').picnic)`, quiet: true },
  stoel: { set: 'boomhut', pt: `(p=>__p.point(p[0]-1.15,0.75,p[1]-0.2))(__p.places('boomhut').start)` },
  trampoline: { set: 'wei', on: `__p.tap('trampoline')`, more: `__p.toy('trampoline').want` },
  duikelrek: { set: 'wei', on: `__p.tap('duikelrek')`, more: `__p.toy('duikelrek').amp + __p.toy('duikelrek').turns` },
  strosprong: { set: 'wei', on: `__p.tap('strosprong')`, fast: true },
  sup: { set: 'strand', near: `__p.toy('sup').at`, dx: -1.6, on: `__p.tap('sup')`, wait: 25 },
  badeend: { set: 'strand', near: `__p.toy('badeend').at`, dx: 2, dz: 0.3, on: `__p.tap('badeend')` },
  step: { set: 'verkeer', on: `__p.tap('step')`, near: `__p.places('verkeer').rek` },
  skateboard: { set: 'verkeer', on: `__p.tap('skateboard')`, near: `__p.places('verkeer').rek` },
  trein: { set: 'verkeer', near: `__p.places('verkeer').station`, pt: `(p=>__p.point(p[0]-1.2,0.5,p[1]+0.9))(__p.places('verkeer').station)`, wait: 35, out: 40, quiet: true },
  auto: { set: 'verkeer', on: `__p.tap('auto')`, wait: 25 },
  zwaanboot: { story: 'The castle island: the arch is open', near: `__p.places('kasteel').lake`, on: `__p.tap('zwaanboot')`, wait: 20, out: 40 },
  draaimolen: { story: 'The castle island: over the bridge', near: `__p.places('kasteel').carousel`, on: `__p.tap('draaimolen')`, pt: `__p.screen('draaimolen')`, wait: 20 },
  warmebron: { set: 'kasteel', near: `__p.places('kasteel').spring`, pt: `__p.toy('warmebron').at.water`, wait: 20 },
  dirigent: { set: 'kasteelzaal', on: `__p.tap('dirigent')`, wait: 25 },
  kopjes: { story: STAR, at: [113.45, 63.73], pt: `__p.screenOf(113.45,0.6,60.53)`, wait: 40, out: 60 },
  zweefmolen: { story: STAR, near: `__p.toy('zweefmolen').at`, dx: 1.4, dz: 3.6, on: `__p.tap('zweefmolen')`, wait: 50, out: 60 },
  kermisrad: { story: STAR, at: [135.65, 66.53], pt: `__p.screenOf(135.65,3.2,60.53)`, wait: 50, out: 60 },
  pogo: { story: 'The fair: the fairy has asked, the stage door is open', at: [172.65, 67.93], pt: `(p=>__p.screenOf(155.05+p[0],0.9,53.53+p[1]))(__p.toy('werkplaats').pogo)`, wait: 20, more: `Math.abs(__p.toy('werkplaats').pogo[0] - 17)` },
  staart: { story: 'The fair: alone in the jungle', at: [137.75, 90.73], on: `__p.tap('schommelrank')`, wait: 30 },
  blad: { story: 'The fair: alone in the jungle', at: [129.15, 89.53], on: `__p.tap('rondblad0')`, wait: 30 }
};
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (e, s = 10) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(e)) return true;
        await t.sleep(100);
      }
      return false;
    },
    names = (process.env.RIDES || Object.keys(RIDE).join()).split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  let set = null;
  for (const n of names) {
    const r = RIDE[n];
    if (set !== (r.set || r.story)) {
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?${r.set ? 'set=' + r.set + '&' : ''}test`);
      await until('!!window.__p', 60);
      await t.sleep(1500);
      if (r.story) {
        await t.ev(`__p.story('${r.story}')`);
        await t.sleep(2500);
        await until('!!window.__p', 60);
        await t.sleep(1200);
      }
      set = r.set || r.story;
    }
    if (r.near) {
      await t.ev(`(p=>__p.placeAt(p[0]+${r.dx || 0},p[1]+${r.dz || 0}))(${r.near})`);
      await t.sleep(1200);
    }
    if (r.at) {
      await t.ev(`__p.placeAt(${r.at})`);
      await t.sleep(r.pt ? 4000 : 1500);
    }
    if (r.pt && r.near) await t.sleep(2500);
    if (r.pt) await t.shot(`tmp-shots/off-${n}-0.png`);
    if (r.pt) console.log('tap at', JSON.stringify(await t.ev(r.pt)));
    if (r.pt) await t.click(...(await t.ev(r.pt)));
    else await t.ev(`void (${r.on})`);
    if (!(await until('__p.rideOff().shown', r.wait || 14))) {
      ok(false, `${n}: no button. ${JSON.stringify(await t.ev('__p.info()')).slice(0, 300)}`);
      await t.shot(`tmp-shots/off-${n}-x.png`);
      continue;
    }
    if (r.fast) {
      await t.click(700, 260);
      ok(await until(`!__p.info().playing`, 10), `${n}: off at once`);
      await t.sleep(1500);
      ok(!(await t.ev('__p.info()')).lift, `${n}: and on her feet`);
      continue;
    }
    const hand = await until('__p.rideOff().hand', 4);
    ok(hand || r.quiet, `${n}: the hand shows`);
    await t.sleep(350);
    await t.shot(`tmp-shots/off-${n}-1.png`);
    if (r.more) {
      const a = await t.ev(r.more);
      let best = a;
      for (let i = 0; i < (r.taps || 6); i++) {
        // (on her herself half of the time: she stays on)
        const [x, y] = i % 2 ? [560, 200] : await t.ev('__p.herScreen()');
        await t.click(x, y);
        await t.sleep(500);
        best = Math.max(best, await t.ev(r.more));
      }
      ok(best > a, `${n}: taps give more (${(+a).toFixed(2)} to ${(+best).toFixed(2)})`);
      ok(await t.ev('__p.rideOff().shown'), `${n}: and she is still on it`);
      await t.shot(`tmp-shots/off-${n}-2.png`);
    }
    await t.click(700, 260);
    await t.sleep(200);
    await t.shot(`tmp-shots/off-${n}-3.png`);
    const off = await until(`!__p.rideOff().shown && !__p.info().playing`, r.out || 12),
      g = await t.ev('__p.info()');
    ok(off && !g.lift, `${n}: off by the button, at ${g.girl}`);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
