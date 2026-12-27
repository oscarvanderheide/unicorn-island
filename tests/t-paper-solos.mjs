// The musicians' recordings in the real game, with ?dev and without: the island's music plays, a tap on the accordion man
// stops it for his tune, and afterwards it comes back. (The harp is in t-paper-boswake.mjs.)   SPEED=1
export default async function (t) {
  const port = process.env.SERVE || 8765, base = `http://127.0.0.1:${port}/game/`;
  const until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const now = () => t.ev(`JSON.stringify({ set: __p.stats().set, ...__music() })`);
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const q of ['?dev', '']) {
    const name = q || 'the plain address';
    // (the same morning for both, out on the lawn)
    await t.go(base + '?dev&new'); await until('!!window.__p && !!__p.info', 30); await t.sleep(2500);
    await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(3500);
    if (!q) await t.ev(`localStorage.setItem('eh-paper-save-1', localStorage.getItem('eh-paper-save-test')), localStorage.setItem('eh-paper-slot', '1')`);
    await t.go(base + q); await until('!!window.__p && !!__p.placeAt', 30); await t.sleep(3000);
    await t.ev(`__p.placeAt(3.6, -1.6)`); await t.sleep(1500);
    await t.click(375, q ? 240 : 290); await t.sleep(1500); // (a real tap: sound may start. On the cobbles above the dev bar, or beside the title's saves)
    ok(await until(`__music().playing === 'dorp' && __music().vol > 0.2`), `${name}: the village's music plays ` + await now());
    await t.ev(`__p.tap('muzikant')`);
    ok(await until(`__music().solo === 'accordion' && __music().vol === 0`), `${name}: his tune, and the village's music is silent ` + await now());
    await t.sleep(6000);
    ok(await t.ev(`__music().solo === 'accordion' && __p.toy('muzikant').sitting`), `${name}: six seconds on he still plays and she sits`);
    await t.shot(`tmp-shots/solos-${q ? 'dev' : 'plain'}.png`);
    ok(await until(`!__music().solo && __music().vol > 0.2`, 45), `${name}: over, and the village's music is back`);
  }
  if (bad) throw Error(bad + ' failed');
}
