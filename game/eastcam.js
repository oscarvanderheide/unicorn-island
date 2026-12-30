// The camera of the meadow's east (docs/islands/wei-east-plan.md, "The camera, stretch by stretch"; Oscar, 2026-12-24:
// "really redo the camera work here and check it frame by frame and think ahead of how we want things to be").
// Where she is on the way says where the camera is: no cuts, no zones that flip. Two lines of marks, one for going east, one
// for coming back; between two marks everything glides. In the gorge the camera's own spot lies on the gorge's middle line, so
// no wall can come before it. It stands a number of steps from her (`dist`), the same on a phone and in a squarer window:
// a width would push it back through the rock, and under the sea.
//   u      how far along she is: her x up to the arch, from there on the arch's x + how far she is from it
//   yaw    null: right behind her on the gorge's middle line
//   up     how high the camera looks (above the ground), high: how high it stands. 'tall': as far up as it can with her feet
//          still in the picture
import { clamp } from './kit.js';

const mix = (a, b, k) => a + (b - a) * k;

/** o: { mid (x => the gorge's middle line), arch ([x, z]), farm, basin: the pictures it comes from and goes to
 *  ({ yaw, span, tall, rise, riseTall, ly, fov, dof, range }) } */
export function eastCam(S, o) {
  const { girl } = S,
    [OX, OZ] = S.at([0, 0]),
    [AX, AZ] = o.arch;
  // [u, yaw, dist, high, up, fov]; 'farm' and 'basin' stand for those pictures themselves
  const EAST = [
      [28.0, 'farm'],
      // (over the heads of the boys at their football)
      [34.8, -0.8, 7.5, 4.9, 1.3, 32],
      [37.6, null, 5.2, 2.7, 1.3, 38],
      [40.0, null, 5.0, 2.5, 1.45, 40],
      [50.0, null, 5.0, 2.4, 1.6, 40],
      [53.4, null, 4.6, 2.1, 1.7, 42],
      [55.6, -1.42, 4.4, 1.5, 1.8, 46],
      // out in the open: down low beside her, and up along the mountain
      [57.4, -0.75, 5.4, 0.9, 'tall', 50],
      // (soon wide: the giant asleep in the south grass shows, and the way round him)
      [59.8, 'basin']
    ],
    WEST = [
      [27.5, 'farm'],
      [30.6, 0.45, 8.0, 4.6, 1.3, 30],
      // (behind her until it is out from between the rocks itself)
      [33.4, null, 5.2, 2.8, 1.35, 36],
      [40.0, null, 5.0, 2.5, 1.45, 40],
      [50.0, null, 5.0, 2.5, 1.5, 40],
      [53.6, null, 5.2, 2.7, 1.5, 40],
      [56.0, 1.2, 6.5, 3.4, 1.4, 36],
      [61.0, 'basin']
    ];
  const at = () => {
    const x = girl.x - OX,
      z = girl.z - OZ;
    // (beside the way, on the farm's grass, it is the farm's picture sooner: there the rock stands at her back)
    if (x < 38.5) return x - 3 * Math.max(0, Math.abs(z - o.mid(x)) - 1.2);
    if (x <= AX) return x;
    // (north of the way, at the mountain's foot, it is the basin's picture sooner: there the ridge's corner stands between)
    return AX + Math.hypot(x - AX, (z - AZ) * 0.9) + 1.6 * Math.max(0, AZ - z - 1) +
      // (and south of it, on her way to the giant: she is not going to the gorge there)
      1.6 * Math.max(0, z - AZ - 1.5);
  };
  const picture = (key, gx) => {
    const [, yaw, dist, high] = key;
    if (typeof yaw === 'string') {
      const q = o[yaw],
        d = q.dist || S.camDist(q.span, q.tall),
        rise = S.upright() ? q.riseTall : q.rise;
      return {
        yaw: q.yaw || 0,
        dist: d,
        rise,
        ly: q.ly,
        fov: q.fov || S.lensFov(),
        dof: q.dof ?? 1,
        range: q.range ?? 1
      };
    }
    // (a wide window is no taller for it: its sides would stretch)
    const fov = Math.min(key[5], S.fovFor(84)),
      up =
        key[4] === 'tall'
          ? high + dist * Math.tan((fov * (S.playing()?.byWay ? 0.3 : 0.4) * Math.PI) / 180 - Math.atan(high / dist))
          : key[4];
    return {
      yaw,
      dist,
      rise: (high - up) / dist,
      ly: up - 0.5,
      fov,
      dof: 0.35,
      range: 3
    };
  };
  const read = (keys, u, gx, side) => {
    let i = 0;
    while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
    const k = clamp((u - keys[i][0]) / (keys[i + 1][0] - keys[i][0]), 0, 1),
      a = picture(keys[i]),
      b = picture(keys[i + 1]),
      out = {};
    for (const n of ['dist', 'rise', 'ly', 'fov', 'dof', 'range']) out[n] = mix(a[n], b[n], k);
    // right behind her: its spot on the middle line, that many steps back
    const cx = gx + side * out.dist * 0.98,
      behind = Math.atan2(cx - gx, o.mid(cx) - o.mid(gx));
    out.yaw = mix(a.yaw ?? behind, b.yaw ?? behind, k);
    return out;
  };
  // She turned back close to the rocks, at the waterfall or at the gorge's mouth: there is no room for the camera to come round
  // (it went through the rock), so the picture dips to dark for a moment and it stands on the other side of her
  let dipping = 0;
  const turned = (to, x) => {
    [goal, far] = [to, x];
    // (the camera stands in or behind the rocks only this near)
    // (and only if it has far to go: beside the way both lines have nearly the same picture)
    const u = at(),
      gap = Math.abs(read(EAST, u, x, -1).yaw - read(WEST, u, x, 1).yaw);
    if (x > 32.5 && x < AX + 4 && gap > 1 && !S.playing()) over();
  };
  const over = () => {
    if (dipping > 0) return;
    dipping = 1.5; // (no longer, should a door's own fade come in between)
    S.dip(() => {
      turn = goal;
      dipping = 0;
      look();
    }, 0.3);
  };
  // which way she goes: east from the farm, west from the basin. Out of the gorge the camera comes round behind her (by the
  // south, over open ground) when she turns back; in the gorge it stays as she came in
  let turn = 0,
    goal = 0,
    far = null,
    was = null,
    last = null;
  return {
    state: () => ({ turn, goal, u: at() }),
    // (its picture of her where she stands now: a film ends in it, so nothing moves when it is over: shednight.js)
    now: pictureNow,
    /** the way is west from here on: it looks that way, from the south-east */
    west: () => (turn = goal = 1),
    step({ dt }) {
      const x = girl.x - OX,
        z = girl.z - OZ,
        // (put down here from somewhere else: a landing, a save)
        put = last && Math.hypot(x - last[0], z - last[1]) > 1.5,
        // (on foot or riding, not flying over it)
        near = x > 27.5 && x < 69.5 && z > -5.2 && z < 4.4 && Math.abs(girl.y || 0) < 1 && (girl.lift || 0) < 1.5;
      last = [x, z];
      if (!near) {
        far = was = null;
        // (far from it, the next way in is from this side)
        turn = goal = x > AX ? 1 : 0;
        return;
      }
      // (put down in here by a landing, a door or a save: from the side she is on)
      if (was === null || Math.abs(x - was) > 1.5) {
        far = x;
        if (x > 54.5 && (was === null || o.back?.())) turn = goal = 1;
        else if (x > 38 && x < AX) turn = goal = o.back?.() ? 1 : 0; // (in the storm the way is back to the farm)
      }
      was = x;
      if (x < 38.2 || x > AX + 0.9) {
        // (she has turned when she is half a step back from the furthest she came)
        if (goal === 0) {
          far = Math.max(far, x);
          if (x > AX && x < far - 0.5) turned(1, x);
        } else {
          far = Math.min(far, x);
          if (x < AX && x > far + 0.5) turned(0, x);
        }
      } else far = x;
      dipping = Math.max(0, dipping - dt);
      if (!dipping) turn = clamp(turn + Math.sign(goal - turn) * dt * 0.9, 0, 1);
      if (Math.abs(goal - turn) < 0.01) turn = goal;
      // (a film may leave the camera to it for a while: shednight.js, coming out of the waterfall)
      if (S.playing() && !S.playing().byWay) return;
      look();
      // (the camera is there at once, too: gliding there it came through the rock)
      if (put) S.cut('put down');
    }
  };
  function pictureNow() {
    const x = girl.x - OX,
      u = at(),
      e = read(EAST, u, x, -1),
      w = read(WEST, u, x, 1),
      k = turn * turn * (3 - 2 * turn),
      out = {};
    for (const n of Object.keys(e)) out[n] = mix(e[n], w[n], k);
    // (held upright the picture is narrow: further round, or the waterfall she goes back to is not in it)
    if (S.upright()) out.yaw += 0.4 * k * clamp((u - 55.5) / 1.5, 0, 1) * clamp((61 - u) / 3, 0, 1);
    // out of the water and round the corner to the mountain's foot: quicker after her, and no nearer to the rock south of
    // the arch than its edge
    const off = x > AX && girl.z - OZ < AZ - 0.7,
      ex = x + Math.sin(out.yaw) * out.dist,
      ez = girl.z - OZ + Math.cos(out.yaw) * out.dist;
    const by = clamp((ez - o.mid(ex) - 0.1) / 0.8, 0, 1);
    if (x > AX + 1.5 && ex < AX + 0.8) out.dist *= mix(1, (x - AX - 0.8) / (x - ex), by);
    return {
      ...out,
      riseTall: out.rise,
      fx: 1,
      fz: x > 38 && x < AX + 1 ? 0 : 1,
      az: OZ + o.mid(x),
      lag: 1,
      glide: off ? 6 : 3
    };
  }
  function look() {
    S.lens(pictureNow());
  }
}
