// The castle's court (docs/islands/kasteel-plan.md, 4 and 7; game/leeuw.js, ophaalbrug.js, herald() in set-kasteel.js)
//   SERVE=8830 PORT=9430 ONLY=<part> /…/cdp.sh tests/t-paper-kasteel-hof.mjs
//   look    the court, the lion, both wings, slack and tight
//   gag     the trumpeter over the water: fanfare, creak, a fitting falls, he ducks and comes up again
//   early   one chain tight: the dragon hands his ball over, in it goes by a finger, the bridge trembles, it comes back
//   open    both tight: the jaws close, the bridge comes down, the ball comes back, she walks over; after a reload it is down
//   again   afterwards the lion still takes the ball and gives it back
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || 'look';
  let bad = 0;
  const ok = (c, m, x) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : '  ' + JSON.stringify(x))); };
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if ((await t.ev(x)) === true) return true; await t.sleep(100); } return false; };
  const open = async q => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20);
    await t.ev(`__p.storyPoint(${JSON.stringify(q)})`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(1000);
  };
  const at = async n => { await t.ev(`(() => { const p = __p.places('kasteel')['${n}']; __p.placeAt(p[0], p[1]); })()`); await t.sleep(2600); };
  const lion = () => t.ev(`__p.toy('leeuw')`), orde = () => t.ev(`__p.toy('orde')`);
  const spot = async n => { const s = (await lion()).spots[n]; return t.ev(`__p.screenOf(${s})`); };
  const tap = async n => { const [x, y] = await spot(n); await t.click(x, y); };
  const shot = n => t.shot(`tmp-shots/kk-hof-${n}.png`);

  if (only === 'look') {
    for (const [q, k] of [['The castle island: up in the court', 'los'], ['The castle island: both chains tight', 'strak'], ['The castle island: over the bridge', 'over']]) {
      await open(q);
      for (const p of (process.env.PLACES || (k === 'los' ? 'court,lion,herald,west,werk,carousel,fair,werkplaats' : k === 'strak' ? 'court,lion' : 'court,inner')).split(',')) { await at(p); await shot(k + '-' + p); }
    }
  }
  if (only === 'gag') {
    await open('The castle island: up in the court'); await at('herald'); await t.sleep(4000);
    const p = await t.ev(`__p.screenOf('trompetter')`);
    await t.click(p[0], p[1]); ok(await until(`__p.toy('heraut').gag > 0`, 3), 'a tap on the trumpeter: he blows');
    await t.sleep(1500); await shot('gag-1'); await t.sleep(1900); await shot('gag-2'); ok(await until(`__p.toy('orde').fit === 0`, 3), 'the fitting falls');
    await t.sleep(2300); await shot('gag-3'); ok((await orde()).bridge === 0, 'the bridge is where it was'); ok(await until(`__p.toy('heraut').gag < 0`, 8), 'he is up again'); await shot('gag-4');
  }
  if (only === 'early' || only === 'open') {
    await open(only === 'early' ? 'The castle island: up in the court' : 'The castle island: both chains tight');
    if (only === 'early') await t.ev(`__p.call('orde', 'earn', 'west')`);
    await at('lion'); await until(`(() => { const a = __p.screen('draakje'), b = __p.info(); return a && a[0] > 20 && a[0] < 730 && a[1] > 0 && a[1] < 313; })()`, 12); await t.sleep(1500);
    await tap('mond'); await t.sleep(600); ok((await lion()).place === 'his' && !(await lion()).film, 'a tap on the lion with nothing in her hands: he growls, no more');
    await shot(only + '-0'); await t.sleep(900);
    await tap('bal'); ok(await until(`__p.toy('leeuw').film?.[0] === 'give'`, 4), 'a tap on the ball at his feet: he picks it up'); await t.sleep(1300); await shot(only + '-1');
    ok(await until(`__p.toy('leeuw').place === 'arms' && !__p.toy('leeuw').film`, 9), 'and hands it over'); await t.sleep(2200); await shot(only + '-2');
    if (only === 'early') {
      // her finger drags it into his mouth
      const a = await spot('bal'), b = await spot('mond');
      await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1] }] });
      for (let i = 1; i <= 12; i++) { await t.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a[0] + (b[0] - a[0]) * i / 12, y: a[1] + (b[1] - a[1]) * i / 12 }] }); await t.sleep(50); }
      await shot('early-3'); await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else await tap('kop');
    ok(await until(`__p.toy('leeuw').place === 'in'`, 9), 'in it goes'); await t.sleep(1000); await shot(only + '-4');
    if (only === 'early') {
      await t.sleep(1500); await shot('early-5'); await t.sleep(500); await shot('early-6');
      ok(await until(`__p.toy('leeuw').spat === 1`, 8), 'he spits it out'); ok(await until(`__p.toy('leeuw').place === 'his' && !__p.toy('leeuw').film`, 8), 'and it is with the dragon again');
      const s = await orde(); ok(s.bridge === 0 && s.west === 0 && s.east === 1, 'the bridge stands, one chain tight', s); await shot('early-7');
    } else {
      for (const n of [5, 6, 7, 8]) { await t.sleep(2500); await shot('open-' + n); }
      ok(await until(`__p.toy('orde').bridge === 1`, 12), 'the bridge is down'); await shot('open-9'); await t.sleep(1200); await shot('open-10');
      ok(await until(`__p.toy('leeuw').hatch > .3`, 9), 'the little door opens'); await t.sleep(700); await shot('open-11');
      ok(await until(`__p.toy('leeuw').place === 'his' && !__p.toy('leeuw').film`, 9), 'the ball is with the dragon'); await shot('open-12');
      const p = await t.ev(`__p.places('kasteel')`); await t.ev(`__p.placeAt(${p.stairs[0]}, ${p.stairs[1] - 4.4})`); await t.sleep(800); await t.ev(`__p.keys(['w'])`); await t.sleep(4200); await t.ev('__p.keys([])');
      const g = await t.ev('__p.info().girl'); ok(g[1] < p.inner[1] + 1.4, 'she walks over the bridge', [g, p.inner]); await shot('open-13');
      await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.sleep(1500); ok((await orde()).bridge === 1, 'after a reload it is still down');
    }
  }
  if (only === 'again') {
    await open('The castle island: over the bridge'); await at('lion'); await until(`(() => { const a = __p.screen('draakje'), b = __p.info(); return a && a[0] > 20 && a[0] < 730 && a[1] > 0 && a[1] < 313; })()`, 12); await t.sleep(1500);
    await tap('bal'); ok(await until(`__p.toy('leeuw').place === 'arms' && !__p.toy('leeuw').film`, 12), 'he hands it over'); await tap('kop');
    ok(await until(`__p.toy('leeuw').hatch > .8`, 14), 'out through the little door'); ok(await until(`__p.toy('leeuw').place === 'his' && !__p.toy('leeuw').film`, 9), 'and back to him'); await shot('again');
  }
  console.log(bad ? bad + ' FAILED' : 'all well');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
