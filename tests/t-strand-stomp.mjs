// The dance at the beach bar on its recording (Sand Stomp): every picture the game shows is written down, with where the song is, for
// long enough to go round its seam. Are their arms out on each beat, in the middle between two, does nobody jump at the seam, and
// where does the first drum fall in the file as this browser unpacks it? At normal speed, or the song runs ahead of the game. SPEED=1
import { film } from './film.mjs';
export default async function (t) {
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (js, s) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(js)) return true; await t.sleep(200); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await until('!!window.__p && !!__p.places', 20);
  const p = await t.ev(`__p.places('strand').club`);
  await t.ev(`__p.placeAt(${p[0]}, ${p[1] + 0.6})`); await t.sleep(1000);
  await t.click(375, 290); await t.sleep(600);
  await t.ev(`window.__first = (async () => {
    const b = await new OfflineAudioContext(2, 1, 32000).decodeAudioData(await (await fetch('./music/sandstomp.m4a')).arrayBuffer());
    const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.1) i++; return [i / 32000, b.duration]; })().then(v => (window.__onset = v))`);
  await t.ev(`__p.tap('gitarist')`);
  ok(await until(`!!__p.toy('club').party`, 8), 'the party begins');
  await t.ev(`window.__log = []; window.__feel = []; (function f() { const c = __p.toy('club').party; if (c) __feel.push([__p.info().pose === 'floss', c.sister === 'floss', c.heard]); if (c) __log.push([performance.now() / 1000, c.at, c.beat, c.own, ...c.frames]); window.__stop || requestAnimationFrame(f); })()`);
  // (how she, and everybody, comes into it: a picture every third of a beat, and who stands how)
  const reel = await film(t, { every: 0.2, n: 32, crop: [225, 40, 330, 170], cols: 4, scale: 1, info: `(c => c ? c.heard.toFixed(1) : '')(__p.toy('club').party)` });
  ok(await until(`__p.toy('club').party?.sister === 'floss'`, 14), 'her sister dances too');
  await reel.save('tmp-shots/stomp-feel.jpg');
  const began = i => `(l => l.find(r => r[${i}])?.[2])(__feel)`;
  const [hers, sis] = [await t.ev(began(0)), await t.ev(began(1))];
  ok(Math.abs(hers - 8) < 0.15 && sis % 4 < 0.15, `she begins at beat ${hers}, her sister at ${sis}`);
  await t.ev(`window.__log = []; 1`);
  for (let i = 0; i < 6; i++) { await t.shot(`tmp-shots/stomp-${i}.png`); await t.sleep(90); }
  await t.ev(`__p.tap('gitarist')`); await t.sleep(300); await t.ev(`__p.tap('gitarist')`);
  await until(`(l => l.length > 2 && l.some((r, i) => i && l[i - 1][2] - r[2] > 20))(__log)`, 35); await t.sleep(1500);
  const L = await t.ev('(window.__stop = 1, __log)');
  ok(L.length > 100 && L.every(r => r[3] === false && r[1] !== null), `the song itself drives it (${L.length} pictures, ${(L.length / (L.at(-1)[0] - L[0][0])).toFixed(0)} a second)`);
  // (drawings 1 and 2: arms out to one side, on the beat; 5 and 6: to the other, halfway to the next)
  const wrong = L.filter(r => { const k = r[2] % 1, near = (a, w) => Math.abs(k - a) < w || Math.abs(k - a - 1) < w; return (near(0, 0.1) && ![1, 2].includes(r[4])) || (near(0.5, 0.1) && ![5, 6].includes(r[4])); });
  ok(!wrong.length, 'arms out on every beat ' + JSON.stringify(wrong.slice(0, 3)));
  ok(L.every(r => { const k = r[2] % 2; return r[6] < 6 || ((k > 0.2 && k < 1.8) || [7, 8].includes(r[6])) && (Math.abs(k - 1) > 0.2 || [11, 12].includes(r[6])); }), 'the two of the bar too, half as fast');
  let back = 0, worst = 0;
  for (let i = 1; i < L.length; i++) { const d = (L[i][2] - L[i - 1][2] + 48) % 48; if (d > 24) back++; else worst = Math.max(worst, d - ((L[i][0] - L[i - 1][0]) * 1.25) / 0.595); }
  const seam = L.findIndex((r, i) => i && L[i - 1][2] - r[2] > 20);
  ok(back === 0, `never back (${back}), biggest jump ahead ${worst.toFixed(3)} beat`);
  ok(seam > 0, 'round the seam: ' + JSON.stringify(L.slice(Math.max(0, seam - 2), seam + 2).map(r => r.slice(1, 5))));
  console.log('one bar:', L.filter(r => r[2] > 8 && r[2] < 10).map(r => r[2].toFixed(2) + ':' + r.slice(4).join('/')).join(' '));
  console.log('first drum, length:', JSON.stringify(await t.ev('__onset')), JSON.stringify(await t.ev('__music()')));
  const c = await t.ev(`(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + r.width * 0.62, r.top + r.height * 0.8]; })()`);
  await t.click(...c); await t.sleep(800);
  ok(!(await t.ev(`__p.toy('club')`)).party && !(await t.ev('__music()')).solo && !(await t.ev('__music()')).loaded.includes('sandstomp'), 'a tap on the sand: over, the song stopped and its memory given back');
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC/i.test(l)).slice(0, 4)));
}
