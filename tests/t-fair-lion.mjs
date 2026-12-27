// The lion of the fair's jungle (game/fair-lion.js).   node cdp.mjs tests/t-fair-lion.mjs
//   ONLY=sheet: all his drawings on one sheet, without the game. ONLY=game: his three taps in his own place, and that he is
//   not there any more while the jungle has sunk away
export default async function (t) {
  const fs = await import('node:fs'),
    only = process.env.ONLY,
    base = `http://127.0.0.1:${process.env.SERVE || 8765}`,
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  fs.mkdirSync('tmp-shots', { recursive: true });
  if (!only || only === 'sheet') {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
    await t.go(`${base}/tests/islands/fair-lion.html`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
    if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
    await t.shot('tmp-shots/lion-sheet.png');
  }
  if (only === 'suit') {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
    await t.go(`${base}/tests/islands/fair-disguise.html`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.ready')); i++) await t.sleep(300);
    if (!(await t.ev('!!window.ready'))) console.log('FAIL', ...t.logs);
    await t.shot('tmp-shots/lion-suit.png');
    return;
  }
  if (only === 'sheet') return;
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    lion = () => js(`__p.toy('kermisleeuw')`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2000);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    until = async (f, secs = 10) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      return false;
    },
    shot = n => t.shot(`tmp-shots/lion-${n}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${base}/game/?test&set=regenboog`);
  await ready();
  const O = [155.05, 53.53], // (ORIGIN.regenboog, islands.js)
    tap = async () => {
      const s = await js(`__p.screenOf(${(await lion()).at.join()})`);
      await t.click(s[0], s[1]);
    };
  await until(async () => !(await js('__p.info()')).film, 8);
  await t.sleep(3500);
  await t.ev(`__p.placeAt(${O[0] - 6.8}, ${O[1] + 34.4})`);
  await t.sleep(3500);
  // (the first time by the doors the picture shows them for a moment: a tap meanwhile is not for him)
  // (nor while she thinks of who is lost)
  await until(async () => !(await js('__p.info()')).film && !(await js('__p.info()')).playing, 25);
  await t.sleep(600);
  await shot('0-asleep');
  for (const [act, moments] of [
    ['wake', [1.2]],
    ['mew', [1.0, 1.9, 2.8]],
    ['roar', [1.6, 2.6, 4.2, 5.2, 7]]
  ]) {
    await tap();
    ok(await until(async () => (await lion()).act === act, 8), `a tap: ${act}`);
    for (const s of moments) {
      await until(async () => (await lion()).act !== act || (await lion()).t >= s);
      await shot(`${act}-${s}`);
    }
    await until(async () => !(await lion()).act, 12);
  }
  ok(await until(async () => (await lion()).mood === 'asleep', 20), 'asleep again by himself');
  // on the path right behind him: is she still to be seen
  await t.ev(`__p.placeAt(${O[0] - 10.5}, ${O[1] + 32.7})`);
  await t.sleep(3500);
  await shot('path');
  await t.go(`${base}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: through the great doors, all white')`);
  await t.sleep(2500);
  await ready();
  ok(!(await lion()).seen, 'gone while the jungle has sunk away');
  await shot('square');
  for (const l of t.logs) if (/error|undefined|not a/i.test(l)) console.log('LOG', l.slice(0, 300));
}
