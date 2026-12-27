// The lion of the fair's jungle: he sleeps in the sun where the path makes its last bend, off the path, away from the parrot.
//   a tap     he opens his eyes and yawns, as wide as he can
//   the next  he sits up, takes a big breath, and says "mew". Was that him?
//   the next  a much deeper breath, and a real roar: the whole jungle shakes, leaves fly, and his own mane blows over his face. He
//             shakes it back, is very proud, and lies down again
// Left alone he goes back to sleep. No film and no camera of his own: his own clock, as the snake has. (His drawings: fair-lion-card.js)
import { THREE, slab, blob, paper } from './kit.js';
import { LION } from './fair-lion-card.js';

const PLACE = [-10.5, 33.4],
  // (where she stands to look at him: he is well in the picture from there)
  STAND = [PLACE[0] + 2.3, PLACE[1] - 0.1],
  LEAVES = ['#7bb277', '#5f9c68', '#93c07c', '#4b8159'],
  // [from when, which drawing]
  ACTS = {
    wake: [[0, 2], [0.5, 3], [1.9, 2]], // prettier-ignore
    mew: [[0, 4], [0.5, 5], [1.5, 6], [2.1, 7], [3.4, 4]], // prettier-ignore
    roar: [[0, 4], [0.3, 5], [0.9, 8], [2.0, 9], [3.6, 10], [4.7, 11], [4.87, 12], [5.04, 11], [5.21, 12], [5.38, 11], [5.55, 12], [5.72, 13], [7.6, 2], [8.6, 0]] // prettier-ignore
  },
  ENDS = { wake: 2.1, mew: 3.6, roar: 8.7 },
  // how he is, which drawing that is, what a tap brings, and how he is after it
  MOODS = { asleep: [0, 'wake'], awake: [2, 'mew'], sits: [4, 'roar'] },
  AFTER = { wake: 'awake', mew: 'sits', roar: 'asleep' };

/** a loose leaf, for the wind of his roar */
const leafGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.13);
  s.quadraticCurveTo(0.11, 0, 0, 0.14);
  s.quadraticCurveTo(-0.11, 0, 0, -0.13);
  return new THREE.ShapeGeometry(s);
})();

export function lion(S, fair) {
  const { girl, sfx, root } = S,
    f = S.figure('kermisleeuw', LION),
    [x, z] = S.at(PLACE);
  // the sun on the grass, where he lies in it
  root.add(
    slab(blob(PLACE[0], PLACE[1] + 0.05, 1.25, 0.5, 861, 30, 0.06), 0.034, 0.02, paper('#cfe0a0'), paper('#cfe0a0'))
  );
  f.x = x;
  f.z = z;
  let mood = 'asleep',
    act = null,
    t = 0,
    idle = 0,
    clock = 0,
    again = false,
    seen = true;
  const start = () => {
    act = MOODS[mood][1];
    t = 0;
    again = false;
    // (she has a look)
    if (!girl.walking && Math.hypot(girl.x - x, girl.z - z) < 6) {
      girl.view = 'side';
      girl.face = x < girl.x ? -1 : 1;
    }
  };
  f.onTap = () => {
    if (S.playing() || lent || gone) return;
    // (in the middle of something: the next comes right after it. After the roar he is tired: he sleeps)
    if (act) again = act !== 'roar';
    else if (Math.hypot(girl.x - x, girl.z - z) < 3) start();
    else S.walkThen(...S.at(STAND), () => !act && !S.playing() && start(), 0.4);
  };
  let lent = false,
    gone = false;
  fair.parts.lion = {
    f,
    /** he is at the party for a while (fair-keepers.js); false: back in the sun */
    lend: is => {
      lent = is;
      if (is) return;
      [f.x, f.z] = [x, z];
      f.lean = 0;
      mood = 'asleep';
      act = null;
    },
    /** he went in through the great doors and is not here; 'film': fair-disguise.js moves him; false: back in the sun */
    away: is => {
      if (is === gone) return;
      gone = is;
      act = null;
      mood = 'asleep';
      f.lean = 0;
      if (!lent) wood().position.x = 0;
      if (!is && !lent) [f.x, f.z] = [x, z];
    }
  };
  const wood = () => fair.parts.jungle.wood;
  const near = () => S.where() === 'regenboog' && Math.hypot(girl.x - x, girl.z - z) < 14;
  const blown = () => {
    sfx.lion();
    sfx.gust();
    for (let i = 0; i < 4; i++)
      S.confetti(x + 0.8 + i * 0.75, 0.7 + (i % 2) * 0.7, z + 0.1, LEAVES, 6, leafGeo, 2.2, true);
    if (!girl.walking && !S.playing() && Math.hypot(girl.x - x, girl.z - z) < 5) girl.hopV = 2.6;
  };
  return {
    step({ dt }) {
      clock += dt;
      if (lent || gone === 'film') return;
      if (gone) return void (f.g.visible = false);
      // (he goes away with the plants, as she comes behind the wall: fair-doors.js)
      const wood = fair.parts.jungle.wood;
      seen = wood.visible && wood.position.y > -3.4;
      f.g.visible = seen;
      if (!seen) {
        act = null;
        mood = 'asleep';
        wood.position.x = 0;
        if (f.frame) f.setFrame(0);
        return;
      }
      let n = mood === 'asleep' ? (clock % 3.2 < 1.5 ? 1 : 0) : MOODS[mood][0],
        shake = 0;
      f.lean = 0;
      if (act) {
        const was = t,
          at = s => was < s && t >= s;
        t += dt;
        for (const [s, k] of ACTS[act]) if (t >= s) n = k;
        const loud = near();
        if (act === 'wake' && at(0.5) && loud) sfx.sigh();
        if (act === 'mew') {
          if (at(0.5) && loud) sfx.sniff();
          if (at(1.5) && loud) sfx.meow();
        }
        if (act === 'roar') {
          if (at(0.3) && loud) sfx.sniff();
          if (at(2.0) && loud) blown();
          if (at(4.7) && loud) sfx.rustle();
          if (at(5.72)) {
            f.hopV = 1.2;
            if (loud) sfx.chime();
          }
          if (t > 0.9 && t < 2) f.lean = 0.05;
          if (t >= 2 && t < 3.5) {
            shake = 1 - (t - 2) / 1.5;
            f.lean = -0.06 + Math.sin(t * 60) * 0.012;
          }
        }
        if (t >= ENDS[act]) {
          mood = AFTER[act];
          act = null;
          idle = 0;
          if (again) start();
        }
      } else if (mood !== 'asleep' && (idle += dt) > 14) mood = 'asleep';
      // the plants tremble with it
      wood.position.x = Math.sin(clock * 47) * 0.07 * shake;
      if (f.frame !== n) f.setFrame(n);
    },
    toys: { kermisleeuw: { state: () => ({ mood, act, t: +t.toFixed(2), seen, at: [x - 0.1, 0.4, z] }) } },
    spots: { kermisleeuw: [PLACE[0], 0.4, PLACE[1]] }
  };
}
