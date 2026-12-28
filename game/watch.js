// The continuity watchdog (Oscar, 2026-12-04: "whenever creating a new scene, you typically do like a really good job in
// one shot but i still have to spend some time instructing you to fix things like instant jumps in camera positions,
// characters or objects going into each other ... is there some way i can prevent this already from the start"; then
// "ok lets build it, but can we then also use it to check the existing scenes?").
//
// In a test page (?test, or ?watch) it looks at every frame the game draws, compares it with the frame before, and writes
// down what Oscar would otherwise have to point out himself:
//   cut          the camera cut to somewhere else in plain view (not behind a dip to dark or a door)
//   camera       the camera moved or turned a long way in one frame without a cut: a jump
//   ground       the camera went into the ground
//   jump         someone on the screen moved a long way in one frame (set down somewhere instead of walking there)
//   pop          someone on the screen appeared or vanished at once (written down, not counted: a puff of smoke may be meant)
//   meant        a cut a scene says is meant, S.cut('why') (written down, not counted; but counted as a `cut` when it comes
//                less than 2 s after the one before: a film may cut, but not in a rush)
//   cards        two paper figures at the same depth from the camera, side by side overlapping: they cut into each other
//                (not a thought bubble, which reaches down to its thinker's head, nor steam or smoke (`fx`); not two that
//                move as one; not a figure and the one its `with` names: a set says so for what belongs together standing
//                still, a feather in her hair, a balloon's basket)
//   solid        someone stands inside a solid or a wall (in the bed, in the tree, in the counter)
//   hidden       she is hidden behind something between her and the camera for more than a second
// Nothing here changes the game: it only reads. A frame behind a dark dip, a door, the island map, or a moment a test
// asked for (__p.placeAt, a story point) is let off. tests run it by themselves: cdp.mjs prints what it found at the end
// of every run (CONTINUITY lines) and writes a picture of the frame before and after each to tmp-shots/watch/.
import { THREE } from './kit.js';

const COUNTED = ['cut', 'camera', 'ground', 'jump', 'cards', 'solid', 'hidden'];
// how long an overlap must last before it counts (a brush in passing for one frame is not seen)
const HOLD = { cards: 0.25, solid: 0.3, ground: 0.1, hidden: 1.0 };
const THUMB_W = 480;

