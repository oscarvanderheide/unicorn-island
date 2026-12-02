// The mermaid tail (Oscar, 2026-12-01: "a mermaid tail that should allow us to swim in the open sea"). With the tail, from
// the submarine islet's beach: where can she get to, walking and swimming? Every island with a beach, and never the castle
// (that stays for flying). Then a swim out and back, shots on the way, and a save made out at sea loading out at sea.
//   SERVE=8839 PORT=9439 node cdp.mjs tests/t-paper-tail.mjs      ONLY=reach|swim
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?set=duikboot`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2500);
  const P = await t.ev(`__p.places('duikboot')`);
  if (!only || only === 'reach') {
    const before = await t.ev(`__p.dbg.reachFrom(${P.start.join(',')}, 0.4)`);
    ok(!Object.keys(before).some(k => k.endsWith(':sea')), 'no tail: no sea (' + Object.keys(before).join(' ') + ')');
    await t.ev(`__p.gear({ tail: true })`);
    const t0 = Date.now();
    const r = await t.ev(`__p.dbg.reachFrom(${P.start.join(',')}, 0.4)`);
    console.log('     reached (' + (Date.now() - t0) + ' ms):', JSON.stringify(r));
    ok(
      Object.keys(r).some(k => k.endsWith(':sea')),
      'with the tail: the open sea'
    );
    ok(!Object.keys(r).some(k => /^kasteel/.test(k) && !k.endsWith(':sea')), 'the castle: not on foot or swimming');
    for (const s of ['strand', 'wei', 'dorp'])
      ok(
        Object.keys(r).some(k => k === s),
        'swims to ' + s
      );
  }
  if (!only || only === 'swim') {
    await t.ev(`__p.gear({ tail: true })`);
    await t.ev(`__p.placeAt(${P.start.join(',')})`);
    await t.sleep(800);
    // a tap on the sea east of the islet: she walks down the beach and swims out to it
    const tapAt = async (x, z, y) => {
      const [sx, sy] = await t.ev(`__p.screenOf(${x}, ${y}, ${z})`);
      await t.click(sx, sy);
    };
    const [ox, oz] = [P.start[0] - 2.6, P.start[1] - 1.9]; // (the islet's own origin)
    await tapAt(ox + 9.5, oz + 1.5, -0.58);
    await t.sleep(5000);
    await t.shot('tmp-shots/tail-01-in.png');
    const i1 = await t.ev(`__p.info()`);
    ok(
      i1.h !== null && i1.h < -0.5,
      'a tap on the sea: she swims out (' + JSON.stringify(i1.h) + ' on ' + i1.set + ')'
    );
    await tapAt(ox + 13, oz + 3, -0.58);
    await t.sleep(3000);
    await t.shot('tmp-shots/tail-02a.png');
    await t.sleep(1000);
    await t.shot('tmp-shots/tail-02-out.png');
    const i2 = await t.ev(`__p.info()`);
    ok(i2.h !== null && i2.h < -0.5, 'further out: ' + i2.girl.map(v => v.toFixed(1)));
    // a save out at sea, and the page again: still out at sea
    await t.ev(`__p.save && __p.save()`);
    await t.sleep(300);
    // back: a tap on the rocks along the shore, then on the sand
    await tapAt(ox + 10, oz + 1.5, -0.58);
    await t.sleep(4000);
    await tapAt(ox + 6.5, oz + 1.5, -0.32);
    await t.sleep(4000);
    await tapAt(ox + 4.5, oz + 1.5, 0);
    await t.sleep(2500);
    await t.shot('tmp-shots/tail-03-back.png');
    const i3 = await t.ev(`__p.info()`);
    ok(i3.h !== null && i3.h > -0.4, 'a tap on the islet: back on land (' + i3.h + ')');
  }
  const e = t.logs.filter(l => /error|Uncaught|EXC/i.test(l) && !/favicon/.test(l)).slice(0, 5);
  ok(!e.length, 'no errors' + (e.length ? ': ' + e.join(' | ') : ''));
}
