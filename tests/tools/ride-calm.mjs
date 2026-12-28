// How calm the camera of the roller coaster is, in numbers: every frame of the ride at normal speed, where the camera is and where it looks.
//   SPEED=1 node cdp.mjs tests/tools/ride-calm.mjs        per part: how fast it turns (degrees a second, most and usual), how suddenly that changes, and the cuts
// The world going by because the boat flies is not counted in the turning, only the camera's own. Above some 200 degrees a second a child sees a swipe.
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: the boat on its rails')`);
  await t.sleep(2500);
  await ready();
  await t.ev(`window.__cam = []; (function go() { const o = __p.toy('achtbaan'); if (o.ph) __cam.push([performance.now() / 1000, o.ph, o.s, o.q, o.cut, o.t, ...o.eye]); requestAnimationFrame(go); })()`);
  await t.click(...(await js(`__p.screenOf(${155.05 - 47.2}, 1.3, ${53.53 + 13.6})`)));
  let o;
  for (let i = 0; i < 400 && !((o = await js(`__p.toy('achtbaan')`)).ph === 'sea' && o.t > 9); i++) await t.sleep(300);
  const F = await js('window.__cam'),
    { parts, top } = o,
    names = Object.entries(parts).sort((a, b) => a[1] - b[1]),
    part = f => (f[1] === 'rails' ? names.filter(n => n[1] <= f[2]).pop()?.[0] : f[1] === 'fly' ? (f[3] < top - 0.9 ? 'fly up' : f[3] < top + 0.6 ? 'fly star' : 'fly down') : f[1]),
    out = new Map();
  let last = 0;
  console.log('frames', F.length, 'a second', (F.length / (F[F.length - 1][0] - F[0][0])).toFixed(0));
  // (over steps of about a fifteenth of a second: single frames only show how the browser stutters)
  for (let a = 0, b = 1; b < F.length; b++) {
    const dt = F[b][0] - F[a][0];
    if (F[b][4]) console.log('  cut in', part(F[b]), 'at', (F[b][0] - F[0][0]).toFixed(1));
    if (F[b][4]) a = b;
    if (dt < 0.066 || F[b][4]) continue;
    const p = F[a].slice(9),
      r = F[b].slice(9),
      turn = ((2 * Math.acos(Math.min(1, Math.abs(p.reduce((n, x, i) => n + x * r[i], 0))))) * 180) / Math.PI / dt,
      n = part(F[b]) + '';
    if (!out.has(n)) out.set(n, { t: F[b][0] - F[0][0], turns: [], jerk: 0 });
    const e = out.get(n);
    e.turns.push(turn);
    e.jerk = Math.max(e.jerk, Math.abs(turn - last) / dt);
    last = turn;
    a = b;
  }
  for (const [n, e] of out) {
    const l = [...e.turns].sort((a, b) => a - b);
    console.log('CALM', n.padEnd(9), 'from', e.t.toFixed(1).padStart(5), 's   turns most', l[l.length - 1].toFixed(0).padStart(4), ' usual', l[l.length >> 1].toFixed(0).padStart(4), '  changes', e.jerk.toFixed(0).padStart(5));
  }
}
