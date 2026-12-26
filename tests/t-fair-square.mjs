// The fair's square, step by step, in pictures: the fairy at work, her asking, the giving, black, the surprise, the parcels.
//   ONLY=ask|give|party node cdp.mjs tests/t-fair-square.mjs
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const only = process.env.ONLY,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    fee = () => js(`__p.toy('fee')`),
    step = async () => (await js(`__p.toy('kermis')`)).step,
    shot = n => t.shot(`tmp-shots/sq-${n}.png`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(
        `(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`
      );
    },
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      console.log('FAIL waited in vain', String(f), JSON.stringify(await fee()));
      return false;
    },
    // (a picture as the film passes these moments)
    film = async (name, times) => {
      await until(async () => (await fee()).film === name, 6);
      for (const s of times) {
        await until(async () => {
          const q = await fee();
          return q.film !== name || q.t >= s;
        }, 20);
        await shot(`${name}-${String(s).padStart(4, '0')}`);
      }
      await until(async () => !(await fee()).film, 25);
    },
    story = async name => {
      const ok = await t.ev(`__p.story(${JSON.stringify(name)})`);
      if (ok !== true) console.log('FAIL no story point', name, ok);
      await t.sleep(2500);
      await ready();
    },
    O = async () => {
      const [x, z] = await js(`__p.places('regenboog').inside ?? null`).catch(() => [0, 0]);
      return [x + 1.9, z - 24.2];
    },
    tap = async (x, y, z) => {
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      if (!s) return console.log('     not in the picture', x, y, z);
      console.log('     tap on', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  let o = [155.05, 53.53];
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  if (!only || only === 'ask') {
    await story('The fair: through the tiny door, all white');
    const g = (await js('__p.info()')).girl;
    o = [g[0] + 1.9, g[1] - 24.2];
    console.log('origin', o);
    await shot('0-enter');
    await t.sleep(1800);
    await shot('1-pop');
    await tap(-4.8, 0, 20.6);
    await film('fee-vraagt'.slice(4), [0.6, 2.4, 4.4, 8.6, 10.3, 11.9]);
    await t.sleep(2500);
    await shot('2-asked');
    console.log('step', await step(), JSON.stringify(await js(`__p.toy('plein')`)));
    // a tap on the fairy, who stands at the open door: in she goes
    await t.sleep(2500);
    const f = await js(`(() => { const q = __p.fig('fee'); return q && [q.x - ${o[0]}, q.z - ${o[1]}]; })()`).catch(() => null);
    console.log('the fairy at', JSON.stringify(f));
    await tap(...(f ? [f[0], 0.5, f[1]] : [6.6, 0.5, 18.2]));
    await t.sleep(4500);
    await shot('3-to-the-door');
    const g = (await js('__p.info()')).girl;
    console.log(g[0] - o[0] > 9 ? 'ok   ' : 'NOT  ', 'a tap on the fairy sends her in: she is at', g[0] - o[0], g[1] - o[1]);
  }
  if (!only || only === 'give') {
    await story('The fair: the roll is small, to the fairy');
    await shot('4-waits');
    await tap(9.1, 0.5, 16.9);
    await until(async () => (await fee()).film === 'krijgt', 8);
    for (const [s, n] of [[1.2, 'hug'], [2.5, 'taken'], [4.6, 'door']]) {
      await until(async () => (await fee()).t >= s, 8);
      await shot('krijgt-' + n);
    }
    // (from here counted from when both stand in their places)
    await until(async () => (await fee()).beat > 0, 12);
    for (const s of [2.0, 4.25, 7.2, 9.2, 11.8]) {
      await until(async () => (await fee()).beat >= s, 12);
      await shot('krijgt-beat-' + s);
    }
    await until(async () => !(await fee()).film, 12);
    await t.sleep(1500);
    await shot('5-party');
  }
  if (!only || only === 'party') {
    if (only) await story('The fair: surprise, two parcels');
    await t.sleep(600);
    await shot('5-party');
    await tap(-4.2, 0.8, 19.4);
    await t.sleep(500);
    await shot('6-torn');
    await t.sleep(2200);
    await shot('6b-out');
    await tap(-2.2, 0.6, 19.4);
    await t.sleep(1500);
    await shot('7-torn-more');
    await film('samen', [1.4, 2.6, 6.5]);
    await t.sleep(2600);
    await shot('8-ribbon');
    console.log('step', await step(), JSON.stringify(await fee()));
  }
  if (only === 'play') {
    await story('The fair: together again, along the ribbon');
    await t.sleep(1500);
    await t.ev(`__p.placeAt(${o[0] + 0.2}, ${o[1] + 21.2})`);
    await t.sleep(1800);
    await shot('p0-corner');
    await tap(3.1, 0.15, 22);
    for (let i = 1; i < 5; i++) {
      await t.sleep(i === 1 ? 700 : 900);
      await shot('p' + i + '-bath');
    }
    await until(async () => !(await js('__p.info()')).playing, 12);
    console.log(JSON.stringify(await js(`__p.toy('ballenbak')`)));
    await tap(1.6, 1, 19.9);
    await t.sleep(4000);
    await shot('p5-machine');
    console.log(JSON.stringify(await js(`__p.toy('ballenbak')`)));
    await t.ev(`__p.placeAt(${o[0] - 2.5}, ${o[1] + 19})`);
    await t.sleep(1500);
    await tap(-3, 2.2, 17.2);
    for (let i = 1; i < 5; i++) {
      await t.sleep(2000);
      await shot('p6-ride' + i);
    }
    console.log(JSON.stringify(await js(`__p.toy('molen')`)));
    await until(async () => !(await js('__p.info()')).playing, 40);
    await shot('p7-off');
    console.log(JSON.stringify(await js(`__p.toy('molen')`)), JSON.stringify((await js('__p.info()')).girl));
  }
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l)) console.log('LOG', l.slice(0, 400));
}
