// Hide and seek with her sister on an island (seek.js).
//   SERVE=8766 node cdp.mjs tests/t-paper-seek.mjs        SETS=dorp,wei   ONLY=look|play
//   look: every hiding place from in front of it, at his phone's size: hidden (nothing of her shows) and peeking (her head
//         over the top); tmp-shots/seek-<set>-<i>-{hid,peek}-s.png at 750 wide
//   play: on the first island, three rounds: a tap on the thing she hides behind finds her, she runs to the next one (not
//         through anything: nobody comes within reach of her on the way) and ducks; after the third she runs home
import { execSync } from 'node:child_process';
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const sets = (process.env.SETS || 'dorp,wei,regenboog,kasteel').split(',');
  const only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const small = f => execSync(`sips -Z 750 ${f} --out ${f.replace('.png', '-s.png')} >/dev/null 2>&1`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const s of sets) {
    await t.go(`http://127.0.0.1:${port}/paper/?test&set=${s}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
    const st = await t.ev(`__p.seek('${s}')`);
    if (!st) {
      ok(false, `${s}: no hide and seek`);
      continue;
    }
    if (!only || only === 'look' || only === 'near')
      for (let i = 0; i < st.covers.length; i++) {
        const [x, z] = st.covers[i];
        // anything of the scene that stands within reach of it (the map leaves out little things: a pinwheel, a flower)
        const near = await t.ev(`(() => {
          const D = __p.dbg, out = new Set(), cx = ${x}, cz = ${z}, gy = D.heightAt(cx, cz) ?? 0, R = ${st.covers[i][2]} / 2 + 0.35;
          const skip = new Set();
          for (const f of D.figures) if (f.name === 'verstop-${s}${i}' || /^zus$|^girl$|^unicorn$/.test(f.name)) f.g.traverse(o => skip.add(o));
          D.scene.traverse(o => {
            if (!o.isMesh || skip.has(o) || !o.visible || !o.geometry) return;
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
            if (b.max.y < gy + 0.2 || b.min.y > gy + 1.8) return;
            if (Math.hypot(Math.max(b.min.x - cx, 0, cx - b.max.x), Math.max(b.min.z - cz, 0, cz - b.max.z)) > R) return;
            // (a baked mesh holds many things: look at its corners one by one)
            const P = o.geometry.attributes.position, v = b.min.clone();
            let hit = null;
            for (let k = 0; k < P.count && !hit; k++) {
              v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld);
              if (v.y > gy + 0.2 && v.y < gy + 1.8 && Math.hypot(v.x - cx, v.z - cz) < R && (!hit || v.y - gy > +hit.split(" h")[1])) hit = v.x.toFixed(1) + ',' + v.z.toFixed(1) + ' h' + (v.y - gy).toFixed(2);
            }
            if (!hit) return;
            let n = o; while (n && !n.name) n = n.parent;
            out.add(((n && n.name) || o.geometry.type) + '@' + hit);
          });
          return [...out];
        })()`);
        ok(!near.length, `${s} ${i}: nothing else within reach of it ${near.join(', ')}`);
        if (only === 'near') continue;
        // she stands in front of it and a little to the side (the camera looks from the south)
        await t.ev(`__p.placeAt(${x + (i % 2 ? 2.0 : -2.0)}, ${z + 2.6})`);
        await t.sleep(1800);
        await t.ev(`__p.seek('${s}', ${i})`);
        await t.sleep(900);
        const f1 = `tmp-shots/seek-${s}-${i}-hid.png`;
        await t.shot(f1);
        small(f1);
        await t.ev(`__p.seek('${s}', null, true)`);
        await t.sleep(620);
        const f2 = `tmp-shots/seek-${s}-${i}-peek.png`;
        await t.shot(f2);
        small(f2);
        const q = await t.ev(`__p.seek('${s}')`);
        ok(q.mode === 'hide' && q.at === i, `${s} ${i}: she hides there (${q.mode} at ${q.at})`);
      }
    if (only === 'spawn' || (!only && s === sets[0])) {
      // by herself: after a little while on the island (and the rest after loading), she is hidden behind one that is
      // out of the picture
      await t.ev(`__p.placeAt(${st.covers[0][0] - 2.0}, ${st.covers[0][1] + 2.6})`);
      await t.ev(`__p.seekAuto(true)`);
      let q;
      for (let k = 0; k < 70; k++) {
        await t.sleep(500);
        q = await t.ev(`__p.seek('${s}')`);
        if (q.mode) break;
      }
      ok(q.mode === 'hide', `by herself she hides (${q.mode} at ${q.at})`);
      const inPic = await t.ev(
        `(() => { const v = __p.dbg.camera.position.clone().set(${q.zus[0]}, ${q.zus[2]} + 0.6, ${q.zus[1]}).project(__p.dbg.camera); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1; })()`
      );
      ok(!inPic, `where she went was out of the picture (in it: ${inPic})`);
      await t.ev(`__p.seekAuto(false)`);
      if (only === 'spawn') continue;
    }
    if (only === 'pairs' || (!only && s === sets[0])) {
      // every way between two of them: on the way she stands on ground, in no solid or wall (but the two she runs
      // between) and cuts into nobody's card
      const n = st.covers.length;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          const [x, z] = st.covers[i];
          await t.ev(`__p.placeAt(${x - 2.0}, ${z + 2.6})`);
          await t.sleep(900);
          await t.ev(`__p.seek('${s}', ${i}, false, ${j})`);
          let worst = 9,
            who = '',
            bad = '',
            q;
          const t0 = Date.now();
          for (let k = 0; k < 150; k++) {
            await t.sleep(100);
            q = await t.ev(`__p.seek('${s}')`);
            if (q.mode !== 'run') break;
            const r = await t.ev(`(() => {
              const D = __p.dbg, z = D.figures.find(f => f.name === 'zus'), c = D.camera.position, cv = ${JSON.stringify(st.covers)};
              const h = D.heightAt(z.x, z.z);
              const nearEnds = [${i}, ${j}].some(k => Math.hypot(z.x - cv[k][0], z.z - cv[k][1]) < 1.2);
              const bad = h == null ? 'no ground' : !nearEnds && !D.free(z.x, z.z, h) ? 'in a solid or wall' : '';
              let dx = z.x - c.x, dz = z.z - c.z; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
              let m = [9, ''];
              for (const f of D.figures) {
                if (!f.g.visible || f === z || f.name === 'verstop-${s}${i}' || f.name === 'verstop-${s}${j}' || /^girl$|^unicorn$|^uni/.test(f.name)) continue;
                const ex = f.x - z.x, ez = f.z - z.z, depth = Math.abs(ex * dx + ez * dz), side = Math.abs(ex * dz - ez * dx);
                if (depth > 0.3 || Math.hypot(ex, ez) > 4) continue;
                const fy = (f.y || 0) + (f.lift || 0), zy = (z.y || 0) + (z.lift || 0);
                if (fy > zy + z.H || zy > fy + f.H) continue;
                const gap = side - (f.W + z.W * 0.6) / 2;
                if (gap < m[0]) m = [gap, f.name];
              }
              return [m[0], m[1], bad ? bad + ' at ' + z.x.toFixed(1) + ',' + z.z.toFixed(1) : ''];
            })()`);
            if (r[0] < worst) [worst, who] = r;
            if (r[2] && !bad) bad = r[2];
          }
          ok(
            q.mode === 'hide' && q.at === j && !bad && worst > -0.06,
            `${s} ${i} -> ${j}: ${((Date.now() - t0) / 1000).toFixed(1)} s, ${bad || 'on ground, in nothing'}, closest card ${worst.toFixed(2)} ${who}`
          );
        }
      if (only === 'pairs') continue;
    }
    if ((only && only !== 'play') || s !== sets[0]) continue;
    // three rounds
    const [x0, z0] = st.covers[0];
    await t.ev(`__p.placeAt(${x0 - 2.0}, ${z0 + 2.6})`);
    await t.sleep(1500);
    await t.ev(`__p.seek('${s}', 0)`);
    await t.sleep(500);
    let at = 0;
    for (let r = 1; r <= 3; r++) {
      await t.ev(`__p.tap('verstop-${s}${at}')`);
      await t.sleep(300);
      const q = await t.ev(`__p.seek('${s}')`);
      ok(q.mode === 'found' && q.round === r, `round ${r}: a tap on it finds her (${q.mode}, ${q.round})`);
      await t.sleep(700);
      const f = `tmp-shots/seek-${s}-found${r}.png`;
      await t.shot(f);
      small(f);
      if (r === 3) break;
      // she runs to the next one; nobody within reach of her on the way
      let worst = 9,
        who = '',
        t0 = Date.now(),
        q2;
      for (let k = 0; k < 100; k++) {
        await t.sleep(120);
        q2 = await t.ev(`__p.seek('${s}')`);
        if (q2.mode === 'hide') break;
        const skip = [at, q2 ? q2.to : -1].map(i => `verstop-${s}${i}`);
        // (two paper cards cut into each other when they stand at about the same depth from the camera and side by side
        // overlap: how far apart they are sideways beyond touching, when their depths are within 0.3)
        const n = await t.ev(
          `(() => { const skip = ${JSON.stringify(skip)}; const D = __p.dbg, c = D.camera.position, z = D.figures.find(f => f.name === 'zus');
            let dx = z.x - c.x, dz = z.z - c.z; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
            let m = [9, ''];
            for (const f of D.figures) {
              if (!f.g.visible || f === z || skip.includes(f.name) || /^girl$|^unicorn$|^uni/.test(f.name)) continue;
              const ex = f.x - z.x, ez = f.z - z.z, depth = Math.abs(ex * dx + ez * dz), side = Math.abs(ex * dz - ez * dx);
              if (depth > 0.3 || Math.hypot(ex, ez) > 4) continue; const fy = (f.y || 0) + (f.lift || 0), zy = (z.y || 0) + (z.lift || 0); if (fy > zy + z.H || zy > fy + f.H) continue;
              const gap = side - (f.W + z.W * 0.6) / 2;
              if (gap < m[0]) m = [gap, f.name + ' at ' + f.x.toFixed(1) + ',' + f.z.toFixed(1) + ' her ' + z.x.toFixed(1) + ',' + z.z.toFixed(1)];
            }
            return m; })()`
        );
        if (n[0] < worst) [worst, who] = n;
        if (q2.mode === 'hide') break;
      }
      ok(
        q2.mode === 'hide' && q2.at !== at,
        `round ${r}: she ran to another one and hides (${q2.mode} at ${q2.at}, ${((Date.now() - t0) / 1000).toFixed(1)} s)`
      );
      // (-0.06: within the white backing card round a drawing, which reads as its edge)
      ok(
        worst > -0.06,
        `round ${r}: on her way she cut into nobody's card (closest ${worst.toFixed(2)} beyond touching: ${who})`
      );
      at = q2.at;
      // the girl goes to stand in front of it
      const [x, z] = q2.covers[at];
      await t.ev(`__p.placeAt(${x - 2.0}, ${z + 2.6})`);
      await t.sleep(1600);
      const f2 = `tmp-shots/seek-${s}-hid${r + 1}.png`;
      await t.shot(f2);
      small(f2);
    }
    await t.sleep(3500);
    const end = await t.ev(`__p.seek('${s}')`);
    ok(end.mode === null && !end.sister, `after the third: she has run off home (${end.mode}, ${end.sister})`);
  }
}
