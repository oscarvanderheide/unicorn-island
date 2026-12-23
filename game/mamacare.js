// Her unicorn's mama at the feast, tapped: what a mare does with her foal (Oscar, 2026-12-23: what the animal really does, a
// step further with every tap, over a prank; and no camera move for it). The first tap: her baby comes and stands before her,
// and she strokes its mane with her nose. The next: she lifts her wing, it steps under, and she lays the wing over it; there it
// stays, warm, until she is tapped again or the girl walks away. Without the baby near (it is not there, or the girl sits on
// it) she bows her head to the girl.
import { THREE } from './kit.js';
import { grownPose, GROWN_POSE_NAMES, babyPose } from './figures.js';
import { drawWing } from './wing.js';
import { matOf } from './gifts.js';

// the wing as a card of its own, its root at ROOT; on her it starts as big as the folded one, and grows as it opens
const WING = { w: 184, h: 132, draw: g => drawWing(g, 166, 108, 120, 1, '#BBA6EA') },
  ROOT = [166, 108],
  FOLDED = { x: 176, y: 194, k: 0.67, rot: 0 },
  RAISED = { x: 186, y: 184, k: 1, rot: -0.6 },
  OVER = { x: 189, y: 188, k: 1.04, rot: 0.8 };
// where the baby stands, before her chest and under her wing: steps along the way she faces, and a little nearer the camera
const BEFORE = 0.66,
  UNDER = 0.22,
  NEAR = 0.16;

