// What a good swing on the village playground leads to (toys.js `swing` tells of it, set-dorp.js puts the two together).
//   sandShape    a big jump off it ends flat on her tummy in the sand, arms and legs out. A moment, a wriggle, and up she hops: her own shape
//                stays behind in the sand, and slowly fills up again. A tap or a push gets her up at once
//   flyingShoe   swinging really high her shoe flies off, somewhere else every time: onto the slide and down it, into the sand, onto the
//                father's newspaper. Off the swing she hops to it on one leg, in her sock, and puts it on. Pushed another way she goes
//                where she is sent, hopping; a tap on the shoe, or coming by it, and she has it back
import { THREE } from './kit.js';
import { S as curve, E, piece, ink, line } from './cut.js';
import { KID } from './kids.js';

const SAND = ['#ecd3a0', '#f7ecd0', '#e2c58a'],
  clamp01 = v => Math.max(0, Math.min(1, v)),
  ease = k => k * k * (3 - 2 * k);

/** o: { y: the top of the sand, sandy(x, z): is there sand (the world's measure), lands(x, z): told where she comes down } */
export function sandShape(S, o) {
  const { girl, sfx } = S,
    LIFE = 50,
    MOST = 4,
    holes = [];
  // the card she is while she lies there and gets up: her own drawing from behind, on a sheet that can turn every way
  const mat = new THREE.MeshStandardMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }),
    card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  card.visible = false;
  card.castShadow = true;
  card.userData.live = true;
  card.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  S.world(card);
  /** her head to the east (dir 1) or the west, her back to the sky */
  const flat = dir =>
    new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, dir), new THREE.Vector3(dir, 0, 0), new THREE.Vector3(0, 1, 0))
    );
  const show = i => {
    const m = girl.drawing(i, 'plat', 'back');
    if (mat.map === m) return;
    mat.map = card.customDepthMaterial.map = m;
    mat.needsUpdate = true;
  };
  /** her outline as a hole in the sand: a rim of thrown up sand, the shade of its near wall, its floor */
  const outline = dir => {
    const pic = girl.drawing(0, 'plat', 'back').image,
      M = 14,
      cut = (col, grow) => {
        const c = document.createElement('canvas');
        c.width = pic.width + 2 * M;
        c.height = pic.height + 2 * M;
        const g = c.getContext('2d');
        for (let i = 0; i < 16; i++) g.drawImage(pic, M + Math.cos((i / 8) * Math.PI) * grow, M + Math.sin((i / 8) * Math.PI) * grow);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = col;
        g.fillRect(0, 0, c.width, c.height);
        return c;
      };
    const c = cut('#fbf1d2', 9),
      g = c.getContext('2d'),
      deep = cut('#80592f', 1),
      dg = deep.getContext('2d');
    dg.globalCompositeOperation = 'source-atop';
    dg.drawImage(cut('#b0844a', 1), -dir * 8, -dir * 5);
    g.drawImage(deep, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { t, w: (c.width / pic.width) * girl.W, h: (c.height / pic.height) * girl.H };
  };
  const dig = (x, z, dir) => {
    while (holes.length >= MOST) fill(holes[0]);
    const { t, w, h } = outline(dir),
      m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1 })
      );
    m.quaternion.copy(flat(dir));
    m.receiveShadow = true;
    m.userData.live = m.userData.walkIn = true;
    S.world(m);
    m.position.set(x, o.y + 0.006 + holes.length * 0.001, z);
    holes.push({ m, x, z, age: 0 });
  };
  const fill = q => {
    holes.splice(holes.indexOf(q), 1);
    q.m.parent?.remove(q.m);
    q.m.geometry.dispose();
    q.m.material.map.dispose();
    q.m.material.dispose();
  };
  let lie = null;
  const from = new THREE.Vector3(),
    to = new THREE.Vector3(),
    up = new THREE.Quaternion(),
    Y = new THREE.Vector3(0, 1, 0);
  return {
    /** is there room for all of her, with the middle of her at (x, z)? */
    room: (x, z) => [-0.75, 0, 0.75].every(d => o.sandy(x + d, z - 0.45) && o.sandy(x + d, z + 0.45)),
    warm() {
      for (const i of [0, 1, 2]) girl.prime(i, 'plat', 'back');
    },
    /** down she comes, the middle of her at (x, z), her head towards `dir` */
    splat(x, z, dir) {
      show(0);
      o.lands?.(x, z);
      dig(x, z, dir);
      lie = { x, z, dir, t: 0, up: null };
      card.scale.set(girl.W, girl.H, 1);
      card.quaternion.copy(flat(dir));
      card.position.set(x, o.y + 0.03, z);
      card.visible = true;
      girl.mesh.visible = false;
      girl.x = x;
      girl.z = z;
      girl.lift = girl.lean = 0;
      girl.poseName = null;
      sfx.thud(1.4);
      sfx.puff();
      for (const d of [-0.5, 0, 0.5]) S.confetti(x + d, o.y + 0.1, z + 0.1, SAND, 9, undefined, 2);
    },
    /** her time in the sand, frame by frame; true: she is on her feet beside her shape */
    lying(dt, inp) {
      const q = lie;
      q.t += dt;
      if (!q.up) {
        // still; then her arms and legs wriggle
        show(q.t < 0.75 ? 0 : 1 + (Math.floor((q.t - 0.75) / 0.14) % 2));
        if (q.t < 0.4 || (q.t < 1.6 && !(inp.act || inp.x || inp.y))) return false;
        // (behind her shape, so that all of it is seen; no room there: in front of it, her back to us)
        const side = [-0.8, 0.72].find(d => S.free(q.x, q.z + d, o.y)) ?? 0;
        q.up = { t: 0, z: q.z + side, view: side < 0 ? 'front' : 'back' };
        show(0);
        sfx.hop();
      }
      q.up.t += dt;
      const k = clamp01(q.up.t / 0.42),
        e = ease(k);
      from.set(q.x, o.y + 0.03, q.z);
      to.set(q.x, o.y + girl.H / 2, q.up.z);
      card.position.lerpVectors(from, to, e);
      card.position.y += 1.5 * k * (1 - k);
      card.quaternion.slerpQuaternions(flat(q.dir), up.setFromAxisAngle(Y, girl.g.rotation.y), e);
      girl.z = q.z + (q.up.z - q.z) * e;
      girl.view = q.up.view;
      if (k < 1) return false;
      // (she looks at what she made, and hops for joy)
      lie = null;
      card.visible = false;
      girl.mesh.visible = true;
      girl.hopV = 2.2;
      sfx.giggle();
      S.confetti(q.x, o.y + 0.3, q.up.z, SAND, 8, undefined, 1.4);
      return true;
    },
    step({ dt }) {
      for (const q of [...holes]) {
        q.age += dt;
        // (the first third it lies there as fresh as it fell, then the sand runs back in)
        q.m.material.opacity = 1 - ease(clamp01((q.age / LIFE - 0.35) / 0.65));
        if (q.age > LIFE) fill(q);
      }
    },
    state: () => ({ holes: holes.map(q => [q.x, q.z, q.m.material.opacity]), lying: !!lie })
  };
}

