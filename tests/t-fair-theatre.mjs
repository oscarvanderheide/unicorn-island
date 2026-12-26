// The theatre in the fair's jungle (docs/islands/regenboog-theatre.md) in the game: from the great doors along the path by taps, and every scene by a tap.
//   node cdp.mjs tests/t-fair-theatre.mjs     AT=look: only how it stands there, from the path and before the stage; AT=shut: the wood before the surprise;
//   AT=scene N=2 T=0,1.5,3: one scene at those moments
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
  ok(false, 'no such part');
}
