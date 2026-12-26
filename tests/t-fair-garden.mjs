// The fair's garden after the surprise: the big wheel to ride in, the flamingos, the maypole, the alpacas; nobody on the pond.
// ONLY=wheel,birds,pole,leave (out of the dance with a tap),wool,pond; time: one go on the wheel with nothing touched, SPEED=1   (node cdp.mjs tests/t-fair-garden.mjs)
const W = 750,
  H = 313;
export default async t => {
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    only = (process.env.ONLY || 'wheel,birds,pole,leave,wool,pond').split(','),
    O = [155.05, 53.53];
  let bad = 0;
  const ok = (c, s) => {
      if (!c) bad++;
      console.log((c ? 'ok   ' : 'FAIL ') + s);
      return c;
    },
    shot = n => t.shot('tmp-shots/garden-' + n + '.png'),
    toy = n => js(`__p.toy('${n}')`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (await f()) return true;
        await t.sleep(250);
      }
      return false;
    },
    me = async () => {
      const g = (await js('__p.info()')).girl;
      return [g[0] - O[0], g[1] - O[1]];
    },
    stand = async (x, z) => {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(1500);
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      if (s[0] < 0 || s[1] < 0 || s[0] > W || s[1] > H) return ok(false, `a tap outside the picture: ${x}, ${y}, ${z}`);
      await t.click(...s);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info)').catch(() => false)); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(3000);
  if (only.includes('pond')) {
    await stand(-19.4, 13);
    await shot('all');
    for (const [x, z] of [[-22, 7], [-19.4, 7], [-16.6, 7]]) {
      await stand(x, 11.4);
      await t.ev(`__p.walk ? __p.walk(${O[0] + x}, ${O[1] + z}) : 0`).catch(() => 0);
      await tap(x, 0, 9);
      await t.sleep(2200);
      const p = await me();
      ok(p[1] > 8.6, `she stays off the water at ${x}: ${p.map(v => v.toFixed(1))}`);
    }
  }
  if (only.includes('wheel')) {
    await stand(-19.4, 13);
    await tap(-19.4, 3.2, 7);
    ok(await until(async () => (await toy('kermisrad')).riding, 10), 'on the planks to the wheel');
    for (let k = 1; k < 7; k++) {
      await t.sleep(900);
      await shot('ride-' + k);
    }
    for (let k = 0; k < 6; k++) {
      await t.click(80, 260);
      await t.sleep(400);
    }
    await shot('fast-1');
    await t.sleep(900);
    await shot('fast-2');
    console.log('     ', JSON.stringify(await toy('kermisrad')));
    ok((await toy('kermisrad')).slaps > 0, 'the gondolas slap the water');
    ok(await until(async () => !(await toy('kermisrad')).riding, 60), 'and out again by herself');
    await shot('out');
    console.log('      she is at', (await me()).map(v => v.toFixed(1)).join(', '));
  }
  if (only.includes('time')) {
    await stand(-19.4, 13);
    const t0 = Date.now();
    await tap(-19.4, 3.2, 7);
    ok(await until(async () => (await toy('kermisrad')).riding, 10), 'to the wheel');
    const t1 = Date.now();
    ok(await until(async () => !(await toy('kermisrad')).riding, 90), 'and out again by herself');
    console.log(`      from the tap ${((Date.now() - t0) / 1000).toFixed(1)} s, on the wheel ${((Date.now() - t1) / 1000).toFixed(1)} s`);
  }
  if (only.includes('birds')) {
    await stand(-19.4, 11.6);
    await tap(-22.4, 0.7, 8.2);
    await t.sleep(900);
    await shot('birds-1');
    // (it does the legs along with the other one first)
    await t.sleep(3000);
    await tap(-16.4, 0.7, 7.6);
    await t.sleep(500);
    await shot('birds-2');
    console.log('     ', JSON.stringify(await toy('kermisflamingos')));
    ok([0, 1].every((q => i => q[i].shows > 0)(await toy('kermisflamingos'))), 'both flamingos do their act');
  }
  if (only.includes('pole')) {
    await stand(-20.6, 25.4);
    await tap(-18.6, 1.2, 24.6);
    ok(await until(async () => (await toy('kermismeiboom')).dancing, 10), 'the dance begins');
    await t.sleep(2500);
    await shot('pole-1');
    ok(await until(async () => (await toy('kermismeiboom')).rounds > 0, 30), 'and ends');
    await t.sleep(700);
    await shot('pole-2');
  }
  if (only.includes('leave')) {
    await stand(-20.6, 25.4);
    await tap(-18.6, 1.2, 24.6);
    ok(await until(async () => (await toy('kermismeiboom')).dancing, 10), 'the dance begins');
    await t.sleep(3500);
    await tap(-18.6, 1.2, 24.6);
    await t.sleep(300);
    ok((await toy('kermismeiboom')).dancing, 'a tap on the pole: they dance on');
    await tap(-16.4, 0, 21.6);
    await t.sleep(250);
    await shot('leave-1');
    ok(!(await toy('kermismeiboom')).dancing, 'a tap elsewhere: the dance is over');
    ok(await until(async () => Math.hypot((await me())[0] + 16.4, (await me())[1] - 21.6) < 0.8, 8), 'and she is where she was sent');
    await shot('leave-2');
  }
  if (only.includes('wool')) {
    await stand(-19.6, 19.6);
    for (const i of [0, 1]) {
      const a = (await toy('kermisalpacas'))[i].at;
      await stand(a[0] - O[0] - 1.6, a[1] - O[1] + 0.6);
      const b = (await toy('kermisalpacas'))[i].at;
      await tap(b[0] - O[0], 0.7, b[1] - O[1]);
      await t.sleep(900);
      await shot('wool-' + i);
      console.log('     ', JSON.stringify((await toy('kermisalpacas'))[i]));
      ok((await toy('kermisalpacas'))[i].hums > 0, 'the alpaca answers');
    }
  }
  console.log(bad ? bad + ' FAILED' : 'all well');
};
