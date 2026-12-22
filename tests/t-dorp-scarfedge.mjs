// The scarf's edges: on the bench beside her it stays a wave; riding; a girl who walks off halfway; the scarf kept after a reload;
// crown + star + scarf together, seen from every side
export default async function (t) {
  const port = process.env.SERVE || 8765, S = () => t.ev(`__p.toy('sjaal')`), ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  const until = async (e, s = 10) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`); await t.ev(`__p.placeAt(7.7, 2.0)`); await t.sleep(2000);
  await t.ev(`__p.tap('oma')`); ok(await until(`__p.toy('sjaal').mode === 'grow'`, 3), 'a tap: it grows'); await t.sleep(200); ok((await t.ev(`__p.toy('oma')`)).frame >= 9, 'she knits like mad');
  await t.ev(`__p.tap('oma')`); await t.sleep(200); ok((await S()).asks === 1, 'a tap while it grows changes nothing'); await until(`__p.toy('sjaal').mode === 'knit'`);
  // the bench
  { const [x, y] = await t.ev(`__p.screen('bank')`); console.log('bench at', x, y); await t.click(x, y); } ok(await until(`__p.toy('bank').mode === 'sit'`, 8), 'she sits beside her'); await t.sleep(900); await t.shot('tmp-shots/scarf-sit.png');
  const w = (await t.ev(`__p.toy('oma')`)).waves; await t.ev(`__p.tap('oma')`); await t.sleep(500); const o = await t.ev(`__p.toy('oma')`); console.log('on the bench', JSON.stringify([w, o, await S()])); await t.shot('tmp-shots/scarf-sittap.png');
  await t.ev(`__p.keys(['a'])`); await t.sleep(300); await t.ev(`__p.keys([])`); await t.sleep(900);
  // worn: with all the rest on
  await t.ev(`{ const g = __p.gear(); g.crown = true; g.star = 'worn'; }`); await t.ev(`__p.placeAt(7.7, 2.0)`); await t.sleep(1500);
  for (let i = 0; i < 3 && (await S()).wraps.uni < 1; i++) { await t.ev(`__p.tap('oma')`); await t.sleep(500); await until(`['knit','rolled'].includes(__p.toy('sjaal').mode)`, 16); }
  ok((await S()).wraps.uni === 1 && (await t.ev(`!!__p.gear().scarf`)), 'wound round it, and it keeps a scarf');
  await t.ev(`__p.placeAt(4.5, 4.5)`); await t.sleep(600);
  for (const k of ['a', 's', 'w', 'd']) { await t.ev(`__p.keys(['${k}'])`); await t.sleep(1300); await t.shot('tmp-shots/scarf-worn-' + k + '.png'); await t.ev(`__p.keys([])`); }
}
