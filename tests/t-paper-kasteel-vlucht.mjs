// The castle island's landing table (docs/islands/kasteel-plan.md, "Enchanted mist and flight"): at every stage she asks to
// land above every part of the island and just off its shore; she must come down on this island, in a part that is open, on
// ground from which she can walk to the island's open way. Then one real flight per stage (REAL=0 leaves it out).
//   SERVE=8830 PORT=9430 LEVEL=0,1 node cdp.mjs tests/t-paper-kasteel-vlucht.mjs
const POINTS = ['The castle island', 'The castle island: the arch is open', 'The castle island: up in the court', 'The castle island: over the bridge'];
export default async function (t) {
  const port = process.env.SERVE || 8765, ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  for (const lv of (process.env.LEVEL || '0,1,2,3').split(',').map(Number)) {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20);
    await t.ev(`__p.storyPoint(${JSON.stringify(POINTS[lv])})`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(800);
    const r = await t.ev(`(() => {
      const [ox, oz] = [__p.places('kasteel').start[0] + 21.2, __p.places('kasteel').start[1] - 9], bad = [], where = {};
      const part = (x, z) => z < -21 ? 'burcht' : z < -10.6 || (z < 1.4 && (x < -8 || x > 14)) ? 'boven' : x > -6.6 || (z < 6.4 && x > -11.3) ? (z < 1.4 ? 'doolhof' : 'tuin') : 'dal';
      const allow = [['dal'], ['dal', 'tuin'], ['dal', 'tuin', 'boven', 'doolhof'], ['dal', 'tuin', 'boven', 'doolhof', 'burcht']][${lv}];
      let n = 0;
      for (let x = -27; x <= 29; x += 2) for (let z = -38; z <= 17; z += 2) {
        const h = __p.dbg.heightAt(x + ox, z + oz), p = __p.landFrom(x + ox, z + oz); n++;
        if (!p) { bad.push(['nowhere', x, z]); continue; }
        const q = part(p[0] - ox, p[1] - oz); where[q] = (where[q] || 0) + 1;
        const over = x > -25 && x < 26 && z > -35 && z < 15;
        if (over && (p[0] < ox - 27 || p[0] > ox + 29)) bad.push(['another island', x, z, p]);
        else if (p[0] > ox - 27 && !allow.includes(q)) bad.push([q, x, z, p]);
        // (with the arch shut only the spot the cloud leaves free)
        else if (!${lv} && p[0] > ox - 27 && p[0] - ox > -19.5) bad.push(['under the mist', x, z, p]);
      }
      return { n, where, bad: bad.slice(0, 6), bads: bad.length, level: __p.toy('orde').level };
    })()`);
    ok(r && r.level === lv && !r.bads, `stage ${lv}: ${r && r.n} spots over the island, she comes down only where it is open ${JSON.stringify(r)}`);
    if (process.env.REAL === '0') continue;
    // a real flight from the valley to above the castle and down
    const pl = await t.ev(`__p.places('kasteel')`);
    await t.ev(`(__p.ride().on || __p.mount(), true)`); await t.sleep(900); await t.ev('__p.fly()'); await t.sleep(1500);
    await t.ev(`__p.flyTo(${pl.inner[0]}, ${pl.inner[1]})`); await t.sleep(8000); await t.shot(`tmp-shots/kk-vlucht-${lv}.png`);
    await t.ev('__p.fly()'); ok(await until('!__p.ride().alt && !__p.info().flying || (__p.ride().alt || 0) < .01', 14), `stage ${lv}: she lands`); await t.sleep(800);
    const at = await t.ev('__p.info()'); console.log('     down at', JSON.stringify(at.girl), 'inner court is at', JSON.stringify(pl.inner)); await t.shot(`tmp-shots/kk-geland-${lv}.png`);
  }
}
