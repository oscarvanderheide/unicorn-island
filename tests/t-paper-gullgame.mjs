// The gull's feather (Oscar, 2026-12-03, "B"): the gull's bucket game west of the sandcastle. From the story point she
// walks up (the game starts by itself while the feather is wanted), one wrong pick (a crab), then three right picks by real
// taps on the screen; the feather rocks down into her hair; then pushing away is free walking again. Stills: tmp-shots/gull-*.png
//   SERVE=8827 PORT=9427 node cdp.mjs tests/t-paper-gullgame.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const S = `__p.toy('meeuwspel')`, st = () => t.ev(S);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The gull: on the beach")`), 'story point'); await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  await t.shot('tmp-shots/gull-0-arrive.png');
  ok((await st()).wanted, "the gull's feather is wanted"); console.log('gy', (await st()).gy, 'her y', await t.ev('__p.info().y'));
  const P = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${P.gull[0] - 2.5}, ${P.gull[1] + 1})`); await t.sleep(1500);
  await t.shot('tmp-shots/gull-0-near.png');
  await t.ev(`__p.walkTo(${P.gull[0] + 1}, ${P.gull[1] - 0.6})`);
  ok(await until(`${S}.mode === 'hide'`, 12), 'walking up starts the game'); await t.sleep(1000); await t.shot('tmp-shots/gull-1-hide.png');
  let wrongDone = false;
  for (let n = 0; n < 6 && (await st()).wins < 3; n++) {
    ok(await until(`${S}.mode === 'shuffle'`, 8), 'it shuffles'); await t.sleep(600); if (n === 0) await t.shot('tmp-shots/gull-2-shuffle.png');
    ok(await until(`${S}.mode === 'wait'`, 12), 'it waits for her pick'); await t.sleep(300);
    const s = await st(); if (n === 0) await t.shot('tmp-shots/gull-3-wait.png');
    const k = !wrongDone ? (s.fishSlot + 1) % 3 : s.fishSlot;
    await t.click(...s.screen[k]); await t.sleep(700);
    const after = await st();
    if (!wrongDone) { ok(after.mode === 'wrong', 'a wrong bucket: ' + after.mode); await t.shot('tmp-shots/gull-4-crab.png'); await t.sleep(800); await t.shot('tmp-shots/gull-4-crab2.png'); wrongDone = true; }
    else { ok(after.mode === 'right', 'the right bucket: ' + after.mode); if (after.wins === 0) await t.shot('tmp-shots/gull-5-fish.png'); }
    await until(`['hide','prize'].includes(${S}.mode)`, 6);
  }
  ok(await until(`${S}.mode === 'prize'`, 4), 'three wins'); await t.sleep(1800); await t.shot('tmp-shots/gull-6-prize.png');
  ok(await until(`__p.ride().feathers.includes('meeuw')`, 12), "the gull's feather is hers"); await t.shot('tmp-shots/gull-7-feather.png');
  ok(await until(`${S}.mode === null`, 8), 'and the game ends'); await t.sleep(1500); await t.shot('tmp-shots/gull-8-after.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
