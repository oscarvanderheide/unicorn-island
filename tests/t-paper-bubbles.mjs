// Every thought bubble of the game on one sheet, to see that each picture is inside its cloud. It also says which ones
// would stick out if they were placed by their declared w and h alone.
//   PICS=1200 node cdp.mjs tests/t-paper-bubbles.mjs      tmp-shots/bubbles.png
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(3000);
  const r = await t.ev(`(async () => {
    const B = await import('./bubble.js'), { cutout } = await import('./cut.js'), { PROPS3 } = await import('./people3.js');
    const seen = new Map(), cards = [], stuck = [];
    for (const [name, { spec, frame, live }] of B.BUBBLES) {
      const frames = live ? [...Array(spec.frames).keys()] : [frame];
      let ids = seen.get(spec.draw);
      if (!ids) seen.set(spec.draw, (ids = new Set()));
      if (ids.has(frames.join())) continue;
      ids.add(frames.join());
      if (B.fitInCloud(spec, frames).stuck) stuck.push(name);
      // (a moving picture: three of its frames)
      const show = live && spec.film ? [...new Set([spec.film[0], spec.film[spec.film.length >> 1], spec.film.at(-1)])] : live ? [frames.at(-1)] : frames;
      const c = B.thought(spec, frame, 1, false, true, live);
      for (const f of show) cards.push([name, c.w, c.h, g => c.draw(g, f)]);
    }
    const cat = Object.values(PROPS3).find(p => p.draw && p.draw.name === 'drawKattengedachte');
    if (cat) cards.push(['kattengedachte', cat.w, cat.h, g => cat.draw(g, 0)]);
    const cols = 9, cw = 133, ch = 128, out = document.createElement('canvas');
    out.width = cols * cw; out.height = Math.ceil(cards.length / cols) * ch;
    const g = out.getContext('2d');
    g.fillStyle = '#6f8f9a'; g.fillRect(0, 0, out.width, out.height);
    cards.forEach(([name, w, h, draw], i) => {
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch, k = Math.min(cw / w, (ch - 12) / h);
      g.drawImage(cutout(w, h, draw, null, 2, 4), x, y, w * k, h * k);
      g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText(name, x + 4, y + ch - 3);
    });
    out.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
    document.body.append(out);
    return { n: B.BUBBLES.size, cards: cards.length, w: out.width, h: out.height, stuck, names: [...B.BUBBLES.keys()] };
  })()`);
  console.log(JSON.stringify(r));
  await t.send('Emulation.setDeviceMetricsOverride', { width: r.w, height: r.h, deviceScaleFactor: 1, mobile: false });
  await t.sleep(1500);
  await t.shot('tmp-shots/bubbles.png');
}
