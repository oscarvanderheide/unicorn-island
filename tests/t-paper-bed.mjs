// Her bed and her sister's (set-huis.js): getting in and falling asleep under the blanket, and waking her sister, who
// plays on while the other climbs into her own bed. Shots every few tenths of a second in tmp-shots/bed-*.png.
//   SERVE=8765 PORT=9334 node cdp.mjs tests/t-paper-bed.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test&set=huis`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  const who = await t.ev('__p.who()');
  console.log('who', JSON.stringify(who), JSON.stringify(await t.ev(`__p.names().find(n => n[0] === 'huis')`)));
  await t.shot('tmp-shots/bed-0.png');
  // her own bed
  await t.ev(`__p.tap('bed-${who.girl}')`);
  for (let i = 0; i < 40 && !(await t.ev('!!__p.playing()')); i++) await t.sleep(100);
  for (let i = 0; i < 18; i++) { await t.shot(`tmp-shots/bed-in-${String(i).padStart(2, '0')}.png`); await t.sleep(120); }
  await t.sleep(1000);
  ok(await t.ev(`/^bed[LR]$/.test(__p.info().pose) && __p.info().asleep !== false`), 'she lies under her blanket: ' + JSON.stringify(await t.ev('__p.info().pose')));
  await t.ev(`__p.keys(['d'])`); await t.sleep(100); await t.ev(`__p.keys([])`);
  for (let i = 0; i < 14; i++) { await t.shot(`tmp-shots/bed-out-${String(i).padStart(2, '0')}.png`); await t.sleep(120); }
  for (let i = 0; i < 40 && (await t.ev('!!__p.playing()')); i++) await t.sleep(100);
  ok(!(await t.ev('!!__p.playing()')), 'a push and she is out of bed');
  await t.sleep(800);
  // her sister's bed: wake her
  await t.ev(`__p.tap('bed-${who.zus}')`);
  for (let i = 0; i < 60 && !(await t.ev('!!__p.playing()')); i++) await t.sleep(100);
  for (let i = 0; i < 30; i++) { await t.shot(`tmp-shots/bed-wake-${String(i).padStart(2, '0')}.png`); await t.sleep(130); }
  for (let i = 0; i < 60 && (await t.ev('!!__p.playing()')); i++) await t.sleep(100);
  const w2 = await t.ev('__p.who()');
  ok(w2.girl === who.zus, 'woken, her sister plays on: ' + JSON.stringify(w2));
  await t.shot('tmp-shots/bed-wake-end.png');
}
