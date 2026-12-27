// Mama's film on the mountain, its last part: the little light lands in the lighthouse and its lamp room begins to glow (no
// beams, nothing turns), and then the beach as they find it afterwards. Pictures tmp-shots/lampglow-*.png   SPEED=1
export default async function (t) {
  const until = async (fn, secs) => {
    for (let i = 0; i < secs * 10; i++) {
      const v = await fn();
      if (v) return v;
      await t.sleep(100);
    }
    return null;
  };
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    point = async name => {
      await until(() => t.ev('!!window.__p'), 20);
      ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name);
      await t.sleep(3000);
      await until(() => t.ev('!!window.__p'), 20);
      await t.sleep(1500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  if (process.env.PART !== 'beach') {
    await point('The mountain: the egg up to the nest on the top');
    // (straight to the stars: the hatching itself is t-paper-mountain.mjs)
    ok(await t.ev(`__p.toyDo('summit', 'start')`), 'mama in the stars');
    await t.sleep(1500);
    await t.ev(`__p.toyDo('summit', 'seek', 21)`);
    let n = 0;
    for (const a of [23.6, 24.6, 25.4, 26.4, 28.2]) {
      ok(await until(async () => (await t.ev(`__p.toy('summit').t`)) >= a, 60), 'film at ' + a);
      await t.shot(`tmp-shots/lampglow-${++n}.png`);
    }
  }
  await point('The beach: the lighthouse blinks');
  await t.sleep(3500);
  await t.shot('tmp-shots/lampglow-beach.png');
  console.log('lamp', JSON.stringify(await t.ev(`__p.toy('vuurtoren')`)));
}
