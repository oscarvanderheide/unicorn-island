// The ice cream house on the fair's street, the mint one with the cone on its sign (docs/islands/regenboog-icecream.md). The machine in its window
// is built with the house (fair-street.js); here is what happens there, once the street is in colour:
//   the shop front  a tap: she walks up and makes an ice cream of her own (icebar.js)
//   in her fist     it goes along with every step, turned away from her face. A tap on her: a lick off the top, three and it is gone
//   given away      whoever she taps eats it, and then sticks out a tongue in the very colours she made
import { THREE, PAPER, paperBump } from './kit.js';
import { cutout } from './cut.js';
import { kidPoints } from './kids.js';
import { babyHeadPoint } from './figures.js';
import { HOUSES } from './fair-street.js';
import { drawIce, made as pour, lick, heightOf, coloursOf } from './icetable.js';
import { openIceBar } from './icebar.js';

const ICE = { w: 340, h: 480, x: 170, y: 332 }, // (its card, and where on it the middle of the cone's mouth is)
  SMALL = 0.25, // of her own drawing's measure
  LEAN = { side: 0.62, front: 0.86, back: -0.5 },
  PALM = 7.5,
  // (whose mouth is where, as parts of their drawing at rest, and how big their tongue is; others are glad without one)
  MOUTHS = {
    'gast-kangoeroe': [0.835, 0.375, 0.13],
    'gast-giraf': [0.885, 0.23, 0.13],
    'gast-nijlpaard': [0.74, 0.455, 0.2],
    'gast-olifant': [0.665, 0.55, 0.15],
    'gast-stelten': [0.565, 0.24, 0.12],
    'gast-zebra': [0.9, 0.385, 0.15],
    popcornpanda: [0.262, 0.505, 0.1],
    fee: [0.48, 0.455, 0.1]
  },
  TONGUE = { w: 48, h: 66 },
  // (the baby unicorn's lips, in her standing drawing)
  UNI = [196, 92],
  LAST = 6,
  SHOWN = pour(0, [[0, 1.6]]);

const sheetOf = (D, res) => {
  const map = new THREE.CanvasTexture(cutout(D.w, D.h, D.draw, PAPER, res, D.rim ?? 5));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.9,
    bumpMap: paperBump,
    bumpScale: 0.6
  });
};
const drop = m => {
  m.removeFromParent();
  m.geometry.dispose();
  m.material.map.image.width = 0;
  m.material.map.dispose();
  m.material.dispose();
};
const iceDrawing = ice => ({
  ...ICE,
  rim: 11,
  draw(g) {
    g.save();
    g.translate(ICE.x, ICE.y);
    drawIce(g, ice);
    g.restore();
  }
});

