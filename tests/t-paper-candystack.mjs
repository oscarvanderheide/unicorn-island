// Candy island's animals stacked by a finger at 750 x 313, as the girls do it (Oscar, 2026-12-19: "cant stack new animals
// on each other or my head"): each in ANIMALS is set beside her and dragged onto her head, then the next one onto that
// one, a tower; then each again onto another animal on the ground. Prints what sits where; close-ups go to
// tmp-shots/candystack-<step>.png. ANIMALS=konijn,spekschaap1 to choose; WHERE=<world x>,<world z> where she stands
const O = [135.049, 53.53];
import fs from 'node:fs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  await t.ev('localStorage.clear()');
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test&v=${Date.now()}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3500);
  fs.mkdirSync('tmp-shots', { recursive: true });
  const names = (process.env.ANIMALS || 'konijn,spekschaap1,spekschaap2,lollyslak,flamingo').split(',');
  const [wx, wz] = (process.env.WHERE || `${O[0] - 7.4},${O[1] - 3.2}`).split(',').map(Number);
  console.log('pets', JSON.stringify(await t.ev('__p.petNames()')));
  await t.ev(`__p.placeAt(${wx}, ${wz})`);
  await t.sleep(2500);
  const fig = n => `__p.dbg.figures.find(f=>f.name==='${n}')`;
  const at = (n, k) => t.ev(`((f)=>__p.point(f.x,f.g.position.y+f.H*${k},f.z))(${fig(n)})`);
  const where = async () => JSON.stringify((await t.ev("__p.toy('playTable')")).attached.filter(([, a]) => a === 'head' || a.startsWith('hat')));
  const shot = async step => {
    const c = await t.ev(`(()=>{const g=${fig('girl')};return __p.point(g.x,g.g.position.y+g.H*0.9,g.z)})()`);
    const r = await t.send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: Math.max(0, c[0] - 130), y: Math.max(0, c[1] - 190), width: 260, height: 260, scale: 2 }
    });
    fs.writeFileSync(`tmp-shots/candystack-${step}.png`, Buffer.from(r.result.data, 'base64'));
  };
  const drag = async (rider, to) => {
    await t.ev(`__p.watch('excuse', 4)`);
    await t.ev(`{const f=${fig(rider)}, g=${fig('girl')}; f.x=g.x+1.1; f.z=g.z+0.6; f.y=g.y; f.g.position.set(f.x, f.g.position.y, f.z)}`);
    await t.sleep(700);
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
  let below = null;
  for (const n of names) {
    const host = below;
    await drag(n, () => (host ? at(host, 0.8) : t.ev(`(()=>{const g=${fig('girl')};return __p.point(g.x,g.g.position.y+g.H*0.95,g.z)})()`)));
    console.log(n, 'onto', host || 'her head:', await where());
    await shot(n);
    below = n;
  }
  // a sugar bird put down on the ground flies back up to a roof on a tap, and an animal dragged onto one on the ground
  // sits on its back
  if (names.includes('suikervogel1')) {
    await t.ev(`__p.watch('excuse', 6)`);
    await t.ev(`__p.offHead('suikervogel1')`);
    await t.sleep(1200);
    await t.ev(`__p.tap('suikervogel1')`);
    await t.sleep(3000);
    const b = await t.ev(`(f=>[f.x,f.y,f.z,f.perched])(${fig('suikervogel1')})`);
    console.log((b.slice(0, 3).every(Number.isFinite) && b[1] > 0.5 ? 'ok   ' : 'FAIL ') + 'the bird put down flies back up to a roof', JSON.stringify(b));
  }
  if (process.env.GROUND) {
    const [rider, host] = process.env.GROUND.split(',');
    await t.ev(`__p.watch('excuse', 4)`);
    await t.ev(`{const f=${fig(host)}, g=${fig('girl')}; f.x=g.x-1.2; f.z=g.z+0.4; f.g.position.set(f.x, f.g.position.y, f.z)}`);
    await t.sleep(600);
    await drag(rider, () => at(host, 0.8));
    console.log(rider, 'onto', host, 'on the ground:', JSON.stringify((await t.ev("__p.toy('playTable')")).attached));
    await shot('ground-' + rider);
  }
}
