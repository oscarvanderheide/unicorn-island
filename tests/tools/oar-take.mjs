// The oar out of the oyster (set-duik.js) at normal speed, frame by frame, with both girls: from the tap on it until she swims up.
//   TAG=now CLIP=1 SPEED=1 node cdp.mjs tests/tools/oar-take.mjs   -> tmp-shots/oar-<tag>-<who>-{open,strip,close,hand}.png, tests/tmp/film-oar-<tag>-anna.webm
import fs from 'node:fs';
export default async function (t) {
  const rest = ms => new Promise(r => setTimeout(r, ms));
  const until = async (e, s = 20) => { for (let i = 0; i < s * 25; i++) { if ((await t.ev(e)) === true) return true; await rest(40); } console.log('FAIL waited', e); };
  const tap = async n => { const [x, y] = await t.ev(`__p.screen('${n}')`); await t.click(x, y); };
  fs.mkdirSync('tests/tmp', { recursive: true }); fs.mkdirSync('tmp-shots', { recursive: true });
  for (const who of (process.env.WHO || 'anna,fenna').split(',')) {
    const tag = (process.env.TAG || 'now') + '-' + who, clip = process.env.CLIP && who === 'anna';
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=duik&test&who=${who}`);
    await until('!!window.__p && !!__p.toy("duik")', 40); await t.ev('__p.gear({ oars: false })'); await rest(4000);
    if (clip) await t.ev(`(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const r = window.__rec = new MediaRecorder(c.captureStream(25), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1600000 }); window.__bits = []; r.ondataavailable = e => __bits.push(e.data); r.start(500); })()`);
    await tap('oester'); await until(`__p.toy('duikoester').gape > .78`); await rest(1000);
    await t.shot(`tmp-shots/oar-${tag}-open.png`);
    // (two sheets of the same moments: the whole, and close up round her hand)
    await t.ev(`{
      const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], k = cv.width / innerWidth, N = 48, every = .08, C = 8;
      const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w * C, height: h * N / C });
      const A = mk(240, 180), B = mk(200, 200), a = A.getContext('2d'), b = B.getContext('2d'); let i = 0, t0 = __p.clock();
      window.__r = { done: false, A, B };
      const step = () => {
        if (i < N && __p.clock() - t0 >= i * every - 1e-3) {
          const X = i % C, Y = Math.floor(i / C), h = __p.dbg.handOf('hand') , s = __p.screenOf(h.x, h.y, h.z), txt = (__p.clock() - t0).toFixed(2) + (__p.toy('duik').held ? ' HELD' : '');
          a.drawImage(cv, 330 * k, 60 * k, 330 * k, 247 * k, X * 240, Y * 180, 240, 180);
          b.drawImage(cv, (s[0] - 45) * k, (s[1] - 45) * k, 90 * k, 90 * k, X * 200, Y * 200, 200, 200);
          for (const [g, w, q] of [[a, 240, 180], [b, 200, 200]]) { g.fillStyle = '#fff'; g.fillRect(X * w, Y * q, 66, 13); g.fillStyle = '#000'; g.font = '11px sans-serif'; g.fillText(txt, X * w + 2, Y * q + 10); }
          i++;
        }
        if (i < N) requestAnimationFrame(step); else window.__r.done = true;
      };
      requestAnimationFrame(step); }`);
    await tap('roeispaan1');
    await until(`__p.toy('duik').held === 1`); await rest(900);
    await t.shot(`tmp-shots/oar-${tag}-hand.png`);
    await until('window.__r.done');
    for (const [n, q] of [['strip', 'A'], ['close', 'B']]) fs.writeFileSync(`tmp-shots/oar-${tag}-${n}.jpg`, Buffer.from((await t.ev(`__r.${q}.toDataURL('image/jpeg', .9)`)).split(',')[1], 'base64'));
    await until(`__p.info().set === 'strand'`, 12); await rest(700);
    if (clip) {
      const b = await t.ev(`new Promise(res => { __rec.onstop = async () => { const u = new Uint8Array(await new Blob(__bits).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); res(btoa(s)); }; __rec.stop(); })`);
      fs.writeFileSync(`tests/tmp/film-oar-${tag}.webm`, Buffer.from(b, 'base64'));
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
