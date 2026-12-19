// Candy island's animals lifted where they live, by a finger at 750 x 313, not set beside her first: a flamingo off the
// raspberry jelly onto her head, an alpaca onto her head among the floss clouds, the rabbit onto a walking alpaca; then a
// sugar bird on her head and one put down on the ground, and the game loaded again to see each comes back where it was
// (not at its roof's height). Shots: tmp-shots/stacklive-<step>.png
import fs from 'node:fs';
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  await t.go(base);
  await t.ev('localStorage.clear()');
  await t.go(base + '&v=' + Date.now());
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3500);
  fs.mkdirSync('tmp-shots', { recursive: true });
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  const P = await t.ev(`__p.places('regenboog')`);
  const fig = n => `__p.dbg.figures.find(f=>f.name==='${n}')`;
  const at = (n, k) => t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*${k},f.z))(${fig(n)})`);
  const head = () => t.ev(`(()=>{const g=${fig('girl')};return __p.point(g.x,g.g.position.y+g.H*0.95,g.z)})()`);
  const seat = async n => ((await t.ev("__p.toy('playTable')")).attached.find(([f]) => f === n) || [])[1] || null;
  const drag = async (rider, to) => {
    await t.ev(`__p.watch('excuse', 3)`);
    const from = await at(rider, 0.45);
    await touch('touchStart', from);
    await t.sleep(400);
    for (let k = 1; k <= 8; k++) {
      const goal = await to();
      await touch('touchMove', [from[0] + ((goal[0] - from[0]) * k) / 8, from[1] + ((goal[1] - from[1]) * k) / 8]);
      await t.sleep(60);
    }
    await t.sleep(500);
    await touch('touchEnd');
    await t.sleep(1500);
  };
  const near = async (n, dx, dz) => {
    const f = await t.ev(`(f=>[f.x,f.z])(${fig(n)})`);
    await t.ev(`__p.placeAt(${f[0] + dx}, ${f[1] + dz})`);
    await t.sleep(2500);
  };
  // the flamingo on the jelly
  await near('flamingo', 1.4, 0.9);
  await drag('flamingo', head);
  ok((await seat('flamingo')) === 'head', 'a flamingo lifted off the jelly onto her head');
  await t.sleep(2000);
  const fy = await t.ev(`(f=>[f.g.position.y, ${fig('girl')}.g.position.y + ${fig('girl')}.H])(${fig('flamingo')})`);
  ok(Math.abs(fy[0] - fy[1]) < 0.6, 'and it stays up there ' + JSON.stringify(fy.map(v => +v.toFixed(2))));
  await t.shot('tmp-shots/stacklive-flamingo.png');
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.offHead('flamingo')`);
  // an alpaca onto her head, then the rabbit onto the other alpaca where it walks
  await near('alpaca', 1.3, 0.8);
  await drag('alpaca', head);
  ok((await seat('alpaca')) === 'head', 'an alpaca onto her head');
  await t.shot('tmp-shots/stacklive-alpaca.png');
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.offHead('alpaca')`);
  await t.sleep(800);
  await t.ev(`__p.watch('excuse', 4)`);
  await t.ev(`{const r=${fig('konijn')}, a=${fig('alpaca2')}; r.x=a.x-1.3; r.z=a.z+0.6; r.g.position.set(r.x, r.g.position.y, r.z)}`);
  await near('alpaca2', -0.4, 1.5);
  await drag('konijn', () => at('alpaca2', 0.7));
  ok(String(await seat('konijn')).includes('alpaca2'), 'the rabbit onto an alpaca: ' + (await seat('konijn')));
  await t.shot('tmp-shots/stacklive-rabbit.png');
  // a roof's sugar bird taken down and put on the ground beside her, and a bay bird dragged onto her head (which saves);
  // then the game loaded again
  await t.ev(`__p.placeAt(${P.drums[0] + 2}, ${P.drums[1] - 1})`);
  await t.sleep(2500);
  await t.ev(`__p.watch('excuse', 6)`);
  await t.ev(`__p.onHead('suikervogel1')`);
  await t.sleep(400);
  await t.ev(`__p.offHead('suikervogel1')`);
  await t.sleep(400);
  await t.ev(`__p.onHead('baaivogel1')`);
  await t.sleep(1500);
  ok((await seat('baaivogel1')) === 'head', 'a bay bird on her head');
  const down = await t.ev(`(f=>[f.x,f.z])(${fig('suikervogel1')})`);
  await t.go(base + '&v=' + Date.now());
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(4000);
  const b = await t.ev(`(f=>[f.x,f.g.position.y,f.z,(__p.ground(f.x,f.z)||{h:0}).h,f.floatY])(${fig('suikervogel1')})`);
  console.log('  put down at', JSON.stringify(down), 'after loading', JSON.stringify(b));
  ok((await seat('baaivogel1')) === 'head', 'loaded again: the bay bird is still on her head');
  ok(Math.hypot(b[0] - down[0], b[2] - down[1]) < 0.2 && b[1] - b[3] < 0.3, 'loaded again: the sugar bird lies where she put it, on the ground, not at its roof height');
  await t.shot('tmp-shots/stacklive-reload.png');
  console.log(fails ? `${fails} failed` : 'all good');
}
