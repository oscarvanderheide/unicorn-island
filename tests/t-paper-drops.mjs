// The paper drops on the water: from her hands and feet as she swims, from her unicorn, from the paddle board, the oar and the bow.
// For the eye, as rows of pictures shortly after each other (tmp-shots/drops-<part>-<n>.png); it checks only that they fly.
//   ONLY=swim|boat|sup|sea SPEED=1 node cdp.mjs tests/t-paper-drops.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY,
    O = [63.65, 33.53],
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    drops = () => t.ev('__p.rainStats().drops'),
    keys = k => t.ev(`__p.keys(${JSON.stringify(k)})`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async q => {
    await t.go(`http://127.0.0.1:${port}/game/?test&${q}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  const until = async (e, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if ((await t.ev(e)) === true) return true;
      await t.sleep(200);
    }
    return false;
  };
  const row = async (part, what, n = 4) => {
    const was = await drops();
    for (let i = 0; i < n; i++) {
      await t.shot(`tmp-shots/drops-${part}-${i}.png`);
      await t.sleep(130);
    }
    await t.sleep(900);
    const flew = (await drops()) - was;
    ok(flew > 0, `${what}: ${flew} drops`);
  };
  if (!only || only === 'swim') {
    await open('set=strand');
    const put = (x, z) => t.ev(`__p.watch('excuse', 3); __p.placeAt(${x + O[0]}, ${z + O[1]})`);
    await put(3, 10.5);
    await t.sleep(1200);
    await keys(['a']);
    await t.sleep(900);
    await row('side', 'the crawl');
    await keys(['s']);
    await t.sleep(400);
    await row('front', 'the crawl towards us', 2);
    await keys([]);
    await t.sleep(1200);
    const was = await drops();
    await t.sleep(1200);
    ok((await drops()) === was, 'she treads water: no drops');
  }
  if (!only || only === 'boat') {
    await open('');
    ok(await t.ev(`__p.storyPoint('The beach: the boat, the seven rings and the star')`), 'the boat has its oar');
    await t.sleep(3000);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
    await t.sleep(1200);
    await t.ev(`__p.tap('boot')`);
    ok(await until(`__p.toy('boot').mode === 'sail'`, 20), 'in the boat');
    const [x, z] = await t.ev(`__p.toy('boot').boat`);
    await t.ev(`__p.sail(${x + 12}, ${z + 3})`);
    await t.sleep(2600);
    await row('boat', 'rowing', 6);
  }
  if (!only || only === 'sup') {
    await open('set=strand');
    await t.ev(`__p.hatched()`);
    const s = await t.ev(`__p.toy('sup').at`);
    console.log(JSON.stringify(s));
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${s[0]}, ${s[1] + 1.2})`);
    await t.sleep(1200);
    await t.ev(`__p.tap('sup')`);
    ok(await until(`__p.toy('sup').mode === 'ride'`, 12), 'on the board');
    await keys(['d']);
    await t.sleep(1200);
    await row('sup', 'paddling');
    await keys([]);
  }
  if (!only || only === 'sea') {
    await open('set=duikboot');
    await t.ev(`__p.gear({ tail: true })`);
    const P = await t.ev(`__p.places('duikboot').start`);
    await t.ev(`__p.watch('excuse', 3); __p.placeAt(${P[0] + 8}, ${P[1] + 1})`);
    await t.sleep(1200);
    await keys(['d']);
    await t.sleep(900);
    await row('sea', 'the open sea with her tail', 8);
    await keys([]);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
