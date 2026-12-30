// Stutter while she walks: a fresh load, then she walks a square with the arrow keys (twice), and every frame's time is
// kept. Prints how many frames took longer than 20 and 34 ms (one and two missed screen refreshes at 60 Hz).
//   SERVE=8872 PORT=9472 node cdp.mjs tests/t-paper-perfwalk.mjs     (SET=wei, Q='&px=2', W/H/DPR as t-paper-perf.mjs)
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const W = +process.env.W || 1470,
    H = +process.env.H || 900,
    D = +process.env.DPR || 2,
    Q = process.env.Q || '';
  await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=${process.env.SET || 'dorp'}&fps&hz=0${Q}`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(1500);
  await t.ev(
    `window.__ft = []; (function f(n){ (window.__ftp && __ft.push(n - __ftp)); window.__ftp = n; requestAnimationFrame(f); })(performance.now())`
  );
  for (let i = 0; i < 2; i++)
    for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown']) await t.key(k, 2500);
  const ft = await t.ev('__ft');
  const sum = ft.reduce((a, b) => a + b, 0);
  const s = [...ft].sort((a, b) => a - b);
  console.log(
    `${process.env.SET || 'dorp'}${Q}: ${ft.length} frames in ${(sum / 1000).toFixed(1)} s (${((ft.length * 1000) / sum).toFixed(0)} fps); over 20 ms: ${ft.filter(x => x > 20).length}, over 34 ms: ${ft.filter(x => x > 34).length}; p99 ${s[Math.floor(s.length * 0.99)].toFixed(1)}, worst ${s[s.length - 1].toFixed(0)} ms`
  );
}