/** mama: her figure; free(): nothing else goes on in the hall; home(): she stands at her place */
export function mamaCare(S, { mama, free, home }) {
  const { girl, uni, sfx } = S;
  let mode = null, // bow | call | nuzzle | lift | under | cover | open
    t = 0,
    more = false, // tapped meanwhile: the next piece follows
    has = false, // the baby is ours
    actWas = null,
    wing = null,
    at = null, // where the girl stood
    warm = false,
    count = 0;
  const pose = { ...FOLDED };
  const go = m => {
    mode = m;
    t = 0;
  };
  const baby = () => uni && !uni.away && uni.g.visible && S.quest.stage === 'baby' && !S.riding() && !S.flying();
  const spot = k => [mama.x + mama.face * k, mama.z + NEAR];

  function wingOn() {
    if (wing) return;
    const u = mama.H / mama.h,
      geo = new THREE.PlaneGeometry(WING.w * u, WING.h * u);
    geo.translate((WING.w / 2 - ROOT[0]) * u, (ROOT[1] - WING.h / 2) * u, 0);
    wing = new THREE.Mesh(geo, matOf('mama|vleugel', WING));
    wing.castShadow = true;
    Object.assign(pose, FOLDED);
    mama.mesh.add(wing);
    setWing(FOLDED, 1);
  }
  function wingOff() {
    if (!wing) return;
    mama.mesh.remove(wing);
    wing.geometry.dispose();
    wing = null;
  }
  /** the wing goes towards `to`, by k */
  function setWing(to, k) {
    for (const q in to) pose[q] += (to[q] - pose[q]) * k;
    const u = mama.H / mama.h;
    // (before the baby, which stands before her)
    wing.position.set((pose.x - mama.w / 2) * u, (mama.h - pose.y) * u, 0.26);
    wing.rotation.z = pose.rot;
    wing.scale.setScalar(pose.k);
  }

  function take() {
    has = true;
    uni.busy = true;
    actWas = uni.act;
    uni.act = () => {
      const f = uni.walking ? null : babyShows();
      if (f != null) uni.setFrame(f, 'side');
    };
    uni.with = mama;
  }
  function letGo() {
    if (!has) return;
    has = false;
    uni.act = actWas;
    uni.strolling = uni.walking = false;
    if (uni.with === mama) uni.with = null;
    // (she sits on it by now, or a toy has it: then it is theirs)
    if (!S.riding() && !S.flying() && !S.playing()) uni.busy = false;
  }
  const babyShows = () =>
    mode === 'nuzzle'
      ? t > 0.5 && t < 4
        ? babyPose(stroke() ? 'rub1' : 'lean1')
        : null
      : mode === 'cover' && t > 1
        ? babyPose('lean1')
        : null;
  const stroke = () => Math.floor(t / 0.55) % 2 === 1;
  const mamaShows = () =>
    mode === 'bow'
      ? t < 1.8
        ? 'nuzzle'
        : null
      : mode === 'nuzzle'
        ? t > 0.35 && t < 4.1
          ? stroke()
            ? 'nuzzle2'
            : 'nuzzle'
          : null
        : mode === 'cover' && t > 0.8
          ? 'cover2'
          : wing
            ? 'cover'
            : null;

  /** the baby walks to its spot; true when it is there */
  function walk(k, dt) {
    const [x, z] = spot(k),
      dx = x - uni.x,
      dz = z - uni.z,
      d = Math.hypot(dx, dz);
    if (d < 0.05) {
      uni.strolling = uni.walking = false;
      uni.view = 'side';
      uni.face = mama.face;
      return true;
    }
    const s = Math.min(d, 1.5 * dt);
    uni.dirX = dx / d;
    uni.dirZ = dz / d;
    if (Math.abs(dx) > 0.05) uni.face = Math.sign(dx);
    // (the last bit, right against her: straight on, for the two of them stand closer than strangers do)
    if (d < 0.8 || mode !== 'call') {
      uni.x += uni.dirX * s;
      uni.z += uni.dirZ * s;
    } else S.move(uni, uni.dirX * s, uni.dirZ * s);
    uni.strolling = uni.walking = true;
    return false;
  }

  function stop() {
    if (!mode) return;
    wingOff();
    letGo();
    mama.act = null;
    mode = null;
    more = false;
  }

  return {
    /** true when she answers the tap herself */
    tap() {
      if (!free()) return false;
      if (mode) {
        more = true;
        return true;
      }
      if (!home()) return false;
      count++;
      at = [girl.x, girl.z];
      mama.act = () => {
        const p = mamaShows();
        if (p) mama.setFrame(grownPose(p), 'side');
      };
      if (baby() && !uni.busy && Math.hypot(uni.x - mama.x, uni.z - mama.z) < 7) {
        take();
        go('call');
        sfx.neigh(0.9, 0.5);
      } else {
        go('bow');
        sfx.neigh(0.8, 0.4);
      }
      return true;
    },
    stop,
    state: () => ({ mode, t: +t.toFixed(1), count, wing: !!wing }),
    step(dt) {
      if (!warm && S.quest.stage === 'baby' && mama.g.visible) {
        // (her drawings for it, made in quiet frames before the first tap)
        warm = true;
        mama.more = GROWN_POSE_NAMES.map(n => [grownPose(n)]);
        mama.warmUp(false);
      }
      if (!mode) return;
      if (!free() || (has && !baby())) return stop();
      const was = t,
        on = s => was < s && t >= s;
      t += dt;
      const left = Math.hypot(girl.x - at[0], girl.z - at[1]) > 1.6;
      if (mode === 'bow') {
        if (t > 2.3) stop();
      } else if (mode === 'call') {
        if (walk(BEFORE, dt)) go('nuzzle');
        else if (t > 6) stop();
      } else if (mode === 'nuzzle') {
        if (on(0.9) || on(2)) sfx.sniff();
        if (on(3.1)) sfx.neigh(1.5, 0.35);
        if (t > 4.4) {
          // (the baby waits before her a while: a tap, and the wing follows; the girl gone, and it goes after her)
          if (more) {
            more = false;
            wingOn();
            go('lift');
            sfx.flutter();
          } else if (left || t > 9) stop();
        }
      } else if (mode === 'lift') {
        setWing(RAISED, Math.min(1, dt * 5));
        if (t > 0.7) go('under');
      } else if (mode === 'under') {
        setWing(RAISED, Math.min(1, dt * 5));
        if (walk(UNDER, dt)) {
          more = false;
          go('cover');
        }
      } else if (mode === 'cover') {
        setWing(OVER, Math.min(1, dt * 2.6));
        if (on(0.3)) sfx.swish(1);
        if (t > 1.6 && (more || left || t > 25)) {
          more = false;
          go('open');
          sfx.flutter();
        }
      } else if (mode === 'open') {
        // up goes the wing, out it hops, and the wing folds
        setWing(t < 0.8 ? RAISED : FOLDED, Math.min(1, dt * 5));
        if (on(0.6)) {
          uni.hopV = 2.4;
          sfx.neigh(1.6, 0.6);
        }
        const out = t < 0.6 || walk(BEFORE, dt);
        if (t > 1.7 && out) stop();
      }
    }
  };
}
