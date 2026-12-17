// The diving board in the bathing bay (2026-12-17): from the sand a tap on the board sends her out along the jetty, to the
// board's tip, two bounces and a jump with a somersault into the water; she swims after.   SERVE=8818 PORT=9418 node cdp.mjs tests/t-paper-board.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=strand`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const b = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${b.board[0] - 3.2}, ${b.board[1] - 3.6})`); await t.sleep(2500);
  await t.shot('tmp-shots/bd-0-sand.png');
  await t.ev(`__p.tap('springplank')`);
  const shots = [1.2, 2.0, 2.6, 3.3, 3.9, 4.3, 4.8, 5.6, 7];
  let last = 0;
  for (const [i, s] of shots.entries()) {
    await t.sleep((s - last) * 1000); last = s;
    const st = await t.ev(`JSON.stringify(__p.toy('springplank'))`);
    console.log(s, st);
    await t.shot(`tmp-shots/bd-${i + 1}.png`);
  }
  const st = await t.ev(`__p.toy('springplank')`);
  ok(st.jumps === 1, 'she jumped once: ' + JSON.stringify(st));
  const info = await t.ev(`__p.info()`);
  console.log(JSON.stringify(info.girl), 'playing', info.playing);
  ok(!info.playing, 'and the toy let go of her');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
