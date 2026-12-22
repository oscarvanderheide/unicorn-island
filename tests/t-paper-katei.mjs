// The fortune-teller's hut while the egg is still to be found: both sisters in it, a tap, the egg in their bubble, the cave
// out of the ball; asked again: the cave. Out of the door her sister is home in bed. Stills: tmp-shots/katei-*
//   SERVE=8852 PORT=9452 node cdp.mjs tests/t-paper-katei.mjs
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const toy = () => t.ev(`__p.toy('waarzegster')`);
  const until = async (fn, n = 60) => {
    for (let i = 0; i < n; i++) {
      if (await fn()) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until(() => t.ev('!!window.__p'));
  ok(await t.ev(`__p.storyPoint('The fortune teller: where is the egg?')`), 'story point');
  await t.sleep(3000);
  await until(() => t.ev('!!window.__p'));
  await t.sleep(2500);
  ok((await toy()).together, 'her sister is in the hut too');
  await t.shot('tmp-shots/katei-0in.png');
  await t.ev(`__p.tap('glazenbol')`);
  ok(await until(async () => (await toy()).film > 2.2), 'the film starts on a tap');
  await t.shot('tmp-shots/katei-1egg.png');
  await until(async () => (await toy()).film > 5.6);
  await t.shot('tmp-shots/katei-2magic.png');
  await until(async () => (await toy()).film > 7.4);
  await t.shot('tmp-shots/katei-3cave.png');
  await until(async () => (await toy()).film > 8.3);
  await t.shot('tmp-shots/katei-4joy.png');
  ok(await until(async () => (await toy()).film < 0), 'and it ends');
  ok((await t.ev('__p.gear().sawCave')) === true && !(await t.ev('__p.info().playing')), 'she knows of the cave and is free');
  await t.sleep(1500);
  await t.ev(`__p.tap('glazenbol')`);
  ok(await until(async () => (await toy()).asked === 2 && (await toy()).mode === 'purr'), 'asked again');
  ok((await toy()).last === 'grot' && (await toy()).film < 0, 'the cave again, without the film');
  await t.shot('tmp-shots/katei-5again.png');
  await t.sleep(3000);
  const mat = await t.ev(`((p) => __p.point(p[0], 0.05, p[1] + 0.7))(__p.places('kat').start)`);
  await t.click(mat[0], mat[1]);
  await t.sleep(5000);
  ok((await t.ev('__p.info().set')) !== 'kat' && !(await toy()).together, 'outside, her sister is home in bed');
  await t.shot('tmp-shots/katei-6out.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|SyntaxError/i.test(l)).slice(0, 3)));
}
