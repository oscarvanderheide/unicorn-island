// The macaron hill on the candy island (Oscar, 2026-12-01: "stacked macarons if you can make it work. and to get down a slide
// like a really big one. make sure there's interesting camera movement ... zoom out to make our characters look small while
// we control them"). Five big macarons stacked into a tower, a winding stair of little macarons round it, and from its top a
// long candy-striped slide sweeping down and round to the lawn.
//   the climb   up the little macarons, round the tower: the camera far back and high, so she and her baby are small on
//               the big sweets (the island's only shot that wide)
//   the top     a soft round top with a view over the island and the sea: where her baby leads her (mamafly.js)
//   the slide   a tap on it (or walking into its mouth up top): she sits and whooshes down, faster and faster, round the bend
//               and out onto the grass with a bump and a burst of sprinkles; her baby comes sliding after her. The camera
//               starts close behind her, swings wide round the bend, and comes low to the ground for the landing
import { THREE, paper, slab, card, circlePts, whiteEdge, edgeMat } from './kit.js';
import { along } from './witchfly.js';

const COLS = [['#f4a6c4', '#f8c6d8'], ['#9ed9cf', '#c8ece4'], ['#f2d86b', '#f8e8a6'], ['#bba6ea', '#d9cdf4'], ['#f6b89a', '#fad3bf']];
const FILL = ['#fbf5ea', '#8d6a48', '#fbf5ea', '#f4d2de', '#fbf5ea'];
const ease = k => k * k * (3 - 2 * k);

/** one macaron (a group) of radius r: two domed shells, a frilly foot under each, the filling between. Its top is `top()` up */
function macaron(r, h, [col, foot], fill, flatTop = false) {
  const g = new THREE.Group(), shellH = h * .41, fillH = h * .18;
  const dome = (up, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), paper(col)); m.scale.y = k * shellH / r * (up ? 1 : -1); m.castShadow = m.receiveShadow = true; return m; };
  const bot = dome(false, 1); bot.position.y = shellH; g.add(bot);
  const f1 = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.03, h * .07, 28), paper(foot)); f1.position.y = shellH; g.add(f1);
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(r * .93, r * .93, fillH, 28), paper(fill)); mid.position.y = shellH + fillH / 2; g.add(mid);
  const f2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.01, h * .07, 28), paper(foot)); f2.position.y = shellH + fillH; g.add(f2);
  const top = dome(true, flatTop ? .35 : 1); top.position.y = shellH + fillH; g.add(top);
  return g;
}

