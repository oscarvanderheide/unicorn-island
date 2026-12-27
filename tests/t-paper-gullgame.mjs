// The gull's feather (Oscar, 2026-12-03, "B"): the gull's bucket game between the green mound and the bar. From the story point she
// walks up (the game starts by itself while the feather is wanted), one wrong pick (a crab), then three right picks by real
// taps on the screen; the feather rocks down into her hair; then pushing away is free walking again. Stills: tmp-shots/gull-*.png
//   SERVE=8827 PORT=9427 node cdp.mjs tests/t-paper-gullgame.mjs   (SLOW=4: the CPU four times slower, long uneven frames)
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const S = `__p.toy('meeuwspel')`, st = () => t.ev(S);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The gull: on the beach")`), 'story point'); await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  await t.shot('tmp-shots/gull-0-arrive.png');
  ok((await st()).wanted, "the gull's feather is wanted"); console.log('gy', (await st()).gy, 'her y', await t.ev('__p.info().y'));
  const P = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${P.gull[0] - 2.5}, ${P.gull[1] + 1})`); await t.sleep(1500);
  await t.shot('tmp-shots/gull-0-near.png');
  // watch the whole game in the page: the gull never jumps (a frame's step), and when it waits the buckets stand in a row
  await t.ev(`(() => { window.__gw = { jump: 0, at: null, bad: [] }; const w = () => { const q = __p.toy('meeuwspel'); if (q) { const g = q.gull; if (window.__gw.at) window.__gw.jump = Math.max(window.__gw.jump, Math.hypot(g[0] - window.__gw.at[0], g[2] - window.__gw.at[2])); window.__gw.at = g; if (q.mode === 'wait') { const xs = q.row.map(r => r[0]).sort((a, b) => a - b); if (xs[1] - xs[0] < 0.5 || xs[2] - xs[1] < 0.5 || new Set(q.row.map(r => r[2])).size < 3) window.__gw.bad.push(JSON.stringify(q.row)); } } requestAnimationFrame(w); }; w(); })()`);
  await t.ev(`__p.walkTo(${P.gull[0] + 1}, ${P.gull[1] - 0.6})`);
  ok(await until(`${S}.mode === 'hide'`, 12), 'walking up starts the game'); await t.sleep(1000); await t.shot('tmp-shots/gull-1-hide.png');
  if (process.env.SLOW) await t.send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW });
  let wrongDone = false;
  for (let n = 0; n < 6 && (await st()).wins < 3; n++) {
    ok(await until(`${S}.mode === 'shuffle'`, 14), 'it shuffles'); await t.sleep(600); if (n === 0) await t.shot('tmp-shots/gull-2-shuffle.png');
    ok(await until(`${S}.mode === 'wait'`, 20), 'it waits for her pick'); await t.sleep(300);
    const s = await st(); if (n === 0) await t.shot('tmp-shots/gull-3-wait.png');
    const k = !wrongDone ? (s.fishSlot + 1) % 3 : s.fishSlot;
    await t.click(...s.screen[k]); await t.sleep(700);
    const after = await st();
    if (!wrongDone) { ok(after.mode === 'wrong', 'a wrong bucket: ' + after.mode); await t.shot('tmp-shots/gull-4-crab.png'); await t.sleep(800); await t.shot('tmp-shots/gull-4-crab2.png'); wrongDone = true; }
    else { ok(after.mode === 'right', 'the right bucket: ' + after.mode); if (after.wins === 0) await t.shot('tmp-shots/gull-5-fish.png'); }
    await until(`['hide','prize'].includes(${S}.mode)`, 10);
  }
  const gw = await t.ev('window.__gw');
  ok(gw.bad.length === 0, 'the buckets always stand in a row when it waits ' + gw.bad.slice(0, 2).join(' '));
  ok(gw.jump < 0.2, 'the gull never jumps: biggest step in a frame ' + gw.jump.toFixed(3));
  ok(await until(`${S}.mode === 'prize'`, 4), 'three wins'); await t.sleep(1800); await t.shot('tmp-shots/gull-6-prize.png');
  ok(await until(`__p.ride().feathers.includes('meeuw')`, 12), "the gull's feather is hers"); await t.shot('tmp-shots/gull-7-feather.png');
  ok(await until(`${S}.mode === null`, 8), 'and the game ends'); await t.sleep(1500); await t.shot('tmp-shots/gull-8-after.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