/** a girl's shoe from the side, its toe to the right: frame 0 in the one sister's colour, 1 in the other's */
const SHOE = {
  w: 110,
  h: 70,
  frames: 2,
  size: 0.2,
  thing: true,
  draw(g, f) {
    const k = KID[f ? 'fenna' : 'anna'];
    piece(g, k.shoe2, curve([[14, 47], [55, 50], [97, 47], [96, 58], [55, 60], [15, 58]]));
    piece(g, k.shoe, curve([[15, 17], [28, 13], [40, 21], [56, 30], [80, 32], [97, 43], [94, 53], [55, 55], [17, 53]]), 0.6);
    ink(g, '#fbf3e6', E(31, 17, 11, 4.5));
    line(g, '#fbf3e6', 4, [
      [46, 25],
      [40, 45]
    ]);
    piece(g, '#fbf3e6', E(41, 40, 4.5, 4.5), 0.4);
  }
};

/** o: { y: the top of the sand, at: the swing [x, z], spots: { 1: [to the east], '-1': [to the west] }, father }. A spot is { x, z } on the
 *  sand, { slide: { x0, y0, x1, y1, z } } the chute it lands on and goes down, or { father: true } */
export function flyingShoe(S, o) {
  const { girl, sfx } = S,
    f = S.figure('schoen', SHOE),
    half = f.H / 2,
    turn = { 1: 0, '-1': 0 };
  f.g.visible = false;
  f.noAside = true;
  // (it turns about its middle: its card hangs from there)
  f.sink = -half;
  f.mesh.position.y = -half;
  let mode = null, // fly | slide | hop | lie | paper | back
    t = 0,
    a = null, // the arc it is in: { x, y, z } from, to, `T` long, `vy` up
    spot = null,
    roll = 0,
    who = null,
    high = 0,
    side = Math.random() < 0.5 ? 1 : -1,
    asked = false,
    rest = 0,
    lost = 0,
    found = 0;
  const G = 9.8;
  const throwTo = (x, y, z, vy) => {
    const h = f.floatY,
      T = (vy + Math.sqrt(Math.max(0.01, vy * vy + 2 * G * (h - y)))) / G;
    a = { x0: f.x, y0: h, z0: f.z, x, y, z, vy, T };
    t = 0;
  };
  /** along its arc; true: it is there */
  const fly = dt => {
    t += dt;
    const k = Math.min(1, t / a.T);
    f.x = a.x0 + (a.x - a.x0) * k;
    f.z = a.z0 + (a.z - a.z0) * k;
    f.floatY = k < 1 ? a.y0 + a.vy * t - (G / 2) * t * t : a.y;
    return k >= 1;
  };
  const low = o.y + half * 0.8;
  const reset = () => {
    if (mode === 'paper' || spot?.father) o.father.shoe(false);
    mode = spot = null;
    f.g.visible = false;
    girl.sock = false;
    if (girl.poseName === 'hink') girl.poseName = null;
  };
  /** she has it: it goes to her foot in one little arc */
  const take = () => {
    if (mode !== 'lie' && mode !== 'paper') return;
    if (mode === 'paper') o.father.shoe(false);
    if (S.playing()) return;
    spot = null;
    throwTo(girl.x + 0.05, (girl.y || 0) + 0.12, girl.z + 0.04, 2.4);
    mode = 'back';
    sfx.pluck?.();
  };
  const stand = () => (mode === 'paper' ? [f.x + 0.35, f.z + 0.75] : [f.x - 0.3 * Math.sign(f.x - girl.x || 1), f.z + 0.05]);
  const fetch = () => {
    if ((mode !== 'lie' && mode !== 'paper') || S.playing() || S.riding()) return;
    const [x, z] = stand();
    S.walkThen(x, z, take, 0.9);
  };
  f.onTap = fetch;
  return {
    /** she is on the swing: now and then (the first time she gets there, then every other time) a really high one has it off */
    swung(th, om, foot) {
      if (mode || girl.sock || !girl.kid || ['piraat', 'verband'].includes(girl.wear?.dress)) return;
      if (th * side < 0.95 || om * side < 0) return;
      if (high++ % 2) return void (side = -side);
      const list = o.spots[side];
      spot = list[turn[side]++ % list.length];
      who = girl.kid;
      girl.sock = true;
      f.setFrame(who === 'fenna' ? 1 : 0);
      f.face = side;
      f.x = foot[0];
      f.floatY = f.y = foot[1];
      f.z = foot[2];
      f.g.visible = true;
      roll = 0;
      asked = false;
      rest = 0;
      lost++;
      if (spot.slide) throwTo(spot.slide.x0, spot.slide.y0 + half, spot.slide.z + 0.05, 5);
      else if (spot.father) throwTo(o.father.f.x + 0.05, o.father.top() + half * 0.8, o.father.f.z + 0.05, 5.4);
      else throwTo(spot.x, low, spot.z, 5);
      mode = 'fly';
      side = -side;
      sfx.boing();
      sfx.giggle();
    },
    step({ dt }) {
      if (!mode) return;
      // (carried off, another girl, or she has gone away: it is simply on her foot again)
      if (girl.kid !== who || S.flying() || Math.hypot(girl.x - o.at[0], girl.z - o.at[1]) > 11) return reset();
      if (mode === 'fly') {
        roll -= f.face * 11 * dt;
        if (fly(dt)) {
          if (spot.slide) {
            mode = 'slide';
            t = 0;
            sfx.whoosh();
          } else if (spot.father) {
            mode = 'paper';
            roll = 0;
            o.father.shoe(true);
            sfx.squeak();
          } else {
            mode = 'hop';
            o.lands?.(f.x, f.z);
            throwTo(f.x + f.face * 0.35, low, f.z, 1.7);
            sfx.thud(0.7);
            S.confetti(f.x, o.y + 0.08, f.z, SAND, 7, undefined, 1.3);
          }
        }
      } else if (mode === 'slide') {
        t += dt;
        const q = spot.slide,
          k = Math.min(1, t / 0.85),
          e = k * k;
        f.x = q.x0 + (q.x1 - q.x0) * e;
        f.floatY = q.y0 + (q.y1 - q.y0) * e + half;
        roll = Math.atan2(q.y1 - q.y0, q.x1 - q.x0);
        if (k >= 1) {
          mode = 'hop';
          throwTo(f.x + 0.75, low, f.z + 0.1, 2.2);
        }
      } else if (mode === 'hop') {
        roll += (0 - roll) * Math.min(1, dt * 8);
        if (fly(dt)) {
          mode = 'lie';
          roll = 0;
          sfx.thud(0.5);
          S.confetti(f.x, o.y + 0.06, f.z, SAND, 5, undefined, 1);
        }
      } else if (mode === 'paper') f.floatY = o.father.top() + half * 0.8;
      else if (mode === 'back') {
        a.x = girl.x + 0.05;
        a.z = girl.z + 0.04;
        if (fly(dt)) {
          reset();
          found++;
          girl.hopV = 2.4;
          sfx.boing();
          return;
        }
      }
      f.tilt = roll;
      if (S.playing() || S.riding()) {
        rest = 0;
        return;
      }
      // on foot with one shoe: she hops along on the other leg
      if (girl.walking) {
        if (!girl.poseName) girl.poseName = 'hink';
        if (girl.poseName === 'hink' && !girl.hop && !girl.hopV) {
          girl.hopV = 2.3;
          sfx.thud(0.3);
        }
      } else if (girl.poseName === 'hink') girl.poseName = null;
      if (mode !== 'lie' && mode !== 'paper') return;
      rest += dt;
      const [x, z] = stand();
      if (mode === 'lie' && girl.walking && Math.hypot(girl.x - f.x, girl.z - f.z) < 0.38) take();
      else if (!asked && rest > 0.9) {
        // (off she goes by herself, once. A tap or a push elsewhere and she goes there instead)
        asked = true;
        if (!girl.walking) S.walkThen(x, z, take, 0.9);
      }
    },
    /** (tests) the next really high swing has it off, to this side, to the i-th spot there */
    next(to, i) {
      high = 0;
      side = to;
      turn[to] = i;
    },
    state: () => ({ mode, sock: !!girl.sock, lost, found, at: [f.x, f.floatY, f.z] })
  };
}
