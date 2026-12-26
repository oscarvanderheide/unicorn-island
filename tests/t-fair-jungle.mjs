// The fair's jungle and doors (docs/islands/regenboog-fair-plan.md, steps 2 to 6) by tapping nothing but the parrot, then the bell and the little
// door: a picture at each moment she has to know what to do.   node cdp.mjs tests/t-fair-jungle.mjs     AT=doors starts at the doors, AT=open: the great doors open
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/jungle-${n}.png`),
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1.5, mobile: true });
  await t.go(
    `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${process.env.AT === 'open' ? '' : '&set=regenboog'}`
  );
  await ready();
  if (process.env.AT === 'open') {
    // long after: the great doors stand wide, seen from the jungle
    await t.ev(`__p.story('The fair: together again, along the ribbon')`);
    await t.sleep(2000);
    await ready();
    const [x, z] = await js(`__p.places('regenboog')['stand-jungle'] || null`);
    await t.ev(`__p.placeAt(${x - 11}, ${z - 7})`);
    await t.sleep(3500);
    await shot('open');
    return;
  }
  const g = (await js('__p.info()')).girl,
    O = [g[0] - 8, g[1] - 37];
  if (process.env.AT === 'green') {
    // taps on the green, in among the plants: she stays in sight
    const [sx, sz] = [O[0], O[1]];
    await until(async () => !(await js('__p.info()')).film, 8);
    await t.sleep(4500);
    let n = 0;
    for (const [from, to] of [
      [
        [8, 37],
        [10.4, 33.2]
      ],
      [
        [8, 37],
        [5.2, 33.4]
      ],
      [
        [8, 37],
        [12.2, 36.2]
      ],
      [
        [0.4, 37],
        [1.8, 32.6]
      ],
      [
        [0.4, 37],
        [-0.6, 33]
      ],
      [
        [-6.5, 35],
        [-10.6, 33.4]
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
  if (process.env.AT !== 'doors') {
    await shot('0-down');
    await t.sleep(5000);
    await shot('1-alone');
    await tap(...(await bird()).at);
    await t.sleep(2600);
    await shot('2-missed');
    await until(async () => (await bird()).perch === 1 && !(await bird()).flying);
    await t.sleep(500);
    await shot('3-next');
    for (const i of [1, 2]) {
      await tap(...(await bird()).at);
      ok(
        await until(async () => (await bird()).perch === i + 1 && !(await bird()).flying, 16),
        `he flies on to ${i + 1}`
      );
      await t.sleep(700);
      await shot(`4-next${i}`);
    }
  } else await t.ev(`__p.placeAt(${O[0] - 6.4}, ${O[1] + 31.6})`);
  // to the doors by a tap on the ground before them
  await tap(O[0] - 4, 0, O[1] + 30);
  await t.sleep(3500);
  await shot('5-doors');
  // the great doors themselves: she knocks, the parrot pecks at the bell
  await tap(O[0] - 4.2, 2.3, O[1] + 27.4);
  await t.sleep(3500);
  await shot('5-knock');
  await tap(O[0] - 5.88, 1.9, O[1] + 28.9);
  ok(await until(async () => (await js(`__p.toy('kermisdeuren')`)).film > 0.5, 6), 'the bell rings');
  await shot('6-ring');
  for (const [s, n] of [
    [3.4, '7-eyes'],
    [5.3, '8-down'],
    [9.6, '9-tiny']
  ]) {
    await until(async () => {
      const f = (await js(`__p.toy('kermisdeuren')`)).film;
      return f > s || f < 0;
    });
    await shot(n);
  }
  await until(async () => (await js(`__p.toy('kermisdeuren')`)).film < 0);
  await t.sleep(2500);
  await shot('10-lit');
  await tap(O[0] - 1.9, 0.45, O[1] + 27);
  ok(await until(async () => (await js(`__p.toy('kermisdeuren')`)).through > 0, 6), 'she squeezes through');
  await t.ev('__p.speed(0.4)');
  await until(async () => (await js(`__p.toy('kermisdeuren')`)).through > 0.9, 60);
  await shot('11-stuck');
  await t.ev('__p.speed(3)');
  ok(await until(async () => (await js(`__p.toy('kermis')`)).step === 'square', 6), 'she is in');
  await t.sleep(1800);
  await shot('12-in');
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