/** cx, cz: the tower's middle (the set's measure), y: the ground. o.slideTo: where the slide comes down ([x, z]) */
export function macaronHill(S, cx, cz, y, o = {}) {
  const { girl, sfx } = S, root = S.root, R = 1.55, H = .8, N = 5, TOP = y + N * H - .02;
  // the tower
  for (let i = 0; i < N; i++) { const m = macaron(R - i * .04, H, COLS[i], FILL[i], i === N - 1); m.position.set(cx + Math.sin(i * 1.7) * .06, y + i * H, cz + Math.cos(i * 1.3) * .05); root.add(m); }
  S.floor(TOP, circlePts(R - .1, 920, 24).map(([x, z]) => [x + cx, z + cz]));
  // the stair: little macarons winding up round it, from the front on the right (east) round the back to the top on the west
  const steps = [], n = 15, a0 = .75, a1 = -2.6, SR = R + .38;   // (from the front on the right, round the back, to the top at the back on the left)
  for (let i = 0; i < n; i++) { const k = i / (n - 1), a = a0 + (a1 - a0) * k, x = cx + Math.cos(a) * SR, z = cz + Math.sin(a) * SR * .95, h = y + (i + 1) * (TOP - y) / (n + 1);
    const m = macaron(.4, .22, COLS[i % COLS.length], FILL[(i + 2) % FILL.length], true); m.position.set(x, h - .22, z); root.add(m);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, Math.max(.05, h - .22 - y), 8), paper('#fbf5ea')); stem.position.set(x, y + (h - .22 - y) / 2, z); stem.castShadow = true; root.add(stem);   // (each on a stick of white candy)
    S.floor(h, circlePts(.48, 930 + i, 14).map(([px, pz]) => [px + x, pz + z])); steps.push([x, h, z]); }   // ([x, y, z], as every other point here)
  // the slide: a wide candy-striped chute on candy-cane legs, from the top's west edge sweeping south and round to the lawn
  // (out of the top's west side, down and round in front of the tower to the lawn south of it: clear of the stair)
  const sa = -3.3, start = [cx + Math.cos(sa) * (R - .35), TOP + .05, cz + Math.sin(sa) * (R - .35) * .95];
  const PATH = [start, [cx - 2.8, TOP - .6, cz + 1.4], [cx - 3.4, y + 2.0, cz + 2.8], [cx - 2.2, y + 1.1, cz + 4.0], [cx - .8, y + .4, cz + 4.2], [cx - .4, y + .06, cz + 4.1]], end = [cx - .4, cz + 4.1];
  const stripeA = paper('#f4a6c4'), stripeB = paper('#fbf5ea'), rail = paper('#f2d86b');
  const SEG = 70; let prev = along(PATH, 0);
  for (let i = 1; i <= SEG; i++) { const p = along(PATH, i / SEG), dx = p[0] - prev[0], dy = p[1] - prev[1], dz = p[2] - prev[2], L = Math.hypot(dx, dz), Lt = Math.hypot(dx, dy, dz);
    const seg = new THREE.Group(); seg.position.set((p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, (p[2] + prev[2]) / 2); seg.rotation.order = 'YZX'; seg.rotation.y = Math.atan2(-dz, dx); seg.rotation.z = Math.atan2(dy, L); root.add(seg);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(Lt + .02, .05, .78), i % 4 < 2 ? stripeA : stripeB); bed.castShadow = bed.receiveShadow = true; seg.add(bed);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(Lt + .02, .2, .06), rail); r.position.set(0, .1, s * .4); r.castShadow = true; seg.add(r); }
    if (i % 9 === 0 && p[1] > y + .4) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, p[1] - y, 8), paper('#e9636f')); leg.position.set(p[0], y + (p[1] - y) / 2, p[2]); leg.castShadow = true; root.add(leg); }
    prev = p; }
  // a little rim of white sprinkles where it comes down
  root.add(slab(circlePts(.9, 950, 18).map(([x, z]) => [x * 1.3 + end[0], z + end[1]]), y + .015, .015, paper('#fbf5ea'), whiteEdge));
  const [wox, woz] = S.at([0, 0]), W = p => [p[0] + wox, p[1], p[2] + woz];
  const top = W([cx, TOP, cz]), mouth = W(start);
  const onTop = (x, z) => Math.hypot(x - top[0], z - top[2]) < R - .05 && Math.abs((S.heightAt(x, z) ?? 0) - TOP) < .1;
  // the ride: she sits and slides; her baby after her
  let ride = -1, T = 3.6, bump = 0, rides = 0, uniT = -1;
  const ridePath = PATH.map(W);
  const toy = { cinema: false, look: [top[0], top[2]], rate: 1.6, shot: { span: 6.5, tall: 5, rise: .32, riseTall: .4, ly: 0, fy: 1, fx: 1, fz: 1, lag: 1, yaw: -.5, dof: .5, range: 3, min: 3 }, step() { } };
  const go = () => { if (ride >= 0 || S.playing()) return false; ride = 0; rides++; S.play(toy); sfx.whoosh(); uniT = S.uni && !S.uni.away ? -.7 : -9; return true; };
  const tapSlide = () => { if (ride >= 0 || S.playing()) return; if (onTop(girl.x, girl.z)) S.walkThen(mouth[0] + (top[0] - mouth[0]) * .25, mouth[2] + (top[2] - mouth[2]) * .25, go, .35); else { const s0 = W(steps[0]); S.walkThen(s0[0], s0[2], () => {}, .3); } };
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 2.2), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(...along(PATH, .08)); root.add(hit); S.tap(hit, tapSlide, 'glijbaan');
  const place = (f, k) => { const p = along(ridePath, Math.max(0, Math.min(1, k))), q = along(ridePath, Math.min(1, Math.max(0, k) + .015)), g = S.heightAt(p[0], p[2]) ?? y; f.x = p[0]; f.z = p[2]; f.lift = Math.max(0, p[1] + .04 - g); f.face = Math.sign(q[0] - p[0]) || f.face; f.view = 'side'; f.walking = false; f.lean = -f.face * Math.atan2(p[1] - q[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * .5; return p; };
  return { top, mouth, steps: steps.map(W), onTop, TOP, R,
    state: () => ({ riding: ride >= 0, rides, k: ride >= 0 ? +(ride / T).toFixed(2) : null }),
    step({ dt, time }) {
      // into the slide's mouth from the top: off she goes
      if (ride < 0 && !S.playing() && onTop(girl.x, girl.z) && Math.hypot(girl.x - mouth[0], girl.z - mouth[2]) < .55 && girl.walking) go();
      if (ride < 0) return;
      const was = ride; ride += dt; const k = Math.min(1, ride / T), e = k < .15 ? k * k / .3 : k - .075;   // (slow to start, then quicker and quicker)
      let p = place(girl, Math.min(1, e / .925)); girl.poseName = k < 1 ? 'sit' : null;
      if (k >= 1) { const a = along(ridePath, .97), b = along(ridePath, 1), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, o2 = Math.min(1, (ride - T) / .45); girl.x = b[0] + dx / l * 1.2 * ease(o2); girl.z = b[2] + dz / l * 1.2 * ease(o2); girl.lift = 0; p = [girl.x, b[1], girl.z]; }   // (off the end and a step or two on, out of her baby's way)
      if (Math.floor(ride * 10) !== Math.floor(was * 10)) S.confetti(p[0], p[1] + .1, p[2], ['#f4a6c4', '#fbf5ea', '#f2d86b'], 1, undefined, .4);
      const u = S.uni; if (u && !u.away && uniT > -5) { uniT += dt; if (uniT >= 0) { u.busy = true; const ku = Math.min(1, uniT / T), eu = ku < .15 ? ku * ku / .3 : ku - .075; place(u, Math.min(1, eu / .925)); } }
      // the camera: close behind her at the top; wide as she swings round the bend; low to the grass for the landing
      const lift = girl.lift || 0;
      toy.look = [p[0], p[2]]; toy.shot.ly = lift * .85 + .1;
      toy.shot.span = k < .5 ? 6.5 + k * 13 : 13 - (k - .5) * 9; toy.shot.yaw = -.5 + Math.sin(Math.min(1, k * 1.2) * Math.PI) * 1.1 + k * .3; toy.shot.rise = k < .75 ? .32 - k * .15 : .2 - (k - .75) * .4;
      if (was < .5 && ride >= .5) sfx.giggle ? sfx.giggle() : sfx.hello();
      if (k >= 1 && bump === 0) { bump = 1; girl.poseName = null; girl.lift = 0; girl.lean = 0; girl.hopV = 2.6; sfx.boing ? sfx.boing() : sfx.hop(); S.confetti(p[0], y + .2, p[2], ['#f4a6c4', '#9ed9cf', '#f2d86b', '#bba6ea', '#fbf5ea'], 26, S.starGeo, 2.6); }
      if (ride > T + 1.1 + (uniT > -5 ? .7 : 0)) { ride = -1; bump = 0; girl.lean = 0; const uu = S.uni; if (uu && !uu.away) { uu.lift = 0; uu.lean = 0; uu.busy = false; uu.hopV = 2; } uniT = -1; if (S.playing() === toy) S.stopPlay(); }
    } };
}
