// Looking after the animals of the farm, at the table in the pasture where the calf's bottle stands:
//   brush    she takes it off the table; whoever she taps next is brushed: she goes and stands at its side behind its head, and three long
//            strokes go down its coat, the brush flat on it. Then it answers, each in its own way. She keeps the brush for the next one
//   pail     apples, carrots and a tuft of hay, always full. Whoever she taps with it gets it set down before its nose and eats,
//            head down; then it is in her hands again. A tap on her, or on the table, and either goes back
// Her arm with the brush is a card of its own that turns at her shoulder (kids.js 'borstelarm'), and each frame it is laid to where the brush has
// to be on the animal's own drawing: so it is never beside the coat, nor in it.
import { THREE } from './kit.js';
import { E, C, U, P, S as SM, piece, ink, line } from './cut.js';
import { kidPoints, brushArm, groomBrush, BRUSH_BENDS, BRUSH_HEAD } from './kids.js';
import { nameAt } from './likes.js';
import { fed } from './farmbits.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  ease = k => k * k * (3 - 2 * k);

/** the brush: 0 lying on its bristles, seen from the side; 1 held up by its handle */
const BRUSH = {
  w: 140,
  h: 140,
  frames: 2,
  thing: true,
  size: 0.5,
  draw(g, f = 0) {
    if (f) {
      g.save();
      g.translate(70, 128);
      g.rotate(-Math.PI / 2);
      g.scale(1.65, 1.65);
      groomBrush(g, 4, 0);
      g.restore();
      return;
    }
    const tips = [[12, 112]];
    for (let i = 0; i <= 12; i++) tips.push([10 + i * 5, i % 2 ? 127 : 133]);
    tips.push([68, 112]);
    piece(g, '#F3E2BC', P(tips), 0.5);
    piece(g, '#B0713F', U(E(40, 107, 34, 11), C(60, 108, 124, 101, 7.5, 8.5)), 0.8);
    piece(g, '#3F93A6', c => c.roundRect(8, 94, 62, 20, 10), 0.6);
    ink(g, '#8FD0D6', c => c.roundRect(17, 98, 42, 7, 3.5));
  }
};
/** the pail with what they like; 1 and 2: some of it eaten */
const PAIL = {
  w: 130,
  h: 150,
  frames: 3,
  thing: true,
  size: 0.46,
  draw(g, f = 0) {
    const low = f * 7;
    // the far rim, then the food, then the front
    piece(g, '#4E7C88', E(65, 72, 47, 11), 0.4);
    g.save();
    g.translate(0, low);
    for (const [x, y, a] of [[30, 34, -0.5], [44, 26, -0.2], [90, 28, 0.35], [102, 38, 0.6]])
      line(g, '#E3C461', 5, [[65, 78], [x, y], [x + a * 16, y - 8]]);
    piece(g, '#7FA676', U(C(84, 44, 98, 24, 5), C(82, 44, 84, 20, 5)), 0.4);
    piece(g, '#E2803E', C(82, 48, 70, 84, 10, 7), 0.6);
    piece(g, '#C9483F', E(46, 58, 17, 16), 0.7);
    piece(g, '#8FB35E', E(66, 66, 15, 14), 0.6);
    piece(g, '#D9574F', E(94, 68, 15, 14), 0.6);
    ink(g, 'rgba(255,255,255,.5)', E(40, 52, 4, 3, -0.6));
    line(g, '#8A6242', 3, [[46, 43], [49, 36]]);
    g.restore();
    piece(g, '#5F8F9B', SM([[18, 73], [40, 81], [65, 84], [90, 81], [112, 73], [106, 110], [100, 142], [65, 146], [30, 142], [24, 110]]), 0.8);
    piece(g, '#FCF3E0', P([[21, 94], [44, 102], [65, 104], [86, 102], [109, 94], [107, 107], [86, 115], [65, 117], [44, 115], [23, 107]]), 0.3);
    line(g, '#8A8F94', 4, [[19, 80], [26, 112], [48, 130], [82, 130], [104, 112], [111, 80]]);
  }
};

/* the coat on each one's drawing where the brush may go: the middle and how far the brush's own middle goes from it to the side and up or down, in
   parts of the card. `as`: the drawing it stands (or lies) in meanwhile, else the one it is in; `fluff`: what comes off */
