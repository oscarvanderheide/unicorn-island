// The candy island's jokes with no unicorn, with a rider on the back, and the bay's cloud that calls the alpacas.
// ONLY=nouni,rider,cloud   SERVE=8875 PORT=9475 node cdp.mjs tests/t-snoep-rest.mjs
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const U = `http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`;
  const ready = async () => { for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250); await t.sleep(1200); };
  await t.go(U); await ready();
  const P = await t.ev(`__p.places('regenboog')`), O = [P.alpacas[0] - 12.4, P.alpacas[1] - 3.8];
  const at = async (x, z, s = 2500) => { await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const tap = n => t.ev(`__p.tap('${n}')`), toy = async n => JSON.stringify(await t.ev(`__p.toy('${n}')`));
  const F = n => `__p.dbg.figures.find(f => f.name === '${n}')`;
  if (!ONLY.length || ONLY.includes('nouni')) {
    await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(3500);
    // (the same morning, the island risen: a save that says so)
    const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']);
      s.gear = { ...s.gear, island: true }; s.isle = 'regenboog'; s.where = [${O[0] + 12.4}, ${O[1] + 5}];
      return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test&load=${s}`); await ready(); await t.sleep(2500);
    console.log('no unicorn:', await t.ev(`JSON.stringify({ uni: ${F('unicorn')}?.g.visible, away: ${F('unicorn')}?.away, stage: __p.info().stage })`));
    for (const x of [2300, 1800, 2600]) { await tap('alpaca2'); await t.sleep(x); } console.log(await toy('alpaca2')); await t.shot('tmp-shots/nu-1.png');
    await at(-6.6, -0.6); await tap('spekschaap2'); await t.sleep(4600); console.log(await toy('spekschaap2')); await t.shot('tmp-shots/nu-2.png');
    await at(-16.9, 4.1); await tap('kind'); await t.sleep(4200); console.log(await toy('kinderen')); await t.shot('tmp-shots/nu-3.png');
    await at(-10, 34.6); await tap('baaislak'); await t.sleep(11500); console.log(await toy('baaislak')); await t.shot('tmp-shots/nu-4.png');
  } else { await t.ev(`__p.story('Candy island: the town, the doors open')`); await t.sleep(3500); }
  if (ONLY.includes('rider')) {
    const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
    const pt = (n, k) => t.ev(`((f) => __p.point(f.x, f.g.position.y + f.H * ${k}, f.z))(${F(n)})`);
    const ride = async (rider, host) => {
      await t.ev(`{ __p.watch('excuse', 5); const f = ${F(rider)}, g = ${F('girl')}; f.x = g.x + 1.1; f.z = g.z + 0.6; f.y = g.y; }`); await t.sleep(500);
      const a = await pt(rider, 0.45); await touch('touchStart', a); await t.sleep(400);
      for (let k = 1; k <= 8; k++) { const b = await pt(host, 0.7); await touch('touchMove', [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]); await t.sleep(60); }
      await t.sleep(500); await touch('touchEnd'); await t.sleep(1500);
      console.log(rider, 'on', host, JSON.stringify((await t.ev("__p.toy('playTable')")).attached));
    };
    await at(12.0, 4.9); await ride('lollyslak', 'alpaca2');
    for (const x of [2300, 1800, 2600]) { await tap('alpaca2'); await t.sleep(x); } console.log(await toy('alpaca2')); await t.shot('tmp-shots/ride-1.png'); await t.sleep(2300); await t.shot('tmp-shots/ride-2.png');
    const [x, z] = await t.ev(`((f) => [f.x, f.z])(${F('spekschaap1')})`); await at(x - O[0] + 1.2, z - O[1] + 0.9); await ride('konijn', 'spekschaap1');
    await tap('spekschaap1'); await t.sleep(900); await t.shot('tmp-shots/ride-3.png');
  }
  if (ONLY.includes('cloud')) {
    await at(-2, 18); const k = await t.ev(`__p.tap('wolk0')`); await t.sleep(200);
    console.log('cloud 0', k, await toy('alpaca2')); await t.ev(`__p.tap('wolk1')`); await t.sleep(200); console.log('cloud 1', await toy('alpaca'));
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/404/.test(l)).slice(0, 3)));
}
