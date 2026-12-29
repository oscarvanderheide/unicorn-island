// The stone lion at the drawbridge (docs/islands/kasteel-plan.md, 7). He lies by the moat with his mouth open, just as wide as
// the dragon's golden ball; on the little door between his paws he is carved with a ball between his teeth. He holds the
// bridge's bolt: with the ball in his mouth AND both chains tight his jaws close and the bridge comes down.
//   the ball     is the dragon's. By the lion a tap on him or on it: he hugs it first, and then hands it over all the same.
//                She carries it; a tap on the lion, a finger that drags it there, or standing still before him: in it goes
//   too early    he bites, the bridge trembles towards the slack side, and he spits it out again. Nothing is lost
//   the hatch    the ball always comes back to the dragon through the little door
// Nothing says so: after a long wait the slack chain creaks in the wind, or the ball on the little door catches the light.
import { THREE, paper, card, PAPER } from './kit.js';
import { cutout, piece, ink, line, E, S as SM, P, U, C as CAP } from './cut.js';
import { STONE } from './castleland.js';

const PX = 130,
  ST = '#cdc5c4',
  ST2 = '#a69ca1',
  ST3 = '#e6dfd8',
  DARK = '#4a4048',
  // the plinth's top, the mouth's middle over it, how far the jaw hangs
  TOP = 0.56,
  MOUTH = TOP + 0.56,
  HANG = 0.25,
  smooth = k => k * k * (3 - 2 * k),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- how he is cut (every sheet has its own middle; y down) ---------------- */
function lijf(g) {
  // the back and the haunches, seen over and beside the mane
  piece(g, ST2, E(170, 120, 118, 92));
  for (const s of [-1, 1]) {
    piece(g, ST, E(170 + s * 112, 168, 50, 60));
    line(g, ST2, 3, [
      [170 + s * 92, 140],
      [170 + s * 80, 172],
      [170 + s * 92, 204]
    ]);
  }
  // the tail's tuft, over one haunch
  piece(
    g,
    ST2,
    SM([
      [292, 116],
      [318, 84],
      [330, 52],
      [340, 88],
      [326, 122],
      [304, 140]
    ])
  );
}
function manen(g) {
  const N = 15;
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < N; i++) {
      const a = ((i + r * 0.5) / N) * Math.PI * 2 + 0.2,
        R = r ? 74 : 96,
        x = 130 + Math.cos(a) * R,
        y = 128 + Math.sin(a) * R * 0.96;
      piece(g, r ? ST : ST2, E(x, y, 31, 20, a), 0.8);
    }
  piece(g, ST, E(130, 128, 78, 74), 0.5);
  // the throat
  ink(g, DARK, E(130, 158, 45, 40));
  ink(g, '#3a3138', E(130, 156, 32, 28));
}
function kaak(g) {
  piece(
    g,
    ST3,
    SM([
      [14, 14],
      [26, 40],
      [60, 58],
      [94, 40],
      [106, 14],
      [92, 22],
      [60, 34],
      [28, 22]
    ])
  );
  for (const x of [36, 84])
    piece(
      g,
      '#f2ece1',
      P([
        [x - 7, 30],
        [x, 12],
        [x + 7, 30]
      ]),
      0.5
    );
  line(g, ST2, 2.5, [
    [50, 48],
    [60, 51],
    [70, 48]
  ]);
}
function kop(g, f) {
  for (const s of [-1, 1]) {
    piece(g, ST, E(100 + s * 62, 34, 21, 21));
    piece(g, ST2, E(100 + s * 62, 37, 11, 11), 0.4);
  }
  // brow, cheeks and the two halves of the lip; the open mouth is left out under them
  piece(
    g,
    ST3,
    SM([
      [100, 16],
      [148, 30],
      [168, 72],
      [164, 116],
      [152, 142],
      [142, 126],
      [136, 116],
      [100, 112],
      [64, 116],
      [58, 126],
      [48, 142],
      [36, 116],
      [32, 72],
      [52, 30]
    ])
  );
  for (const x of [66, 134])
    piece(
      g,
      '#f2ece1',
      P([
        [x - 7, 112],
        [x + 7, 112],
        [x, 134]
      ]),
      0.5
    );
  piece(g, ST3, U(E(80, 100, 26, 20), E(120, 100, 26, 20)), 0.7);
  piece(
    g,
    '#8f8790',
    SM([
      [84, 76],
      [116, 76],
      [108, 90],
      [100, 96],
      [92, 90]
    ]),
    0.5
  );
  for (const s of [-1, 1]) {
    if (f)
      line(g, '#7b737d', 4, [
        [100 + s * 46, 60],
        [100 + s * 34, 66],
        [100 + s * 22, 60]
      ]);
    else {
      ink(g, '#f2ece1', E(100 + s * 34, 60, 12, 9));
      ink(g, '#6b636e', E(100 + s * 32, 61, 6, 7));
    }
    line(g, ST2, 5, [
      [100 + s * 52, 46],
      [100 + s * 34, 40],
      [100 + s * 18, 48]
    ]);
    for (const d of [0, 1]) ink(g, ST2, E(100 + s * (16 + d * 10), 102 + d * 5, 2, 2));
  }
  // a star of moss on his brow
  piece(g, '#a9b98a', E(118, 24, 16, 7, 0.4), 0.4);
}
function poot(g) {
  piece(g, ST, CAP(44, 24, 44, 62, 30, 36));
  piece(g, ST3, E(44, 74, 40, 23));
  for (const x of [28, 44, 60])
    line(g, ST2, 3, [
      [x, 76],
      [x, 90]
    ]);
}
/** the carving on the little door: a lion's head with a ball between his teeth */
function luik(g) {
  piece(
    g,
    '#c2b8b6',
    P([
      [6, 6],
      [94, 6],
      [94, 72],
      [6, 72]
    ])
  );
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    ink(g, '#a89fa2', E(50 + Math.cos(a) * 24, 35 + Math.sin(a) * 21, 9, 6, a));
  }
  ink(g, '#d6cdc9', E(50, 34, 22, 20));
  for (const s of [-1, 1]) ink(g, '#8f8790', E(50 + s * 9, 28, 2.6, 3));
  ink(g, '#8f8790', E(50, 35, 4, 2.6));
  ink(g, '#5d5259', E(50, 48, 14, 11));
  ink(g, '#e2a94a', E(50, 48, 9.5, 9.5));
  ink(g, '#f2c65c', E(47, 45, 5, 5));
}

