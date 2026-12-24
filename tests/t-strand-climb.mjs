// The way over the big dune, frame by frame (docs/islands/strand-dune-plan.md): from the jetty up the stair, the top, down
// onto the sand, and back (BACK=1). Measures every frame how fast the camera turns, how far from behind her back it is and
// whether it ever stands in front of her; films it as a strip. SHAPE=laptop (1200 x 850) or phone (750 x 313).
// WAY="x,z x,z ..." (the set's measure): another walk. EVERY, N, COLS: the strip. TAG its name.
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    laptop = (process.env.SHAPE || 'laptop') === 'laptop',
    [w, h] = laptop ? [1200, 850] : [750, 313],
    tag = (process.env.TAG || 'climb') + (laptop ? '-laptop' : '-phone') + (process.env.BACK ? '-back' : '');
  const until = async (e, s = 60) => {
    for (let i = 0; i < s * 5; i++) {
      if ((await t.ev(e)) === true) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: !laptop });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  await until('!!window.__p && !!__p.toy("schep")');
  await t.sleep(1500);
  const L = await t.ev(`__p.places('strand')`),
    [ox, oz] = [L.north[0], L.square[1] + 1.3];
  let way = process.env.WAY
    ? process.env.WAY.split(' ').map(p => p.split(',').map(Number))
    : [[-15, -12.25], [-20.7, -12.25], [-20.7, -1.7], [-18.9, -1.7], [-11.9, -1.7], [-7.5, -1.2]];
  if (process.env.BACK) way = way.reverse();
  await t.ev(`__p.placeAt(${way[0][0] + ox}, ${way[0][1] + oz})`);
  await t.sleep(3500);
  // (every frame: where she is, which way the camera looks, how far away)
  await t.ev(`(() => { const R = (window.__cam = []), c = __p.dbg.camera, f = () => { const g = __p.info().girl, dx = c.position.x - g[0], dz = c.position.z - g[1];
    R.push([performance.now(), g[0] - ${ox}, g[1] - ${oz}, g[2], Math.atan2(dx, dz), Math.hypot(dx, dz), c.position.y, __p.info().shot]); window.__camOn !== false && requestAnimationFrame(f); }; f(); })()`);
  const strip = await film(t, { every: +(process.env.EVERY || 0.8), n: +(process.env.N || 20), cols: +(process.env.COLS || (laptop ? 5 : 4)), crop: [0, 0, w, h], scale: laptop ? 0.32 : 0.6 });
  for (const [x, z] of way.slice(1)) {
    await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
    if (!(await until(`(g => Math.hypot(g[0] - ${x + ox}, g[1] - ${z + oz}) < 0.35)(__p.info().girl)`, 30)))
      console.log('FAIL she did not get to', x, z, await t.ev('__p.info().girl'));
  }
  await t.sleep(2500);
  await t.ev('window.__camOn = false');
  await strip.save(`tmp-shots/${tag}.jpg`);
  const R = await t.ev('window.__cam'),
    D = 180 / Math.PI;
  let fast = 0, turned = 0, front = 0, frames = 0;
  const lines = [];
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  // (twelve frames apart: a single frame's step says little)
  for (let i = 12; i < R.length; i++) {
    const a = R[i - 12], b = R[i], dt = (b[0] - a[0]) / 1000, gone = Math.hypot(b[1] - a[1], b[2] - a[2]);
    turned += Math.abs(wrap(b[4] - R[i - 1][4]));
    fast = Math.max(fast, Math.abs(wrap(b[4] - a[4])) / dt);
    if (gone > 0.15) {
      const off = wrap(b[4] - Math.atan2(a[1] - b[1], a[2] - b[2]));
      frames++;
      if (Math.abs(off) > 2) front++;
      if (i % 24 === 0) lines.push(`${b[1].toFixed(1)},${b[2].toFixed(1)} up ${b[3].toFixed(2)} yaw ${(b[4] * D).toFixed(0)} off her back ${(off * D).toFixed(0)} dist ${b[5].toFixed(1)} ${b[7]}`);
    }
  }
  console.log(lines.join('\n'));
  console.log(`TURN in all ${(turned * D).toFixed(0)} deg, fastest ${(fast * D).toFixed(0)} deg/s; in front of her ${front} of ${frames} frames`);
}
