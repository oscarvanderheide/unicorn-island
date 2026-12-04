// The watchdog's own test: does it see what it should? On the meadow each mistake is made on purpose and must be written
// down, and standing still nothing may be.     SERVE=8766 PORT=9334 node cdp.mjs tests/t-paper-watchself.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test&set=wei`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  const w = await t.ev(`__p.places('wei')`),
    [x, z] = w.start;
  await t.ev(`__p.placeAt(${x}, ${z})`);
  await t.sleep(3000);
  await t.ev(`__p.watch('take')`);
  const kinds = async () => (await t.ev(`__p.watch()`)).events.filter(e => e.counted).map(e => e.kind + ':' + e.who);
  // standing still: nothing
  await t.sleep(3000);
  ok(!(await kinds()).length, 'standing still, nothing is written down: ' + (await kinds()).join(', '));
  // 1. she is put down three steps on, without being excused: a jump
  await t.ev(`(g => { g.x += 3; })(__p.dbg.figures.find(f => f.name === 'girl'))`);
  await t.sleep(1500);
  ok((await kinds()).includes('jump:girl'), 'she is put down 3 further in one frame: a jump');
  // 2. a camera cut in plain view
  await t.ev(`__p.watch('excuse', 0.1)`);
  await t.sleep(400);
  await t.ev(`(g => { g.x -= 3; })(__p.dbg.figures.find(f => f.name === 'girl'))`);
  await t.ev(`__p.watch('cut')`);
  await t.sleep(800);
  ok((await kinds()).includes('cut:camera'), 'the camera cuts back after her in plain view: a cut');
  // 3. the unicorn put into her: two drawings at the same depth
  await t.ev(`__p.watch('excuse', 0.3)`);
  await t.ev(`(D => { const g = D.figures.find(f => f.name === 'girl'), u = D.figures.find(f => f.name === 'unicorn'); u.x = g.x + 0.15; u.z = g.z; u.busy = true; })(__p.dbg)`);
  await t.sleep(1500);
  ok((await kinds()).includes('cards:girl + unicorn'), 'the unicorn standing in her: two drawings cut into each other');
  // 4. someone of the meadow (not a thing) is put inside a solid, the nearest one to her that is not a figure's (she herself
  // is pushed out of one by the game at once: nobody may be stuck; her sister is in bed at home)
  await t.ev(`__p.watch('excuse', 0.5)`);
  const solid = await t.ev(`(() => { const D = __p.dbg, g = D.figures.find(f => f.name === 'girl'); let b = null; for (const o of D.set.solids) if (!o.fig && !o.of && o.r > 0.4 && (!b || Math.hypot(o.x - g.x, o.z - g.z) < Math.hypot(b.x - g.x, b.z - g.z))) b = o; return b && [b.x, b.z, b.r]; })()`);
  const who = await t.ev(`(D => { const f = D.set.figs.find(f => !f.thing && f.H > 0.6 && f.g.visible && !['girl', 'unicorn', 'zus'].includes(f.name)); return f && f.name; })(__p.dbg)`);
  if (solid && who) {
    await t.ev(`__p.placeAt(${solid[0] - 1.5}, ${solid[1] + 1.5})`);
    await t.sleep(2500);
    const put = `(D => { const f = D.set.figs.find(f => f.name === '${who}'); f.x = ${solid[0]}; f.z = ${solid[1] + 0.1}; f.y = D.heightAt(f.x, f.z) ?? 0; f.lift = 0; })(__p.dbg)`;
    await t.ev(`__p.watch('excuse', 0.3)`);
    for (let i = 0; i < 30; i++) {
      await t.ev(put);
      await t.sleep(50);
    }
    ok((await kinds()).includes('solid:' + who), `${who} put inside a solid (r ${solid[2].toFixed(2)}): written down`);
  } else ok(false, 'no solid or nobody on the meadow to try');
  // 5. she stands right behind a big tree, as the camera sees it: hidden
  const tree = await t.ev(`(D => { const q = D.set; let b = null; for (const t of q.trees) if ((t.top || 0) > 1.6 && (!b || t.top > b.top)) b = t; return b && [b.x + q.ox, b.z + q.oz, b.top]; })(__p.dbg)`);
  if (tree) {
    let hid = false;
    for (const dz of [-0.7, -0.9, -1.2]) {
      await t.ev(`__p.placeAt(${tree[0]}, ${tree[1] + dz})`);
      await t.sleep(3200);
      if ((await kinds()).includes('hidden:girl')) {
        hid = true;
        break;
      }
    }
    ok(hid, `she stands behind a tree ${tree[2].toFixed(1)} tall: hidden`);
    await t.shot('tmp-shots/watchself-hidden.png');
  } else ok(false, 'no tall tree on the meadow');
  console.log('written down: ' + (await kinds()).join(', '));
}