export function iceHouse(S, fair) {
  const { girl, sfx, root } = S,
    [hx, hz, turn] = HOUSES.find(h => h[8] === 'ice'),
    out = d => [hx + d * Math.sin(turn), hz + d * Math.cos(turn)],
    // (on the mat, clear of the crate)
    mat = [hx + 1.3 * Math.sin(turn) + 0.4 * Math.cos(turn), hz + 1.3 * Math.cos(turn) - 0.4 * Math.sin(turn)],
    here = () => S.where() === 'regenboog';

  /* ---------------- the shop front: one big place for a finger ---------------- */
  const front = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.7, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
  [front.position.x, front.position.z] = out(0.35);
  front.position.y = 1.45;
  front.rotation.y = turn;
  front.userData.live = front.userData.walkIn = true;
  root.add(front);
  // (her sister waits a step to the left of the mat, and not in front of the ice cream that comes out: fair-along.js)
  fair.parts.waits = () => {
    const [x, z] = S.at(mat);
    if (Math.hypot(girl.x - x, girl.z - z) > 0.9) return null;
    return [
      [x - 1.25, z + 0.15],
      [x - 1.0, z + 1.0]
    ];
  };
  let open = null,
    made = 0;
  const work = () => {
    if (S.playing() || open) return;
    if (fair.white()) {
      // (stiff card: it knocks, and somebody laughs)
      sfx.knock();
      setTimeout(() => sfx.giggle(), 300);
      return;
    }
    S.walkThen(
      ...S.at(mat),
      () => {
        if (open || S.playing()) return;
        S.faceTo(...S.at([hx, hz]));
        open = openIceBar({
          kid: girl.kid,
          sfx,
          done(ice) {
            made++;
            take(ice);
            const h = S.hand();
            S.confetti(h.x, h.y + 0.4, h.z + 0.1, coloursOf(ice), 14, undefined, 2.2);
          },
          closed: () => (open = null)
        });
      },
      0.6
    );
  };
  S.tap(front, work, 'ijshuis');

  /* ---------------- in her fist, glued onto her own card as a flower is (props.js bouquet) ---------------- */
  const me = {};
  let held = null; // { ice, whole, all: its colours at first, mesh }
  const fist = new THREE.Mesh(new THREE.CircleGeometry(1, 20), girl.mesh.material);
  fist.visible = false;
  girl.mesh.add(fist);
  const card = () => {
    if (held.mesh) drop(held.mesh);
    held.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sheetOf(iceDrawing(held.ice), 1));
    held.mesh.castShadow = true;
    held.mesh.userData.live = true;
    girl.mesh.add(held.mesh);
  };
  const empty = () => {
    if (!held) return;
    drop(held.mesh);
    held = null;
    fist.visible = false;
    girl.poseName = null;
    if (girl.bosHand === me) girl.bosHand = null;
  };
  const take = ice => {
    empty();
    held = { ice, whole: heightOf(ice), all: coloursOf(ice), mesh: null };
    card();
    S.hands.take(me, empty, eat);
  };
  const eat = () => {
    if (!held) return;
    const h = held.mesh.getWorldPosition(new THREE.Vector3());
    sfx.lick();
    girl.hopV = 1;
    S.confetti(h.x, h.y + 0.15, h.z + 0.1, held.all, 7, undefined, 1.3);
    if (lick(held.ice, held.whole)) {
      card();
      return S.hands.take(me, empty, eat);
    }
    const all = held.all;
    empty();
    girl.hopV = 2;
    sfx.yum();
    stick(girl, all);
  };
  const place = () => {
    const { view, frame, w, h, W, H } = girl,
      back = view === 'back',
      [px, py] = kidPoints(girl.kid, view, girl.poseOf(frame), frame).hand,
      x = (px / w - 0.5) * W,
      y = (1 - py / h) * H,
      a = LEAN[view],
      k = (SMALL * W) / w,
      // (her fingers go round the lower half of the cone, the cup is held a little higher: how far the middle of the card is from them)
      up = (ICE.y - ICE.h / 2 + (held.ice.cone ? 62 : 74)) * k;
    const m = held.mesh;
    m.visible = true;
    m.rotation.z = -a;
    m.scale.set(ICE.w * k, ICE.h * k, 1);
    m.position.set(x + up * Math.sin(a), y + up * Math.cos(a), back ? -0.012 : 0.012);
    fist.visible = !back;
    fist.material = girl.mesh.material;
    fist.position.set(x, y, 0.018);
    fist.scale.set((PALM / w) * W, (PALM / h) * H, 1);
    const P = fist.geometry.attributes.position,
      uv = fist.geometry.attributes.uv;
    for (let i = 0; i < P.count; i++) uv.setXY(i, (px + P.getX(i) * PALM) / w, 1 - (py - P.getY(i) * PALM) / h);
    uv.needsUpdate = true;
  };

  /* ---------------- eaten by somebody else, and the tongue ---------------- */
  const mouth = f => {
    if (f.kid) {
      if (f.view === 'back' || !['stand', 'walk'].includes(f.poseOf(f.frame))) return null;
      const [x, y] = kidPoints(f.kid, f.view, f.poseOf(f.frame), f.frame).top;
      return [(x + (f.view === 'side' ? 16 : 0)) / f.w, (y + 71) / f.h, 0.1];
    }
    if (f === S.uni) {
      if (f.view !== 'side') return null;
      const [x, y] = babyHeadPoint(...UNI, f.frame);
      return [x / f.w, y / f.h, 0.12];
    }
    return MOUTHS[f.name] || null;
  };
  const tongues = [], // { f, frame, mesh, t, size }
    meals = []; // { f, frame, mesh, t, n, all }
  const on = (f, mesh, [x, y], dx = 0, dy = 0, z = 0.014) =>
    mesh.position.set((x - 0.5) * f.W + dx, (1 - y) * f.H + dy, z);
  /** f's tongue comes out, in the stripes of `all`, for a while */
  const stick = (f, all) => {
    const at = mouth(f);
    if (!at) return;
    const old = tongues.findIndex(q => q.f === f);
    if (old >= 0) drop(tongues.splice(old, 1)[0].mesh);
    const D = {
        ...TONGUE,
        rim: 0,
        draw(g) {
          g.save();
          g.beginPath();
          g.roundRect(5, 2, 38, 60, [4, 4, 19, 19]);
          g.clip();
          all.forEach((c, i) => {
            g.fillStyle = c;
            g.fillRect(0, (i * 64) / all.length, 48, 64 / all.length + 1);
          });
          if (g.colour) {
            g.fillStyle = 'rgba(120,50,60,.35)';
            g.fillRect(22.5, 2, 3, 34);
          }
          g.restore();
        }
      },
      size = Math.max(at[2] * 1.1, 0.12),
      mesh = new THREE.Mesh(
        new THREE.PlaneGeometry((size * D.w) / D.h, size).translate(0, -size / 2, 0),
        sheetOf(D, 2)
      );
    mesh.userData.live = true;
    mesh.visible = false;
    f.mesh.add(mesh);
    tongues.push({ f, frame: f.kid || f === S.uni ? null : f.frame, mesh, t: 0 });
  };
  const offer = f => {
    if (!held || meals.some(q => q.f === f)) return null;
    const { ice, all } = held;
    empty();
    S.hands.free(me);
    const size = 0.5,
      mesh = new THREE.Mesh(new THREE.PlaneGeometry((size * ICE.w) / ICE.h, size), sheetOf(iceDrawing(ice), 1));
    mesh.userData.live = true;
    f.mesh.add(mesh);
    f.taking = true;
    meals.push({ f, mesh, t: 0, n: 0, all, at: mouth(f) || [0.8, 0.4] });
    return 'ijs';
  };
  // (its own answer for everybody: likes.js leaves it alone)
  offer.quiet = true;
  S.offer(offer, () => (held ? 'ijs' : null));
  const dine = dt => {
    for (const q of [...meals]) {
      const { f, mesh } = q;
      q.t += dt;
      const n = Math.min(3, Math.floor((q.t - 0.15) / 0.45));
      if (n > q.n) {
        q.n = n;
        sfx.lick();
        f.hopV = 0.8;
        const p = mesh.getWorldPosition(new THREE.Vector3());
        S.confetti(p.x, p.y + 0.1, p.z + 0.06, q.all, 6, undefined, 1.3);
      }
      const k = [1, 0.8, 0.6, 0.42][q.n];
      mesh.scale.setScalar(k);
      mesh.visible = f.g.visible && f.view !== 'back';
      mesh.rotation.z = 0.35;
      // (beside the mouth, the ice at its lips, not over the face)
      on(f, mesh, q.at, 0.15 * k + 0.04, -0.1 * k);
      if (q.t < 1.75) continue;
      drop(mesh);
      meals.splice(meals.indexOf(q), 1);
      f.taking = false;
      f.hopV = 2.4;
      f === S.uni ? sfx.neigh() : sfx.yum();
      S.confetti(f.x, (f.y || 0) + f.H * 0.85, f.z + 0.1, ['#f4a6c4', '#f8dde4', '#e98f8f'], 8, S.heartGeo, 2.4);
      stick(f, q.all);
    }
  };
  const wag = dt => {
    for (const q of [...tongues]) {
      const at = mouth(q.f);
      q.t += dt;
      // (only while the head is where it was measured)
      q.mesh.visible = !!at && q.f.g.visible && (q.frame === null || q.f.frame === q.frame);
      if (at) on(q.f, q.mesh, at);
      const u = Math.min(1, q.t / 0.18, Math.max(0, (LAST - q.t) / 0.18));
      q.mesh.scale.set(1, Math.max(0.01, u * (1 + 0.12 * Math.sin(q.t * 7))), 1);
      if (q.t < LAST) continue;
      drop(q.mesh);
      tongues.splice(tongues.indexOf(q), 1);
    }
  };

  /* ---------------- under the spout in the window hangs one ready, and now and then it gives a little hop ---------------- */
  const show = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, (0.32 * 300) / 200),
    sheetOf({ w: 200, h: 300, rim: 8, draw: g => (g.save(), g.translate(100, 170), drawIce(g, SHOWN), g.restore()) }, 1)
  );
  const [sx, sz] = out(0.34);
  show.position.set(sx, 0.93, sz);
  show.rotation.y = turn;
  show.userData.live = show.userData.walkIn = true;
  root.add(show);
  let beat = 0;

  return {
    step(dt) {
      const c = fair.coloured;
      show.visible = c != null ? c <= hz : !fair.white();
      beat = (beat + dt) % 5;
      show.position.y = 0.93 + (beat < 0.5 ? Math.sin(beat * Math.PI * 2) ** 2 * 0.04 : 0);
      if (held) {
        const free = !S.playing();
        held.mesh.visible = fist.visible = false;
        if (free) {
          girl.bosHand = me;
          girl.poseName = 'hold';
          place();
        } else if (girl.bosHand === me) girl.bosHand = null;
      }
      dine(dt);
      wag(dt);
    },
    toy: {
      state: () => ({
        open: !!open,
        made,
        held: held ? held.all.length : 0,
        tall: held ? Math.round(heightOf(held.ice)) : 0,
        tongues: tongues.map(q => q.f.name),
        here: here()
      }),
      work,
      take,
      table: () => open
    },
    spots: { ijshuis: mat }
  };
}
