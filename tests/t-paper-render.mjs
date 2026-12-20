// SERVE=8894 PORT=9494 node cdp.mjs tests/t-paper-render.mjs
// FINE=1 compares quality settings. MERGE=1 isolates water draw calls and combined variants.
// SETS=dorp selects a scene. GPU=1 also prints experimental Chrome timer queries, which can
// overcount overlapping work on Metal. Use synchronized elapsed times for comparisons.
// Replay a fixed view above the display's refresh limit. One readback per batch waits for
// WebGL to finish. Times include CPU submission and GPU work, which can overlap.
import assert from 'node:assert/strict';

async function setup() {
  const { THREE } = await import('./kit.js');
  const { renderer: r, scene, camera } = __p.dbg;
  const gl = r.getContext(),
    render = r.render;
  let rt, screen, eye;
  await new Promise(done => {
    r.render = function (s, c) {
      if (s === scene) rt = r.getRenderTarget();
      else if (rt) {
        screen = s;
        eye = c;
        r.render = render;
        window.frozen = true;
        done();
      }
      return render.call(r, s, c);
    };
  });
  const quad = screen.children[0],
    base = quad.material,
    u = base.uniforms;
  const { width: w, height: h } = rt;
  const shader = source => {
    const m = new THREE.ShaderMaterial({
      vertexShader: base.vertexShader,
      defines: base.defines,
      depthTest: false,
      depthWrite: false
    });
    m.uniforms = u;
    m.fragmentShader = source;
    return m;
  };
  const noFilm = shader(
    base.fragmentShader.replace(
      /bl=max\(textureLod[\s\S]*?gl_FragColor=vec4\(o,1\.\);/,
      'gl_FragColor=vec4(srgb(aces(col*1.05)),1.);'
    )
  );
  const noGlow = shader(base.fragmentShader.replace(/bl=max\(textureLod.*?;/, ''));
  const noGrade = shader(
    base.fragmentShader.replace(
      /float l=dot\(col,[\s\S]*?gl_FragColor=vec4\(o,1\.\);/,
      'gl_FragColor=vec4(srgb(col),1.);'
    )
  );
  const plain = shader(
    base.fragmentShader.replace(
      /void main\(\)\{[\s\S]*/,
      'void main(){gl_FragColor=vec4(srgb(aces(texture2D(tColor,vUv).rgb*1.05)),1.);}'
    )
  );
  function fewerTaps(n) {
    const m = shader(base.fragmentShader.replace('/24.', '/' + n + '.'));
    m.defines = { TAPS: n };
    return m;
  }
  const taps16 = fewerTaps(16),
    taps12 = fewerTaps(12);
  const dof = u.dof.value,
    dpr = r.getPixelRatio();
  const targets = {};
  for (const [name, scale, samples] of [
    ['2MP', Math.sqrt(2 / 3), 4],
    ['1.5MP', Math.sqrt(0.5), 4],
    ['noMSAA', 1, 0],
    ['msaa2', 1, 2]
  ]) {
    const x = Math.floor(1470 * dpr * scale),
      y = Math.floor(900 * dpr * scale);
    const target = new THREE.WebGLRenderTarget(x, y, {
      type: rt.texture.type,
      samples,
      depthTexture: new THREE.DepthTexture(x, y)
    });
    target.depthTexture.type = THREE.UnsignedIntType;
    target.texture.generateMipmaps = true;
    target.texture.minFilter = THREE.LinearMipmapLinearFilter;
    targets[name] = { target, scale };
  }
  const meshes = [],
    lights = [];
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  );
  const box = new THREE.Box3(),
    pt = new THREE.Vector3();
  scene.traverseVisible(o => {
    if (o.isLight && o.castShadow) lights.push(o);
    if (!o.isMesh || !['baked', 'sea'].includes(o.parent.name) || o.geometry.index) return;
    const g = o.geometry,
      attrs = Object.values(g.attributes);
    if (attrs.some(a => !a.isBufferAttribute || a.isInterleavedBuffer)) return;
    // Merge only bit-identical vertices including normals, UVs and colours. Preserve face order.
    const map = new Map(),
      ids = [],
      keep = [];
    const bits = attrs.map(a => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length));
    for (let i = 0; i < g.attributes.position.count; i++) {
      let key = '';
      for (let j = 0; j < attrs.length; j++) {
        const n = attrs[j].itemSize;
        for (let k = 0; k < n; k++) key += bits[j][i * n + k] + ',';
      }
      if (!map.has(key)) {
        map.set(key, keep.length);
        keep.push(i);
      }
      ids.push(map.get(key));
    }
    const indexed = new THREE.BufferGeometry();
    for (const [key, a] of Object.entries(g.attributes)) {
      const n = a.itemSize,
        out = new Float32Array(keep.length * n);
      keep.forEach((v, i) => {
        for (let j = 0; j < n; j++) out[i * n + j] = a.array[v * n + j];
      });
      indexed.setAttribute(key, new THREE.BufferAttribute(out, n));
    }
    indexed.setIndex(ids);
    // Upper bound for finer sea culling: build a fixed-view index outside the timed loop.
    let culled = indexed;
    if (o.parent.name === 'sea') {
      const visible = [];
      const p = g.attributes.position;
      for (let i = 0; i < ids.length; i += 192) {
        const end = Math.min(i + 192, ids.length);
        box.makeEmpty();
        for (let j = i; j < end; j++) box.expandByPoint(pt.fromBufferAttribute(p, j));
        if (frustum.intersectsBox(box.applyMatrix4(o.matrixWorld).expandByScalar(0.6)))
          visible.push(...ids.slice(i, end));
      }
      culled = indexed.clone();
      culled.setIndex(visible);
    }
    meshes.push({ o, g, indexed, culled });
  });
  // Same visible water, drawn in one batch per material. Fixed view only.
  const sea = meshes.filter(({ o }) => o.parent.name === 'sea');
  const batches = [];
  for (const mat of new Set(sea.map(({ o }) => o.material))) {
    const parts = sea.filter(({ o }) => o.material === mat);
    const merged = new THREE.BufferGeometry(),
      first = parts[0].o;
    for (const [key, a] of Object.entries(first.geometry.attributes)) {
      const out = new Float32Array(parts.reduce((n, { g }) => n + g.attributes[key].array.length, 0));
      let i = 0;
      for (const { g } of parts) {
        const data = g.attributes[key].array;
        out.set(data, i);
        i += data.length;
      }
      merged.setAttribute(key, new THREE.BufferAttribute(out, a.itemSize));
    }
    const mesh = new THREE.Mesh(merged, mat);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.visible = false;
    first.parent.add(mesh);
    batches.push(mesh);
  }
  const sync = (x = 1, y = 1) => {
    const bytes = new Uint8Array(x * y * 4);
    gl.readPixels(0, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    return bytes;
  };
  function configure(mode) {
    const { target, scale } = targets[mode === 'lighter' ? 'msaa2' : mode] || { target: rt, scale: 1 };
    if (r.getPixelRatio() !== dpr * scale) r.setPixelRatio(dpr * scale);
    u.res.value.set(target.width, target.height);
    u.dof.value = mode === 'noBlur' ? 0 : dof * scale;
    u.tColor.value = target.texture;
    u.tDepth.value = target.depthTexture;
    quad.material = { noFilm, noGlow, noGrade, plain, taps16, taps12, lighter: taps16 }[mode] || base;
    r.shadowMap.autoUpdate = mode !== 'reuseShadow';
    for (const l of lights) l.castShadow = mode !== 'noShadow';
    for (const { o } of sea) o.visible = mode !== 'merged';
    for (const mesh of batches) mesh.visible = mode === 'merged';
    for (const { o, g, indexed, culled } of meshes) {
      o.geometry = mode === 'indexed' ? indexed : mode === 'cull' ? culled : g;
      g.setDrawRange(0, mode === 'halfTriangles' ? 3 * Math.floor(g.attributes.position.count / 6) : Infinity);
    }
    return () => {
      r.info.reset();
      r.setRenderTarget(target);
      r.render(scene, camera);
      r.setRenderTarget(null);
      r.render(screen, eye);
    };
  }
  const ext = window.measureGpu && gl.getExtension('EXT_disjoint_timer_query_webgl2');
  window.batch = async (mode, n) => {
    const draw = configure(mode);
    draw();
    sync();
    const query = ext && gl.createQuery();
    if (ext) gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
    const t = performance.now();
    for (let i = 0; i < n; i++) draw();
    if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT);
    sync();
    const ms = (performance.now() - t) / n;
    const err = gl.getError();
    if (err || gl.isContextLost()) throw Error(mode + ' WebGL failure ' + err);
    let gpu;
    if (ext) {
      for (let i = 0; i < 20 && !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE); i++)
        await new Promise(resolve => setTimeout(resolve, 1));
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE))
        gpu = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6 / n;
      gl.deleteQuery(query);
    }
    return { ms, gpu, calls: r.info.render.calls, tris: r.info.render.triangles };
  };
  window.diff = mode => {
    configure('base')();
    const a = sync(w, h);
    configure(mode)();
    const b = sync(w, h);
    let count = 0,
      max = 0,
      over = 0,
      sum = 0;
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (d) count++;
      if (d > 3) over++;
      sum += d;
      max = Math.max(d, max);
    }
    return { count, max, over3pct: +((100 * over) / (w * h)).toFixed(3), avgMax: +(sum / (w * h)).toFixed(3) };
  };
  return {
    w,
    h,
    dof,
    lights: lights.length,
    meshes: meshes.length,
    timer: !!gl.getExtension('EXT_disjoint_timer_query_webgl2')
  };
}

