// The village's letters thread, start to end: blow the postman's letters away, find each, bring it to its door, and the
// cap is hers. Also shots of the windows, the window lady and the cat. Waits on state (slow machines). SKIP=shots
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const bad = [], ok = m => console.log('ok', m), no = m => (bad.push(m), console.log('BAD', m));
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const until = async (js, secs, what) => {
    for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); }
    no('timed out: ' + what); return false;
  };
  const st = () => t.ev(`__p.toy('postbode')`);
  console.log('start', JSON.stringify(await st()));
  const P = await t.ev(`__p.places('dorp')`);
  if (!process.env.SKIP) {
    await t.ev(`__p.placeAt(${P.square[0]}, ${P.square[1]})`); await t.sleep(6000);
    await t.shot('tmp-shots/post-square.png');
  }
  await t.ev(`__p.toyDo('postbode', 'tap')`);
  await until(`__p.toy('postbode').letters.every(l => l[0] === 'lie' || l[0] === 'high')`, 60, 'letters landed');
  const s0 = await st(); console.log('landed', JSON.stringify(s0.letters));
  const doors = { 0: 'muzikant', 1: 'raam', 2: 'oma', 3: 'shed', 4: 'home' };
  for (let i = 0; i < 5; i++) {
    const [mode, x, z] = (await st()).letters[i];
    await t.ev(`__p.placeAt(${x + 1.2}, ${z + 0.6})`); await t.sleep(4000);
    if (!process.env.SKIP) await t.shot(`tmp-shots/post-letter${i}.png`);
    if (mode === 'high') {
      await t.ev(`__p.toyDo('postbode', 'tapLetter', ${i})`);
      await until(`__p.toy('postbode').letters[${i}][0] === 'lie'`, 20, 'letter ' + i + ' fell');
    }
    await t.ev(`__p.toyDo('postbode', 'tapLetter', ${i})`);
    if (!(await until(`__p.toy('postbode').held === ${i}`, 90, 'picked up ' + i))) continue;
    // a wrong door first (knock), then the right one
    if (i === 1) {
      await t.ev(`__p.toyDo('postbode', 'tapHouse', 'oma')`); await t.sleep(8000);
      if ((await st()).held === 1) ok('wrong door kept the letter'); else no('wrong door took it');
    }
    await t.ev(`__p.toyDo('postbode', 'tapHouse', '${doors[i]}')`);
    await until(`__p.toy('postbode').got.includes(${i})`, 120, 'delivered ' + i);
    if (!process.env.SKIP) { await t.sleep(800); await t.shot(`tmp-shots/post-door${i}.png`); }
  }
  if (await until(`__p.toy('postbode').cap`, 120, 'cap')) ok('cap given');
  await t.sleep(2500);
  await t.shot('tmp-shots/post-cap.png');
  const worn = await t.ev(`JSON.stringify(localStorage).includes('pet')`);
  if (worn) ok('pet in the save'); else no('pet not in the save');
  console.log('end', JSON.stringify(await st()));
  console.log('bad', JSON.stringify(bad));
}
