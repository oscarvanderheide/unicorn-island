// The dance of the wooden legs: what Captain Ko does when two pirates with a wooden leg like his stand before his ship (the
// outfit from the chest on the palm island, set-palm.js). captain.js starts it on a tap on him, and draws him (KAPITEIN 12 to 15).
//   near him in the outfit   he knocks with his wooden leg on the rail: tok, tok (now and then, a few times)
//   a tap                    he peers at them through his telescope, then knocks; she answers with hers, her sister with hers, and they
//                            dance: every stamp rocks the ship, faster and faster (a tap: faster at once). All three legs up,
//                            and one great stamp: his goes right through the deck, and comes out of the hull under the old patch
//   the leg waggles          she pushes it back in (a tap, or by herself after a while), and he shoots up out of his deck like a cork
// A tap on the sand well away from the ship, the stick or the arrow keys let her go at any time. No zoom: all of it is in the ship's ordinary picture.
import { THREE, PAPER } from './kit.js';
import { C, E, P, piece, ink, cutout } from './cut.js';
import { come, run, home, mine } from './sister.js';

const   // where they stand, from him (x) and from the ship's middle (z)
  HER = [0.95, 1.7],
  SISTER = [-0.85, 1.75],
  UNI = [2.25, 1.75],
  // where the hole is in the ship's own measure, right under him
  HOLE = [-1.02, 0.9],
  DOWN = 0.52; // (how deep he drops)

function card(w, h, draw, ax, ay) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(w / 100, h / 100);
  geo.translate((w / 2 - ax) / 100, (ay - h / 2) / 100, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95 })
  );
  m.userData.walkIn = true;
  return m;
}
/** an old patch on the hull, as on his sail: it hangs on one nail. This is not the first time */
function drawPatch(g) {
  piece(
    g,
    '#E2B86A',
    P([
      [6, 7],
      [44, 5],
      [46, 43],
      [7, 45]
    ])
  );
  for (const [x, y] of [
    [13, 38],
    [39, 37],
    [38, 12]
  ])
    ink(g, '#8A6A3A', E(x, y, 1.8, 1.8));
  ink(g, '#5A3D2A', E(13, 13, 3, 3));
}
function drawHole(g) {
  piece(g, '#6E4A2C', E(21, 21, 16, 15));
  ink(g, '#33262E', E(21, 21, 12, 11));
}
/** his wooden leg, out of the hole to the right */
function drawPeg(g) {
  piece(g, '#B9875A', C(10, 16, 58, 16, 8, 6.5));
  piece(g, '#8D6A48', E(60, 16, 5, 7.5), 0.4);
}

