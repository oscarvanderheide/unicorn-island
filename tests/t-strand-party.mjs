// The party at the beach bar: a tap on the guitarist and the girl flosses on the plank floor, her sister comes running, the two of the
// bar dance and the unicorn hops; a second tap is faster; a tap on the sand and she walks off and it is over. Then the towel: she sits
// and listens. Pictures in tmp-shots/party-*.png
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), pic = n => t.shot('tmp-shots/party-' + n + '.png');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  const p = await t.ev(`__p.places('strand').club`), club = () => t.ev(`__p.toy('club')`), info = () => t.ev('__p.info()');
  const until = async (js, s) => { for (let i = 0; i < s * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  // (with an ice in her hands: she finishes it before she dances)
  await t.ev(`__p.placeAt(${p[0] - 1.6}, ${p[1] + 5.7})`); await t.sleep(1500); await t.ev(`__p.tap('ijsverkoper')`);
  ok(await until(`(s => s.held === true && !s.mode)(__p.toy('ijsverkoper'))`, 12), 'she holds an ice');
  await t.ev(`__p.placeAt(${p[0]}, ${p[1] + 0.6})`); await t.sleep(2000);
  await t.ev(`__p.tap('gitarist')`);
  ok(await until(`!!__p.toy('club').party`, 8), 'a tap on the guitarist: the party begins');
  await t.sleep(300); await pic('start');
  ok((await info()).pose !== 'floss', 'she feels the beat first');
  await until(`__p.info().pose === 'floss'`, 10);
  ok((await info()).pose === 'floss' && (await t.ev(`__p.toy('ijsverkoper').held`)) === false, 'she flosses, her hands free');
  ok(await until(`__p.toy('club').party?.sister === 'floss'`, 10), 'her sister comes and flosses too');
  await t.sleep(1500);
  for (let i = 0; i < 4; i++) { await pic('dance' + i); await t.sleep(170); }
  await t.ev(`__p.tap('salsa')`); await t.sleep(500);
  ok((await club()).acts[0] !== null && (await club()).party, 'a dancer still has a joke of her own, and the party goes on'); await pic('joke');
  await t.ev(`__p.tap('gitarist')`); await t.sleep(400);
  ok((await club()).party?.pace === 1, 'the guitarist again: faster');
  const c = await t.ev(`(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + r.width * 0.62, r.top + r.height * 0.8]; })()`);
  await t.click(...c); await t.sleep(700);
  ok(!(await club()).party, 'a tap on the sand: it is over'); ok((await info()).pose !== 'floss', 'and she walks off'); await pic('leave');
  await t.sleep(5000); await pic('after');
  await t.ev(`__p.tap('luisterdoek')`);
  ok(await until(`__p.toy('gitarist').sitting`, 10), 'the towel: she sits and listens'); await t.sleep(2500); await pic('listen');
  console.log(JSON.stringify(await club()), 'errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
