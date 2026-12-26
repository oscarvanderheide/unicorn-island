// The puddles of paint in the fair's workshop: the pogo stick goes through one by itself; she walks through two and the colours mix; and hops through with her on it.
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
  await t.sleep(700);
  await shot('0');
  ok(await until(async () => (await toy()).hearts === 2, 9), 'the pogo stick: through the blue one by itself, hearts on the paper');
  await shot('1');
  await go(10.2, 19.3);
  const blue = (await toy()).wet?.[0];
  await go(12.8, 16);
  await go(10, 12.6);
  await shot('2');
  await go(12.6, 14.6);
  const green = (await toy()).wet?.[0];
  ok(blue === '#64ace0' && green && green !== blue, `blue, and then through the yellow one: ${blue} ${green}`);
  await go(16.6, 14.4);
  await shot('3');
  for (let i = 0; i < 6 && !(await toy()).riding; i++) {
    const p = (await toy()).pogo;
    await tap(p[0], 0.9, p[1]);
    await until(async () => (await toy()).riding, 2);
  }
  const had = (await toy()).hearts;
  for (let i = 0; i < 14 && (await toy()).pogo[0] < 19.4; i++) {
    await tap(20, 0, 14.9);
    await t.sleep(500);
  }
  await shot('4');
  for (let i = 0; i < 10 && (await toy()).hearts < had + 3; i++) {
    await tap(i % 2 ? 14 : 16.4, 0, i % 2 ? 16 : 14.4);
    await t.sleep(700);
  }
  ok((await toy()).hearts > had, 'through the red one with her on it: hearts');
  await shot('5');
}
