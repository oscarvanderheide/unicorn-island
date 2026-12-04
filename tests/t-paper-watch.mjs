// The continuity sweep: every story point of the book, played with nobody touching it, while the watchdog (paper/watch.js)
// looks at every frame; then she walks (really walks, as a tap sends her) to a few of the island's named places, so the
// unicorn, her sister and whoever stands about are watched on the way too. What it found comes out as CONTINUITY lines
// at the end (cdp.mjs), each with a picture of the frame before and after in tmp-shots/watch/.
//   SERVE=8766 PORT=9334 node cdp.mjs tests/t-paper-watch.mjs
//   ONLY=witch,feast       only the story points whose name has one of these in it (any case)
//   FROM=10 TO=20          only story points 10 to 20 (counting from 0), to run the book in parts side by side
//   SECS=30                how long each point plays by itself (default 30)
//   WALK=0                 no walk afterwards
export default async function (t) {
  const port = process.env.SERVE || 8765,
    secs = +(process.env.SECS || 30),
    only = (process.env.ONLY || '').toLowerCase().split(',').filter(Boolean),
    from = +(process.env.FROM || 0),
    to = +(process.env.TO ?? 999);
  const open = async () => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/paper/?test`);
    for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  };
  await open();
  const all = await t.ev('__p.storyPoints()');
  const points = all
    .map((n, i) => [n, i])
    .filter(([n, i]) => i >= from && i <= to && (!only.length || only.some(o => n.toLowerCase().includes(o))));
  console.log(`${points.length} story points, ${secs} s each`);
  let first = true;
  for (const [name, i] of points) {
    if (!first) await open();
    first = false;
    const ok = await t.ev(`__p.storyPoint(${JSON.stringify(name)})`);
    const t0 = Date.now();
    // (a point may build a new world: wait for the page to answer again)
    await t.sleep(1500);
    for (let k = 0; k < 20 && !(await t.ev('!!window.__p')); k++) await t.sleep(500);
    await t.sleep(Math.max(0, secs * 1000 - (Date.now() - t0)));
    let walked = 0;
    if (process.env.WALK !== '0' && ok) {
      // wait for a film to end (up to a minute), then walk to three named places of the island she is on, near ones first
      for (let k = 0; k < 60 && (await t.ev(`document.body.classList.contains('cinema')`)); k++) await t.sleep(1000);
      const info = await t.ev('__p.info()'),
        places = Object.values((await t.ev('__p.places()')) || {}).filter(p => Array.isArray(p) && p.length >= 2);
      const [hx, hz] = info.girl;
      places.sort((a, b) => Math.hypot(a[0] - hx, a[1] - hz) - Math.hypot(b[0] - hx, b[1] - hz));
      for (const p of places.slice(1, 4)) {
        if (await t.ev('!!__p.info().playing')) break;
        const way = await t.ev(`__p.walkTo(${p[0]}, ${p[1]})`);
        if (!Array.isArray(way) || !way.length) continue;
        for (let k = 0; k < 24; k++) {
          await t.sleep(500);
          const q = await t.ev('__p.info()');
          if (Math.hypot(q.girl[0] - p[0], q.girl[1] - p[1]) < 0.5 || q.playing) break;
        }
        walked++;
      }
    }
    const w = await t.ev(`__p.watch()`),
      c = await t.ev(`__p.watch('cost')`);
    console.log(
      `${ok ? 'ok  ' : 'FAIL'} ${String(i).padStart(2)} ${name}: ${w.counted} to look at${walked ? `, walked to ${walked} places` : ''}${c ? ` (watching cost ${(c.all / c.frames).toFixed(2)} ms a frame, ${c.worst.toFixed(0)} ms at worst, ${c.frames} frames)` : ''}`
    );
  }
}
