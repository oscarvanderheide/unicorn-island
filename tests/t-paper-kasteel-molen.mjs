// The dragon and the mill (game/drakenmolen.js, docs/islands/kasteel-plan.md 1): with a real finger.
//   ONLY=look    pictures of the valley and the machine in its states
//   ONLY=rules   the ball stays in a wheel that turns, that is held under the water, that is dry but free; held and dry it comes
//   ONLY=tap     the same rules with nothing but short taps, the gate that rattles, the dragon who sneezes unasked
//   ONLY=film    she takes it to the dragon: flame, lantern, gate
//   SERVE=8830 PORT=9430 ONLY=rules node cdp.mjs tests/t-paper-kasteel-molen.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async () => { await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint('The castle island')`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(700); };
  const pl = async n => (await t.ev(`__p.places('kasteel')`))[n], M = () => t.ev(`__p.toy('drakenmolen')`), pt = p => t.ev(`__p.point(${p.join()})`), shot = n => t.shot(`tmp-shots/kk-${n}.png`);
  const put = async (n, dx = 0, dz = 0) => { const p = await pl(n); await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + dx}, ${p[1] + dz}); __p.watch('cut')`); await t.sleep(1400); };
  const drag = async (a, b, steps = 8, hold = 0) => { const m = (type, p) => t.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 }); await m('mousePressed', a); for (let i = 1; i <= steps; i++) { await m('mouseMoved', [a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps]); await t.sleep(40); } if (hold) await t.sleep(hold); await m('mouseReleased', b); await t.sleep(150); };
  const near = async (k, dx, dy) => { const p = (await M()).spots[k], a = await pt(p), b = await pt([p[0] + dx, p[1] + dy, p[2]]); return [a, b]; };
  await open();
  if (!only || only === 'look') {
    for (const n of ['start', 'mill', 'arch']) { await put(n); await t.sleep(600); await shot('dal-' + n); }
    await put('dragon'); await t.ev(`__p.tap('draakje')`); await t.sleep(700); await shot('dal-nies'); await t.sleep(1700); await shot('dal-droom1'); await t.sleep(1100); await shot('dal-droom2'); await t.sleep(1700); await shot('dal-droom3');
    await put('mill'); await t.ev(`__p.dbg.set && 0, 1`);
  }
  if (!only || only === 'tap') {
    const tapAt = async p => { const [x, y] = await pt(p); await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }); await t.sleep(60); await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
    const tapOn = async k => tapAt((await M()).spots[k]);
    ok(await until(`__p.toy('drakenmolen').droom`, 60), 'unasked, the dragon dreams of his ball'); await shot('tap-droom');
    await put('mill'); await tapOn('brake'); await t.sleep(1500); let m = await M(); ok(m.brake > .86, 'a tap on the brake: it stands');
    for (let i = 0; i < 8 && !(m = await M()).shown; i++) { await tapOn('brake'); await t.sleep(900); await tapOn('brake'); await t.sleep(1300); }
    await shot('tap-nat'); await tapOn('ball'); await t.sleep(300); await shot('tap-nat2'); await t.sleep(900); m = await M(); ok(m.place === 'wheel', 'a tap on the ball under the water: it stays in');
    await tapOn('gate'); await t.sleep(2400); m = await M(); ok(m.flow < .12, 'a tap on the gate of the gutter: dry');
    await tapOn('brake'); await t.sleep(1500); await tapOn('ball'); await t.sleep(300); m = await M(); ok(m.place === 'wheel' && Math.abs(m.w) > .2, `a tap on it in a free wheel: the wheel rolls with it (${m.w})`);
    await t.sleep(2500); await tapOn('brake'); await t.sleep(1500);
    for (let i = 0; i < 8 && !(m = await M()).shown; i++) { await tapOn('brake'); await t.sleep(900); await tapOn('wheel'); await t.sleep(1200); await tapOn('brake'); await t.sleep(1200); }
    await shot('tap-droog'); await tapOn('ball'); await t.sleep(1500); m = await M(); ok(m.place !== 'wheel', `held and dry, one tap: it is out (${m.place})`); await shot('tap-uit');
    await t.ev(`__p.tap('draakje')`); ok(await until(`__p.toy('drakenmolen').film !== null`, 14), 'the ball in her arms, a tap on the dragon: she gives it to him');
  }
  if (!only || only === 'rules') {
    await put('mill');
    ok((await M()).w < -0.6, `the wheel turns under the water (${(await M()).w})`);
    // held, still under the water
    await drag(...(await near('brake', -1.1, 0))); await t.sleep(900); let m = await M(); ok(m.brake > 0.86 && m.w === 0, `the brake dragged over: it stands (${m.brake}, ${m.w})`); await shot('molen-geremd');
    const seek = async () => { for (let i = 0; i < 6 && !(m = await M()).shown; i++) { await drag(...(await near('brake', 1.2, 0))); await t.sleep(700); await drag(...(await near('brake', -1.2, 0))); await t.sleep(900); } };
    await seek(); ok(m.shown, 'let go and held again until the ball is where a hand can reach');
    await drag(...(await near('ball', 0.9, 0.5)), 10, 300); await shot('molen-water'); m = await M(); ok(m.place === 'wheel', 'pulled under the water: it stays in');
    // dry but free
    await drag(...(await near('brake', 1.2, 0))); await drag(...(await near('gate', 0, -0.9))); await t.sleep(1500); m = await M(); ok(m.gate < 0.1 && m.flow < 0.12, `the gate down: the gutter is dry (${m.gate}, ${m.flow})`);
    await until(`Math.abs(__p.toy('drakenmolen').w) < .1`, 14); m = await M();
    for (let i = 0; i < 5 && !m.shown; i++) { const c = (await M()).spots.wheel; await drag(await pt([c[0] + 0.6, c[1] - 0.5, c[2]]), await pt([c[0] + 0.4, c[1] + 0.8, c[2]])); await t.sleep(900); m = await M(); }
    const a0 = m.a; await drag(...(await near('ball', 0.5, -0.8)), 10); await t.sleep(200); m = await M(); ok(m.place === 'wheel' && Math.abs(m.a - a0) > 0.1, `pulled out of a free dry wheel: the wheel goes with it (${a0} to ${m.a})`); await shot('molen-droog');
    // held and dry
    await until(`Math.abs(__p.toy('drakenmolen').w) < .1`, 14); m = await M();
    for (let i = 0; i < 6 && !m.shown; i++) { const c = m.spots.wheel; await drag(await pt([c[0] + 0.6, c[1] - 0.5, c[2]]), await pt([c[0] + 0.4, c[1] + 0.8, c[2]])); await t.sleep(900); m = await M(); }
    await drag(...(await near('brake', -1.2, 0))); await t.sleep(500); m = await M(); const c = m.spots.wheel, b = m.spots.ball, l = Math.hypot(b[0] - c[0], b[1] - c[1]);
    await drag(await pt(b), await pt([b[0] + (b[0] - c[0]) / l * 0.9, b[1] + (b[1] - c[1]) / l * 0.9, b[2]]), 10); await t.sleep(300); await shot('molen-los'); ok(await until(`__p.toy('drakenmolen').place === 'arms'`, 5), 'held and dry: out it comes, into her arms'); await t.sleep(500); await shot('molen-armen');
    if (only) return;
  }
  if (!only || only === 'film') {
    if (process.env.FAR) { await t.ev(`__p.toyDo('drakenmolen', 'set', { ball: 'arms' })`); await t.sleep(300); const d = await pl('dragon'); await t.ev(`__p.walkTo(${d[0]}, ${d[1]})`); }
    else if (only) { await put('dragon'); await t.ev(`__p.tap('draakje')`); await t.sleep(3000); await put('mill'); await t.ev(`__p.dbg.figures.find(f => f.name === 'draakje') && (f => { f.x = ${(await pl('mill'))[0] - 1.2}; f.z = ${(await pl('mill'))[1] + 0.5}; })(__p.dbg.figures.find(f => f.name === 'draakje'))`); await t.sleep(500); await t.ev(`__p.toyDo('drakenmolen', 'set', { ball: 'arms' })`); }
    ok(await until(`__p.toy('drakenmolen').film !== null`, 12), 'by the dragon: the film'); let i = 0; while ((await M()).film !== null && i < 40) { await shot('film-' + String(i++).padStart(2, '0')); await t.sleep(900); }
    ok((await t.ev(`__p.toy('orde').level`)) === 1, 'the gate is open'); await t.sleep(700); await shot('film-na');
  }
}
