// Stills of the jetty's jokes at Oscar's phone size
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await t.ev(`__p.watch('excuse', 2)`);
  const stand = (x, z) => t.ev(`__p.placeAt(${x + 63.65}, ${z + 33.53})`);
  const until = async e => { for (let i = 0; i < 80; i++) { if (await t.ev(e)) return; await t.sleep(150); } console.log('never', e); };
  const mode = (n, m) => until(`__p.toy('${n}').mode === ${JSON.stringify(m)}`);
  await stand(-7.0, -11.8); await t.sleep(3000);
  await t.ev(`__p.tap('zeemeermin1')`); await mode('zeemeermin1', null); await t.ev(`__p.tap('zeemeermin1')`);
  await t.ev(`__p.tap('zeemeermin2')`); await mode('zeemeermin2', null); await t.ev(`__p.tap('zeemeermin2')`);
  await t.ev(`__p.tap('zeemeermin3')`); await mode('zeemeermin3', 'hold'); await mode('zeemeermin2', 'hat1');
  await t.shot('tmp-shots/still-maids.png');
  for (const m of ['row1', 'kick1', 'out4']) {
    if (m === 'row1') { await t.ev(`__p.tap('krabber')`); await mode('krabber', null); }
    await t.ev(`__p.tap('krabber')`); await mode('krabber', m); await t.shot(`tmp-shots/still-${m}.png`); await mode('krabber', null);
  }
  await stand(-14.4, -12.1); await t.sleep(2500);
  await t.ev(`__p.tap('hengel')`); await mode('hengel', 'wait'); await t.sleep(400); await t.shot('tmp-shots/still-rod.png');
}
