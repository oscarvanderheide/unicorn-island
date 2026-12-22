// The castle island on foot (docs/islands/kasteel-plan.md): which places she can reach at every stage (REACH, a flood over
// the floor by the walk's own rule), and a real walk by taps from the landing to the castle's door (WALK).
//   ONLY=reach|walk SERVE=8830 PORT=9430 node cdp.mjs tests/t-paper-kasteel-weg.mjs
const POINTS = ['The castle island', 'The castle island: the arch is open', 'The castle island: up in the court', 'The castle island: over the bridge'];
const VALLEY = ['start', 'far', 'mill', 'arch', 'dragon'], GARDEN = ['lobby', 'lake', 'picnic', 'grotto', 'maze'], COURT = ['foot', 'stairs', 'court', 'lion', 'west', 'werk', 'carousel', 'fair', 'werkplaats'], FAR = ['inner', 'gate'];
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(x)) return true; await t.sleep(100); } return false; };
  const point = async lv => { await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20); await t.ev(`__p.storyPoint(${JSON.stringify(POINTS[lv])})`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(700); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  if (!only || only === 'reach')
    for (const lv of (process.env.LEVEL || '0,1,2,3').split(',').map(Number)) {
      await point(lv);
      const r = (await t.ev('__p.reach(0.2)')).places, can = Object.keys(r).filter(k => !k.includes(' ') && r[k]);
      // (stage 1: the maze as she first finds it; tests/t-paper-kasteel-doolhof.mjs shows it can be solved)
      const want = [...VALLEY, ...(lv > 0 ? GARDEN : []), ...(lv > 1 ? COURT : []), ...(lv > 2 ? FAR : [])], not = [...(lv < 1 ? GARDEN : []), ...(lv < 2 ? COURT : []), ...(lv < 3 ? FAR : [])];
      ok(want.every(k => can.includes(k)) && !not.some(k => can.includes(k)), `stage ${lv}: missing ${want.filter(k => !can.includes(k))}; should be shut ${not.filter(k => can.includes(k))}`);
    }
  if (!only || only === 'walk') {
    await point(+(process.env.FROM || 0)); const pl = await t.ev(`__p.places('kasteel')`), seen = [];
    for (const name of (process.env.WALK || (+(process.env.FROM || 0) ? 'lobby,lake,maze,foot,stairs,court,inner' : 'mill,arch')).split(',')) {
      let k = 0; for (; k < 7; k++) {
        const me = (await t.ev('__p.info()')).girl, d = Math.hypot(pl[name][0] - me[0], pl[name][1] - me[1]); if (d < 0.9) break;
        // a tap on the ground towards it, as far as the picture shows it clear of the buttons
        const at = await t.ev(`(() => { for (let q = 1; q > 0.1; q -= 0.12) for (const dz of [0, .8, -.8]) for (const dx of [0, .8, -.8]) { const x = ${me[0]} + (${pl[name][0]} - ${me[0]}) * q + dx, z = ${me[1]} + (${pl[name][1]} - ${me[1]}) * q + dz, h = __p.dbg.heightAt(x, z); if (h === null) continue; const p = __p.point(x, h + 0.02, z); if (__p.direct(p[0], p[1]) || __p.near(p[0], p[1])) continue; if (p[0] > 30 && p[0] < 720 && p[1] > 14 && p[1] < 300 && !(p[0] > 590 && p[1] < 90) && !(p[1] > 225 && (p[0] < 100 || p[0] > 600))) return p; } return null; })()`);
        if (!at) { console.log('     no clear tap towards', name); break; }
        await t.click(...at); await t.sleep(400); await until('!__p.info().playing && !__p.toy("orde").nothing && (() => { const g = __p.info().girl, w = window.__was; window.__was = g; return w && Math.hypot(g[0] - w[0], g[2] - w[2], g[1] - w[1]) < 0.004; })()', 9);
      }
      const me = (await t.ev('__p.info()')).girl, d = Math.hypot(pl[name][0] - me[0], pl[name][1] - me[1]); seen.push(`${name}:${k}`); console.log("     unicorn", await t.ev(`JSON.stringify([__p.info().uni.map(v => +v.toFixed(1)), __p.info().girl.map(v => +v.toFixed(1))])`));
      if (process.env.SHOTS) await t.shot(`tmp-shots/kk-weg-${name}.png`);
      if (!ok(d < 1.6, `by taps to ${name} in ${k} (${d.toFixed(1)} away)`) && d >= 1.6) break;
      if (name === 'court') await until('__p.toy("orde").bridge > .99', 12);
    }
    console.log('taps', seen.join(' '));
    if (!+(process.env.FROM || 0)) return;
    // a tap on the great door takes her in, and out again she stands before it
    const d = await t.ev(`__p.point(${pl.gate[0]}, 4.4, ${pl.gate[1] - 2.4})`); await t.click(...d); ok(await until(`__p.info().set === 'kasteelzaal'`, 14), 'a tap on the door: into the hall');
  }
}
