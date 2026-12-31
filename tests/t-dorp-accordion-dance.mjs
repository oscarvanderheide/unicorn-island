// The dance with the accordion man (squaredance.js), as strips of pictures by the game's own clock. WHO=fenna: she is the one played; EGG=1: there is no
// unicorn yet; FROM, N, EVERY: which stretch, in seconds after the tap; TAPS=1: hurried until he is out of breath
import { film } from './film.mjs';
export default async t => {
  const E = process.env, until = async (js, s = 15) => { for (let i = 0; i < s * 10; i++) { if (await t.ev(js)) return true; await t.sleep(100); } console.log('FAIL never', js); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${E.SERVE || 8765}/game/?test&set=dorp${E.MUSIC ? '&music' : ''}`);
  if (E.EGG) {
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify({ v: 1, who: '${E.WHO || 'anna'}', stage: 'zoek', gear: {}, coins: 5, seen: [], taken: [], set: 'dorp' }))`);
    await t.go(`http://127.0.0.1:${E.SERVE || 8765}/game/?test`);
  }
  await until("!!window.__p && !!__p.toy('muzikant')", 30);
  if (E.WHO) await t.ev(`__p.who() === '${E.WHO}' || __p.swap()`);
  await t.ev('__p.placeAt(3.6, -1.6)'); await t.sleep(1200);
  await t.ev("__p.tap('muzikant')");
  const name = `${E.WHO || 'anna'}${E.EGG ? '-egg' : ''}${E.TAPS ? '-taps' : ''}`;
  if (!E.TAPS) await until("__p.toy('muzikant').beat !== null && __p.toy('muzikant').mode === 'play'");
  const opt = { every: +(E.EVERY || 0.19), n: +(E.N || 144), crop: E.CLOSE ? [385, 105, 170, 85] : [290, 95, 300, 130], cols: 8, scale: E.CLOSE ? 1.4 : 0.8, info: "(__p.toy('muzikant').beat ?? -9).toFixed(1) + ' ' + __p.toy('muzikant').mode" };
  await t.ev(`window.__log = []; (function f() { const m = __p.toy('muzikant'), g = __p.dbg.figures.find(f => f.name === 'girl'); if (m.mode === 'play') __log.push([performance.now() / 1000, m.at, m.heard, m.beat, g.frame]); requestAnimationFrame(f); })()`);
  const reel = await film(t, opt);
  if (E.TAPS) for (let i = 0; i < 4; i++) { await until("['play'].includes(__p.toy('muzikant').mode)"); await t.sleep(900); await t.click(480, 200); }
  else { await t.sleep(5000); await t.shot(`tmp-shots/dance-${name}-a.png`); await t.sleep(6500); await t.shot(`tmp-shots/dance-${name}-b.png`); }
  await reel.save(`tmp-shots/dance-${name}.jpg`);
  await until("!__p.toy('muzikant').mode", 12);
  if (E.TAPS) {
    // and off she goes in the middle of a second one, at a tap on the cobbles in front
    await t.sleep(1500); await t.ev("__p.tap('muzikant')");
    await until("__p.toy('muzikant').mode === 'play' && __p.toy('muzikant').beat > 2");
    await t.click(300, 285); await t.sleep(1800);
  }
  console.log(JSON.stringify(await t.ev("(k => ({ toy: __p.stats().toy, mode: k.mode, plays: k.plays, wheezes: k.wheezes, girl: __p.dbg.figures.filter(f => ['girl', 'unicorn', 'zus'].includes(f.name)).map(f => [f.name, f.poseName, f.acting, f.busy, f.lift]) }))(__p.toy('muzikant'))")));
  const L = await t.ev('__log'), H = L.filter(r => r[2] !== null);
  console.log('heard', H.length, 'of', L.length, 'pictures; furthest from the sound', Math.max(0, ...H.slice(20).map(r => Math.abs(r[1] - r[2]))).toFixed(3), 's; biggest step', Math.max(...L.slice(1).map((r, i) => r[1] - L[i][1])).toFixed(3));
  console.log('errors', JSON.stringify(t.logs.filter(l => !/TREES|THREE.Mat/.test(l)).slice(0, 4)));
};