export function pegJig(S, f, rock, { deck, at: ship, boom, shake }) {
  const { girl, sfx } = S,
    me = {}; // (who has her sister now: sister.js)
  const hull = new THREE.Group();
  hull.position.set(HOLE[0], HOLE[1], 0.275);
  rock.add(hull);
  const hole = card(42, 42, drawHole, 21, 21),
    peg = card(70, 32, drawPeg, 6, 16),
    flap = card(52, 50, drawPatch, 13, 13);
  peg.position.z = 0.008;
  flap.position.set(-0.13, 0.12, 0.016);
  hull.add(hole, peg, flap);
  hole.visible = peg.visible = false;

  // phase: null | 'gather' | 'hello' | 'dance' | 'breath' | 'stuck' | 'push' | 'cork'
  let phase = null,
    t = 0,
    dances = 0,
    beat = 0,
    steps = 0,
    pose = null,
    up = 0,
    out = 0,
    swing = 0,
    dip = 0,
    pushed = false,
    invite = 2,
    invites = 0,
    knockT = -1;
  const spot = o => [f.x + o[0], S.at(ship)[1] + o[1]],
    go = p => {
      phase = p;
      t = 0;
    },
    tok = (p = 1) => {
      sfx.knock();
      sfx.bonk?.(0.5, p);
    };
  const sister = () => (mine(S, me) ? S.zus() : null);
  const sand = q => S.confetti(q.x, (q.y || 0) + 0.06, q.z + 0.08, ['#F7E6BF', '#ECD3A0'], 6, undefined, 1.2);
  /** she (or her sister) looks at the other one and him: side on, towards the middle */
  const inward = (q, side) => {
    if (!q || q.walking) return;
    q.poseName = null;
    q.view = 'side';
    q.face = -side;
  };
  const show = (q, ps) => {
    if (!q || q.walking) return;
    q.view = 'front';
    q.poseName = ps;
  };
  const woodenFoot = q => (q.wear?.dress === 'piraat' ? 1 : 1.5);
  const unicorn = dt => {
    const uni = S.uni;
    if (!uni || uni.away || uni.swimming || !uni.g.visible) return;
    uni.busy = true;
    const [ux, uz] = spot(UNI),
      dx = ux - uni.x,
      dz = uz - uni.z,
      d = Math.hypot(dx, dz);
    if (d > 0.1) {
      const st = Math.min(d, 2.4 * dt);
      if (!S.move(uni, (dx / d) * st, (dz / d) * st)) {
        uni.x += (dx / d) * st;
        uni.z += (dz / d) * st;
      }
      uni.walking = true;
      if (Math.abs(dx) > 0.05) uni.face = Math.sign(dx);
    } else {
      uni.walking = false;
      uni.view = 'side';
      uni.face = -1;
    }
  };
  const over = () => {
    if (phase === null) return;
    phase = null;
    pose = null;
    up = 0;
    f.lean = 0;
    girl.walking = false;
    girl.poseName = null;
    if (mine(S, me)) home(S, me, -1);
  };
  const film = {
    look: null,
    touch(far = 0, cx = 0, cy = 0) {
      // (a finger on the sand well away from her and the ship: she goes there, and it is over)
      if (far > 240 && cy > innerHeight * 0.5 && phase !== 'gather') return false;
      if (phase === 'dance') beat += 1.2;
      else if (phase === 'stuck' && t > 1.4) pushed = true;
      return true;
    },
    step(dt, inp) {
      const was = t;
      t += dt;
      const hit = m => was < m && t >= m,
        z = sister();
      unicorn(dt);
      if ((inp.x || inp.y) && phase !== 'gather') {
        over();
        S.stopPlay();
        return;
      }
      if (inp.act) film.touch();
      if (phase === 'gather') {
        // he looks down at them through his telescope, though they stand right before him
        const [hx, hz] = spot(HER),
          there = run(girl, hx, hz, dt, 2.4),
          two = !z || run(z, ...spot(SISTER), dt, 3.6);
        if (there) inward(girl, 1);
        if (two) inward(z, -1);
        pose = 3;
        f.lean = -0.34 * Math.min(1, t * 2.5) + Math.sin(t * 2.2) * 0.05;
        if (hit(0.1)) sfx.click();
        if (t > 1.9 && ((there && two) || t > 7)) {
          f.lean = 0;
          f.hopV = 2.4;
          sfx.hoho();
          go('hello');
        }
      } else if (phase === 'hello') {
        // his, hers, her sister's; and he is beside himself
        pose = t < 0.7 ? 0 : t < 1.15 ? 13 : t < 1.4 ? 12 : t < 1.75 ? 13 : t < 5.6 ? 12 : 2;
        if (hit(1.15) || hit(1.75)) {
          tok();
          shake(0.25);
        }
        if (hit(2.7)) show(girl, 'houtR');
        if (hit(3.3)) {
          show(girl, null);
          tok(woodenFoot(girl) * 1.25);
          sand(girl);
        }
        if (hit(4.1)) show(z, 'houtR');
        if (z && hit(4.7)) {
          show(z, null);
          tok(woodenFoot(z) * 1.5);
          sand(z);
        }
        if (hit(5.6)) {
          sfx.hoho();
          f.hopV = 2.4;
        }
        if (t > 7) {
          beat = 0;
          steps = 0;
          go('dance');
        }
      } else if (phase === 'dance') {
        // a stamp every beat, on this leg and on that, from slow to fast
        beat += dt * Math.min(3.2, 1.5 + beat * 0.085);
        const n = Math.floor(beat);
        const wood = n % 2 === 0;
        pose = wood ? 12 : 14;
        show(girl, wood ? 'houtR' : 'houtL');
        show(z, wood ? 'houtR' : 'houtL');
        if (n !== steps) {
          steps = n;
          tok(wood ? 1 : 1.25);
          for (const q of [f, girl, z]) if (q) q.hopV = 1.5;
          sand(girl);
          if (z) sand(z);
          shake(0.5 + Math.min(0.8, n * 0.05));
          if (S.uni?.busy && n % 2 === 0) S.uni.hopV = 1.8;
        }
        if (beat >= 18) go('breath');
      } else if (phase === 'breath') {
        // all three as high as they can, and hold it
        pose = 13;
        show(girl, 'houtH');
        show(z, 'houtH');
        if (hit(0.1)) sfx.whoosh();
        if (t > 1) {
          show(girl, null);
          show(z, null);
          sfx.boom();
          sfx.pop();
          for (const q of [girl, z, S.uni?.busy && S.uni]) if (q) q.hopV = 2.8;
          sand(girl);
          if (z) sand(z);
          shake(1.2);
          pushed = false;
          go('stuck');
        }
      } else if (phase === 'stuck') {
        pose = 15;
        up = -DOWN * Math.min(1, t / 0.13);
        out = Math.min(1, Math.max(0, t - 0.1) / 0.12);
        f.lean = t > 0.4 ? Math.sin(t * 5) * 0.06 : 0;
        if (hit(0.9)) {
          inward(girl, 1);
          inward(z, -1);
        }
        if (hit(1.7)) sfx.giggle();
        if (hit(3.4)) sfx.squeak();
        if (t > 1.4 && (pushed || t > 7)) go('push');
      } else if (phase === 'push') {
        // up to the hull, both hands against the end of it
        const [hx, hz] = [f.x + 0.72, S.at(ship)[1] + 1.02];
        pose = 15;
        f.lean = Math.sin(t * 5) * 0.06;
        if (!film.there) {
          if (run(girl, hx, hz, dt, 1.7) || t > 2.5) {
            film.there = true;
            t = 0;
            girl.walking = false;
          }
        } else {
          girl.view = 'side';
          girl.face = -1;
          girl.poseName = girl.kid === 'anna' ? 'duwh' : 'duw';
          const k = Math.max(0, t - 0.45) / 0.5;
          out = 1 - Math.min(1, k) * 0.94;
          // (she goes along with it, her hands against its end)
          girl.x = f.x + 0.72 - Math.min(1, k) * 0.3;
          if (hit(0.45)) sfx.squeak();
          if (k >= 1) {
            out = 0;
            film.there = false;
            sfx.boing();
            sfx.pop();
            S.confetti(f.x, f.y + 1, f.z, ['#F2C65C', '#E98F8F', '#9ED9CF', '#FBF5EA'], 18, S.starGeo, 3);
            go('cork');
          }
        }
      } else if (phase === 'cork') {
        // up he goes, turns once in the air, and lands on both his legs; the bump sets off his cannon
        const AIR = 1.05,
          k = Math.min(1, t / AIR);
        up = k < 1 ? -DOWN * (1 - k) + Math.sin(k * Math.PI) * 1.5 : 0;
        pose = k < 1 ? 15 : t < 1.5 ? 0 : 2;
        f.lean = 0;
        if (hit(0.25)) {
          girl.poseName = 'up';
          if (z) show(z, 'up');
        }
        if (hit(AIR)) {
          sfx.thud();
          shake(1);
          boom();
        }
        if (hit(1.5)) {
          sfx.hoho();
          f.hopV = 2.2;
        }
        if (hit(1.9)) {
          show(girl, null);
          show(z, null);
          sfx.giggle();
        }
        if (t > 3.6) {
          dances++;
          over();
          S.stopPlay();
        }
      }
    }
  };
  return {
    HER,
    start() {
      if (phase !== null) return;
      film.there = false;
      out = up = 0;
      S.play(film);
      come(S, me, S.at([ship[0] - 5.2, ship[1] + 2.0]), { far: 5 });
      go('gather');
    },
    on: () => phase !== null,
    /** his drawing while this has him, or null */
    pose: () => (phase !== null ? pose : knockT >= 0 ? (Math.floor(knockT / 0.3) % 2 ? 12 : 13) : null),
    /** how far above his deck he is */
    up: () => up,
    state: () => ({ phase, t, dances, beat, out, invites, sister: mine(S, me) ? [S.zus().x, S.zus().z] : null }),
    step(dt, free) {
      if (phase !== null && S.playing() !== film) over();
      if (phase === null) out = Math.max(0, out - dt * 4);
      // the patch swings aside on its nail to let the leg out, and hangs down again behind it
      const open = out > 0.02;
      hole.visible = peg.visible = open;
      if (open) {
        const wag = phase === 'stuck' && t > 0.5 ? Math.sin(t * 9) * 0.3 : 0;
        peg.scale.x = Math.max(0.05, out);
        // (pushed, it points a little down, to her two hands)
        dip += ((phase === 'push' ? (girl.kid === 'anna' ? -0.42 : -0.3) : 0) - dip) * Math.min(1, dt * 6);
        peg.rotation.z = wag - 0.06 + dip;
      }
      const to = open ? -1.35 : 0; // (to the left: up and to the right it hung before his face)
      swing += (to - swing) * Math.min(1, dt * (open ? 16 : 7));
      flap.rotation.z = swing + (open && phase === 'stuck' ? Math.sin(t * 9) * 0.08 : 0);
      // hello: tok, tok on the rail when two pirates come by; three times, and he leaves it at that
      const near = free && S.where() === 'strand' && !S.playing() && Math.hypot(girl.x - f.x, girl.z - f.z) < 5;
      if (!near) {
        knockT = -1;
        if (Math.hypot(girl.x - f.x, girl.z - f.z) > 9) {
          invites = 0;
          invite = 1;
        }
        return;
      }
      if (knockT >= 0) {
        const was = Math.floor(knockT / 0.3);
        knockT += dt;
        const n = Math.floor(knockT / 0.3);
        if (n !== was && n % 2) {
          tok();
          shake(0.2);
        }
        if (n > 5) knockT = -1;
      } else if (invites < 3 && (invite -= dt) < 0) {
        invite = 8;
        invites++;
        knockT = 0;
      }
    }
  };
}
