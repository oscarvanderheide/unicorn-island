// The parrot's feather makes the baby float and think of the witch; the witch tries it: one little wing, and she asks for
// the gull's and the owl's. Records both as videos:   SERVE=8766 node cdp.mjs tests/t-paper-witchtry.mjs   (ONLY=float|try)
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs');
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 10; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(100); } return false; };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), `the story point "${name}"`); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500); };
  const record = (dir) => { fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f); const shots = []; let rec = true;
    const p = (async () => { let n = 0; while (rec) { const r = await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); if (!r.result) { await t.sleep(50); continue; } const f = `f${String(n++).padStart(4, '0')}.jpg`; fs.writeFileSync(`${dir}/${f}`, Buffer.from(r.result.data, 'base64')); shots.push([f, Date.now()]); } })();
    return async () => { rec = false; await p; fs.writeFileSync(`${dir}/list.txt`, shots.map(([f, at], i) => `file '${f}'\nduration ${(((shots[i + 1] || [0, at + 100])[1] - at) / 1000).toFixed(3)}`).join('\n') + `\nfile '${shots.at(-1)[0]}'\n`); console.log(dir, shots.length, 'frames'); }; };
  if (!only || only === 'float') {
    await point('Candy island: the parrot and the drums');
    await t.ev(`__p.gear({ parrotOar: 'back' })`);
    ok((await t.ev(`__p.hint()`)).next === 'papegaai', 'before the parrot\'s feather the next thing is the parrot');
    ok(!(await t.ev(`__p.gear().wingTry`)), 'the gull\'s feather is not wanted yet');
    // the feather as the parrot leaves it: drifting down a few steps from her
    await t.ev(`__p.toyDo('papegaairiem', 'dropFeather')`); await t.sleep(300);
    const f0 = (await t.ev(`__p.fallen()`)).find(o => o.kind === 'veer-papegaai'); await t.sleep(2500);
    const stop = record('tests/tmp/film-float');
    if (f0) await t.ev(`__p.walkTo(${f0.at[0]}, ${f0.at[1]})`);
    ok(await until(`__p.ride().feathers.includes('papegaai')`, 8), 'she walks over the parrot\'s feather: hers');
    ok(await until(`__p.playing()`, 2), 'her baby floats up with it (a little film)');
    ok(await until(`__p.hint().last === 'heks' && __p.hint().on`, 7), 'and thinks of the witch');
    await until(`!__p.playing()`, 6); await t.sleep(800); await stop();
    ok((await t.ev(`__p.hint()`)).next === 'heks', 'the next thing is the witch');
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
  }
  if (!only || only === 'try') {
    await point("The parrot's feather: to the witch");
    const stop = record('tests/tmp/film-try');
    ok(await until(`__p.toy('heks') && __p.toy('heks').mode === 'try'`, 10), 'near the witch with the parrot\'s feather: her try begins: ' + JSON.stringify(await t.ev(`__p.toy('heks')`)));
    await until(`__p.gear().wingTry`, 14); ok(await t.ev(`__p.gear().wingTry`), 'one little wing, a plop, and she asks for the gull\'s and the owl\'s');
    await until(`!__p.playing()`, 8); await t.sleep(1000); await stop();
    ok((await t.ev(`__p.ride().feathers`)).includes('papegaai'), 'the parrot\'s feather is still hers');
    ok(['meeuw', 'uil'].includes((await t.ev(`__p.hint()`)).next), 'the next thing is the gull or the owl: ' + (await t.ev(`__p.hint()`)).next);
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
  }
}
