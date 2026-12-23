// Nobody walks through an animal, and no animal through another (game/aside.js). On each island: who lives there passes whom
// (their cards go through one depth while they overlap), and she walks at every animal from its left and from in front.
//   SETS=dorp,bos SECS=20 node cdp.mjs tests/t-paper-herd.mjs     (OFF=1: without the rule, to compare; LIST=1: who lives there;
//   ONLY=her or ONLY=they; WHO=hond: only at these; SHOT=1: a picture as she passes)
export default async function (t) {
  const base = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`,
    secs = +(process.env.SECS || 20),
    want = p => !process.env.ONLY || process.env.ONLY === p,
    v = n => (Math.round(n * 10) / 10).toString();
  let bad = 0;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  for (const set of (process.env.SETS || 'dorp,bos,wei,strand,regenboog,kasteel,sneeuw,verkeer').split(',')) {
    await t.go(`${base}&set=${set}`);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.ev('__p.open()');
    await t.sleep(1500);
    if (process.env.OFF) await t.ev('__p.dbg.asideOn(false), 1');
    await t.ev(`(() => {
      const D = __p.dbg, S = D.sets().find(s => s.name === '${set}'), on = (window.__h = { figs: {}, pairs: {}, n: 0, worst: 0 });
      const last = new Map(), girl = D.figures.find(f => f.kid && f.g.visible && Math.hypot(f.x - __p.info().girl[0], f.z - __p.info().girl[1]) < 0.01);
      const up = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
      const live = f => f === girl || ((!f.thing || f.spec.critter) && !f.flat && !f.fx && !f.bubble && !f.noAside && !f.underfoot && up(f.pose) && f.homeSet === S);
      const look = f => { const p = f.g.position, h = D.heightAt(p.x, p.z); return h !== null && Math.abs(p.y - h) < 0.4; };
      const tick = () => {
        if (window.__h !== on) return;
        on.n++;
        const c = D.camera.position, all = D.figures.filter(live);
        for (const f of all) {
          const p = f.g.position, q = on.figs[f.name] || (on.figs[f.name] = { W: f.W, H: f.H, x0: p.x, x1: p.x, z0: p.z, z1: p.z, up: 0, n: 0, most: 0 });
          q.x0 = Math.min(q.x0, p.x); q.x1 = Math.max(q.x1, p.x); q.z0 = Math.min(q.z0, p.z); q.z1 = Math.max(q.z1, p.z); q.n++;
          q.x = f.x; q.z = f.z; q.most = Math.max(q.most, Math.hypot(f.asideX || 0, f.asideZ || 0));
          if (!look(f)) q.up++;
        }
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j], p = a.g.position, r = b.g.position;
          if (Math.abs(p.x - r.x) > 3 || Math.abs(p.z - r.z) > 3) continue;
          let dx = p.x - c.x, dz = p.z - c.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
          const depth = (r.x - p.x) * dx + (r.z - p.z) * dz, side = Math.abs((r.x - p.x) * dz - (r.z - p.z) * dx),
            apart = side > (a.W + b.W) * 0.3 || p.y > r.y + b.H * 0.8 || r.y > p.y + a.H * 0.8 || a.with === b || b.with === a,
            k = a.name + '+' + b.name, was = last.get(k);
          if (!apart) {
            const q = on.pairs[k] || (on.pairs[k] = { her: a === girl || b === girl, dry: look(a) && look(b), same: 0, through: 0, at: [p.x, p.z].map(v => +v.toFixed(1)) });
            if (Math.abs(depth) < 0.15) q.same++;
            if (was && Math.sign(was) !== Math.sign(depth)) q.through++;
          }
          last.set(k, apart ? 0 : depth);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    })()`);
    const all = Object.values(await t.ev(`__p.places('${set}')`)).slice(0, 12),
      get = () => t.ev('JSON.parse(JSON.stringify(window.__h))');
    for (const [x, z] of all) {
      await t.ev(`(__p.watch('excuse', 3), __p.placeAt(${x}, ${z}))`);
      await t.sleep((secs * 1000) / all.length);
    }
    let r = await get();
    const dryFig = q => q.up < q.n / 2;
    console.log(`== ${set}: ${Object.keys(r.figs).length} figures, ${r.n} frames`);
    if (process.env.LIST)
      for (const [k, q] of Object.entries(r.figs))
        console.log(`   ${k} ${v(q.W)}x${v(q.H)} ${q.x1 - q.x0 + q.z1 - q.z0 > 0.1 ? `moves ${v(q.x1 - q.x0)},${v(q.z1 - q.z0)}` : 'still'}${dryFig(q) ? '' : ' up'} at ${v(q.x0)},${v(q.z0)}`);
    // (who was moved off their place: only animals that are free to walk may be, never somebody on a bench)
    const moved = () => t.ev(`Object.entries(__h.figs).filter(([k, q]) => q.most > 0.02).map(([k, q]) => k + ' ' + q.most.toFixed(1)).join(', ')`);
    if (want('they'))
      for (const [k, q] of Object.entries(r.pairs))
        if (!q.her && q.dry && (q.through || q.same > 5)) {
          bad += q.through ? 1 : 0;
          console.log(`   THEY ${k}: through ${q.through}, one depth ${q.same} frames at ${q.at}`);
        }
    if (!want('her')) continue;
    // she walks at each of them
    let n = 0,
      held = 0;
    for (const [k, q] of Object.entries(r.figs)) {
      if (!dryFig(q) || (process.env.WHO && !process.env.WHO.split(',').includes(k))) continue;
      for (const [key, ox, oz] of [
        ['ArrowRight', -1.5, 0],
        ['ArrowUp', 0.05, 1.3]
      ]) {
        const from = await t.ev(`(() => { const D = __p.dbg, f = D.figures.find(f => f.name === '${k}' && f.g.visible); if (!f) return null;
          const h = D.heightAt(f.x, f.z), n = 12; for (let i = 0; i <= n; i++) if (!D.free(f.x + ${ox} * i / n, f.z + ${oz} * i / n, h)) return null;
          __h.pairs = {}; __p.watch('excuse', 1); __p.placeAt(f.x + ${ox}, f.z + ${oz}); return [f.x + ${ox}, f.z + ${oz}]; })()`);
        if (!from) continue;
        await t.sleep(700);
        await t.ev(`dispatchEvent(new KeyboardEvent('keydown', { key: '${key}' })), 1`);
        if (process.env.SHOT) {
          await t.sleep(600);
          await t.shot(`tmp-shots/herd-${set}-${k}-${key}.png`);
          await t.sleep(700);
        } else await t.sleep(1300);
        const e = await t.ev(`(dispatchEvent(new KeyboardEvent('keyup', { key: '${key}' })), { p: __h.pairs, g: __p.info().girl, most: (__h.figs['${k}'] || {}).most })`),
          p = Object.entries(e.p).find(([m, w]) => w.her && m.split('+').includes(k));
        n++;
        if (Math.hypot(e.g[0] - from[0], e.g[1] - from[1]) < 0.9) held++;
        if (p && (p[1].through || p[1].same > 3)) {
          if (p[1].through) bad++;
          console.log(`   HER ${k} ${key}: through ${p[1].through}, one depth ${p[1].same} frames, it stepped ${v(e.most)}`);
        }
      }
    }
    console.log('   stepped aside: ' + (await moved()));
    console.log(`   she walked at them ${n} times, ${held} times she did not get far`);
  }
  console.log(`${bad ? 'FAIL' : 'ok  '} walked through: ${bad}`);
}