const COAT = {
  koe: { at: [0.4, 0.56], go: [0.1, 0.1], as: 0, fluff: ['#fffdf8', '#efe2cc', '#f6efe2'] },
  kalf: { at: [0.4, 0.57], go: [0.08, 0.06], as: 0, fluff: ['#fffdf8', '#efe2cc', '#f6efe2'] },
  geit: { at: [0.37, 0.58], go: [0.08, 0.045], as: 0, fluff: ['#f6eedd', '#e4d8c2'] },
  schaap: { at: [0.38, 0.67], go: [0.07, 0.06], fluff: ['#fbf7ee', '#f6efe2', '#fffdf8'], shorn: { at: [0.42, 0.75], go: [0.05, 0.02] } },
  lam: { at: [0.39, 0.68], go: [0.05, 0.035], as: 0, fluff: ['#fbf7ee', '#fffdf8'] },
  varken: { at: [0.37, 0.7], go: [0.08, 0.06], as: 3, fluff: ['#8d6a48', '#7d6f62', '#b5a999'] },
  big: { at: [0.4, 0.58], go: [0.06, 0.03], as: 0, fluff: ['#8d6a48', '#f6bfcb'] },
  ezeltje: { at: [0.36, 0.6], go: [0.09, 0.06], as: 0, fluff: ['#a39a9a', '#8b8180', '#c9c1bd'] },
  ezelveulen: { at: [0.35, 0.61], go: [0.06, 0.05], as: 0, fluff: ['#c4a88c', '#a9886a'] },
  unicorn: { at: [0.4, 0.64], go: [0.08, 0.05], as: 0, fluff: ['#fffdf8', '#f4a6c4', '#bba6ea', '#9fd8d0'] }
};
/* where the nose is once the head is down, on the drawings `chew` it goes to and fro between; `dip`: how far the whole card bows as well */
const MUZZLE = {
  koe: { at: [0.84, 0.76], chew: [20, 21] },
  kalf: { at: [0.81, 0.75], chew: [20, 21] },
  geit: { at: [0.85, 0.77], chew: [20, 21] },
  schaap: { at: [0.72, 0.82], chew: [20, 21], out: 0.13 },
  lam: { at: [0.7, 0.76], chew: [20, 21], out: 0.14 },
  varken: { at: [0.86, 0.62], chew: [0, 0], dip: 0.1 },
  big: { at: [0.86, 0.62], chew: [0, 0], dip: 0.1, tip: true },
  ezeltje: { at: [0.87, 0.71], chew: [3, 3], dip: 0.04 },
  ezelveulen: { at: [0.67, 0.82], chew: [3, 3], dip: 0.04, out: 0.12 },
  unicorn: { at: [0.88, 0.6], chew: [0, 0], dip: 0.26 },
  kip: { at: [0.9, 0.36], chew: [0, 0], dip: 0.34 }
};
const nameOf = w => (/^big\d*$/.test(w.name) ? 'big' : nameAt(w));

/** what the bottle, the brush and the pail are together, for the set: whoever one of them is busy with stands still. Stepped as one */
export const together = (...tools) => ({
  busy: () => tools.some(q => q.busy()),
  // (asked for things without a figure too: the nest, the lamps, the walls. With nobody being fed those all counted as the one who eats, and stood still for good)
  still: w => !!w && tools.some(q => q.still(w)),
  state: () => {
    const all = tools.map(q => q.state());
    return { ...all[0], held: all.some(q => q.held), drinking: all.map(q => q.drinking).find(Boolean) || null };
  },
  step: e => {
    for (const q of tools) q.step(e);
  }
});

/** somebody kept where they are, side on, in one drawing. Their own `act` (it would set another drawing) waits until let go */
const pinned = w => {
  const p = { x: w.x, z: w.z, y: w.y, floatY: w.floatY, face: w.face },
    act = w.act,
    kept = w.with;
  let drawing = w.frame;
  w.act = () => w.setFrame(drawing, 'side');
  return {
    face: v => (p.face = v),
    draw(i) {
      drawing = i;
    },
    hold(lean = 0) {
      w.poseName = null;
      if (w.view !== 'side' || w.frame !== drawing) w.setFrame(drawing, 'side');
      Object.assign(w, p);
      w.mesh.scale.x = p.face;
      w.walking = false;
      w.lean = lean;
    },
    go() {
      w.act = act;
      w.lean = 0;
      setTimeout(() => (w.with = kept), 1500);
    }
  };
};
const HEARTS = ['#f4a6c4', '#f8dde4', '#fcf8f1'];
const hearts = (S, w, n = 9) => S.confetti(w.x, (w.y || 0) + w.H * 0.9, w.z, HEARTS, n, S.heartGeo, 1.8);

