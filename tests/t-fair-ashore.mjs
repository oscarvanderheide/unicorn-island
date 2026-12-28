// The shore before the jungle (game/fair-ashore.js), by taps: down into the sea, the wave, the small fish, alone; the holes; along the water and round the
// corner into the glade. And that nobody gets past the wood or the rocks from there.
//   node cdp.mjs tests/t-fair-ashore.mjs      UP=1 on a phone held upright      FROM=walk without the film; ONLY=film
export default async function (t) {
  const up = !!process.env.UP,
    js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    shot = n => t.shot(`tmp-shots/ashore${up ? '-up' : ''}-${n}.png`),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    until = async (f, secs = 12) => {
      for (let i = 0; i < secs * 8; i++) {
        if (await f()) return true;
        await t.sleep(125);
      }
      return false;
    },
    ready = async () => {
      await until(() => t.ev('!!window.__p'), 30);
      await t.sleep(1500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    },
    [OX, OZ] = [155.05, 53.53],
    v = () => js(`__p.toy('aangespoeld')`),
    her = async () => (await js('__p.info()')).girl.map((q, i) => +(q - [OX, OZ, 0][i]).toFixed(1)),
    tap = async (x, z, y = -0.2) => {
      const s = await js(`__p.screenOf(${OX + x}, ${y}, ${OZ + z})`);
      await t.click(s[0], s[1]);
    },
    free = () => until(async () => !(await js('__p.info()')).playing, 40);
  await t.send('Emulation.setDeviceMetricsOverride', { ...(up ? { width: 390, height: 844 } : { width: 750, height: 313 }), deviceScaleFactor: 1.5, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: washed ashore')`);
  await t.sleep(1500);
  await ready();
  if (process.env.FROM !== 'walk') {
    if ((await v()).film < 0) await t.ev(`__p.toyDo('aangespoeld', 'film')`);
    for (const s of [0.6, 1.9, 3.4, 5.8, 7.2, 8.8, 10.9, 13.0, 13.8, 14.6, 15.1, 15.5, 16.4, 18.4, 19.9, 22, 27, 31]) {
      await until(async () => (await v()).film >= s || (await v()).film < 0, 20);
      await shot('film-' + s);
    }
    ok(await free(), 'the film is over');
    if (process.env.ONLY === 'film') return;
  }
  await t.sleep(1500);
  await shot('start');
  console.log('she is at', JSON.stringify(await her()));
  const at0 = await her();
  // the first hole: she stands on it, and it comes out of the next ones
  for (const [i, x, z] of [[0, -8.6, 46.6]]) {
    for (let n = 0; n < 6; n++) {
      const [px, pz] = await her();
      if (Math.hypot(px - x, pz - z) < 0.4) break;
      await tap(Math.max(x, px - 4), Math.abs(px - x) > 4 ? 46.4 : z);
      await t.sleep(1500);
    }
    ok(await until(async () => (await v()).standing === i, 6), 'she stands on a hole ' + JSON.stringify(await her()));
    await until(async () => Math.max(...(await v()).high) > 0.8, 6);
    await shot('hole');
    ok(await until(async () => (await v()).fish, 14), 'the small fish comes along');
    await shot('hole-fish');
  }
  for (const [x, z] of [[-14, 46.0], [-19, 46.4], [-24, 45.8], [-26.8, 43.2], [-26.3, 40.0], [-24.6, 36.8]])
    for (let n = 0; n < 5; n++) {
      const [px, pz] = await her();
      if (Math.hypot(px - x, pz - z) < 0.8) break;
      const d = Math.hypot(x - px, z - pz),
        k = Math.min(1, 4 / d);
      await tap(px + (x - px) * k, pz + (z - pz) * k);
      await t.sleep(1300);
      if (n === 0) await shot(`way${x}`);
      if (n === 4) console.log('     stuck on the way to', x, z, await her());
    }
  await t.sleep(800);
  await shot('glade');
  ok((await her())[1] < 38, 'she is in the glade ' + JSON.stringify(await her()));
  const can = async (x, z) => t.ev(`__p.canReach(${OX + x}, ${OZ + z})`);
  ok(await can(...at0), 'and can walk back to where she came ashore');
  ok(!(await can(-3, 24)) && !(await can(-30, 24)), 'the street and the garden are shut');
  ok(!(await can(12, 36)) && !(await can(9, 45)), 'and so are the east wood and what is behind the rocks');
}
