// The places of the beach's people at Oscar's phone size. AT=name,name (places), WAIT=seconds
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand${process.env.Q || ''}`);
  for (const n of (process.env.AT || 'fishing,lifeguard,sunbather,turtle,icecream,pier').split(',')) {
    const p = await t.ev(`__p.places('strand')[${JSON.stringify(n)}]`);
    await t.ev(`__p.placeAt(${p[0]}, ${p[1]})`); await t.sleep(3500); await t.shot(`tmp-shots/strand-${n}.png`);
  }
}
