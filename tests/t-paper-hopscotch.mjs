// The candy island's hopscotch (game/hopscotch.js): tapped with a finger on the phone's screen, walked over, and the child's
// own joke.   ONLY=taps,walk,joke,idle node cdp.mjs tests/t-paper-hopscotch.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = (process.env.ONLY || 'taps,walk,joke,idle').split(','),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=regenboog&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  const st = () => t.ev(`__p.toy('hinkelen')`),
    until = async (f, secs = 8) => {
      for (let i = 0; i < secs * 5; i++) {
        const s = await st();
        if (f(s)) return s;
        await t.sleep(200);
      }
      return null;
    },
    place = async (dx, dz) => {
      const s = await st(),
        [x, z] = s.tiles[0];
      await t.ev(`__p.placeAt(${x + dx}, ${z + dz})`);
      await t.sleep(2600);
    },
    tap = async i => {
      const s = await st();
      await t.click(...s.targets[i]);
    };
  if (only.includes('taps')) {
    await place(3.6, 1.7);
    await t.shot('tmp-shots/hop-0.png');
    console.log('targets', JSON.stringify((await st()).targets.map(q => q.map(Math.round))));
    await tap(0);
    ok(await until(s => s.at === 0 && !s.flying), 'a tap on the first: she is on it');
    await t.sleep(200);
    await t.shot('tmp-shots/hop-1.png');
    await tap(4);
    await until(s => s.flying, 2);
    await t.shot('tmp-shots/hop-2.png');
    const h0 = (await st()).hops;
    ok(await until(s => s.at === 4 && !s.flying && s.goal === null), 'a tap on the fifth: hop by hop');
    console.log('hops', h0, (await st()).hops);
    await tap(5);
    ok(await until(s => s.rounds === 1), 'the round one');
    await t.sleep(250);
    await t.shot('tmp-shots/hop-3.png');
    await t.sleep(1500);
    await t.shot('tmp-shots/hop-4.png');
    await tap(1);
    await t.sleep(300);
    await tap(3);
    ok(await until(s => s.at === 3 && !s.flying && s.goal === null), 'a new tap on the way changes the goal');
    // a tap on the ground walks her off
    const [x, y] = (await st()).targets[4];
    await t.click(x, y + 75);
    ok(await until(s => s.at === -1 && !s.flying), 'a tap beside it walks her off');
    ok(!(await t.ev('__p.info().playing')), 'she is her own again');
  }
  if (only.includes('walk')) {
    // straight over the row, west to east and back, on foot; both must get across
    await place(-0.9, 0);
    const [x0, z0] = (await st()).tiles[0];
    for (const [ex, ez] of [[6, 0], [2.5, -1.6], [2.5, 1.8]]) {
      await t.ev(`__p.walkTo(${x0 + ex}, ${z0 + ez})`);
      await t.sleep(4500);
      const at = await t.ev('__p.info().girl');
      ok(Math.hypot(at[0] - x0 - ex, at[1] - z0 - ez) < 0.6, 'walked to ' + [ex, ez] + ' at ' + at);
    }
  }
  if (only.includes('joke')) {
    await place(4.2, 1.9);
    const kid = () => t.ev(`__p.toyDo('hinkelen', 'tapKid')`);
    await kid();
    let n = 0;
    for (const ph of ['wobble', 'sits', 'looks', 'turns', 'back']) {
      ok(await until(s => s.phase === ph, 12), 'the child: ' + ph);
      await t.sleep(ph === 'wobble' ? 900 : 450);
      await t.shot(`tmp-shots/hop-joke-${n++}.png`);
      if (ph === 'looks') {
        // (over the hole she can go as well)
        await tap(4);
        await tap(2);
      }
      if (ph === 'turns') await kid();
    }
    ok(await until(s => !s.trying && !s.stuck && !s.phase, 12), 'it is back, and she is home');
    await t.shot('tmp-shots/hop-joke-end.png');
  }
  if (only.includes('idle')) {
    await place(4.6, 2.0);
    ok(await until(s => s.trying, 14), 'she has a try herself');
    await t.sleep(1300);
    await t.shot('tmp-shots/hop-try.png');
    ok(await until(s => !s.trying, 14), 'and goes home');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
