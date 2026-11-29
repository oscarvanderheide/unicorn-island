// Santa's house on the snow island (set-kersthuis.js): in through the workshop's door, the toilet, the paper, the cookies.
//   SERVE=8766 node cdp.mjs tests/t-paper-kersthuis.mjs      shots in tmp-shots/k-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (typeof v === 'string' && v.startsWith('ERR')) { console.log('FAIL the page threw: ' + v); return false; } if (v) return true; await t.sleep(50); } return false; };
  const tapSpot = async name => { const [x, y, z] = await t.ev(`__p.dbg.set.spots.${name}`), [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  await t.send('Emulation.setDeviceMetricsOverride', LAND); await t.go(`http://127.0.0.1:${port}/paper/?set=sneeuw`);
  for (let i = 0; i < 30 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(1500);
  // a tap on the workshop: she walks to the door and goes in
  const s = await t.ev(`__p.places('sneeuw')`); await t.ev(`__p.placeAt(${s.santa[0] - 1.5}, ${s.santa[1] + 1.2})`); await t.sleep(1500);
  await t.shot('tmp-shots/k-door-land.png');
  // walking up into the door
  await t.ev(`__p.walkTo(${s.santa[0] - 4.05}, ${s.santa[1] - 1.1})`);
  await t.sleep(2500); await t.ev(`__p.keys(['w'])`);
  ok(await until(`__p.info().set === 'kersthuis'`, 6), 'walking into the green door: inside Santa\'s house'); await t.ev('__p.keys([])');
  await t.sleep(1500); await t.shot('tmp-shots/k-room-land.png');
  await tapSpot('wc');
  ok(await until(`__p.toy('kersthuis').sitting === 'sit'`, 8), 'a tap on the toilet: she walks over and sits on it');
  await t.sleep(600); await t.shot('tmp-shots/k-sit-land.png');
  const [gx, gy] = await t.ev(`__p.screen('girl')`); await t.click(gx, gy);
  ok(await until(`__p.toy('kersthuis').flushes === 1`, 3), 'a tap on her: she hops down and it flushes');
  await t.sleep(500); await t.shot('tmp-shots/k-flush-land.png');
  ok(await until(`!__p.toy('kersthuis').sitting`, 3), 'and she is free again');
  await t.sleep(800); await tapSpot('wcpapier');
  ok(await until(`__p.toy('kersthuis').unroll > 1.2`, 5), 'a tap on the paper: it unrolls to the floor'); await t.sleep(300); await t.shot('tmp-shots/k-paper-land.png');
  await tapSpot('wcpapier'); ok(await until(`__p.toy('kersthuis').unroll < .1`, 5), 'another tap: it rolls back up');
  await tapSpot('koekjes'); ok(await until(`__p.toy('kersthuis').eaten === 1`, 6), 'a tap on the cookies: she eats one');
  const r = await t.ev(`__p.places('kersthuis')`); await t.ev(`__p.walkTo(${r.start[0]}, ${r.start[1]})`); await t.sleep(2200); await t.ev(`__p.keys(['s'])`);
  ok(await until(`__p.info().set === 'sneeuw'`, 5), 'walking down off the front: out in the snow again'); await t.ev('__p.keys([])');
}
