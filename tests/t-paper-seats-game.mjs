// Animals stacked on each other in the game (seats.js): drags each rider onto the one before, as a finger does, and
// shoots each step at Oscar's phone size. SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-seats-game.mjs
// STACK=hert,eekhoorn,egel (bottom first; forest animals by default)
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const base = 'http://127.0.0.1:' + (process.env.SERVE || 8765) + '/paper/?set=bos&test';
  await t.go(base);
  await t.ev('localStorage.clear()');
  await t.go(base + '&v=' + Date.now());
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const stack = (process.env.STACK || 'hert,eekhoorn,egel').split(',');
  const fig = n => `__p.dbg.figures.find(f=>f.name==='${n}')`;
  const at = (n, k) => t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*${k},f.z))(${fig(n)})`);
  const host0 = stack[0];
  await t.ev(`{const f=${fig(host0)}; __p.placeAt(f.x+${+process.env.DX || 1.3},f.z+${+process.env.DZ || -0.8})}`);
  await t.sleep(2500);
  for (let i = 1; i < stack.length; i++) {
    const rider = stack[i];
    // the rider comes to her first (put down beside her, out of the way), then is dragged onto the top of the tower
    await t.ev(`__p.watch('excuse', 1.5)`);
    await t.ev(
      `{const f=${fig(rider)}, g=__p.dbg.figures.find(q=>q.name==='girl'); f.x=g.x+0.9; f.z=g.z+0.5; f.g.position.set(f.x, f.g.position.y, f.z)}`
    );
    await t.sleep(600);
    const from = await at(rider, 0.45);
    const top = stack[i - 1];
    const to = await at(top, 0.75);
    await touch('touchStart', from);
    await t.sleep(400);
    for (let k = 1; k <= 8; k++) {
      await touch('touchMove', [from[0] + ((to[0] - from[0]) * k) / 8, from[1] + ((to[1] - from[1]) * k) / 8]);
      await t.sleep(60);
    }
    await t.sleep(700);
    if (process.env.PROBE) {
      await t.ev(`window.__probe=[];(function loop(){const f=${fig(rider)},h=${fig(top)};__probe.push([+f.g.position.y.toFixed(3),f.frame,h.frame,f.face,h.face]);if(__probe.length<40)requestAnimationFrame(loop)})()`);
      await t.sleep(150);
    }
    await touch('touchEnd');
    if (process.env.PROBE) {
      await t.sleep(800);
      console.log(rider, JSON.stringify(await t.ev('__probe')));
    }
    await t.sleep(1200);
    const att = (await t.ev("__p.toy('playTable')")).attached;
    console.log(rider, '->', JSON.stringify(att.find(([n]) => n === rider)?.[1] || null));
    await t.shot('tmp-shots/seats-game-' + i + '.png');
  }
  await t.sleep(2500);
  await t.shot('tmp-shots/seats-game-later.png');
}
