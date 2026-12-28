// The fair's garden after the surprise: the big wheel to ride in, the flamingos, the maypole, the alpacas; nobody on the pond.
// ONLY=wheel,line,cupline (getting in and out as a strip of pictures: tmp-shots/line-wheel.jpg, line-cups.jpg),seat (taps on a seat),planks (a tap there while they ride),theatre (she goes there while the guests ride),birds,pole,leave (out of the dance with a tap),wool,pond; time: one go on the wheel with nothing touched, SPEED=1   (node cdp.mjs tests/t-fair-garden.mjs)
const W = 750,
  H = 313;
import { film } from './film.mjs';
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
    for (const [x, z] of [
      [-22, 7],
      [-19.4, 7],
      [-16.6, 7]
    ]) {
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
    await until(async () => (await toy('kermisrad')).phase === 'ride', 40);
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
  for (const [part, name, x, z, y, wz, secs] of [
    ['line', 'kermisrad', -19.4, 13, 3.2, 7, 90],
    ['cupline', 'kopjes', -41.6, 10.2, 0.6, 7, 75]
  ]) {
    if (!only.includes(part)) continue;
    await t.ev(`document.getElementById('devbar').style.display = 'none'`);
    await stand(x, z);
    await until(async () => (await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + wz})`))[1] > 20, 10);
    // (her sister comes after her)
    await t.sleep(9000);
    const does = async () => (o => o.phase ?? o.does ?? null)(await toy(name)),
      t0 = Date.now(),
      strip = await film(t, {
        every: 0.9,
        n: 40,
        cols: 5,
        crop: [0, 0, 750, 313],
        scale: 0.5,
        info: `(o => (o.phase ?? o.does) + ' ' + (o.w ?? o.speed) + ' ' + (o.guests ? o.guests.map(g => g[1]).join(' ') : ''))(__p.toy('${name}'))`
      });
    await tap(x, y, wz);
    let was = null,
      began = false,
      left = false;
    while (Date.now() - t0 < secs * 1000) {
      const now = await does();
      if (now !== was)
        console.log(
          `      ${((Date.now() - t0) / 1000).toFixed(1)} s  ${now}`,
          JSON.stringify(await toy(name)).slice(0, 260)
        );
      was = now;
      if (now) began = true;
      if (!now && began) break;
      // (a few seconds of riding, then out again)
      if (!left && (now === 'ride' || now === 'go')) {
        if (part === 'line') {
          await t.sleep(1500);
          await t.ev(`__p.toyDo('kermisrad', 'trick', 4)`);
          await t.sleep(900);
          await shot('basket');
        }
        await t.sleep(3500);
        await shot(part + '-ride');
        console.log(`      ${((Date.now() - t0) / 1000).toFixed(1)} s  leave`);
        await t.ev(`__p.toyDo('${name}', 'leave')`);
        left = true;
      }
      await t.sleep(120);
    }
    ok(began && !was, 'in, round, and out again');
    await strip.save(`tmp-shots/line-${part === 'line' ? 'wheel' : 'cups'}.jpg`);
    console.log('      she is at', (await me()).map(v => v.toFixed(1)).join(', '));
  }
  if (only.includes('seat')) {
    const NAMES = ['bad', 'theepot', 'nest', 'wolk', 'mand', 'schelp', 'raket', 'trom'],
      wheel = () => toy('kermisrad'),
      // (where seat i hangs: fair-wheel.js)
      hangs = (w, i) => [
        -19.4 + Math.cos(w.turn + (i * Math.PI) / 4) * 2.9,
        3.5 + Math.sin(w.turn + (i * Math.PI) / 4) * 2.9,
        6.8
      ];
    await stand(-19.4, 13);
    let w = await wheel(),
      // (one that is on its way down)
      want = NAMES.findIndex((_, i) => Math.abs(hangs(w, i)[1] - 3.5) < 1.2 && hangs(w, i)[0] < -19.4);
    await tap(...hangs(w, want));
    ok(await until(async () => (await wheel()).seat >= 0, 30), 'in a seat');
    w = await wheel();
    // (she gets the one she tapped only if that is just coming down when the wheel stops)
    console.log(`      tapped ${NAMES[want]}, she is in ${NAMES[w.seat]}`);
    ok(
      await until(async () => (await wheel()).guests.filter(g => g[1] === 'ride').length === 3, 40),
      'three guests ride along'
    );
    ok(await until(async () => (await wheel()).phase === 'ride', 10), 'everybody sits, and off it goes');
    await t.ev(`__p.toyDo('kermisrad', 'trick', 4)`);
    await t.sleep(700);
    ok((await wheel()).balloons === 2, 'two balloons slip out of the basket');
    await shot('basket');
    console.log('     ', JSON.stringify(await wheel()));
    await shot('guests');
    for (let k = 0, done = false; k < 20 && !done; k++) {
      w = await wheel();
      const i = NAMES.findIndex(
        (n, i) => !w.busy.includes(n) && !['mand', 'trom'].includes(n) && Math.abs(hangs(w, i)[1] - 3.5) < 2
      );
      if (i < 0) {
        await t.sleep(200);
        continue;
      }
      await tap(...hangs(w, i));
      const after = (await wheel()).busy;
      done = true;
      ok(after.includes(NAMES[i]), `a tap on a seat, ${NAMES[i]}, and it does its own thing: ${after}`);
    }
  }
  if (only.includes('planks')) {
    const wheel = () => toy('kermisrad');
    // (the readout lies over the planks)
    await t.ev(`document.getElementById('devbar').style.display = 'none'`);
    await stand(-19.4, 13);
    // (the picture may still be on its way there)
    await until(async () => (await js(`__p.screenOf(${O[0] - 19.4}, 3.2, ${O[1] + 7})`))[1] > 20, 10);
    await t.sleep(800);
    await tap(-19.4, 3.2, 7);
    ok(await until(async () => (await wheel()).phase === 'ride', 50), 'they ride');
    // (on a phone lying down the planks are in the picture only while she is low)
    let at = null;
    const seen = await until(
      async () => (at = await js(`__p.screenOf(${O[0] - 19.4}, 0.05, ${O[1] + 9.4})`))[1] < H - 6,
      20
    );
    console.log('      the planks on the screen', JSON.stringify(at), 'she is up', (await wheel()).at);
    if (ok(seen && (await wheel()).riding, 'she rides, and the planks come into the picture')) await t.click(...at);
    const t0 = Date.now();
    await shot('planks');
    ok(await until(async () => !(await wheel()).riding, 16), 'a tap on the planks and they get out');
    console.log(`      after ${((Date.now() - t0) / 1000).toFixed(1)} s`, JSON.stringify((await wheel()).guests));
  }
  if (only.includes('theatre')) {
    const wheel = () => toy('kermisrad');
    await stand(-19.4, 13);
    await tap(-19.4, 3.2, 7);
    ok(
      await until(async () => (await wheel()).guests.filter(g => g[1] === 'ride').length === 3, 60),
      'three guests ride along'
    );
    const [x, , z] = (await toy('toneel')).at;
    await t.ev(`__p.placeAt(${x}, ${z + 3.5})`);
    await t.sleep(1500);
    console.log(
      '      at the theatre',
      JSON.stringify([await toy('uitlenen'), (await wheel()).guests, (await toy('toneel')).lent])
    );
    ok((await toy('uitlenen')).lent && !(await wheel()).guests.length, 'the theatre has them, the wheel does not');
    await shot('theatre');
  }
  if (only.includes('time')) {
    await stand(-19.4, 13);
    const t0 = Date.now();
    await tap(-19.4, 3.2, 7);
    ok(await until(async () => (await toy('kermisrad')).riding, 10), 'to the wheel');
    const t1 = Date.now();
    ok(await until(async () => !(await toy('kermisrad')).riding, 90), 'and out again by herself');
    console.log(
      `      from the tap ${((Date.now() - t0) / 1000).toFixed(1)} s, on the wheel ${((Date.now() - t1) / 1000).toFixed(1)} s`
    );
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
    ok(
      [0, 1].every(
        (
          q => i =>
            q[i].shows > 0
        )(await toy('kermisflamingos'))
      ),
      'both flamingos do their act'
    );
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
    ok(
      await until(async () => Math.hypot((await me())[0] + 16.4, (await me())[1] - 21.6) < 0.8, 8),
      'and she is where she was sent'
    );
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
