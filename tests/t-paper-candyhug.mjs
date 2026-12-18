// The bear family's group hug inside the opened gate (Oscar 2026-12-18: "let them hug me. or like a group hug")
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.ev(`__p.speed(${process.env.SPEED || 2})`);
  await t.sleep(3000);
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  const waitFor = async (js, secs) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  const B = [135.049 - 6, 53.53 + 30];
  await t.ev(`__p.placeAt(${B[0] - 0.8}, ${B[1] - 3.6})`); await t.sleep(2500);
  await t.shot('tmp-shots/hug-0.png');
  await t.ev(`__p.tap('honingbeer')`);
  const st = () => t.ev(`__p.toy('koek')`);
  ok(await waitFor(`__p.toy('koek').hugging`, 10), 'a tap on the bear: she goes over and they hug her');
  for (let i = 0; i < 8; i++) { await t.sleep(450); await t.shot(`tmp-shots/hug-${i + 1}.png`); }
  const s2 = await st();
  ok(s2.hugs === 1, 'one hug');
  ok(await waitFor(`!__p.toy('koek').hugging && !__p.info().playing`, 8), 'and it ends, she is free again');
  console.log(fails ? `${fails} failed` : 'all good');
}
