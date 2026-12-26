// The workshop's tools, one after the other, in pictures: the snapper (game/fair-snapper.js), the pogo stick and the glitter.
//   node cdp.mjs tests/t-fair-tools.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const ok = (c, m) => (c || bad++, console.log((c ? 'ok   ' : 'FAIL ') + m)),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/tool-${n}.png`),
    toy = () => js(`__p.toy('werkplaats')`),
    until = async (f, secs = 8, every = 50) => {
      for (let i = 0; i < (secs * 1000) / every; i++) {
        if (await f()) return true;
        await t.sleep(every);
      }
      return false;
    },
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: the fairy has asked, the stage door is open')`);
  await t.sleep(2500);
  await ready();
  const g = (await js('__p.info()')).girl,
    O = [g[0] + 4.6, g[1] - 21.5],
    playing = async () => (await js('__p.info()')).playing,
    touch = async (x, y, z) => {
      // (not while the picture still glides: the finger would land beside it)
      for (let was = null, n = 0; n < 30; n++) {
        const p = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
        if (was && Math.hypot(p[0] - was[0], p[1] - was[1]) < 0.6) break;
        was = p;
        await t.sleep(150);
      }
      const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      console.log('     tap', x, y, z, await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.ev(`__p.placeAt(${O[0] + 12.8}, ${O[1] + 16.2})`);
  await t.ev(`(__p.toyDo('werkplaats', 'choose', 2), true)`);
  await t.sleep(2500);
  await shot('0-all');
  const only = process.env.ONLY;
  if (!only || only === 'pogo') {
    // (it hops about by itself: wait till it stands)
    for (let n = 0; n < 4 && !(await toy()).riding; n++) {
      await until(async () => {
        const a = (await toy()).pogo;
        await t.sleep(60);
        return a[0] === (await toy()).pogo[0];
      });
      const p = (await toy()).pogo;
      await touch(p[0], 0.25, p[1]);
      await until(async () => (await toy()).riding, 1.5);
      if (!(await toy()).riding) console.log('     missed it, try', n + 1, JSON.stringify([(await js('__p.info()')).girl, (await toy()).pogo]));
    }
    ok(await until(async () => (await toy()).riding), 'on the pogo stick');
    await t.sleep(400);
    await shot('1-pogo');
    await touch(15, 0, 14.4);
    await t.sleep(700);
    await shot('2-hop');
    await t.sleep(900);
    await touch(11, 0, 15);
    await t.sleep(2300);
    await touch(16.5, 0, 16);
    await t.sleep(1800);
    await shot('3-hearts');
    console.log(JSON.stringify(await toy()));
  }
  if (!only || only === 'glitter') {
    await touch(14.7, 0.6, 18.25);
    ok(await until(async () => (await playing()) && !(await toy()).riding && (await js('__p.info()')).girl[0] > O[0] + 13), 'she shakes the glitter');
    ok(await until(async () => (await toy()).grains.lie > 50), 'a heap of it on the sheet');
    await shot('4-shake');
    await until(async () => !(await playing()));
    // round to its left side, and through it
    await t.ev(`__p.walkTo(${O[0] + 15.2}, ${O[1] + 16})`);
    await t.sleep(1300);
    await t.ev(`__p.walkTo(${O[0] + 18.4}, ${O[1] + 15.9})`);
    ok(await until(async () => (await toy()).glitter >= 3), 'she walks through it, and it sticks');
    await t.sleep(500);
    await shot('5-glitter');
  }
  if (!only || only === 'snap') {
    // only the red cushion cuts: not the paper, the sheet, the floor beside it or the rest of him, and not from the pogo stick
    for (const [what, x, y, z] of [
      ['his snout under the cushion', 13.7, 1.2, 12.9],
      ['his middle', 16.5, 0.9, 12.9],
      ['his head', 19.6, 1.3, 12.9],
      ['the paper that hangs down', 15, 2.6, 11.5],
      ['the paper beside the cushion', 14.4, 2.1, 12.4],
      ['the sheet, right before him', 14.2, 0.05, 13.6],
      ['the floor left of him', 12.6, 0, 13.2]
    ]) {
      await touch(x, y, z);
      if (what === 'his middle') {
        ok((await toy()).snap.tickled, 'a tap on his middle tickles him');
        await shot('6-tickled');
      }
      await t.sleep(1100);
      const q = await toy();
      ok(!q.snap.cut && !q.snap.jumps && !(await playing()), 'no cut: ' + what);
    }
    await touch(13.45, 2.02, 12.7);
    ok(await until(async () => (await playing()) && (await js('__p.info()')).girl[1] < O[1] + 13.4), 'up on the snapper');
    await t.sleep(60);
    await shot('6-nose');
    await until(async () => (await toy()).snap.cut);
    await shot('7-snap');
    await until(async () => !(await playing()));
    await t.sleep(400);
    await shot('8-cut');
    // (a small finger, a bit up and to the left of it)
    await touch(12.95, 2.3, 12.9);
    ok(await until(async () => (await toy()).snap.jumps === 2), 'and beside the cushion, over the floor: she jumps again');
    await t.sleep(400);
    await shot('9-chain');
    console.log(JSON.stringify(await toy()));
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l) && !/parameter 'color'/.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
