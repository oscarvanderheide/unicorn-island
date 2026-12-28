// The theatre inside the fair's town hall: its door from the street, in by a tap, a seat, scenes by a tap on the stage, and out over the mat.
//   AT=door,opens,room,seat,play,out node cdp.mjs tests/t-schouwburg.mjs     any of them, in one load (UP=1: upright; SCENES=2:3,4:4.6)
//   carrot: the bow and the unicorn's treat; wood: the jungle's east; AT=white: before the surprise
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const { AT = 'door,opens,room,seat,play,out', SCENES = '2:3,4:4.6', UP } = process.env,
    parts = AT.split(','),
    O = [155.05, 53.53],
    R = [-200, 390],
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    toy = () => js(`__p.toy('toneel')`),
    where = async () => (await js('__p.info()')).set,
    shot = n => t.shot(`tmp-shots/sb-${UP ? 'up-' : ''}${n}.png`),
    ok = (is, what, more) => console.log(is ? 'ok   ' : 'FAIL ', what, more === undefined ? '' : JSON.stringify(more)),
    until = async (f, secs = 10) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 100 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      // (no use going on when the game itself does not start)
      if (!(await t.ev('!!window.__p'))) throw new Error('the game does not start');
      await t.sleep(2000);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    at = async ([ox, oz], x, z, wait = 3000) => {
      await t.ev(`__p.placeAt(${ox + x}, ${oz + z})`);
      await t.sleep(wait);
    },
    tap = async ([ox, oz], x, y, z) => {
      const s = await js(`__p.screenOf(${ox + x}, ${y}, ${oz + z})`);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: UP ? 390 : 750, height: UP ? 760 : 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story(${JSON.stringify(AT === 'white' ? 'The fair: through the great doors, all white' : 'The fair: together again')})`);
  await t.sleep(2000);
  await ready();
  if (AT === 'white') return shot('white');
  ok(await until(async () => (await js(`__p.toy('stadhuis')`)).theatre === 1, 14), 'the door is open');
  if (parts.includes('door')) {
    await at(O, -2.4, 24.4);
    await shot('door-far');
    await at(O, -3.6, 12.6);
    await shot('door-near');
  }
  if (parts.includes('opens')) {
    await at(O, -3, 19, 1500);
    await t.ev(`__p.toyDo('stadhuis', 'again')`);
    for (const k of [0.3, 0.75]) {
      await until(async () => (await js(`__p.toy('stadhuis')`)).theatre >= k, 8);
      await shot('opens-' + k);
    }
    await until(async () => (await js(`__p.toy('stadhuis')`)).theatre === 1, 8);
  }
  ok(!(await toy()).made, 'nothing of the stage is made before she goes in');
  await at(O, -3.2, 12.6, 1500);
  await tap(O, -3, 1.4, 6.8);
  ok(await until(async () => (await where()) === 'schouwburg', 10), 'a tap on the door, and she is in', await where());
  await t.sleep(3500);
  if (parts.includes('room')) await shot('room');
  if (parts.includes('seat')) {
    await tap(R, 1.45, 0.6, 1.25 + 0.2);
    ok(await until(async () => (q => q.mine !== null && q.zus !== false)(await toy()), 12), 'both sit', await toy());
    await t.sleep(900);
    await shot('seat');
  }
  if (parts.includes('play'))
    for (const [n, ...times] of SCENES.split(',').map(q => q.split(':').map(Number))) {
      await t.ev(`__p.toyDo('toneel', 'go', ${n}, 'waits')`);
      await t.sleep(600);
      await tap(R, 0.3, 2.2, -2.35 + 1);
      ok(await until(async () => (await toy()).does === 'plays', 6), 'a tap and it plays', await toy());
      for (const s of times) {
        await until(async () => (q => q.does !== 'plays' || q.t >= s)(await toy()), 12);
        await shot(`play-${n}-${s}`);
      }
    }
  if (parts.includes('carrot')) {
    // the bow: the carrot rolls off, and the real unicorn eats it
    await t.ev(`__p.toyDo('toneel', 'go', 6, 'plays')`);
    ok(await until(async () => (await toy()).carrot, 12), 'the carrot has rolled off');
    await t.sleep(700);
    await shot('carrot');
    ok(await until(async () => !(await toy()).carrot, 12), 'and the unicorn has eaten it');
  }
  if (parts.includes('out')) {
    await tap(R, 0, 0.02, 3.58);
    ok(await until(async () => (await where()) === 'regenboog', 12), 'over the mat, and out', (await js('__p.info()')).girl);
    await t.sleep(2500);
    await shot('out');
  }
  if (parts.includes('wood')) {
    // where the stage stood before: wood
    await at(O, -1, 36);
    await shot('wood');
  }
}
