// One apple and one pear all the way over the village's water wheel and into the jar, picture after picture, cut out close round the fruit
// (the game's own camera, only the picture is cut): tmp-shots/ride-<kind>-<nn>.png, and where it was in each.
//   ONLY=peer STEP=0.16 node cdp.mjs tests/t-dorp-wheelride.mjs
const port = process.env.SERVE || 8811,
  STEP = +process.env.STEP || 0.16;
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 3, mobile: true });
  // (the page's own clocks, to be slowed down: a picture takes longer than a frame. performance.now)
  await t.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `{ let k = 1, r0 = 0, g0 = 0; const real = performance.now.bind(performance), raf = requestAnimationFrame.bind(window),
      now = () => g0 + (real() - r0) * k; performance.now = now; window.__slow = q => { g0 = now(); r0 = real(); k = q; };
      window.requestAnimationFrame = f => raf(() => f(now())); }`
  });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 100 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev('__p.placeAt(-8.2, 12.2)');
  await t.sleep(3000);
  const shot = async (name, clip) => {
    const m = await t.send('Page.captureScreenshot', { format: 'png', ...(clip && { clip }) });
    (await import('node:fs')).writeFileSync(`tmp-shots/${name}.png`, Buffer.from((m.result || m).data || (console.log(JSON.stringify(m), JSON.stringify(clip)), ''), 'base64'));
  };
  await shot('ride-whole');
  for (const kind of ['appel', 'peer']) {
    if (process.env.ONLY && process.env.ONLY !== kind) continue;
    if (kind === 'peer') {
      await t.ev(`(__p.call('waterrad', 'tapCrate', 1), 1)`);
      await t.sleep(4500);
      await t.ev("__p.watch('excuse', 1)");
      await t.ev(`(__p.call('waterrad', 'drop', 0, 0.7), 1)`);
    } else await t.ev(`(__p.call('waterrad', 'letGo'), 1)`);
    const name = await t.ev(
      `__p.toy('fruit').at.filter(a => a[3] === 'run').map(a => a[4]).find(n => ${kind === 'peer' ? "n.startsWith('boompeer')" : "n === __p.toy('waterrad').went"})`
    );
    await t.ev('__slow(0), 1');
    let still = 0,
      was = null;
    for (let i = 0; i < 90 && still < 6; i++) {
      const [x, z, l] = (await t.ev(`__p.toy('fruit').at.find(a => a[4] === '${name}').slice(0, 3)`)) || [];
      const [cx, cy] = await t.ev(`__p.point(${x}, ${l + 0.1}, ${z})`);
      await shot(`ride-${kind}-${String(i).padStart(2, '0')}`, {
        x: Math.max(0, cx - 55),
        y: Math.max(0, cy - 40),
        width: 110,
        height: 80,
        scale: 1
      });
      const s = await t.ev("(({docked, shut, waiting, jar}) => [docked, shut, waiting, jar])(__p.toy('waterrad'))");
      console.log(kind, i, x.toFixed(2), z.toFixed(2), l.toFixed(2), JSON.stringify(s));
      still = was && Math.hypot(x - was[0], z - was[1], l - was[2]) < 0.004 && x < -10.6 ? still + 1 : 0;
      was = [x, z, l];
      // (on by STEP seconds of the game, whatever the picture took)
      await t.ev(
        `new Promise(r => { __slow(1); const t0 = performance.now(), i = setInterval(() => { if (performance.now() - t0 >= ${STEP * 1000}) { clearInterval(i); __slow(0); r(1); } }, 4); })`
      );
    }
    await t.ev('__slow(1), 1');
  }
}
