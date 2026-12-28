// The fair's theatre: a room of its own far beside the world, in through the town hall's door (fair-townhall.js; docs/islands/regenboog-theatre.md).
// Rows of red seats with a carpet between them, and before them the stage, where the guests of the fair play what the two sisters did.
//   a seat                 a tap: she walks into the row and sits down, her sister beside her
//   a tap on the stage     the scene that waits there plays, a few seconds, and the lamps in the room go down; then the curtain falls, a bump and a
//                          rattle, and it opens on the next. After the last one they bow, the curtain shuts, and a tap begins again
//   out                    walking down off the front of the room, over the mat
// She can walk off at any moment: the play has its own clock and waits where it was. Nobody is borrowed from the street: it cannot be seen from here.
// Stage and players are only made when she comes in for the first time (phones), in the dark of the door.
// How the stage is made: fair-theatre-front.js; the scenes: fair-theatre-play.js.
import { THREE, slab, paper, whiteEdge } from './kit.js';
import { roomShell } from './rooms.js';
import { run, come, mine } from './sister.js';
import { thePlay, put, box, disc, ramp, carrotCard } from './fair-theatre-play.js';
import { SAMPLE } from './paperworks.js';
import { theFront, FLOOR, EDGE } from './fair-theatre-front.js';
import { PARROT } from './fair-jungle-cast.js';

const NAME = 'schouwburg',
  W = 10.4,
  D = 7.7,
  H = 6.3,
  // the middle of the boards
  Z = -2.35,
  // the rows, and the seats in one from the middle to the wall
  ROWS = [1.25, 2.55],
  SEATS = [1.45, 2.35, 3.25],
  // the lamps beside the stage; the parrot sits on the left one, clear of the buttons
  LAMP = 4.15,
  // how high she sits, and how far before the seat's middle (the seat itself is solid)
  HIGH = 0.36,
  BEFORE = 0.5,
  // how long the curtain takes, how long it stays shut, and the breath after a scene
  DRAW = 0.9,
  SHUT = 1.7,
  REST = 0.9;

