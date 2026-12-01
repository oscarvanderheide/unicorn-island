// The gull's feather (Oscar, 2026-11-30, "gull B"): a gull chick that won't fly. While the gull's feather is wanted, a chick
// sits on the lighthouse's gallery, at the rail, and its mama circles over it calling. A tap on the lighthouse (or the chick)
// and up she goes (the picture dips while she climbs the stair inside); on the gallery, the camera close:
//   the chick   hops to the rail, flaps, and plops back onto the gallery: it cannot fly yet
//   the gust    now and then the wind comes: white paper streaks sweep in, the pennant on the roof whips, a whoosh
//   her tap     she lifts the chick up high. Into a gust, it spreads its wings and soars off on the wind, round and up, and
//               its mama flies with it; the mama lets a big feather go that rocks down into her hands. Without a gust it
//               flaps and plops down beside her (and she can try again). After a few tries every gust is a long one
//   leaving     the stick or the arrows (or the feather in her hands): down the stair again, to the lighthouse's door
// The lighthouse (beach.js) stands at (x, y, z) in the set's measure, its gallery `H` up.
import { THREE, paper, card } from './kit.js';
import { ANIMALS2 } from './animals2.js';

export function gullChick(S, x, y, z, H = 3.4) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    deckY = y + H + 0.08;
  const chick = S.figure('meeuwkuiken', ANIMALS2.meeuw),
    mama = S.figure('meeuwmama', ANIMALS2.meeuw);
  chick.g.scale.setScalar(0.7);
  chick.thing = false;
  mama.thing = false;
  let cf = 0,
    mf = 1;
  chick.act = () => chick.setFrame(cf);
  mama.act = () => mama.setFrame(mf);
  // the pennant on the lighthouse's roof: it flutters, and whips in a gust
  const pennant = new THREE.Group();
  pennant.position.set(x, y + H + 1.0, z);
  pennant.userData.live = true;
  S.root.add(pennant);
  {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 5), paper('#6f625c'));
    pole.position.y = 0.25;
    pennant.add(pole);
    const flag = card(
      [
        [0, 0],
        [0.5, -0.08],
        [0, -0.18]
      ],
      0.01,
      paper('#d9706c', { side: THREE.DoubleSide })
    );
    flag.position.y = 0.5;
    pennant.add(flag);
    pennant.userData.flag = flag;
  }
  // the wind: long white paper streaks that sweep across in a gust
  const streaks = [...Array(6)].map((_, i) => {
    const m = card(
      [
        [0, -0.02],
        [1.4 + (i % 3) * 0.4, -0.012],
        [1.5 + (i % 3) * 0.4, 0],
        [1.4 + (i % 3) * 0.4, 0.012],
        [0, 0.02]
      ],
      0.005,
      paper('#fbf7ee', { side: THREE.DoubleSide })
    );
    m.visible = false;
    m.userData.live = true;
    S.world(m);
    return { m, dy: (i % 3) * 0.35 - 0.2, dz: (i % 2) * 0.4 - 0.2, ph: i * 0.22 };
  });
  let mode = null,
    t = 0,
    gust = -1,
    gustT = 3,
    tries = 0,
    soar = null,
    feather = false,
    flew = 0,
    lift = 0,
    caught = false,
    sinceGust = 9;
  const gallery = {
    cinema: true,
    look: [wx, wz],
    rate: 1.2,
    shot: {
      span: 5.4,
      tall: 4,
      rise: 0.16,
      riseTall: 0.24,
      ly: H + 0.3,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.6,
      range: 2.6,
      min: 3
    },
    step(dt, inp) {
      if (mode === 'deck' && (inp.x || inp.y) && !soar) leave();
    },
    touch: () => {
      if (mode === 'deck' && lift <= 0 && !soar) {
        lift = 0.01;
        caught = gust >= 0 || sinceGust < 0.45;
        return true;
      }
      return mode === 'deck';
    }
  }; // (whether she caught the wind is settled at her tap, with a little grace just after a gust)
  const wanted = () => S.feathers.wants('meeuw') && !S.gear.wings;
  const spot = [wx, wz + 0.5]; // where she stands on the gallery: at its front, towards us
  const up = () => {
    if (mode || !wanted() || S.playing()) return false;
    mode = 'climb';
    S.walkThen(
      wx,
      wz + 1.15,
      () => {
        S.dip(() => {
          mode = 'deck';
          t = 0;
          tries = 0;
          gust = -1;
          gustT = 2.2;
          S.play(gallery);
        }, 0.7);
      },
      0.4
    );
    return true;
  };
  const leave = () => {
    if (mode !== 'deck') return;
    mode = 'down';
    S.dip(() => {
      mode = null;
      girl.lift = 0;
      girl.poseName = null;
      girl.x = wx;
      girl.z = wz + 1.15;
      if (S.playing() === gallery) S.stopPlay();
    }, 0.6);
  };
  S.tap(chick.g, up);
  chick.onTap = up;
  return {
    state: () => ({ mode, tries, gust: gust >= 0, flew, soaring: !!soar, wanted: wanted() }),
    up,
    step({ dt, time }) {
      const want = wanted() || soar;
      chick.g.visible = want || mode === 'deck';
      mama.g.visible = want || mode === 'deck';
      // the pennant: a little flutter, and a whip in the gust
      {
        const fl = pennant.userData.flag,
          k = gust >= 0 ? 1 : 0.2;
        fl.rotation.y = Math.sin(time * (gust >= 0 ? 22 : 5)) * 0.5 * k;
        fl.scale.x = 1 + (gust >= 0 ? 0.25 : 0);
      }
      if (!chick.g.visible) return;
      // its mama circles over the lighthouse, calling now and then (or flies with it once it soars)
      if (!soar) {
        const a = time * 0.7;
        mama.x = wx + Math.cos(a) * 1.5;
        mama.z = wz + Math.sin(a) * 0.8;
        mama.floatY = mama.y = deckY + 1.6 + Math.sin(time * 1.3) * 0.15;
        mama.face = -Math.sin(a) > 0 ? 1 : -1;
        mf = 1 + (Math.floor(time * 6) % 2);
        if (Math.floor(time / 3.2) !== Math.floor((time - dt) / 3.2) && Math.hypot(girl.x - wx, girl.z - wz) < 9)
          sfx.squawk();
      }
      if (mode === 'deck' || mode === 'down') {
        t += dt;
        girl.x = spot[0] - 0.35;
        girl.z = spot[1];
        girl.lift = H + 0.1;
        girl.view = 'side';
        girl.face = 1;
        girl.walking = false;
        // the wind: a gust comes now and then (longer after a few tries)
        if (gust < 0) {
          sinceGust += dt;
          gustT -= dt;
          if (gustT <= 0) {
            gust = 0;
            sfx.gust();
          }
        } else {
          gust += dt;
          sinceGust = 0;
          if (gust > (tries >= 3 ? 3.2 : 1.8)) {
            gust = -1;
            gustT = 3.2 + Math.random() * 1.2;
          }
        }
        streaks.forEach(q => {
          const on = gust >= 0 && gust < 1.8 + (tries >= 3 ? 1.4 : 0);
          q.m.visible = on;
          if (on) {
            const k = (gust * 0.9 + q.ph) % 1.2;
            q.m.position.set(wx - 3 + k * 6, deckY + 0.6 + q.dy, wz + 0.6 + q.dz);
          }
        });
        // the chick: on the gallery beside her; now and then it tries by itself, and plops down
        if (!soar && lift <= 0) {
          chick.x = spot[0] + 0.4;
          chick.z = spot[1] - 0.05;
          chick.floatY = chick.y = deckY;
          chick.face = 1;
          cf = Math.floor(t / 2.6) % 3 === 2 ? 1 + (Math.floor(t * 8) % 2) : 0;
          if (cf && Math.floor(t * 8) !== Math.floor((t - dt) * 8)) chick.hopV = 0.8;
        }
        // she lifts it up high: into a gust, off it soars; else it flaps and plops down
        if (lift > 0 && !soar) {
          lift += dt;
          girl.poseName = 'up';
          const h = S.hand();
          chick.x = h.x;
          chick.z = h.z + 0.08;
          chick.floatY = chick.y = h.y - 0.05;
          cf = 1 + (Math.floor(lift * 8) % 2);
          if (lift > 0.6) {
            tries++;
            if (caught) {
              soar = { t: 0, from: [chick.x, chick.y, chick.z] };
              sfx.whoosh();
              sfx.chime();
              S.confetti(chick.x, chick.y + 0.3, chick.z, ['#fbf7ee', '#cfeaf0'], 14, S.starGeo, 1.8);
            } else {
              lift = -1;
              girl.poseName = null;
              chick.hopV = 2;
              sfx.flutter();
              setTimeout(() => {
                sfx.thud();
                sfx.peep();
              }, 500);
            }
          }
        }
        if (lift < 0) {
          lift = Math.min(0, lift + dt);
        }
        // soaring: out on the wind, round and up, its mama beside it; then the mama's feather
        if (soar) {
          soar.t += dt;
          const k = soar.t,
            a = k * 1.4;
          girl.poseName = k < 0.8 ? 'up' : null;
          chick.x = wx + Math.cos(a) * (1 + k * 0.5) - 1;
          chick.z = wz + 0.3 + Math.sin(a) * 0.9;
          chick.floatY = chick.y = deckY + 1 + k * 0.35;
          chick.face = Math.cos(a + 1.57) > 0 ? 1 : -1;
          cf = 1 + (Math.floor(k * 6) % 2);
          mama.x = chick.x - 0.6;
          mama.z = chick.z - 0.2;
          mama.floatY = mama.y = chick.y + 0.35;
          mama.face = chick.face;
          mf = 1 + (Math.floor(k * 6 + 1) % 2);
          gallery.look = [(spot[0] + chick.x) / 2, (spot[1] + chick.z) / 2];
          gallery.shot.span = 7.4;
          gallery.shot.ly = H + 0.8;
          if (k > 3.4 && !feather) {
            feather = true;
            flew++;
            sfx.squawk();
            S.feathers.float('meeuw', mama.x, mama.y + 0.2, mama.z);
          }
          if (k > 3.4 && !S.feathers.floating() && k > 5) {
            soar = null;
            lift = 0;
            leave();
          }
        }
        return;
      }
      // waiting on the gallery for her
      chick.x = wx + 0.45;
      chick.z = wz + 0.55;
      chick.floatY = chick.y = deckY;
      chick.face = 1;
      cf = Math.floor(time / 3) % 4 === 3 ? 1 + (Math.floor(time * 8) % 2) : 0;
    }
  };
}