/* how each one likes being brushed: [seconds after it, what happens (w its card, p its pin, S)] */
const glad = {
  // eyes shut, and a long low moo
  koe: (w, p, S) => [[0, () => (p.draw(3), S.sfx.moo(), hearts(S, w, 6))], [1.5, () => p.draw(0)]],
  // it cannot stand still for joy
  kalf: (w, p, S) => [[0, () => (p.draw(3), (w.hopV = 3), S.sfx.calf())], [0.55, () => p.draw(0)], [0.8, () => (p.draw(3), (w.hopV = 2.6), hearts(S, w))], [1.3, () => p.draw(0)]],
  geit: (w, p, S) => [[0, () => (p.draw(3), S.sfx.goat())], [0.9, () => (p.draw(0), hearts(S, w, 6))]],
  // brushed wool stands on end: a ball of a sheep
  schaap: (w, p, S) => [[0.05, () => (w.frame === 0 ? ((p.puff = true), p.draw(3), S.sfx.puff()) : S.sfx.bleat(), (w.hopV = 2.2))], [0.5, () => hearts(S, w, 6)]],
  lam: (w, p, S) => [[0, () => (p.draw(3), (w.hopV = 3.4), S.sfx.lamb())], [0.6, () => p.draw(0)], [0.75, () => hearts(S, w)]],
  // clean at last, and very surprised. Not for long
  varken: (w, p, S) => [[0, () => (p.draw(5), S.sfx.oink())], [1.7, () => hearts(S, w, 5)], [2.6, () => (S.sfx.splash(), p.draw(3), S.confetti(w.x, (w.y || 0) + 0.25, w.z + 0.1, COAT.varken.fluff, 14, undefined, 2))]],
  // wriggling with its whole body: it tickles
  big: (w, p, S) => [0, 0.14, 0.28, 0.42, 0.56, 0.7].map((t, i) => [t, () => ((p.sway = i === 5 ? 0 : i % 2 ? 0.13 : -0.13), i % 2 || S.sfx.squeak(), i === 5 && hearts(S, w, 6))]),
  ezeltje: (w, p, S) => [[0, () => (p.draw(7), S.sfx.heehaw())], [1.3, () => (p.draw(0), hearts(S, w, 6))]],
  // so nice that it has to sit down
  ezelveulen: (w, p, S) => [[0, () => (p.draw(6), S.sfx.heehee())], [0.6, () => hearts(S, w, 6)], [1.8, () => p.draw(0)]],
  unicorn: (w, p, S) => [[0, () => ((w.hopV = 2.6), S.sfx.neigh())], [0.3, () => (hearts(S, w, 12), S.confetti(w.x, (w.y || 0) + 0.6, w.z + 0.1, ['#fff3c4', '#f2c65c', '#fffdf6'], 12, undefined, 1.6, true))]]
};
/* and how each one says thank you with its mouth full */
const thanks = {
  koe: (w, p, S) => [[0, () => p.draw(5)], [0.3, () => p.draw(6)], [0.6, () => (p.draw(0), S.sfx.moo())]],
  kalf: (w, p, S) => [[0, () => (p.draw(7), S.sfx.burp())], [1, () => p.draw(0)]],
  geit: (w, p, S) => [[0, () => (p.draw(0), S.sfx.goat())]],
  schaap: (w, p, S) => [[0, () => (p.draw(0), S.sfx.bleat(), (w.hopV = 1.6))]],
  lam: (w, p, S) => [[0, () => (p.draw(0), S.sfx.lamb(), (w.hopV = 2.4))]],
  varken: (w, p, S) => [[0, () => S.sfx.burp()], [0.7, () => ((w.hopV = 1.6), S.sfx.oink())]],
  big: (w, p, S) => [[0, () => (S.sfx.burp(), (w.hopV = 2.2))]],
  ezeltje: (w, p, S) => [[0, () => (p.draw(5), S.sfx.heehaw())], [0.7, () => p.draw(0)]],
  ezelveulen: (w, p, S) => [[0, () => (p.draw(5), S.sfx.heehee())], [0.6, () => p.draw(0)]],
  unicorn: (w, p, S) => [[0, () => ((w.hopV = 2.4), S.sfx.neigh())]],
  kip: (w, p, S) => [[0, () => ((w.hopV = 2), S.sfx.cluck())]]
};
/** runs such a list */
const run = list => {
  let t = 0;
  const left = list.slice().sort((a, b) => a[0] - b[0]),
    end = left.at(-1)[0] + 0.5;
  return dt => {
    t += dt;
    while (left.length && left[0][0] <= t) left.shift()[1]();
    return t >= end;
  };
};

