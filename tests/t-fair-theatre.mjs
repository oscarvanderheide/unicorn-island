// The theatre in the fair's jungle (docs/islands/regenboog-theatre.md) in the game: from the great doors along the path by taps, and every scene by a tap.
//   node cdp.mjs tests/t-fair-theatre.mjs     AT=look: only how it stands there, from the path and before the stage; AT=shut: the wood before the surprise;
//   AT=scene N=2 T=0,1.5,3: one scene at those moments;
//   AT=all: the whole play by taps; AT=walk: from the doors along the path, onto a log, off in the middle, and back
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/theatre-${n}.png`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    { AT = '', N = '0', T = '0,2,4' } = process.env,
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2000);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    until = async (f, secs = 10) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1.5, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(process.env.STORY || (AT === 'shut' ? 'The fair: alone in the jungle' : 'The fair: together again, along the ribbon'))})`);
  await t.sleep(2000);
  await ready();
  const at0 = await js(`__p.places('regenboog')`),
    O = [at0['stand-jungle'][0] + 24.6, at0['stand-jungle'][1] - 36.2],
    toy = () => js(`__p.toy('toneel')`),
    place = async (x, z, wait = 3500) => {
      await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(wait);
    },
    where = async () => {
      const [x, z] = (await js('__p.info()')).girl;
      return [+(x - O[0]).toFixed(1), +(z - O[1]).toFixed(1)];
    },
    tap = async (x, y, z, wait = 0) => {
      const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      console.log('     tap', s.map(Math.round).join(', '), await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
      await t.sleep(wait);
    };
  if (AT === 'shut') {
    for (const [i, [x, z]] of [[-1, 34.6], [-0.4, 39.4], [0.6, 41.5]].entries()) {
      await place(x, z);
      await shot(`shut-${i}`);
    }
    return;
  }
  if (AT === 'look') {
    for (const [i, [x, z]] of [[-3, 30.6], [0.5, 33.4], [3.6, 33.4], [7.4, 35.4], [11, 37.4], [15.6, 36]].entries()) {
      await place(x, z);
      await shot(`look-${i}`);
      console.log('     at', await where(), JSON.stringify(await toy()));
    }
    return;
  }
  if (AT === 'scene') {
    await place(11, 37.2, 3000);
    await t.ev(`(__p.dbg.sets().find(s => s.name === 'regenboog').toys.toneel.go(${N}, 'waits'), true)`);
    await t.sleep(800);
    await tap(11, 2.2, 33.8);
    for (const s of T.split(',')) {
      await until(async () => ((q => q.does !== 'plays' || q.t >= +s)(await toy())), 14);
      await shot(`s${N}-${s}`);
    }
    return;
  }
  if (AT === 'all') {
    // the whole play by taps on the stage, two pictures of each scene
    await place(11, 37.2, 4500);
    await shot('all-0');
    const n = (await toy()).of;
    const half = [3.0, 4.6, 3.6, 6.8, 6.4, 5.0, 5.0];
    for (let i = 0; i < n; i++) {
      ok(await until(async () => ['shut', 'waits'].includes((await toy()).does), 12), 'waits for a tap');
      await tap(11, 2.2, 33.8);
      ok(await until(async () => (await toy()).does === 'plays', 6), 'a tap and it plays: ' + (await toy()).n);
      const at = (await toy()).n;
      for (const s of [half[at] * 0.45, half[at]]) {
        await until(async () => ((q => q.does !== 'plays' || q.t >= s)(await toy())), 10);
        await shot(`all-${at + 1}-${s.toFixed(1)}`);
      }
      if (at === 6) break;
    }
    const lies = await until(async () => (await toy()).carrot, 5);
    ok(lies, 'the carrot rolls off');
    await shot('all-carrot');
    await t.sleep(500);
    await shot('all-carrot2');
    ok(await until(async () => !(await toy()).carrot, 8), 'the unicorn eats it');
    await shot('all-eaten');
    ok(await until(async () => (await toy()).does === 'shut', 12), 'the curtain is shut');
    await t.sleep(1000);
    await shot('all-shut');
    return;
  }
  if (AT === 'walk') {
    // from the doors by taps to the clearing, onto a log, the stage from there, in the middle off again, and back to the street
    await place(-2.2, 33.0, 3000);
    const go = async (x, z, name) => {
      await tap(x, 0, z);
      const there = await until(async () => {
        const [a, b] = await where();
        return Math.hypot(a - x, b - z) < 0.8;
      }, 9);
      ok(there, `${name}: she is at ${await where()}`);
      await t.sleep(700);
    };
    await go(1.6, 32.9, 'on the path');
    await shot('walk-0');
    await go(4.6, 33.8, 'by the lantern');
    await shot('walk-1');
    await go(6.6, 35.0, 'on the way');
    await go(9.4, 35.4, 'in the clearing');
    ok(await until(async () => (await toy()).lent, 4), 'the guests are lent');
    console.log('     street', JSON.stringify(await js(`__p.toy('uitlenen')`)));
    await tap(8.1, 0.3, 36.6, 2500);
    await shot('walk-sits');
    console.log('     ', JSON.stringify(await toy()));
    await tap(11, 2.2, 33.8);
    ok(await until(async () => (await toy()).does === 'plays', 5), 'a tap on the stage from the log');
    ok((await toy()).mine === 0, 'and she stays on it');
    await t.sleep(600);
    await go(12, 35.6, 'off again in the middle of a scene');
    await go(7.2, 35.0, 'back to the path');
    await go(4.2, 33.6, 'by the lantern');
    await go(1.8, 33.0, 'and on');
    await shot('walk-back');
    await go(-2.4, 32.2, 'before the doors');
    console.log('     street', JSON.stringify(await js(`__p.toy('uitlenen')`)), JSON.stringify(await toy()));
    await shot('walk-doors');
    return;
  }
  if (AT === 'south') {
    // the clearing's far side and the back logs; and a tap on a log from the unicorn's back
    for (const [i, [x, z]] of [[7, 39.8], [12.6, 39.7], [16.4, 36.5]].entries()) {
      await place(x, z);
      console.log('     at', await where());
      await shot(`south-${i}`);
    }
    await place(10.8, 39.4, 2500);
    await tap(7.6, 0.3, 38.1, 3000);
    ok((await toy()).mine === 2, 'on the back log');
    await shot('south-log');
    await tap(11, 0, 37.4, 2500);
    ok((await toy()).mine === null, 'and off it: she is at ' + (await where()) + ', lift ' + (await js('__p.info()')).lift);
    await tap(9.4, 0, 39.7, 3000);
    await shot('south-3');
    await t.ev('(__p.ride().on || __p.mount(), true)');
    await t.sleep(1500);
    await tap(13.9, 0.3, 36.6, 2500);
    ok((await toy()).mine === null && (await js('__p.ride()')).on, 'riding, a tap on a log is no seat');
    await shot('south-ride');
    return;
  }
  if (AT === 'fly') {
    // from above, and down again on the clearing (STORY='Wings: flying')
    await place(-3, 34, 2500);
    await t.ev('(__p.ride().on || __p.mount(), true)');
    await t.sleep(900);
    await t.ev('__p.fly()');
    await t.sleep(2000);
    for (const [i, [x, z]] of [[2, 37], [10, 40], [11, 37]].entries()) {
      await t.ev(`__p.flyTo(${O[0] + x}, ${O[1] + z})`);
      await t.sleep(3500);
      await shot(`fly-${i}`);
    }
    await t.ev('__p.fly()');
    await t.sleep(4000);
    console.log('     landed at', await where(), JSON.stringify(await toy()));
    await shot('fly-3');
    // riding, by a tap, round the clearing and to the path
    for (const [x, z] of [[12, 35.4], [8.4, 35.2], [4, 33.5]]) {
      await tap(x, 0, z, 3000);
      console.log('     riding, at', await where());
    }
    await shot('fly-4');
    return;
  }
  ok(false, 'no such part');
}
