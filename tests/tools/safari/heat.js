// What the graphics chip uses with each part of the picture switched off, one after the other in one page (heat.sh). The list of stretches comes from
// the address: ?heat=base,still,...  and ?at=x,z puts her somewhere.
(() => {
  if (window.__heat) return;
  window.__heat = 1;
  const post = o => { try { webkit.messageHandlers.log.postMessage(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) { console.log(o); } };
  addEventListener('error', e => post('ERROR ' + e.message));
  const Q = new URLSearchParams(location.search), list = (Q.get('heat') || 'still,base').split(','), SECS = +(Q.get('secs') || 6);
  // the page's clock: `every` = 1 each refresh, 2 every second one, 0 none
  const raf = window.requestAnimationFrame.bind(window);
  let every = 1, n = 0, frames = 0, waiting = [];
  window.requestAnimationFrame = f => (waiting.push(f), 1);
  const beat = now => { raf(beat); n++; if (!every || n % every) return; const w = waiting; waiting = []; if (w.length) frames++; for (const f of w) f(now); };
  raf(beat);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // draws and corners by where they go: the shadow sheet, the picture, the lens
  const G = WebGL2RenderingContext.prototype, C = {}; let fb = null, on = false; const bind = G.bindFramebuffer;
  const kinds = new Map();
  G.bindFramebuffer = function (t, f) { fb = f; return bind.call(this, t, f); };
  const add = (gl, c) => { const v = gl.getParameter(gl.VIEWPORT), k = !fb ? 'screen' : v[2] === v[3] ? 'shadow' : 'picture'; const o = (C[k] = C[k] || [0, 0]); o[0]++; o[1] += c; };
  for (const [name, i, inst] of [['drawArrays', 2, 0], ['drawElements', 1, 0], ['drawArraysInstanced', 2, 3], ['drawElementsInstanced', 1, 4]]) { const o = G[name]; G[name] = function (...a) { if (on) add(this, a[i] * (inst ? a[inst] : 1)); return o.apply(this, a); }; }
  const run = async () => {
    while (!window.__p || !__p.stats) await sleep(200);
    await sleep(3000);
    if (Q.get('at')) { const [x, z] = Q.get('at').split(',').map(Number); __p.placeAt(x, z); }
    await sleep(+(Q.get('settle') || 12) * 1000);
    const g = __p.gfx ? __p.gfx() : { post: { defines: {} } }, T = g.THREE, taps = g.post.defines.TAPS;
    on = true; const f0 = frames; while (frames < f0 + 24) await sleep(20); on = false; const nf = frames - f0;
    post('a frame: ' + Object.entries(C).map(([k, [d, v]]) => `${k} ${Math.round(d / nf)} draws ${Math.round(v / nf / 3000)}k tris`).join(', ') + ' | ' + JSON.stringify((({ set, px, dpr, calls, tris, fps }) => ({ set, px, dpr, calls, tris, fps }))(__p.stats())));
    const target = (type, samples) => { const { rt } = __p.gfx(); rt.dispose(); if (type) { rt.texture.type = type; } rt.samples = samples; };
    const S = {
      still: [() => (every = 0), () => (every = 1)],
      base: [() => {}, () => {}],
      half: [() => (every = 2), () => (every = 1)],
      noshadowpass: [() => (g.renderer.shadowMap.autoUpdate = false), () => (g.renderer.shadowMap.autoUpdate = true)],
      noshadow: [() => (g.key.castShadow = false), () => (g.key.castShadow = true)],
      msaa2: [() => target(0, 2), () => target(0, 4)],
      msaa0: [() => target(0, 0), () => target(0, 4)],
      bytes: [() => target(T.UnsignedByteType, 4), () => target(T.HalfFloatType, 4)],
      nomip: [() => { const { rt } = __p.gfx(); rt.dispose(); rt.texture.generateMipmaps = false; rt.texture.minFilter = T.LinearFilter; }, () => { const { rt } = __p.gfx(); rt.dispose(); rt.texture.generateMipmaps = true; rt.texture.minFilter = T.LinearMipmapLinearFilter; }],
      nodof: [() => { g.post.defines.TAPS = 1; g.post.needsUpdate = true; }, () => { g.post.defines.TAPS = taps; g.post.needsUpdate = true; }],
      nopost: [() => { g.post.visible = false; }, () => { g.post.visible = true; }],
      // (a coarser picture: 1.5 dots to a point instead of 2, a bit more than half as many)
      coarse: [() => { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 1.5 }); dispatchEvent(new Event('resize')); }, () => { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 2 }); dispatchEvent(new Event('resize')); }],
      // (the islands out of sight stand still altogether)
      nofar: [() => { for (const q of __p.gfx().sets) if (q.dozing && q.step) { q.step0 = q.step; q.step = null; } }, () => { for (const q of __p.gfx().sets) if (q.step0) { q.step = q.step0; q.step0 = null; } }],
      // (the most that gluing loose pieces could save: none of them is drawn at all)
      noloose: [() => { const R = __p.gfx().renderer, o0 = (R.rbd0 = R.renderBufferDirect); R.renderBufferDirect = function (c, sc, g, m, o, gr) { if (!o.isInstancedMesh && !m.transparent && (m.isMeshStandardMaterial || m.isMeshDepthMaterial) && !o.isSkinnedMesh && g.attributes.position.count < 1500) return; return o0.call(this, c, sc, g, m, o, gr); }; }, () => { const R = __p.gfx().renderer; R.renderBufferDirect = R.rbd0; }],
      // (glued pieces gone past one by one again: still.js, glueAside)
      noaside: [() => (__p.gfx().aside.on = false), () => (__p.gfx().aside.on = true)],
      // (the soft focus from half as many samples)
      blur12: [() => { const p = __p.gfx().post; p.taps0 = [p.defines.TAPS, p.fragmentShader]; p.defines.TAPS = 12; p.fragmentShader = p.fragmentShader.replace('/24.)', '/12.)'); p.needsUpdate = true; }, () => { const p = __p.gfx().post; [p.defines.TAPS, p.fragmentShader] = p.taps0; p.needsUpdate = true; }],
      noscene: [() => { for (const c of g.scene.children) c.layers && c.isGroup; g.scene.visible = false; }, () => (g.scene.visible = true)]
    };
    for (const name of list) {
      const x = S[name]; if (!x) { post('no stretch called ' + name); continue; }
      x[0](); await sleep(1500); const f = frames, t = performance.now();
      post('MARK ' + name); await sleep(SECS * 1000); post(`END ${((frames - f) * 1000 / (performance.now() - t)).toFixed(0)} fps`);
      x[1](); await sleep(500);
    }
    post('DONE');
  };
  setInterval(() => { if (Q.has('beat')) post(`${(performance.now() / 1000).toFixed(0)} s: ${n} refreshes, ${frames} frames, ${document.visibilityState}`); }, 2000);
  run();
})();
