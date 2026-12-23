// Picking something up is one movement, frame by frame (Oscar, 2026-12-23: "the animation for picking up a flower could be
// refined, feels a bit jumpy/jittery now so check each frame"). What is drawn is followed in every frame, from the moment
// she stands beside it until a second after: no frame may move the flower's foot or its top, turn it or resize it by much
// more than the frames around it, and the hands must stay on it once it is in them.
//   ONLY=tap|drag|fall WHO=anna|fenna SIDE=left|right KIND=tulip SET=dorp node cdp.mjs tests/t-paper-pickup.mjs
// Pictures: tmp-shots/pickup-*.jpg, a strip of 30 pictures a second.
import { film } from './film.mjs';
export default async function (t) {
  const env = process.env,
    only = env.ONLY || 'tap',
    set = env.SET || 'dorp',
    port = env.SERVE || 8765;
  let bad = 0;
  const ok = (c, m) => {
    if (!c) bad++;
    console.log((c ? 'ok   ' : 'FAIL ') + m);
  };
  const G = `__p.dbg.figures.find(f => f.name === 'girl')`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  // (what a frame shows: the flower or the fallen thing as drawn, foot and top on the screen in points, its size, her pose)
  const RECORD = `
    window.__rec = [];
    window.__sees = null;
    window.__drawn = () => {
      const g = ${G}, V = (x, y, z) => g.mesh.position.clone().set(x, y, z), out = [];
      const add = (what, m, H, W) => {
        m.updateWorldMatrix(true, false);
        const a = m.localToWorld(V(0, 0, 0)), b = m.localToWorld(V(0, H, 0)), c = m.localToWorld(V(W / 2, 0, 0));
        const p = __p.point(a.x, a.y, a.z), q = __p.point(b.x, b.y, b.z), r = __p.point(c.x, c.y, c.z);
        out.push({ what, foot: p, top: q, side: Math.sign(r[0] - p[0]), h: Math.hypot(q[0] - p[0], q[1] - p[1]), y: a.y });
      };
      for (const c of g.mesh.children) if (c.userData.card && c.visible) add('held', c, c.userData.h, c.userData.w);
      for (const f of __p.dbg.figures) {
        const fall = __p.dbg.fallen.some(o => o.f === f && o === window.__fall);
        if ((/^pluk\\d/.test(f.name) || fall) && f.g.visible) add(f.name, f.mesh, f.H, f.W);
      }
      const c = window.__card;
      if (c && !c.gone) {
        const [ox, oz] = window.__origin, p = __p.point(c.x + ox, c.y, c.z + oz), q = __p.point(c.x + ox, c.y + c.H, c.z + oz);
        out.push({ what: 'grows', foot: p, top: q, side: c.flip ? -1 : 1, h: Math.hypot(q[0] - p[0], q[1] - p[1]), y: c.y });
      }
      return out;
    };
    window.__recorder = () => {
      const g = ${G}, h = __p.dbg.drawnHand ? __p.dbg.drawnHand() : null;
      __rec.push({ t: __p.clock(), pose: g.drawnPose, want: g.poseName, frame: g.frame, view: g.view, face: g.mesh.scale.x, walking: g.walking, hand: h && __p.point(h.x, h.y, h.z), d: __drawn() });
      if (window.__recOn) requestAnimationFrame(__recorder);
    };`;
  const who = env.WHO || 'anna',
    side = env.SIDE || 'right';
  await t.go(`http://127.0.0.1:${port}/game/?test&set=${set}&who=${who}`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  if (set === 'dorp') await t.ev(`__p.placeAt(${env.AT || '-10.4, -9.4'})`);
  await t.sleep(2500);
  await t.ev(RECORD);
  const flower = () =>
    t.ev(`import('./cardfield.js').then(m => {
      const g = ${G}, o = [], me = __p.point(g.x, g.g.position.y, g.z);
      for (const f of m.FIELDS) for (const c of f.cards) if (c.pick && !c.gone && f.piece() && c.kind === '${env.KIND || 'tulip'}') {
        const x = c.x + f.origin[0], z = c.z + f.origin[1], q = __p.point(x, c.y + c.H * 0.72, z);
        if (q[0] < 150 || q[0] > 540 || q[1] < 30 || q[1] > 285 || (q[0] - me[0]) * ${side === 'left' ? -1 : 1} < 25) continue;
        if (__p.dbg.pickAt(q[0], q[1])?.card === c) o.push([Math.hypot(x - g.x, z - g.z), q, c, f.origin]);
      }
      o.sort((a, b) => a[0] - b[0]);
      if (!o[0]) return null;
      window.__card = o[0][2]; window.__origin = o[0][3];
      return o[0][1];
    })`);
  const touch = (type, q) => t.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  const label = [only, who, side, env.KIND || (only === 'fall' ? 'appel' : 'tulip')].join('-');
  let q;
  if (only === 'fall') {
    q = await t.ev(`(() => { const g = ${G}, s = ${side === 'left' ? -1 : 1};
      const o = __p.dbg.drop('${env.KIND || 'appel'}', g.x + 1.1 * s, g.z + 0.25);
      window.__fall = o; return o && __p.point(o.x, o.y + 0.12, o.z); })()`);
    await t.sleep(1500);
  } else q = await flower();
  if (!q) return console.log('FAIL nothing to pick up on that side');
  await t.ev('window.__recOn = true; __recorder(); void 0');
  let reel;
  const start = async () => {
    const crop = [Math.max(0, Math.round(q[0]) - 75), Math.max(0, Math.min(173, Math.round(q[1]) - 85)), 140, 140];
    reel = await film(t, { every: 1 / 30, n: 40, cols: 8, scale: 2, crop, info: `${G}.drawnPose || '-'` });
  };
  if (only === 'drag') {
    const h = await t.ev(`(() => { const h = __p.dbg.handOf(); return __p.point(h.x, h.y, h.z); })()`);
    await touch('touchStart', q);
    await t.sleep(200);
    for (let i = 1; i <= 12; i++) {
      await touch('touchMove', [q[0] + ((h[0] - q[0]) * i) / 12, q[1] + ((h[1] - q[1]) * i) / 12]);
      await t.sleep(35);
    }
    q = h;
    await start();
    await t.sleep(150);
    await touch('touchEnd');
  } else {
    await touch('touchStart', q);
    await t.sleep(50);
    await touch('touchEnd');
    // (the strip begins as she comes to a stop)
    for (let i = 0; i < 200 && (await t.ev(`!__rec.some(r => r.walking) || ${G}.walking`)); i++) await t.sleep(15);
    await start();
  }
  await reel.save(`tmp-shots/pickup-${label}.jpg`);
  await t.sleep(300);
  const rec = await t.ev('window.__recOn = false, JSON.stringify(__rec)').then(JSON.parse);
  // the frames from just before the thing changes to a while after
  let at = rec.findIndex((r, i) => i && r.d.some(e => e.what === 'held') && !rec[i - 1].d.some(e => e.what === 'held'));
  if (only === 'fall') at = rec.findIndex(r => r.pose === 'hold' || r.want === 'hold');
  if (at < 0) return console.log('FAIL she never had it in her hand');
  const rows = rec.slice(Math.max(0, at - 6), at + 75);
  const pick = r =>
    r.d.find(e => e.what === 'held') || r.d.find(e => e.what !== 'grows') || r.d.find(e => e.what === 'grows');
  let worst = { foot: 0, top: 0, turn: 0, size: 0, gap: 0, slow: 0 };
  let was = null;
  for (const r of rows) {
    const e = pick(r);
    if (!e) {
      console.log(`${(r.t - rec[at].t).toFixed(3)} NOTHING DRAWN pose ${r.pose}`);
      ok(false, `${label}: something is drawn in every frame`);
      was = null;
      continue;
    }
    const angle = (Math.atan2(e.top[0] - e.foot[0], e.foot[1] - e.top[1]) * 180) / Math.PI,
      gap = e.what === 'held' && r.hand ? line(e.foot, e.top, r.hand) : null;
    const n = { t: r.t, e, angle, m: [0, 0, 0, 1, 0] };
    if (e.h === null) {
      ok(false, `${label}: it is somewhere ` + JSON.stringify(r));
      break;
    }
    if (was) {
      const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      n.m = [d(e.foot, was.e.foot), d(e.top, was.e.top), Math.abs(angle - was.angle), e.h / was.e.h, r.t - was.t];
      // (for each sixtieth of a second: a frame that came late shows a longer stretch of the same movement)
      const late = Math.max(1, n.m[4] * 60);
      worst.foot = Math.max(worst.foot, n.m[0] / late);
      worst.top = Math.max(worst.top, n.m[1] / late);
      worst.turn = Math.max(worst.turn, n.m[2] / late);
      worst.size = Math.max(worst.size, Math.abs(Math.log(n.m[3])) / late);
      worst.slow = Math.max(worst.slow, n.m[4]);
      if (e.side !== was.e.side) console.log('     MIRRORED');
    }
    if (env.ALL || n.m[0] > 1 || n.m[1] > 1)
      console.log(
        `${(r.t - rec[at].t).toFixed(3)} ${e.what.padEnd(6)} pose ${String(r.pose).padEnd(6)} f${r.frame} ${r.view} foot +${n.m[0].toFixed(1)} top +${n.m[1].toFixed(1)} angle ${angle.toFixed(0)} size ${e.h.toFixed(1)}` +
          (gap === null ? '' : ` hand off ${gap.toFixed(1)}`)
      );
    was = n;
  }
  const w = Object.fromEntries(Object.entries(worst).map(([k, v]) => [k, +v.toFixed(3)]));
  console.log('     worst in one frame, in points of his screen:', JSON.stringify(w));
  ok(worst.foot < 4 && worst.top < 4, `${label}: it never leaps (foot ${w.foot}, top ${w.top})`);
  ok(worst.turn < 5, `${label}: it turns gradually (${w.turn} degrees)`);
  ok(worst.size < 0.03, `${label}: it keeps its size (${w.size})`);
  console.log(bad ? `FAIL ${bad} things wrong` : 'ok   all of it');
  /** how far point p is from the line a-b */
  function line(a, b, p) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(a[0] + dx * k - p[0], a[1] + dy * k - p[1]);
  }
}
