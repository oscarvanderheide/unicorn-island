// The garden's gate in the fair's street: how it looks from the street, and a tap in it or on what is round it, from both sides.
//   ONLY=look|taps node cdp.mjs tests/t-fair-gardengate.mjs     (each a part of its own)
// The walk through the garden to the boat's parcel by one tap: ONLY=far node cdp.mjs tests/t-fair-ride.mjs
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    only = process.env.ONLY || 'look',
    o = [155.05, 53.53],
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    story = async name => {
      await t.ev(`__p.story(${JSON.stringify(name)})`);
      await t.sleep(1500);
      await ready();
    },
    her = async () => {
      const i = await js('__p.info()');
      return [+(i.girl[0] - o[0]).toFixed(1), +(i.girl[1] - o[1]).toFixed(1), i.shot];
    },
    stand = async (x, z) => {
      await t.ev(`__p.placeAt(${o[0] + x}, ${o[1] + z})`);
      await t.sleep(1500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: only === 'look' ? 2 : 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  if (only === 'look') {
    await story('The fair: together again');
    await t.shot('tmp-shots/tuinhek-street.png');
    for (const [n, x, z] of [['near', -6.6, 20], ['alley', -11.6, 17], ['bridge', -15.5, 17]]) {
      await stand(x, z);
      await t.sleep(700);
      await t.shot(`tmp-shots/tuinhek-${n}.png`);
    }
    await story('The fair: through the great doors, all white');
    await stand(-3, 20.6);
    await t.sleep(700);
    await t.shot('tmp-shots/tuinhek-white.png');
  }
  if (only === 'taps') {
    await story('The fair: together again');
    for (const [n, x, y, z, from] of [
      ['the hedge from the bridge', -11, 1.4, 15.8, [-15, 17]],
      ['the gate from the alley', -9.6, 1.2, 17.4, [-12.1, 17]],
      ['a house from the alley', -10.9, 2.6, 20.6, [-12.1, 17]],
      ['the front house from the alley', -10.9, 1.6, 22.4, [-12.1, 17]],
      ['the gate from the street', -9.4, 0.05, 17.2, [-6, 20]],
      ['the house over the gate', -9.4, 3, 17.4, [-6, 20]]
    ]) {
      await stand(...from);
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`),
        on = await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`);
      await t.click(s[0], s[1]);
      await t.sleep(1000);
      let p = await her();
      for (let k = 0; k < 30; k++) {
        await t.sleep(300);
        const q = await her();
        if (String(q) === String(p)) break;
        p = q;
      }
      console.log((from[0] < -10 ? p[0] > -9.2 : p[0] < -11.4) ? 'ok   ' : 'FAIL ', 'one tap on', n, JSON.stringify(s.map?.(Math.round)), 'on', on, '->', JSON.stringify(p));
    }
  }
  for (const l of t.logs) if (/EXC|error|undefined|not a/i.test(l) && !/favicon/.test(l)) console.log('LOG', l.slice(0, 300));
}
