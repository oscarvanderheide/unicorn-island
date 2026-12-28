// The two parcels and the hug, frame by frame: does it come to its end, does anybody jerk, how long are the arms.
//   ORDER=su,us (sister or unicorn first)  WHO=anna,fenna  SHOTS=0.9,1.8 (the hug's own clock, the game held still for each; SHOTS=none)  node cdp.mjs tests/t-fair-hug.mjs
//   SLOW=40: so many ms more for every frame, as on a slow phone (from 50 ms a frame on, the hug once never ended)
//   BREAK=1: a step of the film breaks halfway. She must be free all the same
/** the hug's own clock only runs on, and nobody goes to and fro between two drawings or two places */
export const judge = rec => {
  const bad = [],
    film = rec.filter(r => r.film === 'samen');
  let back = 0;
  if (film.length < 60 || !(film.at(-1).k > 10)) bad.push('the hug was not seen to its end');
  film.forEach((r, i) => i && r.k < film[i - 1].k - 0.001 && back++);
  if (back) bad.push(`the hug's clock was set back ${back} times`);
  for (const [p, name] of [['g', 'the girl'], ['z', 'her sister'], ['u', 'the unicorn']]) {
    if (!film.every(r => r[p])) {
      bad.push(name + ' was not followed');
      continue;
    }
    let draws = 0,
      turns = 0,
      dir = 0;
    film.forEach((r, i) => {
      if (!i || r.t > 9) return;
      const a = film[i - 1][p],
        b = r[p],
        d = b[0] - a[0];
      if (a.slice(6, 9).join() !== b.slice(6, 9).join()) draws++;
      if (Math.abs(d) > 0.004) {
        if (dir && Math.sign(d) !== dir) turns++;
        dir = Math.sign(d);
      }
    });
    console.log('    ', name, draws, 'other drawings,', turns, 'times the other way');
    if (draws > 30) bad.push(`${name} changes drawing ${draws} times`);
    if (turns > 3) bad.push(`${name} goes to and fro ${turns} times`);
  }
  return bad;
};
export default async function (t) {
  for (const who of (process.env.WHO || 'anna').split(',')) for (const order of (process.env.ORDER || 'su').split(',')) await hug(t, who, order);
}
async function hug(t, who, order) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    [OX, OZ] = [155.05, 53.53],
    name = `${who}-${order}`,
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  // (the story point keeps who is played; at the very start of the game they cannot change places yet)
  if ((await js('__p.who()')).girl !== who && (await t.ev('__p.swap()')) !== true) {
    await t.ev(`__p.story('The fair: together again')`);
    await t.sleep(2500);
    await ready();
    await t.ev('__p.swap()');
  }
  await t.ev(`__p.story('The fair: surprise, two parcels')`);
  await t.sleep(2500);
  await ready();
  const played = (await js('__p.who()')).girl;
  if (played !== who) console.log('FAIL  played is', played, 'instead of', who);
  // (and the game stands still once the hug's clock has come to __stop, for a picture of just that moment)
  await t.ev(`(() => {
    const raf = window.requestAnimationFrame.bind(window), slow = ${+process.env.SLOW || 0};
    window.__stop = null;
    window.requestAnimationFrame = f => {
      if (f.name !== 'frame') return raf(f);
      const go = () => (__stop !== null && __p.toy('fee').hug >= __stop ? setTimeout(go, 20) : raf(f));
      slow ? setTimeout(go, slow) : go();
    };
  })()`);
  // every frame: who is where, and in which drawing
  await t.ev(`(() => {
    window.__errs = [];
    addEventListener('error', e => __errs.push(String(e.message)));
    window.__rec = [];
    const f = n => __p.dbg.figures.find(q => q.name === n), names = __p.dbg.figures.map(q => q.name);
    const g = f('girl'), z = f('zus'), u = __p.dbg.figures.find(q => q.name === 'unicorn');
    const one = q => q && [+q.x.toFixed(3), +q.z.toFixed(3), +(q.y || 0).toFixed(3), +(q.lift || 0).toFixed(3), +(q.hop || 0).toFixed(2), +(q.lean || 0).toFixed(3), q.drawnView, q.drawnPose || (q === u ? '' + q.frame : ''), q.face, q.walking ? 1 : 0];
    const loop = () => { const s = __p.toy('fee'); if (s.film || s.torn[0] + s.torn[1]) __rec.push({ now: Math.round(performance.now()), t: s.t, k: s.hug, film: s.film, g: one(g), z: one(z), u: one(u) }); requestAnimationFrame(loop); };
    loop();
    return names.filter(n => /^(girl|zus|unicorn)$/.test(n)).join();
  })()`);
  const fee = () => js(`__p.toy('fee')`),
    tap = async x => {
      const s = await js(`__p.screenOf(${OX + x}, 0.7, ${OZ + 20.1})`);
      await t.click(s[0], s[1]);
    },
    X = { s: -4.1, u: -2.1 },
    I = { s: 0, u: 1 };
  for (const c of order) {
    for (let i = 0; i < 40 && (await fee()).torn[I[c]] < 3; i++) {
      await tap(X[c]);
      await t.sleep(700);
    }
    console.log(c, JSON.stringify(await fee()));
    await t.sleep(process.env.GAP ? +process.env.GAP : 1500);
  }
  if (process.env.BREAK) await t.ev(`__p.dbg.sfx.heart = () => { throw new Error('broken on purpose'); }`);
  const shots = process.env.SHOTS || '0.05,0.9,1.8,3.6,4.7,5.2,6,7,8,9.4',
    at = shots === 'none' ? [] : shots.split(',').map(Number);
  for (const s of at) {
    await t.ev(`__stop = ${s}`);
    for (let i = 0; i < 200 && (await fee()).hug < s; i++) await t.sleep(150);
    await t.sleep(200);
    await t.shot(`tmp-shots/hug-${name}-${String(s).padStart(4, '0')}.png`);
  }
  await t.ev('__stop = null');
  for (let i = 0; i < 100 && (await fee()).film !== 'samen' && (await fee()).hug < 0; i++) await t.sleep(200);
  let end = null;
  for (let i = 0; i < 300; i++) {
    end = await fee();
    if (!end.film) break;
    await t.sleep(200);
  }
  const step = (await js(`__p.toy('kermis')`)).step;
  console.log(!end.film && step === 'ribbon' ? 'ok   ' : 'FAIL ', 'the hug comes to its end', step, JSON.stringify(end));
  const fs = await import('node:fs');
  fs.mkdirSync('tests/tmp', { recursive: true });
  const rec = await js('__rec');
  fs.writeFileSync(`tests/tmp/hug-${name}.json`, JSON.stringify(rec));
  console.log('errors', JSON.stringify(await js('__errs')), rec.length, 'frames');
  console.log('=====', name);
  if (process.env.BREAK) return;
  const bad = judge(rec);
  console.log(bad.length ? 'FAIL  ' + bad.join('; ') : 'ok    the hug runs on without a jerk');
}
