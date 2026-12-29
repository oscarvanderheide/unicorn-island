// The dragon and the mill (game/drakenmolen.js, docs/islands/kasteel.md): with a real finger, wrong way first.
//   ONLY=look    pictures of the machine in its states, set by hand (quick)
//   ONLY=play    from the landing: the wheel alone, the cork, the brim, the ball, the dragon, the gate open
//   ONLY=drag    the wheel and the cork by dragging, both ways
//   ONLY=arrive  as she comes: from the landing, on the dragon's side of the stream
//   ONLY=water   a strip of frames of the running water, close together
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || 'play', ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The castle island')`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(700);
  const pl = async n => (await t.ev(`__p.places('kasteel')`))[n], M = () => t.ev(`__p.toy('drakenmolen')`), pt = p => t.ev(`__p.point(${p.join()})`), shot = n => t.shot(`tmp-shots/kk-${n}.png`);
  const put = async (n, dx = 0, dz = 0) => { const p = await pl(n); await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + dx}, ${p[1] + dz}); __p.watch('cut')`); await t.sleep(1400); };
  const mouse = (type, p) => t.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const tapOn = async k => { const p = await pt((await M()).spots[k]); await mouse('mousePressed', p); await t.sleep(60); await mouse('mouseReleased', p); };
  const set = o => t.ev(`__p.toyDo('drakenmolen', 'set', ${JSON.stringify(o)})`);
  if (only === 'look') {
    await put('start'); await shot('1-landing');
    await put('mill'); await shot('2-mill');
    await tapOn('wheel'); await t.sleep(1300); await shot('3-turning'); await t.sleep(1200); await shot('4-turned');
    await set({ level: 0.42 }); await tapOn('wheel'); await t.sleep(1700); await shot('5-squirts');
    await set({ cork: 1, level: 0.7 }); await t.sleep(900); await shot('6-corked');
    await set({ level: 0.98 }); await t.sleep(1500); await shot('7-brim');
  }
  if (only === 'arrive') {
    await put('start'); await tapOn('ball'); await t.sleep(1800); await shot('a1-ball'); await tapOn('cork'); await t.sleep(900); ok((await M()).cork === 1, 'from the landing: the cork goes in');
    await tapOn('cork'); await t.sleep(900); ok((await M()).cork === 0, 'and out'); await tapOn('wheel'); await t.sleep(1500); await shot('a2-wheel'); ok((await M()).level > 0.03, `a push from this side brings water (${(await M()).level})`); await t.sleep(6000); await shot('a3-there');
  }
  if (only === 'water') {
    await put('mill'); await set({ level: 0.42 }); await tapOn('wheel'); await t.sleep(700);
    for (let i = 0; i < 9; i++) { await shot('w' + i); await t.sleep(60); }
  }
  if (only === 'play') {
    await put('mill'); let m;
    for (let i = 0; i < 6; i++) { await tapOn('wheel'); if (i === 5) { await t.sleep(350); await shot('p0-hand'); } await t.sleep(1500); }
    m = await M(); await shot('p1-wheel'); ok(m.level > 0.35 && m.level < 0.6 && !m.ripe, `six pushes, the hole open: no higher than the hole (${m.level})`);
    await tapOn('ball'); await t.sleep(500); m = await M(); ok(m.place === 'tub', 'a knock on the glass: the ball stays in');
    await tapOn('cork'); await t.sleep(900); m = await M(); ok(m.cork === 1, 'a tap on the cork: in it goes'); await shot('p2-cork');
    for (let i = 0; i < 9 && !(m = await M()).ripe; i++) { await tapOn('wheel'); await t.sleep(1500); }
    ok(m.ripe, `the water rises to the brim (${m.level})`); await t.sleep(700); await shot('p3-brim');
    await tapOn('ball'); await t.sleep(600); await shot('p4-out'); ok(await until(`__p.toy('drakenmolen').place === 'arms'`, 5), 'a tap: the ball is in her arms'); await t.sleep(900); await shot('p5-dragon');
    ok(await until(`__p.toy('drakenmolen').film !== null`, 12), 'the dragon comes to her, and the film begins');
    for (let i = 0; i < 30 && (m = await M()).film !== null; i++) { if (i % 3 === 0) await shot('f' + String(i).padStart(2, '0')); await t.sleep(600); }
    ok((await t.ev(`__p.toy('orde').level`)) === 1, 'the gate is open'); await t.sleep(700); await shot('p6-after');
  }
  if (only === 'drag') {
    await put('mill'); const m0 = await M(), c = m0.spots.wheel;
    const round = async (dir, n) => { const at = a => pt([c[0] + Math.cos(a) * 0.9, c[1] + Math.sin(a) * 0.9, c[2]]); await mouse('mousePressed', await at(0)); for (let i = 1; i <= n; i++) { await mouse('mouseMoved', await at(dir * i * 0.35)); await t.sleep(45); } await mouse('mouseReleased', await at(dir * n * 0.35)); };
    await round(1, 24); await t.sleep(1500); const m1 = await M(); ok(m1.level > 0.1, `dragged round to the left: water comes (${m1.level})`);
    await round(-1, 24); await t.sleep(1500); const m2 = await M(); ok(m2.level > m1.level, `and to the right too (${m2.level})`); await shot('d1');
    const drag = async (a, b) => { await mouse('mousePressed', a); for (let i = 1; i <= 8; i++) { await mouse('mouseMoved', [a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8]); await t.sleep(40); } await mouse('mouseReleased', b); };
    const h = await pt(m2.spots.hole); await drag(await pt((await M()).spots.cork), h); await t.sleep(700); ok((await M()).cork === 1, 'the cork dragged into the hole');
    await drag(h, [h[0] + 40, h[1] + 20]); await t.sleep(700); ok((await M()).cork < 0.1, 'and out again');
  }
}