/** one thing with a place of its own that she carries: taken with a tap, put back with a tap on her or on it. `lie()` sets its look at home,
 *  `carry(h)` gives where it is for hands at h */
function carried(S, f, home, { lie, carry }) {
  const { girl, sfx } = S,
    me = {},
    way = S.glide(),
    q = { held: false, back: null, away: false };
  let inHand = false;
  const rest = () => {
    [f.x, f.z] = [home[0], home[1]];
    f.floatY = f.y = home[2];
    f.lean = 0;
    f.face = 1;
    f.with = null;
    f.g.visible = true;
    lie();
  };
  f.thing = true;
  rest();
  const putBack = () => {
    if (q.away) return;
    q.held = false;
    f.with = null;
    f.g.visible = true;
    girl.poseName = null;
    q.back = { x: f.x, y: f.y, z: f.z, lean: f.lean, t: 0 };
  };
  // (from the front, else round a corner of the table: an animal may be standing just there)
  const walk = then => {
    const spots = [[-0.12, 0.5], [-0.5, 0.55], [0.4, 0.55], [0.1, -0.5], [-0.4, -0.5]].map(([x, z]) => [home[0] + x, home[1] + z]),
      [x, z] = spots.find(([x, z]) => S.heightAt(x, z) !== null && S.room(x, z)) || spots[0];
    S.walkThen(x, z, () => (S.faceTo(home[0] + 0.1, home[1]), then()), 0.6);
  };
  f.onTap = () => {
    if (S.playing() || q.away || q.back) return;
    if (q.held) return walk(() => q.held && (S.hands.free(me), putBack()));
    walk(() => {
      if (q.held || q.back) return;
      q.take();
      sfx.hop();
    });
  };
  q.take = () => {
    S.hands.take(me, putBack);
    q.held = true;
    q.away = false;
    inHand = false;
    f.with = girl;
  };
  /** done with whoever had it: hers again, or home by itself when she took something else or went off */
  q.again = near => {
    q.away = false;
    f.g.visible = true;
    if (near && !S.hands.busy(me)) q.take();
    else {
      S.hands.free(me);
      putBack();
    }
  };
  q.step = dt => {
    if (q.held && !q.away) {
      f.g.visible = !S.playing();
      if (S.playing()) return;
      girl.poseName = 'hold';
      const to = carry(S.hand());
      if (!inHand) way.start([f.x, f.y, f.z], Math.max(0.24, Math.hypot(to[0] - f.x, to[1] - f.y, to[2] - f.z) / 4));
      inHand = true;
      [f.x, f.y, f.z] = way.at(to, dt);
      f.floatY = f.y;
      f.face = girl.face;
      f.lean += ((to[3] || 0) - f.lean) * Math.min(1, dt * 10);
    } else if (q.back) {
      const b = q.back,
        k = Math.min(1, (b.t += dt) / 0.7);
      lie();
      f.x = b.x + (home[0] - b.x) * k;
      f.z = b.z + (home[1] - b.z) * k;
      f.floatY = f.y = b.y + (home[2] - b.y) * k + Math.sin(k * Math.PI) * 0.18;
      f.lean = b.lean * (1 - k);
      if (k >= 1) {
        q.back = null;
        rest();
        sfx.click();
      }
    }
  };
  return q;
}

const WAY = 0.3, // seconds: up to its side, and back
  STROKE = 1.0,
  STROKES = 3;
