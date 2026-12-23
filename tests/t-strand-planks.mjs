// The beach's boardwalk (paths.js loosewood): a picture every few steps along it, day and evening, and close to her feet.
// AT="x,z x,z": only there. TAG: the pictures' name (tmp-shots/planks-<TAG>-<n>.png)
export default async function (t) {
  const port = process.env.SERVE || 8765, tag = process.env.TAG || 'a';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=strand&test`);
  for (let i = 0; i < 60 && (await t.ev('!!window.__p && !!__p.toy("schep")')) !== true; i++) await t.sleep(500);
  await t.sleep(1500);
  const s0 = await t.ev(`__p.toy('schep')`), W = ([x, z]) => [x + s0.spade[0] + 2, z + s0.spade[1] - 3.75];
  const at = (process.env.AT || '-11.6,-1.2 -7.4,-0.2 -5.0,0 -8.6,-3.6 -1.6,-0.9 0.4,2.2 1.2,-3.0 0,-4.0 4.8,-1.0 9.6,-0.4 13.0,0.1').split(' ').map(s => s.split(',').map(Number));
  for (const [i, p] of at.entries()) { const [x, z] = W(p); await t.ev(`__p.placeAt(${x}, ${z})`); await t.sleep(2600); await t.shot(`tmp-shots/planks-${tag}-${String(i).padStart(2, '0')}.png`); }
  await t.click(691, 43); await t.sleep(5000); await t.shot(`tmp-shots/planks-${tag}-eve.png`);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
