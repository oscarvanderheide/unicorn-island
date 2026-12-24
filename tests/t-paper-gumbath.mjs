// The gumball bath by the candy island's doors, by finger: from the doors onto the lawn and right through the balls.
// PART=machine: the crank, a gumball chewed.   node cdp.mjs tests/t-paper-gumbath.mjs
export default async function (t) {
  const O = [155.05, 53.53];
  let n = 0;
  const ok = (c, s) => console.log(c ? 'ok  ' : 'FAIL', s),
    shot = s => t.shot(`tmp-shots/bath-${++n}-${s}.png`),
    me = async () => {
      const g = (await t.ev('__p.info()')).girl;
      return [g[0] - O[0], g[1] - O[1]];
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(400);
  ok(await t.ev(`__p.storyPoint('Candy island: the town, the doors open')`), 'the town');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(400);
  await t.sleep(2500);
  /** one tap on the ground there; where she ends up */
  const tapTo = async (x, z) => {
    const s = await t.ev(`__p.point(${O[0] + x}, 0.03, ${O[1] + z})`);
    const inside = s && s[0] > 10 && s[0] < 740 && s[1] > 10 && s[1] < 305;
    if (inside) await t.click(s[0], s[1]);
    let was = null;
    for (let i = 0; i < 16; i++) {
      await t.sleep(400);
      const q = await me();
      if (was && Math.hypot(q[0] - was[0], q[1] - was[1]) < 0.05) break;
      was = q;
    }
    const q = await me(),
      d = Math.hypot(q[0] - x, q[1] - z);
    ok(
      inside && d < 1,
      `tap at ${s?.map(Math.round)} for ${x},${z}: she is at ${q.map(v => v.toFixed(1))} (${(await t.ev('__p.info()')).shot})`
    );
  };
  const done = async () => console.log('errors', JSON.stringify(await t.ev('window.__errs || []')));
  if (process.env.PART === 'machine') {
    await t.ev(`__p.placeAt(...__p.places('regenboog').gumball)`);
    await t.sleep(2000);
    await t.ev(`__p.tap('kauwgomautomaat')`);
    await t.sleep(4000);
    const k = await t.ev(`__p.toy('kauwgom')`);
    ok(k.cranks === 1 && k.out === 1, 'the crank: a gumball out ' + JSON.stringify(k));
    await shot('gumball');
    await t.ev(`__p.toyDo('kauwgom', 'tapGum', 0)`);
    for (let i = 0; i < 40 && !(await t.ev(`__p.toy('kauwgom')`)).bubble; i++) await t.sleep(200);
    await t.sleep(900);
    await shot('bubble');
    await t.sleep(3500);
    ok((await t.ev(`__p.toy('kauwgom')`)).pops === 1, 'chewed, and the bubble popped');
    return done();
  }
  // (from the lawn by the doors, past the cupcake that is a hiding place)
  await t.ev(`__p.placeAt(...__p.places('regenboog').lawn)`);
  await t.sleep(2000);
  await tapTo(-2.4, 24);
  await t.sleep(1000);
  await tapTo(2.4, 22.6);
  await t.sleep(1200);
  await tapTo(4.4, 24.2);
  await shot('beside');
  const s = await t.ev(`__p.point(${O[0] + 10}, 0.03, ${O[1] + 24.6})`);
  await t.click(s[0], s[1]);
  for (let i = 0; i < 30 && (await me())[0] < 7; i++) await t.sleep(80);
  await shot('through');
  await t.sleep(2500);
  ok((await me())[0] > 9, 'right through the balls and out on the other side');
  await shot('across');
  await done();
}
