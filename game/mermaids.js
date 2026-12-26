// Three mermaids on rocks in the sea beside the beach's jetty, half way along it, on the north side where the water is wide
// (Oscar, 2026-12-23: "maybe like some rocks in the sea with mermaids that do something funny when we click on them"; who they
// are and what they do is Claude's). Each tap is a step further; left alone for a while she goes back to sitting.
//   zeemeermin1   would like to have feet. A tap: she has the two boots on her fin and shows them. Again: she stands up in
//                 them. Again: two proud steps, and head first into the sea; only the boots show; up she comes, one on her head
//   zeemeermin2   her shell horn will not sound. A tap: she blows, nothing, and looks into it. Again: out flies the octopus
//                 who lives there, onto her head. Again: now it sounds, and the octopus dances; then it goes home and waves
//   zeemeermin3   her puffer fish is ticklish. A tap: she tickles it into a ball. Again: she keeps it up with her tail. Again:
//                 a poke, and it whizzes round like a balloon let go, and lands in her lap, giddy
import { WATER_Y, blob, slab, paper } from './kit.js';
import { MERMAIDS, LAP, KNEE, FIN } from './mermaidcards.js';
import { scenes } from './steiger.js';

const SPLASH = ['#8fd0e0', '#f6efe2', '#7fbcc0'];
const AT = [
  [-10.5, -15.3],
  [-7.8, -15.9],
  [-5.1, -15.2]
];
/** the rocks: `foot` the wide low stone, `seat` the one on it she sits on (the set's measure). To her right the water
 *  comes close: that is where she falls in */
const ROCKS = AT.map(([x, z], i) => ({
  x,
  z,
  foot: blob(x - 0.3, z - 0.52, 0.92, 0.52, 611 + i, 26, 0.08),
  seat: blob(x - 0.14, z - 0.5, 0.7, 0.42, 631 + i, 22, 0.08)
}));
const PATIENCE = 9;