/** post: [x, z, y], where it lies (the set's measure) */
export function brush(S, [px, pz, py]) {
  const { girl, sfx } = S,
    f = S.figure('borstel', BRUSH),
    [hx, hz] = S.at([px, pz]),
    mine = carried(S, f, [hx, hz, py], {
      lie: () => f.setFrame(0),
      // (towards us or away from us she holds it out flat to the side, or it is before her cheek)
      carry: h => (f.setFrame(1), girl.view === 'side'
        ? [h.x + girl.face * 0.02, h.y - 0.05, h.z + 0.05, -girl.face * 0.75]
        : [h.x + girl.face * 0.04, h.y - 0.06, h.z + 0.05, -girl.face * 1.4])
    });
  let going = null, // { w, pin, left }: she is on her way to it
    job = null,
    brushed = 0;

  /* ---------------- her arm: a card on hers, turning at her shoulder ---------------- */
  const armMat = girl.mat.clone(),
    arm = new THREE.Mesh(girl.mesh.geometry, armMat),
    joint = new THREE.Group();
  arm.castShadow = true;
  arm.raycast = () => {};
  joint.add(arm);
  joint.visible = false;
  const unit = () => girl.H / girl.h,
    /** a point of her drawing, on her card (from the middle of its foot) */
    onCard = ([x, y]) => [(x - girl.w / 2) * unit(), girl.H - y * unit()],
    a = new THREE.Vector3(),
    b = new THREE.Vector3();
  /** the coat's point [across, down] of w's drawing, in the world */
  const spotOn = (w, [fx, fy], out) => {
    w.mesh.updateWorldMatrix(true, false);
    return w.mesh.localToWorld(out.set((fx - 0.5) * w.W, (1 - fy) * w.H, 0));
  };
  /** lays the arm so that the middle of the brush is seen exactly on `p` (world) */
  const reachTo = p => {
    const m = girl.mesh;
    if (joint.parent !== m) m.add(joint);
    const s = kidPoints(girl.kid, 'side', girl.poseOf(girl.frame), girl.frame).shoulder;
    joint.visible = girl.view === 'side' && /^borstel/.test(girl.poseOf(girl.frame)) && !!s;
    if (!joint.visible) return;
    m.updateWorldMatrix(true, false);
    m.worldToLocal(a.copy(p));
    m.worldToLocal(S.camera.getWorldPosition(b));
    // (along our line of sight onto her own card, a little before it)
    const Z = 0.03,
      k = (Z - b.z) / (a.z - b.z || 1e-6),
      tx = b.x + (a.x - b.x) * k,
      ty = b.y + (a.y - b.y) * k,
      [sx, sy] = onCard(s),
      far = Math.hypot(tx - sx, ty - sy) / unit(),
      { shoulder, arm: long } = brushArm(girl.kid, 0),
      bend = clamp(Math.round((1 - (far - BRUSH_HEAD) / long) / 0.09), 0, BRUSH_BENDS - 1),
      { reach } = brushArm(girl.kid, bend),
      [ox, oy] = onCard(shoulder);
    const pic = girl.drawing(bend, 'borstelarm');
    if (armMat.map !== pic) armMat.map = pic;
    arm.geometry = girl.mesh.geometry;
    arm.position.set(-ox, -oy, 0);
    joint.position.set(sx, sy, Z);
    joint.rotation.z = Math.atan2(ty - sy, tx - sx);
    // (what is left between two drawings of the arm: a few parts in a hundred)
    joint.scale.set(clamp(far / reach, 0.85, 1.2), 1, 1);
    return far / reach;
  };

  /* ---------------- where she stands for it ---------------- */
  const right = () => [Math.cos(S.camYaw()), -Math.sin(S.camYaw())],
    toUs = () => [Math.sin(S.camYaw()), Math.cos(S.camYaw())];
  /** for w, standing with its nose to `face`: which pose, how far the strokes go, how far behind the middle of the coat she stands */
  const plan = (w, face) => {
    const c = COAT[nameOf(w)],
      q = w.frame === 4 && c.shorn ? c.shorn : c,
      y0 = w.y || 0,
      g0 = S.heightAt(girl.x, girl.z) ?? girl.y ?? y0,
      high = v => y0 + (1 - v) * w.H - g0,
      mid = high(q.at[1]);
    // (the lowest she has to: standing, on her knees, on her knees and bent over)
    let pose, s, h;
    for (pose of ['borstel', 'borstel1', 'borstel2']) {
      s = kidPoints(girl.kid, 'side', pose, 0).shoulder;
      h = onCard(s);
      if (h[1] - mid <= 0.27) break;
    }
    // (never up before her own face)
    const top = Math.min(high(q.at[1] - q.go[1]), h[1] + 0.14),
      low = Math.min(high(q.at[1] + q.go[1]), top - 0.04),
      fy = v => 1 - (v + g0 - y0) / w.H,
      R = (KNOWN(girl.kid) + BRUSH_HEAD) * unit() * 0.9,
      dy = (top + low) / 2 - h[1],
      dx = Math.sqrt(Math.max(0.02, R * R - dy * dy));
    return { q, pose, face, top: fy(top), low: fy(low), behind: dx + h[0], tall: h[1] };
  };
  const KNOWN = who => brushArm(who, 0).arm;
  /** her place (world) when the brush is at `fx` across */
  const place = (w, p, fx, before) => {
    const [rx, rz] = right(),
      [tx, tz] = toUs(),
      off = p.face * ((fx - 0.5) * w.W - p.behind);
    return [w.x + rx * off + tx * before, w.z + rz * off + tz * before];
  };
  const canStand = (x, z) => S.heightAt(x, z) !== null && Math.abs(S.heightAt(x, z) - (girl.y || 0)) < 0.7 && S.room(x, z);

  const offer = w => {
    if (!mine.held || S.playing() || job || !w.mesh || !COAT[nameOf(w)] || w.perched || w.away) return false;
    // (asleep: let it)
    if (S.eve() > 0.5 && w !== S.uni) return false;
    if (going?.w === w) return 'borstel';
    drop();
    const pin = pinned(w);
    // at its tail's side, so that its face shows; if she cannot stand there it turns round
    let p = plan(w, w.face);
    let [x, z] = place(w, p, p.q.at[0], 0.42);
    if (!canStand(x, z)) {
      const o = plan(w, -w.face),
        [x2, z2] = place(w, o, o.q.at[0], 0.42);
      if (canStand(x2, z2)) {
        [p, x, z] = [o, x2, z2];
        pin.face(o.face);
      }
    }
    const as = COAT[nameOf(w)].as;
    pin.draw(as ?? ([0, 3, 4].includes(w.frame) ? w.frame : 0));
    going = { w, pin, left: 8 };
    S.walkThen(
      x,
      z,
      () => {
        if (going?.w !== w || !mine.held || S.playing()) return;
        // (not close enough after all, something is in the way: it is not brushed from afar)
        if (Math.hypot(girl.x - x, girl.z - z) > 0.45) return drop();
        start(w, pin, plan(w, p.face));
      },
      0.4
    );
    return 'borstel';
  };
  offer.quiet = true;
  S.offer(offer);
  const drop = () => {
    going?.pin.go();
    going = null;
  };

  function start(w, pin, p) {
    going = null;
    w.with = girl;
    const from = [girl.x, girl.z];
    job = { w, pin, p, t: -WAY, stroke: -1, from, x: from[0], z: from[1], pet: null, puffed: 0 };
    const lanes = [p.q.at[0] - p.q.go[0] * 0.8, p.q.at[0] + p.q.go[0] * 0.1, p.q.at[0] + p.q.go[0]];
    /** where the brush is `t` seconds in: down along the coat and a little back, slowly; lightly up again to the next lane */
    const at = t => {
      const n = clamp(Math.floor(t / STROKE), 0, STROKES - 1),
        u = clamp(t / STROKE - n, 0, 1),
        slip = p.q.go[0] * 0.35,
        next = lanes[Math.min(n + 1, STROKES - 1)];
      if (u < 0.68) {
        const k = ease(u / 0.68);
        return [lanes[n] - slip * k, p.top + (p.low - p.top) * k, n, true];
      }
      const k = ease((u - 0.68) / 0.32);
      if (n === STROKES - 1) return [lanes[n] - slip, p.low, n, false];
      return [lanes[n] - slip + (next - lanes[n] + slip) * k, p.low + (p.top - p.low) * k, n, false];
    };
    const face = () => {
      girl.face = p.face;
      girl.view = 'side';
    };
    const toy = {
      name: 'borstelen',
      walks: true,
      step(dt) {
        const j = job;
        if (!j) return S.stopPlay();
        j.t += dt;
        const T = STROKES * STROKE,
          [fx, fy, n, down] = at(Math.max(0, j.t));
        // she goes along with the brush: a small step when it moves on, and she leans into the stroke
        const [gx, gz] = place(w, p, fx, 0.16),
          was = [girl.x, girl.z];
        if (j.t < 0) {
          const k = ease(1 + j.t / WAY);
          girl.x = from[0] + (gx - from[0]) * k;
          girl.z = from[1] + (gz - from[1]) * k;
          girl.poseName = null;
          toy.walks = true;
        } else if (j.t < T) {
          const k = Math.min(1, dt * 11);
          girl.x += (gx - girl.x) * k;
          girl.z += (gz - girl.z) * k;
          toy.walks = p.pose === 'borstel' && !down && Math.hypot(girl.x - was[0], girl.z - was[1]) / dt > 0.12;
          girl.poseName = p.pose;
          const along = (fy - p.top) / (p.low - p.top || 1);
          girl.lean = -p.face * 0.07 * Math.sin(clamp(along, 0, 1) * Math.PI * 0.5) * (p.pose === 'borstel' ? 1 : 0.4);
          j.on = [fx, fy];
          if (n !== j.stroke && down) {
            j.stroke = n;
            sfx.brush();
          }
          if (!down && j.puffed <= n) {
            j.puffed = n + 1;
            const s = spotOn(w, [fx, fy], a);
            S.confetti(s.x, s.y, s.z + 0.12, COAT[nameOf(w)].fluff, 7, undefined, 0.9, true);
          }
        } else {
          const k = ease(Math.min(1, (j.t - T) / WAY));
          j.on = null;
          j.end ??= [girl.x, girl.z];
          girl.lean = 0;
          girl.poseName = k < 1 ? null : 'hold';
          girl.x = j.end[0] + (from[0] - j.end[0]) * k;
          girl.z = j.end[1] + (from[1] - j.end[1]) * k;
          toy.walks = k < 1;
          if (k >= 1) {
            girl.poseName = null;
            joint.visible = false;
            S.stopPlay();
            j.done = true;
          }
        }
        face();
        // (with her own arm or without it: at once, not at the next stop-motion tick, or for a moment she had two or none)
        if (girl.drawnPose !== girl.poseName) girl.setFrame(0, 'side');
        girl.y = S.heightAt(girl.x, girl.z) ?? girl.y;
      }
    };
    S.play(toy);
  }

  return {
    busy: () => mine.held || !!job,
    still: w => job?.w === w || going?.w === w,
    state: () => ({ held: mine.held, brushing: job?.w.name || null, stroke: job?.stroke ?? null, brushed, reach: job?.reach || null, home: !mine.held && !mine.back }),
    step({ dt }) {
      mine.step(dt);
      if (going) {
        going.pin.hold();
        if ((going.left -= dt) < 0 || !mine.held) drop();
      }
      if (!job) return;
      const { w, pin } = job;
      const over = job.t >= STROKES * STROKE;
      pin.hold(over ? pin.sway || 0 : 0);
      if (job.on) job.reach = reachTo(spotOn(w, job.on, new THREE.Vector3()));
      else joint.visible = false;
      if (over) {
        job.pet ??= run(glad[nameOf(w)](w, pin, S));
        if (job.pet(dt) && job.done) {
          pin.go();
          // (its wool stays up for a while: the sheep's own puff)
          if (pin.puff) w.onTap?.();
          job = null;
          brushed++;
        }
      }
    }
  };
}

