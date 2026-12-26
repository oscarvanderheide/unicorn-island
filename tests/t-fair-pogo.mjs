// The floor of the fair's workshop. The puddles of paint: the pogo stick goes through one by itself; she walks through two and the colours mix; and hops through with
// her on it. The shapes: a tap, and it stamps that one. The glitter: a finger puts down a heap, she walks through it, and it sticks to the sheet.
//   node cdp.mjs tests/t-fair-pogo.mjs
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    O = [155.05, 53.53],
    toy = () => js(`__p.toy('werkplaats')`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`);
      await t.click(s[0], s[1]);
    },
    me = async () => (await js('__p.info()')).girl.slice(0, 2).map((v, i) => v - O[i]),
    until = async (f, secs, every = 60) => {
      for (let i = 0; i < (secs * 1000) / every; i++) {
        if (await f()) return true;
        await t.sleep(every);
      }
      return false;
    },
    go = async (x, z) => {
      await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
      await until(async () => (p => Math.hypot(p[0] - x, p[1] - z) < 0.6)(await me()), 6);
    },
    shot = n => t.shot(`tmp-shots/puddle-${n}.png`),
    ready = async () => {
      for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
      await t.sleep(2000);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: the fairy has asked, the stage door is open')`);
  await t.sleep(2000);
  await ready();
  await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
  await t.ev(`__p.placeAt(${O[0] + 8.4}, ${O[1] + 17})`);
  await t.ev(`(__p.toyDo('werkplaats', 'choose', 2), true)`);
  await t.sleep(700);
  await shot('0');
  ok(await until(async () => (await toy()).hearts >= 2, 14), 'the pogo stick by itself: through the blue one, onto the heart, and hearts on the paper');
  await shot('1');
  await go(10.5, 19);
  const blue = (await toy()).wet?.[0];
  await go(13, 15.6);
  await go(10, 12.6);
  await shot('2');
  await go(14, 14.6);
  const green = (await toy()).wet?.[0];
  ok(blue === '#64ace0' && green && green !== blue, `blue, and then through the yellow one: ${blue} ${green}`);
  await go(17.6, 14.4);
  await shot('3');
  for (let i = 0; i < 6 && !(await toy()).riding; i++) {
    const p = (await toy()).pogo;
    await tap(p[0], 0.9, p[1]);
    await until(async () => (await toy()).riding, 2);
  }
  const had = (await toy()).hearts;
  for (let i = 0; i < 14 && (await toy()).pogo[0] < 20; i++) {
    await tap(20.7, 0, 15.2);
    await t.sleep(500);
  }
  await shot('4');
  for (let i = 0; i < 10 && (await toy()).hearts < had + 3; i++) {
    await tap(i % 2 ? 15.3 : 17.7, 0, i % 2 ? 16 : 14.4);
    await t.sleep(700);
  }
  ok((await toy()).hearts > had, 'through the red one with her on it: hearts');
  await shot('5');
  // off it, and it goes for the fish
  for (let i = 0; i < 4 && (await toy()).riding; i++) {
    const p = (await toy()).pogo;
    await tap(p[0], 0.9, p[1]);
    await until(async () => !(await toy()).riding, 2);
  }
  await go(15.4, 16.2);
  await t.sleep(1500);
  await shot('6-shapes');
  await tap(17.12, 0.08, 17.95);
  ok(await until(async () => (await toy()).foot === 7, 8), 'a tap on the fish: the pogo stick gets it under its foot');
  await shot('7-fish');
  // a heap of glitter, put down on the sheet by finger
  await go(14.4, 16.6);
  await t.sleep(1500);
  const at = (x, y, z) => js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`),
    from = await at(14.7, 0.6, 18.25),
    to = await at(16.6, 0, 15.6),
    mouse = (type, [x, y]) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await mouse('mousePressed', from);
  for (let i = 1; i <= 8; i++) {
    await mouse('mouseMoved', from.map((v, k) => v + ((to[k] - v) * i) / 8));
    await t.sleep(40);
  }
  await shot('8-carry');
  await mouse('mouseReleased', to);
  await t.sleep(300);
  await shot('9-pour');
  ok(await until(async () => (await toy()).grains.lie > 50, 6), 'a heap lies there');
  await t.sleep(700);
  await shot('10-heap');
  const g0 = (await toy()).glitter;
  await t.ev(`__p.walkTo(${O[0] + 18.4}, ${O[1] + 15.2})`);
  await until(async () => (await toy()).grains.fly > 8, 6, 30);
  await shot('11-through');
  ok(await until(async () => (await toy()).glitter > g0, 6), 'she walks through it, and it sticks to the sheet');
  await go(18.4, 15.2);
  await go(14.4, 15.8);
  await t.sleep(900);
  await shot('12-after');
  console.log('     ', JSON.stringify((await toy()).grains), (await toy()).glitter);
  for (const l of t.logs) if (/EXC|TypeError|ReferenceError/.test(l)) console.log('LOG', l.slice(0, 400));
}
