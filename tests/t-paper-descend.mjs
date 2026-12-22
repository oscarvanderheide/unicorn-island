// Down the meadow's mountain with her baby after the hatching (Oscar, 2026-12-05: "the behaviour of the unicorn when we climb
// [down] is buggy jittery"): records where the baby is every frame on the way down and reports jumps and shakes.
//   SERVE=8766 node cdp.mjs tests/t-paper-descend.mjs     (UP=1: the way up instead)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/descend';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const shot = async n => {
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The unicorn is out (she can ride her)")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const w = await t.ev(`__p.places('wei')`);
  const up = !!process.env.UP;
  if (!up) {
    // up to the top first (without recording), then down by a tap on the first wall
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`);
    await t.sleep(2000);
    for (const i of [1, 2, 3, 4]) {
      await t.ev(`__p.tap('klimwand${i}')`);
      await until(`__p.info().girl[2] > ${[3.2, 6.4, 9.4, 12.2][i - 1] - 0.15} && !__p.info().playing`, 25);
      await t.sleep(1200);
    }
    await shot('0-top');
  } else {
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`);
    await t.sleep(2000);
  }
  // every frame: the baby's x, y (with floatY and lift), z, and the girl's
  await t.ev(`(() => { const u = __p.dbg.figures.find(f => f === __p.dbg.figures.find(q => q.name && /eenhoorn|uni/i.test(q.name))); window.__U = u; window.__rec = []; const g = () => { const u = window.__U; if (u) window.__rec.push([performance.now(), u.x, u.y || 0, u.z, u.floatY ?? null, u.lift || 0, u.g.position.x, u.g.position.y, u.g.position.z, __p.info().girl[2], __p.info().playing]); window.__raf = requestAnimationFrame(g); }; g(); return u && u.name; })()`).then(n => console.log('uni figure', n));
  if (!up) await t.ev(`__p.tap('klimwand1')`);
  else await t.ev(`__p.tap('klimwand4')`);
  for (let i = 0; i < 12; i++) {
    await t.sleep(1500);
    await shot('w' + String(i).padStart(2, '0'));
  }
  ok(await until(up ? `__p.info().girl[2] > 5.3 && !__p.info().playing` : `__p.info().girl[2] < 0.2 && !__p.info().playing`, 40), 'there');
  await t.sleep(2500);
  const rec = await t.ev('(cancelAnimationFrame(window.__raf), window.__rec)');
  fs.writeFileSync(`${dir}/rec.json`, JSON.stringify(rec));
  // jumps: the drawing moving more than 0.25 in one frame; shakes: the direction of its y changing often
  let jumps = 0;
  for (let i = 1; i < rec.length; i++) {
    const a = rec[i - 1],
      b = rec[i],
      d = Math.hypot(b[6] - a[6], b[7] - a[7], b[8] - a[8]);
    if (d > 0.25) {
      jumps++;
      if (jumps < 30) console.log('jump', i, d.toFixed(2), JSON.stringify(a.slice(1, 11).map(v => (typeof v === 'number' ? +v.toFixed(2) : v))), '->', JSON.stringify(b.slice(1, 11).map(v => (typeof v === 'number' ? +v.toFixed(2) : v))));
    }
  }
  let flips = 0,
    dirY = 0;
  for (let i = 1; i < rec.length; i++) {
    const dy = rec[i][7] - rec[i - 1][7];
    if (Math.abs(dy) < 0.004) continue;
    const s = Math.sign(dy);
    if (dirY && s !== dirY) flips++;
    dirY = s;
  }
  console.log('frames', rec.length, 'jumps', jumps, 'y direction flips', flips);
}
