// The meadow's east as a filmstrip: she walks from the farm through the gorge and the waterfall to the mountain's foot
// (WAY=out) and back (WAY=back). One sheet per way, tmp-shots/ef-<way>-<width>.jpg, a picture every GAP seconds with her x
// under it. Every single frame is measured: the camera over the ground and out of the rock, she inside the picture, how
// fast the camera turns and moves. SIZE=1150x820 (or 750x313).
//   SIZE=750x313 WAY=out,back FROM=26 TO=57 PICS=1500 SPEED=1 node cdp.mjs tests/t-wei-eastfilm.mjs
import { writeFileSync } from 'node:fs';
export default async function (t) {
  const port = process.env.SERVE,
    [w, h] = (process.env.SIZE || '1150x820').split('x').map(Number),
    GAP = +(process.env.GAP || 0.55),
    COLS = +(process.env.COLS || 5),
    ways = (process.env.WAY || 'out,back').split(','),
    A = +(process.env.FROM || 26),
    B = +(process.env.TO || 57);
  await t.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=wei&test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2500);
  const W = (x, z) => `${x + 44.15}, ${z + 1.53}`,
    mid = x => (x < 47 ? 0.2 : -0.9);
  await t.ev(`window.__film = (() => {
    const src = document.querySelector('canvas'), tw = 300, th = Math.round(tw * ${h} / ${w}), COLS = ${COLS};
    let on = false, log = [], sheet, g, n, t0, next;
    const step = () => {
      requestAnimationFrame(step);
      if (!on) return;
      const now = __p.clock(), i = __p.info(), c = __p.cam(), s = __p.screenOf('girl');
      log.push([now - t0, i.girl[0] - 44.15, i.girl[1] - 1.53, i.lift, ...c.pos, ...c.look, ...(s || [NaN, NaN]), i.shot]);
      if (now >= next && n < COLS * 12) {
        next = now + ${GAP};
        const x = (n % COLS) * tw, y = Math.floor(n / COLS) * th;
        g.drawImage(src, x, y, tw - 3, th - 3);
        g.fillStyle = '#000'; g.fillRect(x, y, 112, 15); g.fillStyle = '#fff'; g.font = '12px sans-serif';
        g.fillText((i.girl[0] - 44.15).toFixed(1) + ' ' + i.shot, x + 3, y + 12);
        n++;
      }
    };
    requestAnimationFrame(step);
    return {
      start() { sheet = document.createElement('canvas'); sheet.width = tw * COLS; sheet.height = th * 12; g = sheet.getContext('2d'); log = []; n = 0; t0 = next = __p.clock(); on = true; },
      stop() { on = false; const rows = Math.ceil(n / COLS), o = document.createElement('canvas'); o.width = tw * COLS; o.height = th * rows; o.getContext('2d').drawImage(sheet, 0, 0); return JSON.stringify({ log, pic: o.toDataURL('image/jpeg', 0.85) }); }
    };
  })(), 1`);
  for (const way of ways) {
    const [a, b] = way === 'out' ? [A, B] : [B, A];
    await t.ev(`__p.placeAt(${W(a, mid(a))})`);
    await t.sleep(3500);
    await t.ev(`__film.start()`);
    await t.ev(`__p.walkTo(${W(b, mid(b))})`);
    for (let i = 0; i < 100; i++) {
      await t.sleep(400);
      if (await t.ev(`Math.abs(__p.info().girl[0] - 44.15 - ${b}) < 0.3`)) break;
    }
    await t.sleep(1500);
    const { log, pic } = JSON.parse(await t.ev(`__film.stop()`));
    writeFileSync(`tmp-shots/ef-${way}-${w}.jpg`, Buffer.from(pic.split(',')[1], 'base64'));
    let turn = [0], move = [0], out = [];
    for (let i = 1; i < log.length; i++) {
      const p = log[i - 1],
        q = log[i],
        dt = Math.max(1e-3, q[0] - p[0]),
        ya = r => Math.atan2(r[4] - r[7], r[6] - r[9]);
      const d = Math.abs(((ya(q) - ya(p) + 9.4248) % 6.2832) - 3.1416) / dt,
        m = Math.hypot(q[4] - p[4], q[5] - p[5], q[6] - p[6]) / dt;
      if (dt > 0.004 && d > turn[0]) turn = [d, q[1]];
      if (dt > 0.004 && m > move[0]) move = [m, q[1]];
      if (!(q[10] > w * 0.08 && q[10] < w * 0.92 && q[11] > h * 0.08 && q[11] < h * 0.97)) out.push(q[1].toFixed(1));
    }
    const low = log.reduce((m, q) => (q[5] < m[5] ? q : m));
    console.log(
      `${way} ${w}: ${log.length} frames, ends at x ${log.at(-1)[1].toFixed(1)}; lowest camera ${low[5].toFixed(2)} (her x ${low[1].toFixed(1)}); fastest turn ${turn[0].toFixed(2)} rad/s at ${turn[1]?.toFixed(1)}, fastest move ${move[0].toFixed(1)} steps/s at ${move[1]?.toFixed(1)}; out of the picture ${out.length} frames ${[...new Set(out)].slice(0, 12)}; highest hop ${Math.max(...log.map(q => q[3])).toFixed(2)}`
    );
  }
}
