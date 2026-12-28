// The rowing boat sailed freely over the open sea, as a child does: steering round and round, and in and out at a jetty. In every
// frame each card in it (both girls, the unicorn) is laid out against the boat's own card, point by point:
//   side   how far something of her comes through the side, the bow or the stern (below its edge, and outside it)
//   bench  how far something of her shows under a bench, straight through it
//   (hop)  the same while they climb in and out, as soon as the middle of her is over the boat
//   floor  how far something of her goes down through the floor
//   oar    how much of the oar goes through her sister, the unicorn or her own face
//   pole   the pennant's stick through somebody
//   ONLY=castle,rings,gull,wings,wear node cdp.mjs tests/t-boat-sea.mjs     TURNS=1  PICTURES=1: a sheet of sixteen directions, close up
export default async function (t) {
  const only = (process.env.ONLY || 'castle,rings,gull,wings').split(','),
    TURNS = +(process.env.TURNS || 1),
    AT = (process.env.AT || '100,101').split(',').map(Number);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null');
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(900);
  };
  const until = async (e, secs) => {
    for (let i = 0; i < secs * 6; i++) {
      if (await t.ev(e)) return true;
      await t.sleep(160);
    }
    console.log('FAIL', e, JSON.stringify(await js(`__p.toy('boot')`)).slice(0, 300));
    return false;
  };
  const helper = async () =>
    t.ev(`(async () => {
    if (window.__m) return;
    const { drawKid } = await import('./kids.js'), { cutout } = await import('./cut.js'), { HULL_SIZE: H, SEATS } = await import('./boat.js'), { THREE } = await import('./kit.js');
    const D = __p.dbg, cache = new Map(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), inv = new THREE.Matrix4();
    let boat = null;
    const outline = f => {
      const ps = f.kid ? (f.frame && f.drawnPose == null ? 'walk' : f.poseName === f.drawnPose ? f.poseOf(f.frame) : f.drawnPose || 'stand') : '', key = [f.name, f.kid, f.drawnView, ps, f.frame, JSON.stringify(f.wear || {})].join('|');
      let q = cache.get(key);
      if (!q) {
        const c = cutout(f.w, f.h, f.kid ? g => drawKid(g, f.kid, { view: f.drawnView, pose: ps, f: f.frame, wear: f.wear, eyes: 'open' }) : g => (f.views[f.drawnView] || f.views.side)(g, f.frame), null, 0.5);
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, pts = [];
        for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 128) pts.push([(x / c.width - 0.5) * f.W, (1 - y / c.height) * f.H]);
        const has = (u, w) => { const x = Math.floor((u / f.W + 0.5) * c.width), y = Math.floor((1 - w / f.H) * c.height); return x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 128; };
        cache.set(key, (q = { pts, has, key }));
      }
      return q;
    };
    const half = x => (x < H.taper ? H.wide : H.wide * (H.bow - x) / (H.bow - H.taper));
    const edge = x => (x > H.taper ? 0.37 + 0.15 * (x - H.taper) / (H.bow - H.taper) : x < H.back + 0.35 ? 0.38 + 0.06 * (H.back + 0.35 - x) / 0.35 : 0.36);
    const M = (window.__m = { on: false, log: {}, n: 0, tag: '', take() { const l = M.log; M.log = {}; M.n = 0; return l; },
      crew() { const g = D.girl(), z = D.figures.find(q => q.kid && q !== g && q.g.visible), u = D.figures.find(q => q.name === 'uni' || q.inBoat); return [['girl', g], ['zus', z], ['uni', u]].filter(q => q[1] && q[1].g.visible && Math.hypot(q[1].x - boat.position.x, q[1].z - boat.position.z) < 2.2); },
      note(who, what, val, f, more) { if (!(val > 0.015)) return; const st = __p.toy('boot'), k = who + ' ' + what, o = (M.log[k] ??= { most: 0, n: 0, dirs: {} }), dir = Math.round((((st.a % 6.2832) + 6.2832) % 6.2832) / 0.3927) % 16; o.n++; o.dirs[dir] = Math.max(o.dirs[dir] || 0, +val.toFixed(3)); if (val > o.most) { o.most = +val.toFixed(3); o.at = [st.mode, 'a' + st.a.toFixed(2), f.drawnView, f.drawnPose, 'f' + f.frame, 'face' + f.face, more].join(' '); } },
      see() {
        boat ||= D.scene.getObjectByName('roeiboot');
        const st = __p.toy('boot'); if (!st.mode) return; const hop = st.mode === 'in' || st.mode === 'out' ? ' (hop)' : '';
        M.n++; inv.copy(boat.matrixWorld).invert();
        const oar = boat.children.find(c => c.isGroup && c.children.length === 3 && c.visible), crew = M.crew();
        for (const [who, f] of crew) {
          if (hop) { v.set(f.x, 0, f.z).applyMatrix4(inv); if (Math.abs(v.z) > 0.3 || v.x < H.back + 0.2 || v.x > H.taper) continue; }
          const q = outline(f); let side = 0, floor = 0, bench = 0, sx = '';
          for (const [x, y] of q.pts) {
            v.set(x, y, 0).applyMatrix4(f.mesh.matrixWorld).applyMatrix4(inv);
            const w = half(Math.max(H.back, Math.min(H.bow, v.x)));
            const out = Math.max(Math.abs(v.z) - w, H.back - v.x, v.x - H.bow);
            if (out > 0) { if (v.y < edge(v.x) - 0.02 && out > side) { side = out; sx = 'x' + v.x.toFixed(2) + ' y' + v.y.toFixed(2) + ' z' + v.z.toFixed(2); } }
            if (out <= 0 && v.y < SEATS.bench - 0.045 && Math.abs(v.z) < H.wide - 0.02) for (const px of [SEATS.girl, SEATS.zus]) if (Math.abs(v.x - px) < 0.1) bench = Math.max(bench, SEATS.bench - 0.045 - v.y);
            if (out <= 0 && v.y < SEATS.floor + 0.02) floor = Math.max(floor, SEATS.floor + 0.02 - v.y);
          }
          M.note(who, 'side' + hop, side, f, sx); M.note(who, 'floor' + hop, floor, f, ''); v.set(f.x, 0, f.z).applyMatrix4(inv); M.note(who, 'bench' + hop, bench, f, 'sits at ' + v.x.toFixed(2) + ' view ' + f.view); if (bench > 0.015) (M.cuts ||= []).push([who, +__p.clock().toFixed(2), +v.x.toFixed(2), f.drawnView, f.view, f.drawnPose, +bench.toFixed(2), +st.a.toFixed(2)].join(' '));
          if (hop) continue;
          const through = (p, r, name, d) => { a.copy(p).applyMatrix4(f.minv); b.copy(r).applyMatrix4(f.minv); if (a.z * b.z >= 0) return; const k = a.z / (a.z - b.z), u = a.x + (b.x - a.x) * k, w = a.y + (b.y - a.y) * k; if (q.has(u, w)) M.note(who, name, 1, f, 'at ' + (1 - w / f.H).toFixed(2) + ' down her'); };
          (f.minv ||= new THREE.Matrix4()).copy(f.mesh.matrixWorld).invert();
          if (oar) through(new THREE.Vector3(0.6, 0, 0).applyMatrix4(oar.matrixWorld), new THREE.Vector3(-0.86, 0, 0).applyMatrix4(oar.matrixWorld), who === 'girl' ? 'oar (own)' : 'oar');
          through(new THREE.Vector3(H.bow - 0.08, 0.45, -0.04).applyMatrix4(boat.matrixWorld), new THREE.Vector3(H.bow - 0.08, 0.91, -0.04).applyMatrix4(boat.matrixWorld), 'pole');
        }
        // who stands before whom may not change while they sit still: their cards are nearly in one plane then
      } });
    const loop = () => { if (M.turn != null) { const b = __p.toy('boot'), a = b.a + M.turn; __p.sail(b.boat[0] + Math.cos(a) * 5, b.boat[1] - Math.sin(a) * 5); }
      if (M.close) { const b = __p.toy('boot'); __p.toyDo('boot', 'cine', { look: [b.boat[0], b.boat[1]], shot: { span: M.close, tall: M.close * 0.5, rise: 0.46, riseTall: 0.62, dof: 0.05, range: 9, fx: 1, fz: 1, lag: 1 }, rate: 60 }); }
      if (M.on) try { M.see(); } catch (e) { M.err = String(e.stack).slice(0, 400); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  })()`);
  const report = async label => {
    if (process.env.CUTS) console.log(await t.ev('(__m.cuts || []).splice(0).join("\\n")'));
    const n = await t.ev('__m.n'),
      l = await js('__m.take()');
    console.log(`== ${label}: ${n} frames`, (await t.ev('__m.err')) || '');
    for (const [k, o] of Object.entries(l)) console.log(`   ${k.padEnd(16)} most ${o.most}  in ${o.n} frames  ${o.at}   by direction ${JSON.stringify(o.dirs)}`);
  };
  const swap = () =>
    t.ev(`(() => { const g = __p.dbg.girl(), z = __p.dbg.figures.find(q => q.kid && q !== g && q.kid !== g.kid), [a, b] = [g.spec, z.spec]; g.become(b); z.become(a); })()`);
  // sixteen directions close up, in the middle of real strokes
  const sheet = async name => {
    const cells = [],
      w = +(process.env.CLOSE || 230),
      h = w * 0.72;
    await t.ev('__m.turn = null; __m.close = 8.5');
    await t.sleep(700);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      await t.ev('__p.speed(3)');
      for (const k of [0, 1, 2]) (await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, ${a}, 3)`), await t.sleep(k ? 100 : 260 + (i % 4) * 90));
      await t.ev('__p.speed(0.02)');
      const [x, y] = await t.ev(`((b) => __p.point(b[0], 0.45, b[1]))(__p.toy('boot').boat)`),
        r = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: Math.max(0, x - w / 2), y: Math.max(0, y - h * 0.5), width: w, height: h, scale: 1 } });
      cells.push([(i * 22.5).toFixed(0) + '°', r.result.data]);
    }
    await t.ev('__p.speed(3); __m.close = 0; __p.toyDo("boot", "cine", null)');
    const html = cells.map(([l, d]) => `<div style="width:460px;font:15px sans-serif"><img src="data:image/jpeg;base64,${d}" style="width:460px;display:block">${l}</div>`).join('');
    const fs = await import('node:fs');
    fs.mkdirSync('tmp-shots', { recursive: true });
    fs.writeFileSync(`tmp-shots/boatsea-${name}.html`, `<body style="margin:0;background:#fff;display:flex;flex-wrap:wrap;gap:6px;width:1870px">${html}</body>`);
  };
  const open = async (story, wear) => {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
    await ready();
    console.log(story, await t.ev(`__p.story(${JSON.stringify(story)})`));
    await t.sleep(2000);
    await ready();
    await helper();
    await t.ev(`__p.watch('excuse', 999)`);
  };
  const out = async () => {
    // (where the story starts in the boat, the look ahead comes first)
    if ((await js(`__p.toy('boot').mode`)) !== 'sail') return false;
    for (let i = 0, seen = 0; i < 70; i++) {
      await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, 0, 0)`);
      const c = await t.ev(`__p.toy('boot').cine`);
      if (c) seen = 1;
      else if (seen) break;
      await t.sleep(200);
    }
    return true;
  };
  const round = async label => {
    for (const s of [1, -1]) {
      await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, 0, 2); __m.take(); __m.on = true; __m.turn = ${0.9 * s}`);
      await t.sleep((s > 0 ? 9000 : 4000) * TURNS);
      await t.ev('__m.on = false; __m.turn = null');
      await report(`${label}, turning ${s > 0 ? 'left' : 'right'}`);
    }
    const c = await js(`__m.crew().map(q => [q[0], q[1].kid || q[1].name, +q[1].H.toFixed(2), q[1].drawnView, q[1].drawnPose, Object.values(q[1].wear || {}).join()])`);
    console.log('   aboard:', JSON.stringify(c));
  };
  const STORY = {
    castle: 'By boat to the castle: on the way',
    rings: 'The beach: the boat, the seven rings and the star',
    gull: 'The gull: on the beach',
    wings: 'Wings: flying'
  };
  for (const s of only.filter(q => STORY[q])) {
    await open(STORY[s]);
    if (!(await out())) {
      // (from the beach's jetty, getting in as she does)
      const st = await js(`__p.toy('boot')`),
        i = st.names.indexOf('strand');
      await t.ev(`__p.placeAt(${st.stands[i][0]}, ${st.stands[i][1]})`);
      await t.sleep(1500);
      await until(`__p.toy('boot').lies === 'strand' && !__p.toy('boot').empty`, 25);
      await t.ev(`__p.tap('boot')`);
      if (!(await until(`__p.toy('boot').mode === 'sail'`, 14))) continue;
      await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, 0, 0)`);
      await t.sleep(1500);
    }
    await round(s);
    if (process.env.PICTURES) await sheet(s);
    await swap();
    await t.sleep(1200);
    await round(s + ', the other girl rows');
    if (process.env.PICTURES) await sheet(s + '2');
  }
  if (only.includes('wear')) {
    await open(STORY.castle);
    await out();
    const all = (process.env.WEARS || '').split(';').filter(Boolean);
    for (const w of all)
      for (const k of [0, 1]) {
        await t.ev(`(() => { const f = k => __p.dbg.figures.find(q => q.kid && q.kid === k); __p.wear(${JSON.stringify(w.split(','))}); const g = __p.dbg.girl(), z = __p.dbg.figures.find(q => q.kid && q !== g && q.g.visible); z?.redress({ ...g.wear }); })()`);
        await t.ev(`__p.toyDo('boot', 'goTo', ${AT[0]}, ${AT[1]}, 0, 2); __m.take(); __m.on = true; __m.turn = 0.9`);
        await t.sleep(5000);
        await t.ev('__m.on = false; __m.turn = null');
        await report(`wearing ${w}, ${k ? 'the other girl rows' : 'the first girl rows'}`);
        await swap();
        await t.sleep(400);
      }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