/** post: [x, z, y], where it stands beside the table */
export function pail(S, [px, pz, py]) {
  const { girl, sfx } = S,
    f = S.figure('voeremmer', PAIL),
    [hx, hz] = S.at([px, pz]),
    mine = carried(S, f, [hx, hz, py], {
      lie: () => f.setFrame(0),
      carry: h => [h.x + girl.face * 0.07, h.y - 0.2, h.z + 0.06, 0]
    });
  let wanted = null,
    meal = null,
    stepped = false,
    fedMany = 0;
  const p3 = new THREE.Vector3(),
    // how far from the middle of w the pail goes: before its nose
    ahead = (w, m) => (m.at[0] - 0.5) * w.W + (m.tip ? 0.24 : m.out || 0.05) + (m.dip || 0) * 0.3,
    can = w => !!w?.mesh && !!MUZZLE[nameOf(w)] && !w.perched && !w.away;
  // (she keeps clear of the pail)
  (S.feeds ??= new Set()).add(w => mine.held && Math.max(0.89, MUZZLE[nameOf(w)] ? ahead(w, MUZZLE[nameOf(w)]) + 0.46 : 0));
  const drop = () => {
    wanted?.pin.go();
    wanted = null;
  };
  const offer = w => {
    if (meal && meal.w === w) return 'emmer';
    if (!mine.held || meal || !can(w)) return false;
    // (right before it she would hide it, and the pail: a few steps to its side first)
    const [rx, rz] = [Math.cos(S.camYaw()), -Math.sin(S.camYaw())],
      off = (girl.x - w.x) * rx + (girl.z - w.z) * rz;
    if (Math.abs(off) < 0.55 && !stepped) {
      const gap = Math.max(0.89, ahead(w, MUZZLE[nameOf(w)]) + 0.46),
        spot = [Math.sign(off) || 1, -Math.sign(off) || -1]
          .map(s => [w.x + s * gap * rx, w.z + s * gap * rz])
          .find(([x, z]) => S.heightAt(x, z) !== null && S.room(x, z));
      if (spot) {
        if (wanted?.w !== w) (drop(), (wanted = { w, pin: pinned(w), left: 8 }));
        S.walkThen(...spot, () => ((stepped = true), offer(w), (stepped = false)), 1);
        return 'emmer';
      }
    }
    const pin = wanted?.w === w ? wanted.pin : (drop(), pinned(w));
    wanted = null;
    const m = MUZZLE[nameOf(w)];
    pin.face(girl.x < w.x ? -1 : 1);
    pin.draw(0);
    pin.hold();
    w.with = f;
    // before its nose: where that will be once its head is down
    w.mesh.updateWorldMatrix(true, false);
    w.mesh.localToWorld(p3.set(ahead(w, m), 0, 0));
    const ux = Math.sin(S.camYaw()) * 0.13,
      uz = Math.cos(S.camYaw()) * 0.13,
      side = girl.x < w.x ? -1 : 1,
      x = p3.x + ux,
      z = p3.z + uz,
      y = S.heightAt(x, z) ?? w.y ?? 0;
    mine.away = true;
    meal = { w, pin, m, t: 0, bites: 0, from: [f.x, f.y, f.z], at: [x, y, z], side, pet: null };
    return 'emmer';
  };
  offer.quiet = true;
  S.offer(offer, w => {
    if (meal && w && meal.w === w) return 'emmer';
    if (!mine.held || S.playing()) return null;
    if (!w) return 'emmer';
    if (!can(w)) return null;
    if (wanted?.w !== w) {
      drop();
      wanted = { w, pin: pinned(w), left: 8 };
      wanted.pin.draw(0);
    }
    if (!w.feedAt) w.feedAt = () => fed(S, w);
    return 'emmer';
  });
  const DOWN = 0.5,
    BITE = 0.52,
    BITES = 5;
  return {
    busy: () => mine.held || !!meal,
    still: w => meal?.w === w || wanted?.w === w,
    state: () => ({ held: mine.held && !mine.away, drinking: meal?.w.name || null, fed: fedMany, home: !mine.held && !mine.back && !mine.away }),
    step({ dt }) {
      mine.step(dt);
      if (wanted) {
        wanted.pin.hold();
        if ((wanted.left -= dt) < 0 || !mine.held) drop();
      }
      if (!meal) return;
      const j = meal,
        { w, pin, m } = j;
      j.t += dt;
      const k = ease(Math.min(1, j.t / DOWN)),
        eating = j.t - DOWN,
        tip = m.tip ? 1.25 : 0;
      f.g.visible = true;
      f.face = 1;
      f.lean = j.side * tip * k;
      f.x = j.from[0] + (j.at[0] - j.from[0]) * k;
      f.z = j.from[2] + (j.at[2] - j.from[2]) * k;
      f.floatY = f.y = j.from[1] + (j.at[1] + (m.tip ? 0.1 : 0) - j.from[1]) * k + Math.sin(k * Math.PI) * 0.06;
      if (!S.playing() && !girl.walking && j.t < DOWN * 0.8) girl.poseName = 'hold';
      else if (girl.poseName === 'hold') girl.poseName = null;
      let lean = 0;
      if (eating > 0 && eating < BITES * BITE) {
        const n = Math.floor(eating / BITE),
          u = eating / BITE - n;
        pin.draw(m.chew[u < 0.5 ? 0 : 1]);
        // (down to it, and up a little at each bite)
        lean = -j.side * (m.dip || 0) * (Math.min(1, eating / 0.25) * (0.8 + 0.2 * Math.cos(u * Math.PI * 2)));
        if (j.bites <= n) {
          j.bites = n + 1;
          sfx.munch();
          f.setFrame(n > 3 ? 2 : n > 1 ? 1 : 0);
          S.confetti(f.x, f.y + 0.3, f.z + 0.05, ['#e8c58f', '#e2803e', '#8fb35e', '#c9483f'], 4, undefined, 1.1);
        }
      } else if (eating >= BITES * BITE) {
        if (!j.pet) {
          pin.draw(0);
          j.pet = run(thanks[nameOf(w)](w, pin, S));
          hearts(S, w, 7);
          fedMany++;
          f.setFrame(0);
          // it is hers again, for the next one; or it goes home when she walked off
          mine.again(Math.hypot(girl.x - w.x, girl.z - w.z) < 2);
        }
        if (j.pet(dt)) {
          pin.go();
          meal = null;
          return;
        }
      }
      pin.hold(lean);
    }
  };
}
