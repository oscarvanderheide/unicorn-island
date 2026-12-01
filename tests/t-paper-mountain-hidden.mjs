// How much of her the meadow's mountain hides from the camera while she climbs it, up and down (Oscar, 2026-11-30: "the
// character dissapears behind stairs and mountain parts like A LOT"). Every few frames: rays from the camera to nine points up
// her card, against the set (not the figures); a line per moment she is more than a quarter hidden, and per shot the worst.
//   SERVE=8809 PORT=9409 node cdp.mjs tests/t-paper-mountain-hidden.mjs    (SHOTS=1: a picture at each worst moment)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/mountain-hidden';
  fs.mkdirSync(dir, { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint('The meadow: the egg to the nest on the hill')`);
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  await t.ev(`(async () => {
    const { THREE } = await import('/paper/kit.js');
    const d = __p.dbg, ray = new THREE.Raycaster(), girl = d.figures.find(f => f.name === 'girl') || d.figures[0];
    const uni = d.figures.find(f => f.name === 'unicorn');
    window.__hid = (f = girl) => {
      const c = d.camera.position, root = d.set.root, H = f.H || 1, y0 = f.y + (f.lift || 0);
      let n = 0;
      for (let i = 0; i < 9; i++) {
        const p = new THREE.Vector3(f.x, y0 + 0.05 + (H - 0.1) * i / 8, f.z), dir = p.clone().sub(c), L = dir.length();
        ray.set(c, dir.normalize()); ray.far = L - 0.15;
        const hit = ray.intersectObject(root, true).find(h => h.object.visible && h.object.material && !(h.object.material.transparent && h.object.material.opacity < 0.3));
        if (hit) n++;
      }
      return n / 9;
    };
    window.__hidU = () => (uni.g.visible ? __hid(uni) : 0);
  })()`);
  const w = await t.ev(`__p.places('wei')`),
    ox = w.climb[0] - 29.7,
    oz = w.climb[1] + 4.9;
  const up = [[29.7, -7.6], [27.0, -7.9], [24.0, -7.2], [22.75, -7.4], [22.05, -8.1], [22.4, -8.8], [23.3, -9.0], [25.2, -9.2], [24.8, -10.2], [23.6, -10.1]];
  const legs = [...up, ...up.slice(0, -1).reverse(), [29.7, -4.9]];
  await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`);
  await t.sleep(2000);
  const worst = {};
  let frames = 0,
    hidden = 0;
  for (const [x, z] of legs) {
    await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
    for (let i = 0; i < 120; i++) {
      await t.sleep(70);
      const r = await t.ev(`({ h: __hid(), u: __hidU(), s: __p.shots().on, g: __p.info().girl })`);
      frames++;
      const gx = +(r.g[0] - ox).toFixed(2),
        gz = +(r.g[1] - oz).toFixed(2);
      if (process.env.ALL) console.log(`${r.s.padEnd(8)} her ${(r.h * 100).toFixed(0).padStart(3)}%  uni ${(r.u * 100).toFixed(0).padStart(3)}%  ${gx} ${gz} y ${r.g[2].toFixed(2)}`);
      if (r.u > 0.4) console.log(`  unicorn hidden ${(r.u * 100).toFixed(0)}%  shot ${r.s}`);
      if (r.h > 0.25) {
        hidden++;
        console.log(`hidden ${(r.h * 100).toFixed(0)}%  shot ${r.s}  at ${gx} ${gz} y ${r.g[2].toFixed(2)}`);
      }
      if (!worst[r.s] || r.h > worst[r.s].h) {
        worst[r.s] = { h: r.h, at: [gx, gz] };
        if (process.env.SHOTS && r.h > 0.25) {
          const p = await t.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(`${dir}/${r.s}.png`, Buffer.from(p.result.data, 'base64'));
        }
      }
      if (Math.hypot(r.g[0] - x - ox, r.g[1] - z - oz) < 0.25) break;
    }
  }
  console.log(`\n${hidden} of ${frames} moments more than a quarter hidden`);
  for (const [s, v] of Object.entries(worst)) console.log(`worst in ${s}: ${(v.h * 100).toFixed(0)}% at ${v.at}`);
}
