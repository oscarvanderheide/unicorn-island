// the whole parrot-and-oar scene as a video at real speed (the steal, the drag, the copying game on the drums, the oar flown back): SERVE=8766 node cdp.mjs tests/t-paper-parrotoar.mjs, then the ffmpeg line it prints
export default async function (t) {
  const fs = await import('node:fs'), dir = 'tests/tmp/film'; fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:8766/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint("Candy island: the parrot and the drums")`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  const shots = []; let rec = true;
  const recorder = (async () => { let n = 0; while (rec) { const r = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); if (!r.result) continue; const f = `${dir}/f${String(n++).padStart(4, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); shots.push([f, Date.now()]); } })();
  const mode = () => t.ev(`__p.toy('papegaairiem').mode`);
  await t.sleep(1500); console.log('waits till she is near the boat:', !(await mode())); await t.ev(`__p.tap('boot')`);   // she walks to the boat: then it starts
  for (let i = 0; i < 300 && (await mode()) !== 'band'; i++) await t.sleep(100);
  await t.sleep(4000);   // it bangs away on its own
  await t.ev(`__p.walkTo(...__p.places().drums)`); await t.sleep(2500); await t.ev(`__p.tap('papegaai')`); await t.sleep(2500);   // she goes to the drums, taps the parrot (she walks in front of the drums): it plays a tune, she copies it (3, 4, then 5 drums)
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 150 && (await t.ev(`__p.toy('papegaairiem').game`)) !== 'listen'; i++) await t.sleep(100);
    for (const i of await t.ev(`__p.toy('papegaairiem').tune`)) { await t.ev(`__p.tap('trommel${i}')`); await t.sleep(450); }
    await t.sleep(700);
  }
  for (let i = 0; i < 200 && (await mode()); i++) await t.sleep(100); await t.sleep(1500);
  rec = false; await recorder;
  const lines = shots.map(([f, at], i) => `file '${f.split('/').pop()}'\nduration ${(((shots[i + 1] || [0, at + 100])[1] - at) / 1000).toFixed(3)}`);
  fs.writeFileSync(`${dir}/list.txt`, lines.join('\n') + `\nfile '${shots.at(-1)[0].split('/').pop()}'\n`);
  console.log('frames', shots.length, 'secs', ((shots.at(-1)[1] - shots[0][1]) / 1000).toFixed(1), JSON.stringify(await t.ev(`({ p: __p.toy('papegaairiem'), boat: __p.toy('boot').oars })`)));   // (p.worst: per part of the film, the grip's gap to beak or toes (0) and the oar's least clearance (>= .02))
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
