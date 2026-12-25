// Is every way on the meadow open? ONLY=walk (from place to place on her own feet: PLACES=start,corn,... , each reached from
// the one before), boat (the boat comes to the jetty, she gets in, rows off and lands there again), ewe (the first time: with
// her lamb back the ewe opens the gate and the two walk to the pasture), climb (up the mountain's four walls)
const O = [44.15, 1.53];
export default async function (t) {
  const only = process.env.ONLY || 'walk',
    url = `http://127.0.0.1:${process.env.SERVE}/game/`;
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  const low = '&px=.12&msaa=0&dof=0',
    ready = async () => {
      for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
      if ((await t.ev('!!window.__p')) !== true) throw Error('the game did not load: is serve.py running?');
      await t.sleep(1000);
      // (one frame in 1.5 s is drawn: the game's own clock then keeps up on a slow machine)
      await t.ev(`(r => { const draw = r.render.bind(r); let at = 0; r.render = (...a) => { if (performance.now() - at < 1500) return; draw(...a); at = performance.now(); }; })(__p.dbg.renderer)`);
    },
    until = async (js, s) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(100)) if ((await t.ev(js)) === true) return true;
      return false;
    },
    girl = () => t.ev(`(g => [+(g.x - ${O[0]}).toFixed(1), +(g.z - ${O[1]}).toFixed(1)])(__p.dbg.figures.find(f => f.name === 'girl'))`);
  if (only === 'walk') {
    await t.go(`${url}?test&set=wei${low}`);
    await ready();
    const names = (process.env.PLACES || 'start,corn,gap,ridge,farmer,bakery,sheep,valley').split(','),
      P = await t.ev(`__p.places('wei')`);
    await t.ev(`__p.placeAt(${P[names[0]]})`);
    await t.sleep(1000);
    for (const n of names.slice(1)) {
      const [x, z] = P[n];
      await t.ev(`__p.walkTo(${x}, ${z})`);
      const there = await until(`(g => Math.hypot(g.x - ${x}, g.z - ${z}) < .7)(__p.dbg.figures.find(f => f.name === 'girl'))`, 30);
      ok(there, 'to ' + n + (there ? '' : ', stopped at ' + JSON.stringify(await girl())));
      if (!there) await t.ev(`__p.placeAt(${x}, ${z})`);
    }
  }
  if (only === 'boat') {
    await t.go(`${url}?test&set=wei${low}`);
    await ready();
    const boot = () => t.ev(`(b => ({ at: b.at, lies: b.lies, mode: b.mode, boat: b.boat }))(__p.toy('boot'))`);
    await t.ev(`__p.gear({ oars: true, island: true })`);
    await t.ev(`__p.placeAt(${6.3 + O[0]}, ${8.2 + O[1]})`);
    ok(await until(`__p.toy('boot').lies === 'wei' && !__p.toy('boot').empty`, 60), 'the boat comes to the jetty: ' + JSON.stringify(await boot()));
    await t.sleep(1000);
    await t.ev(`__p.tap('boot')`);
    ok(await until(`__p.toy('boot').mode === 'sail'`, 20), 'she gets in and rows: ' + JSON.stringify(await boot()));
    const [bx, bz] = (await boot()).boat || [6.3 + O[0], 11 + O[1]];
    await t.ev(`__p.sail(${bx}, ${bz + 9})`);
    await t.sleep(9000);
    console.log('out', JSON.stringify(await boot()));
    await t.ev(`__p.sail(${bx}, ${bz})`);
    ok(await until(`__p.toy('boot').mode !== 'sail'`, 25), 'near the jetty it glides in: ' + JSON.stringify(await boot()));
    await t.sleep(5000);
    ok((await girl())[1] < 12, 'and she stands on the jetty: ' + JSON.stringify([await girl(), await boot()]));
    await t.ev(`__p.walkTo(${6.3 + O[0]}, ${2.4 + O[1]})`);
    ok(await until(`(g => g.z < ${3 + O[1]})(__p.dbg.figures.find(f => f.name === 'girl'))`, 15), 'and walks ashore: ' + JSON.stringify(await girl()));
  }
  if (only === 'climb') {
    await t.go(`${url}?test&set=wei${low}`);
    await ready();
    const P = await t.ev(`__p.places('wei')`),
      high = () => t.ev(`+__p.info().girl[2].toFixed(1)`);
    await t.ev(`__p.placeAt(${P.climb})`);
    await t.sleep(1000);
    for (const [i, h] of [
      [1, 3.2],
      [2, 6.4],
      [3, 9.4],
      [4, 12.2]
    ]) {
      await t.ev(`__p.tap('klimwand${i}')`);
      ok(await until(`__p.info().girl[2] > ${h - 0.4}`, 40), 'up wall ' + i + ': ' + (await high()));
      await t.sleep(1200);
    }
  }
  if (only === 'ewe') {
    const save = {
      v: 1,
      who: 'anna',
      stage: 'ei',
      gear: { oars: true, island: true, lambFound: true },
      seen: ['ei', 'eiland', 'buiten'],
      where: [5 + O[0], 0.6 + O[1]],
      isle: ['wei', ...O]
    };
    await t.go(url + '?test' + low);
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
    await t.go(url + '?test' + low + '&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
    await ready();
    const at = () =>
      t.ev(`['schaap', 'lam'].map(n => __p.dbg.figures.find(f => f.name === n)).map(f => [+(f.x - ${O[0]}).toFixed(1), +(f.z - ${O[1]}).toFixed(1)])`);
    // (EVE=1: the same when night has fallen: she waits at the gate all the same, and goes to bed once her lamb is home)
    if (process.env.EVE) {
      await t.ev(`__p.evening(true)`);
      await t.sleep(1500);
      ok((await t.ev(`__p.toy('ooi').phase`)) === 'wait', 'she waits at the gate at night too');
    }
    console.log('phase', await t.ev(`__p.toy('ooi').phase`), JSON.stringify(await at()));
    await t.ev(`(f => { const [e, l] = ['schaap', 'lam'].map(n => f.find(q => q.name === n)); l.x = e.x - 2; l.z = e.z + .4; })(__p.dbg.figures)`);
    ok(await until(`!['wait', 'none'].includes(__p.toy('ooi').phase)`, 15), 'her lamb is back');
    ok(await until(`__p.toy('ooi').phase === 'home'`, 80), 'they are home: ' + JSON.stringify(await at()));
    if (process.env.EVE) ok(await until(`[1, 4].every(i => __p.toy('slapers').modes[i] === 'bed')`, 25), 'and then to bed, she and her lamb');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)), 'failed', bad);
}
