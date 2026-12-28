// After the story: wrapping whoever is there (game/fair-wrap.js), in pictures.
//   node cdp.mjs tests/t-fair-wrap-all.mjs            WHO=kermisalpaca0,fee,zus,unicorn (zus: her sister)
//   LOOP=1: first the whole way there: print, cut, roll, potion
// (stars, hearts and glitter, as she makes them)
const COLS = ['#f2a35e', '#8fc3e0', '#8fcf7a', '#e98f8f', '#a98bd8'],
  PRINTS = Array.from({ length: 36 }, (_, i) =>
    i < 24
      ? [((i % 6) + 0.5 + (((i / 6) | 0) % 2 ? 0.22 : -0.22)) / 6, (((i / 6) | 0) + 0.5) / 4, i % 4 ? i * 0.7 : 0, i % 4 ? (i % 2 ? 2 : 0) : 3, COLS[i % 5]]
      : [((i * 7) % 12) / 12, ((i * 5) % 12) / 12, i, 4, ['#dd9f1f', '#ee5f97', '#3fa7b3'][i % 3]]
  );
export default async function (t) {
  const fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const ok = (c, m) => (c || bad++, console.log((c ? 'ok   ' : 'FAIL ') + m)),
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/wrap-${n}.png`),
    toy = () => js(`__p.toy('inpakken')`),
    shop = () => js(`__p.toy('werkplaats')`),
    info = () => js('__p.info()'),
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: +(process.env.DSF || 1), mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: the fairy has asked, the stage door is open')`);
  await t.sleep(2500);
  await ready();
  const g = (await info()).girl,
    O = [155.05, 53.53],
    touch = async (x, y, z) => {
      const s = await js(`__p.screenOf(${x}, ${y}, ${z})`);
      console.log('     tap', await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.ev(`__p.story('The fair: the star is hers, the sea is open')`);
  await t.sleep(2500);
  await ready();
  if (process.env.LOOP) {
    await t.ev(`__p.placeAt(${O[0] + 12.8}, ${O[1] + 16.2})`);
    await t.sleep(2500);
    await shot('0-fresh');
    ok((await shop()).prints === 0 && !(await shop()).sheet, 'after the story no paper: she takes another roll');
    await t.ev(`(__p.toyDo('werkplaats', 'choose', 2), true)`);
    ok(await until(async () => (await shop()).sheet === 1, 9), 'a sheet');
    // (through the yellow puddle, and over the sheet)
    await touch(O[0] + 9.9, 0, O[1] + 12.6);
    ok(await until(async () => (await shop()).wet, 9), 'wet shoes');
    for (const [x, z] of [[14.3, 15], [17.6, 15.8], [14.7, 14], [17.6, 14.2]]) {
      await touch(O[0] + x, 0, O[1] + z);
      await t.sleep(1700);
    }
    await touch(O[0] + 14.7, 0.6, O[1] + 18.25);
    await until(async () => (await shop()).grains.lie > 50, 9);
    await until(async () => !(await info()).playing, 5);
    await t.ev(`__p.walkTo(${O[0] + 15.2}, ${O[1] + 16})`);
    await t.sleep(1300);
    await t.ev(`__p.walkTo(${O[0] + 18.4}, ${O[1] + 15.9})`);
    ok(await until(async () => (await shop()).glitter >= 3, 9), 'glitter');
    // (and brown paper under it, from the rack)
    await touch(O[0] + 21.9, 0.5, O[1] + 13.6);
    ok(await until(async () => (await shop()).paper === '#bd9065', 4), 'on brown paper');
    await until(async () => (await shop()).snap.calling, 30);
    await touch(O[0] + 13.45, 2.02, O[1] + 12.7);
    ok(await until(async () => (await shop()).snap.cut, 9), 'cut');
    ok(await until(async () => (await shop()).ready, 9), 'the edge curls up');
    const r = (await shop()).roll;
    await touch(O[0] + r[0], r[1], O[1] + 15.4);
    ok(await until(async () => (await shop()).film === 'rollup', 8), 'she rolls it up');
    await until(async () => !(await info()).playing, 12);
    await t.sleep(300);
    await touch(O[0] + 13.3, 0.8, O[1] + 15);
    ok(await until(async () => (await shop()).film === 'wait', 9), 'the potion');
    await shot('0-potion');
    for (let i = 0; i < 3; i++) {
      await until(async () => (await shop()).film === 'wait', 6);
      const b = (await js(`(b => b && [b.left + b.width / 2, b.top + b.height / 2])(document.querySelector('#coins .roep')?.getBoundingClientRect())`));
      await t.click(b[0], b[1]);
      await until(async () => (await shop()).film !== 'wait', 2);
    }
    ok(await until(async () => (await toy()).left > 0, 9), 'a roll in her arms');
    await t.sleep(900);
    await shot('0-roll');
    ok((await shop()).prints === 0, 'and a clean sheet again');
    // (the next sheet is pink: the roll in her arms stays brown)
    await t.ev(`__p.placeAt(${O[0] + 18.5}, ${O[1] + 16.5})`);
    await t.sleep(1500);
    await touch(O[0] + 21.9, 2.02, O[1] + 13.6);
    ok(await until(async () => (await shop()).paper === '#f6b9ce', 4), 'and pink paper for the next');
    await t.sleep(1100);
    await shot('0-next');
  } else await t.ev(`__p.toyDo('inpakken', 'give', ${JSON.stringify(PRINTS)}, '${process.env.PAPER || '#fbf8f0'}')`);
  console.log(JSON.stringify(await toy()));
  for (const name of (process.env.WHO || 'kermisalpaca0,kermisflamingo1,fee,zus,unicorn').split(',')) {
    if ((await toy()).left < 1) await t.ev(`__p.toyDo('inpakken', 'give', ${JSON.stringify(PRINTS)}, '${process.env.PAPER || '#fbf8f0'}')`);
    const near = name === 'zus' || name === 'unicorn',
      at = () => js(`__p.posOf(${JSON.stringify(name)})`);
    if (near) await t.ev(`__p.placeAt(${O[0] - 3.2}, ${O[1] + 20.5})`);
    else {
      const [x, z] = await at();
      await t.ev(`__p.placeAt(${x + 1.8}, ${z + (/flamingo/.test(name) ? 3.4 : 1.2)})`);
    }
    await t.sleep(2600);
    await shot(name + '-a');
    const p = await at();
    if (!p) {
      ok(false, name + ' is nowhere');
      continue;
    }
    // (once the camera has come to rest)
    let s = [-1, -1];
    await until(async () => {
      const was = s;
      s = await js(`__p.screenOf(${JSON.stringify(name)})`);
      return s[0] > 0 && s[0] < 750 && Math.hypot(s[0] - was[0], s[1] - was[1]) < 1;
    }, 8, 200);
    await t.click(s[0], s[1]);
    if (!(await until(async () => (await info()).playing, 6))) {
      await shot(name + '-b-nothing');
      console.log('     tapped', s, JSON.stringify((await info()).girl), JSON.stringify(await at()), await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      ok(false, name + ': no wrapping');
      continue;
    }
    await t.sleep(230);
    await shot(name + '-b-round');
    ok(await until(async () => (await toy()).parcels.length > 0, 4), name + ' is wrapped');
    {
      const q = (await info()).girl;
      console.log('     she stands at', (q[0] - O[0]).toFixed(2), (q[1] - O[1]).toFixed(2), 'by', (await at()).map((v, i) => (v - O[i]).toFixed(2)).join(' '));
    }
    await until(async () => !(await info()).playing, 4);
    await t.sleep(150);
    await shot(name + '-c-parcel');
    await until(async () => !(await toy()).parcels.length || (await toy()).parcels[0][1] > 3.2, 8, 30);
    await shot(name + '-d-hop');
    await until(async () => !(await toy()).parcels.length || (await toy()).parcels[0][1] > 6, 8, 30);
    await shot(name + '-e-out');
    ok(await until(async () => !(await toy()).parcels.length, 6, 30), name + ' is out again');
    await t.sleep(150);
    await shot(name + '-f-free');
    await t.sleep(600);
  }
  console.log(JSON.stringify(await toy()));
  for (const l of t.logs) if (/EXC|error|undefined/i.test(l) && !/parameter 'color'/.test(l)) console.log('LOG', l.slice(0, 400));
  console.log(bad ? `${bad} FAILED` : 'all well');
}
