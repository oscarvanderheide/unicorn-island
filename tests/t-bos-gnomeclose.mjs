// The tidy gnomes from close by (tidygnomes.js): does each hold his rake, in every pose and picture by picture?
// PART=sheet: all poses as drawings; PART=play: in the game, in slow motion, a strip for each gnome with a rake.
// PICS=1500 PART=play node cdp.mjs tests/t-bos-gnomeclose.mjs   ->  tmp-shots/gnomeclose-*.png
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/`,
    part = process.env.PART || 'play',
    errors = () => console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
  if (part === 'sheet') {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
    await t.go(base + 'people3.html');
    await t.sleep(800);
    await t.ev(`(async () => {
      const { cutout } = await import('./cut.js'), { body, hat, HEAD } = await import('./gnometower.js'), { TIDY, POSES } = await import('./tidygnomes.js');
      document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#a9b95a;font-size:0;width:1500px';
      for (const o of TIDY.filter(o => o.rake)) for (const n in POSES) {
        const h = POSES[n], a = cutout(h.w, h.h, body(o, false, h).draw, null, 2), b = hat(o.hat, false), c = document.createElement('canvas');
        c.width = h.w * 2; c.height = h.h * 2;
        const g = c.getContext('2d'); g.drawImage(a, 0, 0); g.drawImage(cutout(b.w, b.h, b.draw, null, 2), h.w - b.w, (h.h - HEAD - b.h) * 2);
        c.style.cssText = 'width:360px;margin:4px;outline:1px dotted #0004'; document.body.append(c);
      }
      window.__done = true; })()`);
    await t.sleep(1200);
    await t.shot('tmp-shots/gnomeclose-sheet.png');
    return errors();
  }
  const T = "__p.toy('opruimkabouters')",
    until = async (what, s) => {
      for (let i = 0; i < s * 20; i++) {
        if (await t.ev(what)) return true;
        await t.sleep(50);
      }
      console.log('FAIL never:', what);
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 4, mobile: true });
  await t.go(base + '?set=bos');
  await until(`!!window.__p && !!${T}`, 20);
  await t.sleep(1000);
  const [x, z] = (await t.ev(T)).heap,
    strips = [[], []];
  const take = async (n, label) => {
    const q = await t.ev(`(() => { const s = ${T}, p = s.at[${n}]; return { pose: s.pose[${n}], does: s.does[${n}], at: __p.screenOf(p[0] + s.off[0], p[1] + 0.3, p[2] + s.off[1]) }; })()`),
      [cx, cy] = q.at,
      r = await t.send('Page.captureScreenshot', { format: 'png', clip: { x: cx - 48, y: cy - 38, width: 96, height: 76, scale: 1 } });
    strips[n].push([r.result.data, `${label} ${q.does} ${q.pose}`]);
  };
  await t.ev(`__p.placeAt(${x + 2.6}, ${z + 0.3})`);
  await t.sleep(1800);
  for (const n of [0, 1]) await take(n, 'rest');
  await t.ev(`__p.walkTo(${x - 2.7}, ${z + 0.5})`);
  await until(`${T}.mode === 'panic'`, 8);
  await t.sleep(300);
  for (const n of [0, 1, 0, 1]) await take(n, 'panic');
  await until(`${T}.mode === 'rake'`, 6);
  await t.ev('__p.speed(0.12)');
  const seen = [new Set(), new Set()],
    end = Date.now() + 25000;
  while (Date.now() < end && seen.some(s => s.size < 5)) {
    const s = await t.ev(T);
    for (const n of [0, 1])
      if (!seen[n].has(s.pose[n])) {
        seen[n].add(s.pose[n]);
        await take(n, 'rake');
      }
  }
  console.log('poses seen while raking', seen.map(s => [...s].join(' ')).join(' | '));
  await t.ev('__p.speed(3)');
  // the third time they jump in themselves, rake in hand
  for (const n of [2, 3]) {
    await until(`${T}.mode === 'proud'`, 20);
    await t.ev(`__p.walkTo(${x + (n % 2 ? -2.7 : 2.7)}, ${z + 0.5})`);
    await until(`${T}.runs === ${n}`, 8);
  }
  await until(`${T}.mode === 'jump'`, 25);
  await t.ev('__p.speed(0.4)');
  await t.sleep(500);
  for (const n of [0, 1]) await take(n, 'jump');
  await until(`${T}.mode === 'lie'`, 12);
  for (const n of [0, 1]) await take(n, 'lie');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 960, deviceScaleFactor: 1, mobile: false });
  for (const n of [0, 1]) {
    await t.ev(`document.body.innerHTML = '<div id=q style="position:fixed;inset:0;background:#fff;z-index:9;font:14px sans-serif"></div>'`);
    for (const [d, l] of strips[n])
      await t.ev(`document.getElementById('q').insertAdjacentHTML('beforeend', '<div style="display:inline-block;width:370px;margin:2px"><img style="width:370px;display:block" src="data:image/png;base64,${d}">${l}</div>')`);
    await t.sleep(400);
    await t.shot(`tmp-shots/gnomeclose-${n}.png`);
  }
  errors();
}
