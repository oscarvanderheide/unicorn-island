// The castle island's try-out (game/set-proef*.js), looked at once, lying down. One part a run, two minutes at most:
//   ONLY=vlieg|begin-n|begin-o|begin-z|walk|door|om|king|lake|snails|mattress|wash|pull ...  node cdp.mjs tests/t-proef.mjs       pictures: tmp-shots/proef-<part>-*.png
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), part = process.env.ONLY || 'begin'; fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const deel = { map: 'tuin', vlag: 'tuin', lopen: 'tuin', varken: 'tuin', uitlopen: 'tuin', hangt: 'staat', hangtfeest: 'feest', hangttop: 'top', rond: 'tuin', gras: 'tuin', bel: 'tuin', ramen: 'tuin', begin: 'begin', vlieg: 'vlieg', walk: 'mist', door: 'deur', om: 'om', king: 'om', lake: 'tuin', snails: 'tuin', mattress: 'tuin', wash: 'tuin', pull: 'trek', goud: 'zaal', galerij: 'zaal', keuken: 'zaal', bal: 'zaal', staat: 'staat', feest: 'feest', zaal: 'zaal', toren: 'toren', kantel: 'kantel', schaduw: 'schaduw', top: 'top', vlucht: 'vlucht', thuis: 'thuis', s1: 'begin', s2: 'mist', s3: 'om', s4: 'tuin', s5: 'trek', s6: 'zaal', s7: 'toren', s8: 'kantel', s9: 'schaduw', s10: 'top' }[part.split('-')[0]];
  const from = part.split('-')[1] || '';
  await t.go(`http://127.0.0.1:${port}/game/?set=proef&watch&deel=${deel}${['goud', 'galerij', 'keuken'].includes(part) ? '&had=licht,klok' : part === 'bal' ? '&had=licht' : part === 's4' ? '&had=koning,koningin,ridders,nar' : ''}${from ? '&vanaf=' + from : ''}${part.startsWith('hangt') || part === 's5' ? '&vlag=1' : ''}`);
  await t.ev(`window.__err = []; addEventListener('error', e => __err.push(String(e.message) + ' ' + (e.error && e.error.stack || '').split('\\n').slice(0, 3).join(' | '))); addEventListener('unhandledrejection', e => __err.push('promise ' + e.reason))`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(400);
  const info = () => t.ev('JSON.stringify(__p.info())').then(s => { const q = JSON.parse(s || '{}'); return q.stage ? q : q.info || q; });
  const shot = n => t.shot(`tmp-shots/proef-${part}-${n}.png`);
  const series = async (name, secs, every) => { for (let i = 0; i * every < secs; i++) { await shot(name + String(i).padStart(2, '0')); await t.sleep(every * 1000); } };
  const walk = async (x, z, max = 9000) => { await t.ev(`__p.walkTo(${x}, ${z})`); for (let i = 0; i < max / 400; i++) { await t.sleep(400); if (await t.ev(`!__p.goal()`)) break; } };
  const until = async (js, max = 20000, tap = null) => { for (let i = 0; i < max / 350; i++) { if (await t.ev(js)) return true; if (tap) await t.click(...tap); await t.sleep(350); } return false; };
  const idle = 'JSON.parse(JSON.stringify(__p.info())).film === false || (__p.info().info||{}).film === false';
  const put = (x, z) => t.ev(`__p.placeAt(${x}, ${z})`);
  const name = n => t.ev(`__p.tap && __p.tap(${JSON.stringify(n)})`);
  console.log(JSON.stringify(await info()).slice(0, 500));
  if (part === 'door') {
    await t.sleep(1500); await shot('a'); await t.ev(`__p.walkTo(0.4, -6)`); await t.sleep(3500); await series('b', 8, 2);
    for (let i = 0; i < 30; i++) { if ((await info()).stage === 'duw') break; await t.sleep(400); }
    await shot('c'); let n = 0;
    for (let i = 0; i < 20; i++) { if ((await info()).stage !== 'duw') break; await t.click(400, 150); n++; await t.sleep(700); if (i % 2) await shot('d' + i); }
    console.log('pushes ' + n); await series('e', 42, 1.9);
  }
  await (parts[part.split('-')[0]] || (async () => {}))({ t, from, info, shot, series, walk, until, idle, put, name });
  console.log(await t.ev('JSON.stringify(__p.info())').then(s => s.slice(0, 900)));
  console.log('errors: ' + JSON.stringify(await t.ev('window.__err')).slice(0, 1500));
}
const film = async ({ info }) => !!(await info()).film;
const over = async (q, max = 30) => { for (let i = 0; i < max * 2; i++) { if (!(await film(q))) return; await q.t.sleep(500); } };
// the steps from one part into the next (ONLY=s1 .. s10): each begins where the part before really ends
const at = async q => JSON.parse(await q.t.ev('(i => JSON.stringify({ set: i.set, at: i.at || (i.info || {}).at, part: i.part, stage: i.stage, film: i.film, playing: i.playing, room: i.room }))(__p.info())'));
const till = async (q, name, ok, max, every = 1.5, each = null) => { const t0 = Date.now(); let i = 0; for (; (Date.now() - t0) / 1000 < max; i++) { const a = await at(q); if (ok(a)) { console.log(name, 'reached after', ((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(a).slice(0, 260)); return true; } if (each) await each(a, i); if (i % 2 === 0) await q.shot(name + String(i).padStart(2, '0')); await q.t.sleep(every * 1000); } console.log(name, 'NOT reached', JSON.stringify(await at(q)).slice(0, 300)); return false; };
const parts = {
  // every garden, as she sees it when she comes there
  rond: async q => {
    for (const [n, x, z] of [['a-landing', 1, 20], ['b-laan', 0.4, 9], ['c-hof', 2, -2], ['d-meer', -22, 6.6], ['e-slakken', -26, -20.6], ['f-bos', 13, -16], ['g-matras', 22.6, -25.8], ['h-koning', 24.4, -10.6], ['i-huisje', 10, 6.6], ['j-was', 21, 17.4], ['k-naar-gras', -10, 15], ['l-gras', -22, 18.4]]) {
      await q.put(x, z); await q.t.sleep(2300); await q.shot(n);
    }
  },
  // the money pig: watch it hiccup and eat, tap it, run after the coin; and the coins on the lying tower
  varken: async ({ t, put, series, info, shot }) => {
    await put(10, 12.6); await series('a', 9, 0.75); await t.ev(`__p.tap('schatkist')`); await series('b', 2.4, 0.3); console.log(JSON.stringify((await info()).pig));
    for (const [n, x, z] of [['c', 0.6, -17.6], ['d', 19.4, -24.6], ['e', 30, -7.2], ['f', -19.6, 7.4], ['g', -22.6, 20.4], ['h', 1, 20.6], ['i', -9, 14.2]]) { await put(x, z); await t.sleep(1500); await shot(n); }
  },
  // the flight in: nobody steers for a while, then a tap on the tower, then one on the green; and down
  vlieg: async ({ t, info, shot }) => {
    let q = 0;
    for (let i = 0; i < 70; i++) {
      const a = await info(); await shot('a' + String(i).padStart(2, '0')); if (a.stage === 'wei') break;
      if (i % 4 === 0) console.log('t ' + JSON.stringify(a.fly));
      if (a.fly.z < 41 && a.fly.effort < 0 && !q++) await t.click(420, 60);
      else if (q === 1 && a.fly.z < 33 && a.fly.effort < 0) { q++; await t.click(...(await t.ev('__p.screen ? __p.screen(0, 0, 22.4) : null')) || [375, 230]); }
      await t.sleep(300);
    }
    await t.sleep(900); await shot('b');
  },
  // into the white, that way (begin-n, begin-o, begin-z): the ghost, and the music that begins
  begin: async ({ t, from, info, shot, series }) => {
    const to = { n: [0.6, 16], o: [6.6, 22.2], z: [0.4, 29], w: [-6.6, 22] }[from || 'n'];
    await t.sleep(1200); await shot('a'); await t.ev(`__p.walkTo(${to})`); await t.sleep(700); await shot('b');
    for (let i = 0; i < 24; i++) { await shot('c' + String(i).padStart(2, '0')); if (i > 6 && !(await info()).film) break; await t.sleep(420); }
    await t.sleep(900); await shot('d'); await t.ev('__p.walkTo(1.4, 15)'); await series('e', 3.6, 0.6);
  },
  // after the music, all the way to the door
  walk: async ({ t, from, info, shot, series, put }) => {
    if (from) { await put(0.4, -1); await t.sleep(1500); await t.ev('__p.walkTo(0.1, -6.4)'); await series('d', 16, 0.8); return; }
    await t.sleep(1500); await shot('a'); let n = 0, last = '';
    for (const p of [[1.4, 14.4], [3.4, 13.6], [0.6, 11.4], [-2.2, 9.2], [1, 5.4], [7, 5.2], [10, 5.8], [3.4, 0], [0.2, -5], [0, -6.2]]) {
      await t.ev(`__p.walkTo(${p})`);
      for (let i = 0; i < 40; i++) { const a = await info(); if (n % 2 === 0 || a.film) await shot('b' + String(n).padStart(2, '0')); n++; await t.sleep(a.film ? 480 : 260); if (!a.film && !(await t.ev('!!__p.goal()'))) break; }
      const m = JSON.stringify((await info()).mist); if (m !== last) console.log('m ' + m); last = m;
    }
    await series('z', 2, 0.6);
  },
  // in and out of three gardens: which picture is on, every tenth of a second ('wit' is the mist's and must never come)
  uitlopen: async ({ t, put }) => {
    for (const list of [[[2, -2], [-22, 6.6], [2, -2]], [[2, -2], [24.4, -10], [12, -6], [33, 2.6], [20, 0.6]], [[8, 10], [21, 16.6], [8, 10]]]) {
      await put(...list[0]); await t.sleep(900); const seen = [];
      for (const p of list.slice(1)) { await t.ev(`__p.walkTo(${p})`); for (let i = 0; i < 90; i++) { const s = await t.ev(`__p.info().shot`); if (seen[seen.length - 1] !== s) seen.push(s); if (i > 5 && !(await t.ev('!!__p.goal()'))) break; await t.sleep(90); } }
      console.log('PICTURES ' + seen.join(' > '));
    }
  },
  // on foot from the court into the gardens: how the picture goes from one to the next
  lopen: async ({ t, put, series }) => {
    for (const [n, x, z, list] of [['a', 2, -2, [[-10, -1], [-17, 5.6], [-22, 6.6]]], ['b', 2, -2, [[12, -2.6], [22, 1.4], [33, 2.6]]], ['c', 1, 6.4, [[9, 10], [18.4, 14]]], ['d', 11, -4, [[13, -13], [13, -24], [20, -25]]]]) {
      await put(x, z); await t.sleep(1200); for (const [i, p] of list.entries()) { await t.ev(`__p.walkTo(${p})`); await series(n + i, 2.7, 0.9); }
    }
  },
  // the ballroom: in from the kitchen, four twirls, three breaths of the dragon, down, and off the plate
  bal: async ({ t, put, walk, shot, series, info }) => {
    await t.sleep(1200); await put(51.6, 2); await t.sleep(900); await shot('a'); await walk(58.5, 2.2, 4000); await shot('b');
    await t.ev(`__p.tap('bal')`); await series('c', 2.8, 0.1);
    for (let i = 0; i < 3; i++) { await t.click(375, 170); await series('d' + i, 0.9, 0.3); }
    for (let i = 0; i < 4; i++) { await t.click(375, 170); await series('e' + i, 1.05, 0.35); } console.log(JSON.stringify((await info()).rooms?.[4]));
    await series('f', 8, 0.8); await t.click(375, 170); await t.sleep(700); await shot('g'); await t.ev('__p.key && __p.key'); await t.click(90, 250); await series('h', 3.2, 0.8); await walk(56, 2, 5000); await shot('i'); console.log(JSON.stringify((await info()).rooms?.[4]));
  },
  // the air under the flat castle: she walks after it over the walls and up the tower
  bel: async ({ t, put, walk, shot, series, info }) => {
    await put(2, -7.2); await t.sleep(900); await shot('a'); await walk(1.6, -10.6, 2400); await series('b', 2.4, 0.4);
    for (const [n, x, z] of [['c', 0.5, -14.6], ['d', 2.6, -17.5], ['e', 2.6, -21.5], ['f', -3.6, -13], ['g', 3, -11]]) { await t.ev(`__p.walkTo(${x}, ${z})`); await series(n, 3.2, 0.45); }
    console.log(JSON.stringify((await info()).bubble));
  },
  // the castle's flag: along the path, throwing, another pot, a finger that goes on, water, and away
  vlag: async ({ t, put, walk, shot, series, info }) => {
    await put(21, 0.6); await t.sleep(900); await shot('a'); await walk(30, 2.6); await shot('b'); await t.ev(`__p.tap('vlag')`); await series('c', 3, 0.5);
    for (const [i, x, y] of [[0, 300, 90], [1, 340, 140], [2, 250, 120]]) { await t.click(x, y); await series('d' + i, 0.7, 0.23); }
    const pots = JSON.parse(await t.ev(`JSON.stringify(__p.vlag.pots())`)); console.log('pots ' + JSON.stringify(pots));
    await t.click(...pots[0]); await series('e', 0.6, 0.3); for (const [x, y] of [[330, 80], [400, 100], [280, 160]]) { await t.click(x, y); await t.sleep(300); } await shot('f');
    await t.click(...pots[2]); await t.sleep(250); for (const [k, x, y] of [['mousePressed', 260, 70], ['mouseMoved', 280, 80], ['mouseMoved', 300, 95], ['mouseMoved', 325, 110], ['mouseMoved', 345, 130], ['mouseMoved', 365, 150], ['mouseReleased', 365, 150]]) { await t.send('Input.dispatchMouseEvent', { type: k, x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' }); await t.sleep(130); } await series('g', 1.2, 0.4);
    await t.click(...pots[6]); await t.sleep(300); for (const [x, y] of [[300, 90], [350, 120]]) { await t.click(x, y); await t.sleep(300); } await series('h', 1.2, 0.4); console.log(JSON.stringify((await info()).flag));
    await t.click(110, 170); await t.sleep(1500); await shot('i'); await walk(33, 6, 4000); await shot('j'); console.log(JSON.stringify((await info()).flag));
  },
  // and where it hangs afterwards
  hangt: async ({ t, put, walk, shot }) => { await t.sleep(1500); await shot('a'); await put(0, -1.4); await t.sleep(1500); await shot('b'); await walk(0, 9); await shot('c'); },
  hangtfeest: async ({ t, series }) => { await t.sleep(2500); await series('a', 3, 1.5); },
  hangttop: async ({ t, series }) => { await t.sleep(2500); await series('a', 3, 1.5); },
  // every window of the flat castle once: she stands beside it and drives the air into it
  ramen: async ({ t, put, series, info }) => {
    for (const [i, x, z] of [[7, 3.07, -11.36], [6, -2.98, -11.36], [3, -0.67, -16.1], [4, -5.33, -15.6], [5, 5.38, -15.6], [2, 2.53, -17.2], [1, 2.53, -20.1], [0, 2.53, -23]]) {
      await put(x - 1.9, z + 2.4); await t.ev(`__p.bel(${x} + 0.4, ${-9 - z} + 0.5)`); await t.sleep(230); await series('w' + i + '-', 1.25, 0.24);
    }
    console.log(JSON.stringify((await info()).bubble));
  },
  // the high grass: a quail found, then all four behind her
  gras: async q => {
    await q.put(-17, 17); await q.t.sleep(1500); await q.shot('a');
    for (const [n, x, z] of [['b', -20.6, 14.7], ['c', -23.8, 22.4], ['d', -33.4, 16.4], ['e', -30, 21.4], ['f', -24, 15.6], ['g', -19.6, 20.2]]) { await q.walk(x, z); await q.t.sleep(500); await q.shot(n); console.log(n, JSON.stringify((await q.info()).gardens)); }
    await q.walk(-33.8, 19.6); await q.shot('g2'); await q.t.sleep(1500); await q.shot('g3'); console.log('g', JSON.stringify((await q.info()).gardens)); await q.put(22.6, -26); await q.t.sleep(2000); await q.shot('h-matras'); await q.put(1, 23); await q.t.sleep(2200); await q.shot('i-land');
  },
  s1: async q => {
    await q.t.sleep(1500); await q.t.ev('__p.walkTo(1.4, 14)'); await q.t.sleep(4000);
    await till(q, 'a', a => !a.film && !a.playing, 40); await q.t.ev('__p.walkTo(1.4, 14)'); await q.t.sleep(3000);
    await till(q, 'b', a => a.at === 'mist' && !a.film, 50); await q.shot('c'); await q.walk(5.4, 2.6); await q.shot('d'); await q.walk(-2, 1.6); await q.shot('e'); await q.walk(0.4, -5); await q.t.sleep(1500); await q.shot('f');
  },
  s2: async q => {
    await q.t.sleep(1500); await q.shot('a'); await q.t.ev('__p.walkTo(0.4, -6)'); await till(q, 'b', a => a.stage === 'duw', 40);
    await till(q, 'c', a => a.at === 'om' && !a.film && !a.playing, 75, 0.7, async a => { if (a.stage === 'duw') await q.t.click(400, 150); });
    await q.shot('d'); await q.walk(6, -4); await q.shot('e');
  },
  s3: async q => {
    await q.t.sleep(1500); await q.put(18, -8.6); await q.t.sleep(1500); await q.walk(23.6, -10.6);
    await till(q, 'a', a => a.at === 'tuin' && !a.film && !a.playing, 80, 1.4, async a => { if (!a.film) await q.t.ev(`__p.tap('koningsboom')`); });
    await q.shot('b'); await q.walk(10, -4); await q.shot('c'); await q.walk(-4, 2); await q.shot('d'); await q.put(-24, 6.6); await q.t.sleep(1500); await q.shot('e');
  },
  s4: async q => {
    await q.t.sleep(1200); await q.put(24, 18.6); await q.t.sleep(2000);
    for (const n of ['was1', 'was2', 'was3', 'was0']) { await q.t.ev(`__p.tap('${n}')`); await q.t.sleep(2400); }
    await till(q, 'a', a => a.at === 'trek' && !a.film, 45); await q.shot('b'); await till(q, 'c', a => a.playing || a.film, 25, 1, async () => q.t.ev('__p.walkTo(0, 2)')); await q.t.sleep(3000); await q.shot('d'); console.log(JSON.stringify(await at(q)));
  },
  s5: async q => {
    await q.t.sleep(1500); await till(q, 'a', a => a.at === 'staat' && !a.film, 85, 0.8, async a => { if (!a.film) await q.t.click(400, 160); });
    await q.shot('b'); await q.t.sleep(2500); await q.shot('b2'); await q.t.sleep(2500); await q.shot('b3'); { const p = await q.t.ev('__p.screenOf(0, 1.6, -8.9)'); await q.t.click(...p); } await till(q, 'c', a => a.set === 'proefzaal', 20); await q.t.sleep(2500); await q.shot('d');
  },
  s6: async q => {
    await q.t.sleep(2000); for (const [i, p] of [[-3.4, -1.6], [-8.6, -1.2], [5.2, -1.4], [8.6, -1.2]].entries()) { await q.put(...p); await q.t.sleep(700); await q.name('kaars' + (i + 1)); await q.t.sleep(500); }
    await till(q, 'a', a => !a.film && !a.playing, 40); await q.shot('b'); await q.name('trap'); await q.t.sleep(1500); await till(q, 'c', a => a.set === 'proeftoren' || (!a.film && !a.playing), 25);
    for (let i = 0; i < 4; i++) { await q.name('kroon'); await q.t.sleep(700); } await q.name('trap'); await q.t.sleep(1500); await till(q, 'd', a => a.stage === 'vrij' && !a.film, 14); await q.shot('d9'); await q.name('trap'); await till(q, 'e', a => a.set === 'proeftoren', 14); await q.t.sleep(2500); await q.shot('e');
  },
  s7: async q => {
    await q.t.sleep(1500); const at2 = async (x, y, z = -1.8) => { const p = await q.t.ev(`__p.screenOf(${x}, ${y}, ${z})`); if (p) await q.t.click(p[0], p[1]); };
    for (const [x, y] of [[0.9, 1.5], [-5.6, 3.7], [-7.35, 3.7], [-5.0, 5.9], [5.9, 6.9]]) { await at2(x, y); await q.t.sleep(900); for (let i = 0; i < 36; i++) { if (!(((await q.info()).room || {}).walks)) break; await q.t.sleep(300); } await q.t.sleep(1900); console.log(JSON.stringify((await q.info()).room)); }
    await till(q, 'a', a => a.at === 'kantel' && !a.film, 45); await q.t.sleep(1500); await q.shot('b'); console.log(JSON.stringify((await q.info()).room));
  },
  s8: async q => {
    await q.t.sleep(900); await over(q, 8); await q.t.ev('__p.toren && __p.toren()'); const X = [-5.5, -2.75, 2.75, 5.5], hit = async (x, y, z = -0.3) => { const p = await q.t.ev(`__p.screenOf(${x}, ${y}, ${z})`); if (p) await q.t.click(p[0], p[1]); };
    for (let i = 0; i < 12; i++) { const r = (await q.info()).room; if (!r || r.done || r.mats === undefined) break; const m = r.mats.split(',').map(Number); if (m[1] !== 2) await hit(X[m[1]] + (m[1] === m[2] || m[1] === m[0] ? 0.3 : 0), 16.26 + Math.sin(r.a) * X[m[1]]); else if (m[2] !== 3) await hit(X[m[2]] + (m[1] === m[2] || m[0] === m[2] ? 0.36 : 0), 15.76 + Math.sin(r.a) * X[m[2]]); else if (m[0] !== 0) await hit(X[0], 15.4 + Math.sin(r.a) * X[0]); console.log(JSON.stringify(r)); await q.t.sleep(1300); }
    await till(q, 'a', a => a.at === 'schaduw' && !a.film, 55); await q.t.sleep(1500); await q.shot('b'); console.log(JSON.stringify((await q.info()).room));
  },
  s9: async q => {
    await q.t.sleep(2200); await q.shot('0'); for (const [n, k] of [['0', 2], ['1', 1], ['2', 2], ['3', 3], ['4', 1]]) for (let j = 0; j < k; j++) { await q.t.ev(`__p.tap('rommel${n}')`); await q.t.sleep(800); } console.log(JSON.stringify((await q.info()).room));
    await till(q, 'a', a => a.at === 'top', 70); await q.t.sleep(3000); await q.series('b', 9, 1.5);
  },
  s10: async q => {
    await q.t.sleep(1500); if (q.from !== 'samen') { await till(q, 'a', a => (a.room || {}).mode === 'vraag', 50); await q.t.click(380, 230); } await till(q, 'b', a => a.set === 'proefvlucht', 60); await q.t.sleep(2500); await q.series('c', 8, 1.5);
  },
  zaal: async q => {
    await q.t.sleep(1500); await q.shot('a'); await q.t.sleep(1200); await q.shot('b');
    for (const [i, n] of ['kaars1', 'kaars2', 'kaars3', 'kaars4'].entries()) {  const p = [[-3.4, -1.6], [-8.6, -1.2], [5.2, -1.4], [8.6, -1.2]][i]; await q.put(...p); await q.t.sleep(700); await q.shot('c' + i); }
    await q.series('d', 22, 1.5); await over(q, 10); await q.name('trap'); await q.series('e', 9, 1.3); await over(q, 10); console.log(JSON.stringify(await q.info()));
    for (let i = 0; i < 4; i++) { await q.name('kroon'); await q.t.sleep(700); if (i > 1) await q.shot('f' + i); } await q.t.sleep(900); await q.shot('g'); await q.name('trap'); await q.t.sleep(4200); await q.shot('h'); console.log(JSON.stringify(await q.info()).slice(0, 200));
  },
  goud: async q => {
    await q.t.sleep(1200); await q.put(-12.6, 0.8); await q.t.sleep(1800); await q.shot('a'); await q.name('goud'); await q.t.sleep(700);
    for (let i = 0; i < 8; i++) { await q.t.sleep(260); await q.shot('b' + i); }
    await q.t.click(300, 190); for (let i = 0; i < 5; i++) { await q.t.sleep(300); await q.shot('c' + i); }
    for (let i = 0; i < 9; i++) { await q.name('spaarvarken'); await q.t.sleep(480); if (i % 2 === 0) await q.shot('d' + i); }
    await q.series('e', 5, 0.7); await q.t.click(700, 200); await q.t.sleep(1500); await q.shot('f'); console.log(JSON.stringify(await q.info()));
  },
  galerij: async q => {
    await q.t.sleep(1200); await q.put(15, -1.6); await q.t.sleep(1800); await q.shot('a');
    for (let i = 0; i < 5; i++) { await q.name('portret' + i); await q.t.sleep(500); await q.shot('b' + i); }
    await q.put(23, -1.6); await q.t.sleep(1600); await q.shot('c'); await q.put(15, 0.2); await q.t.sleep(900); await q.t.ev('__p.walkTo(19, 1.6)'); for (let i = 0; i < 9; i++) { await q.t.sleep(420); await q.shot('d' + i); } await q.t.sleep(1500); await q.shot('e'); console.log(JSON.stringify(await q.info()));
  },
  keuken: async q => {
    await q.t.sleep(1200); await q.put(41, 1); await q.t.sleep(1800); await q.shot('a');
    for (let i = 0; i < 4; i++) { await q.name('eten' + i); await q.t.sleep(500); await q.shot('b' + i); await q.t.sleep(500); } await q.name('eten5'); await q.series('c', 6, 0.7); console.log(JSON.stringify(await q.info()));
  },
  toren: async q => {
    await q.t.sleep(1500); await q.shot('a'); const room = async () => (await q.info()).room || {}; const at = async (x, y, z = -1.8) => { const p = await q.t.ev(`__p.screenOf(${x}, ${y}, ${z})`); if (p) await q.t.click(p[0], p[1]); };
    const calm = async (m = 12) => { for (let i = 0; i < m * 3; i++) { if (!(await room()).walks) break; await q.t.sleep(300); } };
    // the answer: up to 3 with red and blue, back down for yellow, up by 1 and 3
    for (const [i, [x, y, n]] of [[0.9, 1.5, 'red'], [-5.6, 3.7, 'yellow'], [-7.35, 3.7, 'blue'], [-5.0, 5.9, '3'], [5.9, 6.9, 'T']].entries()) { await at(x, y); await q.t.sleep(900); await q.shot('b' + i); await calm(); await q.t.sleep(1100); await q.shot('c' + i); console.log(n, JSON.stringify(await room())); }
    await q.series('d', 24, 1.5);
  },
  kantel: async q => {
    await q.t.sleep(900); await q.shot('a'); await over(q, 6); await q.shot('b'); const at = async (x, y, z = -0.3) => { const p = await q.t.ev(`__p.screenOf(${x}, ${y}, ${z})`); if (p) await q.t.click(p[0], p[1]); };
    await at(5.5, 15.9); await q.t.sleep(1700); await q.shot('c0'); await q.t.sleep(900); await q.shot('c1'); await at(-5.5, 15.9); await q.t.sleep(2600); await q.shot('c2'); console.log(JSON.stringify((await q.info()).room));
    await q.t.ev('__p.toren && __p.toren()'); for (let i = 0; i < 9; i++) { const r = (await q.info()).room; if (!r || r.done || r.mats === undefined) break; const m = r.mats.split(',').map(Number); if (m[1] !== 2) await at([-5.5, -2.75, 2.75, 5.5][m[1]] + (m[1] === m[2] || m[1] === m[0] ? 0.3 : 0), 14.0 + 1.36 + 0.9 + Math.sin(r.a) * [-5.5, -2.75, 2.75, 5.5][m[1]]); else if (m[2] !== 3) await at([-5.5, -2.75, 2.75, 5.5][m[2]] + (m[1] === m[2] || m[0] === m[2] ? 0.36 : 0), 14.0 + 1.36 + 0.4 + Math.sin(r.a) * [-5.5, -2.75, 2.75, 5.5][m[2]]); await q.t.sleep(1100); console.log(JSON.stringify(r)); await q.shot('d' + i); }
    await q.series('e', 26, 1.5);
  },
  schaduw: async q => {
    await q.t.sleep(2200); await q.shot('a'); let i = 0; for (const [n, k] of [['0', 2], ['1', 1], ['2', 2], ['3', 3], ['4', 1]]) for (let j = 0; j < k; j++) { await q.t.ev(`__p.tap('rommel${n}')`); await q.t.sleep(800); await q.shot('b' + i++); }
    console.log(JSON.stringify((await q.info()).room)); await q.series('c', 40, 1.5);
  },
  top: async q => {
    await q.t.sleep(1500); await q.shot('a'); await q.series('b', 14, 2); for (let i = 0; i < 25; i++) { const m = ((await q.info()).room || {}).mode; if (m === 'vraag') break; await q.t.sleep(500); } await q.shot('c'); await q.t.click(380, 230); await q.series('d', 44, 1.5); console.log(JSON.stringify((await q.info()).room));
  },
  feest: async q => {
    const from = q.from;
    if (from) { await q.series('a', from === 'zacht' ? 30 : 24, 1.2); return console.log(JSON.stringify(await q.info())); }
    await q.series('a', 2.4, 0.8);
    for (const [x, y, z] of [[-4.7, 0.9, -6.6], [6.1, 0.8, -1.4], [3.6, 0.8, -6.4], [-5.7, 0.7, -2.9], [-6.7, 0.8, -4.9], [5.6, 1, -6.8], [7.7, 0.7, -4.4]]) { const p = await q.t.ev(`__p.screenOf(${x}, ${y}, ${z})`); await q.t.click(...p); await q.t.sleep(700); await q.shot('b' + Math.round(10 + x)); }
    await q.series('c', 14, 1.1);
    console.log(JSON.stringify(await q.info()));
  },
  thuis: async q => {
    await q.series('a', q.from === 'tuin' ? 24 : q.from ? 30 : 16, q.from === 'kamer' || q.from === 'droom' ? 0.9 : 1.25);
    if (q.from === 'tuin') { await q.t.ev(`__p.tap('nieuw')`); await q.series('t', 2.4, 0.5); await q.walk(182, 2); await q.shot('w'); }
    console.log(JSON.stringify(await q.info()));
  },
  vlucht: async q => { await q.t.sleep(700); await q.series('a', 26, 1.2); console.log(JSON.stringify(await q.info())); },
  map: async q => { await q.t.sleep(2500); await q.t.ev('void __p.map(true, 2)'); await q.t.sleep(600); await q.shot('a'); },
  om: async q => { await q.t.sleep(2500); await q.shot('a'); await q.walk(6, -4); await q.shot('b'); await q.walk(-10, 9); await q.shot('c'); },
  king: async q => {
    await q.t.sleep(1500); await q.put(18, -8.6); await q.t.sleep(1800); await q.shot('a'); await q.walk(23.6, -10.6); await q.shot('b');
    for (let i = 0; i < 3; i++) { await q.t.ev(`__p.tap('koningsboom')`); await q.t.sleep(1400); await q.shot('c' + i); if (i < 2) await over(q); }
    await q.series('d', 46, 2);
  },
  lake: async q => {
    await q.t.sleep(1500); await q.put(-24, 6.6); await q.t.sleep(2500); await q.shot('a');
    for (let i = 0; i < 9; i++) { const s = await q.info(); if (s.film || (s.had || '').includes('koningin')) break; const [x, z] = s.lake.tub; const p = await q.t.ev(`__p.screenOf(${x - 2.4}, 0.05, ${z})`); if (p) await q.t.click(p[0], p[1]); else console.log('no screen'); await q.t.sleep(700); if (i % 2 === 0) await q.shot('b' + i); await q.t.sleep(700); }
    await q.series('c', 18, 1.8);
  },
  snails: async q => { await q.t.sleep(1200); await q.put(-38, -22); await q.t.sleep(2200); await q.shot('a'); await q.t.ev(`__p.tap('slakkenberg')`); await q.series('b', 14, 1.6);
    for (let i = 0; i < 30; i++) { const s = await q.info(); if (s.playing && !s.film) break; await q.t.sleep(300); } await q.shot('c');
    await q.t.click(400, 160); for (let i = 0; i < 12; i++) { await q.t.sleep(420); await q.shot('d' + String(i).padStart(2, '0')); if (i % 3 === 1) await q.t.click(400, 160); }
    await q.series('e', 10, 1.5); },
  mattress: async q => { await q.t.sleep(1200); await q.put(25.6, -26); await q.t.sleep(2200); await q.shot('a'); await q.t.ev(`__p.tap('matras')`); await q.t.sleep(2600); await q.shot('b');
    for (let i = 0; i < 9; i++) { if ((await q.info()).film) break; await q.t.click(400, 160); await q.t.sleep(420); await q.shot('c' + i); await q.t.sleep(420); } await q.series('d', 12, 1.3); },
  wash: async q => { await q.t.sleep(1200); await q.put(24, 18.6); await q.t.sleep(2200); await q.shot('a');
    for (const [i, n] of ['was1', 'was2', 'was3', 'was0'].entries()) { await q.t.ev(`__p.tap('${n}')`); await q.t.sleep(900); await q.shot('b' + i); if (i < 3) await q.t.sleep(1700); if (i === 2) await q.shot('b2b'); } await q.series('c', 10, 1.3); },
  pull: async q => { await q.t.sleep(1500); await q.shot('a'); await q.series('b', 6, 1.5); for (let i = 0; i < 12; i++) { const s = await q.info(); if (s.film && i > 3) break; await q.t.click(400, 160); await q.t.sleep(700); if (i % 2) await q.shot('c' + i); } await q.series('d', 34, 1.7); }
};