export default {
  name: NAME,
  build(S) {
    const { girl, sfx, root } = S,
      here = () => S.where() === NAME;
    const { P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#9c6a50',
      boards: '#85573f',
      wall: '#9a5a80',
      side: '#8a4f72',
      dark: '#2e2433',
      skirt: '#d9a648',
      door: NAME,
      mat: '#f0c04e',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    // the carpet between the seats, from the mat to the steps
    root.add(slab([[-0.62, -1.4], [0.62, -1.4], [0.62, D / 2 - 0.5], [-0.62, D / 2 - 0.5]], 0.018, 0.018, P('#c2474f'), whiteEdge)); // prettier-ignore
    // the stage stands in the wall: on each side of it a piece of wall up to the room's own, with a lamp
    const warm = paper('#ffe3a0', { extra: { emissive: '#ffc050', emissiveIntensity: 0.9 } }),
      WALL = Z + 0.75;
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * LAMP, 0, WALL);
      root.add(g);
      const [a, b] = [2.85 - LAMP, W / 2 - LAMP].map(x => x * s).sort((x, y) => x - y);
      put(g, box(a, 0, b, H), '#9a5a80', 0, 0, 0, 0.08);
      put(g, box(a, 0, b, 0.16), '#d9a648', 0, 0, 0.05, 0.05);
      put(g, box(-0.05, -0.45, 0.05, 0), '#d9a648', 0, 2.9, 0.08, 0.05);
      put(g, [[-0.2, 0], [0.2, 0], [0.3, 0.5], [-0.3, 0.5]], warm, 0, 2.9, 0.1, 0.08); // prettier-ignore
    }

    /* ---------------- the seats: seen from behind, so low that who sits in one looks over it ---------------- */
    const seats = ROWS.flatMap(z => [-1, 1].flatMap(s => SEATS.map(x => ({ x: s * x, z, s })))).map(q => {
      const g = new THREE.Group();
      g.userData.live = true;
      g.position.set(q.x, 0, q.z);
      root.add(g);
      put(g, [[-0.36, 0.2], [0.36, 0.2], [0.36, 0.66], [0.24, 0.8], [-0.24, 0.8], [-0.36, 0.66]], '#cc4f55', 0, 0, 0.17, 0.09); // prettier-ignore
      put(g, [[-0.25, 0.3], [0.25, 0.3], [0.25, 0.6], [0.17, 0.69], [-0.17, 0.69], [-0.25, 0.6]], '#d9646a', 0, 0, 0.225, 0.02); // prettier-ignore
      put(g, box(-0.33, 0.24, 0.33, 0.36), '#d9646a', 0, 0, -0.06, 0.38);
      for (const s of [-1, 1]) put(g, box(-0.035, 0, 0.035, 0.5), '#d9a648', s * 0.39, 0, 0, 0.36);
      S.glue(g);
      return { ...q, g };
    });

    /* ---------------- who sits where ---------------- */
    const me = {},
      onSeat = new Map(), // (a hop onto it, and a hop off: how far on, 0 to 1)
      hop = (q, k) => {
        onSeat.set(q, k);
        q.lift = HIGH * k + Math.sin(k * Math.PI) * 0.22;
      },
      bottom = (q, dt) => {
        const k = Math.min(1, (onSeat.get(q) || 0) + dt / 0.32);
        hop(q, k);
        q.view = 'back';
        if (k > 0.5) q.poseName = 'sit';
      },
      up = q => {
        if (q.poseName === 'sit') q.poseName = null;
      };
    let mySeat = null,
      zusSeat = null,
      seated = false,
      together = false;
    const down = dt => {
      for (const [q, k] of onSeat) {
        if (q === girl ? mySeat : seated) continue;
        if (k <= 0) {
          q.lift = 0;
          onSeat.delete(q);
        } else hop(q, Math.max(0, k - dt / 0.28));
      }
    };
    const front = q => S.at([q.x, q.z - BEFORE]);
    seats.forEach((q, i) =>
      S.tap(
        q.g,
        () => {
          if (S.playing()) return;
          // (her sister's own seat: the one beside it)
          const to = q === zusSeat && seated ? beside(q) : q;
          S.walkThen(
            ...front(to),
            () => {
              mySeat = to;
              sfx.hop();
            },
            0.12
          );
        },
        'stoel-' + i
      )
    );
    const beside = q => seats.filter(o => o !== q && o.z === q.z && o.s === q.s).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0];
    /** her sister comes in with her as long as they are out together at the fair, and sits down */
    const sister = dt => {
      const fair = S.shared.fair;
      if (!here()) {
        together = seated = false;
        zusSeat = null;
        return;
      }
      if (!together) {
        together = true;
        if (!fair?.past('ribbon') || S.gear.sawMama || S.gear.wings) return;
        const at = S.at([-0.95, D / 2 - 0.85]),
          z = come(S, me, at);
        if (!z) return;
        [z.x, z.z] = at;
        z.y = 0;
        z.view = 'back';
      }
      if (!mine(S, me)) return;
      const z = S.zus(),
        want = mySeat ? beside(mySeat) : zusSeat || seats[0];
      if (want !== zusSeat) {
        // (first off the one she is on)
        if (seated) {
          seated = false;
          up(z);
        }
        if (onSeat.has(z)) return;
        zusSeat = want;
      }
      if (seated) return bottom(z, dt);
      if (run(z, ...front(zusSeat), dt, 2.8)) seated = true;
    };

    /* ---------------- the stage, and the play: made when she first comes in ---------------- */
    let stage = null;
    const make = () => {
      const fair = S.shared.fair,
        near = here,
        front = theFront(),
        house = front.root;
      house.position.set(0, 0, Z);
      house.userData.live = house.userData.walkIn = true;
      S.glue(front.still);
      root.add(house);
      const carrot = { m: carrotCard(), lies: false, eats: -1 },
        play = thePlay(
          {
            ...Object.fromEntries(['splash', 'sniff', 'sneeze', 'whoosh', 'thud', 'giggle', 'rumble', 'lion', 'pop', 'boing', 'rattle', 'knock', 'clap', 'cheer', 'chime', 'flutter', 'squeak', 'rustle', 'heart', 'hop', 'bonk'].map(k => [k, (...a) => near() && sfx[k]?.(...a)])),
            // (the hippo's horn has rolled down the steps)
            carrot: () => (carrot.lies = true),
            confetti: (x, y, z, ...a) => near() && S.confetti(...(([wx, wz]) => [wx, y + FLOOR, wz])(S.at([x, Z + z])), ...a)
          },
          () => (fair.prints().length ? fair.prints() : SAMPLE)
        );
      play.root.position.y = FLOOR;
      house.add(play.root);
      for (const { g } of play.scenes) {
        g.visible = true;
        S.glue(g);
        g.visible = false;
      }

      /* the carrot at the foot of the steps: the real unicorn eats it */
      carrot.m.userData.live = carrot.m.userData.walkIn = true;
      carrot.m.rotation.z = Math.PI / 2;
      root.add(carrot.m);
      const CX = 0.7,
        CZ = Z + 2.25;
      const eat = dt => {
        const u = S.uni;
        carrot.m.visible = carrot.lies;
        if (!carrot.lies) return;
        const left = 1 - 0.3 * Math.min(3, Math.floor(Math.max(0, carrot.eats) / 0.45));
        carrot.m.scale.set(1, left, 1);
        carrot.m.position.set(CX - 0.33 * (1 - left), 0.13, CZ);
        if (!u || u.away || S.riding?.() || S.playing()) {
          if (carrot.held) carrot.held = u.busy = false;
          carrot.eats = -1;
          return;
        }
        if (!carrot.held && u.busy) return;
        carrot.held = u.busy = true;
        if (carrot.eats < 0) {
          if (run(u, ...S.at([CX + 0.85, CZ + 0.06]), dt, 2.6)) {
            carrot.eats = 0;
            u.walking = false;
            u.view = 'side';
            u.face = -1;
          }
          return;
        }
        const was = carrot.eats;
        carrot.eats += dt;
        u.view = 'side';
        u.face = -1;
        u.lean = 0.1 + 0.05 * Math.sin(carrot.eats * 14);
        if (Math.floor(was / 0.45) !== Math.floor(carrot.eats / 0.45)) sfx.munch();
        if (carrot.eats > 1.5) {
          carrot.lies = carrot.held = u.busy = false;
          carrot.eats = -1;
          u.lean = 0;
          u.hopV = 2;
          sfx.yum();
        }
      };

      let n = 0,
        // 'shut' (they are behind the curtain, until the first tap), 'opens', 'waits', 'plays', 'rests', 'closes', 'between'
        does = 'shut',
        t = 0,
        clock = 0,
        then = false; // it plays at once when the curtain is open
      const count = () => play.scenes.length,
        // (the star only once it is hers)
        after = k => ((k + 1) % count()) + (play.scenes[(k + 1) % count()].name === 'ster' && !fair.past('done') ? 1 : 0),
        go = (what, from = 0) => {
          does = what;
          t = from;
        };
      const tapped = () => {
        if (S.playing()) return;
        if (does === 'shut') {
          then = true;
          go('opens');
          sfx.whoosh();
          sfx.chime();
        } else if (does === 'waits') go('plays');
        else if (does === 'opens') then = true;
      };
      S.tap(house, tapped, 'toneel');

      /* behind the shut curtain they are getting ready: feet to and fro under it, and somebody has a look */
      const feet = ['#8d7fa0', '#e8798f', '#d08a4a'].map((c, i) => {
        const g = new THREE.Group();
        g.userData.live = true;
        house.add(g);
        const two = [-1, 1].map(s => {
          const f = put(g, disc(0.1, 0, 0, 14), c, s * 0.11, 0, 0, 0.04);
          f.scale.y = 0.65;
          return f;
        });
        return { g, two, i };
      });
      const LOOKS = ['elephant', 'panda', 'lion'],
        busyBehind = is => {
          for (const { g, two, i } of feet) {
            const p = clock * (0.55 + i * 0.13) + i * 2,
              x = Math.sin(p) * 1.9;
            g.visible = is;
            g.position.set(x, FLOOR + 0.07, 0.98 + i * 0.03);
            two.forEach((f, k) => (f.position.y = 0.05 * Math.max(0, Math.sin(clock * 13 + k * Math.PI)) * Math.min(1, Math.abs(Math.cos(p)) * 3)));
          }
          // (now and then, for a second and a half)
          const c = clock % 5,
            k = is ? ramp(c, 2.6, 2.9) * (1 - ramp(c, 4.2, 4.5)) : 0;
          if (k > 0) play.peep(LOOKS[Math.floor(clock / 5) % 3], k);
          return k * 0.42;
        };

      /* the parrot on the lamp beside the stage; he knows how it goes, and laughs before the joke */
      const JOKES = [2.6, 4.6, 3.0, 1.2, 6.2, 5.2, 2.5],
        bird = S.figure('souffleur', PARROT);
      bird.thing = true;
      [bird.x, bird.z] = S.at([-LAMP, Z + 0.95]);
      bird.face = 1;
      const prompter = () => {
        const laughs = does === 'plays' && t > JOKES[n] - 0.5 && t < JOKES[n] + 0.7;
        bird.floatY = bird.y = 3.4 + (laughs ? 0.05 * Math.abs(Math.sin(clock * 16)) : 0);
        bird.lean = laughs ? Math.sin(clock * 16) * 0.08 : 0;
        const d = laughs ? 4 + (Math.floor(clock / 0.13) % 2) : clock % 4 < 0.5 ? 3 : 0;
        if (bird.frame !== d) bird.setFrame(d);
      };

      return {
        tapped,
        dark: () => ['plays', 'rests', 'opens', 'closes', 'between'].includes(does),
        go: (k, what = 'waits') => {
          n = k;
          go(what);
        },
        state: () => ({ n, does, t: +t.toFixed(2), carrot: carrot.lies, of: count() }),
        step(dt) {
          clock += dt;
          const was = t;
          t += dt;
          const at = s => was < s && t >= s;
          let k = 1;
          if (does === 'shut') k = 0;
          if (does === 'opens') {
            k = ramp(t, 0, DRAW);
            if (t > DRAW + 0.35) {
              go(then ? 'plays' : 'waits');
              then = false;
            }
          } else if (does === 'plays') {
            if (t > play.scenes[n].long) go('rests');
          } else if (does === 'rests') {
            if (t > REST) {
              go('closes');
              sfx.whoosh();
            }
          } else if (does === 'closes') {
            k = 1 - ramp(t, 0, DRAW);
            if (t > DRAW) {
              n = after(n);
              go(n ? 'between' : 'shut');
            }
          } else if (does === 'between') {
            k = 0;
            if (at(0.25)) sfx.thud(0.5);
            if (at(0.6)) sfx.rattle();
            if (at(1.15)) sfx.knock();
            if (t > SHUT) {
              go('opens');
              sfx.whoosh();
            }
          }
          if (does === 'plays' && at(JOKES[n] - 0.45)) sfx.giggle();
          const long = play.scenes[n].long;
          // (shut: nothing of the scene shows through the gap)
          play.pose(does === 'shut' ? -1 : n, does === 'plays' ? Math.min(t, long) : does === 'rests' || does === 'closes' ? long : 0);
          const peep = busyBehind(does === 'shut');
          front.curtain(k, { peep, sway: clock, push: does === 'between' ? [Math.sin(t * 3.1) * 1.5, 0.14 * Math.max(0, Math.sin(t * 7))] : null });
          prompter();
          eat(dt);
        }
      };
    };
    // the stage and its steps are in her way, also before they are made
    S.wall(0, (-D / 2 + Z + EDGE) / 2, W / 2, (Z + EDGE + D / 2) / 2);
    S.wall(0, Z + EDGE + 0.31, 0.9, 0.31);

    /* ---------------- light: over the seats, down while they play; over the stage ---------------- */
    const room = S.lamp(0, '#ffd7a0', 11, 1.2),
      spot = S.lamp(1, '#ffe6bf', 9, 1.2);
    room.position.set(0, 4.2, 2.2);
    spot.position.set(0, 4.4, Z + 2.6);
    let lights = 1;

    return {
      start: [0, D / 2 - 0.95],
      uni: [0.9, D / 2 - 0.85],
      shadow: { follow: 20 },
      step({ dt }) {
        sister(dt);
        if (!here()) {
          mySeat = null;
          return;
        }
        stage ||= make();
        if (mySeat) {
          if (girl.walking || S.playing()) {
            mySeat = null;
            up(girl);
          } else bottom(girl, dt);
        }
        down(dt);
        stage.step(dt);
        // (the same lamplight as in the street)
        S.gala(0.65 * S.eve());
        lights += ((stage.dark() ? 0 : 1) - lights) * Math.min(1, dt * 2.2);
        room.intensity = 0.5 + 2.6 * lights;
        spot.intensity = 3.4 - 1.2 * lights;
        warm.emissiveIntensity = 0.25 + 0.65 * lights;
      },
      toys: {
        toneel: {
          state: () => ({ ...stage?.state(), made: !!stage, mine: mySeat && seats.indexOf(mySeat), zus: seated && seats.indexOf(zusSeat) }),
          tap: () => stage?.tapped(),
          go: (k, what) => stage?.go(k, what)
        }
      },
      spots: { toneel: [0, 2, Z + 1] },
      places: { start: [0, D / 2 - 0.95], stoel: [0, ROWS[1]] },
      shots: [
        {
          name: NAME,
          ax: 0,
          // (still: from every seat the stage is in the picture, and the mat to go out over)
          az: 1.15,
          fx: 0.15,
          fy: 0.2,
          fz: 0,
          lag: 1,
          span: 15.4,
          tall: 9.6,
          rise: 0.24,
          riseTall: 0.32,
          ly: 1.55,
          dof: 0.4,
          range: 5
        }
      ]
    };
  }
};