export function mermaids(S) {
  const { sfx, root } = S,
    list = [],
    toys = {};
  const make = (i, stages, home, extra) => {
    const name = `zeemeermin${i + 1}`,
      spec = MERMAIDS[name],
      rock = ROCKS[i],
      f = S.figure(name, spec),
      k = spec.size / spec.h,
      [wx, wz] = S.at([rock.x, rock.z]),
      play = scenes(f, spec.does);
    root.add(slab(rock.foot, WATER_Y + 0.16, 0.5, paper('#8b8791'), paper('#6f6b77')));
    root.add(slab(rock.seat, WATER_Y + (spec.h - 10 - spec.deck) * k, 0.4, paper('#a29da6'), paper('#817c88')));
    S.solid({ x: rock.x - 0.15, z: rock.z - 0.5, r: 0.85 });
    f.x = wx + (spec.w / 2 - spec.cx) * k;
    f.z = wz + 0.04;
    f.floatY = f.y = WATER_Y - 10 * k;
    f.turns = 0;
    let stage = 0,
      held = null, // (the drawings she keeps up between two taps)
      wait = 0,
      taps = 0;
    /** a spot on her card, in the world */
    const at = (px, py) => [f.x + (px - spec.w / 2) * k, f.y + (spec.h - py) * k, f.z + 0.03];
    const m = {
      f,
      k,
      at,
      play,
      splash: (px, n) => S.confetti(at(px, 0)[0], WATER_Y + 0.05, f.z + 0.05, SPLASH, n, undefined, 1.5)
    };
    const rows = stages(m);
    f.onTap = () => {
      if (play.busy()) return;
      taps++;
      const [row, keep] = rows[stage]();
      stage = (stage + 1) % rows.length;
      held = null;
      play.play(row, () => {
        held = keep || null;
        wait = 0;
      });
    };
    f.act = tick => {
      const own = play.frame(tick);
      if (own != null) return f.setFrame(own);
      const two = held || ['sit1', 'sit2'];
      f.setFrame(play.at[two[Math.floor(tick / (held ? 4 : 11)) % two.length]]);
    };
    const more = extra?.(m);
    list.push(dt => {
      play.step(dt);
      if (held && (wait += dt) > PATIENCE) {
        // nobody asks any more: back to how she sat
        held = null;
        stage = 0;
        play.play(home(m));
      }
      more?.(dt);
    });
    toys[name] = { f, state: () => ({ mode: play.now(), stage, taps, held: held?.[0] || null, frame: f.frame }) };
    return m;
  };

  make(
    0,
    m => [
      () => [[[['on1', 'on2'], 1.2, () => (sfx.pop(), sfx.giggle())]], ['on1', 'on2']],
      () => [[[['up1', 'up2'], 1.6, () => sfx.hop()]], ['up1', 'up2']],
      () => [
        [
          ['step1', 0.5, () => sfx.bonk(0.5)],
          ['step2', 0.5, () => sfx.bonk(0.5)],
          ['step1', 0.5, () => sfx.bonk(0.5)],
          ['slip', 0.45, () => sfx.squeak()],
          [['under1', 'under2'], 2.2, () => (sfx.splash(), m.splash(290, 16))],
          ['back', 2, () => (sfx.splash(0.5), sfx.giggle(), m.splash(280, 8))]
        ]
      ]
    ],
    () => [['sit1', 0.3, () => sfx.click()]]
  );

  make(
    1,
    () => [
      () => [
        [
          [['blow1', 'blow2'], 1.4, () => sfx.puff()],
          ['peek', 1.5, () => sfx.knock?.()]
        ]
      ],
      () => [
        [
          [['blow1', 'blow2'], 1.3, () => sfx.puff()],
          ['hello', 0.8, () => sfx.blub()],
          ['fly', 0.4, () => sfx.pop()],
          [['hat1', 'hat2'], 1, () => sfx.boing()]
        ],
        ['hat1', 'hat2']
      ],
      () => [
        [
          [['play1', 'play2'], 3.4, () => sfx.horn()],
          ['hello', 0.6, () => sfx.blub()],
          ['home', 1.6, () => sfx.giggle()]
        ]
      ]
    ],
    () => [
      ['hello', 0.6, () => sfx.blub()],
      ['home', 1.2]
    ]
  );

  // the fish is a card of its own, so that it can fly: `way` says where it is, u 0..1 through what it is doing
  let pose = 0,
    way = null,
    u = 0,
    secs = 1,
    size = 0; // (0 small on her lap .. 1 a ball on her knee)
  const go = (fn, s) => {
    way = fn;
    u = 0;
    secs = s;
  };
  make(
    2,
    () => [
      () => [
        [
          [['tickle1', 'tickle2'], 0.7, () => (sfx.giggle(), (pose = 1))],
          [['tickle1', 'tickle2'], 0.7, () => (sfx.squeak(), (pose = 2), (size = 0.6))],
          ['hold', 0.8, () => (sfx.boing(), (pose = 3), (size = 1))]
        ],
        ['hold']
      ],
      () => [
        [
          ['kick1', 0.3],
          ...[70, 100, 130, 160].map(high => ['kick2', 0.75, () => (sfx.boing(), go(q => [...FIN, 0, high * 4 * q * (1 - q)], 0.75))]),
          ['hold', 0.5, () => go(q => [FIN[0] + (KNEE[0] - FIN[0]) * q, FIN[1] + (KNEE[1] - FIN[1]) * q, 0, 90 * 4 * q * (1 - q)], 0.4)]
        ],
        ['hold']
      ],
      () => [
        [
          ['poke', 0.5, () => (pose = 4)],
          [
            'gape',
            2.6,
            () => {
              sfx.puffer();
              pose = 5;
              go(q => {
                const e = Math.sin(q * Math.PI);
                return [
                  KNEE[0] + (LAP[0] - KNEE[0]) * q + Math.sin(q * Math.PI * 6) * 150 * e,
                  KNEE[1] + (LAP[1] - KNEE[1]) * q,
                  1,
                  (150 + 70 * Math.cos(q * Math.PI * 6)) * e
                ];
              }, 2.6);
            }
          ],
          ['hug', 2, () => ((pose = 6), (size = 0), (way = null), sfx.pop(), sfx.giggle())],
          ['sit1', 0.2, () => (pose = 0)]
        ]
      ]
    ],
    () => [
      ['hug', 0.8, () => (sfx.puff(), (pose = 2), (size = 0.5))],
      ['sit1', 0.2, () => ((pose = 0), (size = 0))]
    ],
    m => {
      const p = S.figure('kogelvis', { ...MERMAIDS.kogelvis, thing: true, critter: true });
      p.turns = 0;
      p.with = m.f;
      p.onTap = () => m.f.onTap();
      let was = 0,
        big = 0,
        tick0 = 0;
      p.act = tick => {
        tick0 = tick;
        p.setFrame(pose === 0 ? Math.floor(tick / 9) % 2 : pose);
      };
      return dt => {
        big += (size - big) * Math.min(1, dt * 9);
        let q = [LAP[0] + (KNEE[0] - LAP[0]) * big, LAP[1] + (KNEE[1] - LAP[1]) * big, 0, 0];
        if (way) {
          u += dt / secs;
          q = way(Math.min(1, u));
          if (u >= 1 && !q[2] && m.play.now() !== 'kick2') way = null;
        }
        const [x, y, z] = m.at(q[0], q[1] - q[3]);
        p.x = x;
        p.z = z;
        p.floatY = p.y = y - 10 * m.k;
        p.face = q[2] && Math.abs(x - was) > 1e-4 ? Math.sign(x - was) : q[2] ? p.face : 1;
        p.tilt = q[2] ? Math.sin(u * 30) * 0.5 : pose === 3 && !way ? Math.sin(tick0 * 0.5) * 0.05 : 0;
        was = x;
      };
    }
  );
  return {
    toys,
    step({ dt }) {
      for (const q of list) q(dt);
    }
  };
}
