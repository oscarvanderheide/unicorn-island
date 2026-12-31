// The cave's wall where drawings walk (game/cavewall.html), drawn on with a real pointer: tmp-shots/cavewall-<n>.png
//   ROOD=0 SPEED=1 node cdp.mjs tests/t-cavewall.mjs
const T = Math.PI * 2, line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/${process.env.PAGE || 'game/cavewall.html'}?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__w')); i++) await t.sleep(200);
  const mouse = (type, [x, y]) => t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  const draw = async pts => { await mouse('mousePressed', pts[0]); for (const p of pts.slice(1)) await mouse('mouseMoved', p); await mouse('mouseReleased', pts[pts.length - 1]); };
  const who = () => t.ev(`JSON.stringify(__w.wall.here.map(c => [c.kind, c.state, Math.round(c.x), Math.round(c.y), c.lines.length, c.legs?.length]))`);
  const lump = i => draw([[338 + i * 64, 288]]);
  await draw(line(40, u => [100 + u * 190, 120 + Math.sin(u * 15) * 15]));
  await t.shot('tmp-shots/cavewall-1.png');
  await t.sleep(1500); await t.shot('tmp-shots/cavewall-2.png');
  await lump(1); await draw(line(50, u => [400 + Math.cos(u * 14) * (34 - u * 16), 90 + Math.sin(u * 14) * (30 - u * 14)]));
  await lump(2); await draw(line(8, u => [470 + u * 110, u * 8 % 2 ? 215 : 180]));
  await lump(3); await draw(line(20, u => [620 + Math.sin(u * 5) * 12, 60 + u * 130])); await draw([[330, 200]]);
  await t.sleep(2600); await t.shot('tmp-shots/cavewall-3.png'); console.log(await who());
  // a cat in seven lines
  await lump(0);
  const ring = (x, y, a, b) => line(26, u => [x + Math.cos(u * T) * a, y + Math.sin(u * T) * b]);
  await draw(ring(230, 175, 38, 20)); await draw(ring(278, 150, 17, 15)); await draw([[266, 140], [268, 124], [276, 136]]); await draw([[282, 136], [290, 123], [292, 142]]);
  await draw([[205, 190], [203, 215]]); await draw([[252, 190], [254, 215]]); await draw(line(14, u => [194 - u * 26, 168 - Math.sin(u * 3) * 34]));
  await t.sleep(300); await t.shot('tmp-shots/cavewall-4.png'); await t.sleep(2400); await t.shot('tmp-shots/cavewall-5.png'); console.log(await who());
  // all over the wall
  await draw(line(260, u => [375 + Math.sin(u * 61) * 310, 148 + Math.sin(u * 47 + 1) * 104]));
  await t.sleep(2600); await t.shot('tmp-shots/cavewall-6.png'); console.log(await who());
  // a frame's cost with a full wall
  console.log('ms a picture', await t.ev(`new Promise(r => { let n = 0, a = performance.now(); const f = () => ++n < 60 ? requestAnimationFrame(f) : r(((performance.now() - a) / 60).toFixed(1)); f(); })`));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
