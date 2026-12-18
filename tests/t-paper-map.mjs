// An island seen from straight above, north up, for designing its layout (Oscar, 2026-12-01: "the paths sometimes feel
// random. the placement of the patches of grass or flower beds feels random"). For every set in SETS it keeps:
//   tmp-shots/map-<set>.png         the island from above with a grid in the world's measure (to scribble on)
//   tmp-shots/map-<set>-labels.png  the same with what lies where: floors and their heights, flat card (paths, beds,
//                                   patches) numbered, trees, figures, named places, camera zones, doors
//   tmp-shots/map-<set>.json        all of that as data
// and prints what runs into each other: flat pieces of card on one level that partly overlap (a pasture over a bed), and
// trees, figures and props that stand against higher ground (a tree in the mountain).
//   SERVE=8879 PORT=9479 SETS=wei node cdp.mjs tests/t-paper-map.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const sets = (process.env.SETS || 'wei').split(',');
  for (const name of sets) {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1100, deviceScaleFactor: 1, mobile: false });
    await t.go(`http://127.0.0.1:${port}/game/?set=${name}&dof=0`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
    for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
    // fit the window to the island first, then look
    const box = await t.ev('__p.map(true)');
    if (typeof box === 'string') {
      console.log('map failed', box);
      continue;
    }
    const [x0, z0, x1, z1] = box.box,
      W = 1600,
      H = Math.round((W * (z1 - z0 + 6)) / (x1 - x0 + 6));
    await t.send('Emulation.setDeviceMetricsOverride', { width: W, height: Math.min(H, 2400), deviceScaleFactor: 1, mobile: false });
    await t.sleep(600);
    const M = await t.ev('__p.map(true)');
    // the girl and her unicorn out of the way, in a corner of the sea
    // (AT=<place>: stand her there first, for what only shows while she is near, such as the candy island's clearing)
    const at = (M.places && (M.places[process.env.AT] || Object.values(M.places)[0])) || [0, 0];
    await t.ev(`__p.placeAt(${at.join(',')})`);
    await t.sleep(1500);
    await t.ev(`(${hideUi.toString()})()`);
    await t.ev(`(${overlay.toString()})(${JSON.stringify(M)}, false)`);
    await t.sleep(400);
    await t.shot(`tmp-shots/map-${name}.png`);
    const bad = report(M);
    await t.ev(`(${overlay.toString()})(${JSON.stringify(M)}, ${JSON.stringify(bad)})`);
    await t.sleep(400);
    await t.shot(`tmp-shots/map-${name}-labels.png`);
    fs.writeFileSync(`tmp-shots/map-${name}.json`, JSON.stringify(M, null, 1));
    console.log('kept tmp-shots/map-' + name + '.png and -labels.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 3)));
}

// everything of the game's own on the screen but its picture goes
function hideUi() {
  const cv = document.querySelector('canvas');
  for (const el of document.body.querySelectorAll('*')) {
    if (el === cv || el.contains(cv) || el.id === 'mapov') continue;
    if (el.closest && el.closest('#mapov')) continue;
    el.style.visibility = 'hidden';
  }
  cv.style.visibility = 'visible';
}

// an svg over the picture: a grid every 5 steps with its numbers, and (labels) what lies where; labels.slabs: the flat
// pieces the report named (numbered, in red), labels.spots: things that stand against higher ground (red rings)
function overlay(M, labels) {
  document.getElementById('mapov')?.remove();
  const cw = innerWidth,
    ch = innerHeight,
    V = M.view,
    px = x => ((x - V.x) / V.w) * cw,
    pz = z => ((z - V.z) / V.h) * ch,
    k = cw / V.w,
    NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.id = 'mapov';
  svg.setAttribute('width', cw);
  svg.setAttribute('height', ch);
  svg.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;visibility:visible';
  const el = (tag, at, text) => {
    const e = document.createElementNS(NS, tag);
    for (const [a, b] of Object.entries(at)) e.setAttribute(a, b);
    if (text !== undefined) e.textContent = text;
    svg.appendChild(e);
    return e;
  };
  const poly = (pts, at) => el('polygon', { points: pts.map(([x, z]) => px(x) + ',' + pz(z)).join(' '), ...at });
  const label = (x, z, s, col = '#222', size = 13, bold = false) => {
    return el('text', { x: px(x), y: pz(z), 'font-size': size, 'font-family': 'ui-rounded,system-ui,sans-serif', 'font-weight': bold ? 700 : 500, fill: col, stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, s);
  };
  // the grid, in the world's measure
  const g0x = Math.ceil(V.x / 5) * 5,
    g0z = Math.ceil(V.z / 5) * 5;
  for (let x = g0x; x < V.x + V.w; x += 5) {
    el('line', { x1: px(x), y1: 0, x2: px(x), y2: ch, stroke: x % 10 ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.25)', 'stroke-width': 1 });
    label(x, V.z + 0.6, String(x), '#555', 12);
  }
  for (let z = g0z; z < V.z + V.h; z += 5) {
    el('line', { x1: 0, y1: pz(z), x2: cw, y2: pz(z), stroke: z % 10 ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.25)', 'stroke-width': 1 });
    label(V.x + 0.8, z, String(z), '#555', 12);
  }
  label(V.x + V.w / 2, V.z + 1.6, 'N  ↑   ' + M.set, '#333', 16, true);
  if (labels) {
    // camera zones and doors
    for (const s of M.shots) {
      const [a, b, c, d] = s.zone;
      el('rect', { x: px(a), y: pz(b), width: (c - a) * k, height: (d - b) * k, fill: 'rgba(140,80,200,.06)', stroke: '#8a50c8', 'stroke-dasharray': '6 4', 'stroke-width': 1.5 });
      label(a + 0.3, b + 0.35, '📷 ' + (s.name || ''), '#6a3aa8', 11).setAttribute('text-anchor', 'start');
    }
    for (const d of M.doors) {
      if (!d.zone) continue;
      const [a, b, c, e] = d.zone;
      el('rect', { x: px(Math.min(a, c)), y: pz(Math.min(b, e)), width: Math.abs(c - a) * k, height: Math.abs(e - b) * k, fill: 'rgba(240,140,40,.25)', stroke: '#e08020', 'stroke-width': 1.5 });
      label((a + c) / 2, (b + e) / 2, '🚪' + d.name, '#a05010', 11);
    }
    // the floors: where she can walk, at which height
    for (const f of M.floors) {
      if (f.pts) poly(f.pts, { fill: 'none', stroke: f.swim ? '#1f7fb0' : '#333', 'stroke-width': 1.2, 'stroke-dasharray': f.swim ? '2 3' : '8 4' });
    }
    // flat card, numbered (the report names them by number)
    M.slabs.forEach((s, i) => {
      const hit = labels.slabs.includes(i);
      poly(s.pts, { fill: 'none', stroke: hit ? '#e0201a' : 'rgba(0,0,0,.35)', 'stroke-width': hit ? 2.5 : 0.7 });
      if (!hit) return;
      let cx = 0,
        cz = 0;
      for (const [x, z] of s.pts) {
        cx += x;
        cz += z;
      }
      label(cx / s.pts.length, cz / s.pts.length, '#' + i, '#c01010', 12, true);
    });
    for (const [x, z] of labels.spots) el('circle', { cx: px(x), cy: pz(z), r: 14, fill: 'none', stroke: '#e0201a', 'stroke-width': 3 });
    for (const tr of M.trees) {
      el('circle', { cx: px(tr.x), cy: pz(tr.z), r: 0.35 * k, fill: 'rgba(40,120,40,.55)', stroke: '#1d5a1d', 'stroke-width': 1.5 });
    }
    for (const o of M.solids) {
      if (o.r !== undefined) {
        el('circle', { cx: px(o.x), cy: pz(o.z), r: Math.max(2, o.r * k), fill: 'none', stroke: '#7a5a3a', 'stroke-width': 1.2 });
        continue;
      }
      if (o.hx !== undefined) el('rect', { x: px(o.x - o.hx), y: pz(o.z - o.hz), width: 2 * o.hx * k, height: 2 * o.hz * k, fill: 'rgba(120,90,60,.18)', stroke: '#7a5a3a', 'stroke-width': 1 });
    }
    for (const f of M.figs) {
      if (!f.shown) continue;
      el('circle', { cx: px(f.x), cy: pz(f.z), r: 4, fill: '#d0306a' });
      label(f.x, f.z + 0.55, f.name, '#a01a4a', 11);
    }
    for (const [n, [x, z]] of Object.entries(M.places || {})) {
      el('circle', { cx: px(x), cy: pz(z), r: 6, fill: '#1f6fd0', stroke: '#fff', 'stroke-width': 2 });
      label(x, z - 0.6, n, '#1a50a0', 13, true);
    }
  }
  document.body.appendChild(svg);
}

// what runs into each other, read from the data
function report(M) {
  const inPoly = (pts, x, z) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, zi] = pts[i],
        [xj, zj] = pts[j];
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  const bb = pts => {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, z] of pts) {
      a = Math.min(a, x);
      b = Math.min(b, z);
      c = Math.max(c, x);
      d = Math.max(d, z);
    }
    return [a, b, c, d];
  };
  const S = M.slabs.map((s, i) => ({ ...s, i, bb: bb(s.pts) })),
    st = 0.1,
    out = [],
    bad = { slabs: [], spots: [] };
  const area = s => {
    let n = 0;
    for (let x = s.bb[0]; x < s.bb[2]; x += st) for (let z = s.bb[1]; z < s.bb[3]; z += st) if (inPoly(s.pts, x, z)) n++;
    return n * st * st;
  };
  // a ribbon (a path, its edge) is long and thin: ribbons meeting each other are a path's own joins, not a clash
  for (const s of S) {
    s.area = area(s);
    let per = 0;
    for (let i = 0; i < s.pts.length; i++) {
      const [a, b] = s.pts[i],
        [c, d] = s.pts[(i + 1) % s.pts.length];
      per += Math.hypot(c - a, d - b);
    }
    s.ribbon = (per * per) / Math.max(s.area, 0.01) > 40;
  }
  for (let i = 0; i < S.length; i++)
    for (let j = i + 1; j < S.length; j++) {
      const a = S[i],
        b = S[j];
      if (Math.abs(a.top - b.top) > 0.15 || (a.ribbon && b.ribbon) || a.col === b.col || a.area > 150 || b.area > 150) continue;
      const x0 = Math.max(a.bb[0], b.bb[0]), z0 = Math.max(a.bb[1], b.bb[1]), x1 = Math.min(a.bb[2], b.bb[2]), z1 = Math.min(a.bb[3], b.bb[3]);
      if (x0 >= x1 || z0 >= z1) continue;
      let n = 0, sx = 0, sz = 0;
      for (let x = x0; x < x1; x += st)
        for (let z = z0; z < z1; z += st)
          if (inPoly(a.pts, x, z) && inPoly(b.pts, x, z)) {
            n++;
            sx += x;
            sz += z;
          }
      const I = n * st * st;
      if (I < 0.08 || I > 0.9 * Math.min(a.area, b.area)) continue;
      bad.slabs.push(a.i, b.i);
      out.push(`overlap  #${a.i} (${a.col}${a.ribbon ? ' path' : ''}) and #${b.i} (${b.col}${b.ribbon ? ' path' : ''}) partly over each other, ${I.toFixed(1)} m² round (${(sx / n).toFixed(1)}, ${(sz / n).toFixed(1)})`);
    }
  // standing things against higher ground
  const groundAt = (x, z) => {
    let h = -9;
    for (const s of S) if (s.top > h && x >= s.bb[0] && x <= s.bb[2] && z >= s.bb[1] && z <= s.bb[3] && inPoly(s.pts, x, z)) h = s.top;
    return h;
  };
  const stand = [
    ...M.trees.map(t => ['tree', t.x, t.z, 0.45]),
    ...M.figs.filter(f => f.shown).map(f => ['figure ' + f.name, f.x, f.z, 0.3]),
    ...M.solids.filter(o => o.r !== undefined && !M.trees.some(t => Math.abs(t.x - o.x) < 0.01 && Math.abs(t.z - o.z) < 0.01)).map(o => ['prop', o.x, o.z, o.r])
  ];
  for (const [what, x, z, r] of stand) {
    const h = groundAt(x, z);
    for (let a = 0; a < 12; a++) {
      const qx = x + Math.cos((a * Math.PI) / 6) * r,
        qz = z + Math.sin((a * Math.PI) / 6) * r,
        q = groundAt(qx, qz);
      if (q > h + 0.3) {
        bad.spots.push([x, z]);
        out.push(`against  ${what} at (${x.toFixed(1)}, ${z.toFixed(1)}) stands against ground ${(q - h).toFixed(1)} higher`);
        break;
      }
    }
  }
  console.log(`--- ${M.set}: ${M.slabs.length} flat pieces, ${M.trees.length} trees, ${M.figs.length} figures; ${out.length} things run into each other ---`);
  for (const l of out) console.log(l);
  return bad;
}
