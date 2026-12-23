// What is drawn is solid (game/footing.js), played for real: she walks at things with the keys, on foot and on the unicorn;
// a tap behind a house brings her round it; an old save that stands her where she is now shut in lets her out; and what the
// game takes over it (the longest piece of work in one frame, and how long until the island she is on is worked out).
//   node cdp.mjs tests/t-paper-solidplay.mjs     (ONLY=time,out,walk,tap; SET=wei for the time)
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`,
    want = p => !process.env.ONLY || process.env.ONLY.split(',').includes(p),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const load = async set => {
    await t.go(`${base}&set=${set}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.ev('__p.open()');
    await t.sleep(1500);
  };
  if (want('time')) {
    await load(process.env.SET || 'dorp');
    const r = await t.ev(`__p.dbg.footTime()`);
    console.log('one piece of work at most (ms), all of it (ms):', JSON.stringify(r));
  }
  if (want('out')) {
    // [set, x, z]: pockets that are closed since what is drawn is solid (not the one behind the hospital's scanner that
    //  solid.sh lists: a way out along the back wall is narrower than that check's steps, and she walks out by it)
    for (const [set, x, z] of [
      ['wei', 99, -14.4],
      ['kasteel', 168.15, -9.75],
      ['kasteel', 153.75, -9.75]
    ]) {
      await load(set);
      await t.ev(`(__p.dbg.footing(null, ['${set}']), __p.placeAt(${x}, ${z}))`);
      let out = false;
      for (let i = 0; i < 40 && !out; i++) {
        await t.sleep(250);
        out = await t.ev('__p.dbg.letOut()');
      }
      ok(out, `${set} ${x}, ${z}: shut in, and let out`);
    }
    await load('dorp');
    await t.sleep(4000);
    ok(!(await t.ev('__p.dbg.letOut()')), 'in the village square: not');
  }
  if (want('walk')) {
    // from these spots with each arrow key, on foot and on the unicorn: never in anything drawn, whatever she walks up against
    const key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k });
    let pushed = 0;
    for (const [set, places] of [['dorp', ['bakkerij', 'thuis', 'boerderij', 'plein']], ['wei', []], ['kasteel', []]].filter(([s]) => !process.env.SET || s === process.env.SET)) {
      await load(set);
      await t.ev(`(__p.dbg.footing(null, ['${set}']), 1)`);
      const all = await t.ev(`__p.places('${set}')`),
        names = [...places.filter(n => all[n]), ...Object.keys(all).filter(n => !places.includes(n))].slice(0, 5);
      for (const riding of [false, true]) {
        if ((await t.ev('__p.ride().on')) !== riding) await t.ev('__p.mount()');
        for (const n of names)
          for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown']) {
            await t.ev(`__p.placeAt(${all[n][0]}, ${all[n][1]})`);
            await t.sleep(150);
            const first = await t.ev('__p.dbg.herIn()');
            await key('keyDown', k);
            let worst = 0,
              last = null,
              still = 0;
            for (let i = 0; i < 9; i++) {
              await t.sleep(200);
              const [q, x, z, s] = await t.ev(`[__p.dbg.herIn(), ...__p.info().girl.slice(0, 2), __p.info().set]`);
              if (s !== set) break;
              worst = Math.max(worst, q);
              still = last && Math.hypot(x - last[0], z - last[1]) < 0.02 ? still + 1 : 0;
              last = [x, z];
              if (still > 1) break;
            }
            await key('keyUp', k);
            if (still > 1) {
              pushed++;
              if (k !== 'ArrowDown') await t.shot(`tmp-shots/solid-${set}-${n}-${k}${riding ? '-rides' : ''}.png`);
            }
            if (worst > first) ok(false, `${set}, from ${n}, ${k}${riding ? ', riding' : ''}: in something (${worst}) at ${last}`);
          }
      }
    }
    ok(pushed > 5, `walked up against something ${pushed} times, and stood outside it`);
  }
  if (want('tap')) {
    // a tap on the ground behind a house: round it she goes; and every toy's card in the village lets her come when tapped
    await load('dorp');
    await t.ev(`(__p.dbg.footing(null, ['dorp']), 1)`);
    const all = await t.ev(`__p.places('dorp')`);
    let short = 0;
    for (const [n, p] of Object.entries(all)) {
      await t.ev(`__p.placeAt(${all.plein ? all.plein[0] : -10}, ${all.plein ? all.plein[1] : -8})`);
      const way = await t.ev(`__p.walkTo(${p[0]}, ${p[1]})`),
        end = way.length ? way[way.length - 1] : p;
      // (a far one goes in stretches)
      if (Math.hypot(end[0] - p[0], end[1] - p[1]) > 0.75 && Math.hypot(p[0] - (all.plein || [-10])[0], p[1] - (all.plein || [0, -8])[1]) < 7) {
        short++;
        console.log(`      ${n}: only as near as ${end}`);
      }
    }
    ok(!short, 'every named place near the square: a way to it');
  }
}
