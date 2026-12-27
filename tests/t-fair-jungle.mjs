// The fair's jungle and doors (docs/islands/regenboog-fair-plan.md, steps 2 to 6) by taps: along the path all alone, the parrot, the curtain of leaves, then the bell and
// the great doors: a picture at each moment she has to know what to do.   node cdp.mjs tests/t-fair-jungle.mjs     AT=doors starts at the doors, AT=open: the great doors open, AT=book the white street from the story book,
// AT=green taps in among the plants, AT=snake the snake, AT=lost only until the parrot is there, AT=leaves only the curtain of leaves,
// AT=gate from the leaves on: they go apart, the bell, the eyes, the great doors open,
// AT=flicker a row of frames under the hanging leaves,
// AT=grass past the parrot over the grass south of the path: he has to be seen all the same, up to the bell
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    lying = { width: 750, height: 313, deviceScaleFactor: 1.5, mobile: true },
    // UP=1: each picture upright too
    shot = async n => {
      await t.shot(`tmp-shots/jungle-${n}.png`);
      if (!process.env.UP) return;
      await t.send('Emulation.setDeviceMetricsOverride', { ...lying, width: 390, height: 844 });
      await t.sleep(250);
      await t.shot(`tmp-shots/jungle-up-${n}.png`);
      await t.send('Emulation.setDeviceMetricsOverride', lying);
    },
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2000);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    bird = () => js(`__p.toy('kermispapegaai')`),
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${x}, ${y}, ${z})`);
      console.log(
        '     tap',
        s && s.map(Math.round).join(', '),
        await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`)
      );
      await t.click(s[0], s[1]);
    },
    until = async (f, secs = 10) => {
      for (let i = 0; i < secs * 5; i++) {
        if (await f()) return true;
        await t.sleep(200);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', lying);
  await t.go(
    `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${['open', 'book'].includes(process.env.AT) ? '' : '&set=regenboog'}`
  );
  await ready();
  if (process.env.AT === 'book') {
    // the white street begun from the story book: nothing green or orange before it
    await t.ev(`__p.story('The fair: through the great doors, all white')`);
    await t.sleep(700);
    await shot('book-0');
    await ready();
    await shot('book-1');
    console.log('     ', JSON.stringify(await js(`__p.toy('kermisdeuren')`)));
    return;
  }
  if (process.env.AT === 'open') {
    // long after: the great doors stand wide, seen from the jungle
    await t.ev(`__p.story('The fair: together again')`);
    await t.sleep(2000);
    await ready();
    const [x, z] = await js(`__p.places('regenboog')['stand-jungle'] || null`);
    await t.ev(`__p.placeAt(${x + 21.6}, ${z - 6.2})`);
    await t.sleep(3500);
    await shot('open');
    return;
  }
  const g = (await js('__p.info()')).girl,
    O = [g[0] + 24.6, g[1] - 36.2],
    ground = async (x, z, wait = 2600) => {
      const s = await js(`__p.screenOf(${O[0] + x}, 0, ${O[1] + z})`);
      await t.click(s[0], s[1]);
      await t.sleep(wait);
    },
    leaf = () => js(`__p.toy('reuzenbladeren')`);
  if (process.env.AT === 'flicker') {
    // cards at one depth: a row of frames under the hanging leaves, standing still and then walking along under them
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1038, height: 882, deviceScaleFactor: 1, mobile: true });
    await until(async () => !(await js('__p.info()')).playing, 25);
    await t.ev('__p.placeAt(134.17, 90.64)');
    await t.sleep(3000);
    for (let i = 0; i < 8; i++) {
      await t.shot(`tmp-shots/flicker-still${i}.png`);
      await t.sleep(90);
    }
    await ground(-14.6, 36.2, 0);
    for (let i = 0; i < 8; i++) {
      await t.shot(`tmp-shots/flicker-walk${i}.png`);
      await t.sleep(160);
    }
    return;
  }
  if (process.env.AT === 'gate') {
    await until(async () => !(await js('__p.info()')).playing, 25);
    await t.ev(`__p.placeAt(${O[0] - 3}, ${O[1] + 33.4})`);
    await until(async () => (await leaf()).film > 7.4, 20);
    await shot('gate-0-wonder');
    await until(async () => (await leaf()).film < 0, 12);
  } else {
  if (process.env.AT === 'green') {
    // taps on the green, in among the plants: she stays in sight
    const [sx, sz] = [O[0], O[1]];
    await until(async () => !(await js('__p.info()')).film, 8);
    await t.sleep(4500);
    let n = 0;
    for (const [from, to] of [
      [
        [-26, 36.5],
        [-28.5, 33.6]
      ],
      [
        [-22, 38],
        [-19.5, 35]
      ],
      [
        [-18, 38],
        [-15.4, 34]
      ],
      [
        [-18, 38],
        [-15, 40.6]
      ],
      [
        [-9, 35],
        [-10, 38.6]
      ],
      [
        [-3, 35],
        [2.2, 35.4]
      ]
    ]) {
      await t.ev(`__p.placeAt(${sx + from[0]}, ${sz + from[1]})`);
      await t.sleep(2500);
      const s = await js(`__p.screenOf(${sx + to[0]}, 0, ${sz + to[1]})`);
      await t.click(s[0], s[1]);
      await t.sleep(5000);
      const g2 = (await js('__p.info()')).girl;
      console.log(`     tap on ${to}: she stands at ${(g2[0] - sx).toFixed(1)}, ${(g2[1] - sz).toFixed(1)}`);
      await shot(`green${++n}`);
    }
    return;
  }
  if (process.env.AT === 'snake') {
    const snake = () => js(`__p.toy('kermisslang')`);
    await until(async () => !(await js('__p.info()')).film, 8);
    await t.sleep(3500);
    await t.ev(`__p.placeAt(${O[0] - 10.2}, ${O[1] + 35.4})`);
    await t.sleep(1500);
    // (first the parrot has his say)
    await until(async () => (await bird()).perch > 0 && !(await bird()).flying, 14);
    await t.sleep(1200);
    await shot('snake-0');
    await tap(...(await snake()).at);
    for (const s of [0.4, 0.9, 2.4, 3.8, 4.8, 6.4]) {
      await until(async () => (await snake()).tie >= s, 9);
      await shot(`snake-${s}`);
    }
    return;
  }
  const free = () => until(async () => !(await js('__p.info()')).playing, 45);
  if (process.env.AT === 'grass') {
    await free();
    for (const [x, z] of [[-22, 39.5], [-18, 40.5], [-14, 40.8], [-10.5, 40.6]]) await ground(x, z, 2400); // prettier-ignore
    await t.sleep(1500);
    let b = await bird();
    ok(b.met && !b.hid, `past him over the grass, and he is seen: ${JSON.stringify(b)}`);
    await shot('grass-1');
    await ground(-8, 35.2, 3000);
    await tap(...(await leaf()).at);
    ok(await until(async () => (await leaf()).open, 14), 'the leaves are apart');
    await free();
    await until(async () => (await bird()).perch === 3 && !(await bird()).flying, 10);
    b = await bird();
    ok(b.perch === 3 && !b.hid, `on the bell: ${JSON.stringify(b)}`);
    await shot('grass-2');
    // (the bell from where the lion lies)
    await t.ev(`__p.placeAt(${O[0] - 8}, ${O[1] + 33.4})`);
    await t.sleep(3000);
    await shot('grass-3');
    return;
  }
  if (!['doors', 'leaves'].includes(process.env.AT)) {
    await shot('0-down');
    await t.sleep(2000);
    await shot('1-missed');
    await free();
    await shot('2-alone');
    await ground(-22.4, 37.6);
    await shot('3-lost');
    await ground(-19.6, 38.3, 200);
    ok(await until(async () => (await bird()).by > 0.3, 8), 'something red');
    await shot('4-red');
    await t.sleep(1500);
    await shot('4-deeper');
    await ground(-16.6, 37.2);
    await shot('5-bend');
    await ground(-14.2, 35.5, 300);
    for (const s of [1.4, 4, 6, 8.6]) {
      ok(await until(async () => (await bird()).meet > s, 14), `the giggle, ${s}`);
      await shot(`6-meet${s}`);
    }
    if (process.env.AT === 'lost') return;
    await free();
    await t.sleep(900);
    await shot('7-follow');
    await tap(...(await bird()).at);
    await until(async () => (await bird()).perch === 2 && !(await bird()).flying, 10);
    await shot('8-on');
    await ground(-6.4, 35.4, 1800);
  } else {
    await free();
    await t.sleep(300);
    await t.ev(
      `__p.placeAt(${O[0] + (process.env.AT === 'doors' ? -3 : -7.4)}, ${O[1] + (process.env.AT === 'doors' ? 31 : 35.4)})`
    );
    await t.sleep(2500);
    // (before the doors: then the leaves are apart already)
    if (process.env.AT === 'doors') await t.ev(`__p.gear().fair.leaves = true`);
    await t.sleep(600);
    // (the lion goes in: t-fair-disguise.mjs)
    await free();
  }
  if (process.env.AT !== 'doors') {
    await shot('9-end');
    await tap(...(await leaf()).at);
    for (const s of [0.8, 2.8, 3.8, 5.2, 7, 10]) {
      ok(await until(async () => (await leaf()).film > s, 14), `the leaves, ${s}`);
      await shot(`10-leaves${s}`);
    }
    await free();
    await t.sleep(1500);
    await shot('10-stand');
    if (process.env.AT === 'leaves') return;
  }
  }
  // to the doors by a tap on the ground before them
  await tap(O[0] - 4, 0, O[1] + 30);
  await t.sleep(3500);
  await shot('5-doors');
  // the great doors themselves: she knocks, the parrot pecks at the bell
  await tap(O[0] - 4.2, 2.3, O[1] + 27.4);
  await t.sleep(3500);
  await shot('5-knock');
  // (dressed up already: t-fair-disguise.mjs)
  await t.ev(`__p.toyDo('vermomming', 'wear')`);
  await t.sleep(300);
  await tap(O[0] - 5.88, 1.9, O[1] + 28.9);
  ok(await until(async () => (await js(`__p.toy('kermisdeuren')`)).film > 0.5, 6), 'the bell rings');
  await shot('6-ring');
  for (const [s, n] of [
    [4.4, '7-eyes'],
    [6.7, '8-down'],
    [10.9, '9-clonk'],
    [12.4, '10-part'],
    [13.6, '10-part2'],
    [15.4, '11-walk'],
    [16.8, '11-walk2'],
    [18.6, '11-walk3']
  ]) {
    await until(async () => {
      const f = (await js(`__p.toy('kermisdeuren')`)).film;
      return f > s || f < 0;
    });
    await shot(n);
  }
  await t.ev('__p.speed(3)');
  ok(await until(async () => (await js(`__p.toy('kermis')`)).step === 'square', 6), 'she is in');
  await t.sleep(1800);
  await shot('12-in');
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