/** the paper of one drawing, `w` by `h`, its middle at the middle of the plane */
export function sheet(w, h, draw, px = PX) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w / px, h / px),
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })
  );
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function leeuw(S, { x, y, z, stage, bridge, ball, dragon, onBridge }) {
  const { girl, sfx, root } = S,
    [OX, OZ] = S.at([0, 0]),
    f = dragon.f,
    g = new THREE.Group();
  g.position.set(x, y, z);
  root.add(g);
  const put = (m, px, py, pz) => {
    m.position.set(px, py, pz);
    g.add(m);
    return m;
  };
  const block = (w, h, d, c, px, py, pz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c));
    m.castShadow = m.receiveShadow = true;
    return put(m, px, py + h / 2, pz);
  };
  /* the plinth, with a dark hole between his paws and the little door before it */
  const FRONT = 0.62;
  block(2.7, 0.12, 1.5, STONE.cope, 0, 0, -0.08);
  block(2.5, TOP - 0.2, 1.3, STONE.side, 0, 0.12, -0.04);
  block(2.66, 0.1, 1.44, STONE.cope, 0, TOP - 0.1, -0.05);
  const hole = card(
    [
      [-0.31, 0],
      [0.31, 0],
      [0.31, 0.44],
      [-0.31, 0.44]
    ],
    0.02,
    paper('#4a3f44')
  );
  put(hole, 0, 0.05, FRONT + 0.01);
  const door = new THREE.Group();
  door.userData.live = true;
  put(door, -0.33, 0.27, FRONT + 0.05);
  const panel = sheet(100, 78, luik, 150);
  panel.position.x = 0.33;
  door.add(panel);
  put(sheet(350, 230, lijf), 0, TOP + 0.62, -0.42);
  put(sheet(260, 256, manen), 0, TOP + 0.78, -0.1);
  const chin = put(sheet(120, 66, kaak), 0, MOUTH - 0.2, 0.2);
  chin.userData.live = true;
  const faces = [0, 1].map(i => {
    const m = put(
      sheet(200, 150, gg => kop(gg, i)),
      0,
      TOP + 1.03,
      0.3
    );
    m.userData.live = true;
    m.visible = !i;
    return m;
  });
  for (const s of [-1, 1]) put(sheet(88, 102, poot), s * 0.82, TOP + 0.3, 0.42);
  S.wall(x, z - 0.05, 1.34, 0.72);

  /* ---------------- the ball on its way ---------------- */
  const mesh = ball.mesh,
    grip = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6), paper('#f2c65c'));
  grip.visible = false;
  grip.userData.through = true;
  grip.userData.live = true;
  root.add(grip);
  // 'his' (with the dragon), 'hug', 'arms' (she has it), 'fly', 'held' (her finger has it), 'in' (his mouth)
  let place = 'his',
    fly = null,
    held = null,
    finger = null,
    film = null,
    jaw = 0,
    jawGoal = 0,
    open = 0,
    openGoal = 0,
    t = 0,
    still = 0,
    idle = 0,
    given = false,
    growl = 0,
    fed = 0,
    beg = 2,
    spat = 0;
  const mouth = () => [x, y + MOUTH - 0.03, z + 0.12],
    hands = () => {
      const h = S.hand();
      return [h.x - OX + girl.face * 0.06, h.y + 0.1, h.z - OZ + 0.12];
    },
    breast = () => [f.x - OX + f.face * 0.34, f.y + 0.3, f.z - OZ + 0.14],
    feet = () => [f.x - OX + f.face * 0.5, f.y + 0.21, f.z - OZ + 0.12],
    flyTo = (to, secs, then, high = 0.7) => {
      fly = { t: 0, secs, to, then, high, from: mesh.position.toArray() };
      place = 'fly';
    },
    here = () => S.where() === 'kasteel' && !S.flying(),
    from = () => Math.hypot(girl.x - OX - x, girl.z - OZ - z),
    dust = (n, px = x, py = y + 1.6, pz = z + 0.4) =>
      S.confetti(px + OX, py, pz + OZ, ['#d8d2c8', '#c9c2c4', '#e9e4dc'], n, S.circleGeo, 1.1, true),
    home = (secs = 0.7) =>
      flyTo(feet, secs, () => {
        place = 'his';
        ball.back();
        f.hopV = 2.6;
        sfx.peep();
      }),
    empty = () => {
      if (girl.poseName === 'hold') girl.poseName = null;
    };

  /* ---------------- he hands it over ---------------- */
  const give = () => {
    const first = !given;
    given = true;
    film = { t: 0 };
    ball.lend();
    place = 'hug';
    empty();
    const scene = {
      rate: 1.3,
      look: [(girl.x + f.x) / 2, (girl.z + f.z) / 2],
      shot: { span: 6.6, tall: 4.6, rise: 0.17, riseTall: 0.3, ly: 1.15, fx: 1, fz: 1, dof: 0.8, range: 1.4 },
      step(dt) {
        const t0 = film.t,
          q = (film.t += first ? dt : dt * 2.4),
          at = s => t0 < s && q >= s,
          to = girl.x > f.x ? 1 : -1;
        girl.face = -to;
        // held tight; turned away with it; a look over his shoulder; oh, all right then
        f.face = (q > 0.9 && q < 1.9) || (q > 2.3 && q < 2.9) ? -to : to;
        f.lean = q > 0.9 && q < 2.9 ? 0.1 * Math.sin(q * 9) * (q < 1.9 ? 1 : 0.4) : q > 3.2 ? 0.12 * f.face : 0;
        if (at(0.9)) sfx.nope();
        if (at(2.3)) sfx.sniff();
        if (at(3.4)) {
          sfx.peep();
          flyTo(hands, 0.6, () => {
            place = 'arms';
            still = 0;
            sfx.chime();
          });
        }
        if (q > 4.6 && place === 'arms') {
          f.lean = 0;
          film = null;
          S.stopPlay();
        }
      }
    };
    S.play(scene);
  };
  ball.claim(() => {
    if (!here() || film || S.playing() || place !== 'his' || !stage.is.hof()) return false;
    if (from() > 5.6 || Math.hypot(f.x - girl.x, f.z - girl.z) > 4) return false;
    give();
    return true;
  });

  /* ---------------- in it goes ---------------- */
  const feed = () => {
    if (film) return;
    idle = 0;
    fed++;
    empty();
    const both = stage.is.west() && stage.is.oost(),
      down = stage.is.brug(),
      kind = down ? 'again' : both ? 'open' : 'early',
      // where the picture goes when he bites too early: the bridge, and the side that is slack
      way = !stage.is.west() && !stage.is.oost() ? 0 : stage.is.west() ? 1 : -1;
    film = { t: 0, kind };
    girl.face = girl.x - OX > x ? -1 : 1;
    girl.view = 'back';
    const NEAR = { span: 6.4, tall: 4.4, rise: 0.07, riseTall: 0.2, ly: 1.75, fx: 1, fz: 1, dof: 0.7, range: 2 };
    const scene = {
      rate: 1.2,
      look: [OX + x - 0.4, OZ + z + 1.0],
      shot: NEAR,
      step(dt) {
        const t0 = film.t,
          q = (film.t += dt),
          at = s => t0 < s && q >= s,
          end = () => {
            film = null;
            girl.view = 'side';
            S.stopPlay();
          };
        // (her unicorn a step to the side, or the two of them are one drawing all through the scene)
        const u = S.uni;
        if (u && !u.away && q < 2.5) {
          u.busy = true;
          const dx = girl.x - 1.45 - u.x,
            dz = girl.z + 0.12 - u.z,
            d = Math.hypot(dx, dz),
            st = Math.min(d, 2 * dt);
          u.walking = d > 0.08;
          if (u.walking) S.move(u, (dx / d) * st, (dz / d) * st);
          else u.face = 1;
        } else if (u) u.walking = false;
        if (at(0.35))
          flyTo(
            mouth,
            0.75,
            () => {
              place = 'in';
              sfx.knock();
            },
            0.55
          );
        if (at(1.5)) {
          jawGoal = 1;
          if (kind === 'early') sfx.rumble(0.7);
          else sfx.lion(0.7);
        }
        if (at(1.95)) {
          sfx.thud();
          dust(12);
        }
        if (kind === 'early') {
          if (at(2.7)) {
            // over to the bridge: it trembles towards the chain that lies in the grass
            scene.rate = 1.1;
            scene.look = [OX + 2.4 + way * 2.6, OZ - 18];
            scene.shot = { span: 15, tall: 9, rise: 0.14, riseTall: 0.26, ly: 1.7, fx: 1, fz: 1, dof: 0.2, range: 8 };
          }
          if (at(3.5)) bridge.wobble();
          if (at(4.6)) sfx.squeak();
          if (at(5.6)) {
            scene.look = [OX + x - 0.4, OZ + z + 1.0];
            scene.shot = NEAR;
          }
          if (at(6.6)) {
            jawGoal = 0;
            sfx.ptoo();
            spat++;
            dust(8, x, y + MOUTH, z + 0.5);
            home(0.9);
          }
          if (q > 8.2 && place === 'his') end();
        } else if (kind === 'again') {
          if (at(2.8)) {
            jawGoal = 0.72;
            hatch();
          }
          if (q > 5 && place === 'his') {
            jawGoal = 0;
            end();
          }
        } else {
          if (at(2.7)) {
            // she steps back to see: low by the water, the whole castle over them, and the bridge coming down out of the sky
            sfx.click();
            scene.rate = 0.75;
            scene.look = [OX + 3.7, OZ - 16.8];
            scene.shot = {
              span: 15,
              tall: 11,
              rise: 0.04,
              riseTall: 0.16,
              ly: 3.1,
              fx: 1,
              fz: 1,
              dof: 0.12,
              range: 12
            };
          }
          if (at(3.9)) {
            bridge.pluck('west');
            bridge.pluck('east');
          }
          if (at(4.5)) {
            stage.earn('brug');
            sfx.rumble(1);
            if (onBridge) onBridge(0);
          }
          if (at(8.0) && onBridge) onBridge(1);
          if (at(12.4) && onBridge) onBridge(2);
          if (at(12.5)) {
            girl.view = 'side';
            girl.face = -1;
            girl.hopV = 2.4;
            f.hopV = 3;
          }
          if (at(15.2)) {
            scene.rate = 0.9;
            scene.look = [OX + x - 0.3, OZ + z + 1.3];
            scene.shot = { ...NEAR, ly: 1.4, rise: 0.12 };
          }
          if (at(16.8)) {
            jawGoal = 0.72;
            hatch();
          }
          if (q > 20 && place === 'his') {
            jawGoal = 0;
            S.confetti(f.x, f.y + 0.7, f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 12, S.heartGeo, 2);
            end();
          }
        }
      }
    };
    S.play(scene);
  };
  /** the little door between his paws opens, and out it rolls */
  const hatch = () => {
    openGoal = 1;
    sfx.door(1);
    fly = null;
    place = 'roll';
    t = 0;
  };
  const bring = () => {
    if (place !== 'arms' || film || S.playing()) return;
    S.walkThen(OX + x - 0.75, OZ + z + 1.45, () => place === 'arms' && !S.playing() && feed(), 0.35);
  };
  S.tap(g, () => {
    if (film || S.playing()) return;
    if (place === 'arms') return bring();
    // a stone lion: he growls in his throat, and dust comes out of his mane
    growl = 1;
    sfx.rumble(0.5);
    dust(9);
  });
  S.drag(grip, {
    start(cx, cy) {
      if (place !== 'arms' || S.playing()) return false;
      place = 'held';
      held = null;
      idle = 0;
      sfx.pop();
      this.move(cx, cy);
    },
    move(cx, cy) {
      if (place !== 'held') return;
      finger = [cx, cy];
      const p = S.fingerAt(cx, cy, new THREE.Vector3(OX + x, y + MOUTH, OZ + z + 0.75));
      if (p) held = [clamp(p.x - OX, x - 7, x + 5), clamp(p.y, y + 0.22, y + 3.2), z + 0.75];
    },
    end() {
      if (place !== 'held') return;
      // (is the finger on his mouth, as she sees it?)
      const [mx, my, mz] = mouth(),
        p = finger && S.fingerAt(...finger, new THREE.Vector3(OX + mx, my, OZ + mz));
      if (p && Math.hypot(p.x - OX - mx, p.y - my) < 0.75) {
        place = 'arms';
        S.walkThen(OX + x - 0.75, OZ + z + 1.45, () => !S.playing() && feed(), 2.2);
        place = 'wait';
      } else
        flyTo(hands, 0.45, () => {
          place = 'arms';
        });
    },
    cancel() {
      if (place === 'held') place = 'arms';
    }
  });

  return {
    f: null,
    state: () => ({
      place,
      jaw: +jaw.toFixed(2),
      hatch: +open.toFixed(2),
      film: film ? [film.kind || 'give', +film.t.toFixed(1)] : null,
      fed,
      spat,
      idle: +idle.toFixed(0),
      spots: {
        mond: [OX + x, y + MOUTH, OZ + z + 0.3],
        kop: [OX + x, y + TOP + 1.2, OZ + z + 0.3],
        bal: [mesh.position.x + OX, mesh.position.y, mesh.position.z + OZ],
        luik: [OX + x, y + 0.27, OZ + z + FRONT]
      }
    }),
    step({ dt }) {
      t += dt;
      const court = here() && from() < 9;
      jaw += clamp(jawGoal - jaw, -dt * 3.4, dt * 2.2);
      growl *= Math.exp(-dt * 1.8);
      const shake = growl > 0.02 ? Math.sin(t * 46) * 0.012 * growl : 0;
      chin.position.y = MOUTH - 0.2 - HANG * (1 - smooth(clamp(jaw, 0, 1))) + shake * 2;
      faces[0].visible = jaw < 0.6;
      faces[1].visible = jaw >= 0.6;
      for (const m of faces) m.position.y = TOP + 1.03 - smooth(clamp(jaw, 0, 1)) * 0.05 + shake;
      open += clamp(openGoal - open, -dt * 1.6, dt * 1.6);
      door.rotation.y = -smooth(open) * 2.1;

      /* the ball, wherever it is */
      if (place === 'hug') {
        const b = breast(),
          k = 1 - Math.exp(-dt * 9);
        mesh.position.set(...mesh.position.toArray().map((v, i) => v + (b[i] - v) * k));
      } else if (place === 'fly' && fly) {
        fly.t += dt;
        const u = Math.min(1, fly.t / fly.secs),
          e = smooth(u),
          to = fly.to();
        mesh.position.set(
          fly.from[0] + (to[0] - fly.from[0]) * e,
          fly.from[1] + (to[1] - fly.from[1]) * e + Math.sin(u * Math.PI) * fly.high,
          fly.from[2] + (to[2] - fly.from[2]) * e + Math.sin(u * Math.PI) * 0.45
        );
        mesh.rotation.z -= dt * 6;
        if (u >= 1) {
          const then = fly.then;
          fly = null;
          then();
        }
      } else if (place === 'arms') {
        mesh.position.set(...hands());
        if (!S.playing()) girl.poseName = 'hold';
        still = girl.walking ? 0 : still + dt;
        beg -= dt;
        if (beg < 0) {
          // (he keeps an eye on it)
          beg = 3.4;
          f.hopV = 2;
        }
        const dx = girl.x - OX - x,
          dz = girl.z - OZ - z;
        // she stands still before him with it; or she goes away with something else in mind, and he has it back
        if (!film && !S.playing() && still > 0.7 && Math.abs(dx) < 1.05 && dz > 0 && dz < 1.75) feed();
        else if (!film && (!here() || from() > 8.5 || S.playing())) {
          empty();
          if (!here() || from() > 16) {
            place = 'his';
            ball.back();
          } else home(0.8);
        }
      } else if (place === 'held') {
        if (held) mesh.position.set(...held);
        if (girl.poseName === 'hold') girl.poseName = null;
      } else if (place === 'wait') {
        // (in front of his mouth, until she stands before him)
        if (!film && !girl.walking && t > 0) {
          still += dt;
          if (still > 2.5) {
            still = 0;
            place = 'arms';
          }
        } else still = 0;
      } else if (place === 'in') mesh.position.set(...mouth());
      else if (place === 'roll') {
        const u = clamp((t - 0.55) / 1.1, 0, 1),
          b = feet(),
          a = [x, y + 0.25, z + 0.3],
          m = [x + (b[0] - x) * 0.25, y + 0.21, z + 1.25],
          p = u < 0.5 ? a.map((v, i) => v + (m[i] - v) * u * 2) : m.map((v, i) => v + (b[i] - v) * (u * 2 - 1));
        mesh.position.set(p[0], u < 0.35 ? y + 0.25 : y + 0.21, p[2]);
        if (u > 0) mesh.rotation.z -= dt * 7 * Math.sign(b[0] - x || 1);
        if (u >= 1) {
          place = 'his';
          ball.back();
          openGoal = 0;
          f.hopV = 3;
          sfx.peep();
        }
      }
      // (only there while she has it: else the ball is the dragon's own to tap)
      if (place === 'arms' || place === 'held')
        grip.position.set(mesh.position.x, mesh.position.y, mesh.position.z + 0.12);
      else grip.position.set(x, -40, z);

      /* the long wait: the wind in the slack chain; and when both are tight, the light on the carved ball */
      if (court && !film && place === 'his' && !stage.is.brug() && !S.playing()) {
        const was = idle;
        idle += dt;
        if (idle > 60 && Math.floor(idle / 11) !== Math.floor(was / 11)) {
          const slack = ['west', 'east'].filter(n => bridge.slack(n) > 0.5);
          if (slack.length) {
            bridge.pluck(slack[Math.floor(idle / 11) % slack.length], 0.6);
          } else S.confetti(OX + x, y + 0.26, OZ + z + FRONT + 0.15, ['#fbe9b0', '#f2c65c'], 4, S.starGeo, 0.9);
        }
      } else if (!court) idle = 0;
    }
  };
}
