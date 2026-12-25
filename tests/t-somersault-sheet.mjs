// The somersault on a sheet, without the game: both sisters through one flight, turned as in the air, beside one who stands
// (tmp-shots/somersault.png); OUTFITS=1 the ball in everything the stall sells and every look (tmp-shots/somersault-wear.png).
// It also measures the ball and whether anything sticks out over the edge of her card.
export default async function (t) {
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/people3.html`);
  await t.sleep(1200);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 760, deviceScaleFactor: 2, mobile: false });
  const setup = `const K = await import('./kids.js'), { FIGS } = await import('./figures.js'), { cutout } = await import('./cut.js'), Z = await import('./somersault.js');
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#bcd6dc;width:1400px;position:relative;height:760px;overflow:hidden';
    const put = (who, o, x, y, a, px) => { const f = FIGS[who], c = cutout(f.w, f.h, g => K.drawKid(g, who, o), null, 2), m = K.rolMid(who), k = px / 100;
      c.style.cssText = 'position:absolute;width:' + f.w * k + 'px;left:' + (x - m[0] * k) + 'px;top:' + (y - m[1] * k) + 'px;transform-origin:' + m[0] * k + 'px ' + m[1] * k + 'px;transform:rotate(' + a + 'rad)'; document.body.append(c); return c; };`;
  const sizes = await t.ev(`(async () => { ${setup}
    ['anna', 'fenna'].forEach((who, r) => { const Y = 200 + r * 370; put(who, {}, 60, Y + 50, 0, 62);
      for (let i = 0; i < 12; i++) { const u = i / 11, s = Z.phase(u); put(who, { pose: s.pose }, 165 + i * 105, Y + 60 - 150 * 4 * u * (1 - u), s.turn * Math.PI * 2, 62); } });
    const out = {}; for (const who of ['anna', 'fenna']) for (const pose of ['stand', 'rol1', 'rol2', 'rol3']) { const f = FIGS[who], c = cutout(f.w, f.h, g => K.drawKid(g, who, { pose }), null, 1), d = c.getContext('2d').getImageData(0, 0, f.w, f.h).data;
      let a = 999, b = 0, e = 999, h = 0; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (d[(y * f.w + x) * 4 + 3] > 99) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); h = Math.max(h, y); } out[who + ' ' + pose] = [b - a, h - e]; } return out; })()`);
  console.log(JSON.stringify(sizes));
  await t.sleep(200);
  await t.shot('tmp-shots/somersault.png');
  await t.ev(`(async () => { ${setup} ['anna', 'fenna'].forEach((who, r) => ['up', 'rol1', 'rol2', 'rol3'].forEach((pose, i) => put(who, { pose }, 170 + i * 340, 190 + r * 375, 0, 130))); })()`);
  await t.sleep(200);
  await t.shot('tmp-shots/somersault-big.png');
  if (process.env.OUTFITS) {
    const bad = await t.ev(`(async () => { ${setup} const bad = [], all = [];
      for (const [slot, ids] of Object.entries(K.WEAR)) for (const id of ids) if (slot !== 'hand') all.push({ wear: { [slot]: id } });
      for (const style of K.STYLES) all.push({ look: { style } });
      all.push({ look: { body: 'jongen', style: 'kort' } }, { look: { body: 'jongen', style: 'kort' }, wear: { dress: 'jurkregenboog' } }, { look: { bril: true } }, { wear: { duik: 0 } });
      all.forEach((o, i) => { const who = i % 2 ? 'fenna' : 'anna'; put(who, { ...o, pose: i % 5 === 4 ? 'rol2' : 'rol3' }, 65 + (i % 11) * 126, 85 + Math.floor(i / 11) * 175, 0, 78); });
      for (const who of ['anna', 'fenna']) for (const pose of ['rol1', 'rol2', 'rol3']) for (const o of [...all, ...K.WEAR.head.map(head => ({ wear: { head, back: 'vleugels' } }))]) { const f = FIGS[who], c = cutout(f.w, f.h, g => K.drawKid(g, who, { ...o, pose }), null, 1), d = c.getContext('2d').getImageData(0, 0, f.w, f.h).data;
        let e = 0; for (let x = 0; x < f.w; x++) e += d[x * 4 + 3] + d[((f.h - 1) * f.w + x) * 4 + 3]; for (let y = 0; y < f.h; y++) e += d[y * f.w * 4 + 3] + d[(y * f.w + f.w - 1) * 4 + 3]; if (e) bad.push(who + ' ' + pose + ' ' + JSON.stringify(o)); } return bad; })()`);
    console.log('over the edge of her card:', JSON.stringify(bad));
    await t.sleep(200);
    await t.shot('tmp-shots/somersault-wear.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
