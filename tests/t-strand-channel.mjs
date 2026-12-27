// The children's channel on the beach (game/sandchannel.js): the dam dug away with the beach's spade, the lagoon runs in, the boat floats
// out and round the lagoon, comes home on a tap, and the dam goes back.
//   ONLY=look (one picture, before anything) | play | round (the boat's way over the lagoon)     node cdp.mjs tests/t-strand-channel.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const only = process.env.ONLY || 'play',
    ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a),
    st = () => t.ev(`__p.toy('geul')`),
    at = q => t.ev(`__p.point(${q[0]}, ${q[1]}, ${q[2]})`),
    tap = async q => t.click(...(await at(q))),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (f(await st())) return true;
        await t.sleep(200);
      }
      return false;
    },
    pic = n => t.shot(`tmp-shots/geul-${n}.png`);
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  const s0 = await st(),
    D = s0.dam;
  await t.ev(`__p.placeAt(${D[0] - 1.1}, ${D[2] + 0.9})`);
  await t.sleep(2500);
  await pic('0');
  console.log('field', JSON.stringify((await t.ev(`__p.toy('schep').field`))), JSON.stringify(s0));
  if (only === 'look') return console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
  await tap(D);
  await t.sleep(1500);
  await pic('1-no-spade');
  ok('without the spade nothing is dug', !(await st()).open);
  await t.sleep(1500);
  await t.ev(`__p.dbg.figures.find(f => f.name === 'schep').onTap()`);
  for (let i = 0; i < 50 && !(await t.ev(`__p.toy('schep').held`)); i++) await t.sleep(200);
  ok('she has the spade', await t.ev(`__p.toy('schep').held`));
  await t.ev(`__p.placeAt(${D[0] - 1.4}, ${D[2] + 1.1})`);
  await t.sleep(1500);
  await tap(D);
  await t.sleep(1700);
  await pic('2-digs');
  ok('the dam goes, the lagoon runs in', await until(q => q.open, 12));
  await t.sleep(600);
  await pic('3-runs-in');
  ok('the pool is full', await until(q => q.full === 1, 10));
  await pic('4-full');
  ok('the boat sails out by itself', await until(q => q.mode === 'out', 8));
  await t.sleep(1000);
  await pic('5-out');
  ok('and is on the lagoon', await until(q => q.mode === 'round', 15));
  await t.sleep(1200);
  await pic('6-lagoon');
  if (only === 'round') {
    let worst = 9;
    const seen = new Set();
    for (let i = 0; i < 300 && seen.size < 11; i++) {
      const q = await st();
      seen.add(q.leg);
      worst = Math.min(worst, q.room);
      if (i % 20 === 0) console.log('leg', q.leg, q.boat, q.room);
      await t.sleep(200);
    }
    ok('it comes all the way round', seen.size >= 11, [...seen].join());
    ok('clear of what stands in the water', worst > -0.35, worst);
  } else {
    await tap((b => [b[0], b[1] + 0.4, b[2]])((await st()).boat));
    ok('a tap: it turns for home', await until(q => q.mode !== 'round', 3), (await st()).mode);
    ok('and is back in its pool', await until(q => q.mode === 'pool', 20), JSON.stringify(await st()));
    await pic('7-home');
    await tap(D);
    ok('a tap on the gap: the dam goes back', await until(q => !q.open && q.shut === 1, 14), JSON.stringify(await st()));
    await t.sleep(900);
    await pic('8-shut');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
