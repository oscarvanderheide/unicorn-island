// The pogo stick and the mixing tub in the fair's workshop: by itself it hops through the paint and over the paper, and then with her on it.
//   node cdp.mjs tests/t-fair-pogo.mjs
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'), O = [155.05, 53.53],
    toy = () => js(`__p.toy('werkplaats')`),
    tap = async (x, y, z) => { const s = await js(`__p.screenOf(${O[0] + x}, ${y}, ${O[1] + z})`); await t.click(s[0], s[1]); },
    until = async (f, secs, every = 60) => { for (let i = 0; i < secs * 1000 / every; i++) { if (await f()) return true; await t.sleep(every); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  const ready = async () => { for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(200); await t.sleep(2000); };
  await ready();
  await t.ev(`__p.story('The fair: the fairy has asked, the stage door is open')`);
  await t.sleep(2000); await ready();
  await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
  await t.ev(`__p.placeAt(${O[0] + 9.2}, ${O[1] + 17})`);
  const near = (x, z) => async () => { const p = (await toy()).pogo; return Math.hypot(p[0] - x, p[1] - z) < 0.45; };
  console.log(await until(near(9.85, 11.7), 12) ? 'ok   into the tub by itself' : 'FAIL never in the tub', JSON.stringify((await toy()).pogo));
  await t.shot('tmp-shots/pogo-0.png');
  await until(near(13.7, 15.8), 6); await t.sleep(300);
  await t.shot('tmp-shots/pogo-1.png');
  await until(near(13.5, 18.5), 6); await t.sleep(300);
  let s = await toy(); console.log(s.hearts === 2 ? 'ok   two hearts on the paper' : 'FAIL hearts', JSON.stringify([s.hearts, s.starred, s.wet, s.pogo]));
  // and with her on it
  for (let i = 0; i < 6 && !(await toy()).riding; i++) { const p = (await toy()).pogo; await tap(p[0], 0.9, p[1]); await until(async () => (await toy()).riding, 2); }
  console.log((await toy()).riding ? 'ok   on it' : 'FAIL not on it');
  await t.sleep(400);
  for (let i = 0; i < 12 && !(await near(9.85, 11.6)()); i++) { await tap(9.8, 0.1, 11.6); await t.sleep(500); }
  await t.shot('tmp-shots/pogo-2.png'); console.log('     at', JSON.stringify((await toy()).pogo));
  for (let i = 0; i < 10 && (await toy()).hearts < 5; i++) { await tap(i % 2 ? 14 : 16, 0, i % 2 ? 16 : 14.4); await t.sleep(700); }
  s = await toy(); console.log(s.hearts > 2 ? 'ok   hearts under her as well' : 'FAIL no hearts', s.hearts, s.starred);
  await t.shot('tmp-shots/pogo-3.png');
}
