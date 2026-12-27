// The treasure's spot between the palms from the ordinary shot before she digs, and the turtle's place (the digging itself: t-paper-dig).
//   node cdp.mjs tests/t-strand-ring.mjs     AT=dx,dz;dx,dz: where she stands, from the spot
export default async function (t) {
  const until = async (e, s = 20) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(e) === true) return true; await t.sleep(100); } throw new Error('waited for ' + e); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`); await until('!!window.__p');
  await t.ev('__p.storyPoint("The beach: the star seen, Captain Ko waves")'); await t.sleep(2500); await until('!!window.__p && !!__p.toy("schep")'); await t.sleep(1000);
  const s0 = await t.ev(`__p.toy('schep')`), c = s0.cross;
  let n = 0;
  for (const at of (process.env.AT || '1.9,0.3;-1.6,1.2').split(';')) {
    const [dx, dz] = at.split(',').map(Number); await t.ev(`__p.placeAt(${c[0] + dx}, ${c[1] + dz})`); await t.sleep(2500); await t.shot(`tmp-shots/ring-${n++}.png`);
  }
  const k = await t.ev(`__p.places('strand')`); await t.ev(`__p.placeAt(${k.turtle[0]}, ${k.turtle[1] - 1.4})`); await t.sleep(2500); await t.shot('tmp-shots/ring-turtle.png');
  console.log('turtle', JSON.stringify((await t.ev(`__p.toy('schildpad')`)).at), 'errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