export default async function (t) {
  await t.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
    window.measureGpu = ${!!process.env.GPU};
    const nextFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = fn => nextFrame(ts => { if (!window.frozen) fn(ts); });
  `
  });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1470, height: 900, deviceScaleFactor: 2, mobile: false });
  for (const name of (process.env.SETS || 'dorp,wei').split(',')) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=${name}&px=3`);
    for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
    await t.sleep(4000);
    const info = await t.ev('(' + setup.toString() + ')()');
    console.log(name, info);
    assert(info.w);
    const modes = process.env.MERGE
      ? ['base', 'merged', 'lighter', 'cull', 'indexed', 'msaa2']
      : process.env.FINE
        ? ['base', 'msaa2', 'taps16', 'taps12', 'cull', 'indexed', 'noMSAA']
        : [
            'base',
            'noShadow',
            'reuseShadow',
            'noBlur',
            'noFilm',
            'noGrade',
            'noGlow',
            'plain',
            'halfTriangles',
            'indexed',
            '2MP',
            '1.5MP',
            'noMSAA'
          ];
    const times = {},
      gpu = {};
    for (const mode of modes) {
      const sample = await t.ev(`batch('${mode}',3)`);
      assert(sample.ms, String(sample));
      times[mode] = [];
      gpu[mode] = [];
      console.log(mode, sample.calls, sample.tris, sample.ms.toFixed(2));
    }
    for (const mode of process.env.FINE || process.env.MERGE ? modes : ['base', 'indexed', 'reuseShadow'])
      console.log('pixel diff', mode, await t.ev(`diff('${mode}')`));
    const median = a => [...a].sort((a, b) => a - b)[Math.floor(a.length / 2)];
    for (let round = 0; round < 7; round++) {
      for (let i = 0; i < modes.length; i++) {
        const mode = modes[(i * 5 + round * 3) % modes.length];
        const sample = await t.ev(`batch('${mode}',10)`);
        assert(sample.ms, String(sample));
        times[mode].push(sample.ms);
        if (sample.gpu) gpu[mode].push(sample.gpu);
      }
    }
    for (const [mode, series] of Object.entries(times))
      console.log(
        name,
        mode,
        median(series).toFixed(2),
        ...(gpu[mode].length ? ['GPU', median(gpu[mode]).toFixed(2)] : []),
        series.map(x => +x.toFixed(2)).join(' ')
      );
  }
}