export function makeWatch(on) {
  const w = {
    on,
    events: [],
    label: '',
    excusedUntil: 0,
    excuseWhy: ''
  };
  if (!on) {
    w.frame = () => {};
    w.excuse = () => {};
    w.trade = () => {};
    return w;
  }
  const prevCam = new THREE.Vector3(),
    prevHer = new THREE.Vector3(),
    prevDir = new THREE.Vector3(),
    dir = new THREE.Vector3(),
    v = new THREE.Vector3(),
    ray = new THREE.Raycaster(),
    seen = new Map(), // figure -> { x, y, z, on (on the screen), since }
    open = new Map(), // key -> a lasting overlap being watched: { since, ev, worst, last }
    recent = new Map(); // key -> the last event of that kind and who, to fold repeats into it
  let lastCut = -9,
    havePrev = false,
    frameNo = 0,
    clock = 0,
    hiddenProbe = null;
  // the picture of the frame before: a small copy of every frame, kept for the moment something happens
  const prevPic = document.createElement('canvas'),
    sheet = document.createElement('canvas');
  let picOk = false;
  const pic = (src, into) => {
    const h = Math.round((THUMB_W * src.height) / Math.max(1, src.width));
    if (into.width !== THUMB_W || into.height !== h) {
      into.width = THUMB_W;
      into.height = h;
    }
    into.getContext('2d').drawImage(src, 0, 0, THUMB_W, h);
  };
  const url = c => {
    try {
      return c.toDataURL('image/png');
    } catch {
      return null;
    }
  };

  /** let the next `secs` seconds off (a test put her somewhere, a new world was built) */
  w.excuse = (secs, why = '') => {
    w.excusedUntil = Math.max(w.excusedUntil, clock + secs);
    w.excuseWhy = why;
    havePrev = false;
  };

  // write something down (or fold it into the same thing a moment ago); nothing, if something covers the picture
  const note = (s, kind, who, what, extra = {}) => {
    if (kind !== 'meant' && s.covered && s.covered()) return null;
    const key = kind + '|' + who,
      r = recent.get(key);
    if (r && clock - r.lastAt < (extra.fold ?? 1.5)) {
      r.n++;
      r.lastAt = clock;
      if (extra.size !== undefined && extra.size > (r.size ?? -1)) {
        r.size = extra.size;
        r.what = what;
      }
      return r;
    }
    const ev = {
      kind,
      who,
      what,
      at: +clock.toFixed(2),
      n: 1,
      lastAt: clock,
      size: extra.size,
      counted: COUNTED.includes(kind),
      toy: s.toy || null,
      film: !!s.film,
      set: s.setName,
      shot: s.shotName,
      label: w.label,
      her: [+s.girl.x.toFixed(2), +s.girl.z.toFixed(2)]
    };
    if (w.events.length < 400) w.events.push(ev);
    recent.set(key, ev);
    // the picture, for the first ones (they are big): the frame before on the left, this one on the right, a red ring
    // round where it happens
    if (w.events.filter(e => e.pic).length < 80) {
      const h = Math.round((THUMB_W * s.canvas.height) / Math.max(1, s.canvas.width));
      sheet.width = THUMB_W * 2 + 6;
      sheet.height = h;
      const g = sheet.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, sheet.width, h);
      if (picOk) g.drawImage(prevPic, 0, 0);
      g.drawImage(s.canvas, THUMB_W + 6, 0, THUMB_W, h);
      for (const p of extra.spots || []) {
        v.set(p[0], p[1], p[2]).project(s.camera);
        if (v.z > 1 || v.z < -1) continue;
        g.strokeStyle = '#e0202a';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(THUMB_W + 6 + ((v.x + 1) / 2) * THUMB_W, ((1 - v.y) / 2) * h, 9, 0, Math.PI * 2);
        g.stroke();
      }
      ev.pic = url(sheet);
    }
    return ev;
  };
  // a lasting overlap: counts once it has lasted HOLD[kind]; while it goes on its worst is kept
  const lasting = (s, kind, who, what, size, live, spots) => {
    const key = kind + '|' + who;
    let o = open.get(key);
    if (!o) open.set(key, (o = { since: clock, ev: null, worst: size, what, spots }));
    o.last = frameNo;
    if (size > o.worst) {
      o.worst = size;
      o.what = what;
    }
    if (!o.ev && clock - o.since >= HOLD[kind]) o.ev = note(s, kind, who, o.what, { size: o.worst, fold: 3, spots });
    if (o.ev) {
      o.ev.dur = +(clock - o.since).toFixed(2);
      if (o.worst > (o.ev.size ?? -1)) {
        o.ev.size = o.worst;
        o.ev.what = o.what;
      }
    }
    live.add(key);
  };

  const visibleUp = o => {
    for (let q = o; q; q = q.parent) if (!q.visible) return false;
    return true;
  };
  const onScreen = (cam, x, y, z) => {
    v.set(x, y, z).project(cam);
    return v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.04 && Math.abs(v.y) < 1.04;
  };
  // how tall someone is on the screen, in points (far off in the haze a penguin is a few points: nobody sees its card
  // cut into the next one; she is 60 to 90 points tall on Oscar's phone)
  const v2 = new THREE.Vector3();
  const tallOn = (cam, f, y) => {
    v.set(f.x, y, f.z).project(cam);
    v2.set(f.x, y + f.H, f.z).project(cam);
    return (Math.abs(v2.y - v.y) / 2) * innerHeight;
  };
  const SEEN = 18;
  // (and not far behind her: what the picture is about is round her; penguins in the haze behind her are not)
  let herFar = 10;
  const near = (cam, f) => Math.hypot(f.x - cam.position.x, f.z - cam.position.z) <= Math.max(herFar * 1.6, herFar + 8);
  // where a card is on the screen, in points: left and right as u 0 and 1 of its picture (a card facing left is mirrored),
  // bottom and top
  const corner = new THREE.Vector3();
  const cardRect = (cam, f) => {
    const m = f.mesh,
      W = f.W,
      H = f.H,
      sp = (x, y) => {
        corner.set(x, y, 0);
        m.localToWorld(corner).project(cam);
        return [((corner.x + 1) / 2) * innerWidth, ((1 - corner.y) / 2) * innerHeight];
      };
    const [u0b, v0] = sp(-W / 2, 0),
      [u1b] = sp(W / 2, 0),
      [u0t, v1] = sp(-W / 2, H),
      [u1t] = sp(W / 2, H);
    const u0 = (u0b + u0t) / 2,
      u1 = (u1b + u1t) / 2;
    return { u0, u1, v0, v1, x0: Math.min(u0, u1), x1: Math.max(u0, u1), y0: Math.min(v0, v1), y1: Math.max(v0, v1) };
  };
  // a card's picture as a small grid of see-through or not (kept per picture)
  const masks = new WeakMap(),
    N = 48,
    mc = document.createElement('canvas');
  mc.width = mc.height = N;
  const mcx = mc.getContext('2d', { willReadFrequently: true });
  const maskOf = f => {
    const map = f.mesh && f.mesh.material && f.mesh.material.map;
    if (!map) return null;
    let k = masks.get(map);
    if (!k || k.version !== map.version) {
      const img = map.image;
      if (!img || !img.width) return null;
      mcx.clearRect(0, 0, N, N);
      mcx.drawImage(img, 0, 0, N, N);
      const d = mcx.getImageData(0, 0, N, N).data,
        a = new Uint8Array(N * N);
      let n = 0;
      for (let i = 0; i < N * N; i++) n += a[i] = d[i * 4 + 3] > 128 ? 1 : 0;
      masks.set(map, (k = { a, fill: n / (N * N), version: map.version }));
    }
    return k;
  };
  const solidAt = (k, r, sx, sy) => {
    const u = (sx - r.u0) / (r.u1 - r.u0),
      t = (sy - r.v1) / (r.v0 - r.v1);
    if (u < 0 || u >= 1 || t < 0 || t >= 1) return 0;
    return k ? k.a[Math.floor(t * N) * N + Math.floor(u * N)] : 1;
  };
  /** how much of the smaller of two drawings the other covers on the screen (0 to 1) */
  const drawnOverlap = (cam, a, b) => {
    const ra = cardRect(cam, a),
      rb = cardRect(cam, b),
      x0 = Math.max(ra.x0, rb.x0),
      x1 = Math.min(ra.x1, rb.x1),
      y0 = Math.max(ra.y0, rb.y0),
      y1 = Math.min(ra.y1, rb.y1);
    if (x1 <= x0 || y1 <= y0) return 0;
    const ka = maskOf(a),
      kb = maskOf(b),
      G = 20;
    let both = 0;
    for (let i = 0; i < G; i++)
      for (let j = 0; j < G; j++) {
        const sx = x0 + ((i + 0.5) / G) * (x1 - x0),
          sy = y0 + ((j + 0.5) / G) * (y1 - y0);
        if (solidAt(ka, ra, sx, sy) && solidAt(kb, rb, sx, sy)) both++;
      }
    const shared = (both / (G * G)) * (x1 - x0) * (y1 - y0),
      area = (k, r) => (k ? k.fill : 1) * (r.x1 - r.x0) * (r.y1 - r.y0);
    return shared / Math.max(1, Math.min(area(ka, ra), area(kb, rb)));
  };
  /** of where two drawings overlap on the screen, how much can be seen (0 to 1): not behind the world's own things, a
   *  rocket's hull with two girls climbing up inside it, say (asked only once they overlap: a few rays) */
  const pv = new THREE.Vector3();
  const overlapSeen = (s, cam, a, b) => {
    const ra = cardRect(cam, a),
      rb = cardRect(cam, b),
      x0 = Math.max(ra.x0, rb.x0),
      x1 = Math.min(ra.x1, rb.x1),
      y0 = Math.max(ra.y0, rb.y0),
      y1 = Math.min(ra.y1, rb.y1);
    if (x1 <= x0 || y1 <= y0) return 0;
    const ka = maskOf(a),
      kb = maskOf(b),
      G = 6;
    // (the screen's depth of the nearer card, to send each ray to)
    const nearer =
      Math.hypot(a.x - cam.position.x, a.z - cam.position.z) < Math.hypot(b.x - cam.position.x, b.z - cam.position.z)
        ? a
        : b;
    const nz = pv.set(nearer.x, (nearer.y || 0) + (nearer.lift || 0) + nearer.H * 0.5, nearer.z).project(cam).z;
    let both = 0,
      open = 0;
    for (let i = 0; i < G; i++)
      for (let j = 0; j < G; j++) {
        const sx = x0 + ((i + 0.5) / G) * (x1 - x0),
          sy = y0 + ((j + 0.5) / G) * (y1 - y0);
        if (!(solidAt(ka, ra, sx, sy) && solidAt(kb, rb, sx, sy))) continue;
        both++;
        pv.set((sx / innerWidth) * 2 - 1, 1 - (sy / innerHeight) * 2, nz).unproject(cam);
        if (!behind(s, cam, pv.x, pv.y, pv.z, 0.08)) open++;
      }
    return both ? open / both : 1;
  };
  // two that move as one this frame (both moving, at the same speed the same way)
  const asOne = (a, b) => {
    const va = a.watchV || [0, 0, 0],
      vb = b.watchV || [0, 0, 0],
      sa = Math.hypot(...va),
      sb = Math.hypot(...vb);
    return (
      sa > 0.3 && sb > 0.3 && Math.hypot(va[0] - vb[0], va[1] - vb[1], va[2] - vb[2]) < 0.15 * Math.max(sa, sb) + 0.02
    );
  };
  const r2 = n => +n.toFixed(2);
  const inside = (cam, x, y, z) => {
    v.set(x, y, z).project(cam);
    return v.z < 1 && v.z > -1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.85;
  };
  // is something of the world (not a figure) between the camera and this point: a tree, a house, a hill (nearer than `gap`
  // to the point does not count: the ground she stands on)
  const behind = (s, cam, x, y, z, gap = 0.25) => {
    const p = new THREE.Vector3(x, y, z),
      d = p.distanceTo(cam.position);
    ray.set(cam.position, p.sub(cam.position).normalize());
    ray.camera = cam;
    ray.near = 0;
    ray.far = d - gap;
    return ray
      .intersectObjects(
        s.sets.filter(q => q.root.visible).map(q => q.root),
        true
      )
      .some(
        h =>
          h.object.isMesh &&
          !h.object.userData.fig &&
          visibleUp(h.object) &&
          !(h.object.material && (h.object.material.opacity < 0.5 || h.object.material.visible === false))
      );
  };

  /** two figures change who is who and trade places in the same moment (the sisters, waking one in her bed: set-huis.js),
   *  so the picture stays the same: what was seen of each goes with her to the other card, and neither has jumped */
  w.trade = (a, b) => {
    const pa = seen.get(a),
      pb = seen.get(b);
    seen.delete(a);
    seen.delete(b);
    if (pb) seen.set(a, pb);
    if (pa) seen.set(b, pa);
  };

  /** one frame, just drawn. s: what the game is doing (paper.js frame) */
  w.frame = s => {
    frameNo++;
    clock = s.time;
    const cam = s.camera;
    cam.getWorldDirection(dir);
    const live = new Set();
    const letOff = s.dark || s.map || clock < w.excusedUntil || document.hidden;
    if (letOff) {
      havePrev = false;
      open.clear();
      for (const f of s.figures) seen.delete(f);
    }
    // ---- the camera
    if (!letOff && havePrev) {
      // (a camera that races along with her, on the roller coaster, does not jump: what counts is how it moves against her)
      const moved = Math.min(cam.position.distanceTo(prevCam), v.copy(cam.position).sub(prevCam).sub(s.girl).add(prevHer).length()),
        turned = THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, dir.dot(prevDir))))),
        // (the camera's distance from her: a jump is measured against how far back it stands)
        far = Math.max(2, cam.position.distanceTo(v.set(s.girl.x, s.girl.y + 0.5, s.girl.z)));
      // (a cut in a film is fine, as long as it does not feel rushed, Oscar 2026-12-04: one shot under 2 s is)
      if (s.cut && w.meantCut) {
        if (clock - lastCut < 2)
          note(s, 'cut', 'camera', `rushed: a cut ${r2(clock - lastCut)} s after the one before (${w.meantCut})`);
        else note(s, 'meant', 'camera', 'a cut the scene says is meant: ' + w.meantCut);
      } else if (s.cut) {
        if (moved > 0.05 * far || turned > 3)
          note(
            s,
            'cut',
            'camera',
            `cut in plain view: moved ${r2(moved)} (${r2(moved / far)} of its distance), turned ${turned.toFixed(0)}°`,
            { size: moved / far }
          );
      } else if (moved > Math.max(0.15 * far, 6 * far * s.dt) || turned > Math.max(10, 150 * s.dt))
        note(
          s,
          'camera',
          'camera',
          `jumped in one frame: moved ${r2(moved)} (${r2(moved / far)} of its distance), turned ${turned.toFixed(0)}°`,
          { size: moved / far }
        );
    }
    if (!letOff) {
      const h = s.heightAt(cam.position.x, cam.position.z);
      if (h !== null && cam.position.y < h + 0.1)
        lasting(
          s,
          'ground',
          'camera',
          `the camera is ${r2(h - cam.position.y)} under the ground`,
          h - cam.position.y,
          live
        );
    }
    // ---- who is on the screen, and where
    herFar = Math.hypot(s.girl.x - cam.position.x, s.girl.z - cam.position.z) || 10;
    const shown = [];
    for (const f of s.figures) {
      const vis = !!f.g && visibleUp(f.g) && (!f.pose || f.pose.visible) && (!f.mesh || f.mesh.visible) && f.H > 0.15,
        y = (f.y || 0) + (f.lift || 0),
        on = vis && onScreen(cam, f.x, y + (f.H || 0.5) * 0.5, f.z) && tallOn(cam, f, y) >= SEEN && near(cam, f),
        p = seen.get(f),
        spot = [[f.x, y + f.H * 0.5, f.z]];
      // (what hangs under a finger goes as fast as the finger does: `finger`)
      if (!letOff && p && !s.cut && !f.finger) {
        const d = Math.hypot(f.x - p.x, y - p.y, f.z - p.z);
        // (a jump: much further than it has been going, frame by frame: mama flying fast is not one, a broom set down is)
        // (seen at either end: on the screen and not behind a tree or a house, where a jump is not seen)
        // (and well inside it: one put just past its edge to walk in from there is not seen)
        const sawIt = () =>
          (on && inside(cam, f.x, y + f.H * 0.5, f.z) && !behind(s, cam, f.x, y + f.H * 0.6, f.z)) ||
          (p.on && inside(cam, p.x, p.y + f.H * 0.5, p.z) && !behind(s, cam, p.x, p.y + f.H * 0.6, p.z));
        // (what she carries changes hands as her drawing flips when she turns: meant)
        const hers = (x, z) => Math.hypot(x - s.girl.x, z - s.girl.z) < 0.7,
          changedHands =
            f !== s.girl &&
            f !== s.uni &&
            ((s.girl.poseName === 'hold' && hers(f.x, f.z) && hers(p.x, p.z)) ||
              // (the big spade: its card's foot is at the blade, an arm and a shaft away from her on either side)
              (f.name === 'schep' && f.with === s.girl && d < (s.girl.poseName === 'graaf' ? 2 : 0.9)));
        if (
          (on || p.on) &&
          vis &&
          p.vis &&
          clock - p.since > 0.3 &&
          d > 0.5 &&
          d > 4 * (p.pace || 0) + 0.3 &&
          !changedHands &&
          sawIt()
        )
          note(
            s,
            'jump',
            f.name,
            `moved ${r2(d)} in one frame, from ${r2(p.x)}, ${r2(p.z)} to ${r2(f.x)}, ${r2(f.z)}`,
            { size: d, spots: spot }
          );
        if (vis !== p.vis && (on || p.on) && clock - p.since > 0.5 && !f.bubble && !f.fx)
          note(s, 'pop', f.name, vis ? 'appeared at once' : 'vanished at once', { fold: 2, spots: spot });
      }
      // (how fast, to tell two that move as one: a rider and what she rides, the witch and her broom, a baby carried)
      f.watchV = p && s.dt > 0 ? [(f.x - p.x) / s.dt, (y - p.y) / s.dt, (f.z - p.z) / s.dt] : [0, 0, 0];
      const step = p ? Math.hypot(f.x - p.x, y - p.y, f.z - p.z) : 0;
      seen.set(f, {
        x: f.x,
        y,
        z: f.z,
        on,
        vis,
        since: p && p.vis === vis ? p.since : clock,
        pace: p ? (p.pace || 0) * 0.7 + Math.min(step, 2) * 0.3 : 0
      });
      if (on) shown.push(f);
    }
    if (!letOff) {
      // ---- two cards cutting into each other: at about the same depth from the camera, overlapping side by side
      // (tests/t-paper-seek.mjs had the rule first: depths within 0.3, and a drawing is a little narrower than its card)
      const cx = cam.position.x,
        cz = cam.position.z;
      for (let i = 0; i < shown.length; i++) {
        const a = shown[i];
        if (a.flat || a.H < 0.3) continue;
        let dx = a.x - cx,
          dz = a.z - cz;
        const l = Math.hypot(dx, dz) || 1;
        dx /= l;
        dz /= l;
        const ay = (a.y || 0) + (a.lift || 0);
        for (let j = i + 1; j < shown.length; j++) {
          const b = shown[j];
          if (b.flat || b.H < 0.3) continue;
          if (
            s.together(a, b) ||
            a.bubble ||
            b.bubble ||
            a.fx ||
            b.fx ||
            a.with === b ||
            b.with === a ||
            (a.with && a.with === b.with) ||
            asOne(a, b)
          )
            continue;
          const ex = b.x - a.x,
            ez = b.z - a.z;
          if (Math.abs(ex) > 4 || Math.abs(ez) > 4) continue;
          const depth = Math.abs(ex * dx + ez * dz),
            side = Math.abs(ex * dz - ez * dx);
          if (depth > 0.3) continue;
          const by = (b.y || 0) + (b.lift || 0);
          if (ay > by + b.H * 0.9 || by > ay + a.H * 0.9) continue;
          const gap = side - (a.W + b.W) * 0.35;
          if (gap >= -0.06) continue;
          // (the cards overlap: do their drawings, by more than a touch? a broom leaning against the witch has a wide card and a thin drawing; two girls hand in hand touch)
          const share = drawnOverlap(cam, a, b);
          // (and where they overlap can be seen: two cards cutting into each other behind a wall are no harm)
          if (share > 0.15 && overlapSeen(s, cam, a, b) > 0.2) {
            const [p, q] = a.name < b.name ? [a, b] : [b, a];
            lasting(
              s,
              'cards',
              p.name + ' + ' + q.name,
              `${Math.round(share * 100)}% of the smaller drawing overlaps the other at the same depth (${r2(depth)} apart) at ${r2(a.x)}, ${r2(a.z)}`,
              share,
              live,
              [
                [a.x, ay + a.H * 0.5, a.z],
                [b.x, by + b.H * 0.5, b.z]
              ]
            );
          }
        }
      }
      // ---- someone inside a solid or a wall (only who stands on the ground: a bird, a rider, a sleeper in a bed is not)
      for (const f of shown) {
        if (f.flat || f.floatY !== undefined || (f.lift || 0) > 0.15 || f.H < 0.3) continue;
        if (s.carried(f)) continue;
        // (made as small as nothing: inside the gnomes' tree, between two of its doors)
        if (f.g.scale.x < 0.05) continue;
        // (who sits, sits on something: the seesaw's end rests 0.149 above the ground, and she sat "inside" its wall)
        if (f.poseName === 'sit') continue;
        const gy = s.heightAt(f.x, f.z);
        if (gy !== null && (f.y || 0) - gy > 0.4) continue;
        for (const q of s.sets) {
          if (f.x < q.box[0] || f.x > q.box[2] || f.z < q.box[1] || f.z > q.box[3]) continue;
          for (const o of q.solids) {
            // (a solid's own figure, or those it says may stand in it: the birdwatcher in his heap, by name)
            if (o.fig || (o.of && o.of.includes(f.name))) continue;
            const d = Math.hypot(f.x - o.x, f.z - o.z);
            if (d < o.r - 0.08 && !s.ownSolid(f, o))
              lasting(
                s,
                'solid',
                f.name,
                `stands ${r2(o.r - d)} inside a solid (r ${r2(o.r)}) at ${r2(o.x)}, ${r2(o.z)} on ${q.name}`,
                o.r - d,
                live,
                [[f.x, (f.y || 0) + f.H * 0.5, f.z]]
              );
          }
          // (over it in the air it is in nobody's way: the unicorn's flutter over a hedge)
          if ((f.lift || 0) > 0.3) continue;
          // (a wall right under someone is theirs: the rocking horse's own block)
          for (const w of q.walls) {
            const [wx, wz, hx, hz] = w;
            if (
              !w.of?.includes(f.name) &&
              Math.abs(f.x - wx) < hx - 0.05 &&
              Math.abs(f.z - wz) < hz - 0.05 &&
              Math.hypot(f.x - wx, f.z - wz) > 0.06
            )
              lasting(
                s,
                'solid',
                f.name,
                `stands inside a wall at ${r2(wx)}, ${r2(wz)} on ${q.name}`,
                Math.min(hx - Math.abs(f.x - wx), hz - Math.abs(f.z - wz)),
                live,
                [[f.x, (f.y || 0) + f.H * 0.5, f.z]]
              );
          }
        }
      }
      // ---- she is hidden behind something: a ray from the camera to her middle, and if that is blocked to her head and
      // feet too, every tenth frame (things in the world are cut card with no see-through parts; figures are left out:
      // their cards have see-through margins, and two figures are the cards check's)
      const girl = s.girl;
      if (shown.includes(girl) && !s.film) {
        if (frameNo % 10 === 0) {
          const y0 = (girl.y || 0) + (girl.lift || 0),
            pts = [0.55, 0.9, 0.2].map(k => new THREE.Vector3(girl.x, y0 + girl.H * k, girl.z)),
            roots = s.sets.filter(q => q.root.visible).map(q => q.root);
          let blocked = 0,
            by = null;
          for (const p of pts) {
            const d = p.distanceTo(cam.position);
            ray.set(cam.position, p.clone().sub(cam.position).normalize());
            // (a sprite asks the ray which camera it is seen from)
            ray.camera = cam;
            ray.far = d - 0.25;
            ray.near = 0;
            const hit = ray
              .intersectObjects(roots, true)
              .find(
                h =>
                  h.object.isMesh &&
                  !h.object.userData.fig &&
                  visibleUp(h.object) &&
                  !(h.object.material && (h.object.material.opacity < 0.5 || h.object.material.visible === false))
              );
            if (!hit) break;
            blocked++;
            by = by || hit;
          }
          hiddenProbe = blocked === 3 ? by : null;
        }
        if (hiddenProbe) {
          const o = hiddenProbe.object,
            p = hiddenProbe.point;
          lasting(
            s,
            'hidden',
            'girl',
            `hidden behind ${o.name || o.parent?.name || 'something'} at ${r2(p.x)}, ${r2(p.y)}, ${r2(p.z)}`,
            1,
            live,
            [
              [p.x, p.y, p.z],
              [girl.x, (girl.y || 0) + girl.H * 0.5, girl.z]
            ]
          );
        }
      } else hiddenProbe = null;
    }
    // an overlap not seen this frame is over
    for (const [k, o] of open) if (!live.has(k) && o.last !== frameNo) open.delete(k);
    prevCam.copy(cam.position);
    prevHer.set(s.girl.x, s.girl.y, s.girl.z);
    prevDir.copy(dir);
    havePrev = !letOff;
    if (s.cut) {
      w.meantCut = null;
      if (!letOff) lastCut = clock;
    }
    // keep this frame's picture for the next frame's "before"
    pic(s.canvas, prevPic);
    picOk = true;
  };

  /** what it wrote down: `take` gives the pictures too and starts afresh */
  w.report = (take = false) => {
    const evs = w.events.map(e => {
      const { lastAt, pic, ...rest } = e;
      return take ? { ...rest, pic } : rest;
    });
    if (take) {
      w.events = [];
      recent.clear();
      open.clear();
    }
    return { on: true, counted: evs.filter(e => e.counted).length, events: evs };
  };
  return w;
}
