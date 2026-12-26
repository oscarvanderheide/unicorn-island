// The beach's main line, by itself: two halves that can run side by side. Pictures tmp-shots/tosea-<part>-*.png
//   PART=star   from the lighthouse's door: up, the star found, a boat thought of, down, to the boat, no oar (boat.js `gag`),
//               Captain Ko calls, back to him, his map
//   PART=sail   the oar in the boat: off, through the seven rings by taps on the water, the last ones going east, the film
//   PART=ko     from the boat without an oar to Captain Ko's open map, by real taps (WHO=anna|fenna, TAP=ko|schip: him or his hull)
export default async function (t) {
  const part = process.env.PART || 'star';
  const until = async (fn, secs = 60) => {
    for (const end = Date.now() + secs * 1000; Date.now() < end; await t.sleep(200)) {
      const v = await fn();
      if (v) return v;
    }
    return null;
  };
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    toy = n => t.ev(`__p.toy('${n}')`),
    shot = n => t.shot(`tmp-shots/tosea-${part}-${n}.png`),
    point = async name => {
      await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
      await until(() => t.ev('!!window.__p'));
      ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name);
      await t.sleep(3000);
      await until(() => t.ev('!!window.__p'));
      await t.sleep(1500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });

  if (part === 'star') {
    await point('The beach: the lighthouse blinks');
    await t.ev(`__p.tap('vuurtoren')`);
    ok(await until(async () => (await toy('vuurtoren')).mode === 'lamp'), 'up there, her hand on the lamp');
    const s = await toy('zeester');
    await until(async () => {
      if ((await toy('vuurtoren')).mode !== 'lamp') return true;
      await t.click(...(await t.ev(`__p.point(${s.x}, -0.6, ${s.z})`)));
      return false;
    });
    ok((await t.ev('__p.gear().star')) === 'seen', 'the light finds the star');
    ok(await until(async () => (await toy('vuurtoren')).cloud === 7), 'they think of a boat');
    await until(async () => (await toy('vuurtoren')).mode === 'lamp');
    await t.sleep(600);
    await t.click(120, 150);
    ok(await until(async () => !(await toy('vuurtoren')).mode), 'a tap, and down again');
    ok(!(await toy('kapitein')).calling, 'Captain Ko does not call yet');
    const [x, z] = (await toy('boot')).stands[0];
    await t.ev(`__p.walkTo(${x}, ${z})`);
    ok(await until(async () => (await toy('boot')).mode === 'try'), 'walking up to the boat: she hops in');
    for (const a of [1.7, 2.1, 7.3, 9.2, 11.5]) {
      await until(async () => (await toy('boot')).t >= a || (await toy('boot')).mode !== 'try');
      await shot('boat-' + a);
      if (a === 2.1) ok((await toy('voyage')).ringsUp.every(u => !u), 'no rings');
    }
    ok(await until(async () => !(await toy('boot')).mode), 'out again');
    ok(!(await t.ev('__p.info().playing')), 'and she walks by herself');
    ok(await until(async () => (await toy('kapitein')).calls > 0, 20), 'Captain Ko calls');
    await t.sleep(3200);
    await shot('ko');
    await t.ev(`__p.walkTo(${x - 5}, ${z})`);
    await t.sleep(3500);
    await shot('ko-back');
    await t.ev(`__p.placeAt(...__p.places('strand').captain)`);
    await t.sleep(1500);
    await t.ev(`__p.tap('kapitein')`);
    ok(await until(async () => (await toy('kapitein')).map), 'he shows his map');
    ok(!(await toy('kapitein')).calling, 'and calls no more');
  }

  if (part === 'ko') {
    const who = process.env.WHO || 'anna',
      on = process.env.TAP || 'ko',
      pic = n => shot(`${who}-${on}-${n}`);
    await point('The beach: the star seen, the boat without an oar');
    if ((await t.ev('__p.who().girl')) !== who) await t.ev('__p.swap()');
    await t.sleep(2500);
    ok((await t.ev('__p.who().girl')) === who, who + ' plays');
    const [x, z] = (await toy('boot')).stands[0];
    await t.ev(`__p.walkTo(${x}, ${z})`);
    ok(await until(async () => (await toy('boot')).mode === 'try'), 'she hops in the boat');
    ok(await until(async () => !(await toy('boot')).mode, 40), 'and out again, no oar');
    ok(await until(async () => (await toy('kapitein')).calls > 0, 20), 'Captain Ko calls');
    await pic('calls');
    const from = (await t.ev('__p.info()')).girl,
      ko = await t.ev(`__p.places('strand').captain`),
      at = on === 'ko' ? await t.ev(`__p.screen('kapitein')`) : await t.ev(`__p.screen('koschip')`);
    // every opening: she stands by him first, he takes the map out, and only then it fills the screen
    const open = async (n, xy) => {
      await t.click(...xy);
      let early = false;
      ok(
        await until(async () => {
          early ||= (await toy('kapitein')).map;
          return (await toy('kapitein')).pose === 9;
        }, 25),
        n + ': she walks to him, his hand goes into his coat'
      );
      const g = (await t.ev('__p.info()')).girl,
        k = (await toy('kapitein')).at;
      ok(!early && Math.hypot(g[0] - k[0], g[1] - k[1]) < 2.4, 'beside him: ' + Math.hypot(g[0] - k[0], g[1] - k[1]).toFixed(2));
      await pic(n + '-coat');
      await until(async () => (await toy('kapitein')).pose === 10);
      await pic(n + '-roll');
      await until(async () => (await toy('kapitein')).pose === 11);
      ok(!(await toy('kapitein')).map, 'he holds it out, the screen is still his');
      await t.sleep(400);
      await pic(n + '-out');
      ok(await until(async () => (await toy('kapitein')).map, 6), 'and then the map');
      await t.sleep(300);
      await pic(n + '-zoom');
      await t.sleep(1400);
    };
    await open('first', at);
    const to = (await t.ev('__p.info()')).girl;
    console.log('tap at', JSON.stringify(at), 'walked', JSON.stringify([from, to]), 'his place', JSON.stringify(ko));
    ok(Math.hypot(to[0] - ko[0], to[1] - ko[1]) < 4, 'she stands before his ship');
    await t.sleep(1500);
    await pic('map');
    await t.click(375, 160);
    ok(await until(async () => !(await toy('kapitein')).map && !(await t.ev('__p.info().playing')), 6), 'a tap puts it away');
    console.log('after', JSON.stringify([(await toy('kapitein')).map, await t.ev('__p.info().playing')]));
    ok(!(await toy('kapitein')).calling, 'and he calls no more');
    // again, from the other end of the ship, by a tap on its bow
    await t.ev(`__p.placeAt(${ko[0] + 3.4}, ${ko[1] + 0.6})`);
    await t.sleep(2500);
    await open('again', await t.ev(`__p.screen('koschip')`));
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
  }

  if (part === 'sail') {
    await point('The beach: the boat, the seven rings and the star');
    await t.ev(`__p.placeAt(...__p.toy('boot').stands[0])`);
    await t.sleep(1200);
    await t.ev(`__p.tap('boot')`);
    ok(await until(async () => (await toy('boot')).mode === 'sail'), 'she sails');
    ok(await until(async () => (await toy('voyage')).ringsUp.every(u => u === 1)), 'the rings are up');
    const at = (await toy('voyage')).ringsAt;
    let last = 0,
      way = null;
    await until(async () => {
      const v = await toy('voyage'),
        b = await toy('boot');
      if (b.film) return true;
      const n = v.rings.indexOf(false);
      if (n !== last) {
        if (n > 0) await shot('ring-' + n);
        last = n;
      }
      const [gx, gz] = at[n < 0 ? 6 : n],
        dx = gx - b.boat[0],
        dz = gz - b.boat[1],
        d = Math.hypot(dx, dz) || 1,
        k = Math.min(1, 4.5 / d);
      if (n === 6) way = [dx, dz];
      await t.click(...(await t.ev(`__p.point(${b.boat[0] + dx * k}, -0.6, ${b.boat[1] + dz * k})`)));
      return false;
    }, 150);
    ok((await toy('voyage')).passed === 7 && (await toy('boot')).film, 'through all seven, and the film begins');
    console.log('to the last ring:', way && way.map(v => +v.toFixed(1)), '(east, and hardly north or south)');
    for (const a of [0.5, 4, 9, 12.6]) {
      await until(async () => (await toy('voyage')).chase.t >= a || !(await toy('boot')).film);
      await shot('film-' + a);
    }
    ok(await until(async () => (await t.ev('__p.gear().star')) === 'cake'), 'the island throws them up');
  }
}
